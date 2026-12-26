import Link from "next/link";

export default function NotFound() {
  return (
    <article className="page wrap" data-not-counted>
      <h1>Nothing here</h1>
      <p className="answer">
        This page does not exist, or its row was taken off the list. <Link href="/">Look up a tool</Link> instead.
      </p>
    </article>
  );
}
