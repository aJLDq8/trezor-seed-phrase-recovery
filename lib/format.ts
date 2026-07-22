export const VALID_LENGTHS: readonly number[] = [12, 15, 18, 21, 24];

export interface ParsedMnemonic {
  words: string[];
  length: number;
  hasMissing: boolean;
  missingIndex: number;
}

export function normalizeWord(raw: string): string {
  return raw.trim().toLowerCase();
}

export function parseMnemonic(input: string): ParsedMnemonic {
  const rawTokens = input.trim().split(/\s+/).filter((token) => token.length > 0);
  const words: string[] = [];
