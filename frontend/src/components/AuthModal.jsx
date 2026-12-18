import React, { useState, useEffect } from 'react';
import { X, User, Mail, Phone, Lock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../config/supabase';

export default function AuthModal({ isOpen, initialMode = 'signup', onClose, onSuccess }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError('');
      setNotice('');
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (!isSupabaseConfigured || !supabase) {
      setError(
        'Database auth is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to connect.'
      );
      return;
    }

    const cleanEmail = email.trim();
    const cleanName = name.trim();
    const cleanPhone = phone.trim();

    if (mode === 'signup') {
      if (!cleanName) {
        setError('Please enter your name.');
        return;
      }
      const digitsOnly = cleanPhone.replace(/\D/g, '');
      if (digitsOnly.length < 7) {
        setError('Please enter a valid phone number.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        const redirectTo = `${window.location.origin}${import.meta.env.BASE_URL}`;
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: redirectTo,
            data: {
              name: cleanName,
              phone: cleanPhone,
            },
          },
        });

        if (signUpError) throw signUpError;

        if (data?.session) {
          onSuccess?.(data.session, { name: cleanName, email: cleanEmail, phone: cleanPhone });
          onClose();
        } else {
          setNotice(
            'Account created! Check your email inbox to confirm your address, then log in.'
          );
          setMode('login');
          setPassword('');
        }
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (signInError) throw signInError;
        if (data?.session) {
          onSuccess?.(data.session);
          onClose();
        }
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in-up"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'signup' ? 'Create account' : 'Log in'}
    >
      <div className="w-full max-w-md glass-panel rounded-2xl p-6 sm:p-7 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-raygrey-300 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/5"
          aria-label="Close dialog"
        >
          <X size={18} />
        </button>

        {/* Mode Tabs */}
        <div className="flex items-center gap-1 bg-dark-900/80 p-1 rounded-xl border border-dark-border mb-6 w-fit">
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
              setNotice('');
            }}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              mode === 'signup' ? 'bg-dark-600 text-white' : 'text-raygrey-200 hover:text-white'
            }`}
          >
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
              setNotice('');
            }}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              mode === 'login' ? 'bg-dark-600 text-white' : 'text-raygrey-200 hover:text-white'
            }`}
          >
            Log In
          </button>
        </div>

        <h2 className="text-xl font-semibold text-white tracking-[-0.01em] mb-1">
          {mode === 'signup' ? 'Create your SpeakCoach account' : 'Welcome back'}
        </h2>
        <p className="text-xs text-raygrey-200 mb-5">
          {mode === 'signup'
            ? 'Save your speaking sessions and track your progress over time.'
            : 'Log in to save sessions and view your speaking history.'}
        </p>

        {!isSupabaseConfigured && (
          <div className="mb-4 p-3 rounded-xl bg-secondary-500/10 border border-secondary-500/30 text-secondary-400 text-xs leading-relaxed">
            Supabase keys are not connected yet. You can still close this and practice in Guest mode.
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-primary-500/10 border border-primary-500/35 text-primary-200 text-xs flex items-start gap-2">
            <AlertCircle size={15} className="text-primary-500 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div className="mb-4 p-3 rounded-xl bg-mint-400/10 border border-mint-400/30 text-mint-400 text-xs flex items-start gap-2">
            <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-medium text-raygrey-200 mb-1.5">
                Full Name
              </label>
              <div className="ray-card rounded-xl px-3 flex items-center focus-within:border-primary-500/50">
                <User size={15} className="text-raygrey-300 mr-2.5 shrink-0" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Unnati Sharma"
                  className="w-full py-2.5 bg-transparent text-white placeholder-raygrey-300 outline-none text-sm"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-raygrey-200 mb-1.5">
              Email Address
            </label>
            <div className="ray-card rounded-xl px-3 flex items-center focus-within:border-primary-500/50">
              <Mail size={15} className="text-raygrey-300 mr-2.5 shrink-0" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full py-2.5 bg-transparent text-white placeholder-raygrey-300 outline-none text-sm"
              />
            </div>
          </div>

          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-medium text-raygrey-200 mb-1.5">
                Phone Number
              </label>
              <div className="ray-card rounded-xl px-3 flex items-center focus-within:border-primary-500/50">
                <Phone size={15} className="text-raygrey-300 mr-2.5 shrink-0" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full py-2.5 bg-transparent text-white placeholder-raygrey-300 outline-none text-sm"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-raygrey-200 mb-1.5">
              Password
            </label>
            <div className="ray-card rounded-xl px-3 flex items-center focus-within:border-primary-500/50">
              <Lock size={15} className="text-raygrey-300 mr-2.5 shrink-0" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full py-2.5 bg-transparent text-white placeholder-raygrey-300 outline-none text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="ray-btn-light w-full rounded-xl py-2.5 text-sm font-semibold mt-2 disabled:opacity-50"
          >
            {loading
              ? 'Please wait...'
              : mode === 'signup'
                ? 'Create Account'
                : 'Log In'}
          </button>
        </form>
      </div>
    </div>
  );
}
