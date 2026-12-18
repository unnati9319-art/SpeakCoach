import React from 'react';
import { ArrowRight, History, Mic } from 'lucide-react';
import BrandMark from './BrandMark';

export default function LandingScreen({
  userName,
  setUserName,
  authUser,
  onNext,
  onOpenAuth,
  onOpenHistory,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (authUser || userName.trim()) onNext();
  };

  return (
    <section className="relative flex-grow flex flex-col items-center justify-center overflow-hidden px-4 py-16">
      {/* Same opening light-ray sweep effect, tuned to crisp light Family canvas */}
      <div className="pointer-events-none absolute inset-0 flex justify-center overflow-hidden">
        <div className="relative w-full h-full">
          <div className="absolute -top-24 inset-x-0 h-[540px] family-hero-beams animate-ray-sweep" />
          <div className="absolute -top-16 inset-x-0 h-[580px] family-hero-streaks animate-ray-sweep-delayed" />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, rgba(255,255,255,0) 55%, #ffffff 100%)',
            }}
          />
        </div>
      </div>

      {/* Minimal Centered Hero */}
      <div className="relative z-10 w-full max-w-xl mx-auto flex flex-col items-center text-center">
        {/* Pop-up Mark + SpeakCoach */}
        <div className="animate-hero-title-pop flex flex-col items-center">
          <div className="mb-6">
            <BrandMark className="w-12 h-12 shadow-[0_10px_28px_rgba(24,24,27,0.16)] rounded-[14px]" />
          </div>

          <h1 className="font-display text-5xl sm:text-7xl font-bold tracking-[-0.035em] text-ink-900 leading-[1.02]">
            SpeakCoach
          </h1>
        </div>

        {/* Staggered Tagline */}
        <div className="animate-hero-tagline mt-4 space-y-2 max-w-md">
          <p className="text-xl sm:text-2xl font-medium text-ink-700 tracking-[-0.01em]">
            Fluency starts with a conversation.
          </p>
        </div>

        {/* Staggered Minimal Controls with Springy Animated Buttons */}
        <div className="animate-hero-controls mt-9 w-full max-w-md space-y-5">
          {authUser ? (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onNext}
                className="btn-dark px-7 py-3.5 text-sm sm:text-base inline-flex items-center gap-2 group"
              >
                <span>Continue as {userName || 'Speaker'}</span>
                <ArrowRight
                  size={16}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </button>

              <button
                type="button"
                onClick={onOpenHistory}
                className="btn-soft px-6 py-3.5 text-sm sm:text-base inline-flex items-center gap-2"
              >
                <History size={16} className="text-ink-700" />
                <span>History</span>
              </button>
            </div>
          ) : (
            <>
              <form
                onSubmit={handleSubmit}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 bg-surface-100 p-1.5 rounded-full transition-shadow focus-within:ring-2 focus-within:ring-ink-900/10 focus-within:bg-white focus-within:shadow-[0_12px_36px_rgba(24,24,27,0.08)]"
              >
                <div className="flex items-center flex-grow px-4">
                  <Mic size={16} className="text-ink-400 shrink-0 mr-2.5" />
                  <input
                    id="name"
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full py-2.5 bg-transparent text-ink-900 placeholder-ink-400 outline-none text-sm sm:text-base font-medium"
                    placeholder="What's your name?"
                    autoFocus
                  />
                </div>

                <button
                  type="submit"
                  disabled={!userName.trim()}
                  className="btn-dark px-6 py-3 text-sm inline-flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-40 disabled:cursor-not-allowed group"
                >
                  <span>Start Practice</span>
                  <ArrowRight
                    size={15}
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </button>
              </form>

              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="btn-soft px-5 py-2.5 text-xs sm:text-sm"
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="btn-soft px-5 py-2.5 text-xs sm:text-sm text-ink-700"
                >
                  Log In
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
