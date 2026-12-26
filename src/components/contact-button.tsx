"use client";

import type { ReactNode } from "react";

import { CONTACT_EMAIL } from "@/lib/site";

export const PANEL_ID = "contact-panel";

type Props = { subject?: string; message?: string; className?: string; children: ReactNode };

/** Opens the panel in the page's layout, with the subject and the message filled in if the place it is opened from has them. With scripts off it stays an email link. */
export function ContactButton({ subject, message, className, children }: Props) {
  const open = (event: React.MouseEvent) => {
    const panel = document.getElementById(PANEL_ID);

    if (!(panel instanceof HTMLDialogElement)) return;
    event.preventDefault();

    for (const choice of panel.querySelectorAll<HTMLInputElement>("input[type=radio]")) {
      if (choice.value === subject) choice.checked = true;
    }

    const text = panel.querySelector("textarea");

    if (message && text && !text.value.includes(message)) {
      // Words a person already typed stay, and the new text goes below them.
      const typed = text.value !== text.defaultValue;

      text.defaultValue = message;
      text.value = typed ? `${text.value}\n\n${message}` : message;
    }

    panel.showModal();
  };

  const filled = message ? `?subject=${encodeURIComponent(subject ?? "")}&body=${encodeURIComponent(message)}` : "";

  return (
    <a href={`mailto:${CONTACT_EMAIL}${filled}`} className={className} aria-haspopup="dialog" onClick={open}>
      {children}
    </a>
  );
}
