import { Crumbs } from "@/components/crumbs";
import { TOOLS } from "@/lib/list";
import { pageMetadata } from "@/lib/page-metadata";
import { ProjectCheck } from "./project-check";
import "./check.css";

export const metadata = pageMetadata({
  title: "Project check: find faster tools in your project",
  description: "Paste a package.json, requirements.txt or CI commands to see measured alternatives and what you give up. Your text stays in your browser.",
  path: "/check",
});

export default function Check() {
  return (
    <article className="page wrap project">
      <Crumbs trail={[{ name: "Project check", path: "/check" }]} />
      <header>
        <h1>What could your project do faster?</h1>
        <img src="/art/ink-glass.webp" alt="" width={587} height={460} />
      </header>
      <noscript>Turn on JavaScript to check your own text. You can still read the example below.</noscript>
      <ProjectCheck tools={TOOLS} />
    </article>
  );
}
