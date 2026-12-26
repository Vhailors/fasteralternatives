import Link from "next/link";

import { ContactButton } from "@/components/contact-button";
import { Crumbs } from "@/components/crumbs";
import { NEW_ENTRY } from "@/lib/dispute";
import { pageMetadata } from "@/lib/page-metadata";
import { REPO_IS_PUBLIC, REPO_URL, SUBJECTS } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Add a pair or dispute one",
  description: "Know something faster? Send both names and a link to the timed run. See a wrong number? Dispute it, with the row already filled in.",
  path: "/add",
});

export default function Add() {
  return (
    <article className="page wrap">
      <Crumbs trail={[{ name: "Add or dispute", path: "/add" }]} />
      <h1>Add a pair or dispute one</h1>
      <p className="answer">A number with a link gets it listed.{REPO_IS_PUBLIC ? " Entries and disputes are public, so everyone can check them." : null}</p>
      <div className="pair-in">
        <section aria-labelledby="add">
          <h2 className="bar-title" id="add">
            Add a pair
          </h2>
          {REPO_IS_PUBLIC ? (
            <form action={NEW_ENTRY} method="get" className="form">
              <input type="hidden" name="template" value="new-pair.yml" />
              <input type="hidden" name="title" value="New pair" />
              <label>
                What people use now
                <input type="text" name="replaces" required placeholder="Blender" />
              </label>
              <label>
                The faster one
                <input type="text" name="faster" required placeholder="Baku" />
              </label>
              <label>
                Link to the timed run
                <input type="url" name="source" required placeholder="https://" />
              </label>
              <button type="submit" className="go">
                Continue on GitHub
              </button>
              <p>
                GitHub asks for the rest: the job, both times, versions, machine and date. No account? <ContactButton subject={SUBJECTS.add}>Write to us</ContactButton> instead.
              </p>
            </form>
          ) : (
            <div className="form">
              <p>Send both names, a link to the timed run and the job it timed. You need no account.</p>
              <ContactButton subject={SUBJECTS.add} message={"What people use now:\nThe faster one:\nLink to the timed run:\nThe job:"} className="go">
                Write to us
              </ContactButton>
            </div>
          )}
        </section>
        <section aria-labelledby="dispute">
          <h2 className="bar-title" id="dispute">
            Dispute a row
          </h2>
          <div className="text">
            <ol>
              <li>
                <Link href="/">Look up the tool</Link> and open its page.
              </li>
              <li>Choose “Dispute this row”. The row is filled in for you.</li>
              <li>Say what is wrong, with a link to a run if you have one.</li>
            </ol>
            <p>{REPO_IS_PUBLIC ? "The row says it is in dispute until the entry is settled. " : null}Jobs against Rust have the same button.</p>
            {REPO_IS_PUBLIC ? (
              <p>
                <a href={`${REPO_URL}/issues`}>Read the open entries</a>
              </p>
            ) : null}
            <p>
              What a pair needs is on the <Link href="/rules">rules</Link> page.
            </p>
          </div>
        </section>
      </div>
    </article>
  );
}
