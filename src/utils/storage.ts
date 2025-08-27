/**
 * Chrome Extension Storage Utilities
 * Provides typed wrappers around Chrome storage API
 */

export type StorageArea = 'sync' | 'local' | 'session';

/**
 * Get a value from Chrome storage
 */
export async function getStorageItem<T = unknown>(
  key: string, 
  area: StorageArea = 'local'
): Promise<T | null> {
  if (!chrome?.storage?.[area]) {
    console.warn(`Chrome storage.${area} API not available`);
    return null;
  }

  const result = await chrome.storage[area].get([key]);
  return result[key] ?? null;
}

/**
 * Get multiple values from Chrome storage
 */
export async function getStorageItems<T = Record<string, unknown>>(
  keys: string[], 
  area: StorageArea = 'local'
): Promise<T> {
  if (!chrome?.storage?.[area]) {
    console.warn(`Chrome storage.${area} API not available`);
    return {} as T;
  }

  const result = await chrome.storage[area].get(keys);
  return result as T;
}

/**
 * Get all items from Chrome storage
 */
export async function getAllStorageItems<T = Record<string, unknown>>(
  area: StorageArea = 'local'
): Promise<T> {
  if (!chrome?.storage?.[area]) {
    console.warn(`Chrome storage.${area} API not available`);
    return {} as T;
  }

  return await chrome.storage[area].get() as T;
}

/**
 * Set a value in Chrome storage
 */
export async function setStorageItem(
  key: string, 
  value: string | number, 
  area: StorageArea = 'local'
): Promise<void> {
  if (!chrome?.storage?.[area]) {
    console.warn(`Chrome storage.${area} API not available`);
    return;
  }

  await chrome.storage[area].set({ [key]: value });
}

/**
 * Set multiple values in Chrome storage
 */
export async function setStorageItems(
  items: Record<string, unknown>, 
  area: StorageArea = 'local'
): Promise<void> {
  if (!chrome?.storage?.[area]) {
    console.warn(`Chrome storage.${area} API not available`);
    return;
  }

  await chrome.storage[area].set(items);
}

/**
 * Remove a value from Chrome storage
 */
export async function removeStorageItem(
  key: string, 
  area: StorageArea = 'local'
): Promise<void> {
  if (!chrome?.storage?.[area]) {
    console.warn(`Chrome storage.${area} API not available`);
    return;
  }

  await chrome.storage[area].remove([key]);
}

/**
 * Remove multiple values from Chrome storage
 */
export async function removeStorageItems(
  keys: string[], 
  area: StorageArea = 'local'
): Promise<void> {
  if (!chrome?.storage?.[area]) {
    console.warn(`Chrome storage.${area} API not available`);
    return;
  }

  await chrome.storage[area].remove(keys);
}

/**
 * Clear all items from Chrome storage
 */
export async function clearStorage(area: StorageArea = 'local'): Promise<void> {
  if (!chrome?.storage?.[area]) {
    console.warn(`Chrome storage.${area} API not available`);
    return;
  }

  await chrome.storage[area].clear();
}

/**
 * Get storage usage information
 */
export async function getStorageUsage(area: StorageArea = 'local'): Promise<{
  bytesInUse: number;
  maxBytes?: number;
}> {
  if (!chrome?.storage?.[area]) {
    console.warn(`Chrome storage.${area} API not available`);
    return { bytesInUse: 0 };
  }

  const bytesInUse = await chrome.storage[area].getBytesInUse();
  
  // Storage limits (approximate)
  const maxBytes = area === 'sync' ? 102400 : // 100KB for sync
                   area === 'local' ? 10485760 : // 10MB for local
                   10485760; // 10MB for session (same as local)
  
  return { bytesInUse, maxBytes };
}

/**
 * Listen to storage changes
 */
export function onStorageChanged(
  callback: (changes: Record<string, chrome.storage.StorageChange>, areaName: string) => void
): () => void {
  if (!chrome?.storage?.onChanged) {
    console.warn('Chrome storage.onChanged API not available');
    return () => {};
  }

  chrome.storage.onChanged.addListener(callback);
  
  return () => {
    chrome.storage.onChanged.removeListener(callback);
  };
}