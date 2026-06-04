import { createHash } from "node:crypto";
import { parseMnemonic, normalizeWord } from "./format.ts";

export interface RecoveryCandidate {
  index: number;
  word: string;
  mnemonic: string[];
  checksumHex: string;
