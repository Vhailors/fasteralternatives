import Link from "next/link";

import { NOT_AFFILIATED, SISTERS } from "@/lib/site";
import { PUBLISHER } from "@/lib/structured-data";

export function SiteFooter({ updated }: { updated: string }) {
  return (
    <footer className="foot">
      <div className="wrap">
        <p>
          <b>{NOT_AFFILIATED}</b> “Faster” means faster at one named job, in one dated run, never faster in general. List of {updated}.
        </p>
        {Object.values(SISTERS).map(({ name, live, says }) => (
          <p key={name}>
            {says}: {name} {live ? null : <small>(opening soon)</small>}
          </p>
        ))}
        <p className="foot-links">
          <Link href="/dataset">Dataset guide</Link>
          <a href="/data.json">data.json</a>
          <a href="/data.csv">data.csv</a>
          <a href="/feed.xml">Feed</a>
          <Link href="/privacy">Privacy</Link>
          <span>
            Made by <a href={PUBLISHER.url}>Raijuna</a>
          </span>
        </p>
      </div>
    </footer>
  );
}
