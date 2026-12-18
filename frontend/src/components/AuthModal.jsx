import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../config/supabase';

export default function AuthModal({ isOpen, initialMode = 'signup', onClose, onSuccess }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [needsEmailConfirm, setNeedsEmailConfirm] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setShowPassword(false);
      setNeedsEmailConfirm(false);
      setError('');
      setNotice('');
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setShowPassword(false);
    setNeedsEmailConfirm(false);
    setError('');
    setNotice('');
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setNotice('');
    setNeedsEmailConfirm(false);

    if (!isSupabaseConfigured || !supabase) {
      setError(
        'Database auth is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to connect.'
      );
      return;
    }

    setGoogleLoading(true);
    try {
      const redirectTo = `${window.location.origin}${import.meta.env.BASE_URL}`;
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
        },
      });
      if (oauthError) throw oauthError;
    } catch (err) {
      setError(err.message || 'Could not start Google sign-in.');
      setGoogleLoading(false);
    }
  };

  const handleResendConfirmation = async () => {
    const cleanEmail = email.trim();
    if (!supabase || !cleanEmail) return;

    setResending(true);
    setError('');
    setNotice('');
    try {
      const redirectTo = `${window.location.origin}${import.meta.env.BASE_URL}`;
      const { error: resendErr } = await supabase.auth.resend({
        type: 'signup',
        email: cleanEmail,
        options: { emailRedirectTo: redirectTo },
      });
      if (resendErr) throw resendErr;
      setNeedsEmailConfirm(false);
      setNotice(`Confirmation email resent to ${cleanEmail}. Check your inbox or spam folder.`);
    } catch (err) {
      setError(err.message || 'Could not resend confirmation email.');
    } finally {
      setResending(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setNeedsEmailConfirm(false);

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
      if (cleanPhone) {
        const digitsOnly = cleanPhone.replace(/\D/g, '');
        if (digitsOnly.length < 7) {
          setError('Please enter a valid phone number, or leave it blank.');
          return;
        }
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
            'Account created! Check your email (and spam folder) to confirm, or turn off "Confirm email" in Supabase Auth settings.'
          );
          setMode('login');
          setPassword('');
          setShowPassword(false);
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
      const msg = err.message || 'Authentication failed. Please try again.';
      setError(msg);
      if (/email not confirmed/i.test(msg)) {
        setNeedsEmailConfirm(true);
      }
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
            onClick={() => switchMode('signup')}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              mode === 'signup' ? 'bg-dark-600 text-white' : 'text-raygrey-200 hover:text-white'
            }`}
          >
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => switchMode('login')}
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
          <div className="mb-4 p-3 rounded-xl bg-primary-500/10 border border-primary-500/35 text-primary-200 text-xs space-y-2">
            <div className="flex items-start gap-2">
              <AlertCircle size={15} className="text-primary-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
            {needsEmailConfirm && (
              <div className="pl-6 flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleResendConfirmation}
                  disabled={resending}
                  className="text-white underline hover:text-primary-200 disabled:opacity-50"
                >
                  {resending ? 'Sending...' : 'Resend confirmation email'}
                </button>
              </div>
            )}
          </div>
        )}

        {notice && (
          <div className="mb-4 p-3 rounded-xl bg-mint-400/10 border border-mint-400/30 text-mint-400 text-xs flex items-start gap-2">
            <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading || googleLoading}
          className="w-full ray-card hover:border-white/20 rounded-xl py-2.5 px-4 text-sm font-medium text-white inline-flex items-center justify-center gap-2.5 transition-all disabled:opacity-50"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
            />
            <path
              fill="#34A853"
              d="M3.5 7.4l3.2 2.3C7.6 7.9 9.6 6.5 12 6.5c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4 8.3 2.4 5.1 4.5 3.5 7.4z"
            />
            <path
              fill="#FBBC05"
              d="M12 21.6c2.5 0 4.6-.8 6.2-2.3l-2.9-2.4c-.8.6-1.9 1-3.3 1-3 0-5.6-2-6.5-4.8l-3.2 2.5C4 19.2 7.7 21.6 12 21.6z"
            />
            <path
              fill="#4285F4"
              d="M21.2 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.4c-.3 1.4-1.1 2.5-2.1 3.2l2.9 2.4c1.7-1.6 3-3.9 3-7.5z"
            />
          </svg>
          <span>{googleLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
        </button>

        <div className="relative my-4 flex items-center">
          <div className="flex-grow border-t border-dark-border" />
          <span className="mx-3 text-[11px] font-mono uppercase tracking-wider text-raygrey-300">
            or with email
          </span>
          <div className="flex-grow border-t border-dark-border" />
        </div>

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
                Phone Number <span className="text-raygrey-300 font-normal">(optional)</span>
              </label>
              <div className="ray-card rounded-xl px-3 flex items-center focus-within:border-primary-500/50">
                <Phone size={15} className="text-raygrey-300 mr-2.5 shrink-0" />
                <input
                  type="tel"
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
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full py-2.5 bg-transparent text-white placeholder-raygrey-300 outline-none text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="ml-2 p-1 text-raygrey-300 hover:text-white transition-colors shrink-0"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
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
