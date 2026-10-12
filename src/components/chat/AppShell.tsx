/**
 * AppShell component - Root layout with Sidebar, ChatWindow, Modals, and Toasts
 * Handles responsive behavior, theme styling, and global keyboard shortcuts
 */

import { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './Sidebar';
import { ChatWindow } from './ChatWindow';
import { SettingsModal } from './SettingsModal';
import { ProfileModal } from './ProfileModal';
import { ToastContainer, type ToastMessage } from './Toast';
import { useChat } from '../../hooks/useChat';

export function AppShell() {
  const {
    isSidebarOpen,
    setSidebarOpen,
    createSession,
    sessions,
    user,
    setUser,
    clearAllSessions,
    settings,
    updateSettings,
  } = useChat();

  const [isMobile, setIsMobile] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((text: string, type: ToastMessage['type'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, type }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Detect mobile viewport
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Synchronize theme & font size to DOM
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', settings.theme || 'dark');
    root.setAttribute('data-accent', settings.accentColor || 'indigo');
    root.setAttribute('data-size', settings.fontSize || 'md');

    // Update body background according to theme
    if (settings.theme === 'oled') {
      document.body.style.backgroundColor = '#000000';
    } else if (settings.theme === 'cyberpunk') {
      document.body.style.backgroundColor = '#0e0b1f';
    } else if (settings.theme === 'light') {
      document.body.style.backgroundColor = '#f8fafc';
    } else {
      document.body.style.backgroundColor = '#0f172a';
    }
  }, [settings.theme, settings.accentColor, settings.fontSize]);

  // Handle keyboard shortcuts
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      // Ctrl/Cmd + N: New chat
      if ((event.ctrlKey || event.metaKey) && event.key === 'n') {
        event.preventDefault();
        createSession();
        showToast('New chat created', 'info');
      }
      // Ctrl/Cmd + B: Toggle sidebar
      if ((event.ctrlKey || event.metaKey) && event.key === 'b') {
        event.preventDefault();
        setSidebarOpen(!isSidebarOpen);
      }
      // Escape: Close modals or mobile sidebar
      if (event.key === 'Escape') {
        if (isSettingsOpen) setIsSettingsOpen(false);
        if (isProfileOpen) setIsProfileOpen(false);
        if (isMobile && isSidebarOpen) setSidebarOpen(false);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [
    isMobile,
    isSidebarOpen,
    isSettingsOpen,
    isProfileOpen,
    createSession,
    setSidebarOpen,
    showToast,
  ]);

  return (
    <div className="h-screen w-full bg-[#0f172a] flex overflow-hidden font-sans">
      {/* Sidebar */}
      <Sidebar
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        onShowToast={showToast}
      />

      {/* Mobile sidebar overlay */}
      {isMobile && isSidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden animate-fade-in"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Main Chat Window */}
      <main
        className={`flex-1 flex flex-col transition-all duration-300 min-w-0 ${
          isSidebarOpen ? 'lg:ml-72' : 'ml-0'
        }`}
      >
        <ChatWindow
          onOpenSettings={() => setIsSettingsOpen(true)}
          onShowToast={showToast}
        />
      </main>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSave={updateSettings}
        onShowToast={showToast}
      />

      {/* Profile Modal */}
      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        user={user}
        sessions={sessions}
        onSaveUser={setUser}
        onClearHistory={clearAllSessions}
        onShowToast={showToast}
      />

      {/* Global Toast Stack */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}