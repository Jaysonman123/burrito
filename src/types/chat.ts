/**
 * Type definitions for the AI Chat Interface
 */

export type MessageRole = 'user' | 'assistant' | 'system';

export interface FileAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  content?: string;
  previewUrl?: string;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
  model?: string;
  attachments?: FileAttachment[];
  feedback?: 'like' | 'dislike' | null;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
  model: string;
  isPinned?: boolean;
}

export interface ModelOption {
  id: string;
  name: string;
  description?: string;
  provider: string;
  tag?: string;
  isFree?: boolean;
}

export interface UserPreferences {
  theme: 'dark' | 'oled' | 'light' | 'cyberpunk';
  accentColor: 'indigo' | 'violet' | 'emerald' | 'cyan' | 'rose' | 'amber';
  fontSize: 'sm' | 'md' | 'lg';
  compactMode: boolean;
  autoScroll: boolean;
  soundEnabled: boolean;
  streamSpeed: number; // ms per token or multiplier
  systemPrompt: string;
  openRouterKey: string;
  customApiUrl?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  preferences: UserPreferences;
}

export interface ChatState {
  sessions: ChatSession[];
  activeSessionId: string | null;
  isSidebarOpen: boolean;
  isLoading: boolean;
  currentModel: string;
  user: UserProfile;
  settings: UserPreferences;
}

export type ChatAction =
  | { type: 'CREATE_SESSION'; payload?: { id?: string; model?: string; title?: string } }
  | { type: 'SET_ACTIVE_SESSION'; payload: string }
  | { type: 'DELETE_SESSION'; payload: string }
  | { type: 'CLEAR_ALL_SESSIONS' }
  | { type: 'CLEAR_SESSION_MESSAGES'; payload: string }
  | { type: 'TOGGLE_PIN_SESSION'; payload: string }
  | { type: 'UPDATE_SESSION_TITLE'; payload: { id: string; title: string } }
  | { type: 'ADD_MESSAGE'; payload: { sessionId: string; message: ChatMessage } }
  | { type: 'UPDATE_MESSAGE'; payload: { sessionId: string; messageId: string; content: string } }
  | { type: 'SET_STREAMING'; payload: { sessionId: string; messageId: string; isStreaming: boolean } }
  | { type: 'SET_MESSAGE_FEEDBACK'; payload: { sessionId: string; messageId: string; feedback: 'like' | 'dislike' | null } }
  | { type: 'DELETE_MESSAGE'; payload: { sessionId: string; messageId: string } }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'SET_SIDEBAR_OPEN'; payload: boolean }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_MODEL'; payload: string }
  | { type: 'SET_USER'; payload: Partial<UserProfile> }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<UserPreferences> }
  | { type: 'LOAD_SESSIONS'; payload: ChatSession[] };