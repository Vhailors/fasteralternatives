import { z } from "zod";
import type { Tool } from "@/lib/list";
import { TOOL_NAMES } from "@/lib/tool-names";

const packages = z.record(z.string(), z.string()).optional();

const manifest = z.object({ dependencies: packages, devDependencies: packages, optionalDependencies: packages, peerDependencies: packages });

function packageCount(text: string) {
  if (text.trimStart().startsWith("{")) {
    try {
      const groups = manifest.safeParse(JSON.parse(text));

      if (groups.success) return new Set(Object.values(groups.data).flatMap(group => Object.keys(group ?? {}))).size;
    } catch {
      // A partial manifest can still contain complete tool names.
    }

    return null;
  }

  const names = new Set<string>();

  for (const line of text.split("\n")) {
    const entry = line.replace(/#.*/, "").trim();

    if (!entry || entry.startsWith("-")) continue;
    const name = /^([\w.-]+)(?:\[[^\]]+\])?\s*(?:[=<>~!@;].*)?$/.exec(entry)?.[1];

    if (!name) return null;
    names.add(name.toLowerCase().replace(/[-_.]+/g, "-"));
  }

  return names.size || null;
}

// Keep offsets into the original text so repeated names can all be marked without rendering HTML.
export function matchTools(text: string, tools: readonly Tool[]) {
  const spans = tools.flatMap(tool => {
    const pattern = TOOL_NAMES.get(tool.name);

    if (!pattern) return [];
    const token = new RegExp(`(?<![\\w@/.-])${pattern.source}(?![\\w/.-])`, "gi");

    return Array.from(text.matchAll(token), match => ({ start: match.index, end: match.index + match[0].length, tool }));
  }).sort((a, b) => a.start - b.start);

  return { spans, found: [...new Set(spans.map(span => span.tool))], count: packageCount(text) };
}
