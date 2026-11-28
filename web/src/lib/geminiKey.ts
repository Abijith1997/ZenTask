const GEMINI_STORAGE_KEY = "zentask_gemini_api_key";

export const getGeminiApiKey = (): string => {
  const envKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();
  if (envKey) return envKey;
  if (typeof window !== "undefined") {
    return localStorage.getItem(GEMINI_STORAGE_KEY)?.trim() || "";
  }
  return "";
};

export const setGeminiApiKey = (key: string): void => {
  if (typeof window !== "undefined") {
    const trimmed = key.trim();
    if (trimmed) {
      localStorage.setItem(GEMINI_STORAGE_KEY, trimmed);
    } else {
      localStorage.removeItem(GEMINI_STORAGE_KEY);
    }
  }
};
