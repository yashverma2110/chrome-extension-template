/**
 * Chrome Extension DOM Inspector Utilities
 * Provides tools for inspecting and selecting DOM elements
 */

export interface ElementInfo {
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

export interface InspectorState {
  isActive: boolean;
  highlightedElement: HTMLElement | null;
  selectedElement: HTMLElement | null;
}

/**
 * Start DOM inspection mode on the current active tab
 */
export async function startDOMInspection(): Promise<boolean> {
  if (!chrome?.tabs || !chrome?.scripting) {
    console.warn('Chrome APIs not available - running in development mode');
    return false;
  }

  try {
    const activeTab = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!activeTab[0]?.id) {
      console.warn('No active tab found');
      return false;
    }

    await chrome.scripting.executeScript({
      target: { tabId: activeTab[0].id },
      func: initializeInspector
    });
    return true;
  } catch (error) {
    console.error('Failed to start DOM inspection:', error);
    return false;
  }
}

/**
 * Stop DOM inspection mode on the current active tab
 */
export async function stopDOMInspection(): Promise<boolean> {
  if (!chrome?.tabs || !chrome?.scripting) {
    console.warn('Chrome APIs not available - running in development mode');
    return false;
  }

  try {
    const activeTab = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!activeTab[0]?.id) {
      console.warn('No active tab found');
      return false;
    }

    await chrome.scripting.executeScript({
      target: { tabId: activeTab[0].id },
      func: cleanupInspector
    });
    return true;
  } catch (error) {
    console.error('Failed to stop DOM inspection:', error);
    return false;
  }
}

/**
 * Get detailed information about the currently selected element
 */
export async function getSelectedElementInfo(): Promise<ElementInfo | null> {
  if (!chrome?.tabs || !chrome?.scripting) {
    console.warn('Chrome APIs not available - running in development mode');
    return null;
  }

  try {
    const activeTab = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!activeTab[0]?.id) {
      console.warn('No active tab found');
      return null;
    }

    const results = await chrome.scripting.executeScript({
      target: { tabId: activeTab[0].id },
      func: getElementInfo
    });

    return results[0]?.result || null;
  } catch (error) {
    console.error('Failed to get element info:', error);
    return null;
  }
}

/**
 * Select an element by CSS selector
 */
export async function selectElementBySelector(selector: string): Promise<ElementInfo | null> {
  if (!chrome?.tabs || !chrome?.scripting) {
    console.warn('Chrome APIs not available - running in development mode');
    return null;
  }

  try {
    const activeTab = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!activeTab[0]?.id) {
      console.warn('No active tab found');
      return null;
    }

    const results = await chrome.scripting.executeScript({
      target: { tabId: activeTab[0].id },
      func: selectElement,
      args: [selector]
    });

    return results[0]?.result || null;
  } catch (error) {
    console.error('Failed to select element:', error);
    return null;
  }
}

/**
 * Get XPath for an element
 */
function getXPath(element: HTMLElement): string {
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
      const parentXPath = element.parentElement ? getXPath(element.parentElement) : '';
      return `${parentXPath}/${element.tagName.toLowerCase()}[${ix + 1}]`;
    }
    if (sibling.nodeType === 1 && (sibling as Element).tagName === element.tagName) {
      ix++;
    }
  }
  
  return '';
}

/**
 * Get unique CSS selector for an element
 */
function getCSSSelector(element: HTMLElement): string {
  if (element.id) {
    return `#${element.id}`;
  }
  
  let path = '';
  let current = element;
  
  while (current && current.nodeType === Node.ELEMENT_NODE) {
    let selector = current.tagName.toLowerCase();
    
    if (current.className) {
      selector += '.' + current.className.split(' ').join('.');
    }
    
    const siblings = current.parentElement?.children || [];
    if (siblings.length > 1) {
      const index = Array.from(siblings).indexOf(current) + 1;
      selector += `:nth-child(${index})`;
    }
    
    path = selector + (path ? ' > ' + path : '');
    current = current.parentElement as HTMLElement;
  }
  
  return path;
}

/**
 * Content script functions that run in the page context
 */

// Initialize inspector - injected into page
function initializeInspector(): void {
  // Prevent multiple initializations
  if ((window as any).__chromeExtensionInspector) {
    return;
  }

  const inspector = {
    isActive: true,
    highlightedElement: null as HTMLElement | null,
    selectedElement: null as HTMLElement | null,
    overlay: null as HTMLElement | null
  };

  // Create highlight overlay
  const overlay = document.createElement('div');
  overlay.style.cssText = `
    position: absolute;
    pointer-events: none;
    z-index: 999999;
    border: 2px solid #007acc;
    background: rgba(0, 122, 204, 0.1);
    box-shadow: 0 0 10px rgba(0, 122, 204, 0.5);
  `;
  document.body.appendChild(overlay);
  inspector.overlay = overlay;

  function highlightElement(element: HTMLElement): void {
    if (!inspector.overlay || !element) return;
    
    const rect = element.getBoundingClientRect();
    const scrollX = window.pageXOffset;
    const scrollY = window.pageYOffset;
    
    inspector.overlay.style.left = `${rect.left + scrollX}px`;
    inspector.overlay.style.top = `${rect.top + scrollY}px`;
    inspector.overlay.style.width = `${rect.width}px`;
    inspector.overlay.style.height = `${rect.height}px`;
    inspector.overlay.style.display = 'block';
    
    inspector.highlightedElement = element;
  }

  function hideHighlight(): void {
    if (inspector.overlay) {
      inspector.overlay.style.display = 'none';
    }
    inspector.highlightedElement = null;
  }

  function selectElement(element: HTMLElement): void {
    inspector.selectedElement = element;
    hideHighlight();
    
    // Visual feedback for selection
    element.style.outline = '3px solid #ff6b35';
    setTimeout(() => {
      element.style.outline = '';
    }, 2000);
  }

  function handleMouseMove(event: MouseEvent): void {
    if (!inspector.isActive) return;
    
    const target = event.target as HTMLElement;
    if (target && target !== inspector.overlay) {
      highlightElement(target);
    }
  }

  function handleClick(event: MouseEvent): void {
    if (!inspector.isActive) return;
    
    event.preventDefault();
    event.stopPropagation();
    
    const target = event.target as HTMLElement;
    if (target && target !== inspector.overlay) {
      selectElement(target);
    }
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      inspector.isActive = false;
      hideHighlight();
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('click', handleClick, true);
      document.removeEventListener('keydown', handleKeyDown);
    }
  }

  // Add event listeners
  document.addEventListener('mousemove', handleMouseMove);
  document.addEventListener('click', handleClick, true);
  document.addEventListener('keydown', handleKeyDown);

  (window as any).__chromeExtensionInspector = inspector;
}

// Cleanup inspector - injected into page
function cleanupInspector(): void {
  const inspector = (window as any).__chromeExtensionInspector;
  if (!inspector) return;

  inspector.isActive = false;
  
  if (inspector.overlay) {
    inspector.overlay.remove();
  }
  
  document.removeEventListener('mousemove', inspector.handleMouseMove);
  document.removeEventListener('click', inspector.handleClick, true);
  document.removeEventListener('keydown', inspector.handleKeyDown);
  
  delete (window as any).__chromeExtensionInspector;
}

// Get element info - injected into page
function getElementInfo(): ElementInfo | null {
  const inspector = (window as any).__chromeExtensionInspector;
  if (!inspector?.selectedElement) return null;

  const element = inspector.selectedElement;
  const rect = element.getBoundingClientRect();
  const computedStyle = window.getComputedStyle(element);
  
  // Get all attributes
  const attributes: Record<string, string> = {};
  for (const attr of element.attributes) {
    attributes[attr.name] = attr.value;
  }
  
  // Get important styles
  const styles: Record<string, string> = {};
  const styleProps = ['color', 'background-color', 'font-size', 'font-family', 'display', 'position', 'width', 'height'];
  for (const prop of styleProps) {
    styles[prop] = computedStyle.getPropertyValue(prop);
  }

  return {
    tagName: element.tagName,
    id: element.id || undefined,
    className: element.className || undefined,
    textContent: element.textContent?.slice(0, 200) || undefined,
    attributes,
    xpath: getXPath(element),
    cssSelector: getCSSSelector(element),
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

// Select element by selector - injected into page
function selectElement(selector: string): ElementInfo | null {
  try {
    const element = document.querySelector(selector) as HTMLElement;
    if (!element) return null;

    const inspector = (window as any).__chromeExtensionInspector;
    if (inspector) {
      inspector.selectedElement = element;
    }

    return getElementInfo();
  } catch (error) {
    console.error('Invalid selector:', selector);
    return null;
  }
}