// Runs independent check steps concurrently and reports each step in declaration order. Steps with
// a dependency wait for it and skip when it fails, preserving the sequential gate's short-circuit.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

type OutputChunk = [stream: "stdout" | "stderr", chunk: Buffer];
type CommandSpec = [command: string, args: string[]];

interface CheckStep {
  name: string;
  needs?: string[];
  commands: CommandSpec[];
}

interface CommandResult {
  code: number;
  signal: NodeJS.Signals | null;
}

interface StepResult extends CommandResult {
  output: OutputChunk[];
  skipped: boolean;
}

const root = fileURLToPath(new URL("..", import.meta.url));
const localBin = (name: string): string => {
  const file = join(
    root,
    "node_modules",
    ".bin",
    process.platform === "win32" ? `${name}.cmd` : name,
  );
  return existsSync(file) ? file : name;
};

const steps: CheckStep[] = [
  { name: "format", commands: [[localBin("dprint"), ["check"]]] },
  { name: "pages", commands: [["python3", ["tools/check_pages.py"]]] },
  { name: "build", commands: [[localBin("astro"), ["build"]]] },
  { name: "typecheck", needs: ["build"], commands: [[localBin("tsc"), ["--noEmit"]]] },
  {
    name: "diagrams",
    needs: ["build"],
    commands: [[process.execPath, ["tools/check_diagrams.ts"]]],
  },
  { name: "links", needs: ["build"], commands: [["tools/check_links.sh", []]] },
];

const run = (
  command: string,
  args: string[],
  write: (stream: "stdout" | "stderr", chunk: Buffer) => void,
): Promise<CommandResult> =>
  new Promise((resolve) => {
    let settled = false;
    const finish = (result: CommandResult): void => {
      if (settled) return;
      settled = true;
      resolve(result);
    };
    const child = spawn(command, args, { cwd: root, env: process.env });
    child.stdout.on("data", (chunk: Buffer) => write("stdout", chunk));
    child.stderr.on("data", (chunk: Buffer) => write("stderr", chunk));
    child.on("error", (error: Error) => {
      write("stderr", Buffer.from(`${error.message}\n`));
      finish({ code: 1, signal: null });
    });
    child.on("close", (code, signal) => finish({ code: code ?? (signal ? 1 : 0), signal }));
  });

const runStep = async (step: CheckStep): Promise<StepResult> => {
  const output: OutputChunk[] = [];
  const write = (stream: "stdout" | "stderr", chunk: Buffer): void => {
    output.push([stream, chunk]);
  };
  let code = 0;
  let signal: NodeJS.Signals | null = null;
  for (const [command, args] of step.commands) {
    const result = await run(command, args, write);
    code = result.code;
    signal = result.signal;
    if (code !== 0) break;
  }
  return { code, signal, output, skipped: false };
};

console.log(
  "check: format, pages and build in parallel; typecheck, diagrams and links after build",
);
const promises = new Map<string, Promise<StepResult>>();
for (const step of steps) {
  const dependencies = (step.needs ?? [])
    .map((name) => promises.get(name))
    .filter((dep): dep is Promise<StepResult> => dep !== undefined);
  const promise = (async (): Promise<StepResult> => {
    for (const dependency of dependencies) {
      const result = await dependency;
      if (result.code !== 0) return { code: 0, signal: null, output: [], skipped: true };
    }
    return runStep(step);
  })();
  promises.set(step.name, promise);
}
const settled = await Promise.all(
  steps.map(({ name }) => {
    const promise = promises.get(name);
    if (!promise) throw new Error(`missing step promise: ${name}`);
    return promise;
  }),
);

const failures: Array<{ name: string; code: number }> = [];
for (const [index, step] of steps.entries()) {
  const result = settled[index];
  if (!result) continue;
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
  process.exitCode = failures[0]?.code ?? 1;
}
