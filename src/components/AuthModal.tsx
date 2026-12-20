import React, { useState } from 'react';
import { Loader2, Sparkles, Wand2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function AuthModal() {
  const { authModalOpen, setAuthModalOpen, login, register, loginDemo } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!authModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async () => {
    setError('');
    setSubmitting(true);
    try {
      await loginDemo();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not enter demo studio.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-espresso-950/45 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-cream-50 dark:bg-espresso-900 border border-cream-300 dark:border-white/10 shadow-float p-6 sm:p-8 relative animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-cream-200/70 dark:bg-white/10 flex items-center justify-center text-espresso-700 dark:text-cream-100 hover:scale-105 transition-transform"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blush-200 to-lavender-200 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-espresso-900" />
          </div>
          <div>
            <h2 className="font-serif text-2xl font-semibold text-espresso-900 dark:text-cream-50">
              {mode === 'login' ? 'Welcome back' : 'Create your studio'}
            </h2>
            <p className="text-xs text-espresso-700/75 dark:text-cream-200/70">
              Save vision boards & track goals across sessions
            </p>
          </div>
        </div>

        {/* 1-Click Demo Access */}
        <button
          type="button"
          onClick={handleDemo}
          disabled={submitting}
          className="w-full mb-5 py-2.5 px-4 rounded-2xl bg-gradient-to-r from-blush-100 via-lavender-100 to-cream-100 dark:from-blush-400/20 dark:via-lavender-400/20 dark:to-white/10 border border-blush-200 dark:border-white/15 flex items-center justify-center gap-2 text-sm font-semibold text-espresso-900 dark:text-cream-50 hover:shadow-soft transition-all"
        >
          <Wand2 className="w-4 h-4 text-blush-400" />
          <span>Enter Demo Studio Instantly (Aria Vance)</span>
        </button>

        <div className="relative flex py-2 items-center mb-4">
          <div className="flex-grow border-t border-cream-300 dark:border-white/10" />
          <span className="flex-shrink mx-3 text-[11px] uppercase tracking-widest text-espresso-700/60 dark:text-cream-200/50">
            or with email
          </span>
          <div className="flex-grow border-t border-cream-300 dark:border-white/10" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-medium text-espresso-800 dark:text-cream-200 mb-1">
                Your Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Clara Bennett"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-espresso-950/60 border border-cream-300 dark:border-white/15 text-sm outline-none focus:ring-2 focus:ring-blush-300"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-espresso-800 dark:text-cream-200 mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-espresso-950/60 border border-cream-300 dark:border-white/15 text-sm outline-none focus:ring-2 focus:ring-blush-300"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-espresso-800 dark:text-cream-200 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-espresso-950/60 border border-cream-300 dark:border-white/15 text-sm outline-none focus:ring-2 focus:ring-blush-300"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-blush-100/90 dark:bg-blush-400/20 border border-blush-300 text-xs text-espresso-900 dark:text-blush-100">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-2xl bg-espresso-900 dark:bg-cream-100 text-cream-50 dark:text-espresso-900 font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-60"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{mode === 'login' ? 'Sign In to Studio' : 'Create Account'}</span>
          </button>
        </form>

        <div className="mt-5 text-center text-xs text-espresso-700/80 dark:text-cream-200/70">
          {mode === 'login' ? (
            <>
              New to Lumina Studio?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className="font-semibold underline text-espresso-900 dark:text-cream-50"
              >
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className="font-semibold underline text-espresso-900 dark:text-cream-50"
              >
                Sign in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
