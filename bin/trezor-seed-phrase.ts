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
