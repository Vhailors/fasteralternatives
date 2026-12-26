import { CONTACT_EMAIL, REPO_IS_PUBLIC, SITE_NAME } from "./site";

// The words of the privacy page. Every sentence says what the code does, so change the two together.
export const PRIVACY_UPDATED = "2026-12-25";

/** The business behind the site, as the public register names it. */
export const OPERATOR = {
  name: "Usługi Informatyczne Dominik Hajczuk",
  registration: "Sole trader in the Polish business register (CEIDG), trading as Raijuna. NIP 5632442516, REGON 386944503.",
} as const;

export const GDPR_URL = "https://eur-lex.europa.eu/eli/reg/2016/679/oj";

type Section = { title: string; id?: string; paragraphs: readonly string[] };

export const PRIVACY: readonly Section[] = [
  {
    title: "Visiting the site",
    paragraphs: [
      `${SITE_NAME} has no accounts, no payments, no ads and no cookies. It stores nothing on your device, and what you look up on the front page never leaves your browser. We count page visits without following anyone.`,
      "We count how often each public page is opened. Your browser tells our own site raijuna.com the page and where you came from: a search engine, an AI assistant, a social network, another website, another page here, or directly. We store the day, the site, the page, that group and a number, for 13 months. We set no cookie for this and store nothing about you or your device. Your IP address is used in memory for one minute, to stop floods. Legal basis: Art. 6 (1) (f) GDPR, our interest in knowing which pages are read.",
      "Your browser sends its IP address and its name and version with every request. Vercel, which hosts the site, uses them to deliver the page and to stop attacks. Legal basis: Art. 6 (1) (f) GDPR, our interest in running a safe site.",
    ],
  },
  {
    title: "Adding or disputing a row",
    paragraphs: [
      REPO_IS_PUBLIC
        ? "The forms open github.com with what you typed filled in. Nothing is stored here. What you send there is public, under your GitHub account, and GitHub’s own privacy statement applies."
        : "The buttons open the contact panel with the row or the questions filled in. What you send is a message to us, and the next section says what happens to it.",
    ],
  },
  {
    title: "Writing to us",
    id: "messages",
    paragraphs: [
      "When you press Send message, the contact panel sends us your email address, the subject you picked, your message and the address of the page you wrote from. We use them to read your message and to answer you. An email you write to us yourself is used in the same way. Legal basis: Art. 6 (1) (f) GDPR, our interest in answering you.",
      `The panel sends your message to raijuna.com, our own site, which mails it to one mailbox, ${CONTACT_EMAIL}, hosted by Namecheap. We store it in no database and send no automatic reply. To stop spam, raijuna.com counts the messages from one IP address for ten minutes, in memory only.`,
      "The mailbox deletes nothing by itself: a message stays there until we delete it by hand, which we do when you ask. Resend, the service that delivers the message, keeps its own copy for 30 days.",
    ],
  },
  {
    title: "Listed projects",
    paragraphs: [
      "The list names public projects and links to them. Some of those addresses hold the name of a GitHub account. Legal basis: Art. 6 (1) (f) GDPR, our interest in showing where a number comes from. If a project is yours and you want its row corrected or removed, write to us.",
    ],
  },
  {
    title: "Who works for us",
    paragraphs: [
      "Vercel hosts the site, Resend delivers messages from the contact panel, and Namecheap hosts our mailbox. Where data leaves the EU, it does so under the EU–US Data Privacy Framework or the EU standard contractual clauses.",
    ],
  },
  {
    title: "Your rights",
    paragraphs: [
      "You may ask for access to your data, its correction, its deletion, a limit on its use or a copy of it, and you may object to our use of it. Write to the address above.",
      "You may also complain to a data protection authority: in Poland the President of the Personal Data Protection Office (UODO), or the authority of the EU country you live in.",
    ],
  },
];
