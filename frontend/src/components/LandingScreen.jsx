import React from 'react';
import { ArrowRight, Mic } from 'lucide-react';
import BrandMark from './BrandMark';

export default function LandingScreen({ userName, setUserName, onNext }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (userName.trim()) onNext();
  };

  return (
    <section className="relative flex-grow flex flex-col items-center justify-center overflow-hidden px-4 py-12 sm:py-16">
      {/* Raycast-style opening diagonal volumetric beams */}
      <div className="pointer-events-none absolute inset-0 flex justify-center overflow-hidden">
        <div className="relative w-full h-full">
          <div className="absolute -top-24 inset-x-0 h-[540px] ray-hero-beams animate-ray-sweep" />
          <div className="absolute -top-16 inset-x-0 h-[580px] ray-hero-streaks animate-ray-sweep-delayed" />
          <div
            className="absolute inset-0 animate-ray-breathe"
            style={{
              background:
                'radial-gradient(42% 36% at 50% 18%, rgba(255, 99, 99, 0.22) 0%, transparent 100%)',
            }}
          />
          {/* Smooth edge fade into obsidian #07080a */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, rgba(7,8,10,0.06) 0%, rgba(7,8,10,0.22) 70%, #07080a 100%), linear-gradient(to right, #07080a 0%, transparent 18%, transparent 82%, #07080a 100%)',
            }}
          />
        </div>
      </div>

      {/* Hero Center Content */}
      <div className="relative z-10 w-full max-w-2xl mx-auto flex flex-col items-center text-center">
        {/* Pop-up Emblem + Brand Headline */}
        <div className="animate-hero-title-pop flex flex-col items-center">
          <div className="mb-6 relative">
            <div className="absolute inset-0 bg-primary-500/35 blur-2xl rounded-full scale-125" />
            <div className="relative p-3.5 rounded-2xl bg-dark-700/90 border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_12px_32px_rgba(0,0,0,0.65)]">
              <BrandMark className="w-10 h-10" />
            </div>
          </div>

          <h1
            className="text-5xl sm:text-7xl font-semibold tracking-[-0.03em] text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-raygrey-100 drop-shadow-[0_4px_24px_rgba(0,0,0,0.5)] leading-[1.02]"
          >
            SpeakCoach
          </h1>
        </div>

        {/* Staggered Tagline */}
        <div className="animate-hero-tagline mt-5 space-y-2.5 max-w-lg">
          <p className="text-xl sm:text-2xl font-medium text-white tracking-[-0.01em]">
            Fluency starts with a conversation.
          </p>
          <p className="text-sm sm:text-base text-raygrey-200 leading-relaxed">
            Practice impromptu speaking under a real timer and get exact pause, filler-word, and clarity coaching.
          </p>
        </div>

        {/* Staggered Raycast Command Input + Crisp Light CTA */}
        <form
          onSubmit={handleSubmit}
          className="animate-hero-controls mt-9 w-full max-w-md space-y-4"
        >
          <div className="ray-card rounded-2xl p-1.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 focus-within:border-primary-500/50 transition-colors shadow-[0_18px_40px_rgba(0,0,0,0.55)]">
            <div className="flex items-center flex-grow px-3">
              <Mic size={16} className="text-primary-500 shrink-0 mr-2.5" />
              <input
                id="name"
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full py-2.5 bg-transparent text-white placeholder-raygrey-300 outline-none text-sm sm:text-base"
                placeholder="Enter your name to start..."
                autoFocus
              />
            </div>

            <button
              type="submit"
              disabled={!userName.trim()}
              className="ray-btn-light rounded-xl px-5 py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-55 disabled:cursor-not-allowed"
            >
              <span>Start Practice</span>
              <ArrowRight size={15} />
            </button>
          </div>

          <p className="font-mono text-[11px] sm:text-xs text-raygrey-300 tracking-wide">
            AI Topics &nbsp;·&nbsp; Real Audio Capture &nbsp;·&nbsp; Powered by Gemini
          </p>
        </form>
      </div>
    </section>
  );
}
