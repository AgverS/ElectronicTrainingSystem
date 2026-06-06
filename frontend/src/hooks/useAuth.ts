'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { saveAuth, clearAuth, getStoredUser } from '@/lib/auth';
import type { User, AuthResponse } from '@/types';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const stored = getStoredUser();
    setUser(stored);
    setLoading(false);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const { token, user: u } = await api.post<AuthResponse>('/auth/login', {
        email,
        password,
      });
      saveAuth(token, u);
      setUser(u);
      router.push(u.role === 'teacher' ? '/teacher' : '/student');
    },
    [router],
  );

  const register = useCallback(
    async (name: string, email: string, password: string, role: string) => {
      const { token, user: u } = await api.post<AuthResponse>('/auth/register', {
        name,
        email,
        password,
        role,
      });
      saveAuth(token, u);
      setUser(u);
      router.push(u.role === 'teacher' ? '/teacher' : '/student');
    },
    [router],
  );

  const logout = useCallback(() => {
    clearAuth();
    setUser(null);
    router.push('/auth/login');
  }, [router]);

  return { user, loading, login, register, logout };
}
