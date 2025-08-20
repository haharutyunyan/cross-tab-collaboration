export type ThemeMode = 'light' | 'dark';

export interface User {
  id: string; // equals broadcast sourceName
  name: string;
  avatarUrl: string;
  lastActive: number; // epoch ms
}

export interface ChatMessage {
  id: string;
  userId: string;
  text: string;
  timestamp: number;
  expiresAt?: number; // epoch ms
}

export interface TypingState {
  [userId: string]: {
    isTyping: boolean;
    updatedAt: number;
  };
}

export interface CounterState {
  value: number;
  lastUpdatedBy?: string; // userId
  lastUpdatedAt?: number;
}

export interface ActivityItem {
  id: string;
  type:
    | 'join'
    | 'leave'
    | 'chat'
    | 'delete'
    | 'counter'
    | 'typing'
    | 'theme'
    | 'sync';
  userId?: string;
  message?: string;
  timestamp: number;
}

export interface CollaborativeState {
  users: Record<string, User>;
  messages: ChatMessage[];
  counter: CounterState;
  typing: TypingState;
  theme: ThemeMode;
}
