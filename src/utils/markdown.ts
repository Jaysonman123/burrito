/**
 * Markdown rendering and formatting utilities for chat messages
 */

export interface MarkdownSegment {
  type: 'text' | 'code' | 'codeblock' | 'header' | 'list' | 'quote' | 'table';
  content: string;
  language?: string;
  level?: number;
  items?: string[];
  headers?: string[];
  rows?: string[][];
}

/**
 * Enhanced markdown parser that breaks message content into structured blocks
 */
export function parseMarkdown(content: string): MarkdownSegment[] {
  if (!content) return [];

  const segments: MarkdownSegment[] = [];
  const lines = content.split('\n');
  let inCodeBlock = false;
  let codeBlockLang = '';
  let codeBlockBuffer: string[] = [];
  let textBuffer: string[] = [];

  const flushTextBuffer = () => {
    if (textBuffer.length > 0) {
      const block = textBuffer.join('\n');
      if (block.trim().length > 0) {
        segments.push({ type: 'text', content: block });
      }
      textBuffer = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Fenced code block detection
    if (line.trim().startsWith('```')) {
      if (inCodeBlock) {
        // End code block
        segments.push({
          type: 'codeblock',
          content: codeBlockBuffer.join('\n'),
          language: codeBlockLang || 'text',
        });
        codeBlockBuffer = [];
        codeBlockLang = '';
        inCodeBlock = false;
      } else {
        // Start code block
        flushTextBuffer();
        codeBlockLang = line.trim().slice(3).trim();
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockBuffer.push(line);
      continue;
    }

    // Markdown Headers (#, ##, ###)
    const headerMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headerMatch) {
      flushTextBuffer();
      segments.push({
        type: 'header',
        level: headerMatch[1].length,
        content: headerMatch[2],
      });
      continue;
    }

    // Blockquote
    if (line.startsWith('> ')) {
      flushTextBuffer();
      segments.push({
        type: 'quote',
        content: line.slice(2),
      });
      continue;
    }

    // Tables (detected by | ... |)
    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
      flushTextBuffer();
      const tableLines: string[] = [line];
      while (i + 1 < lines.length && lines[i + 1].trim().startsWith('|') && lines[i + 1].trim().endsWith('|')) {
        i++;
        tableLines.push(lines[i]);
      }
      if (tableLines.length >= 2) {
        const parseRow = (row: string) =>
          row
            .split('|')
            .slice(1, -1)
            .map(cell => cell.trim());
        const headers = parseRow(tableLines[0]);
        const dataRows = tableLines
          .slice(1)
          .filter(row => !row.match(/^\|[\s-:]+\|$/)) // exclude separator row
          .map(parseRow);
        segments.push({
          type: 'table',
          content: tableLines.join('\n'),
          headers,
          rows: dataRows,
        });
        continue;
      }
    }

    textBuffer.push(line);
  }

  // Handle unclosed code block (e.g. while streaming)
  if (inCodeBlock && codeBlockBuffer.length > 0) {
    segments.push({
      type: 'codeblock',
      content: codeBlockBuffer.join('\n'),
      language: codeBlockLang || 'text',
    });
  } else {
    flushTextBuffer();
  }

  return segments.length > 0 ? segments : [{ type: 'text', content }];
}

/**
 * Format timestamp for display
 */
export function formatTimestamp(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (!d || isNaN(d.getTime())) return 'Just now';

  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;

  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 1) + '…';
}

/**
 * Copy text to clipboard with fallback
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    // Fallback for older browsers or non-https
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-999999px';
    textarea.style.top = '-999999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const successful = document.execCommand('copy');
    document.body.removeChild(textarea);
    return successful;
  } catch (err) {
    console.error('Clipboard copy failed:', err);
    return false;
  }
}

/**
 * Auto-resize textarea height
 */
export function autoResizeTextarea(textarea: HTMLTextAreaElement): void {
  textarea.style.height = 'auto';
  const newHeight = Math.min(Math.max(textarea.scrollHeight, 48), 220);
  textarea.style.height = `${newHeight}px`;
}

/**
 * Download a file in the browser
 */
export function downloadFile(filename: string, content: string, contentType: string = 'text/plain'): void {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Format chat session to Markdown
 */
export function sessionToMarkdown(session: { title: string; model: string; createdAt: Date | string; messages: Array<{ role: string; content: string; timestamp: Date | string }> }): string {
  let md = `# ${session.title}\n\n`;
  md += `*Model: ${session.model} | Created: ${new Date(session.createdAt).toLocaleString()}*\n\n---\n\n`;

  for (const msg of session.messages) {
    const roleName = msg.role === 'user' ? '👤 User' : '🤖 Assistant';
    const time = new Date(msg.timestamp).toLocaleTimeString();
    md += `### ${roleName} (${time})\n\n${msg.content}\n\n---\n\n`;
  }

  return md;
}

/**
 * Play subtle sound feedback using Web Audio API
 */
export function playNotificationSound(type: 'send' | 'receive' | 'click' = 'send'): void {
  try {
    const AudioContext = window.AudioContext || (window as unknown as { webkitAudioContext: typeof window.AudioContext }).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'send') {
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.12);
    } else if (type === 'receive') {
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(750, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.18);
    } else {
      osc.frequency.setValueAtTime(500, ctx.currentTime);
      gain.gain.setValueAtTime(0.02, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.05);
    }
  } catch {
    // Ignore audio context errors if blocked by browser policy
  }
}