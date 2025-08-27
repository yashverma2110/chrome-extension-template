/**
 * Chrome Extension Tab Utilities
 * Provides typed wrappers around Chrome tabs API
 */

export interface TabInfo {
  id: number;
  url?: string;
  title?: string;
  active: boolean;
  windowId: number;
}

/**
 * Get the currently active tab
 */
export async function getActiveTab(): Promise<chrome.tabs.Tab | null> {
  if (!chrome?.tabs) {
    console.warn('Chrome tabs API not available');
    return null;
  }

  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  return tabs[0] || null;
}

/**
 * Get all tabs in the current window
 */
export async function getCurrentWindowTabs(): Promise<chrome.tabs.Tab[]> {
  if (!chrome?.tabs) {
    console.warn('Chrome tabs API not available');
    return [];
  }

  return await chrome.tabs.query({ currentWindow: true });
}

/**
 * Get all tabs across all windows
 */
export async function getAllTabs(): Promise<chrome.tabs.Tab[]> {
  if (!chrome?.tabs) {
    console.warn('Chrome tabs API not available');
    return [];
  }

  return await chrome.tabs.query({});
}

/**
 * Create a new tab
 */
export async function createTab(url: string, active = true): Promise<chrome.tabs.Tab | null> {
  if (!chrome?.tabs) {
    console.warn('Chrome tabs API not available');
    return null;
  }

  return await chrome.tabs.create({ url, active });
}

/**
 * Update an existing tab
 */
export async function updateTab(tabId: number, updateProps: chrome.tabs.UpdateProperties): Promise<chrome.tabs.Tab | null> {
  if (!chrome?.tabs) {
    console.warn('Chrome tabs API not available');
    return null;
  }

  const result = await chrome.tabs.update(tabId, updateProps);
  return result || null;
}

/**
 * Close a tab
 */
export async function closeTab(tabId: number): Promise<void> {
  if (!chrome?.tabs) {
    console.warn('Chrome tabs API not available');
    return;
  }

  await chrome.tabs.remove(tabId);
}

/**
 * Reload a tab
 */
export async function reloadTab(tabId: number, bypassCache = false): Promise<void> {
  if (!chrome?.tabs) {
    console.warn('Chrome tabs API not available');
    return;
  }

  await chrome.tabs.reload(tabId, { bypassCache });
}

/**
 * Execute a script in a tab
 */
export async function executeScriptInTab(tabId: number, script: string): Promise<unknown[]> {
  if (!chrome?.scripting) {
    console.warn('Chrome scripting API not available');
    return [];
  }

  const results = await chrome.scripting.executeScript({
    target: { tabId },
    func: new Function(script) as () => unknown,
  });

  return results.map(result => result.result);
}