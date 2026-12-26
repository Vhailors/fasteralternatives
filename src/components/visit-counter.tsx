"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { LIVE_HOSTS } from "@/lib/site";
import { visitSource } from "@/lib/visit-source";

// raijuna.com's shared counter adds one to the page's number for the day. It gets the path and source
// group, including a known social network, never the referring address.
const ROUTE = "https://www.raijuna.com/api/visit";

export function VisitCounter() {
  const page = usePathname();
  const last = useRef<string>(null);

  useEffect(() => {
    if (last.current === page) return;
    const first = last.current === null;
    last.current = page;

    // An address that is no page is not sent: anything can stand in it.
    if (!LIVE_HOSTS.includes(window.location.hostname) || document.querySelector("[data-not-counted]")) return;

    const arrival = first ? visitSource(document.referrer, window.location.hostname, window.location.search) : { from: "inside" };

    // Unlike sendBeacon, keepalive fetch lets us exclude credentials and the Referer header.
    void fetch(ROUTE, {
      method: "POST",
      body: JSON.stringify({ page, ...arrival }),
      credentials: "omit",
      referrerPolicy: "no-referrer",
      keepalive: true,
    }).catch(() => {
      // A blocked count is lost, never retried.
    });
  }, [page]);

  return null;
}
