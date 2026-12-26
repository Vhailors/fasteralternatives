import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ContactButton } from "@/components/contact-button";
import { Crumbs } from "@/components/crumbs";
import { JsonLd } from "@/components/json-ld";
import { ARTICLES, type Article } from "@/lib/blog";
import { day } from "@/lib/format";
import { SHARE_IMAGE, pageMetadata } from "@/lib/page-metadata";
import { SITE_URL, SUBJECTS } from "@/lib/site";
import { PUBLISHER, WEBSITE_ID } from "@/lib/structured-data";

export const dynamicParams = false;

export const generateStaticParams = () => ARTICLES.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

const articleAt = async (params: Props["params"]) => {
  const { slug } = await params;

  return ARTICLES.find((article) => article.slug === slug);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await articleAt(params);

  return article ? pageMetadata({ title: article.title, description: article.description, path: `/blog/${article.slug}` }) : {};
}

const articleNode = (article: Article) => ({
  "@type": "BlogPosting",
  "@id": `${SITE_URL}/blog/${article.slug}#article`,
  mainEntityOfPage: `${SITE_URL}/blog/${article.slug}`,
  headline: article.title,
  description: article.description,
  abstract: article.answer,
  inLanguage: "en",
  datePublished: article.published,
  dateModified: article.updated,
  author: { "@id": PUBLISHER["@id"] },
  publisher: { "@id": PUBLISHER["@id"] },
  citation: article.sources.map(({ url }) => new URL(url, SITE_URL).href),
  isPartOf: { "@id": WEBSITE_ID },
  image: `${SITE_URL}${SHARE_IMAGE.url}`,
});

export default async function ArticlePage({ params }: Props) {
  const article = await articleAt(params);

  if (!article) notFound();

  return (
    <article className="page wrap">
      <JsonLd graph={[articleNode(article)]} />
      <Crumbs
        trail={[
          { name: "Blog", path: "/blog" },
          { name: article.title, path: `/blog/${article.slug}` },
        ]}
      />
      <h1>{article.title}</h1>
      <p className="answer">{article.answer}</p>
      <p>
        By <a href={PUBLISHER.url}>Raijuna</a>. Written with AI help. We check the sources before publication. <time dateTime={article.published}>{day(article.published)}</time>
        {article.updated === article.published ? null : (
          <>
            , changed on <time dateTime={article.updated}>{day(article.updated)}</time>
          </>
        )}
        .
      </p>
      <div className="text" dangerouslySetInnerHTML={{ __html: article.html }} />
      <div className="text">
        <h2>Sources</h2>
        <ul>
          {article.sources.map(({ label, url, date }) => (
            <li key={url}>
              <a href={url}>{label}</a>, <time dateTime={date}>{day(date)}</time>
            </li>
          ))}
        </ul>
        <p>
          Found a mistake? <ContactButton subject={SUBJECTS.dispute}>Tell us</ContactButton>. Corrections are listed here with their date.
        </p>
        {article.corrections.length > 0 ? (
          <ul>
            {article.corrections.map(({ date, text }) => (
              <li key={date + text}>
                <time dateTime={date}>{day(date)}</time>: {text}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}
