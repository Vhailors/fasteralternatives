import { Crumbs } from "@/components/crumbs";
import { day } from "@/lib/format";
import { pageMetadata } from "@/lib/page-metadata";
import { GDPR_URL, OPERATOR, PRIVACY, PRIVACY_UPDATED } from "@/lib/privacy";
import { CONTACT_EMAIL } from "@/lib/site";
import { PUBLISHER } from "@/lib/structured-data";

export const metadata = pageMetadata({ title: "Privacy", description: "Who runs this site, what a visit leaves behind and how to ask about your data. No accounts, no ads and no cookies. We count page visits without following anyone.", path: "/privacy" });

export default function Privacy() {
  return (
    <article className="page wrap">
      <Crumbs trail={[{ name: "Privacy", path: "/privacy" }]} />
      <h1>Privacy</h1>
      <p className="answer">What a visit leaves behind. Last changed on {day(PRIVACY_UPDATED)}.</p>
      <div className="text">
        <h2>Who runs this site</h2>
        <p>
          The controller of your data under the <a href={GDPR_URL}>GDPR</a> is the business behind <a href={PUBLISHER.url}>Raijuna</a>:
        </p>
        <address className="operator">
          <b>{OPERATOR.name}</b>
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          <span>{OPERATOR.registration}</span>
        </address>
        {PRIVACY.map(({ title, id, paragraphs }) => (
          <section key={title} id={id}>
            <h2>{title}</h2>
            {paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}
