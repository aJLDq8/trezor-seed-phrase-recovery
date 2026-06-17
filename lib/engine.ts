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
