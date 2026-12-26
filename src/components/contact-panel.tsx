"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type SubmitEvent } from "react";

import { PANEL_ID } from "@/components/contact-button";
import { CONTACT_EMAIL, SITE_NAME, SUBJECTS } from "@/lib/site";

// raijuna.com's route mails each message to the support address and keeps no copy. It answers only
// the live addresses on its own list, under the exact name in SITE_NAME, so a preview or a local
// build always ends in "not sent".
const ROUTE = "https://www.raijuna.com/api/message";

const NOT_SENT = "Your message was not sent.";

type Sending = { step: "idle" | "sending" | "sent" } | { step: "failed"; reason: string };

export function ContactPanel() {
  const panel = useRef<HTMLDialogElement>(null);
  const sent = useRef<HTMLParagraphElement>(null);
  const [sending, setSending] = useState<Sending>({ step: "idle" });

  useEffect(() => {
    if (sending.step === "sent") sent.current?.focus();
  }, [sending]);

  const send = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (sending.step === "sending") return;
    const fields = new FormData(event.currentTarget);

    setSending({ step: "sending" });

    const reason = await fetch(ROUTE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        site: SITE_NAME,
        subject: fields.get("subject"),
        email: fields.get("email"),
        message: fields.get("message"),
        page: window.location.origin + window.location.pathname,
        trap: fields.get("reference"),
      }),
    }).then(
      async (response) => {
        if (response.ok) return null;
        const answer: { error?: string } | null = await response.json().catch(() => null);

        return answer?.error ?? NOT_SENT;
      },
      () => NOT_SENT,
    );

    setSending(reason === null ? { step: "sent" } : { step: "failed", reason });
  };

  return (
    <dialog
      ref={panel}
      id={PANEL_ID}
      className="contact"
      aria-labelledby="contact-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      onClose={() => {
        if (sending.step === "sent") setSending({ step: "idle" });
      }}
    >
      <div className="contact-in">
        <div className="contact-top">
          <h2 id="contact-title">Write to us</h2>
          <button type="button" aria-label="Close the contact panel" onClick={() => panel.current?.close()}>
            <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" strokeWidth="2.5" />
            </svg>
          </button>
        </div>
        <p>No account needed. We answer by email.</p>

        {sending.step === "sent" ? (
          <p ref={sent} className="contact-note" tabIndex={-1} role="status">
            Your message was sent. We answer to the address you typed.
          </p>
        ) : (
          <form onSubmit={send}>
            <fieldset>
              <legend>What is it about?</legend>
              {Object.values(SUBJECTS).map((subject) => (
                <label key={subject} className="contact-pick">
                  <input type="radio" name="subject" value={subject} required />
                  {subject}
                </label>
              ))}
            </fieldset>
            <label>
              Your email
              <input type="email" name="email" autoComplete="email" placeholder="name@example.com" maxLength={254} required />
            </label>
            <label>
              Your message
              <textarea name="message" rows={5} placeholder="For a number: which row, and a link to the run" maxLength={5000} required />
            </label>
            {/* People never see this field. A program that fills every field gives itself away, and the route refuses it. */}
            <div hidden>
              <input type="text" name="reference" aria-label="Leave this empty" tabIndex={-1} autoComplete="off" />
            </div>
            {sending.step === "failed" ? (
              <p className="contact-note" role="alert">
                {sending.reason} Your text is still here. You can also write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
              </p>
            ) : null}
            <button type="submit" className="go" disabled={sending.step === "sending"}>
              {sending.step === "sending" ? "Sending…" : "Send message"}
            </button>
          </form>
        )}

        <p>
          We use your address only to answer you.{" "}
          <Link href="/privacy#messages" onClick={() => panel.current?.close()}>
            Privacy
          </Link>
        </p>
        <p>
          Rather write an email? <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
      </div>
    </dialog>
  );
}
