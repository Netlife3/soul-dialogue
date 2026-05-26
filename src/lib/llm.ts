import { LLM_CONFIG } from './constants';

interface ChatOptions {
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
  responseFormat?: { type: string };
}

export async function llmChat(messages: { role: string; content: string }[], options: ChatOptions = {}) {
  const res = await fetch(LLM_CONFIG.baseUrl + '/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + LLM_CONFIG.apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: LLM_CONFIG.model,
      messages,
      temperature: options.temperature ?? 0.8,
      max_tokens: options.maxTokens ?? 1024,
      stream: options.stream ?? false,
      response_format: options.responseFormat,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || 'LLM API error');
  }
  return res;
}
