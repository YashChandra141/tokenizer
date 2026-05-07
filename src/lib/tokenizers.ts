// src/lib/tokenizers.ts
// Pure JS Browser-safe Tokenizer
// Simulates approximate token counting for various LLMs

export interface TokenizationResult {
  tokens: string[];
  text: string;
  count: number;
  isExact: boolean; // Always false for this heuristic
  modelUsed: string;
}

/**
 * A simple heuristic tokenizer that works in the browser.
 * It roughly approximates token counts based on words, spaces, and punctuation.
 */
function heuristicTokenize(text: string): string[] {
  if (!text) return [];
  // A simple, robust regex to split text into potential tokens.
  // It matches whitespace, words, numbers, and individual punctuation characters.
  const parts = text.match(/\s+|\b[\w']+\b|\d+|[.!?;:,]/g);
  return parts ? parts.filter((part) => part.length > 0) : [];
}

/**
 * Adjusts the token count based on the model provider.
 * Different providers have different tokenization strategies.
 */
function adjustCount(count: number, provider: string): number {
  if (provider === 'openai') {
    return Math.ceil(count * 1.3);
  }
  if (provider === 'google') {
    return Math.ceil(count * 1.1);
  }
  if (provider === 'anthropic') {
    return Math.ceil(count * 1.2);
  }
  return count;
}

export async function tokenizeText(text: string, modelId: string): Promise<TokenizationResult> {
  const parts = heuristicTokenize(text);
  const baseCount = parts.length;

  // Infer provider from the model ID for more accurate cost estimation.
  let provider = 'generic';
  if (modelId.includes('gpt')) {
    provider = 'openai';
  } else if (modelId.includes('gemini')) {
    provider = 'google';
  } else if (modelId.includes('claude')) {
    provider = 'anthropic';
  }

  const count = adjustCount(baseCount, provider);

  return {
    tokens: parts,
    text,
    count,
    isExact: false,
    modelUsed: `${provider}-heuristic-1.0`,
  };
}

export function decodeTokens(tokens: string[]): string {
  return tokens.join('');
}
