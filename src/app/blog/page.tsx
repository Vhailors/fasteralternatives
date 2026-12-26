import Link from "next/link";

import { Crumbs } from "@/components/crumbs";
import { ARTICLES } from "@/lib/blog";
import { day } from "@/lib/format";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata({ title: "Blog", description: "What the numbers on the list mean, where they stop being true, and how they got there. Short articles, each with its sources.", path: "/blog" });

export default function Blog() {
  return (
    <article className="page wrap">
      <Crumbs trail={[{ name: "Blog", path: "/blog" }]} />
      <h1>Behind the numbers</h1>
      <ol className="posts">
        {ARTICLES.map(({ slug, title, answer, published }) => (
          <li key={slug}>
            <h2>
              <Link href={`/blog/${slug}`}>{title}</Link>
            </h2>
            <p>{answer}</p>
            <p>
              <time dateTime={published}>{day(published)}</time>
            </p>
          </li>
        ))}
      </ol>
    </article>
  );
}
