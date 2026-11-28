import type { AuthUser, userData } from "@/Interface/Types";
import {
  clearBrowserCookie,
  getBrowserCookie,
  readBrowserCacheAsync,
  readBrowserCacheSync,
  setBrowserCookie,
  writeBrowserCache,
} from "@/lib/browserCache";
import { setSupabaseAccessToken } from "@/supabaseClient";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/$/, "");

const AUTH_STORAGE_KEY = "zentask_auth_session";
const TOKEN_COOKIE_NAME = "zentask_token";

export interface AuthSessionTokens {
  access_token: string;
  refresh_token: string;
  expires_at?: number;
  expires_in?: number;
}

export interface StoredAuthRecord {
  user: AuthUser;
  session: AuthSessionTokens;
  profile?: userData | null;
  hasProfile?: boolean;
  isAnonymous: boolean;
  canSync: boolean;
}

type AuthListener = (user: AuthUser | null) => void;
const listeners = new Set<AuthListener>();

const notifyListeners = (user: AuthUser | null) => {
  listeners.forEach((fn) => fn(user));
};

const readStoredRecord = (): StoredAuthRecord | null => {
  return readBrowserCacheSync<StoredAuthRecord | null>(AUTH_STORAGE_KEY, null);
};

const syncSupabaseHeader = (record: StoredAuthRecord | null) => {
  if (record && !record.isAnonymous && record.canSync) {
    setSupabaseAccessToken(record.session.access_token);
  } else {
    setSupabaseAccessToken(null);
  }
};

const writeStoredRecord = (record: StoredAuthRecord | null) => {
  if (!record) {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    clearBrowserCookie(TOKEN_COOKIE_NAME);
    setSupabaseAccessToken(null);
    notifyListeners(null);
    return;
  }

  writeBrowserCache(AUTH_STORAGE_KEY, record);
  setBrowserCookie(TOKEN_COOKIE_NAME, record.session.access_token);
  syncSupabaseHeader(record);
  notifyListeners(record.user);
};

/**
 * Fallback local anonymous token generator if the backend server is offline
 * (e.g. static preview), ensuring anonymous users ALWAYS get an assigned token
 * stored in browser cookies and cache.
 */
const buildOfflineAnonymousRecord = (
  existingRecord?: StoredAuthRecord | null
): StoredAuthRecord => {
  if (existingRecord?.isAnonymous && existingRecord.session?.access_token) {
    return existingRecord;
  }
  const id = crypto.randomUUID();
  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = nowSec + 60 * 60 * 24 * 365;
  const payload = btoa(
    JSON.stringify({
      sub: id,
      role: "anonymous",
      is_anonymous: true,
      can_sync: false,
      iat: nowSec,
      exp: expSec,
    })
  );
  const token = `anon_local.${payload}.${crypto.randomUUID().replace(/-/g, "")}`;
  return {
    user: {
      id,
      role: "anonymous",
      is_anonymous: true,
      created_at: new Date(nowSec * 1000).toISOString(),
      user_metadata: {
        full_name: "Guest",
        is_anonymous: true,
        can_sync: false,
      },
    },
    session: {
      access_token: token,
      refresh_token: "",
      expires_at: expSec,
    },
    profile: null,
    hasProfile: false,
    isAnonymous: true,
    canSync: false,
  };
};

export const subscribeAuthChange = (listener: AuthListener): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const getAccessToken = (): string | null => {
  return (
    readStoredRecord()?.session?.access_token ??
    getBrowserCookie(TOKEN_COOKIE_NAME)
  );
};

export const getStoredUser = (): AuthUser | null => {
  return readStoredRecord()?.user ?? null;
};

export const getStoredAuthRecord = (): StoredAuthRecord | null => {
  return readStoredRecord();
};

export const isAnonymousSession = (): boolean => {
  const rec = readStoredRecord();
  if (!rec) return true;
  return Boolean(rec.isAnonymous || rec.user?.is_anonymous);
};

/**
 * True ONLY for signed-in cloud accounts; false for anonymous browser-cached tokens.
 */
export const isCloudSyncEnabled = (): boolean => {
  const rec = readStoredRecord();
  return Boolean(
    rec && !rec.isAnonymous && rec.canSync && rec.session?.access_token
  );
};

const apiRequest = async <T>(
  path: string,
  options: RequestInit = {}
): Promise<T> => {
  const token = getAccessToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: "include",
    headers,
  });

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      (body as { message?: string | string[] })?.message ||
      `Request failed (${response.status})`;
    throw new Error(Array.isArray(message) ? message.join(", ") : message);
  }
  return body as T;
};

export const authApi = {
  async ensureAnonymousSession(
    existingRecord?: StoredAuthRecord | null
  ): Promise<AuthUser> {
    try {
      const existingAnonToken = existingRecord?.isAnonymous
        ? existingRecord.session.access_token
        : getBrowserCookie(TOKEN_COOKIE_NAME);

      const data = await apiRequest<{
        user: AuthUser;
        session: AuthSessionTokens;
        isAnonymous: boolean;
        canSync: boolean;
      }>("/auth/anonymous", {
        method: "POST",
        headers: existingAnonToken
          ? { Authorization: `Bearer ${existingAnonToken}` }
          : {},
      });

      const record: StoredAuthRecord = {
        user: { ...data.user, is_anonymous: true },
        session: data.session,
        profile: null,
        hasProfile: false,
        isAnonymous: true,
        canSync: false,
      };
      writeStoredRecord(record);
      return record.user;
    } catch {
      const fallback = buildOfflineAnonymousRecord(existingRecord);
      writeStoredRecord(fallback);
      return fallback.user;
    }
  },

  async initSession(): Promise<AuthUser> {
    const stored =
      readStoredRecord() ??
      (await readBrowserCacheAsync<StoredAuthRecord | null>(
        AUTH_STORAGE_KEY,
        null
      ));

    if (!stored?.session?.access_token || stored.isAnonymous) {
      return this.ensureAnonymousSession(stored);
    }

    syncSupabaseHeader(stored);

    const nowSec = Math.floor(Date.now() / 1000);
    const isExpired =
      stored.session.expires_at !== undefined &&
      stored.session.expires_at <= nowSec + 30;

    try {
      if (isExpired && stored.session.refresh_token) {
        return await this.refresh(stored.session.refresh_token);
      }

      const data = await apiRequest<{
        user: AuthUser;
        profile: userData | null;
        hasProfile: boolean;
        isAnonymous: boolean;
        canSync: boolean;
      }>("/auth/me", { method: "GET" });

      if (data.isAnonymous) {
        return this.ensureAnonymousSession(stored);
      }

      writeStoredRecord({
        user: { ...data.user, is_anonymous: false },
        session: stored.session,
        profile: data.profile,
        hasProfile: data.hasProfile,
        isAnonymous: false,
        canSync: true,
      });
      return data.user;
    } catch {
      if (stored.session.refresh_token) {
        try {
          return await this.refresh(stored.session.refresh_token);
        } catch {
          return this.ensureAnonymousSession(null);
        }
      }
      return this.ensureAnonymousSession(null);
    }
  },

  async refresh(refreshToken: string): Promise<AuthUser> {
    const data = await apiRequest<{
      user: AuthUser;
      session: AuthSessionTokens;
      profile: userData | null;
      hasProfile: boolean;
    }>("/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    });

    const user: AuthUser = { ...data.user, is_anonymous: false };
    writeStoredRecord({
      user,
      session: data.session,
      profile: data.profile,
      hasProfile: data.hasProfile,
      isAnonymous: false,
      canSync: true,
    });
    return user;
  },

  async signIn(email: string, password: string) {
    const data = await apiRequest<{
      user: AuthUser;
      session: AuthSessionTokens;
      profile: userData | null;
      hasProfile: boolean;
    }>("/auth/signin", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    const user: AuthUser = { ...data.user, is_anonymous: false };
    writeStoredRecord({
      user,
      session: data.session,
      profile: data.profile,
      hasProfile: data.hasProfile,
      isAnonymous: false,
      canSync: true,
    });
    return { ...data, user };
  },

  async signUp(payload: {
    email: string;
    password: string;
    displayName?: string;
    redirectTo?: string;
  }) {
    const data = await apiRequest<{
      user: AuthUser | null;
      session: AuthSessionTokens | null;
      requiresEmailConfirmation: boolean;
    }>("/auth/signup", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (data.user && data.session) {
      writeStoredRecord({
        user: { ...data.user, is_anonymous: false },
        session: data.session,
        profile: null,
        hasProfile: false,
        isAnonymous: false,
        canSync: true,
      });
    }
    return data;
  },

  startGoogleSignIn(redirectTo: string) {
    const target = `${API_BASE_URL}/auth/google?redirectTo=${encodeURIComponent(
      redirectTo
    )}`;
    window.location.href = target;
  },

  async verifyGoogleCallback(accessToken: string, refreshToken?: string) {
    const data = await apiRequest<{
      user: AuthUser;
      session: AuthSessionTokens;
      profile: userData | null;
      hasProfile: boolean;
    }>("/auth/google/session", {
      method: "POST",
      body: JSON.stringify({ accessToken, refreshToken }),
    });

    const user: AuthUser = { ...data.user, is_anonymous: false };
    writeStoredRecord({
      user,
      session: data.session,
      profile: data.profile,
      hasProfile: data.hasProfile,
      isAnonymous: false,
      canSync: true,
    });
    return { ...data, user };
  },

  async signOut() {
    try {
      if (getAccessToken()) {
        await apiRequest("/auth/signout", { method: "POST" });
      }
    } catch {
      // Proceed to clear cloud session and issue fresh device-bound anonymous token
    }
    writeStoredRecord(null);
    await this.ensureAnonymousSession(null);
  },

  async getMe() {
    return apiRequest<{
      user: AuthUser;
      profile: userData | null;
      hasProfile: boolean;
      isAnonymous: boolean;
      canSync: boolean;
    }>("/auth/me", { method: "GET" });
  },

  async upsertProfile(payload: {
    firstName: string;
    lastName: string;
    displayName: string;
    phone?: string;
    profilePicBase64?: string;
    profilePicName?: string;
    profilePicMimeType?: string;
  }) {
    const result = await apiRequest<{ profile: userData }>("/auth/profile", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const current = readStoredRecord();
    if (current) {
      writeStoredRecord({
        ...current,
        profile: result.profile,
        hasProfile: true,
      });
    }
    return result;
  },
};
