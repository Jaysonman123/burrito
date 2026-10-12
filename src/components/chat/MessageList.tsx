/**
 * MessageList component - Scrollable message container with empty state prompt starters and scroll-to-bottom button
 */

import { useRef, useEffect, useState, useCallback } from 'react';
import { MessageBubble } from './MessageBubble';
import type { ChatMessage } from '../../types/chat';

interface MessageListProps {
  messages: ChatMessage[];
  isLoading?: boolean;
  onSelectPrompt?: (prompt: string) => void;
  onRegenerateMessage?: (messageIndex: number) => void;
  onFeedback?: (messageId: string, feedback: 'like' | 'dislike' | null) => void;
  onDeleteMessage?: (messageId: string) => void;
  onShowToast?: (text: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
}

export function MessageList({
  messages,
  isLoading = false,
  onSelectPrompt,
  onRegenerateMessage,
  onFeedback,
  onDeleteMessage,
  onShowToast,
}: MessageListProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  // Auto scroll to bottom when messages update
  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    bottomRef.current?.scrollIntoView({ behavior });
  }, []);

  useEffect(() => {
    scrollToBottom('smooth');
  }, [messages, scrollToBottom]);

  // Track scroll position
  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const isScrolledUp = scrollHeight - scrollTop - clientHeight > 180;
    setShowScrollBottom(isScrolledUp);
  };

  const starterPrompts = [
    {
      title: 'Generate React Component',
      desc: 'Build a modern responsive card with Tailwind CSS & TypeScript',
      prompt: 'Create a reusable and accessible React card component with Tailwind CSS that includes an image, badge, title, description, and action button.',
      icon: '⚛️',
    },
    {
      title: 'Explain Complex Concept',
      desc: 'Step-by-step breakdown of how JWT authentication works',
      prompt: 'Explain how JSON Web Tokens (JWT) authentication works under the hood with a sequence breakdown and security best practices.',
      icon: '🔐',
    },
    {
      title: 'Debug & Refactor',
      desc: 'Optimize asynchronous JavaScript code for high performance',
      prompt: 'How can I optimize concurrent API calls in JavaScript using Promise.allSettled and handle individual network errors gracefully?',
      icon: '⚡',
    },
    {
      title: 'Database Schema Design',
      desc: 'Architect a relational PostgreSQL database model',
      prompt: 'Design a clean relational database schema for an e-commerce platform with users, products, orders, and payment tracking.',
      icon: '🗄️',
    },
  ];

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 relative scrollbar-thin"
    >
      {/* Empty State / Welcome Screen */}
      {messages.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center max-w-2xl mx-auto py-12 px-4 text-center animate-fade-in">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-xl shadow-indigo-500/25 mb-5 animate-slide-up">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight mb-2">
            What can I help you create today?
          </h2>
          <p className="text-sm text-slate-400 max-w-md mb-8">
            Select a prompt below, attach files, or type your own request to begin chatting.
          </p>

          {/* Quick starter cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full text-left">
            {starterPrompts.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectPrompt?.(p.prompt)}
                className="p-3.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 transition-all text-left group shadow-sm hover:scale-[1.01] active:scale-[0.99]"
              >
                <div className="flex items-start gap-3">
                  <span className="text-xl p-2 rounded-xl bg-slate-800/80 group-hover:bg-indigo-600/20 group-hover:scale-110 transition-all">
                    {p.icon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-200 group-hover:text-indigo-300 transition-colors">
                      {p.title}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">
                      {p.desc}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* Messages Container */
        <div className="max-w-4xl mx-auto space-y-5">
          {messages.map((message, index) => (
            <MessageBubble
              key={message.id}
              message={message}
              isLast={index === messages.length - 1}
              onRegenerate={
                message.role === 'assistant'
                  ? () => onRegenerateMessage?.(index)
                  : undefined
              }
              onFeedback={(feedback) => onFeedback?.(message.id, feedback)}
              onDelete={() => onDeleteMessage?.(message.id)}
              onShowToast={onShowToast}
            />
          ))}
          {isLoading && messages.length > 0 && messages[messages.length - 1].role === 'user' && (
            <div className="flex items-center gap-3 animate-fade-in pl-1">
              <div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
              </div>
              <div className="bg-slate-800/70 border border-slate-700/60 rounded-2xl rounded-tl-sm px-4 py-2.5 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse-dots" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse-dots" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse-dots" style={{ animationDelay: '300ms' }} />
                <span className="text-xs text-slate-400 ml-1 font-mono">Thinking...</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} className="h-4" />
        </div>
      )}

      {/* Floating Scroll to bottom button */}
      {showScrollBottom && (
        <button
          onClick={() => scrollToBottom('smooth')}
          className="fixed bottom-24 right-8 z-30 p-2.5 rounded-full bg-slate-800/90 hover:bg-indigo-600 border border-slate-700 hover:border-indigo-500 text-slate-200 hover:text-white shadow-xl backdrop-blur-sm transition-all animate-fade-in hover:scale-110"
          aria-label="Scroll to bottom"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </button>
      )}
    </div>
  );
}