import Link from "next/link";

import { measured } from "@/lib/format";
import { JOBS, bestOf, leadOverRust, sourceOf } from "@/lib/list";
import { MARGIN, type Job } from "@/lib/schema";

// Group by the decision a reader faces, not by who won. Never combine times across rows.
const GROUPS = [
  ["binary-trees-object-by-object binary-trees-in-an-arena binary-trees", "Do the nodes have independent lifetimes? An arena lets a program release a group together. If the tree must survive many individual edits, time those edits as well as building it."],
  ["brainfuck-interpreter-array brainfuck-interpreter-recursive", "Compare the two interpreters with the same input program. A loop nested inside another loop exercises a recursive interpreter differently from a long sequence of simple instructions."],
  ["matrix-multiply-1-thread matrix-multiply-4-threads matrix-multiply-8-threads matrix-multiply-16-threads", "Start with the thread count you can spare. If several requests share one machine, compare their total completion time before assigning every thread to a single multiplication."],
  ["base64-encode base64-decode", "A sender converts bytes to text and a receiver converts text back to bytes. Check the direction that takes time in your application. Neither result measures the cost of sending the larger text over a network."],
  ["json-write json-parse-to-a-tree json-parse-to-types csv-parse", "What must the next step receive? Building a general tree, reading directly into typed fields and writing a response are separate jobs. Include field conversion when comparing a CSV import with a JSON import."],
  ["prime-sieve cache-simulation game-of-life", "Check how much state fits in memory. A sieve keeps track of candidates, a cache simulation tracks accesses and a cellular grid changes over generations. Repeat with your working set before choosing a representation."],
  ["text-ray-tracer mandelbrot mandelbrot-benchmarks-game", "Match the image dimensions and stopping conditions first. A ray tracer follows rays through a scene. A Mandelbrot program iterates a formula for each point. Neither result alone predicts the cost of an interactive frame."],
  ["small-neural-net spectral-norm spectral-norm-benchmarks-game", "Check the size and shape of your matrices. Repeated operations on a small network or a numerical kernel do not tell you how long it takes to load a large model and serve its first prediction."],
  ["word-counting log-parsing template-filling-with-regex template-filling-with-a-parser", "Try a sample with your own separators, escaped characters and malformed records. Counting tokens, extracting fields and substituting values into a template put different demands on a text processor. Check the output before comparing elapsed times."],
  ["quicksort merge-sort library-sort", "Try already sorted input, repeated keys and a shuffled copy. If equal keys must keep their original order, check that property before replacing the sort. A shorter time cannot settle whether the output meets that requirement."],
  ["graph-breadth-first-search graph-depth-first-search a-star-path-search", "Do you need every reachable vertex or a route to one destination? For a route, compare the path costs as well as the times. The estimate of distance remaining can change how much of a graph A* explores."],
  ["sha-256-hash crc-32-checksum", "Check the file or protocol specification first. A CRC checksum and a SHA digest have different formats and purposes. If the recipient expects one of them, a shorter time for the other cannot justify a substitution."],
  ["calculator-parse-to-a-tree calculator-run-the-tree", "A calculator can parse an expression once and evaluate the tree repeatedly. For a changing formula, measure both steps. For a fixed formula with changing inputs, the evaluation time may matter more."],
  ["maze-generator maze-breadth-first-search maze-a-star-search", "Creating a maze and finding a path through it are separate costs. For a fair search comparison, use the same maze, entrance and exit and check the returned path length. A different layout can change how much work either search does."],
  ["fannkuch-permutations fannkuch-benchmarks-game", "Fannkuch works through permutations and reverses prefixes. Match the number of elements before comparing programs. Adding one element multiplies the number of permutations, so timings from different input sizes are not interchangeable."],
  ["n-body-orbits n-body-benchmarks-game", "For an orbit simulation, match the number of bodies, the time step and the number of steps. Check the final positions or energy against the precision you need before using a shorter run time to choose a program."],
  ["bwt-encode bwt-decode huffman-encode huffman-decode arithmetic-encode arithmetic-decode lzw-encode lzw-decode", "A writer pays the encoding cost and a reader pays the decoding cost. A transform such as BWT is only one possible stage. Compare the final byte count and verify a round trip before choosing a complete compression pipeline."],
  ["jaro-text-distance n-gram-text-distance", "The two scores need not rank the same names alike. Try transposed letters, short words and near duplicates from your own records. Compare the matches you would accept at each threshold before timing a larger batch."],
  ["html-page-from-a-database database-queries production-stack", "Does a request only fetch rows, or does it also format a page? Match the query count, connection pool and response body. A difference between profiles cannot isolate the time spent in the database."],
  ["static-files-over-tls static-files-over-http-3 static-files-over-http-2", "For a file server, check object sizes and connection reuse. A rate in requests per second does not give the bytes delivered per second without the file sizes. Repeat with the cache state your visitors encounter."],
  ["uneven-load-64-000-connections slow-replies-32-000-connections", "Many open connections need not be equally busy. Check how long the slowest requests wait while other connections make progress. Total completions per second can hide a backlog on a small share of connections."],
  ["http-3-requests http-1-1-requests http-2-requests-over-tls http-2-requests-no-tls", "Match the protocol that reaches your application, which may differ from the one a browser uses to reach a proxy. Connection counts vary across these profiles. Their rates do not isolate the cost of encryption."],
  ["gateway-over-http-2 gateway-over-http-3", "A gateway forwards work to another service. Match the upstream delay and connection reuse on both sides. A higher gateway rate alone does not tell you how quickly the service behind it can answer."],
  ["json-over-http compressed-json json-over-http-2-no-tls json-over-tls", "Check where your response gets compressed and where TLS ends. If a proxy handles those steps, test the application behind that proxy. Compare payload sizes as well as rates before deciding whether compression pays for itself."],
  ["websocket-echo websocket-echo-pipelined", "Can the client send another message before the first reply arrives? Pipelining allows several messages in flight. A client that waits for every reply may see a different limit. Echo traffic also leaves out application work such as saving a message."],
  ["grpc-calls grpc-calls-over-tls", "Match the security settings of the connection between your services. These profiles cover individual calls. If your application keeps a stream open for many messages, test the stream rather than treating each message as a new call."],
  ["dna-sequence-counting dna-reverse-complement dna-sequence-writing dna-regex-matching", "Generating a sequence, reversing it, counting fragments and looking for patterns are distinct stages. Match the length and composition of the sequences. For pattern searches, check how many matches the program must report on your sample."],
  ["digits-of-pi digits-of-pi-by-series", "Producing decimal digits and evaluating a series are different jobs. Check the requested precision and the number of terms first. Do not divide a time from one project by a time from the other."],
  ["related-posts-one-core related-posts-all-cores", "A single background worker may have only one core to spare. Check both core budgets before choosing an implementation. The published totals cannot tell you the delay for a single new post or the cost of reading posts from storage."],
] as const;

function Method({ job }: { job: Job }) {
  const source = sourceOf(job);

  switch (source.slug) {
    case "langarena":
      return <p><a href={`${source.repository}/blob/${source.commit}/README.md`}>LangArena’s method</a> gives each implementation a warm-up and excludes data preparation. We read runtime from the production builds and keep the quickest build per language. The bars exclude compilation and say nothing about peak memory or the first call in a fresh process.</p>;
    case "httparena":
      return <p>The Rust entry here is {job.rust.version}. Another profile can select a different Rust server. Each bar counts requests completed per second across the whole load. It does not show how long an individual client waited, or how often a response missed a deadline.</p>;
    case "benchmarks-game":
      return <p>We use the largest input size listed for this job and only successful programs. The bars show elapsed time, not the sum of CPU time across cores. Use the program numbers beside the compiler versions to find the implementations in the <a href={`${source.repository}/-/blob/${source.commit}/${source.path}`}>source table</a>.</p>;
    case "speed-comparison":
      return <p>We compare median times from the <a href={`${source.repository}/blob/${source.commit}/${source.path}/combined_results.csv`}>combined results</a>. We exclude programs that sum two terms at a time because they do less work. Check the processor instructions in the build labels before assuming the same builds will run on your machine.</p>;
    default:
      return null;
  }
}

export function JobContext({ job }: { job: Job }) {
  const group = GROUPS.find(([keys]) => keys.split(" ").includes(job.slug));
  const slugs = group?.[0].split(" ");
  const related = JOBS.filter((other) => other !== job && slugs?.includes(other.slug));
  const best = bestOf(job);
  const sameSource = JOBS.filter((other) => other.source === job.source);

  const firstPlaces = sameSource.filter((other) => {
    const first = bestOf(other);

    return first.name === best.name && first.verdict === "beaten";
  });

  const gap = Math.abs(best.value - job.rust.value);
  const wins = job.results.filter(({ value }) => leadOverRust(job, value) >= MARGIN);

  return (
    <section className="text">
      <h2>How to read the gap</h2>
      <p>
        {best.name} and Rust differ by {job.unit === "ms" ? `${Number(gap.toFixed(3)).toLocaleString("en-US")} ms` : `${gap.toLocaleString("en-US")} requests per second`}.{" "}
        {wins.length ? `${wins.length} ${wins.length === 1 ? "entry clears" : "entries clear"} the 5% margin over Rust.` : "No entry clears the 5% margin over Rust."} The <Link href="/rules">5% rule</Link> decides which leads we count. It is not a measure of how much the result varies between runs.
      </p>
      {sameSource.length > 1 ? (
        <p>
          Across the {sameSource.length} jobs we took from {sourceOf(job).name}, {best.name} placed first with a lead of at least 5% over Rust in {firstPlaces.length}. That count excludes narrow finishes. It does not tell us how often {best.name} lost, because the source need not include it in every job.
        </p>
      ) : null}
      <Method job={job} />
      {group ? <><h2>Does this match your work?</h2><p>{group[1]}</p></> : null}
      {related.length ? (
        <>
          <h2>Related jobs against Rust</h2>
          <ul>
            {related.map((other) => {
              const rival = bestOf(other);

              return <li key={other.slug}><Link href={`/languages/jobs/${other.slug}`}>{other.name}</Link> ({sourceOf(other).name}): Rust {measured(other.rust.value, other.unit)}, {rival.name} {measured(rival.value, other.unit)}. {rival.verdict === "close" ? "Too close to call." : `${rival.verdict === "rust" ? "Rust" : rival.name} leads.`}</li>;
            })}
          </ul>
        </>
      ) : null}
    </section>
  );
}
