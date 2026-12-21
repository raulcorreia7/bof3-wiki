// Runs independent check steps concurrently and reports each step in declaration order. Steps with
// a dependency wait for it and skip when it fails, preserving the sequential gate's short-circuit.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const localBin = (name) => {
  const file = join(root, "node_modules", ".bin", process.platform === "win32" ? `${name}.cmd` : name);
  return existsSync(file) ? file : name;
};

const steps = [
  { name: "format", commands: [[localBin("dprint"), ["check"]]] },
  { name: "pages", commands: [["python3", ["tools/check_pages.py"]]] },
  { name: "build", commands: [[localBin("astro"), ["build"]]] },
  {
    name: "diagrams",
    needs: ["build"],
    commands: [[process.execPath, ["tools/check_diagrams.mjs"]]],
  },
  { name: "links", needs: ["build"], commands: [["tools/check_links.sh", []]] },
];

const run = (command, args, write) =>
  new Promise((resolve) => {
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };
    const child = spawn(command, args, { cwd: root, env: process.env });
    child.stdout.on("data", (chunk) => write("stdout", chunk));
    child.stderr.on("data", (chunk) => write("stderr", chunk));
    child.on("error", (error) => {
      write("stderr", Buffer.from(`${error.message}\n`));
      finish({ code: 1 });
    });
    child.on("close", (code, signal) => finish({ code: code ?? (signal ? 1 : 0), signal }));
  });

const runStep = async (step) => {
  const output = [];
  const write = (stream, chunk) => output.push([stream, chunk]);
  let code = 0;
  let signal = null;
  for (const [command, args] of step.commands) {
    const result = await run(command, args, write);
    code = result.code;
    signal = result.signal ?? null;
    if (code !== 0) break;
  }
  return { code, signal, output, skipped: false };
};

console.log("check: format, pages and build in parallel; diagrams and links after build");
const promises = new Map();
for (const step of steps) {
  const dependencies = (step.needs ?? []).map((name) => promises.get(name));
  const promise = (async () => {
    for (const dependency of dependencies) {
      const result = await dependency;
      if (result.code !== 0) return { code: 0, signal: null, output: [], skipped: true };
    }
    return runStep(step);
  })();
  promises.set(step.name, promise);
}
const settled = await Promise.all(steps.map(({ name }) => promises.get(name)));

const failures = [];
for (const [index, step] of steps.entries()) {
  const result = settled[index];
  const status = result.skipped
    ? "skipped"
    : result.code === 0
    ? "ok"
    : `failed (${result.signal ?? result.code})`;
  process.stdout.write(`\n== ${step.name}: ${status} ==\n`);
  for (const [stream, chunk] of result.output) {
    (stream === "stderr" ? process.stderr : process.stdout).write(chunk);
  }
  if (result.code !== 0) failures.push({ name: step.name, code: result.code });
}

if (failures.length > 0) {
  process.stderr.write(`\ncheck failed: ${failures.map(({ name }) => name).join(", ")}\n`);
  process.exitCode = failures[0].code;
}
