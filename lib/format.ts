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
  let missingIndex = -1;

  for (let i = 0; i < rawTokens.length; i += 1) {
    const token = rawTokens[i];
    if (token === "?" || token === "_" || token === "*") {
      if (missingIndex !== -1) {
        throw new Error("Only one missing word placeholder is supported per mnemonic.");
      }
      missingIndex = i;
      words.push("");
      continue;
    }
    words.push(normalizeWord(token));
  }

  if (!VALID_LENGTHS.includes(words.length)) {
    throw new Error(
      `Mnemonic must contain 12, 15, 18, 21 or 24 words; received ${words.length}.`
    );
  }

  return {
    words,
    length: words.length,
    hasMissing: missingIndex !== -1,
    missingIndex,
  };
}

export function formatMnemonic(words: readonly string[], groupSize = 6): string {
  const groups: string[] = [];
  for (let i = 0; i < words.length; i += groupSize) {
    groups.push(words.slice(i, i + groupSize).join(" "));
  }
  return groups.join("\n");
}

export function formatCandidate(index: number, word: string, checksumHex: string): string {
  return `${String(index).padStart(2, "0")}. ${word.padEnd(10)} checksum=${checksumHex}`;
}
