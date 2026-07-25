export type UserRole = "listener" | "admin" | "professional";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

const STORAGE_KEY = "cw_user";
const TOKEN_KEY = "cw_token";

export function getUser(): User | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function setUser(user: User): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function clearAuth(): void {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(TOKEN_KEY);
}

export function isAuthenticated(): boolean {
  return getUser() !== null && getToken() !== null;
}

export function getRole(): UserRole | null {
  return getUser()?.role ?? null;
}

export function loginAs(role: UserRole): User {
  const user: User = {
    id: crypto.randomUUID(),
    name: `${role.charAt(0).toUpperCase() + role.slice(1)} User`,
    email: `${role}@campus.edu`,
    role,
  };
  setUser(user);
  setToken(`demo-token-${role}`);
  return user;
}
