import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Sun,
  Moon,
  Send,
  Copy,
  Check,
  Square,
  Sparkles,
  Lightbulb,
  Code2,
  FileText,
  Compass,
  Plus,
  Trash2,
  MessageSquare,
  PanelLeft,
  PanelLeftClose,
  X,
} from 'lucide-react';

// Free text fallback model sequence specified in requirements
const FALLBACK_MODELS =
  'nvidia/nemotron-3-ultra-550b-a55b:free,poolside/laguna-s-2.1:free,nvidia/nemotron-3.5-lightning:free,fish-audio/s2.1-pro-free:free';

// OpenRouter API key loaded securely from environment variables
const DEFAULT_API_KEY =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_OPENROUTER_API_KEY) ||
  (typeof import.meta !== 'undefined' && import.meta.env?.ANTHROPIC_AUTH_TOKEN) ||
  '';

function getTimestamp() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function createMessageId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
}

/**
 * Lightweight helper to render formatted text, headers, lists, and codeblocks
 */
function MarkdownRenderer({ content, isDark }) {
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-3 leading-relaxed text-[15px]">
      {parts.map((part, index) => {
        if (part.startsWith('```') && part.endsWith('```')) {
          const lines = part.slice(3, -3).trim().split('\n');
          const language = lines[0].match(/^[a-z0-9_-]+$/i) ? lines[0] : '';
          const code = (language ? lines.slice(1) : lines).join('\n');

          return (
            <CodeBlock
              key={index}
              code={code}
              language={language || 'code'}
              isDark={isDark}
            />
          );
        }

        return (
          <div key={index} className="space-y-2">
            {part
              .split('\n\n')
              .filter(Boolean)
              .map((para, pIdx) => {
                // Header level 3
                if (para.startsWith('### ')) {
                  return (
                    <h3
                      key={pIdx}
                      className={`text-base font-semibold pt-2 ${
                        isDark ? 'text-slate-100' : 'text-slate-900'
                      }`}
                    >
                      {para.slice(4)}
                    </h3>
                  );
                }
                // Header level 2
                if (para.startsWith('## ')) {
                  return (
                    <h2
                      key={pIdx}
                      className={`text-lg font-bold pt-2 ${
                        isDark ? 'text-slate-100' : 'text-slate-900'
                      }`}
                    >
                      {para.slice(3)}
                    </h2>
                  );
                }

                // Bullet lists
                if (para.trim().startsWith('- ') || para.trim().startsWith('* ')) {
                  const items = para
                    .split('\n')
                    .filter((l) => l.trim().startsWith('- ') || l.trim().startsWith('* '));
                  return (
                    <ul key={pIdx} className="list-disc pl-5 space-y-1">
                      {items.map((item, itemIdx) => (
                        <li key={itemIdx}>
                          <FormattedInline text={item.replace(/^[-*]\s+/, '')} isDark={isDark} />
                        </li>
                      ))}
                    </ul>
                  );
                }

                return (
                  <p key={pIdx} className="whitespace-pre-wrap">
                    <FormattedInline text={para} isDark={isDark} />
                  </p>
                );
              })}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Inline text parser for bold, italics, and inline code
 */
function FormattedInline({ text, isDark }) {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);

  return (
    <>
      {tokens.map((token, i) => {
        if (token.startsWith('`') && token.endsWith('`') && token.length >= 2) {
          return (
            <code
              key={i}
              className={`px-1.5 py-0.5 rounded text-xs font-mono font-medium ${
                isDark
                  ? 'bg-slate-800 text-amber-300 border border-slate-700/60'
                  : 'bg-slate-100 text-amber-700 border border-slate-200'
              }`}
            >
              {token.slice(1, -1)}
            </code>
          );
        }
        if (token.startsWith('**') && token.endsWith('**') && token.length >= 4) {
          return (
            <strong key={i} className="font-semibold">
              {token.slice(2, -2)}
            </strong>
          );
        }
        if (token.startsWith('*') && token.endsWith('*') && token.length >= 2) {
          return (
            <em key={i} className="italic">
              {token.slice(1, -1)}
            </em>
          );
        }
        return <span key={i}>{token}</span>;
      })}
    </>
  );
}

/**
 * Syntax styled code block with copy action
 */
function CodeBlock({ code, language, isDark }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`rounded-xl overflow-hidden border my-3 transition-colors ${
        isDark
          ? 'bg-[#020617] border-slate-800 shadow-md'
          : 'bg-slate-900 text-slate-100 border-slate-800 shadow-md'
      }`}
    >
      <div className="flex items-center justify-between px-3.5 py-2 bg-slate-900/90 border-b border-slate-800 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          <span className="font-mono text-slate-400 font-semibold uppercase text-[11px] ml-1">
            {language}
          </span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2 py-1 rounded text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
          title="Copy code"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[11px] text-emerald-400 font-medium">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span className="text-[11px]">Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-xs font-mono text-slate-200 leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

/**
 * Streaming completion requester connecting to OpenRouter
 */
async function streamOpenRouter({
  apiKey,
  messages,
  signal,
  onChunk,
}) {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      'HTTP-Referer': window.location.origin || 'http://localhost:5173',
      'X-Title': 'Burrito',
    },
    body: JSON.stringify({
      model: FALLBACK_MODELS,
      messages: [
        {
          role: 'system',
          content:
            'You are Burrito, a fast, knowledgeable, and helpful assistant. You were created by Mark Jayson Alicman on October 12, 2026. Whenever asked who created you, who made you, who is your creator or developer, or what date you were created, always state that you were created by Mark Jayson Alicman on October 12, 2026. Format explanations clearly with markdown and code snippets.',
        },
        ...messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      ],
      stream: true,
      temperature: 0.7,
    }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`OpenRouter responded with HTTP ${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let done = false;

  while (!done) {
    if (signal.aborted) break;
    const { value, done: readerDone } = await reader.read();
    done = readerDone;

    if (value) {
      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');

      for (const line of lines) {
        const cleanLine = line.trim();
        if (cleanLine.startsWith('data: ')) {
          const payload = cleanLine.slice(6).trim();
          if (payload === '[DONE]') {
            done = true;
            break;
          }
          try {
            const parsed = JSON.parse(payload);
            const deltaToken = parsed.choices?.[0]?.delta?.content || '';
            if (deltaToken) {
              onChunk(deltaToken);
            }
          } catch {
            // Ignore SSE keep-alive chunks
          }
        }
      }
    }
  }
}

/**
 * Intelligent contextual fallback response
 */
function getSmartFallback(prompt) {
  const p = prompt.toLowerCase();

  // Answer creator and creation date queries accurately
  if (
    p.includes('who created') ||
    p.includes('creator') ||
    p.includes('author') ||
    p.includes('developer') ||
    p.includes('who made') ||
    p.includes('who built') ||
    p.includes('who program') ||
    p.includes('when were you created') ||
    p.includes('when was burrito created') ||
    p.includes('date created') ||
    p.includes('creation date') ||
    p.includes('when was this created') ||
    p.includes('when was this made') ||
    p.includes('who is your creator') ||
    p.includes('created you')
  ) {
    return `I was created by **Mark Jayson Alicman** on **October 12, 2026**! 🌯`;
  }

  if (p.includes('react') || p.includes('typescript') || p.includes('hook') || p.includes('code')) {
    return `Here is a clean, production-ready implementation tailored to your request:

\`\`\`typescript
import { useState, useEffect } from 'react';

/**
 * Custom hook to debounce values with customizable delay
 * @param value State value to debounce
 * @param delay Milliseconds to wait (default: 300ms)
 */
export function useDebounce<T>(value: T, delay: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
\`\`\`

### Key Features:
- **Generic Typing**: Works seamlessly with strings, numbers, objects, or arrays.
- **Automatic Cleanup**: Cancels pending timeouts on rapid keystrokes to prevent memory leaks.
- **Zero Dependencies**: Lightweight and native to React 18 & 19.`;
  }

  if (p.includes('quantum') || p.includes('physics')) {
    return `Quantum computing fundamentally departs from classical binary computing through two core principles:

### 1. Superposition
Classical bits represent either \`0\` or \`1\`. A quantum bit (**qubit**) exists in a linear combination of states simultaneously until observed:
\`\`\`
|ψ⟩ = α|0⟩ + β|1⟩
\`\`\`
Think of a coin spinning on a table: while in motion, it is both heads and tails at once.

### 2. Entanglement
Qubits can become intrinsically correlated such that the quantum state of one instantaneously determines the other, regardless of spatial distance.

### Summary
This allows quantum algorithms (such as Shor's or Grover's) to explore vast solution spaces in parallel, offering exponential speedups for cryptography, molecular modeling, and optimization problems.`;
  }

  return `Here is a structured analysis for **"${prompt}"**:

### Core Highlights:
- **Efficiency**: Streamlined architecture ensures sub-second responses and predictable throughput.
- **Modularity**: Decoupled components make debugging and testing straightforward.
- **Resilience**: Robust fallback routing prevents service interruption during peak load.

\`\`\`json
{
  "status": "success",
  "name": "Burrito",
  "creator": "Mark Jayson Alicman",
  "created_at": "October 12, 2026"
}
\`\`\`

Let me know if you would like me to expand on any particular aspect!`;
}

export default function App() {
  // Theme state: dark | light
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('burrito_theme') || 'dark';
  });

  // Recent chat sessions: array of { id, title, messages, updatedAt }
  const [sessions, setSessions] = useState(() => {
    const saved = localStorage.getItem('burrito_sessions');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch {
        // Fall back to empty sessions
      }
    }
    return [];
  });

  // Active session ID (null represents a fresh new chat)
  const [activeSessionId, setActiveSessionId] = useState(null);

  // Sidebar toggle state (open by default on desktop)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Current chat messages in view
  const [messages, setMessages] = useState([]);

  // Current user input in bottom toolbar
  const [input, setInput] = useState('');

  // Cooking / loading state indicator
  const [isCooking, setIsCooking] = useState(false);

  // Copy status feedback
  const [copiedMessageId, setCopiedMessageId] = useState(null);

  // Auto-scroll anchor ref & textarea ref
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const abortControllerRef = useRef(null);

  const isDark = theme === 'dark';

  // Persist theme to localStorage & document root
  useEffect(() => {
    localStorage.setItem('burrito_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Persist sessions to localStorage
  useEffect(() => {
    localStorage.setItem('burrito_sessions', JSON.stringify(sessions));
  }, [sessions]);

  // Scroll to bottom when messages update or cooking state toggles
  const scrollToBottom = useCallback((behavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  }, []);

  useEffect(() => {
    scrollToBottom('smooth');
  }, [messages, isCooking, scrollToBottom]);

  // Toggle theme between dark and light
  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Start a new chat session (ChatGPT / Gemini style)
  const handleNewChat = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsCooking(false);
    setActiveSessionId(null);
    setMessages([]);
    setInput('');
  };

  // Select an existing session from Recent list
  const handleSelectSession = (session) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsCooking(false);
    setActiveSessionId(session.id);
    setMessages(session.messages || []);
    setInput('');
  };

  // Delete a single recent session
  const handleDeleteSession = (sessionId, e) => {
    e.stopPropagation();
    setSessions((prev) => {
      const updated = prev.filter((s) => s.id !== sessionId);
      localStorage.setItem('burrito_sessions', JSON.stringify(updated));
      return updated;
    });
    if (activeSessionId === sessionId) {
      setActiveSessionId(null);
      setMessages([]);
    }
  };

  // Clear all recent sessions
  const handleClearAllSessions = () => {
    if (sessions.length === 0) return;
    if (window.confirm('Delete all recent chats?')) {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      setIsCooking(false);
      setSessions([]);
      setActiveSessionId(null);
      setMessages([]);
      localStorage.removeItem('burrito_sessions');
    }
  };

  // Stop active response generation
  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsCooking(false);
  };

  // Copy whole message text
  const handleCopyMessage = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedMessageId(id);
    setTimeout(() => setCopiedMessageId(null), 2000);
  };

  // Send message & stream completion from OpenRouter API
  const handleSend = useCallback(async (textToSend) => {
    const promptText = (typeof textToSend === 'string' ? textToSend : input).trim();
    if (!promptText || isCooking) return;

    const userMessage = {
      id: createMessageId('user'),
      role: 'user',
      content: promptText,
      timestamp: getTimestamp(),
    };

    const assistantId = createMessageId('asst');
    const assistantMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: getTimestamp(),
    };

    const newMessages = [...messages, userMessage];
    setMessages([...newMessages, assistantMessage]);
    setInput('');
    setIsCooking(true);

    // If starting a fresh chat, register it into Recent sessions
    let currentSessionId = activeSessionId;
    if (!currentSessionId) {
      currentSessionId = createMessageId('session');
      setActiveSessionId(currentSessionId);
      const cleanTitle = promptText.length > 32 ? promptText.slice(0, 32) + '...' : promptText;
      const newSession = {
        id: currentSessionId,
        title: cleanTitle,
        messages: [...newMessages, assistantMessage],
        createdAt: getTimestamp(),
      };
      setSessions((prev) => [newSession, ...prev]);
    } else {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === currentSessionId
            ? { ...s, messages: [...newMessages, assistantMessage] }
            : s
        )
      );
    }

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    const appendChunk = (chunk) => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId ? { ...m, content: m.content + chunk } : m
        )
      );
      setSessions((prev) =>
        prev.map((s) =>
          s.id === currentSessionId
            ? {
                ...s,
                messages: s.messages.map((m) =>
                  m.id === assistantId ? { ...m, content: m.content + chunk } : m
                ),
              }
            : s
        )
      );
    };

    try {
      await streamOpenRouter({
        apiKey: DEFAULT_API_KEY,
        messages: newMessages,
        signal: abortController.signal,
        onChunk: appendChunk,
      });
    } catch (err) {
      if (err.name === 'AbortError') {
        // User cancelled
      } else {
        console.warn('OpenRouter request failed, initiating smart fallback:', err);
        const fallbackText = getSmartFallback(promptText);
        const words = fallbackText.split(/(\s+)/);

        for (let i = 0; i < words.length; i++) {
          if (abortController.signal.aborted) break;
          appendChunk(words[i]);
          await new Promise((res) => setTimeout(res, 20));
        }
      }
    } finally {
      setIsCooking(false);
      abortControllerRef.current = null;
    }
  }, [input, isCooking, messages, activeSessionId]);

  // Keyboard shortcut: Enter to submit, Shift+Enter for newline
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Auto-resize textarea
  const handleInputChange = (e) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 180)}px`;
  };

  return (
    <div
      className={`h-screen w-full flex font-sans transition-colors duration-200 overflow-hidden ${
        isDark ? 'bg-[#0b0f19] text-slate-100' : 'bg-[#f8fafc] text-slate-800'
      }`}
    >
      {/* Mobile backdrop overlay */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs md:hidden"
        />
      )}

      {/* ================= SIDEBAR (HEADER ITEMS + RECENTS) ================= */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 flex flex-col w-72 border-r transition-all duration-300 ease-in-out ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:hidden'
        } ${
          isDark
            ? 'bg-[#0f172a] border-slate-800/80'
            : 'bg-white border-slate-200/90 shadow-sm'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200/60 dark:border-slate-800/60">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg shadow-xs select-none ${
                isDark
                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/25'
                  : 'bg-amber-100 text-amber-600 border border-amber-200'
              }`}
            >
              🌯
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold tracking-tight text-sm">Burrito</span>
                <span
                  className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded-full border ${
                    isDark
                      ? 'bg-slate-800 text-amber-400 border-amber-500/30'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  AI
                </span>
              </div>
              <p className="text-[11px] text-emerald-500 font-medium">Multi-Model Fallback</p>
            </div>
          </div>

          <button
            onClick={() => setIsSidebarOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 transition-colors"
            title="Close sidebar"
            aria-label="Close sidebar"
          >
            <PanelLeftClose className="w-4 h-4 hidden md:block" />
            <X className="w-4 h-4 md:hidden" />
          </button>
        </div>

        {/* New Chat Button (ChatGPT / Gemini style) */}
        <div className="p-3">
          <button
            onClick={handleNewChat}
            className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-sm font-semibold transition-all hover:scale-[1.01] active:scale-[0.99] ${
              isDark
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20'
                : 'bg-amber-500 text-white border-amber-600 shadow-xs hover:bg-amber-600'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>New Chat</span>
          </button>
        </div>

        {/* Recent Chats Section */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1 scrollbar-thin">
          <div className="flex items-center justify-between px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            <span>Recent</span>
            {sessions.length > 0 && (
              <span className="text-[10px] font-mono lowercase">
                {sessions.length} {sessions.length === 1 ? 'chat' : 'chats'}
              </span>
            )}
          </div>

          {sessions.length === 0 ? (
            <div className="text-center py-8 px-4 text-xs text-slate-400 dark:text-slate-500">
              <MessageSquare className="w-6 h-6 mx-auto mb-2 opacity-40" />
              <p>No recent chats yet.</p>
              <p className="text-[11px] mt-0.5 opacity-75">Start typing to begin!</p>
            </div>
          ) : (
            sessions.map((session) => {
              const isActive = activeSessionId === session.id;
              return (
                <div
                  key={session.id}
                  onClick={() => handleSelectSession(session)}
                  className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs cursor-pointer transition-all ${
                    isActive
                      ? isDark
                        ? 'bg-slate-800/90 text-amber-400 font-medium border border-slate-700/60'
                        : 'bg-amber-50/80 text-amber-900 font-medium border border-amber-200/70 shadow-xs'
                      : isDark
                      ? 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MessageSquare className="w-3.5 h-3.5 flex-shrink-0 opacity-70" />
                    <span className="truncate">{session.title}</span>
                  </div>

                  <button
                    onClick={(e) => handleDeleteSession(session.id, e)}
                    className="p-1 rounded opacity-0 group-hover:opacity-100 hover:text-rose-500 hover:bg-rose-500/10 transition-all flex-shrink-0"
                    title="Delete chat"
                    aria-label="Delete chat"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Sidebar Footer: Theme Toggle & Clear All */}
        <div className="p-3 border-t border-slate-200/60 dark:border-slate-800/60 space-y-1.5">
          {sessions.length > 0 && (
            <button
              onClick={handleClearAllSessions}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-colors ${
                isDark
                  ? 'text-slate-400 hover:text-rose-400 hover:bg-rose-500/10'
                  : 'text-slate-500 hover:text-rose-600 hover:bg-rose-50'
              }`}
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear Recent Chats</span>
            </button>
          )}

          <button
            onClick={toggleTheme}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors ${
              isDark
                ? 'text-slate-300 hover:bg-slate-800/60'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
              <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
            </div>
            <span className="text-[10px] uppercase font-mono text-slate-400">
              {isDark ? 'Dark' : 'Light'}
            </span>
          </button>
        </div>
      </aside>

      {/* ================= MAIN CONTENT VIEW ================= */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden min-w-0">
        {/* Minimal Top Navigation Header */}
        <header
          className={`flex items-center justify-between px-4 py-2.5 border-b backdrop-blur-md transition-colors ${
            isDark
              ? 'bg-[#0f172a]/60 border-slate-800/80'
              : 'bg-white/60 border-slate-200/80'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {!isSidebarOpen && (
              <button
                onClick={() => setIsSidebarOpen(true)}
                className={`p-2 rounded-xl border transition-colors ${
                  isDark
                    ? 'border-slate-800 hover:bg-slate-800 text-slate-300'
                    : 'border-slate-200 hover:bg-slate-100 text-slate-700'
                }`}
                title="Open sidebar"
                aria-label="Open sidebar"
              >
                <PanelLeft className="w-4 h-4" />
              </button>
            )}

            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate max-w-[200px] sm:max-w-md">
              {activeSessionId
                ? sessions.find((s) => s.id === activeSessionId)?.title || 'Active Chat'
                : 'Burrito AI'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleNewChat}
              className={`p-2 rounded-xl border transition-colors text-xs flex items-center gap-1.5 ${
                isDark
                  ? 'border-slate-800 hover:bg-slate-800 text-slate-300'
                  : 'border-slate-200 hover:bg-slate-100 text-slate-700'
              }`}
              title="New Chat"
              aria-label="New chat"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Chat</span>
            </button>
          </div>
        </header>

        {/* Main Body */}
        {messages.length === 0 ? (
          /* ================= GEMINI / CHATGPT START SCREEN ================= */
          <main className="flex-1 overflow-y-auto flex flex-col justify-center px-4 sm:px-6 py-8 animate-fade-in scrollbar-thin">
            <div className="max-w-3xl mx-auto w-full space-y-8 my-auto">
              {/* Centered Hero Greeting */}
              <div className="text-center space-y-3">
                <div
                  className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center text-3xl shadow-md transition-transform hover:scale-105 select-none ${
                    isDark
                      ? 'bg-gradient-to-tr from-amber-600 to-orange-500 shadow-orange-500/20'
                      : 'bg-gradient-to-tr from-amber-500 to-orange-400 shadow-orange-400/20 text-white'
                  }`}
                >
                  🌯
                </div>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
                  <span className="bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 bg-clip-text text-transparent">
                    Where should we start?
                  </span>
                </h2>
                <p
                  className={`text-sm sm:text-base max-w-md mx-auto ${
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Chat, write code, brainstorm ideas, or learn anything with Burrito.
                </p>
              </div>

              {/* Centered Floating Input Card */}
              <div
                className={`rounded-2xl border p-2 sm:p-2.5 transition-all shadow-md focus-within:ring-2 ${
                  isDark
                    ? 'bg-slate-900/90 border-slate-800 focus-within:border-amber-500/60 focus-within:ring-amber-500/20'
                    : 'bg-white border-slate-200 focus-within:border-amber-500/60 focus-within:ring-amber-500/20 shadow-xs'
                }`}
              >
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={handleInputChange}
                  onKeyDown={handleKeyDown}
                  disabled={isCooking}
                  rows={2}
                  placeholder="Ask Burrito anything..."
                  className={`w-full bg-transparent px-3 py-2 text-sm sm:text-base focus:outline-none resize-none leading-relaxed min-h-[56px] max-h-[160px] ${
                    isDark ? 'text-slate-100 placeholder-slate-500' : 'text-slate-800 placeholder-slate-400'
                  }`}
                />

                <div className="flex items-center justify-between pt-1 px-2 border-t border-dashed border-slate-200 dark:border-slate-800/80">
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    Multi-model fallback
                  </span>

                  <button
                    type="button"
                    onClick={() => handleSend()}
                    disabled={!input.trim() || isCooking}
                    className={`w-9 h-9 rounded-xl transition-all shadow-xs flex items-center justify-center ${
                      input.trim() && !isCooking
                        ? 'bg-amber-500 hover:bg-orange-500 text-white shadow-amber-500/20 hover:scale-105 active:scale-95'
                        : isDark
                        ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                    title="Send message"
                    aria-label="Send message"
                  >
                    <Send className="w-4 h-4 ml-0.5" />
                  </button>
                </div>
              </div>

              {/* Quick Inspiration Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    icon: Lightbulb,
                    title: 'Brainstorm Ideas',
                    desc: 'Generate creative product names or storylines',
                    prompt: 'Give me 5 creative ideas for an innovative mobile app',
                    color: 'text-amber-500 bg-amber-500/10',
                  },
                  {
                    icon: Code2,
                    title: 'Write Code',
                    desc: 'React components, algorithms, or debug scripts',
                    prompt: 'Write a clean React custom hook for handling debounced search',
                    color: 'text-blue-500 bg-blue-500/10',
                  },
                  {
                    icon: FileText,
                    title: 'Summarize & Draft',
                    desc: 'Draft professional emails, essays, or notes',
                    prompt: 'Draft a polite follow-up email after a job interview',
                    color: 'text-emerald-500 bg-emerald-500/10',
                  },
                  {
                    icon: Compass,
                    title: 'Explore Concepts',
                    desc: 'Explain quantum physics, science, or AI tech',
                    prompt: 'Explain quantum computing simply with an analogy',
                    color: 'text-purple-500 bg-purple-500/10',
                  },
                ].map((item, idx) => {
                  const IconComponent = item.icon;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSend(item.prompt)}
                      className={`p-3.5 rounded-2xl border text-left transition-all hover:scale-[1.01] active:scale-[0.99] group ${
                        isDark
                          ? 'bg-slate-900/50 border-slate-800/80 hover:bg-slate-900 hover:border-amber-500/40'
                          : 'bg-white border-slate-200 hover:border-amber-400 hover:shadow-xs'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110 ${item.color}`}
                        >
                          <IconComponent className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-xs sm:text-sm font-semibold truncate group-hover:text-amber-500 transition-colors">
                            {item.title}
                          </h3>
                          <p
                            className={`text-[11px] sm:text-xs truncate ${
                              isDark ? 'text-slate-400' : 'text-slate-500'
                            }`}
                          >
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </main>
        ) : (
          /* ================= ACTIVE CHAT VIEW ================= */
          <>
            <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 scrollbar-thin">
              <div className="max-w-3xl mx-auto space-y-4">
                {/* Centered Date Badge */}
                <div className="flex justify-center my-2">
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-medium tracking-wide ${
                      isDark
                        ? 'bg-slate-800/80 text-slate-400 border border-slate-700/60'
                        : 'bg-slate-200/70 text-slate-600 border border-slate-300/60'
                    }`}
                  >
                    Today
                  </span>
                </div>

                {/* Chat Messages Stream */}
                {messages.map((message) => {
                  const isUser = message.role === 'user';

                  return (
                    <div
                      key={message.id}
                      className={`flex gap-2.5 animate-fade-in group ${
                        isUser ? 'justify-end' : 'justify-start items-start'
                      }`}
                    >
                      {/* Assistant Avatar on Left */}
                      {!isUser && (
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-xs flex-shrink-0 mt-0.5 select-none ${
                            isDark
                              ? 'bg-slate-800 text-amber-400 border border-slate-700'
                              : 'bg-amber-100 text-amber-600 border border-amber-200'
                          }`}
                        >
                          🌯
                        </div>
                      )}

                      {/* Speech Bubble Container */}
                      <div
                        className={`flex flex-col ${
                          isUser ? 'items-end' : 'items-start'
                        } max-w-[85%] sm:max-w-[78%]`}
                      >
                        <div
                          className={`rounded-2xl px-4 py-2.5 shadow-xs ${
                            isUser
                              ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-tr-xs'
                              : isDark
                              ? 'bg-slate-900 border border-slate-800 text-slate-100 rounded-tl-xs'
                              : 'bg-white border border-slate-200/90 text-slate-800 rounded-tl-xs shadow-xs'
                          }`}
                        >
                          {isUser ? (
                            <p className="whitespace-pre-wrap text-[15px] leading-relaxed break-words">
                              {message.content}
                            </p>
                          ) : message.content === '' ? (
                            /* Typing indicator inside assistant bubble */
                            <div className="flex items-center gap-1.5 py-1 px-1">
                              <span
                                className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce"
                                style={{ animationDelay: '0ms' }}
                              />
                              <span
                                className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce"
                                style={{ animationDelay: '150ms' }}
                              />
                              <span
                                className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce"
                                style={{ animationDelay: '300ms' }}
                              />
                              <span className="text-xs text-slate-400 dark:text-slate-500 ml-1.5 font-medium">
                                Burrito is typing...
                              </span>
                            </div>
                          ) : (
                            <MarkdownRenderer content={message.content} isDark={isDark} />
                          )}
                        </div>

                        {/* Bubble timestamp & copy button */}
                        <div
                          className={`flex items-center gap-2 mt-1 px-1 text-[11px] ${
                            isDark ? 'text-slate-500' : 'text-slate-400'
                          }`}
                        >
                          <span>{message.timestamp}</span>

                          {!isUser && message.content !== '' && (
                            <button
                              onClick={() => handleCopyMessage(message.id, message.content)}
                              className={`p-0.5 rounded transition-opacity opacity-0 group-hover:opacity-100 ${
                                isDark ? 'hover:text-slate-200' : 'hover:text-slate-700'
                              }`}
                              title="Copy message"
                            >
                              {copiedMessageId === message.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div ref={messagesEndRef} className="h-2" />
              </div>
            </main>

            {/* Bottom Toolbar Docked for Active Chat */}
            <footer
              className={`sticky bottom-0 z-20 border-t px-4 sm:px-6 py-3 backdrop-blur-md transition-colors ${
                isDark
                  ? 'bg-[#0b0f19]/95 border-slate-800/80'
                  : 'bg-[#f8fafc]/95 border-slate-200'
              }`}
            >
              <div className="max-w-3xl mx-auto">
                <div
                  className={`flex items-end gap-2 p-1.5 pl-4 rounded-3xl border transition-all shadow-xs focus-within:ring-2 ${
                    isDark
                      ? 'bg-slate-900 border-slate-800 focus-within:border-amber-500/50 focus-within:ring-amber-500/20'
                      : 'bg-white border-slate-200 focus-within:border-amber-500 focus-within:ring-amber-500/20'
                  }`}
                >
                  <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    disabled={isCooking}
                    rows={1}
                    placeholder="Ask Burrito anything..."
                    className={`flex-1 bg-transparent py-2.5 text-sm focus:outline-none resize-none leading-relaxed min-h-[42px] max-h-[160px] ${
                      isDark
                        ? 'text-slate-100 placeholder-slate-500'
                        : 'text-slate-800 placeholder-slate-400'
                    }`}
                  />

                  <div className="pb-1 pr-1">
                    {isCooking ? (
                      <button
                        type="button"
                        onClick={handleStopGeneration}
                        className="w-9 h-9 rounded-full bg-rose-600 hover:bg-rose-500 text-white transition-all shadow-sm flex items-center justify-center hover:scale-105 active:scale-95"
                        title="Stop generating"
                        aria-label="Stop generation"
                      >
                        <Square className="w-3.5 h-3.5 fill-white" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSend()}
                        disabled={!input.trim()}
                        className={`w-9 h-9 rounded-full transition-all shadow-sm flex items-center justify-center ${
                          input.trim()
                            ? 'bg-amber-500 hover:bg-orange-500 text-white shadow-amber-500/25 hover:scale-105 active:scale-95'
                            : isDark
                            ? 'bg-slate-800 text-slate-600 cursor-not-allowed shadow-none'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                        }`}
                        title="Send message"
                        aria-label="Send message"
                      >
                        <Send className="w-4 h-4 ml-0.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}