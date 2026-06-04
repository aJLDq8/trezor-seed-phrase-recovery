#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { RecoveryEngine, Wordlist } from "../lib/engine.ts";
import { formatCandidate, formatMnemonic } from "../lib/format.ts";

interface CliOptions {
  wordlistPath: string;
  mnemonic: string;
