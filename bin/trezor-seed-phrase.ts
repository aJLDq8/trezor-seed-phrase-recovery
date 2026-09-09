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
