import Link from "next/link";

import { ContactButton } from "@/components/contact-button";
import { SITE_NAME } from "@/lib/site";

const PAGES = [
  { path: "/languages", name: "Languages" },
  { path: "/claims", name: "Claim board" },
  { path: "/rules", name: "Rules" },
  { path: "/blog", name: "Blog" },
  { path: "/add", name: "Add or dispute" },
] as const;

/** The black strip on top of every page. */
export function SiteStrip() {
  return (
    <header className="strip">
      <div className="wrap">
        <Link className="wordmark" href="/">
          {SITE_NAME}
        </Link>
        <nav aria-label="Pages">
          {PAGES.map(({ path, name }) => (
            <Link key={path} href={path}>
              {name}
            </Link>
          ))}
          <ContactButton>Contact</ContactButton>
        </nav>
      </div>
    </header>
  );
}
