/**
 * InputBox component - Modern auto-resizing textarea with file attachments, voice input, and stop generation
 */

import { useRef, useEffect, useState, useCallback } from 'react';
import { autoResizeTextarea } from '../../utils/markdown';
import type { FileAttachment } from '../../types/chat';

interface InputBoxProps {
  onSend: (message: string, attachments?: FileAttachment[]) => void;
  disabled?: boolean;
  isGenerating?: boolean;
  onStopGeneration?: () => void;
  placeholder?: string;
  onShowToast?: (text: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
}

export function InputBox({
  onSend,
  disabled = false,
  isGenerating = false,
  onStopGeneration,
  placeholder = 'Ask a question, request code, or paste content...',
  onShowToast,
}: InputBoxProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [content, setContent] = useState('');
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Auto-resize on content change
  useEffect(() => {
    if (textareaRef.current) {
      autoResizeTextarea(textareaRef.current);
    }
  }, [content]);

  // Handle keyboard submit
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if ((content.trim() || attachments.length > 0) && !disabled && !isGenerating) {
          onSend(content.trim(), attachments);
          setContent('');
          setAttachments([]);
          if (textareaRef.current) {
            textareaRef.current.style.height = '48px';
          }
        }
      }
    },
    [content, attachments, disabled, isGenerating, onSend]
  );

  const handleSendClick = useCallback(() => {
    if (isGenerating && onStopGeneration) {
      onStopGeneration();
      return;
    }
    if ((content.trim() || attachments.length > 0) && !disabled) {
      onSend(content.trim(), attachments);
      setContent('');
      setAttachments([]);
      if (textareaRef.current) {
        textareaRef.current.style.height = '48px';
      }
    }
  }, [content, attachments, disabled, isGenerating, onSend, onStopGeneration]);

  // File processing helper
  const processFiles = useCallback((files: FileList | File[]) => {
    const newAttachments: FileAttachment[] = [];
    Array.from(files).forEach((file) => {
      const id = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const isImg = file.type.startsWith('image/');
      
      const attachment: FileAttachment = {
        id,
        name: file.name,
        size: file.size,
        type: file.type,
      };

      if (isImg) {
        const reader = new FileReader();
        reader.onload = (e) => {
          attachment.previewUrl = e.target?.result as string;
          setAttachments((prev) => [...prev, attachment]);
        };
        reader.readAsDataURL(file);
      } else {
        // Read text preview if small
        if (file.size < 500000) {
          const reader = new FileReader();
          reader.onload = (e) => {
            attachment.content = e.target?.result as string;
            setAttachments((prev) => [...prev, attachment]);
          };
          reader.readAsText(file);
        } else {
          newAttachments.push(attachment);
        }
      }
    });

    if (newAttachments.length > 0) {
      setAttachments((prev) => [...prev, ...newAttachments]);
    }
  }, []);

  // File input change
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  // Voice recording toggle
  const toggleVoiceRecording = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      onShowToast?.('Voice recognition is not supported in this browser.', 'warning');
      return;
    }

    if (isRecording) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsRecording(true);
        onShowToast?.('Listening... Speak now', 'info');
      };

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        setContent((prev) => (prev ? `${prev} ${transcript}` : transcript));
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event);
        setIsRecording(false);
        onShowToast?.('Voice input ended or microphone access denied', 'warning');
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Failed to start speech recognition', err);
      setIsRecording(false);
      onShowToast?.('Could not start speech recognition', 'error');
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const hasInput = content.trim().length > 0 || attachments.length > 0;

  return (
    <div
      className={`border-t border-slate-800/80 bg-[#0f172a]/80 backdrop-blur-md px-4 py-3 transition-colors ${
        isDragOver ? 'border-indigo-500 bg-indigo-950/20' : ''
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="max-w-4xl mx-auto space-y-2">
        {/* Attachment badges */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 pb-1">
            {attachments.map((file) => (
              <div
                key={file.id}
                className="flex items-center gap-2 bg-slate-800/90 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-200 shadow-sm animate-fade-in"
              >
                {file.previewUrl ? (
                  <img src={file.previewUrl} alt="" className="w-5 h-5 rounded object-cover" />
                ) : (
                  <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                )}
                <span className="max-w-[140px] truncate font-medium">{file.name}</span>
                <span className="text-[10px] text-slate-400">
                  ({Math.round(file.size / 1024)} KB)
                </span>
                <button
                  type="button"
                  onClick={() => removeAttachment(file.id)}
                  className="p-0.5 text-slate-400 hover:text-rose-400 rounded transition-colors"
                  aria-label="Remove attachment"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Input container */}
        <div className="flex items-end gap-2 bg-slate-900/90 border border-slate-700/80 rounded-2xl p-1.5 focus-within:border-indigo-500/80 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all shadow-inner">
          {/* Hidden File Input */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileInputChange}
            multiple
            className="hidden"
            accept=".txt,.md,.js,.ts,.jsx,.tsx,.py,.json,.csv,.pdf,.png,.jpg,.jpeg,.webp"
          />

          {/* Left action tools */}
          <div className="flex items-center gap-0.5 pb-1 pl-1">
            {/* Attach button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled}
              className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-xl transition-colors disabled:opacity-40"
              title="Attach files or images"
              aria-label="Attach file"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
            </button>

            {/* Voice input button */}
            <button
              type="button"
              onClick={toggleVoiceRecording}
              disabled={disabled}
              className={`p-2 rounded-xl transition-all ${
                isRecording
                  ? 'bg-rose-500/20 text-rose-400 animate-pulse'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800 disabled:opacity-40'
              }`}
              title={isRecording ? 'Stop recording voice' : 'Dictate with voice'}
              aria-label="Voice input"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            </button>
          </div>

          {/* Textarea */}
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={isRecording ? 'Listening to voice...' : placeholder}
              disabled={disabled}
              rows={1}
              className="w-full bg-transparent border-0 px-2 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none resize-none leading-relaxed min-h-[44px] max-h-[200px]"
            />
          </div>

          {/* Clear input button */}
          {content.length > 0 && !isGenerating && (
            <button
              type="button"
              onClick={() => setContent('')}
              className="p-2 text-slate-400 hover:text-slate-200 pb-2.5 transition-colors"
              title="Clear text"
              aria-label="Clear input"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}

          {/* Right Action: Send or Stop Button */}
          <div className="pb-1 pr-1">
            {isGenerating ? (
              <button
                type="button"
                onClick={handleSendClick}
                className="p-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl transition-all shadow-md shadow-rose-600/30 flex items-center justify-center group"
                title="Stop generating"
                aria-label="Stop generation"
              >
                <div className="w-3.5 h-3.5 bg-white rounded-sm group-hover:scale-110 transition-transform" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSendClick}
                disabled={disabled || !hasInput}
                className={`p-2.5 rounded-xl transition-all shadow-md flex items-center justify-center ${
                  hasInput && !disabled
                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30 hover:scale-105 active:scale-95'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed shadow-none'
                }`}
                title="Send message (Enter)"
                aria-label="Send message"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Footer shortcuts info */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
          <span>
            <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400 font-mono text-[10px]">
              Enter
            </kbd>{' '}
            to send,{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400 font-mono text-[10px]">
              Shift+Enter
            </kbd>{' '}
            newline
          </span>
          {content.length > 0 && (
            <span className="font-mono text-slate-400">{content.length} chars</span>
          )}
        </div>
      </div>
    </div>
  );
}