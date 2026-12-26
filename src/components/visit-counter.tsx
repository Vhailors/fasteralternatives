"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { LIVE_HOSTS } from "@/lib/site";
import { visitSource } from "@/lib/visit-source";

// raijuna.com's shared counter adds one to the page's number for the day. It gets the path and the kind
// of place the visitor came from, never the referring address, and nothing is kept in the browser.
const ROUTE = "https://www.raijuna.com/api/visit";

export function VisitCounter() {
  const page = usePathname();
  const last = useRef<string>(null);

  useEffect(() => {
    if (last.current === page) return;
    const from = last.current === null ? visitSource(document.referrer, window.location.hostname) : "inside";

    last.current = page;

    // An address that is no page is not sent: anything can stand in it.
    if (!LIVE_HOSTS.includes(window.location.hostname) || document.querySelector("[data-not-counted]")) return;

    // Nobody waits for the answer, so a count that fails is lost without a trace on the page.
    navigator.sendBeacon(ROUTE, JSON.stringify({ page, from }));
  }, [page]);

  return null;
}
