import test from "node:test";
import assert from "node:assert/strict";
import { RecoveryEngine, Wordlist, checksumHexFromEntropy, entropyBitsForLength } from "../lib/engine.ts";
import { parseMnemonic } from "../lib/format.ts";

const SAMPLE_WORDS = [
  "abandon",
  "ability",
