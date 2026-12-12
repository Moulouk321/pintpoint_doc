// run-eval.mjs
// Runs a list of questions against an Ollama model and saves answers + timings to a CSV.
//
// Usage:
//   node run-eval.mjs --model qwen3:4b --doc doc.txt --questions questions.vonnegut.json --label 4b-norag
//
// Requirements: Node 18+ (built-in fetch), Ollama running locally.

import fs from "node:fs";
import path from "node:path";

const OLLAMA_URL = `${process.env.OLLAMA_BASE_URL}/api/chat`;

// Keep these IDENTICAL to your app's /api/chat route so results are comparable.
const SYSTEM_PROMPT = `You answer questions about a document.
Reply with one short sentence. For yes/no questions, start with Yes or No, then give the answer in the same sentence.
Use only the document text. If the answer is not in the document, reply exactly: I can't find this in the document.`;

const OPTIONS = { temperature: 0.3, num_predict: 800, num_ctx: 65536 };
const REQUEST_TIMEOUT_MS = 30 * 60 * 1000; // give up on one question after 5 minutes

// ---------- helpers ----------

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    if (argv[i].startsWith("--")) {
      args[argv[i].slice(2)] = argv[i + 1];
      i++;
    }
  }
  return args;
}

// Same cleanup your route applies before sending the document text.
function cleanText(text) {
  return text.replace(/\s*●\s*/g, "\n● ").replace(/\s{2,}/g, "\n");
}

// Today: send the whole document.
// Later with RAG: embed the question, search your chunks, and return only the top few.
function getContext(question, documentText) {
  return documentText;
}

function cleanAnswer(raw) {
  let answer = raw ?? "";
  answer = answer.replace(/<think>[\s\S]*?<\/think>/g, ""); // complete think blocks
  if (answer.includes("</think>")) answer = answer.split("</think>").pop(); // leaked closing tag
  return answer.trim();
}

const norm = (s) => s.toLowerCase().replace(/[’‘]/g, "'");

// Returns "pass", "fail" or "review". Anything not clearly right is left for you to check by hand.
function autoScore(q, answer) {
  const a = norm(answer);
  if (q.type === "trap") return a.includes("can't find") ? "pass" : "fail";
  if (q.manual) return "review";
  if (!q.keywords || q.keywords.length === 0) return "review";
  // every keyword must appear; "a|b" means either a or b is fine
  const ok = q.keywords.every((k) => k.split("|").some((alt) => a.includes(norm(alt.trim()))));
  return ok ? "pass" : "review";
}

async function ask(context, question, model) {
  const res = await fetch(OLLAMA_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    body: JSON.stringify({
      model,
      stream: false,
      think: false,
      options: OPTIONS,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `DOCUMENT:\n${context}\n\nQUESTION: ${question} /no_think` },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Ollama returned ${res.status}`);
  return res.json();
}

function csvCell(v) {
  return `"${String(v ?? "").replace(/"/g, '""')}"`;
}

// ---------- main ----------

const args = parseArgs(process.argv);
if (!args.model || !args.doc || !args.questions) {
  console.error("Usage: node run-eval.mjs --model qwen3:4b --doc doc.txt --questions questions.json [--label name]");
  process.exit(1);
}

const label = args.label ?? args.model.replace(/[^a-z0-9]+/gi, "-");
const documentText = cleanText(fs.readFileSync(args.doc, "utf8"));
const questions = JSON.parse(fs.readFileSync(args.questions, "utf8"));
const outDir = args.out ?? "results";
fs.mkdirSync(outDir, { recursive: true });

console.log(`Model: ${args.model} | label: ${label} | questions: ${questions.length}`);

// Warm-up so the model-loading time isn't counted in the first question.
console.log("Warming up the model (first load can take a while)...");
try {
  await ask("Test.", "Say OK.", args.model);
} catch (err) {
  console.error("Could not reach Ollama or the model. Is Ollama running and is the model pulled?", err.message);
  process.exit(1);
}

const rows = [];
for (let i = 0; i < questions.length; i++) {
  const q = questions[i];
  process.stdout.write(`[${i + 1}/${questions.length}] ${q.question} ... `);

  const start = performance.now();
  let row;
  try {
    const data = await ask(getContext(q.question, documentText), q.question, args.model);
    const seconds = (performance.now() - start) / 1000;
    const answer = cleanAnswer(data.message?.content);
    row = {
      id: q.id,
      type: q.type,
      question: q.question,
      expected: q.expected,
      answer,
      auto: autoScore(q, answer),
      manual_check: "",
      seconds: seconds.toFixed(1),
      prompt_tokens: data.prompt_eval_count ?? "",
      output_tokens: data.eval_count ?? "",
      done_reason: data.done_reason ?? "",
    };
  } catch (err) {
    row = {
      id: q.id,
      type: q.type,
      question: q.question,
      expected: q.expected,
      answer: `ERROR: ${err.message}`,
      auto: "fail",
      manual_check: "",
      seconds: ((performance.now() - start) / 1000).toFixed(1),
      prompt_tokens: "",
      output_tokens: "",
      done_reason: "error",
    };
  }
  rows.push(row);
  console.log(`${row.auto} (${row.seconds}s)`);
}

// ---------- save ----------

const columns = Object.keys(rows[0]);
const csv =
  "\uFEFF" + // BOM so Excel reads UTF-8 correctly
  [columns.join(","), ...rows.map((r) => columns.map((c) => csvCell(r[c])).join(","))].join("\n");

const outFile = path.join(outDir, `results-${label}.csv`);
fs.writeFileSync(outFile, csv);

// ---------- summary ----------

const count = (s) => rows.filter((r) => r.auto === s).length;
const avg = rows.reduce((sum, r) => sum + Number(r.seconds), 0) / rows.length;
const truncated = rows.filter((r) => r.done_reason === "length").length;

console.log("\n--- Summary ---");
console.log(`pass: ${count("pass")} | review (check by hand): ${count("review")} | fail: ${count("fail")}`);
console.log(`average time: ${avg.toFixed(1)}s per question`);
if (truncated) console.log(`warning: ${truncated} answer(s) were cut off (done_reason = length)`);
console.log(`saved: ${outFile}`);