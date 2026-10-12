/**
 * Custom hook for chat state management
 * Handles sessions, messages, streaming, preferences, persistence, and UI state
 */

import { useReducer, useCallback, useEffect, useMemo } from 'react';
import type {
  ChatState,
  ChatAction,
  ChatSession,
  ChatMessage,
  ModelOption,
  UserProfile,
  UserPreferences,
} from '../types/chat';

export const AVAILABLE_MODELS: ModelOption[] = [
  { id: 'apodex/apodex-1.1-mini:free', name: 'Apodex 1.1 Mini', provider: 'Apodex', description: 'Fast, lightweight & efficient model', tag: 'Fast', isFree: true },
  { id: 'nvidia/nemotron-3-ultra-550b-a55b:free', name: 'Nemotron 3 Ultra', provider: 'NVIDIA', description: 'Exceptional reasoning & in-depth logic', tag: 'Reasoning', isFree: true },
  { id: 'poolside/laguna-s-2.1:free', name: 'Laguna S 2.1', provider: 'Poolside', description: 'Optimized for clean code & architecture', tag: 'Code', isFree: true },
  { id: 'nvidia/nemotron-3.5-lightning:free', name: 'Nemotron 3.5 Lightning', provider: 'NVIDIA', description: 'Sub-second latency & snappy response', tag: 'Ultra-Fast', isFree: true },
  { id: 'fish-audio/s2.1-pro-free:free', name: 'Fish Audio S2.1 Pro', provider: 'Fish Audio', description: 'Audio & multi-modal representation', tag: 'Audio', isFree: true },
  { id: 'inception/mercury-decide:free', name: 'Mercury Decide', provider: 'Inception', description: 'Decision-making & analysis engine', tag: 'Decision', isFree: true },
  { id: 'respan/span-01-lite:free', name: 'Span 01 Lite', provider: 'Respan', description: 'Lightweight & memory efficient', tag: 'Lite', isFree: true },
];

const defaultSettings: UserPreferences = {
  theme: 'dark',
  accentColor: 'indigo',
  fontSize: 'md',
  compactMode: false,
  autoScroll: true,
  soundEnabled: true,
  streamSpeed: 20,
  systemPrompt: 'You are a helpful, expert AI assistant. Provide concise, well-structured answers with code blocks when appropriate.',
  openRouterKey:
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_OPENROUTER_API_KEY) ||
    (typeof import.meta !== 'undefined' && import.meta.env?.ANTHROPIC_AUTH_TOKEN) ||
    '',
  customApiUrl: 'https://openrouter.ai/api/v1/chat/completions',
};

const defaultUser: UserProfile = {
  id: 'user-demo-1',
  name: 'Alex Rivera',
  email: 'alex.rivera@example.com',
  avatar: '',
  preferences: defaultSettings,
};

const generateId = () => `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

const generateSessionTitle = (messages: ChatMessage[]): string => {
  const firstUserMsg = messages.find(m => m.role === 'user');
  if (!firstUserMsg) return 'New Chat';
  const clean = firstUserMsg.content.trim().replace(/\n+/g, ' ');
  return clean.slice(0, 42) + (clean.length > 42 ? '...' : '');
};

const initialState: ChatState = {
  sessions: [],
  activeSessionId: null,
  isSidebarOpen: true,
  isLoading: false,
  currentModel: 'apodex/apodex-1.1-mini:free',
  user: defaultUser,
  settings: defaultSettings,
};

function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'CREATE_SESSION': {
      const sessionId = action.payload?.id || generateId();
      const newSession: ChatSession = {
        id: sessionId,
        title: action.payload?.title || 'New Chat',
        messages: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        model: action.payload?.model || state.currentModel,
        isPinned: false,
      };
      return {
        ...state,
        sessions: [newSession, ...state.sessions],
        activeSessionId: newSession.id,
      };
    }

    case 'SET_ACTIVE_SESSION':
      return {
        ...state,
        activeSessionId: action.payload,
      };

    case 'DELETE_SESSION': {
      const newSessions = state.sessions.filter(s => s.id !== action.payload);
      const newActiveId = state.activeSessionId === action.payload
        ? (newSessions[0]?.id ?? null)
        : state.activeSessionId;
      return {
        ...state,
        sessions: newSessions,
        activeSessionId: newActiveId,
      };
    }

    case 'CLEAR_ALL_SESSIONS':
      return {
        ...state,
        sessions: [],
        activeSessionId: null,
      };

    case 'CLEAR_SESSION_MESSAGES': {
      return {
        ...state,
        sessions: state.sessions.map(s =>
          s.id === action.payload
            ? { ...s, messages: [], updatedAt: new Date() }
            : s
        ),
      };
    }

    case 'TOGGLE_PIN_SESSION': {
      return {
        ...state,
        sessions: state.sessions.map(s =>
          s.id === action.payload
            ? { ...s, isPinned: !s.isPinned, updatedAt: new Date() }
            : s
        ),
      };
    }

    case 'UPDATE_SESSION_TITLE': {
      return {
        ...state,
        sessions: state.sessions.map(s =>
          s.id === action.payload.id
            ? { ...s, title: action.payload.title, updatedAt: new Date() }
            : s
        ),
      };
    }

    case 'ADD_MESSAGE': {
      return {
        ...state,
        sessions: state.sessions.map(s => {
          if (s.id !== action.payload.sessionId) return s;
          const newMessages = [...s.messages, action.payload.message];
          const newTitle = s.title === 'New Chat'
            ? generateSessionTitle(newMessages)
            : s.title;
          return {
            ...s,
            messages: newMessages,
            title: newTitle,
            updatedAt: new Date(),
          };
        }),
      };
    }

    case 'UPDATE_MESSAGE': {
      return {
        ...state,
        sessions: state.sessions.map(s => {
          if (s.id !== action.payload.sessionId) return s;
          return {
            ...s,
            messages: s.messages.map(m =>
              m.id === action.payload.messageId
                ? { ...m, content: action.payload.content }
                : m
            ),
            updatedAt: new Date(),
          };
        }),
      };
    }

    case 'SET_STREAMING': {
      return {
        ...state,
        sessions: state.sessions.map(s => {
          if (s.id !== action.payload.sessionId) return s;
          return {
            ...s,
            messages: s.messages.map(m =>
              m.id === action.payload.messageId
                ? { ...m, isStreaming: action.payload.isStreaming }
                : m
            ),
          };
        }),
      };
    }

    case 'SET_MESSAGE_FEEDBACK': {
      return {
        ...state,
        sessions: state.sessions.map(s => {
          if (s.id !== action.payload.sessionId) return s;
          return {
            ...s,
            messages: s.messages.map(m =>
              m.id === action.payload.messageId
                ? { ...m, feedback: action.payload.feedback }
                : m
            ),
          };
        }),
      };
    }

    case 'DELETE_MESSAGE': {
      return {
        ...state,
        sessions: state.sessions.map(s => {
          if (s.id !== action.payload.sessionId) return s;
          return {
            ...s,
            messages: s.messages.filter(m => m.id !== action.payload.messageId),
            updatedAt: new Date(),
          };
        }),
      };
    }

    case 'TOGGLE_SIDEBAR':
      return {
        ...state,
        isSidebarOpen: !state.isSidebarOpen,
      };

    case 'SET_SIDEBAR_OPEN':
      return {
        ...state,
        isSidebarOpen: action.payload,
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    case 'SET_MODEL':
      return {
        ...state,
        currentModel: action.payload,
        sessions: state.sessions.map(s =>
          s.id === state.activeSessionId ? { ...s, model: action.payload } : s
        ),
      };

    case 'SET_USER':
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };

    case 'UPDATE_SETTINGS': {
      const updatedSettings = { ...state.settings, ...action.payload };
      return {
        ...state,
        settings: updatedSettings,
        user: {
          ...state.user,
          preferences: updatedSettings,
        },
      };
    }

    case 'LOAD_SESSIONS':
      return {
        ...state,
        sessions: action.payload,
        activeSessionId: action.payload[0]?.id ?? null,
      };

    default:
      return state;
  }
}

export function useChat() {
  const [state, dispatch] = useReducer(chatReducer, initialState);

  // Active session
  const activeSession = useMemo(
    () => state.sessions.find(s => s.id === state.activeSessionId) ?? null,
    [state.sessions, state.activeSessionId]
  );

  const messages = activeSession?.messages ?? [];

  // Actions
  const createSession = useCallback((model?: string, title?: string): string => {
    const id = generateId();
    dispatch({ type: 'CREATE_SESSION', payload: { id, model, title } });
    return id;
  }, []);

  const setActiveSession = useCallback((sessionId: string) => {
    dispatch({ type: 'SET_ACTIVE_SESSION', payload: sessionId });
  }, []);

  const deleteSession = useCallback((sessionId: string) => {
    dispatch({ type: 'DELETE_SESSION', payload: sessionId });
  }, []);

  const clearAllSessions = useCallback(() => {
    dispatch({ type: 'CLEAR_ALL_SESSIONS' });
  }, []);

  const clearSessionMessages = useCallback((sessionId: string) => {
    dispatch({ type: 'CLEAR_SESSION_MESSAGES', payload: sessionId });
  }, []);

  const togglePinSession = useCallback((sessionId: string) => {
    dispatch({ type: 'TOGGLE_PIN_SESSION', payload: sessionId });
  }, []);

  const updateSessionTitle = useCallback((id: string, title: string) => {
    dispatch({ type: 'UPDATE_SESSION_TITLE', payload: { id, title } });
  }, []);

  const addMessage = useCallback((message: Omit<ChatMessage, 'id' | 'timestamp'>, targetSessionId?: string) => {
    const targetId = targetSessionId || state.activeSessionId;
    const newMessage: ChatMessage = {
      ...message,
      id: generateId(),
      timestamp: new Date(),
    };
    if (targetId) {
      dispatch({ type: 'ADD_MESSAGE', payload: { sessionId: targetId, message: newMessage } });
    }
    return newMessage;
  }, [state.activeSessionId]);

  const updateMessage = useCallback((messageId: string, content: string, targetSessionId?: string) => {
    const targetId = targetSessionId || state.activeSessionId;
    if (targetId) {
      dispatch({ type: 'UPDATE_MESSAGE', payload: { sessionId: targetId, messageId, content } });
    }
  }, [state.activeSessionId]);

  const setStreaming = useCallback((messageId: string, isStreaming: boolean, targetSessionId?: string) => {
    const targetId = targetSessionId || state.activeSessionId;
    if (targetId) {
      dispatch({ type: 'SET_STREAMING', payload: { sessionId: targetId, messageId, isStreaming } });
    }
  }, [state.activeSessionId]);

  const setMessageFeedback = useCallback((messageId: string, feedback: 'like' | 'dislike' | null) => {
    if (state.activeSessionId) {
      dispatch({ type: 'SET_MESSAGE_FEEDBACK', payload: { sessionId: state.activeSessionId, messageId, feedback } });
    }
  }, [state.activeSessionId]);

  const deleteMessage = useCallback((messageId: string) => {
    if (state.activeSessionId) {
      dispatch({ type: 'DELETE_MESSAGE', payload: { sessionId: state.activeSessionId, messageId } });
    }
  }, [state.activeSessionId]);

  const toggleSidebar = useCallback(() => {
    dispatch({ type: 'TOGGLE_SIDEBAR' });
  }, []);

  const setSidebarOpen = useCallback((open: boolean) => {
    dispatch({ type: 'SET_SIDEBAR_OPEN', payload: open });
  }, []);

  const setLoading = useCallback((loading: boolean) => {
    dispatch({ type: 'SET_LOADING', payload: loading });
  }, []);

  const setModel = useCallback((model: string) => {
    dispatch({ type: 'SET_MODEL', payload: model });
  }, []);

  const setUser = useCallback((user: Partial<UserProfile>) => {
    dispatch({ type: 'SET_USER', payload: user });
  }, []);

  const updateSettings = useCallback((settings: Partial<UserPreferences>) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: settings });
  }, []);

  // Persist to localStorage on mount and change
  useEffect(() => {
    const saved = localStorage.getItem('chat-sessions');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const sessions = parsed.map((s: any) => ({
            ...s,
            createdAt: new Date(s.createdAt),
            updatedAt: new Date(s.updatedAt),
            messages: s.messages.map((m: any) => ({
              ...m,
              timestamp: new Date(m.timestamp),
            })),
          }));
          dispatch({ type: 'LOAD_SESSIONS', payload: sessions });
        }
      } catch (e) {
        console.error('Failed to load sessions from storage', e);
      }
    }

    const savedSettings = localStorage.getItem('chat-settings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        dispatch({ type: 'UPDATE_SETTINGS', payload: parsed });
      } catch {
        // ignore
      }
    }

    const savedUser = localStorage.getItem('chat-user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        dispatch({ type: 'SET_USER', payload: parsed });
      } catch {
        // ignore
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('chat-sessions', JSON.stringify(state.sessions));
  }, [state.sessions]);

  useEffect(() => {
    localStorage.setItem('chat-settings', JSON.stringify(state.settings));
  }, [state.settings]);

  useEffect(() => {
    localStorage.setItem('chat-user', JSON.stringify(state.user));
  }, [state.user]);

  return {
    // State
    sessions: state.sessions,
    activeSession,
    activeSessionId: state.activeSessionId,
    messages,
    isSidebarOpen: state.isSidebarOpen,
    isLoading: state.isLoading,
    currentModel: state.currentModel,
    user: state.user,
    settings: state.settings,
    availableModels: AVAILABLE_MODELS,

    // Actions
    createSession,
    setActiveSession,
    deleteSession,
    clearAllSessions,
    clearSessionMessages,
    togglePinSession,
    updateSessionTitle,
    addMessage,
    updateMessage,
    setStreaming,
    setMessageFeedback,
    deleteMessage,
    toggleSidebar,
    setSidebarOpen,
    setLoading,
    setModel,
    setUser,
    updateSettings,
  };
}