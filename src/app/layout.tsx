import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import { ContactPanel } from "@/components/contact-panel";
import { JsonLd } from "@/components/json-ld";
import { SiteFooter } from "@/components/site-footer";
import { SiteStrip } from "@/components/site-strip";
import { VisitCounter } from "@/components/visit-counter";
import { day } from "@/lib/format";
import { LIST } from "@/lib/list";
import { DESCRIPTION, REPO_URL, SITE_NAME, SITE_URL } from "@/lib/site";
import { PUBLISHER, WEBSITE_ID } from "@/lib/structured-data";

import "./styles.css";

const display = localFont({ src: "../fonts/archivo-black-condensed.woff2", variable: "--display", display: "swap" });

const text = localFont({ src: "../fonts/archivo-narrow-var.woff2", weight: "400 800", variable: "--text", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}: what outruns the tools you use`, template: `%s | ${SITE_NAME}` },
  description: DESCRIPTION,
};

export const viewport: Viewport = { themeColor: "#ffd60a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>
        <JsonLd
          graph={[
            { "@type": "WebSite", "@id": WEBSITE_ID, url: `${SITE_URL}/`, name: SITE_NAME, sameAs: [REPO_URL], alternateName: "fasteralternatives.com", description: DESCRIPTION, inLanguage: "en", publisher: { "@id": PUBLISHER["@id"] } },
            PUBLISHER,
          ]}
        />
        <a className="skip" href="#main">
          Skip to the page
        </a>
        <SiteStrip />
        <main id="main">{children}</main>
        <SiteFooter updated={day(LIST.updated)} />
        <ContactPanel />
        <VisitCounter />
      </body>
    </html>
  );
}
