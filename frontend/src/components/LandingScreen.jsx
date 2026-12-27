import React, { useRef } from 'react';
import { ArrowRight, History, Mic, PlayCircle } from 'lucide-react';
import CoachVisual from './CoachVisual';

export default function LandingScreen({
  userName,
  setUserName,
  authUser,
  onNext,
  onOpenHistory,
  onOpenShowcase,
}) {
  const nameInputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (authUser || userName.trim()) {
      onNext();
    } else {
      nameInputRef.current?.focus();
    }
  };

  return (
    <section className="relative flex-grow flex items-center justify-center overflow-hidden -mt-16 sm:-mt-20 pt-20 sm:pt-24 pb-6 sm:pb-8 px-4 sm:px-10">
      {/* Expressive atmospheric prism rays & aurora gradients */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 inset-x-0 bottom-0 family-hero-beams animate-ray-sweep" />
        <div className="absolute -top-16 inset-x-0 bottom-0 family-hero-streaks animate-ray-sweep-delayed" />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#FFFBF7] dark:from-[#18121E] to-transparent" />
      </div>

      {/* Single-screen Asymmetric Hero Layout */}
      <div className="relative z-10 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left: Confident Editorial Typography & Frictionless Action */}
        <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left">
          <div className="animate-hero-title-pop space-y-3 sm:space-y-4">
            <p className="inline-flex items-center gap-2 text-sm sm:text-base font-medium text-[#5E4D6E] dark:text-[#C4B5FD]">
              <span className="w-2 h-2 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#E83F6F] animate-pulse" />
              <span>
                Welcome to{' '}
                <span className="brand-wordmark font-extrabold text-[1.18em] text-[#18121E] dark:text-[#FFF9F5]">
                  Sayable
                </span>
              </span>
            </p>

            <h1 className="font-display text-4xl sm:text-5xl xl:text-[3.75rem] font-bold tracking-[-0.04em] text-[#18121E] dark:text-[#FFF9F5] leading-[1.03]">
              Speak naturally, with a coach who{' '}
              <span className="text-coach-gradient">truly listens.</span>
            </h1>
          </div>

          <p className="animate-hero-tagline mt-4 text-base sm:text-lg text-[#5E4D6E] dark:text-[#B8A9C9] leading-relaxed max-w-xl">
            Your friendly AI speaking companion—practice everyday conversations, spot filler habits effortlessly, and build confidence without pressure.
          </p>

          <div className="animate-hero-controls mt-7 w-full max-w-lg space-y-4">
            {authUser ? (
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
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

                <button
                  type="button"
                  onClick={() => onOpenShowcase?.('how-it-works')}
                  className="px-3 py-2 text-sm font-semibold text-[#5E4D6E] dark:text-[#C4B5FD] hover:text-[#E83F6F] dark:hover:text-[#FFBF00] inline-flex items-center gap-1.5 transition-colors"
                >
                  <PlayCircle size={16} />
                  <span>See How It Works</span>
                </button>
              </div>
            ) : (
              <>
                <form
                  onSubmit={handleSubmit}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-white/80 dark:bg-[#241A2E]/85 shadow-[0_12px_36px_rgba(24,18,30,0.07)] dark:shadow-[0_14px_40px_rgba(0,0,0,0.4)] backdrop-blur-md p-1.5 rounded-3xl sm:rounded-full transition-shadow focus-within:ring-2 focus-within:ring-[#8B5CF6]/40"
                >
                  <div className="flex items-center flex-grow px-4">
                    <Mic size={16} className="text-[#E83F6F] shrink-0 mr-2.5" />
                    <input
                      ref={nameInputRef}
                      id="name"
                      type="text"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      className="w-full py-2.5 bg-transparent text-[#18121E] dark:text-[#FFF9F5] placeholder-[#9886AA] dark:placeholder-[#B8A9C9]/55 outline-none text-sm sm:text-base font-medium"
                      placeholder="What should your coach call you?"
                      autoFocus
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn-dark px-6 py-3 text-sm inline-flex items-center justify-center gap-1.5 shrink-0 group"
                  >
                    <span>Start Speaking</span>
                    <ArrowRight
                      size={15}
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </button>
                </form>

                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-5 pt-1 text-sm">
                  <button
                    type="button"
                    onClick={() => onOpenShowcase?.('how-it-works')}
                    className="font-semibold text-[#5E4D6E] dark:text-[#C4B5FD] hover:text-[#E83F6F] dark:hover:text-[#FFBF00] inline-flex items-center gap-1.5 transition-colors"
                  >
                    <PlayCircle size={16} />
                    <span>See How It Works</span>
                  </button>

                  <span className="text-xs text-[#8D7B9E] dark:text-[#B8A9C9]/70">
                    No signup needed to try · 1–20 min sessions
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right: Playful Expressive AI Coach Composition (Open Air, No Box) */}
        <div className="lg:col-span-5 flex items-center justify-center">
          <CoachVisual mode="hero" />
        </div>
      </div>
    </section>
  );
}
