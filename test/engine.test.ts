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
  const entropy = Buffer.from("00".repeat(16), "hex");
  const checksum = checksumHexFromEntropy(entropy, 4);
  const bits = "0".repeat(entropyBitsForLength(12)) + checksum;
  const indices: number[] = [];
  for (let i = 0; i < bits.length; i += 11) {
    indices.push(Number.parseInt(bits.slice(i, i + 11), 2));
  }
  return indices.map((index) => wordlist.wordAt(index));
}

test("checksum validation accepts a constructed valid mnemonic", () => {
  const wordlist = buildWordlist();
  const engine = new RecoveryEngine(wordlist);
  const words = buildValidMnemonic(wordlist);
  assert.equal(engine.validate(words), true);
});

test("recovery finds the missing word and repairs the checksum", () => {
  const wordlist = buildWordlist();
  const engine = new RecoveryEngine(wordlist);
  const words = buildValidMnemonic(wordlist);
  const damaged = words.slice();
  damaged[5] = "?";
  const parsed = parseMnemonic(damaged.join(" "));
  assert.equal(parsed.hasMissing, true);
  assert.equal(parsed.missingIndex, 5);
  const report = engine.recover(damaged.join(" "));
  assert.equal(report.valid, true);
  assert.ok(report.candidates.some((candidate) => candidate.word === words[5]));
});
