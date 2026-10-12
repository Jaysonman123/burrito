/**
 * ProfileModal component - View and edit user details and history stats
 */

import { useState } from 'react';
import type { UserProfile, ChatSession } from '../../types/chat';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  sessions: ChatSession[];
  onSaveUser: (user: Partial<UserProfile>) => void;
  onClearHistory: () => void;
  onShowToast: (text: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
}

export function ProfileModal({
  isOpen,
  onClose,
  user,
  sessions,
  onSaveUser,
  onClearHistory,
  onShowToast,
}: ProfileModalProps) {
  const [name, setName] = useState(user.name || 'User');
  const [email, setEmail] = useState(user.email || 'user@example.com');
  const [confirmClear, setConfirmClear] = useState(false);

  if (!isOpen) return null;

  const totalMessages = sessions.reduce((acc, s) => acc + s.messages.length, 0);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveUser({ name, email });
    onShowToast('Profile updated successfully', 'success');
    onClose();
  };

  const handleClear = () => {
    onClearHistory();
    setConfirmClear(false);
    onShowToast('All chat history cleared', 'info');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="User Profile"
    >
      <div
        className="w-full max-w-md bg-[#0f172a] border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#0b0f19]/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-semibold text-sm">
              {name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-100">User Profile</h2>
              <p className="text-xs text-slate-400">Account details & activity</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Display Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-xl">
              <p className="text-xs text-slate-400">Total Chats</p>
              <p className="text-xl font-bold text-slate-100 mt-1">{sessions.length}</p>
            </div>
            <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-xl">
              <p className="text-xs text-slate-400">Total Messages</p>
              <p className="text-xl font-bold text-slate-100 mt-1">{totalMessages}</p>
            </div>
          </div>

          {/* Danger zone */}
          <div className="pt-4 border-t border-slate-800">
            {confirmClear ? (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl space-y-2">
                <p className="text-xs text-rose-300 font-medium">
                  Are you sure? This will delete all {sessions.length} chats permanently.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleClear}
                    className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-lg transition-colors"
                  >
                    Yes, delete all
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-3 py-1.5 bg-slate-800 text-slate-300 text-xs rounded-lg hover:bg-slate-700 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="w-full py-2.5 text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl border border-rose-500/20 transition-colors flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v12m-6 0h12a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Clear All Conversations
              </button>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 transition-colors"
            >
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
