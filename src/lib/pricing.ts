// src/lib/pricing.ts

export interface ModelPricing {
  id: string;
  name: string;
  provider: 'openai' | 'anthropic' | 'google' | 'generic';
  inputPricePerMillion: number;
  outputPricePerMillion: number;
  contextWindow: number; // In tokens
  description: string;
}

export const MODELS: ModelPricing[] = [
  // OpenAI
  {
    id: 'gpt-5.5',
    name: 'GPT-5.5',
    provider: 'openai',
    inputPricePerMillion: 5.50,
    outputPricePerMillion: 16.50,
    contextWindow: 2000000, // 2M context
    description: 'Latest flagship model with optimal performance and cost.'
  },
  {
    id: 'gpt-5.4',
    name: 'GPT-5.4',
    provider: 'openai',
    inputPricePerMillion: 2.90,
    outputPricePerMillion: 10.00,
    contextWindow: 2000000,
    description: 'High performance model with strong reasoning capabilities.'
  },
  {
    id: 'gpt-4.1',
    name: 'GPT-4.1',
    provider: 'openai',
    inputPricePerMillion: 2.00,
    outputPricePerMillion: 8.00,
    contextWindow: 1048576,
    description: 'Versatile model for complex tasks, coding, and writing.'
  },
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'openai',
    inputPricePerMillion: 1.50,
    outputPricePerMillion: 6.00,
    contextWindow: 128000,
    description: 'Fastest model with multimodal capabilities.'
  },
  {
    id: 'gpt-4o-mini',
    name: 'GPT-4o Mini',
    provider: 'openai',
    inputPricePerMillion: 0.15,
    outputPricePerMillion: 0.60,
    contextWindow: 128000,
    description: 'Cost-effective model for simple tasks.'
  },
  // Anthropic
  {
    id: 'claude-5',
    name: 'Claude 5',
    provider: 'anthropic',
    inputPricePerMillion: 4.80,
    outputPricePerMillion: 24.00,
    contextWindow: 200000,
    description: 'Latest generation with exceptional reasoning and safety.'
  },
  {
    id: 'claude-4',
    name: 'Claude 4',
    provider: 'anthropic',
    inputPricePerMillion: 2.80,
    outputPricePerMillion: 14.00,
    contextWindow: 200000,
    description: 'Advanced model for enterprise-grade applications.'
  },
  {
    id: 'claude-3-5-sonnet',
    name: 'Claude 3.5 Sonnet',
    provider: 'anthropic',
    inputPricePerMillion: 3.00,
    outputPricePerMillion: 15.00,
    contextWindow: 200000,
    description: 'Balanced performance and cost for various use cases.'
  },
  {
    id: 'claude-3-5-haiku',
    name: 'Claude 3.5 Haiku',
    provider: 'anthropic',
    inputPricePerMillion: 0.25,
    outputPricePerMillion: 1.25,
    contextWindow: 200000,
    description: 'Fastest and most cost-effective model for quick tasks.'
  },
  {
    id: 'claude-3-opus',
    name: 'Claude 3 Opus',
    provider: 'anthropic',
    inputPricePerMillion: 15.00,
    outputPricePerMillion: 75.00,
    contextWindow: 200000,
    description: 'Deep reasoning and analysis for complex workflows.'
  },
  // Google
  {
    id: 'gemini-3-1-pro',
    name: 'Gemini 3.1 Pro',
    provider: 'google',
    inputPricePerMillion: 1.50,
    outputPricePerMillion: 2.50,
    contextWindow: 1048576,
    description: 'Highly capable model for diverse tasks.'
  },
  {
    id: 'gemini-1-5-pro',
    name: 'Gemini 1.5 Pro',
    provider: 'google',
    inputPricePerMillion: 1.25,
    outputPricePerMillion: 1.50,
    contextWindow: 2000000,
    description: 'Long context and multimodal understanding.'
  },
  {
    id: 'gemini-1-5-flash',
    name: 'Gemini 1.5 Flash',
    provider: 'google',
    inputPricePerMillion: 0.20,
    outputPricePerMillion: 0.80,
    contextWindow: 1048576,
    description: 'Lightning fast for high-volume applications.'
  },
  {
    id: 'gemini-ultra',
    name: 'Gemini Ultra',
    provider: 'google',
    inputPricePerMillion: 5.00,
    outputPricePerMillion: 10.00,
    contextWindow: 128000,
    description: 'Most powerful model for highly complex tasks.'
  },
];

export interface CostCalculation {
  model: ModelPricing;
  inputTokens: number;
  outputTokens: number;
  inputCost: number;
  outputCost: number;
  totalCost: number;
}

export function calculateCost(model: ModelPricing, inputTokens: number, outputTokens: number): CostCalculation {
  const inputCost = (inputTokens / 1000000) * model.inputPricePerMillion;
  const outputCost = (outputTokens / 1000000) * model.outputPricePerMillion;

  return {
    model,
    inputTokens,
    outputTokens,
    inputCost,
    outputCost,
    totalCost: inputCost + outputCost,
  };
}
