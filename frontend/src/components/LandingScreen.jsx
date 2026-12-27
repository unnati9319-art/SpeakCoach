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
    <section className="relative flex-grow flex flex-col items-center justify-center overflow-hidden -mt-20 pt-32 pb-16 px-4">
      {/* Opening light-ray sweep effect spanning full screen seamlessly under header */}
      <div className="pointer-events-none absolute inset-0 flex justify-center overflow-hidden">
        <div className="relative w-full h-full">
          <div className="absolute -top-24 inset-x-0 bottom-0 family-hero-beams animate-ray-sweep" />
          <div className="absolute -top-16 inset-x-0 bottom-0 family-hero-streaks animate-ray-sweep-delayed" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#F8F4F9] dark:from-[#18121E] to-transparent" />
        </div>
      </div>

      {/* Minimal Centered Hero */}
      <div className="relative z-10 w-full max-w-2xl mx-auto flex flex-col items-center text-center">
        {/* Pop-up Mark + Welcome to Sayable Badge + AI Speaking Coach Headline */}
        <div className="animate-hero-title-pop flex flex-col items-center">
          <div className="mb-5">
            <BrandMark className="w-12 h-12 shadow-[0_10px_28px_rgba(232,63,111,0.22)] rounded-[14px]" />
          </div>

          <div className="mb-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 dark:bg-[#261C2E]/90 border border-[#18121E]/[0.06] dark:border-[#F8F4F9]/10 backdrop-blur-md shadow-sm text-sm font-medium text-[#18121E] dark:text-[#F8F4F9]">
            <span className="w-2 h-2 rounded-full bg-gradient-to-r from-[#E83F6F] to-[#FFBF00] shrink-0" />
            <span>
              Welcome to{' '}
              <span className="font-royal italic font-bold text-[1.12em] tracking-[0.015em] bg-gradient-to-r from-[#18121E] via-[#C82356] to-[#E83F6F] dark:from-[#FFF3C4] dark:via-[#FFBF00] dark:to-[#FFD038] bg-clip-text text-transparent pr-0.5">
                Sayable
              </span>
            </span>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-[-0.035em] text-[#18121E] dark:text-[#F8F4F9] leading-[1.06]">
            AI Speaking Coach
          </h1>
        </div>

        {/* Staggered Tagline */}
        <div className="animate-hero-tagline mt-4 space-y-2 max-w-md">
          <p className="text-xl sm:text-2xl font-medium text-[#3B2E46] dark:text-[#F8F4F9]/80 tracking-[-0.01em]">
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
                <History size={16} />
                <span>History</span>
              </button>
            </div>
          ) : (
            <>
              <form
                onSubmit={handleSubmit}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 bg-white/90 dark:bg-[#261C2E]/90 border border-[#18121E]/[0.07] dark:border-[#F8F4F9]/10 shadow-[0_8px_28px_rgba(24,18,30,0.06)] backdrop-blur-md p-1.5 rounded-full transition-shadow focus-within:ring-2 focus-within:ring-[#E83F6F]/25 focus-within:bg-white dark:focus-within:bg-[#2E2238] focus-within:shadow-[0_12px_36px_rgba(232,63,111,0.14)]"
              >
                <div className="flex items-center flex-grow px-4">
                  <Mic size={16} className="text-[#E83F6F] shrink-0 mr-2.5" />
                  <input
                    id="name"
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full py-2.5 bg-transparent text-[#18121E] dark:text-[#F8F4F9] placeholder-[#9B8CA8] dark:placeholder-[#F8F4F9]/45 outline-none text-sm sm:text-base font-medium"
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
                  className="btn-soft px-5 py-2.5 text-xs sm:text-sm"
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
