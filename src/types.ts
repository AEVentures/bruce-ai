export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  offline?: boolean;
}

export interface WorkerChatMessage {
  role: ChatRole;
  content: string;
}

export type TwinMood = 'ready' | 'thinking' | 'speaking' | 'listening';
