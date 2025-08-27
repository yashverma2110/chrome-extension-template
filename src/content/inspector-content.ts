/**
 * Content Script for DOM Inspector
 * Handles element selection and highlighting in web pages
 */

import { onMessage, sendMessageToBackground } from '../utils/messaging';

interface InspectorMessage {
  action: 'start' | 'stop' | 'getSelected' | 'selectBySelector';
  selector?: string;
}

interface ElementInfo {
  tagName: string;
  id?: string;
  className?: string;
  textContent?: string;
  attributes: Record<string, string>;
  xpath: string;
  cssSelector: string;
  boundingRect: DOMRect;
  styles: Record<string, string>;
  innerHTML: string;
  outerHTML: string;
}

class DOMInspector {
  private isActive = false;
  // private highlightedElement: HTMLElement | null = null;
  private selectedElement: HTMLElement | null = null;
  private overlay: HTMLElement | null = null;
  private mouseHandler: ((e: MouseEvent) => void) | null = null;
  private clickHandler: ((e: MouseEvent) => void) | null = null;
  private keyHandler: ((e: KeyboardEvent) => void) | null = null;

  constructor() {
    this.initializeMessageListener();
  }

  private initializeMessageListener(): void {
    onMessage<InspectorMessage>((message, _sender, sendResponse) => {
      switch (message.payload?.action) {
        case 'start':
          this.start();
          sendResponse({ success: true });
          break;
        case 'stop':
          this.stop();
          sendResponse({ success: true });
          break;
        case 'getSelected': {
          const elementInfo = this.getSelectedElementInfo();
          sendResponse({ success: true, data: elementInfo });
          break;
        }
        case 'selectBySelector':
          if (message.payload.selector) {
            const element = this.selectBySelector(message.payload.selector);
            sendResponse({ success: true, data: element });
          } else {
            sendResponse({ success: false, error: 'No selector provided' });
          }
          break;
        default:
          sendResponse({ success: false, error: 'Unknown action' });
      }
    });
  }

  public start(): void {
    if (this.isActive) return;

    this.isActive = true;
    this.createOverlay();
    this.attachEventListeners();
    
    // Show instruction message
    this.showInstructions();
  }

  public stop(): void {
    if (!this.isActive) return;

    this.isActive = false;
    this.removeOverlay();
    this.detachEventListeners();
    this.hideInstructions();
    
    // Remove selection highlight
    if (this.selectedElement) {
      this.selectedElement.style.outline = '';
    }
  }

  private createOverlay(): void {
    if (this.overlay) return;

    this.overlay = document.createElement('div');
    this.overlay.style.cssText = `
      position: absolute;
      pointer-events: none;
      z-index: 999999;
      border: 2px solid #007acc;
      background: rgba(0, 122, 204, 0.1);
      box-shadow: 0 0 10px rgba(0, 122, 204, 0.5);
      display: none;
      transition: all 0.1s ease;
    `;
    document.body.appendChild(this.overlay);
  }

  private removeOverlay(): void {
    if (this.overlay) {
      this.overlay.remove();
      this.overlay = null;
    }
  }

  private attachEventListeners(): void {
    this.mouseHandler = (e: MouseEvent) => this.handleMouseMove(e);
    this.clickHandler = (e: MouseEvent) => this.handleClick(e);
    this.keyHandler = (e: KeyboardEvent) => this.handleKeyDown(e);

    document.addEventListener('mousemove', this.mouseHandler);
    document.addEventListener('click', this.clickHandler, true);
    document.addEventListener('keydown', this.keyHandler);
  }

  private detachEventListeners(): void {
    if (this.mouseHandler) {
      document.removeEventListener('mousemove', this.mouseHandler);
      this.mouseHandler = null;
    }
    if (this.clickHandler) {
      document.removeEventListener('click', this.clickHandler, true);
      this.clickHandler = null;
    }
    if (this.keyHandler) {
      document.removeEventListener('keydown', this.keyHandler);
      this.keyHandler = null;
    }
  }

  private handleMouseMove(event: MouseEvent): void {
    if (!this.isActive || !this.overlay) return;

    const target = event.target as HTMLElement;
    if (target && target !== this.overlay && this.isValidElement(target)) {
      this.highlightElement(target);
    }
  }

  private handleClick(event: MouseEvent): void {
    if (!this.isActive) return;

    event.preventDefault();
    event.stopPropagation();

    const target = event.target as HTMLElement;
    if (target && target !== this.overlay && this.isValidElement(target)) {
      this.selectElement(target);
    }
  }

  private handleKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.stop();
    }
  }

  private isValidElement(element: HTMLElement): boolean {
    // Avoid selecting the inspector overlay or extension elements
    return element.tagName !== 'SCRIPT' && 
           element.tagName !== 'STYLE' && 
           !element.classList.contains('chrome-extension-inspector');
  }

  private highlightElement(element: HTMLElement): void {
    if (!this.overlay) return;

    // this.highlightedElement = element; // Property removed from class
    
    const rect = element.getBoundingClientRect();
    const scrollX = window.pageXOffset;
    const scrollY = window.pageYOffset;

    this.overlay.style.left = `${rect.left + scrollX}px`;
    this.overlay.style.top = `${rect.top + scrollY}px`;
    this.overlay.style.width = `${rect.width}px`;
    this.overlay.style.height = `${rect.height}px`;
    this.overlay.style.display = 'block';
  }

  private selectElement(element: HTMLElement): void {
    // Remove previous selection highlight
    if (this.selectedElement) {
      this.selectedElement.style.outline = '';
    }

    this.selectedElement = element;
    
    // Hide highlight overlay
    if (this.overlay) {
      this.overlay.style.display = 'none';
    }

    // Show selection highlight
    element.style.outline = '3px solid #ff6b35';
    element.style.outlineOffset = '2px';
    
    // Send selection event to background
    sendMessageToBackground({
      type: 'elementSelected',
      payload: this.getSelectedElementInfo()
    });

    // Auto-remove outline after 3 seconds
    setTimeout(() => {
      if (element === this.selectedElement) {
        element.style.outline = '';
        element.style.outlineOffset = '';
      }
    }, 3000);
  }

  public selectBySelector(selector: string): ElementInfo | null {
    try {
      const element = document.querySelector(selector) as HTMLElement;
      if (!element) return null;

      this.selectElement(element);
      return this.getSelectedElementInfo();
    } catch (error) {
      console.error('Invalid selector:', selector, error);
      return null;
    }
  }

  public getSelectedElementInfo(): ElementInfo | null {
    if (!this.selectedElement) return null;

    const element = this.selectedElement;
    const rect = element.getBoundingClientRect();
    const computedStyle = window.getComputedStyle(element);

    // Get all attributes
    const attributes: Record<string, string> = {};
    for (const attr of element.attributes) {
      attributes[attr.name] = attr.value;
    }

    // Get important styles
    const styles: Record<string, string> = {};
    const styleProps = [
      'color', 'background-color', 'font-size', 'font-family', 
      'display', 'position', 'width', 'height', 'margin', 'padding',
      'border', 'z-index', 'opacity', 'visibility'
    ];
    for (const prop of styleProps) {
      styles[prop] = computedStyle.getPropertyValue(prop);
    }

    return {
      tagName: element.tagName,
      id: element.id || undefined,
      className: element.className || undefined,
      textContent: element.textContent?.slice(0, 200) || undefined,
      attributes,
      xpath: this.getXPath(element),
      cssSelector: this.getCSSSelector(element),
      boundingRect: {
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
        left: rect.left,
        toJSON: rect.toJSON
      } as DOMRect,
      styles,
      innerHTML: element.innerHTML.slice(0, 500),
      outerHTML: element.outerHTML.slice(0, 500)
    };
  }

  private getXPath(element: HTMLElement): string {
    if (element.id) {
      return `//*[@id="${element.id}"]`;
    }

    if (element === document.body) {
      return '/html/body';
    }

    let ix = 0;
    const siblings = element.parentNode?.childNodes || [];

    for (let i = 0; i < siblings.length; i++) {
      const sibling = siblings[i];
      if (sibling === element) {
        const parentXPath = element.parentElement ? this.getXPath(element.parentElement) : '';
        return `${parentXPath}/${element.tagName.toLowerCase()}[${ix + 1}]`;
      }
      if (sibling.nodeType === 1 && (sibling as Element).tagName === element.tagName) {
        ix++;
      }
    }

    return '';
  }

  private getCSSSelector(element: HTMLElement): string {
    if (element.id) {
      return `#${element.id}`;
    }

    let path = '';
    let current = element;

    while (current && current.nodeType === Node.ELEMENT_NODE && current !== document.body) {
      let selector = current.tagName.toLowerCase();

      if (current.className) {
        const classes = current.className.split(' ').filter(c => c.trim()).slice(0, 2);
        if (classes.length) {
          selector += '.' + classes.join('.');
        }
      }

      const siblings = current.parentElement?.children || [];
      if (siblings.length > 1) {
        const sameTag = Array.from(siblings).filter(s => s.tagName === current.tagName);
        if (sameTag.length > 1) {
          const index = Array.from(sameTag).indexOf(current) + 1;
          selector += `:nth-of-type(${index})`;
        }
      }

      path = selector + (path ? ' > ' + path : '');
      current = current.parentElement as HTMLElement;
    }

    return path;
  }

  private showInstructions(): void {
    const instructions = document.createElement('div');
    instructions.id = 'chrome-extension-inspector-instructions';
    instructions.className = 'chrome-extension-inspector';
    instructions.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: rgba(0, 0, 0, 0.9);
      color: white;
      padding: 15px;
      border-radius: 8px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 14px;
      z-index: 1000000;
      max-width: 300px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      animation: fadeIn 0.3s ease;
    `;
    instructions.innerHTML = `
      <div style="font-weight: bold; margin-bottom: 8px;">🔍 DOM Inspector Active</div>
      <div>• Move mouse to highlight elements</div>
      <div>• Click to select an element</div>
      <div>• Press ESC to exit</div>
    `;

    document.body.appendChild(instructions);

    // Auto-hide after 5 seconds
    setTimeout(() => {
      const el = document.getElementById('chrome-extension-inspector-instructions');
      if (el) {
        el.style.opacity = '0.3';
      }
    }, 5000);
  }

  private hideInstructions(): void {
    const instructions = document.getElementById('chrome-extension-inspector-instructions');
    if (instructions) {
      instructions.remove();
    }
  }
}

// Add fade-in animation
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(-10px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;
document.head.appendChild(style);

// Initialize inspector
new DOMInspector();