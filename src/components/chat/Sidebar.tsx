/**
 * Sidebar component - Collapsible chat history panel with search, pin, rename, export, and user profile
 */

import { useState, useEffect, useRef, useMemo } from 'react';
import { useChat } from '../../hooks/useChat';
import { formatTimestamp, downloadFile } from '../../utils/markdown';
import type { ChatSession } from '../../types/chat';

interface SidebarProps {
  className?: string;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
  onShowToast: (text: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
}

export function Sidebar({ className = '', onOpenSettings, onOpenProfile, onShowToast }: SidebarProps) {
  const {
    sessions,
    activeSessionId,
    createSession,
    setActiveSession,
    deleteSession,
    clearAllSessions,
    togglePinSession,
    updateSessionTitle,
    toggleSidebar,
    isSidebarOpen,
    user,
  } = useChat();

  const [searchQuery, setSearchQuery] = useState('');
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  // Close profile menu on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filtered sessions
  const filteredSessions = useMemo(() => {
    if (!searchQuery.trim()) return sessions;
    const q = searchQuery.toLowerCase();
    return sessions.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [sessions, searchQuery]);

  // Grouped sessions
  const { pinnedSessions, recentSessions } = useMemo(() => {
    const pinned: ChatSession[] = [];
    const recent: ChatSession[] = [];

    filteredSessions.forEach((s) => {
      if (s.isPinned) {
        pinned.push(s);
      } else {
        recent.push(s);
      }
    });

    return { pinnedSessions: pinned, recentSessions: recent };
  }, [filteredSessions]);

  const handleStartRename = (session: ChatSession, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSessionId(session.id);
    setEditTitle(session.title);
  };

  const handleSaveRename = (sessionId: string) => {
    if (editTitle.trim()) {
      updateSessionTitle(sessionId, editTitle.trim());
      onShowToast('Chat renamed', 'success');
    }
    setEditingSessionId(null);
  };

  const handleExportAll = () => {
    if (sessions.length === 0) {
      onShowToast('No conversations to export', 'warning');
      setShowProfileMenu(false);
      return;
    }
    const jsonStr = JSON.stringify(sessions, null, 2);
    downloadFile('all_chat_conversations.json', jsonStr, 'application/json');
    onShowToast(`Exported ${sessions.length} chats as JSON`, 'success');
    setShowProfileMenu(false);
  };

  const handleNewChat = () => {
    createSession();
    onShowToast('Created new conversation', 'info');
  };

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 w-72 bg-[#0b0f19] border-r border-slate-800 flex flex-col transition-all duration-300 ease-in-out shadow-2xl ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      } ${className}`}
      aria-label="Chat history"
      role="complementary"
    >
      {/* Sidebar Header: App Title & New Chat Button */}
      <div className="p-3 border-b border-slate-800/80 space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-md shadow-indigo-600/30">
              <span className="text-xs font-bold font-mono">B</span>
            </div>
            <span className="text-sm font-bold text-slate-100 tracking-tight">Burrito AI</span>
          </div>
          <button
            onClick={toggleSidebar}
            className="lg:hidden p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 transition-colors"
            aria-label="Close sidebar"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* New Chat Button */}
        <button
          onClick={handleNewChat}
          className="w-full flex items-center justify-between px-3.5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all hover:scale-[1.01] active:scale-[0.99]"
        >
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            <span>New Chat</span>
          </span>
          <kbd className="px-1.5 py-0.5 rounded bg-indigo-700/60 text-[10px] text-indigo-200 font-mono">
            Ctrl+N
          </kbd>
        </button>

        {/* Search Input */}
        <div className="relative">
          <svg className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-8 pr-7 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Chat Sessions List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-4">
        {filteredSessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-slate-500 text-center px-4">
            <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center mb-2 text-slate-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <p className="text-xs font-medium text-slate-400">
              {searchQuery ? 'No matching chats found' : 'No conversations yet'}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {searchQuery ? 'Try a different keyword' : 'Start one by typing a question'}
            </p>
          </div>
        ) : (
          <>
            {/* Pinned section */}
            {pinnedSessions.length > 0 && (
              <div>
                <p className="px-2.5 py-1 text-[10px] font-semibold text-amber-400/90 uppercase tracking-wider flex items-center gap-1">
                  <span>📌</span> Pinned
                </p>
                <ul className="space-y-0.5">
                  {pinnedSessions.map((session) => (
                    <SessionListItem
                      key={session.id}
                      session={session}
                      isActive={activeSessionId === session.id}
                      isEditing={editingSessionId === session.id}
                      editTitle={editTitle}
                      setEditTitle={setEditTitle}
                      onSelect={setActiveSession}
                      onSaveRename={handleSaveRename}
                      onStartRename={handleStartRename}
                      onTogglePin={togglePinSession}
                      onDelete={deleteSession}
                    />
                  ))}
                </ul>
              </div>
            )}

            {/* Recent section */}
            <div>
              {pinnedSessions.length > 0 && (
                <p className="px-2.5 py-1 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                  Recent
                </p>
              )}
              <ul className="space-y-0.5">
                {recentSessions.map((session) => (
                  <SessionListItem
                    key={session.id}
                    session={session}
                    isActive={activeSessionId === session.id}
                    isEditing={editingSessionId === session.id}
                    editTitle={editTitle}
                    setEditTitle={setEditTitle}
                    onSelect={setActiveSession}
                    onSaveRename={handleSaveRename}
                    onStartRename={handleStartRename}
                    onTogglePin={togglePinSession}
                    onDelete={deleteSession}
                  />
                ))}
              </ul>
            </div>
          </>
        )}
      </div>

      {/* User Profile Section at bottom */}
      <div className="border-t border-slate-800 p-2.5 bg-[#0b0f19]">
        <div className="relative" ref={profileMenuRef}>
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-slate-800/80 transition-colors text-left"
            aria-expanded={showProfileMenu}
            aria-label="User menu"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-semibold shadow-inner flex-shrink-0">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-200 truncate">{user?.name || 'User'}</p>
              <p className="text-[10px] text-slate-400 truncate">{user?.email || 'Settings & More'}</p>
            </div>
            <svg
              className={`w-3.5 h-3.5 text-slate-400 transition-transform ${showProfileMenu ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {/* Profile Dropdown */}
          {showProfileMenu && (
            <div className="absolute bottom-full left-0 right-0 mb-2 bg-[#0f172a] border border-slate-700/80 rounded-2xl shadow-2xl p-1.5 z-50 animate-slide-up">
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  onOpenProfile();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:text-slate-100 hover:bg-slate-800 rounded-xl transition-colors text-left"
              >
                <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                My Profile & Stats
              </button>

              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  onOpenSettings();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:text-slate-100 hover:bg-slate-800 rounded-xl transition-colors text-left"
              >
                <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Settings & API Keys
              </button>

              <button
                onClick={handleExportAll}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:text-slate-100 hover:bg-slate-800 rounded-xl transition-colors text-left"
              >
                <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Export All Chats (JSON)
              </button>

              <div className="my-1 border-t border-slate-800" />

              <button
                onClick={() => {
                  if (window.confirm('Delete all conversations completely?')) {
                    clearAllSessions();
                    onShowToast('All chats deleted', 'info');
                  }
                  setShowProfileMenu(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-colors text-left"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v12m-6 0h12a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Clear All Conversations
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

/**
 * Individual session item
 */
function SessionListItem({
  session,
  isActive,
  isEditing,
  editTitle,
  setEditTitle,
  onSelect,
  onSaveRename,
  onStartRename,
  onTogglePin,
  onDelete,
}: {
  session: ChatSession;
  isActive: boolean;
  isEditing: boolean;
  editTitle: string;
  setEditTitle: (val: string) => void;
  onSelect: (id: string) => void;
  onSaveRename: (id: string) => void;
  onStartRename: (session: ChatSession, e: React.MouseEvent) => void;
  onTogglePin: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  return (
    <li className="relative group">
      {isEditing ? (
        <div className="flex items-center gap-1 p-1 bg-slate-800 rounded-xl border border-indigo-500">
          <input
            ref={inputRef}
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onSaveRename(session.id);
              if (e.key === 'Escape') onSaveRename(session.id);
            }}
            onBlur={() => onSaveRename(session.id)}
            className="flex-1 bg-transparent px-2 py-1 text-xs text-white focus:outline-none"
          />
          <button
            onClick={() => onSaveRename(session.id)}
            className="p-1 text-emerald-400 hover:text-emerald-300"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </button>
        </div>
      ) : (
        <div
          onClick={() => onSelect(session.id)}
          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl cursor-pointer transition-all ${
            isActive
              ? 'bg-indigo-600/15 border border-indigo-500/30 text-indigo-200'
              : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-transparent'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="text-xs">
              {session.isPinned ? '📌' : '💬'}
            </span>
            <span className="text-xs font-medium truncate">{session.title || 'Untitled'}</span>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-[10px] text-slate-500 group-hover:hidden">
              {formatTimestamp(session.updatedAt)}
            </span>

            {/* Quick action buttons on hover */}
            <div className="hidden group-hover:flex items-center gap-0.5">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onTogglePin(session.id);
                }}
                className="p-1 text-slate-400 hover:text-amber-400 rounded"
                title={session.isPinned ? 'Unpin' : 'Pin to top'}
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                </svg>
              </button>

              <button
                onClick={(e) => onStartRename(session, e)}
                className="p-1 text-slate-400 hover:text-slate-200 rounded"
                title="Rename chat"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(session.id);
                }}
                className="p-1 text-slate-400 hover:text-rose-400 rounded"
                title="Delete chat"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v12m-6 0h12a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </li>
  );
}