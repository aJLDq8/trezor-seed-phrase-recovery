import { createHash } from "node:crypto";
import { parseMnemonic, normalizeWord } from "./format.ts";

export interface RecoveryCandidate {
  index: number;
  word: string;
  mnemonic: string[];
  checksumHex: string;
}

export interface RecoveryReport {
  valid: boolean;
  length: number;
  missingIndex: number;
  candidates: RecoveryCandidate[];
  checksumHex: string;
}

export class Wordlist {
  private readonly indexByWord: Map<string, number>;
  private readonly wordByIndex: string[];

  constructor(words: readonly string[]) {
    if (words.length !== 2048) {
      throw new Error(`BIP39 wordlist must contain 2048 words; received ${words.length}.`);
    }
    this.indexByWord = new Map();
    this.wordByIndex = [];
    for (let i = 0; i < words.length; i += 1) {
      const word = normalizeWord(words[i]);
      if (this.indexByWord.has(word)) {
        throw new Error(`Duplicate word in wordlist: ${word}`);
      }
      this.indexByWord.set(word, i);
      this.wordByIndex.push(word);
    }
  }

  static fromText(text: string): Wordlist {
    const words = text
      .split(/\r?\n/)
      .map((line) => normalizeWord(line))
      .filter((line) => line.length > 0);
    return new Wordlist(words);
  }

  indexOf(word: string): number {
    const found = this.indexByWord.get(normalizeWord(word));
    return found === undefined ? -1 : found;
  }

  has(word: string): boolean {
    return this.indexOf(word) !== -1;
  }

  wordAt(index: number): string {
    if (!Number.isInteger(index) || index < 0 || index >= this.wordByIndex.length) {
      throw new Error(`Wordlist index out of range: ${index}`);
    }
    return this.wordByIndex[index];
  }
}

export function entropyBitsForLength(length: number): number {
  if (length === 12) return 128;
  if (length === 15) return 160;
  if (length === 18) return 192;
  if (length === 21) return 224;
  if (length === 24) return 256;
  throw new Error(`Unsupported mnemonic length: ${length}`);
}

export function checksumBitsForLength(length: number): number {
  return entropyBitsForLength(length) / 32;
}

export function indicesToBits(indices: readonly number[]): string {
  let bits = "";
  for (const index of indices) {
    if (!Number.isInteger(index) || index < 0 || index > 2047) {
      throw new Error(`Word index out of range: ${index}`);
    }
    bits += index.toString(2).padStart(11, "0");
  }
  return bits;
}

export function bitsToIndices(bits: string): number[] {
  if (bits.length % 11 !== 0) {
    throw new Error("Bit string length must be a multiple of 11.");
  }
  const indices: number[] = [];
  for (let i = 0; i < bits.length; i += 11) {
    indices.push(Number.parseInt(bits.slice(i, i + 11), 2));
  }
  return indices;
}

export function checksumHexFromEntropy(entropy: Buffer, checksumBits: number): string {
  const digest = createHash("sha256").update(entropy).digest();
  const bitString = digest
    .toString("hex")
    .split("")
    .map((char) => Number.parseInt(char, 16).toString(2).padStart(4, "0"))
    .join("");
  return bitString.slice(0, checksumBits);
}

export function entropyFromBits(bits: string): Buffer {
  const byteLength = bits.length / 8;
  const bytes: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    bytes.push(Number.parseInt(bits.slice(i, i + 8), 2));
  }
  return Buffer.from(bytes.slice(0, byteLength));
}

export class RecoveryEngine {
  private readonly wordlist: Wordlist;

  constructor(wordlist: Wordlist) {
    this.wordlist = wordlist;
  }

  validate(words: readonly string[]): boolean {
    try {
      this.verify(words);
      return true;
    } catch {
      return false;
    }
  }

  verify(words: readonly string[]): string {
    const entropyBits = entropyBitsForLength(words.length);
    const checksumBits = checksumBitsForLength(words.length);
    const indices: number[] = [];
    for (const word of words) {
      const index = this.wordlist.indexOf(word);
      if (index === -1) {
        throw new Error(`Word not found in BIP39 wordlist: ${word}`);
      }
      indices.push(index);
    }
    const bits = indicesToBits(indices);
    const entropy = entropyFromBits(bits.slice(0, entropyBits));
    const expected = checksumHexFromEntropy(entropy, checksumBits);
    const actual = bits.slice(entropyBits, entropyBits + checksumBits);
    if (expected !== actual) {
      throw new Error(`Checksum mismatch: expected ${expected}, received ${actual}.`);
    }
    return actual;
  }

  recover(input: string): RecoveryReport {
    const parsed = parseMnemonic(input);
    const words = parsed.words;
    const entropyBits = entropyBitsForLength(parsed.length);
    const checksumBits = checksumBitsForLength(parsed.length);
    const candidates: RecoveryCandidate[] = [];

    if (parsed.hasMissing) {
      const missingIndex = parsed.missingIndex;
      for (let candidateIndex = 0; candidateIndex < 2048; candidateIndex += 1) {
        const candidateWord = this.wordlist.wordAt(candidateIndex);
        const trial = words.slice();
        trial[missingIndex] = candidateWord;
        const indices = trial.map((word) => this.wordlist.indexOf(word));
        if (indices.some((index) => index === -1)) {
          continue;
        }
        const bits = indicesToBits(indices);
        const entropy = entropyFromBits(bits.slice(0, entropyBits));
        const expected = checksumHexFromEntropy(entropy, checksumBits);
        const actual = bits.slice(entropyBits, entropyBits + checksumBits);
        if (expected === actual) {
          candidates.push({
            index: candidateIndex,
            word: candidateWord,
            mnemonic: trial,
            checksumHex: actual,
          });
        }
      }
      return {
        valid: candidates.length > 0,
        length: parsed.length,
        missingIndex,
        candidates,
        checksumHex: candidates.length > 0 ? candidates[0].checksumHex : "",
      };
    }

    const checksumHex = this.verify(words);
    return {
      valid: true,
      length: parsed.length,
      missingIndex: -1,
      candidates: [
        {
          index: this.wordlist.indexOf(words[0]),
          word: words[0],
          mnemonic: words.slice(),
          checksumHex,
        },
      ],
      checksumHex,
    };
  }
}
