// Small wrapper around localStorage. Every call is safe: if storage is blocked
// or the saved value is broken, the fallback is returned instead of crashing.

const PREFIX = "mediqueue:";

export function loadValue<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function saveValue<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Storage full or blocked. The app keeps working with in-memory state.
  }
}