# AI Chat Interface

A modern, minimalist, dark-themed AI chat interface built with React 19, Tailwind CSS v4, and Vite.

## Features

- **Dark Theme**: Slate-based color scheme (#0b0f19 sidebar, #0f172a main background)
- **Collapsible Sidebar**: Chat history with New Chat button and user profile
- **Message Bubbles**: User (right-aligned, indigo) and Assistant (left-aligned, dark) with markdown support
- **Code Blocks**: Syntax-highlighted code blocks with copy buttons
- **Typing Indicator**: Pulsing dots animation during generation
- **Auto-resizing Input**: Toolbar with attach, microphone, and model selector
- **Responsive**: Mobile-friendly with slide-over sidebar
- **Keyboard Shortcuts**: Ctrl+N (new chat), Ctrl+B (toggle sidebar), Escape (close mobile sidebar)

## Component Structure

```
src/components/chat/
├── AppShell.tsx          # Root layout (Sidebar + ChatWindow)
├── Sidebar.tsx           # Collapsible chat history panel
├── ChatWindow.tsx        # Main chat area (Header + MessageList + InputBox)
├── Header.tsx            # Model selector and actions
├── MessageList.tsx       # Auto-scrolling message container
├── MessageBubble.tsx     # Individual message rendering (user/assistant)
├── InputBox.tsx          # Auto-resizing textarea with toolbar
├── index.ts              # Barrel exports
```

## State Management

```
src/hooks/
└── useChat.ts            # Chat state reducer with localStorage persistence
```

## Types

```
src/types/
└── chat.ts               # TypeScript interfaces for messages, sessions, models
```

## Utilities

```
src/utils/
└── markdown.ts           # Markdown parsing, formatting, clipboard helpers
```

## Available Models

- Apodex 1.1 Mini (default)
- Nemotron 3 Ultra
- Laguna S 2.1
- Nemotron 3.5 Lightning
- Fish Audio S2.1 Pro
- Mercury Decide
- Span 01 Lite

## Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint
npm run lint
```

## Usage

```jsx
import { AppShell } from './components/chat';

function App() {
  return (
    <div className="h-screen w-full">
      <AppShell />
    </div>
  );
}
```

## Customization

### Colors

Edit `src/index.css` `@theme` block to customize the color palette:

```css
@theme {
  --color-chat-bg: #0f172a;
  --color-sidebar-bg: #0b0f19;
  --color-message-user: #3b82f6;
  --color-message-assistant: #1e293b;
  --color-border-subtle: #334155;
  --color-text-primary: #f1f5f9;
  --color-text-secondary: #94a3b8;
  --color-text-muted: #64748b;
  --color-accent-indigo: #6366f1;
  --color-hover-bg: #1e293b;
}
```

### Models

Edit `src/hooks/useChat.ts` `AVAILABLE_MODELS` array to add/remove models.

### Keyboard Shortcuts

Modify `AppShell.tsx` `handleKeyDown` function to customize shortcuts.

## Accessibility

- Semantic HTML with proper ARIA roles
- Keyboard navigation support
- Focus management
- Screen reader announcements
- High contrast colors
- Reduced motion support (via `prefers-reduced-motion`)

## License

MIT