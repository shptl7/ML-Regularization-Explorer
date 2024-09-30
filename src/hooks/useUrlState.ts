import { useCallback } from 'react';

// Encode state to URL
export function encodeState(state: Record<string, any>): string {
  try {
    const json = JSON.stringify(state);
    return btoa(json);
  } catch {
    return '';
  }
}

// Decode state from URL
export function decodeState<T>(encoded: string, defaultValue: T): T {
  try {
    const json = atob(encoded);
    return JSON.parse(json) as T;
  } catch {
    return defaultValue;
  }
}

// Hook for URL-based state persistence
export function useUrlState<T extends Record<string, any>>(
  key: string,
  defaultState: T
): [T, (newState: Partial<T>) => void, () => void] {
  
  const getStateFromUrl = useCallback((): T => {
    if (typeof window === 'undefined') return defaultState;
    const params = new URLSearchParams(window.location.search);
    const encoded = params.get(key);
    if (!encoded) return defaultState;
    return decodeState(encoded, defaultState);
  }, [key, defaultState]);

  const setState = useCallback((newState: Partial<T>) => {
    const currentState = getStateFromUrl();
    const updatedState = { ...currentState, ...newState };
    const encoded = encodeState(updatedState);
    
    const params = new URLSearchParams(window.location.search);
    params.set(key, encoded);
    
    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, '', newUrl);
  }, [key, getStateFromUrl]);

  const clearState = useCallback(() => {
    const params = new URLSearchParams(window.location.search);
    params.delete(key);
    const search = params.toString();
    const newUrl = search ? `${window.location.pathname}?${search}` : window.location.pathname;
    window.history.replaceState({}, '', newUrl);
  }, [key]);

  return [getStateFromUrl(), setState, clearState];
}

// Generate shareable URL
export function generateShareableUrl(page: string, state: Record<string, any>): string {
  const encoded = encodeState(state);
  const baseUrl = window.location.origin + window.location.pathname;
  return `${baseUrl}?page=${page}&state=${encoded}`;
}

// Copy to clipboard
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      document.body.removeChild(textarea);
      return true;
    } catch {
      document.body.removeChild(textarea);
      return false;
    }
  }
}
