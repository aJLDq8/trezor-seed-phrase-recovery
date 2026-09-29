import test from "node:test";
import assert from "node:assert/strict";
import { RecoveryEngine, Wordlist, checksumHexFromEntropy, entropyBitsForLength } from "../lib/engine.ts";
import { parseMnemonic } from "../lib/format.ts";

const SAMPLE_WORDS = [
  "abandon",
  "ability",
  "able",
  "about",
  "above",
  "absent",
  "absorb",
  "abstract",
  "absurd",
  "abuse",
  "access",
  "accident",
  "account",
  "accuse",
  "achieve",
  "acid",
  "acoustic",
  "acquire",
  "across",
  "act",
  "action",
  "actor",
  "actress",
  "actual",
  "adapt",
  "add",
  "addict",
  "address",
  "adjust",
  "admit",
  "adult",
  "advance",
];

function buildWordlist(): Wordlist {
  const words: string[] = [];
  for (let i = 0; i < 2048; i += 1) {
    if (i < SAMPLE_WORDS.length) {
      words.push(SAMPLE_WORDS[i]);
    } else {
      words.push(`word${i}`);
    }
  }
  return new Wordlist(words);
}

function buildValidMnemonic(wordlist: Wordlist): string[] {
