import { DelayMode } from './types';

export const DATA_FILE = 'data.json';

export const LLM_CONFIG = {
  apiKey: process.env.LLM_API_KEY || '',
  baseUrl: process.env.LLM_BASE_URL || 'https://api.deepseek.com/v1',
  model: process.env.LLM_MODEL || 'deepseek-chat',
};

export const DELAY_RANGES: Record<DelayMode, { first: [number, number]; step: [number, number] }> = {
  instant: { first: [0, 0], step: [0, 0] },
  fast: { first: [5, 15], step: [3, 10] },
  natural: { first: [20, 60], step: [15, 90] },
};

export const MAX_POSTS = 100;
