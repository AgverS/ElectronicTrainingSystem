'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { BookOpen, Mail, Lock } from 'lucide-react';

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
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <Link href="/" className="flex justify-center mb-10 group">
          <div className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-600">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-lg font-semibold text-zinc-900">Электронный журнал</div>
              <div className="text-xs text-zinc-500">Система управления учебным процессом</div>
            </div>
          </div>
        </Link>

        {/* Login Card */}
        <div className="rounded-xl border border-zinc-200 bg-white p-8 shadow-sm animate-slide-up">
          <h1 className="text-2xl font-bold text-zinc-900 mb-2">Вход</h1>
          <p className="text-sm text-zinc-500 mb-8">Введите ваши данные для входа</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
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
                  className="input-field pl-10 w-full"
                />
              </div>
            </div>

            {/* Password */}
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
                  className="input-field pl-10 w-full"
                />
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Submit Button */}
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

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-zinc-200"></div>
            <span className="text-xs text-zinc-400">ТЕСТЫ</span>
            <div className="flex-1 h-px bg-zinc-200"></div>
          </div>

          {/* Demo Accounts */}
          <div className="space-y-3">
            {[
              { label: '🎓 Студент', email: 'student@mail.com' },
              { label: '👨‍🏫 Преподаватель', email: 'teacher@mail.com' },
            ].map((acc, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword('pass');
                }}
                className="w-full text-left p-3 rounded-lg border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 hover:border-zinc-300 transition-colors duration-200"
              >
                <div className="font-medium text-zinc-900 text-sm">{acc.label}</div>
                <div className="text-xs text-zinc-500 font-mono mt-1">{acc.email}</div>
              </button>
            ))}
            <p className="text-xs text-zinc-500 text-center pt-2">
              Пароль: <span className="font-mono font-semibold text-zinc-700">pass</span>
            </p>
          </div>
        </div>

        {/* Back Link */}
        <div className="text-center mt-6">
          <Link href="/" className="text-sm text-blue-600 hover:text-blue-700 transition-colors">
            ← Вернуться на главную
          </Link>
        </div>
      </div>
    </div>
  );
}
