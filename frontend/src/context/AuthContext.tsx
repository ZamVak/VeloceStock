import React, { createContext, useContext, useEffect, useState } from 'react';
import { StoredUser, User, UserRole } from '../types/inventory';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<{ ok: boolean; error?: string }>;
  register: (
    name: string,
    email: string,
    password: string,
    role?: UserRole
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (name: string, email: string) => { ok: boolean; error?: string };
  changePassword: (currentPassword: string, newPassword: string) => { ok: boolean; error?: string };
}

const USERS_KEY = 'velocestock_users_v1';
const SESSION_KEY = 'velocestock_session_v1';

const SEED_USERS: StoredUser[] = [
  {
    id: 'usr-1',
    name: 'Aria Chen',
    email: 'admin@velocestock.io',
    password: 'Admin@123',
    role: 'Super Admin',
    avatarInitials: 'AC',
    createdAt: '2026-01-10T09:00:00Z',
  },
  {
    id: 'usr-2',
    name: 'Liam Patel',
    email: 'manager@velocestock.io',
    password: 'Manager@123',
    role: 'Inventory Manager',
    avatarInitials: 'LP',
    createdAt: '2026-03-14T11:30:00Z',
  },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'AD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function loadStoredUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) {
      localStorage.setItem(USERS_KEY, JSON.stringify(SEED_USERS));
      return SEED_USERS;
    }
    const parsed = JSON.parse(raw) as StoredUser[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_USERS;
  } catch {
    return SEED_USERS;
  }
}

function stripPassword(u: StoredUser): User {
  const { password: _, ...safeUser } = u;
  return safeUser;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const localSession = localStorage.getItem(SESSION_KEY);
      const tempSession = sessionStorage.getItem(SESSION_KEY);
      const raw = localSession || tempSession;
      if (!raw) return null;
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    loadStoredUsers();
  }, []);

  const persistSession = (safeUser: User, rememberMe: boolean) => {
    const payload = JSON.stringify(safeUser);
    if (rememberMe) {
      localStorage.setItem(SESSION_KEY, payload);
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, payload);
      localStorage.removeItem(SESSION_KEY);
    }
  };

  const login = async (
    email: string,
    password: string,
    rememberMe = true
  ): Promise<{ ok: boolean; error?: string }> => {
    const normalizedEmail = email.trim().toLowerCase();
    const users = loadStoredUsers();
    const found = users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!found || found.password !== password) {
      return { ok: false, error: 'Invalid email or password. Please try again.' };
    }
    const safeUser = stripPassword(found);
    setUser(safeUser);
    persistSession(safeUser, rememberMe);
    return { ok: true };
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    role: UserRole = 'Inventory Manager'
  ): Promise<{ ok: boolean; error?: string }> => {
    const normalizedEmail = email.trim().toLowerCase();
    const users = loadStoredUsers();
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, error: 'An admin account with this email already exists.' };
    }
    const newUser: StoredUser = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      password,
      role,
      avatarInitials: getInitials(name),
      createdAt: new Date().toISOString(),
    };
    const updated = [...users, newUser];
    localStorage.setItem(USERS_KEY, JSON.stringify(updated));
    const safeUser = stripPassword(newUser);
    setUser(safeUser);
    persistSession(safeUser, true);
    return { ok: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  };

  const updateProfile = (name: string, email: string): { ok: boolean; error?: string } => {
    if (!user) return { ok: false, error: 'Not authenticated.' };
    const normalizedEmail = email.trim().toLowerCase();
    const users = loadStoredUsers();
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail && u.id !== user.id)) {
      return { ok: false, error: 'That email is already used by another account.' };
    }
    const updatedUsers = users.map((u) =>
      u.id === user.id
        ? {
            ...u,
            name: name.trim(),
            email: normalizedEmail,
            avatarInitials: getInitials(name),
          }
        : u
    );
    localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
    const updatedUser: User = {
      ...user,
      name: name.trim(),
      email: normalizedEmail,
      avatarInitials: getInitials(name),
    };
    setUser(updatedUser);
    const isRemembered = Boolean(localStorage.getItem(SESSION_KEY));
    persistSession(updatedUser, isRemembered);
    return { ok: true };
  };

  const changePassword = (
    currentPassword: string,
    newPassword: string
  ): { ok: boolean; error?: string } => {
    if (!user) return { ok: false, error: 'Not authenticated.' };
    const users = loadStoredUsers();
    const found = users.find((u) => u.id === user.id);
    if (!found || found.password !== currentPassword) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
    const updatedUsers = users.map((u) =>
      u.id === user.id ? { ...u, password: newPassword } : u
    );
    localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
    return { ok: true };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        updateProfile,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
