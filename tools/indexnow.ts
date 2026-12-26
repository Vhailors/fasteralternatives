import { readdir } from "node:fs/promises";

import { SITE_URL } from "../src/lib/site.ts";

// Tells IndexNow, which passes it on to Bing and others, about pages that changed. Run it after a release.
//   pnpm indexnow                      every page in the live sitemap
//   pnpm indexnow /faster-than/svgo /  only these pages

/** Public by design: the site proves it owns the key by serving public/<key>.txt. */
const KEY = (await readdir("public")).find((name) => /^[0-9a-f]{32}\.txt$/.test(name))?.slice(0, -4);

if (!KEY) throw new Error("public holds no IndexNow key file");

const keyLocation = `${SITE_URL}/${KEY}.txt`;

async function live(url: string): Promise<string> {
  const response = await fetch(url, { redirect: "manual" });

  if (response.status !== 200) throw new Error(`${url} answered ${response.status}, expected 200`);

  return response.text();
}

if ((await live(keyLocation)).trim() !== KEY) throw new Error(`${keyLocation} does not serve the key`);

const listed = [...(await live(`${SITE_URL}/sitemap.xml`)).matchAll(/<loc>([^<]+)<\/loc>/g)].flatMap(([, url]) => (url ? [url] : []));

const asked = process.argv.slice(2).map((path) => new URL(path, SITE_URL).href);

const unknown = asked.filter((url) => !listed.includes(url) && !listed.includes(url.replace(/\/$/, "")));

if (unknown.length > 0) throw new Error(`Not in the sitemap: ${unknown.join(", ")}`);

const urlList = asked.length > 0 ? asked : listed;

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(SITE_URL).host, key: KEY, keyLocation, urlList }),
});

// 200 means the pages were taken, 202 that they were taken while the key is still being checked.
if (response.status !== 200 && response.status !== 202) throw new Error(`IndexNow answered ${response.status}: ${await response.text()}`);

process.stdout.write(`IndexNow answered ${response.status} for ${urlList.length} pages.\n`);
