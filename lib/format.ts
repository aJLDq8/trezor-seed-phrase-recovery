export const VALID_LENGTHS: readonly number[] = [12, 15, 18, 21, 24];

export interface ParsedMnemonic {
  words: string[];
  length: number;
  hasMissing: boolean;
  missingIndex: number;
}
