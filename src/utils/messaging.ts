/**
 * Chrome Extension Messaging Utilities
 * Provides typed wrappers around Chrome runtime messaging API
 */

export interface MessageResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface ExtensionMessage<T = unknown> {
  type: string;
  payload?: T;
  timestamp?: number;
}

/**
 * Send a message to the background script
 */
export async function sendMessageToBackground<T = unknown, R = unknown>(
  message: ExtensionMessage<T>
): Promise<MessageResponse<R>> {
  if (!chrome?.runtime) {
    console.warn('Chrome runtime API not available');
    return { success: false, error: 'Runtime API not available' };
  }

  try {
    const response = await chrome.runtime.sendMessage({
      ...message,
      timestamp: Date.now()
    });
    return response || { success: true };
  } catch (error) {
    console.error('Failed to send message to background:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}

/**
 * Send a message to a specific tab
 */
export async function sendMessageToTab<T = unknown, R = unknown>(
  tabId: number,
  message: ExtensionMessage<T>
): Promise<MessageResponse<R>> {
  if (!chrome?.tabs) {
    console.warn('Chrome tabs API not available');
    return { success: false, error: 'Tabs API not available' };
  }

  try {
    const response = await chrome.tabs.sendMessage(tabId, {
      ...message,
      timestamp: Date.now()
    });
    return response || { success: true };
  } catch (error) {
    console.error(`Failed to send message to tab ${tabId}:`, error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}

/**
 * Send a message to all tabs
 */
export async function sendMessageToAllTabs<T = unknown>(
  message: ExtensionMessage<T>
): Promise<MessageResponse[]> {
  if (!chrome?.tabs) {
    console.warn('Chrome tabs API not available');
    return [{ success: false, error: 'Tabs API not available' }];
  }

  try {
    const tabs = await chrome.tabs.query({});
    const promises = tabs
      .filter(tab => tab.id)
      .map(tab => sendMessageToTab(tab.id!, message));
    
    return await Promise.all(promises);
  } catch (error) {
    console.error('Failed to send message to all tabs:', error);
    return [{ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }];
  }
}

/**
 * Listen for messages from background script or content scripts
 */
export function onMessage<T = unknown, R = unknown>(
  callback: (
    message: ExtensionMessage<T>, 
    sender: chrome.runtime.MessageSender,
    sendResponse: (response: MessageResponse<R>) => void
  ) => void | Promise<void>
): () => void {
  if (!chrome?.runtime?.onMessage) {
    console.warn('Chrome runtime.onMessage API not available');
    return () => {};
  }

  const messageListener = (
    message: ExtensionMessage<T>,
    sender: chrome.runtime.MessageSender,
    sendResponse: (response: MessageResponse<R>) => void
  ) => {
    try {
      const result = callback(message, sender, sendResponse);
      
      // If callback returns a promise, handle it
      if (result instanceof Promise) {
        result.catch(error => {
          console.error('Message handler error:', error);
          sendResponse({
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        });
        return true; // Keep message channel open for async response
      }
    } catch (error) {
      console.error('Message handler error:', error);
      sendResponse({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  };

  chrome.runtime.onMessage.addListener(messageListener);
  
  return () => {
    chrome.runtime.onMessage.removeListener(messageListener);
  };
}

/**
 * Listen for messages of a specific type
 */
export function onMessageType<T = unknown, R = unknown>(
  messageType: string,
  callback: (
    payload: T,
    sender: chrome.runtime.MessageSender,
    sendResponse: (response: MessageResponse<R>) => void
  ) => void | Promise<void>
): () => void {
  return onMessage<T, R>((message, sender, sendResponse) => {
    if (message.type === messageType) {
      return callback(message.payload as T, sender, sendResponse);
    }
  });
}

/**
 * Create a typed message creator function
 */
export function createMessageCreator<T = unknown>(type: string) {
  return (payload?: T): ExtensionMessage<T> => ({
    type,
    payload,
    timestamp: Date.now()
  });
}

/**
 * Get extension ID
 */
export function getExtensionId(): string | undefined {
  return chrome?.runtime?.id;
}

/**
 * Get extension URL
 */
export function getExtensionURL(path = ''): string {
  if (!chrome?.runtime) {
    console.warn('Chrome runtime API not available');
    return '';
  }
  
  return chrome.runtime.getURL(path);
}

/**
 * Check if extension context is valid
 */
export function isExtensionContextValid(): boolean {
  return !!(chrome?.runtime?.id);
}