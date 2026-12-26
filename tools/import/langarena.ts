import { z } from "zod";

import type { Job, Source } from "../../src/lib/schema.ts";
import { ahead, need, read } from "./source.ts";

// LangArena marks each build of a language as "prod" or as something looser, such as "hack" for
// unchecked or profile-guided builds. Only "prod" builds count, on both sides.
const Run = z.looseObject({ tests: z.array(z.string()), runs: z.record(z.string(), z.string()), version: z.record(z.string(), z.string()) });

const Times = z.record(z.string(), z.number().nullable());

const JOBS = new Map([
  ["Binarytrees::Obj", "Binary trees, object by object"],
  ["Binarytrees::Arena", "Binary trees in an arena"],
  ["Brainfuck::Array", "Brainfuck interpreter, array"],
  ["Brainfuck::Recursion", "Brainfuck interpreter, recursive"],
  ["Matmul::Single", "Matrix multiply, 1 thread"],
  ["Matmul::T4", "Matrix multiply, 4 threads"],
  ["Matmul::T8", "Matrix multiply, 8 threads"],
  ["Matmul::T16", "Matrix multiply, 16 threads"],
  ["Base64::Encode", "Base64 encode"],
  ["Base64::Decode", "Base64 decode"],
  ["Json::Generate", "JSON write"],
  ["Json::ParseDom", "JSON parse to a tree"],
  ["Json::ParseMapping", "JSON parse to types"],
  ["CSV::Parse", "CSV parse"],
  ["Etc::Sieve", "Prime sieve"],
  ["Etc::TextRaytracer", "Text ray tracer"],
  ["Etc::NeuralNet", "Small neural net"],
  ["Etc::CacheSimulation", "Cache simulation"],
  ["Etc::GameOfLife", "Game of life"],
  ["Etc::Words", "Word counting"],
  ["Etc::LogParser", "Log parsing"],
  ["Template::Regex", "Template filling with regex"],
  ["Template::Parse", "Template filling with a parser"],
  ["Sort::Quick", "Quicksort"],
  ["Sort::Merge", "Merge sort"],
  ["Sort::Self", "Library sort"],
  ["Graph::BFS", "Graph breadth-first search"],
  ["Graph::DFS", "Graph depth-first search"],
  ["Graph::AStar", "A* path search"],
  ["Hash::SHA256", "SHA-256 hash"],
  ["Hash::CRC32", "CRC-32 checksum"],
  ["Calculator::Ast", "Calculator, parse to a tree"],
  ["Calculator::Interpreter", "Calculator, run the tree"],
  ["Maze::Generator", "Maze generator"],
  ["Maze::BFS", "Maze breadth-first search"],
  ["Maze::AStar", "Maze A* search"],
  ["CLBG::Fannkuchredux", "Fannkuch permutations"],
  ["CLBG::Mandelbrot", "Mandelbrot"],
  ["CLBG::Nbody", "N-body orbits"],
  ["CLBG::Spectralnorm", "Spectral norm"],
  ["Compress::BWTEncode", "BWT encode"],
  ["Compress::BWTDecode", "BWT decode"],
  ["Compress::HuffEncode", "Huffman encode"],
  ["Compress::HuffDecode", "Huffman decode"],
  ["Compress::ArithEncode", "Arithmetic encode"],
  ["Compress::ArithDecode", "Arithmetic decode"],
  ["Compress::LZWEncode", "LZW encode"],
  ["Compress::LZWDecode", "LZW decode"],
  ["Distance::Jaro", "Jaro text distance"],
  ["Distance::NGram", "N-gram text distance"],
]);

const NOTES = new Map([
  ["JSON parse to a tree", "C uses the yyjson library here and Rust uses serde_json, so the row compares two libraries, not only two languages."],
]);

/** What goes before the number the compiler prints, for the builds whose name does not say it. */
const COMPILER = new Map([
  ["C/Clang", "Clang"],
  ["C/Gcc", "GCC"],
  ["C/mycc/LLVM/Final", "mycc"],
  ["C++/Clang++", "Clang"],
  ["C++/G++", "GCC"],
  ["Java/OpenJDK", "OpenJDK"],
  ["Java/GraalVM/JIT", "GraalVM"],
  ["D/LDC", "LDC"],
  ["C#/JIT", ".NET"],
  ["F#/JIT", ".NET"],
  ["TypeScript/Bun/JIT", "Bun"],
  ["TypeScript/Node/Default", "Node"],
  ["Python/PYPY", "PyPy"],
  ["Ruby/Spinel/Clang", "Spinel"],
]);

function versionOf(build: string, printed: string): string {
  // Two builds print another program's version first.
  const own = /PyPy (\d[\d.]*)/.exec(printed) ?? /Node v(\d[\d.]*)/.exec(printed) ?? /Scala version \(default\): (\d[\d.]*)/.exec(printed);
  const [, number] = own ?? /(dev-\d{4}-\d{2}|\d+\.\d+(?:\.\d+)*(?:-\d+(?=-g))?)/.exec(printed.replace(/\(Ubuntu [^)]*\)/, "")) ?? [];

  return [COMPILER.get(build), need(number, `a version of ${build} in "${printed}"`)].filter(Boolean).join(" ");
}

export async function langarena(source: Source): Promise<Omit<Job, "slug">[]> {
  const text = await read(source, source.path);
  const run = Run.parse(JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)));
  const builds = Object.keys(run.runs).filter((build) => run.runs[build] === "prod" && !build.startsWith("Rust"));

  return run.tests.map((test) => {
    const times = Times.parse(run[`${test}-runtime`]);
    const name = need(JOBS.get(test), `a name for the LangArena job ${test}`);
    const rust = Math.round(need(times["Rust"], `Rust's time in ${test}`) * 1000);

    const entries = builds.flatMap((build) => {
      const seconds = times[build];

      return seconds ? [{ name: need(build.split("/")[0], build), version: versionOf(build, need(run.version[build], build)), value: Math.round(seconds * 1000), exact: seconds }] : [];
    });

    const results = ahead({ unit: "ms", entries: entries.toSorted((a, b) => a.exact - b.exact).map(({ name: language, version, value }) => ({ name: language, version, value })), rust });

    return { name, source: source.slug, unit: "ms", rust: { version: `rustc ${versionOf("Rust", need(run.version["Rust"], "Rust"))}`, value: rust }, results, note: NOTES.get(name) };
  });
}
