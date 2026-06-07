'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { Mail, Lock } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка входа');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 mb-2">Вход</h1>
        <p className="text-zinc-600">Введите ваши учётные данные для входа в систему</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-zinc-900 mb-2">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400" />
            <input
              type="email"
              placeholder="student@mail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-zinc-300 bg-white text-zinc-900 placeholder-zinc-400 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-900 mb-2">Пароль</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400" />
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-zinc-300 bg-white text-zinc-900 placeholder-zinc-400 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              Вход...
            </>
          ) : (
            'Войти'
          )}
        </button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-zinc-200"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-zinc-500">или используйте демо</span>
        </div>
      </div>

      <div className="space-y-2">
        {[
          { label: '🎓 Вход как студент', email: 'student@mail.com' },
          { label: '👨‍🏫 Вход как преподаватель', email: 'teacher@mail.com' },
        ].map((acc, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              setEmail(acc.email);
              setPassword('pass');
            }}
            className="w-full text-left p-3 rounded-lg border border-zinc-200 bg-zinc-50 hover:bg-blue-50 hover:border-blue-300 transition-colors duration-200"
          >
            <div className="font-medium text-zinc-900 text-sm">{acc.label}</div>
            <div className="text-xs text-zinc-500 font-mono mt-1">{acc.email}</div>
          </button>
        ))}
      </div>

      <div className="text-center space-y-3">
        <p className="text-sm text-zinc-600">
          Нет аккаунта?{' '}
          <Link href="/auth/register" className="text-blue-600 hover:text-blue-700 font-semibold transition-colors">
            Зарегистрируйтесь
          </Link>
        </p>
        <Link href="/" className="block text-sm text-blue-600 hover:text-blue-700 transition-colors">
          ← Вернуться на главную
        </Link>
      </div>
    </div>
  );
}
