import { z } from "zod";

import type { Job, Source } from "../../src/lib/schema.ts";
import { ahead, need, read } from "./source.ts";

const JOBS = new Map([
  ["fortunes-1024", "HTML page from a database"],
  ["static-tls-1024", "Static files over TLS"],
  ["uneven-con-64000", "Uneven load, 64,000 connections"],
  ["baseline-h3-64", "HTTP/3 requests"],
  ["gateway-64-1024", "Gateway over HTTP/2"],
  ["gateway-h3-256", "Gateway over HTTP/3"],
  ["production-stack-1024", "Production stack"],
  ["static-h3-64", "Static files over HTTP/3"],
  ["async-32000", "Slow replies, 32,000 connections"],
  ["async-db-1024", "Database queries"],
  ["baseline-4096", "HTTP/1.1 requests"],
  ["baseline-h2-1024", "HTTP/2 requests over TLS"],
  ["baseline-h2c-4096", "HTTP/2 requests, no TLS"],
  ["json-4096", "JSON over HTTP"],
  ["json-comp-16384", "Compressed JSON"],
  ["json-h2c-4096", "JSON over HTTP/2, no TLS"],
  ["json-tls-4096", "JSON over TLS"],
  ["static-h2-1024", "Static files over HTTP/2"],
  ["echo-ws-16384", "WebSocket echo"],
  ["echo-ws-pipeline-16384", "WebSocket echo, pipelined"],
  ["unary-grpc-1024", "gRPC calls"],
  ["unary-grpc-tls-1024", "gRPC calls over TLS"],
]);

/** Each entry's shown name and version. The version is the one its build file under frameworks/ pins at this commit. */
const ENTRIES = new Map([
  ["genhttp-ioxide", { name: "GenHTTP on ioxide", version: ".NET 11, ioxide 0.37.764" }],
  ["genhttp", { name: "GenHTTP", version: "11.4.0, .NET 11" }],
  ["genhttp-kestrel", { name: "GenHTTP on Kestrel", version: ".NET 11" }],
  ["boring", { name: "GenHTTP on boring", version: ".NET 11" }],
  ["aspnet-minimal + nginx", { name: "ASP.NET Core", version: ".NET 11, behind nginx" }],
  ["aspnet-minimal", { name: "ASP.NET Core", version: ".NET 11" }],
  ["morojs", { name: "MoroJS", version: "1.9, Node 26.13" }],
  ["fulmine.js", { name: "fulmine.js", version: "5.34, Node 26" }],
  ["bun", { name: "Bun server", version: "Bun 1.5.0" }],
  ["flare", { name: "Flare", version: "0.13.0" }],
  ["libuvcpp", { name: "libuvcpp", version: "1.15.0" }],
  ["roadrunner", { name: "Roadrunner", version: "0.16.2, Erlang 29" }],
  ["php-fpm", { name: "PHP-FPM", version: "PHP 8.5, behind nginx 1.31.4" }],
  ["paozhu", { name: "paozhu", version: "commit 2c0384f" }],
  ["dusty", { name: "dusty", version: "Zig 0.17.0" }],
  ["araara", { name: "araara", version: "hcs 0.35.1, OCaml 5.4" }],
  ["ntex", { name: "ntex", version: "4.13" }],
  ["mq-bridge", { name: "mq-bridge", version: "2.1.0" }],
  ["rama", { name: "rama", version: "0.5" }],
  ["tako", { name: "tako", version: "2.8.1" }],
  ["trillium", { name: "trillium", version: "1" }],
]);

const About = z.looseObject({ type: z.string().optional(), mode: z.string().optional() });

const Frameworks = z.record(z.string(), About.extend({ variants: z.array(About.extend({ dir: z.string() })).nullish() }));

const Results = z.looseObject({
  framework: z.string(),
  results: z.record(z.string(), z.looseObject({ rps: z.number().optional(), language: z.string().optional() }).nullable()),
});

const Tree = z.looseObject({ truncated: z.boolean(), tree: z.array(z.looseObject({ path: z.string() })) });

const AT_ONCE = 24;

/** The names of the result files, which the repository lists nowhere else. */
async function resultFiles(source: Source): Promise<string[]> {
  const url = `https://api.github.com/repos${new URL(source.repository).pathname}/git/trees/${source.commit}:${source.path}`;
  const answer = await fetch(url, { headers: process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {} });

  if (!answer.ok) throw new Error(`${url}: ${answer.status}`);
  const tree = Tree.parse(await answer.json());

  if (tree.truncated) throw new Error(`${url}: GitHub listed only a part`);

  return tree.tree.map((file) => file.path).filter((path) => path.endsWith(".json"));
}

export async function httparena(source: Source): Promise<Omit<Job, "slug">[]> {
  const frameworks = Frameworks.parse(JSON.parse(await read(source, "site/data/frameworks.json")));
  const about = new Map(Object.entries(frameworks).flatMap(([dir, main]) => [[dir, main] as const, ...(main.variants ?? []).map((variant) => [variant.dir, { ...main, ...variant }] as const)]));
  const files = await resultFiles(source);
  const runs: { job: string; framework: string; language: string; rate: number }[] = [];

  for (let at = 0; at < files.length; at += AT_ONCE) {
    const texts = await Promise.all(files.slice(at, at + AT_ONCE).map(async (file) => ({ file, text: await read(source, `${source.path}/${file}`) })));

    for (const { file, text } of texts) {
      const { framework, results } = Results.parse(JSON.parse(text));
      const entry = about.get(framework) ?? about.get(file.replace(/\.json$/, ""));

      // Hand-tuned builds and bare engines run in a class of their own on both sides.
      if (entry?.mode !== "standard" || (entry.type !== "flagship" && entry.type !== "emerging")) continue;

      for (const [job, result] of Object.entries(results)) {
        if (result?.rps && result.language) runs.push({ job, framework, language: result.language, rate: result.rps });
      }
    }
  }

  return [...JOBS].map(([job, name]) => {
    const mine = runs.filter((run) => run.job === job).toSorted((a, b) => b.rate - a.rate);
    const rusts = mine.filter((run) => run.language === "Rust");
    const rust = need(rusts[0], `a Rust entry in ${job}`);
    const shown = (framework: string) => need(ENTRIES.get(framework), `a shown name for ${framework} in ${job}`);
    const others = mine.filter((run) => run.language !== "Rust").filter((run, at) => at === 0 || run.rate > rust.rate);
    const { name: rustName, version } = shown(rust.framework);

    return {
      name,
      source: source.slug,
      unit: "requests/s",
      rust: { version: `${rustName} ${version}`, value: Math.round(rust.rate), entries: rusts.length },
      results: ahead({ unit: "requests/s", entries: others.map((run) => ({ ...shown(run.framework), value: Math.round(run.rate) })), rust: Math.round(rust.rate) }),
    };
  });
}
