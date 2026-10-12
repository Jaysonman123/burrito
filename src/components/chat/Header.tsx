/**
 * Header component - Chat window header with model selector, actions, export, and settings
 */

import { useState, useEffect, useRef } from 'react';
import { useChat } from '../../hooks/useChat';
import { copyToClipboard, downloadFile, sessionToMarkdown } from '../../utils/markdown';

interface HeaderProps {
  className?: string;
  onOpenSettings: () => void;
  onShowToast: (text: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
}

export function Header({ className = '', onOpenSettings, onShowToast }: HeaderProps) {
  const {
    currentModel,
    availableModels,
    setModel,
    setSidebarOpen,
    activeSession,
    clearSessionMessages,
  } = useChat();

  const [showModelSelector, setShowModelSelector] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [modelSearch, setModelSearch] = useState('');
  const modelSelectorRef = useRef<HTMLDivElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (modelSelectorRef.current && !modelSelectorRef.current.contains(event.target as Node)) {
        setShowModelSelector(false);
      }
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setShowMoreMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeModelObj = availableModels.find(m => m.id === currentModel) || {
    id: currentModel,
    name: currentModel.split('/')[1] || currentModel,
    provider: currentModel.split('/')[0] || 'AI',
    description: 'Custom model',
    tag: 'Custom',
  };

  const filteredModels = availableModels.filter(m =>
    m.name.toLowerCase().includes(modelSearch.toLowerCase()) ||
    m.provider.toLowerCase().includes(modelSearch.toLowerCase()) ||
    (m.description && m.description.toLowerCase().includes(modelSearch.toLowerCase()))
  );

  // Export handlers
  const handleExportMarkdown = () => {
    if (!activeSession || activeSession.messages.length === 0) {
      onShowToast('No messages to export in this chat', 'warning');
      setShowMoreMenu(false);
      return;
    }
    const md = sessionToMarkdown(activeSession);
    const filename = `${activeSession.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'chat'}.md`;
    downloadFile(filename, md, 'text/markdown');
    onShowToast(`Exported as ${filename}`, 'success');
    setShowMoreMenu(false);
  };

  const handleExportJson = () => {
    if (!activeSession || activeSession.messages.length === 0) {
      onShowToast('No messages to export in this chat', 'warning');
      setShowMoreMenu(false);
      return;
    }
    const jsonStr = JSON.stringify(activeSession, null, 2);
    const filename = `${activeSession.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'chat'}.json`;
    downloadFile(filename, jsonStr, 'application/json');
    onShowToast(`Exported as ${filename}`, 'success');
    setShowMoreMenu(false);
  };

  const handleCopyTranscript = async () => {
    if (!activeSession || activeSession.messages.length === 0) {
      onShowToast('No messages to copy in this chat', 'warning');
      setShowMoreMenu(false);
      return;
    }
    const md = sessionToMarkdown(activeSession);
    const ok = await copyToClipboard(md);
    if (ok) {
      onShowToast('Full conversation copied to clipboard', 'success');
    } else {
      onShowToast('Failed to copy to clipboard', 'error');
    }
    setShowMoreMenu(false);
  };

  const handleClearMessages = () => {
    if (!activeSession || activeSession.messages.length === 0) {
      onShowToast('Chat is already empty', 'info');
      setShowMoreMenu(false);
      return;
    }
    if (window.confirm('Clear all messages in this conversation?')) {
      clearSessionMessages(activeSession.id);
      onShowToast('Cleared messages in current chat', 'info');
    }
    setShowMoreMenu(false);
  };

  return (
    <header
      className={`sticky top-0 z-30 bg-[#0f172a]/90 backdrop-blur-md border-b border-slate-800/80 px-4 py-2.5 flex items-center justify-between gap-3 ${className}`}
      role="banner"
    >
      {/* Left side - Menu toggle and active title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={() => setSidebarOpen(true)}
          className="lg:hidden p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
          aria-label="Open chat history"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-sm font-semibold text-slate-100 truncate flex items-center gap-2">
            <span>{activeSession?.title || 'New Conversation'}</span>
            {activeSession?.isPinned && (
              <span className="text-amber-400 text-xs" title="Pinned chat">📌</span>
            )}
          </h1>
          <p className="text-xs text-slate-400 truncate">
            {activeSession ? `${activeSession.messages.length} messages` : 'Ready to help'}
          </p>
        </div>
      </div>

      {/* Center - Model Selector */}
      <div className="flex-1 flex justify-center max-w-xs sm:max-w-sm" ref={modelSelectorRef}>
        <div className="relative w-full flex justify-center">
          <button
            onClick={() => setShowModelSelector(!showModelSelector)}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 rounded-xl text-xs font-medium text-slate-200 hover:text-white transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            aria-expanded={showModelSelector}
            aria-haspopup="listbox"
            aria-label="Select AI model"
          >
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="truncate max-w-[150px] font-medium">{activeModelObj.name}</span>
            {activeModelObj.tag && (
              <span className="hidden sm:inline-block px-1.5 py-0.5 rounded text-[10px] bg-indigo-500/10 text-indigo-400 font-semibold uppercase">
                {activeModelObj.tag}
              </span>
            )}
            <svg
              className={`w-3.5 h-3.5 text-slate-400 transition-transform ${showModelSelector ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {showModelSelector && (
            <div
              className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-80 sm:w-96 bg-[#0f172a] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden animate-slide-up z-50 flex flex-col max-h-96"
              role="listbox"
            >
              <div className="p-3 border-b border-slate-800 bg-[#0b0f19]">
                <div className="relative">
                  <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    value={modelSearch}
                    onChange={(e) => setModelSearch(e.target.value)}
                    placeholder="Search models or providers..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    autoFocus
                  />
                </div>
              </div>

              <div className="overflow-y-auto p-1.5 space-y-1">
                {filteredModels.map((model) => (
                  <button
                    key={model.id}
                    onClick={() => {
                      setModel(model.id);
                      setShowModelSelector(false);
                      onShowToast(`Switched to ${model.name}`, 'info');
                    }}
                    className={`w-full flex items-start gap-3 p-2.5 rounded-xl text-left transition-all ${
                      currentModel === model.id
                        ? 'bg-indigo-600/15 border border-indigo-500/30 text-indigo-300'
                        : 'text-slate-300 hover:bg-slate-800/80 hover:text-slate-100 border border-transparent'
                    }`}
                    role="option"
                    aria-selected={currentModel === model.id}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold truncate text-slate-200">{model.name}</span>
                        {model.tag && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-800 text-indigo-400 font-mono">
                            {model.tag}
                          </span>
                        )}
                        {model.isFree && (
                          <span className="px-1 py-0.5 rounded text-[9px] bg-emerald-500/10 text-emerald-400 font-bold">
                            FREE
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5 truncate">{model.provider} • {model.description}</p>
                    </div>
                    {currentModel === model.id && (
                      <svg className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right side - Actions */}
      <div className="flex items-center gap-1.5">
        {/* More options menu */}
        <div className="relative" ref={moreMenuRef}>
          <button
            onClick={() => setShowMoreMenu(!showMoreMenu)}
            className="p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            aria-label="More conversation options"
            aria-expanded={showMoreMenu}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
            </svg>
          </button>

          {showMoreMenu && (
            <div
              className="absolute right-0 top-full mt-2 w-56 bg-[#0f172a] border border-slate-700 rounded-2xl shadow-2xl p-1.5 z-50 animate-slide-up"
              role="menu"
            >
              <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Conversation Actions
              </div>

              <button
                onClick={handleCopyTranscript}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-300 hover:text-slate-100 hover:bg-slate-800 rounded-xl transition-colors text-left"
                role="menuitem"
              >
                <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Copy Full Transcript
              </button>

              <button
                onClick={handleExportMarkdown}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-300 hover:text-slate-100 hover:bg-slate-800 rounded-xl transition-colors text-left"
                role="menuitem"
              >
                <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Export as Markdown (.md)
              </button>

              <button
                onClick={handleExportJson}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-300 hover:text-slate-100 hover:bg-slate-800 rounded-xl transition-colors text-left"
                role="menuitem"
              >
                <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
                Export as JSON (.json)
              </button>

              <div className="my-1 border-t border-slate-800" />

              <button
                onClick={handleClearMessages}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-colors text-left"
                role="menuitem"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v12m-6 0h12a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Clear Messages in Chat
              </button>
            </div>
          )}
        </div>

        {/* Settings button */}
        <button
          onClick={onOpenSettings}
          className="p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          aria-label="Open Settings"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
      </div>
    </header>
  );
}