import { createHash } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { parse } from "yaml";
import { z } from "zod";

import { SITE_URL } from "../src/lib/site.ts";

const SITE = "fasteralternatives";

const ROOT = join("blog-release", SITE);

const BLOG = `${SITE_URL}/blog`;

const Digest = z.string().regex(/^[a-f0-9]{64}$/);

const Manifest = z.strictObject({
  site: z.literal(SITE),
  date: z.iso.date(),
  url: z.string(),
  draft_sha256: Digest,
  facts_sha256: Digest,
  review_sha256: Digest,
  files: z.record(z.string(), Digest),
});

function digest(bytes: Buffer) {
  return createHash("sha256").update(bytes).digest("hex");
}

// Reject links before reading anything, including links inside the files tree.
function inventory() {
  const files = new Set<string>();

  if (!existsSync("blog-release")) return files;

  if (!lstatSync("blog-release").isDirectory()) throw new Error("Invalid release root");

  for (const entry of readdirSync("blog-release", { recursive: true, withFileTypes: true })) {
    if (entry.isDirectory()) continue;

    if (!entry.isFile()) throw new Error("Only regular release files are allowed");
    files.add(join(entry.parentPath, entry.name));
  }

  return files;
}

function collect(clearance: Set<string>) {
  const inputs = inventory();
  const targets = new Map<string, Buffer>();
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date());

  for (const path of inputs) {
    if (!/^\d{4}-\d\d-\d\d\/manifest\.json$/.test(relative(ROOT, path))) continue;
    const bytes = readFileSync(path);

    if (!clearance.delete(digest(bytes))) throw new Error("Uncleared blog manifest");
    inputs.delete(path);
    const manifest = Manifest.parse(JSON.parse(bytes.toString("utf8")));
    const folder = join(ROOT, manifest.date);
    const slug = manifest.url.slice(BLOG.length + 1);
    const article = `content/blog/${slug}.md`;

    if (folder !== dirname(path) || manifest.date > today) throw new Error("Invalid or premature blog date");

    if (manifest.url !== `${BLOG}/${slug}` || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error("Invalid blog URL");

    if (!manifest.files[article]) throw new Error("Missing blog article");

    for (const [target, hash] of Object.entries(manifest.files)) {
      if (target !== article && !/^public\/art\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.(?:webp|png|jpe?g|avif)$/.test(target)) throw new Error("Invalid blog target");
      const source = join(folder, "files", target);

      if (!inputs.delete(source) || targets.has(target) || existsSync(target)) throw new Error("Missing or conflicting blog file");
      const content = readFileSync(source);

      if (digest(content) !== hash) throw new Error("Changed blog file");

      if (target === article) {
        const head = /^---\n([\s\S]*?)\n---\n/.exec(content.toString("utf8"))?.[1];

        if (!head || parse(head).published !== manifest.date) throw new Error("Blog publication date mismatch");
      }

      targets.set(target, content);
    }
  }

  if (inputs.size || clearance.size) throw new Error("Blog inputs do not match clearance");

  return targets;
}

// A fresh CLI upload has no release history. Fail closed even on unrelated production builds.
async function preserveLive(targets: Map<string, Buffer>) {
  const response = await fetch(`${SITE_URL}/sitemap.xml`, { redirect: "error", cache: "no-store", signal: AbortSignal.timeout(15000) });
  const xml = await response.text();

  if (!response.ok || !xml.trimEnd().endsWith("</urlset>") || !xml.includes(`<loc>${BLOG}</loc>`)) throw new Error("Cannot verify live blog");
  const live = new Set<string>();

  for (const [, url] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    if (!url?.startsWith(`${BLOG}/`)) continue;
    const path = `content/blog/${url.slice(BLOG.length + 1)}.md`;

    if (!targets.has(path) && !existsSync(path)) throw new Error("Build would remove a live post");
    live.add(path);
  }

  const additions = [...targets.keys()].filter((path) => path.startsWith("content/") && !live.has(path));

  if (!live.size || additions.length > 1) throw new Error("Expected live posts and at most one new post");
}

const csv = process.env.RAIJUNA_BLOG_RELEASES;

const hashes = csv ? csv.split(",").map((value) => Digest.parse(value)) : [];

const clearance = new Set(hashes);

if (clearance.size !== hashes.length) throw new Error("Duplicate blog clearance");

if (hashes.length && process.env.VERCEL_ENV !== "production") throw new Error("Blog releases require a production build");

const targets = collect(clearance);

if (process.env.VERCEL_ENV === "production" || process.env.VERCEL === "1") await preserveLive(targets);

if (targets.size) {
  if (existsSync(".git")) throw new Error("Build blog releases in a disposable source export");
  writeFileSync("blog-release/.materialized", "Discard this build root after use\n", { flag: "wx" });
}

for (const [target, bytes] of targets) {
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, bytes, { flag: "wx" });
}
