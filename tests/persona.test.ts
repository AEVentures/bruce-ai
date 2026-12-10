import { describe, expect, it } from 'vitest';
import { offlineAnswer } from '../src/lib/persona';
import { toWorkerMessages } from '../src/lib/chat';
import type { ChatMessage } from '../src/types';

describe('offline Bruce persona fallback', () => {
  it('answers Fiixx Foundation questions with verified positioning', () => {
    const answer = offlineAnswer('What does The Fiixx Foundation do?');
    expect(answer).toContain('connects influential people');
    expect(answer).toContain('veterans');
    expect(answer).toContain('transparency');
  });

  it('explains the quarterly event model', () => {
    const answer = offlineAnswer('How do quarterly events work?');
    expect(answer).toContain('Quarterly Fiixx events');
    expect(answer).toContain('affiliate 501(c)(3) partners');
    expect(answer).toContain('reciprocates');
  });

  it('covers Bruce’s barbershop-to-film path', () => {
    const answer = offlineAnswer('Tell me about film and the barber shops');
    expect(answer).toContain('twelve GQ barbershops');
    expect(answer).toContain('method actor');
  });
});

describe('chat request shaping', () => {
  it('keeps only the latest ten user/assistant messages', () => {
    const messages: ChatMessage[] = Array.from({ length: 14 }, (_, index) => ({
      id: String(index),
      role: index % 2 === 0 ? 'user' : 'assistant',
      content: `message ${index}`
    }));

    const shaped = toWorkerMessages(messages);
    expect(shaped).toHaveLength(10);
    expect(shaped[0]?.content).toBe('message 4');
    expect(shaped.at(-1)?.content).toBe('message 13');
  });
});
