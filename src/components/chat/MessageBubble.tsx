/**
 * MessageBubble component - Renders messages with rich markdown, code blocks, attachments, and actions
 */

import { useState, useRef, useEffect } from 'react';
import { parseMarkdown, copyToClipboard, type MarkdownSegment } from '../../utils/markdown';
import type { ChatMessage } from '../../types/chat';

interface MessageBubbleProps {
  message: ChatMessage;
  isLast?: boolean;
  onRegenerate?: () => void;
  onFeedback?: (feedback: 'like' | 'dislike' | null) => void;
  onDelete?: () => void;
  onShowToast?: (text: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
}

export function MessageBubble({
  message,
  isLast = false,
  onRegenerate,
  onFeedback,
  onDelete,
  onShowToast,
}: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const messageEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll for last message
  useEffect(() => {
    if (isLast && messageEndRef.current) {
      messageEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isLast, message.content]);

  // Clean up speech synthesis on unmount
  useEffect(() => {
    return () => {
      if (isSpeaking && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSpeaking]);

  const handleCopyMessage = async () => {
    const success = await copyToClipboard(message.content);
    if (success) {
      setCopied(true);
      onShowToast?.('Message copied to clipboard', 'success');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleToggleSpeak = () => {
    if (!window.speechSynthesis) {
      onShowToast?.('Speech synthesis not supported in this browser', 'warning');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel(); // Stop any other speech
    const utterance = new SpeechSynthesisUtterance(message.content.replace(/```[\s\S]*?```/g, 'Code block omitted.'));
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const segments = parseMarkdown(message.content);

  // ---------------- User Message ----------------
  if (message.role === 'user') {
    return (
      <div className="flex justify-end animate-fade-in group" role="log">
        <div className="max-w-[85%] sm:max-w-[75%] space-y-1.5">
          {/* Attached Files */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="flex flex-wrap justify-end gap-2 mb-1">
              {message.attachments.map((file) => (
                <div
                  key={file.id}
                  className="bg-slate-800/90 border border-slate-700 rounded-xl p-1.5 text-xs text-slate-200 shadow-sm flex items-center gap-2"
                >
                  {file.previewUrl ? (
                    <img src={file.previewUrl} alt="" className="w-8 h-8 rounded object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                  )}
                  <span className="truncate max-w-[120px] font-medium">{file.name}</span>
                </div>
              ))}
            </div>
          )}

          {/* Bubble */}
          <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-2xl rounded-tr-sm px-4 py-3 shadow-lg shadow-indigo-600/15">
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{message.content}</p>
          </div>

          {/* Footer & Actions */}
          <div className="flex items-center justify-end gap-2 text-[11px] text-slate-500 px-1 opacity-60 group-hover:opacity-100 transition-opacity">
            <time>
              {message.timestamp ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
            </time>
            <button
              onClick={handleCopyMessage}
              className="hover:text-slate-300 p-0.5 rounded"
              title="Copy message"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </button>
            {onDelete && (
              <button
                onClick={onDelete}
                className="hover:text-rose-400 p-0.5 rounded"
                title="Delete message"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v12m-6 0h12a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ---------------- Assistant Message ----------------
  return (
    <div className="flex animate-fade-in group gap-3" role="log">
      {/* Assistant Avatar */}
      <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 flex-shrink-0 mt-0.5 shadow-sm">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      </div>

      <div className="flex-1 max-w-[95%] sm:max-w-[85%] space-y-1.5">
        {/* Content Box */}
        <div className="bg-[#1e293b]/70 border border-slate-700/60 rounded-2xl rounded-tl-sm px-4 py-3 shadow-md">
          {segments.map((segment, index) => (
            <SegmentRenderer
              key={index}
              segment={segment}
              onShowToast={onShowToast}
            />
          ))}

          {/* Streaming indicator */}
          {message.isStreaming && (
            <div className="flex items-center gap-2 mt-2 pt-1 border-t border-slate-700/40 text-xs text-indigo-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
              <span>Generating response...</span>
            </div>
          )}
        </div>

        {/* Message Actions Toolbar */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
          <div className="flex items-center gap-2">
            <time>
              {message.timestamp ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
            </time>
            {message.model && (
              <span className="px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 font-mono text-[10px]">
                {message.model.split('/')[1] || message.model}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
            {/* Copy button */}
            <button
              onClick={handleCopyMessage}
              className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded transition-colors"
              title={copied ? 'Copied!' : 'Copy full response'}
            >
              {copied ? (
                <svg className="w-3.5 h-3.5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              )}
            </button>

            {/* Read Aloud (Text to speech) */}
            <button
              onClick={handleToggleSpeak}
              className={`p-1 rounded transition-colors ${
                isSpeaking
                  ? 'text-indigo-400 bg-indigo-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
              title={isSpeaking ? 'Stop speech' : 'Read aloud'}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
              </svg>
            </button>

            {/* Regenerate button */}
            {onRegenerate && (
              <button
                onClick={onRegenerate}
                className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded transition-colors"
                title="Regenerate response"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            )}

            {/* Like Feedback */}
            {onFeedback && (
              <>
                <button
                  onClick={() => onFeedback(message.feedback === 'like' ? null : 'like')}
                  className={`p-1 rounded transition-colors ${
                    message.feedback === 'like'
                      ? 'text-emerald-400 bg-emerald-500/10'
                      : 'text-slate-400 hover:text-emerald-400 hover:bg-slate-800'
                  }`}
                  title="Helpful"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                  </svg>
                </button>

                <button
                  onClick={() => onFeedback(message.feedback === 'dislike' ? null : 'dislike')}
                  className={`p-1 rounded transition-colors ${
                    message.feedback === 'dislike'
                      ? 'text-rose-400 bg-rose-500/10'
                      : 'text-slate-400 hover:text-rose-400 hover:bg-slate-800'
                  }`}
                  title="Not helpful"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018a2 2 0 01.485.06l3.76 1.94m-7 9v5a2 2 0 002 2h.096c.5 0 .905-.405.905-.905 0-.714.211-1.412.608-2.006L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.5" />
                  </svg>
                </button>
              </>
            )}

            {/* Delete */}
            {onDelete && (
              <button
                onClick={onDelete}
                className="p-1 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded transition-colors"
                title="Delete message"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v12m-6 0h12a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </button>
            )}
          </div>
        </div>

        <div ref={messageEndRef} />
      </div>
    </div>
  );
}

/**
 * Render structured markdown blocks
 */
function SegmentRenderer({
  segment,
  onShowToast,
}: {
  segment: MarkdownSegment;
  onShowToast?: (text: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
}) {
  switch (segment.type) {
    case 'header': {
      if (segment.level === 1) {
        return <h1 className="text-lg font-bold text-slate-100 my-3">{segment.content}</h1>;
      }
      if (segment.level === 2) {
        return <h2 className="text-base font-semibold text-slate-200 my-2.5">{segment.content}</h2>;
      }
      return <h3 className="text-sm font-semibold text-slate-300 my-2">{segment.content}</h3>;
    }

    case 'quote': {
      return (
        <blockquote className="border-l-4 border-indigo-500 bg-slate-900/60 px-3.5 py-2 rounded-r-xl text-xs text-slate-300 my-2.5 italic">
          {segment.content}
        </blockquote>
      );
    }

    case 'table': {
      return (
        <div className="overflow-x-auto my-3 border border-slate-700/80 rounded-xl">
          <table className="w-full text-xs text-left">
            {segment.headers && segment.headers.length > 0 && (
              <thead className="bg-slate-800/90 text-slate-200 border-b border-slate-700">
                <tr>
                  {segment.headers.map((h, i) => (
                    <th key={i} className="px-3 py-2 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
            )}
            {segment.rows && (
              <tbody className="divide-y divide-slate-800">
                {segment.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-800/40">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-3 py-2 text-slate-300">{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>
      );
    }

    case 'codeblock': {
      return (
        <CodeBlockView
          code={segment.content}
          language={segment.language || 'text'}
          onShowToast={onShowToast}
        />
      );
    }

    case 'text':
    default: {
      return <FormattedText text={segment.content} />;
    }
  }
}

/**
 * Formats inline bold, italic, code, and links within paragraphs
 */
function FormattedText({ text }: { text: string }) {
  if (!text) return null;

  // Split into paragraphs
  const paragraphs = text.split('\n\n');

  return (
    <div className="space-y-2 text-sm leading-relaxed text-slate-200">
      {paragraphs.map((p, pIdx) => {
        // Bullet list item
        if (p.trim().startsWith('- ') || p.trim().startsWith('* ')) {
          const items = p.split('\n').filter(line => line.trim().startsWith('- ') || line.trim().startsWith('* '));
          return (
            <ul key={pIdx} className="list-disc pl-5 space-y-1 my-1.5 text-xs sm:text-sm">
              {items.map((item, idx) => (
                <li key={idx}>
                  <InlineSpan content={item.replace(/^[-*]\s+/, '')} />
                </li>
              ))}
            </ul>
          );
        }

        // Numbered list item
        if (/^\d+\.\s+/.test(p.trim())) {
          const items = p.split('\n').filter(line => /^\d+\.\s+/.test(line.trim()));
          return (
            <ol key={pIdx} className="list-decimal pl-5 space-y-1 my-1.5 text-xs sm:text-sm">
              {items.map((item, idx) => (
                <li key={idx}>
                  <InlineSpan content={item.replace(/^\d+\.\s+/, '')} />
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={pIdx} className="whitespace-pre-wrap break-words">
            <InlineSpan content={p} />
          </p>
        );
      })}
    </div>
  );
}

/**
 * Parse inline bold, italic, inline code
 */
function InlineSpan({ content }: { content: string }) {
  // Regex to tokenize inline markdown
  const parts = content.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);

  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
          return (
            <code
              key={idx}
              className="bg-slate-900 border border-slate-700/80 px-1.5 py-0.5 rounded text-xs font-mono text-indigo-400"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
          return (
            <strong key={idx} className="font-semibold text-slate-100">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
          return (
            <em key={idx} className="italic text-slate-300">
              {part.slice(1, -1)}
            </em>
          );
        }
        return <span key={idx}>{part}</span>;
      })}
    </>
  );
}

/**
 * Modern Syntax Highlighted Code block with copy button and line count
 */
function CodeBlockView({
  code,
  language,
  onShowToast,
}: {
  code: string;
  language: string;
  onShowToast?: (text: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const success = await copyToClipboard(code);
    if (success) {
      setCopied(true);
      onShowToast?.('Code snippet copied', 'success');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const lineCount = code.split('\n').length;

  return (
    <div className="relative group my-3 rounded-xl overflow-hidden border border-slate-700/80 bg-[#0b0f19] shadow-lg">
      {/* Code Header Bar */}
      <div className="flex items-center justify-between px-3.5 py-2 bg-slate-900/90 border-b border-slate-800 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          <span className="font-mono text-slate-400 uppercase font-semibold text-[11px] ml-1">
            {language || 'text'}
          </span>
          <span className="text-[10px] text-slate-500">({lineCount} lines)</span>
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors text-[11px]"
          aria-label="Copy code block"
        >
          {copied ? (
            <>
              <svg className="w-3.5 h-3.5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-emerald-400 font-medium">Copied!</span>
            </>
          ) : (
            <>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code body */}
      <pre className="p-4 overflow-x-auto text-xs font-mono text-slate-200 leading-relaxed bg-[#0b0f19]">
        <code>{code}</code>
      </pre>
    </div>
  );
}