# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- **Development**: `npm run dev` - Start the Vite development server with HMR
- **Build**: `npm run build` - TypeScript compilation followed by Vite build
- **Build Extension**: `npm run build:extension` - Build the extension and copy manifest.json to dist/
- **Lint**: `npm run lint` - Run ESLint on the codebase
- **Preview**: `npm run preview` - Preview the built application locally

## Chrome Extension Setup

This is a React + TypeScript + Vite Chrome extension project. To load in Chrome:

1. Run `npm run build:extension` to build the extension
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the `dist/` folder

## Architecture

This Chrome extension uses:

- **Frontend Framework**: React 19.1.1 with TypeScript
- **Build Tool**: Vite 7.1.2 configured for Chrome extension builds
- **Manifest**: Manifest V3 with popup action
- **Linting**: ESLint with TypeScript, React Hooks, and React Refresh plugins
- **Project Structure**: TypeScript project references using separate configs for app (`tsconfig.app.json`) and node (`tsconfig.node.json`) code

The extension popup is rendered from `index.html` which loads the React app from `src/main.tsx`. The manifest.json defines the extension metadata and permissions.

Key configuration files:
- `public/manifest.json`: Chrome extension manifest V3
- `vite.config.ts`: Vite configuration optimized for extension builds with TailwindCSS
- `eslint.config.js`: ESLint configuration using flat config format
- `tsconfig.json`: TypeScript project references configuration

## Chrome Extension Utilities

The project includes comprehensive utilities for Chrome extension development located in `src/utils/`:

### Tab Utilities (`src/utils/tabs.ts`)
- `getActiveTab()`: Get currently active tab
- `getCurrentWindowTabs()`: Get all tabs in current window
- `getAllTabs()`: Get all tabs across all windows
- `createTab(url, active?)`: Create a new tab
- `updateTab(tabId, props)`: Update existing tab
- `closeTab(tabId)`: Close a tab
- `reloadTab(tabId, bypassCache?)`: Reload a tab
- `executeScriptInTab(tabId, script)`: Execute script in tab

### Storage Utilities (`src/utils/storage.ts`)
- `getStorageItem(key, area?)`: Get single value from storage
- `getStorageItems(keys, area?)`: Get multiple values from storage
- `getAllStorageItems(area?)`: Get all values from storage
- `setStorageItem(key, value, area?)`: Set single value in storage
- `setStorageItems(items, area?)`: Set multiple values in storage
- `removeStorageItem(key, area?)`: Remove single value from storage
- `removeStorageItems(keys, area?)`: Remove multiple values from storage
- `clearStorage(area?)`: Clear all storage
- `getStorageUsage(area?)`: Get storage usage information
- `onStorageChanged(callback)`: Listen for storage changes

Storage areas: `'local'` (default), `'sync'`, `'session'`

### Messaging Utilities (`src/utils/messaging.ts`)
- `sendMessageToBackground(message)`: Send message to background script
- `sendMessageToTab(tabId, message)`: Send message to specific tab
- `sendMessageToAllTabs(message)`: Send message to all tabs
- `onMessage(callback)`: Listen for any messages
- `onMessageType(type, callback)`: Listen for specific message types
- `createMessageCreator(type)`: Create typed message creator function
- `getExtensionId()`: Get extension ID
- `getExtensionURL(path?)`: Get extension URL
- `isExtensionContextValid()`: Check if extension context is valid

### DOM Inspector Utilities (`src/utils/inspector.ts`)
- `startDOMInspection()`: Start interactive DOM inspection mode on active tab
- `stopDOMInspection()`: Stop DOM inspection mode
- `getSelectedElementInfo()`: Get detailed info about selected element
- `selectElementBySelector(selector)`: Select element by CSS selector

**ElementInfo Interface:**
- `tagName`: HTML tag name
- `id`, `className`: Element identifiers
- `textContent`: Text content (truncated)
- `attributes`: All HTML attributes
- `xpath`: XPath selector
- `cssSelector`: CSS selector
- `boundingRect`: Element position and size
- `styles`: Computed CSS styles
- `innerHTML`, `outerHTML`: Element HTML content

**Usage Example:**
```typescript
import { startDOMInspection, getSelectedElementInfo } from './utils';

// Start inspection mode
await startDOMInspection();

// Get selected element details
const elementInfo = await getSelectedElementInfo();
console.log(elementInfo);
```

The inspector provides visual feedback with highlighting and instructions. Users can click elements to select them or press ESC to exit.

All utilities include proper TypeScript types and error handling for when Chrome APIs are not available.