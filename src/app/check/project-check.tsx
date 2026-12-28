"use client";

import { useRef, useState } from "react";
import { SisterLink } from "@/components/sister-link";
import { measured, times } from "@/lib/format";
import type { Tool } from "@/lib/list";
import { leadOf } from "@/lib/schema";
import { SITE_URL, TIMED_BY } from "@/lib/site";
import { EXAMPLES } from "./examples";
import { matchTools } from "./match";

function Result({ tool, first }: { tool: Tool; first: boolean }) {
  const pairs = tool.pairs.toSorted((a, b) => leadOf(b) - leadOf(a));
  const best = pairs[0];

  if (!best) return null;

  return (
    <details open={first}>
      <summary><b>{tool.name} → {best.faster.name}</b><em>{times(leadOf(best))}</em></summary>
      {pairs.map(pair => (
        <div key={pair.slug}>
          {pair !== best && <b>Also {pair.faster.name}, {times(leadOf(pair))}</b>}
          {pair.dispute && <a href={pair.dispute}>In dispute</a>}
          <p><b>{pair.job}:</b> {measured(pair.before, pair.unit)} against {measured(pair.after, pair.unit)}. {TIMED_BY[pair.timedBy].short}.</p>
          <p><b>Know before you switch:</b> {pair.catch}</p>
          {pair.faster.madeWith && <p>Made with {pair.faster.madeWith}: <SisterLink to={pair.faster.madeWith} /></p>}
        </div>
      ))}
      <a href={`/faster-than/${tool.slug}`}>See the run for {tool.name}</a>
    </details>
  );
}

export function ProjectCheck({ tools }: { tools: readonly Tool[] }) {
  const [text, setText] = useState(EXAMPLES["package.json"]);
  const [agent, setAgent] = useState(false);
  const editor = useRef<HTMLTextAreaElement>(null);
  const marks = useRef<HTMLPreElement>(null);
  const { spans, found, count } = matchTools(text, tools);
  const parts = [];
  let offset = 0;

  for (const { start, end } of spans) {
    parts.push(text.slice(offset, start), <mark key={start}>{text.slice(start, end)}</mark>);
    offset = end;
  }

  return (
    <div className="check-columns">
      <div>
        <div className="examples" role="group" aria-label="Example file">
          {Object.entries(EXAMPLES).map(([label, sample]) => (
            <button type="button" key={label} aria-pressed={text === sample} onClick={() => {
              setText(sample);
              editor.current?.scrollTo(0, 0);
            }}>{label}</button>
          ))}
        </div>
        <div className="check-editor">
          <pre aria-hidden="true" ref={marks}>{parts}{text.slice(offset)}{"\n"}</pre>
          <textarea aria-label="Your file" spellCheck={false} autoCorrect="off" autoComplete="off" autoCapitalize="off" ref={editor}
            value={text} onChange={event => setText(event.target.value)} onScroll={event => {
              if (marks.current) marks.current.scrollTop = event.currentTarget.scrollTop;
            }} />
        </div>
        <small>Change the text or paste your own file or CI commands. Your text stays in this page. Nothing is sent.</small>
      </div>
      <div>
        <p className="check-count" role="status"><em>{found.length}</em><span>{found.length === 1 ? "tool in this file has" : "tools in this file have"} a faster alternative{count !== null && `. ${count} ${count === 1 ? "package" : "packages"} in the file.`}</span></p>
        <div className="matches">
          {found.map((tool, i) => <Result key={tool.slug} tool={tool} first={i === 0} />)}
          {!found.length && <p>Nothing in this text is on the list yet. It holds {tools.length} tools today. <a href="/add">Add a pair</a>.</p>}
        </div>
        <button type="button" className="agent" aria-expanded={agent} onClick={() => setAgent(!agent)}>Hand this to your coding agent</button>
        {agent && <p className="prompt">Read {SITE_URL}/data.json. For each tool in this repository that it lists under “replaces”, tell me the faster one, the job it was timed at, and where it does not win. Change nothing yet.</p>}
      </div>
    </div>
  );
}
