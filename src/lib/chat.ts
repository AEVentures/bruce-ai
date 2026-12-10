import type { ChatMessage, WorkerChatMessage } from '../types';
import { offlineAnswer } from './persona';

const API_URL = import.meta.env.VITE_BRUCE_API_URL ?? 'https://bruce-ai.mccastellano.workers.dev';

export function toWorkerMessages(messages: ChatMessage[]): WorkerChatMessage[] {
  return messages
    .filter((message) => message.content.trim().length > 0)
    .slice(-10)
    .map(({ role, content }) => ({ role, content }));
}

export async function askBruce(messages: ChatMessage[], signal?: AbortSignal): Promise<string> {
  const response = await fetch(`${API_URL}/api/chat`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json'
    },
    body: JSON.stringify({ messages: toWorkerMessages(messages) }),
    signal
  });

  if (!response.ok) {
    throw new Error(`Bruce AI service returned ${response.status}`);
  }

  const data = (await response.json()) as { response?: unknown };
  if (typeof data.response !== 'string' || data.response.trim().length === 0) {
    throw new Error('Bruce AI service returned an empty response');
  }

  return data.response.trim();
}

export async function askBruceWithFallback(messages: ChatMessage[], signal?: AbortSignal): Promise<{ text: string; offline: boolean }> {
  const latest = [...messages].reverse().find((message) => message.role === 'user');
  try {
    return { text: await askBruce(messages, signal), offline: false };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    return { text: offlineAnswer(latest?.content ?? ''), offline: true };
  }
}

export function makeId(): string {
  if ('randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
