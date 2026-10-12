/**
 * ChatWindow component - Composes Header, MessageList, and InputBox with real-time streaming, abort control, and toast notifications
 */

import { useRef, useCallback } from 'react';
import { Header } from './Header';
import { MessageList } from './MessageList';
import { InputBox } from './InputBox';
import { useChat } from '../../hooks/useChat';
import { streamChatCompletion } from '../../utils/ai';
import { playNotificationSound } from '../../utils/markdown';
import type { FileAttachment } from '../../types/chat';

interface ChatWindowProps {
  className?: string;
  onOpenSettings: () => void;
  onShowToast: (text: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
}

export function ChatWindow({ className = '', onOpenSettings, onShowToast }: ChatWindowProps) {
  const {
    activeSession,
    activeSessionId,
    messages,
    isLoading,
    currentModel,
    settings,
    createSession,
    addMessage,
    updateMessage,
    setStreaming,
    setMessageFeedback,
    deleteMessage,
    setLoading,
  } = useChat();

  const abortControllerRef = useRef<AbortController | null>(null);

  // Stop generation
  const handleStopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setLoading(false);
    onShowToast('Generation cancelled', 'info');
  }, [setLoading, onShowToast]);

  // Send message
  const handleSend = useCallback(
    async (messageText: string, attachments?: FileAttachment[]) => {
      // If no active session, create one first
      let targetSessionId = activeSessionId;
      if (!targetSessionId || !activeSession) {
        targetSessionId = createSession(currentModel);
      }

      // Add user message
      const userMsg = addMessage(
        {
          role: 'user',
          content: messageText,
          model: currentModel,
          attachments,
        },
        targetSessionId
      );

      if (settings.soundEnabled) {
        playNotificationSound('send');
      }

      setLoading(true);

      // Create assistant placeholder message
      const assistantMsg = addMessage(
        {
          role: 'assistant',
          content: '',
          isStreaming: true,
          model: currentModel,
        },
        targetSessionId
      );

      // Setup abort controller
      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      let accumulated = '';

      try {
        const historyForPrompt = [
          ...(activeSession?.messages || []),
          userMsg,
        ];

        await streamChatCompletion({
          messages: historyForPrompt,
          model: currentModel,
          settings,
          signal: abortController.signal,
          callbacks: {
            onChunk: (chunk: string) => {
              accumulated += chunk;
              updateMessage(assistantMsg.id, accumulated, targetSessionId);
            },
            onDone: () => {
              setStreaming(assistantMsg.id, false, targetSessionId);
              setLoading(false);
              abortControllerRef.current = null;
              if (settings.soundEnabled) {
                playNotificationSound('receive');
              }
            },
            onError: (err: Error) => {
              console.error('Streaming error:', err);
              updateMessage(
                assistantMsg.id,
                accumulated || 'Sorry, I encountered an error while generating a response.',
                targetSessionId
              );
              setStreaming(assistantMsg.id, false, targetSessionId);
              setLoading(false);
              abortControllerRef.current = null;
            },
          },
        });
      } catch (error) {
        console.error('Failed to get response:', error);
        updateMessage(
          assistantMsg.id,
          accumulated || 'An unexpected error occurred. Please try again.',
          targetSessionId
        );
        setStreaming(assistantMsg.id, false, targetSessionId);
        setLoading(false);
        abortControllerRef.current = null;
      }
    },
    [
      activeSessionId,
      activeSession,
      currentModel,
      createSession,
      addMessage,
      settings,
      setLoading,
      updateMessage,
      setStreaming,
    ]
  );

  // Regenerate response
  const handleRegenerate = useCallback(
    async (assistantIndex: number) => {
      if (isLoading) return;
      const prevUserMsg = messages
        .slice(0, assistantIndex)
        .reverse()
        .find((m) => m.role === 'user');

      if (!prevUserMsg) return;

      const targetAssistantMsg = messages[assistantIndex];
      if (targetAssistantMsg) {
        deleteMessage(targetAssistantMsg.id);
      }

      handleSend(prevUserMsg.content, prevUserMsg.attachments);
    },
    [messages, isLoading, deleteMessage, handleSend]
  );

  return (
    <div className={`flex flex-col h-full bg-[#0f172a] text-slate-100 ${className}`}>
      {/* Top Header */}
      <Header
        onOpenSettings={onOpenSettings}
        onShowToast={onShowToast}
      />

      {/* Main Messages Area */}
      <MessageList
        messages={messages}
        isLoading={isLoading}
        onSelectPrompt={(prompt) => handleSend(prompt)}
        onRegenerateMessage={handleRegenerate}
        onFeedback={setMessageFeedback}
        onDeleteMessage={deleteMessage}
        onShowToast={onShowToast}
      />

      {/* Input Box Toolbar */}
      <InputBox
        onSend={handleSend}
        disabled={isLoading}
        isGenerating={isLoading}
        onStopGeneration={handleStopGeneration}
        onShowToast={onShowToast}
      />
    </div>
  );
}