const CACHE_BUCKET = "zentask-browser-cache-v1";
const ONE_YEAR_SEC = 60 * 60 * 24 * 365;

export const setBrowserCookie = (
  name: string,
  value: string,
  maxAgeSeconds = ONE_YEAR_SEC
): void => {
  if (typeof document === "undefined") return;
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(
    value
  )}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax`;
};

export const getBrowserCookie = (name: string): string | null => {
  if (typeof document === "undefined") return null;
  const target = `${encodeURIComponent(name)}=`;
  const parts = document.cookie.split(";");
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(target)) {
      return decodeURIComponent(trimmed.slice(target.length));
    }
  }
  return null;
};

export const clearBrowserCookie = (name: string): void => {
  if (typeof document === "undefined") return;
  document.cookie = `${encodeURIComponent(
    name
  )}=; path=/; max-age=0; SameSite=Lax`;
};

/**
 * Persists device-local data into BOTH localStorage (synchronous hydration)
 * and the browser Cache Storage API (`window.caches`) so anonymous user state
 * lives strictly inside this browser's cache and cannot sync across devices.
 */
export const writeBrowserCache = <T>(key: string, value: T): void => {
  if (typeof window === "undefined") return;
  const serialized = JSON.stringify(value);
  try {
    localStorage.setItem(key, serialized);
  } catch (err) {
    console.warn("Unable to write localStorage cache:", err);
  }

  if ("caches" in window) {
    void window.caches
      .open(CACHE_BUCKET)
      .then((cache) =>
        cache.put(
          `/__zentask_cache__/${encodeURIComponent(key)}`,
          new Response(serialized, {
            headers: { "Content-Type": "application/json" },
          })
        )
      )
      .catch(() => {
        // Ignore Cache Storage quota/security errors in restricted contexts
      });
  }
};

export const readBrowserCacheSync = <T>(key: string, fallback: T): T => {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

export const readBrowserCacheAsync = async <T>(
  key: string,
  fallback: T
): Promise<T> => {
  if (typeof window === "undefined") return fallback;

  const fromLocal = readBrowserCacheSync<T | null>(key, null);
  if (fromLocal !== null) {
    return fromLocal;
  }

  if ("caches" in window) {
    try {
      const cache = await window.caches.open(CACHE_BUCKET);
      const match = await cache.match(
        `/__zentask_cache__/${encodeURIComponent(key)}`
      );
      if (match) {
        const parsed = (await match.json()) as T;
        localStorage.setItem(key, JSON.stringify(parsed));
        return parsed;
      }
    } catch {
      // Fallback safely
    }
  }

  return fallback;
};
