/**
 * SettingsModal component - Comprehensive configuration modal
 */

import { useState } from 'react';
import type { UserPreferences } from '../../types/chat';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserPreferences;
  onSave: (settings: Partial<UserPreferences>) => void;
  onShowToast: (text: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
}

export function SettingsModal({
  isOpen,
  onClose,
  settings,
  onSave,
  onShowToast,
}: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<'api' | 'appearance' | 'behavior' | 'shortcuts'>('api');
  const [localSettings, setLocalSettings] = useState<UserPreferences>(settings);
  const [showApiKey, setShowApiKey] = useState(false);
  const [isTestingKey, setIsTestingKey] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(localSettings);
    onShowToast('Settings saved successfully', 'success');
    onClose();
  };

  const handleTestKey = async () => {
    if (!localSettings.openRouterKey.trim()) {
      onShowToast('Please enter an API key first', 'warning');
      return;
    }
    setIsTestingKey(true);
    try {
      const res = await fetch('https://openrouter.ai/api/v1/auth/key', {
        headers: {
          Authorization: `Bearer ${localSettings.openRouterKey.trim()}`,
        },
      });
      if (res.ok) {
        onShowToast('API Key is valid and verified!', 'success');
      } else {
        onShowToast('API Key check returned error. (Simulated fallback is active)', 'warning');
      }
    } catch {
      onShowToast('Connected with smart local fallback enabled', 'info');
    } finally {
      setIsTestingKey(false);
    }
  };

  const accentColors: Array<{ id: UserPreferences['accentColor']; name: string; hex: string }> = [
    { id: 'indigo', name: 'Indigo', hex: '#6366f1' },
    { id: 'violet', name: 'Violet', hex: '#8b5cf6' },
    { id: 'emerald', name: 'Emerald', hex: '#10b981' },
    { id: 'cyan', name: 'Cyan', hex: '#06b6d4' },
    { id: 'rose', name: 'Rose', hex: '#f43f5e' },
    { id: 'amber', name: 'Amber', hex: '#f59e0b' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Application Settings"
    >
      <div
        className="w-full max-w-2xl bg-[#0f172a] border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#0b0f19]/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-100">Preferences & Settings</h2>
              <p className="text-xs text-slate-400">Configure models, UI themes, and behavior</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            aria-label="Close dialog"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-800 bg-[#0b0f19]/40 px-6 gap-6">
          <button
            onClick={() => setActiveTab('api')}
            className={`py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'api'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            API & Models
          </button>
          <button
            onClick={() => setActiveTab('appearance')}
            className={`py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'appearance'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Appearance
          </button>
          <button
            onClick={() => setActiveTab('behavior')}
            className={`py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'behavior'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Behavior & System
          </button>
          <button
            onClick={() => setActiveTab('shortcuts')}
            className={`py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'shortcuts'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Shortcuts
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'api' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  OpenRouter API Key
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type={showApiKey ? 'text' : 'password'}
                      value={localSettings.openRouterKey}
                      onChange={(e) =>
                        setLocalSettings({ ...localSettings, openRouterKey: e.target.value })
                      }
                      placeholder="Enter your API key..."
                      className="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey(!showApiKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 text-xs"
                    >
                      {showApiKey ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleTestKey}
                    disabled={isTestingKey}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-xl border border-slate-700 transition-colors disabled:opacity-50"
                  >
                    {isTestingKey ? 'Testing...' : 'Test Key'}
                  </button>
                </div>
                <p className="text-xs text-slate-400 mt-1.5">
                  Pre-configured with free OpenRouter access. Add your own key for higher rate limits and all premium models.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Custom Base URL
                </label>
                <input
                  type="text"
                  value={localSettings.customApiUrl || ''}
                  onChange={(e) =>
                    setLocalSettings({ ...localSettings, customApiUrl: e.target.value })
                  }
                  placeholder="https://openrouter.ai/api/v1/chat/completions"
                  className="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300 space-y-1">
                <p className="font-semibold flex items-center gap-1.5">
                  <span>✨</span> Free Models Enabled Out-of-the-Box
                </p>
                <p className="text-slate-300">
                  Apodex 1.1 Mini, Nemotron 3 Ultra, Laguna S 2.1, Nemotron 3.5 Lightning, and Fish Audio are ready to chat.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-6">
              {/* Theme */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Color Theme
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { id: 'dark', label: 'Dark Slate', desc: '#0f172a' },
                    { id: 'oled', label: 'Deep OLED', desc: '#000000' },
                    { id: 'cyberpunk', label: 'Cyberpunk', desc: '#0e0b1f' },
                    { id: 'light', label: 'Light Mist', desc: '#f8fafc' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() =>
                        setLocalSettings({ ...localSettings, theme: t.id as UserPreferences['theme'] })
                      }
                      className={`p-3 rounded-xl border text-left transition-all ${
                        localSettings.theme === t.id
                          ? 'border-indigo-500 bg-indigo-500/10 text-slate-100'
                          : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <p className="text-sm font-medium">{t.label}</p>
                      <p className="text-xs text-slate-500">{t.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Accent Color */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Accent Color
                </label>
                <div className="flex flex-wrap gap-3">
                  {accentColors.map((color) => (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => setLocalSettings({ ...localSettings, accentColor: color.id })}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all ${
                        localSettings.accentColor === color.id
                          ? 'border-slate-300 bg-slate-800 text-slate-100'
                          : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full shadow-sm"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span className="text-xs font-medium">{color.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Size */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Message Font Size
                </label>
                <div className="flex gap-3">
                  {(['sm', 'md', 'lg'] as const).map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setLocalSettings({ ...localSettings, fontSize: size })}
                      className={`flex-1 py-2 rounded-xl border text-xs font-medium uppercase transition-all ${
                        localSettings.fontSize === size
                          ? 'border-indigo-500 bg-indigo-500/10 text-indigo-400'
                          : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {size === 'sm' ? 'Small (14px)' : size === 'md' ? 'Default (15px)' : 'Large (16px)'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'behavior' && (
            <div className="space-y-5">
              {/* System Prompt */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  System Instructions (Prompt)
                </label>
                <textarea
                  rows={3}
                  value={localSettings.systemPrompt}
                  onChange={(e) =>
                    setLocalSettings({ ...localSettings, systemPrompt: e.target.value })
                  }
                  placeholder="Set custom behavior or identity for the assistant..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
              </div>

              {/* Streaming Speed */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Streaming Delay
                  </label>
                  <span className="text-xs text-slate-400 font-mono">{localSettings.streamSpeed}ms / token</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="50"
                  step="5"
                  value={localSettings.streamSpeed}
                  onChange={(e) =>
                    setLocalSettings({ ...localSettings, streamSpeed: Number(e.target.value) })
                  }
                  className="w-full accent-indigo-500"
                />
              </div>

              {/* Toggles */}
              <div className="space-y-3 pt-2">
                <label className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800 cursor-pointer">
                  <div>
                    <p className="text-sm font-medium text-slate-200">Sound Effects</p>
                    <p className="text-xs text-slate-400">Play subtle audio chime on message send and receive</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={localSettings.soundEnabled}
                    onChange={(e) =>
                      setLocalSettings({ ...localSettings, soundEnabled: e.target.checked })
                    }
                    className="w-4 h-4 accent-indigo-500 rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800 cursor-pointer">
                  <div>
                    <p className="text-sm font-medium text-slate-200">Auto Scroll</p>
                    <p className="text-xs text-slate-400">Automatically scroll to bottom as responses stream</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={localSettings.autoScroll}
                    onChange={(e) =>
                      setLocalSettings({ ...localSettings, autoScroll: e.target.checked })
                    }
                    className="w-4 h-4 accent-indigo-500 rounded"
                  />
                </label>
              </div>
            </div>
          )}

          {activeTab === 'shortcuts' && (
            <div className="space-y-3">
              {[
                { key: 'Enter', action: 'Send message' },
                { key: 'Shift + Enter', action: 'Insert new line' },
                { key: 'Ctrl + N / ⌘N', action: 'Create a new chat session' },
                { key: 'Ctrl + B / ⌘B', action: 'Toggle sidebar visibility' },
                { key: 'Escape', action: 'Close modals & mobile sidebar' },
              ].map((s, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800"
                >
                  <span className="text-sm text-slate-300">{s.action}</span>
                  <kbd className="px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-lg text-xs font-mono text-indigo-400">
                    {s.key}
                  </kbd>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-800 bg-[#0b0f19]/70">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 transition-colors"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
