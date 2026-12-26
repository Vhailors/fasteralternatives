import { ContactButton } from "@/components/contact-button";
import { NEW_ENTRY } from "@/lib/dispute";
import { REPO_IS_PUBLIC, SUBJECTS } from "@/lib/site";

type Props = { id: string; about: string; row: string };

/** Opens a public entry on GitHub with the row filled in. A plain form, so it works with scripts off. Without a public repository the row goes to the contact panel. */
export function DisputeForm({ id, about, row }: Props) {
  if (!REPO_IS_PUBLIC) {
    return (
      <details className="dispute">
        <summary>Dispute this row</summary>
        <div id={id} className="form">
          <p>Say what is wrong with it, with a link to a run if you have one. The row is filled in for you, and you need no account.</p>
          <ContactButton subject={SUBJECTS.dispute} message={`What is wrong with it:\n\nLink to a run that shows it:\n\nThe row:\n${row}`} className="go">
            Write the dispute
          </ContactButton>
        </div>
      </details>
    );
  }

  return (
    <details className="dispute">
      <summary>Dispute this row</summary>
      <form id={id} action={NEW_ENTRY} method="get" className="form">
        <input type="hidden" name="template" value="dispute.yml" />
        <input type="hidden" name="title" value={`Dispute: ${about}`} />
        <label>
          The row
          <textarea name="row" rows={8} readOnly defaultValue={row} />
        </label>
        <label>
          What is wrong with it
          <textarea name="problem" rows={3} required placeholder="The two sides did not do the same work, because…" />
        </label>
        <label>
          Link to a run that shows it
          <input type="url" name="evidence" placeholder="https://" />
        </label>
        <button type="submit" className="go">
          Continue on GitHub
        </button>
        <p>
          GitHub opens a public entry with this filled in, and you send it there. No account? <ContactButton subject={SUBJECTS.dispute}>Write to us</ContactButton> instead.
        </p>
      </form>
    </details>
  );
}
