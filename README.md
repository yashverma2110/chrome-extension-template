# 🚀 Chrome Extension Toolkit

<div align="center">
  <img src="public/icons/icon128.png" alt="Chrome Extension Toolkit" width="128" height="128" />
  <h3>A Modern Chrome Extension Template</h3>
  <p>Built with React 19, TypeScript, Vite, and TailwindCSS</p>
  
  [![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
  [![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
  [![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
</div>

---

## ✨ Features

- 🎨 **Beautiful UI** - Modern design with glassmorphism effects and animations
- 🔧 **Chrome APIs** - Complete utilities for tabs, storage, messaging, and scripting
- 🔍 **DOM Inspector** - Visual element selection with detailed information extraction  
- ⚡ **Fast Development** - Hot reload with Vite and TypeScript support
- 🎯 **Type Safety** - Full TypeScript coverage with Chrome extension types
- 🌈 **Styled Components** - TailwindCSS with custom design system
- 📱 **Responsive** - Optimized for Chrome extension popup (350px)
- 🧪 **Developer Tools** - ESLint, Prettier, and development utilities

## 🖼️ Screenshots

<div align="center">
  <img src="screenshots/homepage.png" alt="Extension Homepage" width="300" />
  <img src="screenshots/inspector.png" alt="DOM Inspector" width="300" />
</div>

## 🚦 Quick Start

### Prerequisites

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **Google Chrome** browser

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/chrome-extension-toolkit.git
cd chrome-extension-toolkit
npm install
```

### 2. Development

```bash
# Start development server (for UI development)
npm run dev

# Build extension for Chrome
npm run build:extension

# Lint code
npm run lint
```

### 3. Load Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **"Developer mode"** in the top right
3. Click **"Load unpacked"** 
4. Select the `dist/` folder from your project
5. Click the extension icon in the toolbar to open!

## 📁 Project Structure

```
chrome-extension-toolkit/
├── public/
│   ├── icons/           # Extension icons (16, 48, 128px)
│   └── manifest.json    # Chrome extension manifest
├── src/
│   ├── components/      # React components
│   │   ├── Homepage.tsx
│   │   ├── Header.tsx
│   │   └── FeatureCard.tsx
│   ├── content/         # Content scripts
│   │   └── inspector-content.ts
│   ├── utils/           # Chrome extension utilities
│   │   ├── tabs.ts      # Tab management
│   │   ├── storage.ts   # Storage operations
│   │   ├── messaging.ts # Message passing
│   │   └── inspector.ts # DOM inspection
│   ├── App.tsx
│   └── main.tsx
├── tailwind.config.js   # TailwindCSS configuration
├── vite.config.ts       # Vite build configuration
└── package.json
```

## 🛠️ Chrome Extension Utilities

### Tab Management
```typescript
import { getActiveTab, createTab, closeTab } from './utils';

// Get currently active tab
const activeTab = await getActiveTab();

// Create new tab
const newTab = await createTab('https://example.com');

// Close tab
await closeTab(tabId);
```

### Storage Operations
```typescript
import { setStorageItem, getStorageItem } from './utils';

// Store data
await setStorageItem('key', 'value', 'local'); // or 'sync', 'session'

// Retrieve data
const value = await getStorageItem('key', 'local');
```

### DOM Inspector
```typescript
import { startDOMInspection, getSelectedElementInfo } from './utils';

// Start visual element selection
await startDOMInspection();

// Get detailed element information
const elementInfo = await getSelectedElementInfo();
console.log(elementInfo.xpath, elementInfo.cssSelector);
```

### Messaging
```typescript
import { sendMessageToBackground, onMessage } from './utils';

// Send message to background script
await sendMessageToBackground({ type: 'action', data: 'value' });

// Listen for messages
onMessage((message, sender, sendResponse) => {
  console.log('Received:', message);
  sendResponse({ success: true });
});
```

## 🎨 Customization

### Theme Configuration

The project uses a custom TailwindCSS theme with predefined colors:

```javascript
// tailwind.config.js
theme: {
  extend: {
    colors: {
      primary: { /* blue shades */ },
      secondary: { /* purple shades */ },
      accent: { /* orange shades */ },
      // ... more colors
    }
  }
}
```

### Adding New Features

1. Create components in `src/components/`
2. Add utilities in `src/utils/`
3. Update manifest permissions if needed
4. Add to the main homepage feature grid

## 📝 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run build:extension` | Build and prepare extension |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview built app |

## 📋 Chrome Extension Permissions

This template includes these permissions in `manifest.json`:

- `activeTab` - Access to currently active tab
- `scripting` - Execute scripts in web pages (for DOM inspector)

Add more permissions as needed for your specific use case.

## 🔧 Development Tips

### Hot Reload for Extension Development

1. Use `npm run dev` for UI components development
2. Use `npm run build:extension` + reload extension for Chrome API testing
3. Chrome extension APIs only work in actual extension context

### Debugging

- **Popup**: Right-click extension icon → "Inspect popup"
- **Content Script**: Open DevTools on any webpage
- **Background Script**: Go to `chrome://extensions/` → "Inspect views"

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🌟 Acknowledgments

- [Chrome Extensions Documentation](https://developer.chrome.com/docs/extensions/)
- [React](https://reactjs.org/) - The web framework used
- [Vite](https://vitejs.dev/) - Build tool and dev server
- [TailwindCSS](https://tailwindcss.com/) - Utility-first CSS framework
- [TypeScript](https://www.typescriptlang.org/) - Language and type system

---

<div align="center">
  <p>Made with ❤️ by developers, for developers</p>
  <p>⭐ Star this repo if it helped you build awesome Chrome extensions!</p>
</div>