/**
 * Session-scoped token storage.
 * Prefer sessionStorage over localStorage so JWTs are not persisted across
 * browser sessions and are harder to exfiltrate via long-lived XSS.
 * Locale preference remains in localStorage (not a credential).
 */

const ACCESS_KEY = "bf_access";
const REFRESH_KEY = "bf_refresh";
const ROLE_KEY = "bf_role";
const LOCALE_KEY = "bf_locale";

function canUseSessionStorage(): boolean {
  return typeof window !== "undefined" && typeof sessionStorage !== "undefined";
}

function canUseLocalStorage(): boolean {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

function migrateAwayFromLocalStorage(): void {
  if (!canUseLocalStorage() || !canUseSessionStorage()) return;
  for (const key of [ACCESS_KEY, REFRESH_KEY, ROLE_KEY]) {
    const value = localStorage.getItem(key);
    if (value) {
      sessionStorage.setItem(key, value);
      localStorage.removeItem(key);
    }
  }
}

export function setAuthSession(input: {
  access: string;
  refresh: string;
  role: string;
  locale?: string;
}): void {
  if (!canUseSessionStorage()) return;
  migrateAwayFromLocalStorage();
  sessionStorage.setItem(ACCESS_KEY, input.access);
  sessionStorage.setItem(REFRESH_KEY, input.refresh);
  sessionStorage.setItem(ROLE_KEY, input.role);
  if (input.locale && canUseLocalStorage()) {
    localStorage.setItem(LOCALE_KEY, input.locale);
  }
}

export function getAccessToken(): string | null {
  if (!canUseSessionStorage()) return null;
  migrateAwayFromLocalStorage();
  return sessionStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken(): string | null {
  if (!canUseSessionStorage()) return null;
  migrateAwayFromLocalStorage();
  return sessionStorage.getItem(REFRESH_KEY);
}

export function getAuthRole(): string | null {
  if (!canUseSessionStorage()) return null;
  migrateAwayFromLocalStorage();
  return sessionStorage.getItem(ROLE_KEY);
}

export function clearAuthSession(): void {
  if (canUseSessionStorage()) {
    sessionStorage.removeItem(ACCESS_KEY);
    sessionStorage.removeItem(REFRESH_KEY);
    sessionStorage.removeItem(ROLE_KEY);
  }
  if (canUseLocalStorage()) {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(ROLE_KEY);
  }
}

export function setPreferredLocale(locale: string): void {
  if (canUseLocalStorage()) localStorage.setItem(LOCALE_KEY, locale);
}

export function getPreferredLocale(): string | null {
  if (!canUseLocalStorage()) return null;
  return localStorage.getItem(LOCALE_KEY);
}
