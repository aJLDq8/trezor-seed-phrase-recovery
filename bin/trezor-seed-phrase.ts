#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { RecoveryEngine, Wordlist } from "../lib/engine.ts";
import { formatCandidate, formatMnemonic } from "../lib/format.ts";

interface CliOptions {
  wordlistPath: string;
  mnemonic: string;
  json: boolean;
}

function parseArgs(argv: readonly string[]): CliOptions {
  let wordlistPath = "";
  let mnemonic = "";
  let json = false;
  const positional: string[] = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--wordlist") {
      wordlistPath = argv[i + 1] ?? "";
      i += 1;
      continue;
    }
    if (arg === "--json") {
      json = true;
      continue;
    }
    if (arg.startsWith("--wordlist=")) {
      wordlistPath = arg.slice("--wordlist=".length);
      continue;
    }
    positional.push(arg);
  }

  mnemonic = positional.join(" ");
  if (!wordlistPath) {
    throw new Error("Missing --wordlist <path> argument.");
  }
  if (!mnemonic) {
    throw new Error("Missing mnemonic words as positional arguments.");
  }
  return { wordlistPath, mnemonic, json };
}

function main(): void {
  const options = parseArgs(process.argv.slice(2));
  const wordlistText = readFileSync(options.wordlistPath, "utf8");
  const wordlist = Wordlist.fromText(wordlistText);
  const engine = new RecoveryEngine(wordlist);
  const report = engine.recover(options.mnemonic);

  if (options.json) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    return;
  }

  if (!report.valid) {
    process.stdout.write("No valid checksum candidate found.\n");
    process.exitCode = 1;
    return;
  }

  if (report.missingIndex >= 0) {
    process.stdout.write(
      `Missing word at position ${report.missingIndex + 1}; ${report.candidates.length} candidate(s) found.\n\n`
    );
    for (const candidate of report.candidates) {
      process.stdout.write(`${formatCandidate(candidate.index, candidate.word, candidate.checksumHex)}\n`);
    }
    process.stdout.write(`\n${formatMnemonic(report.candidates[0].mnemonic)}\n`);
    return;
  }

  process.stdout.write("Checksum valid.\n");
  process.stdout.write(`${formatMnemonic(report.candidates[0].mnemonic)}\n`);
}

main();
