import React, { useEffect } from 'react';
import { X, ArrowRight, Mic, Sparkles, Sliders, HeartHandshake } from 'lucide-react';

const TABS = [
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'features', label: 'Why Sayable' },
  { id: 'about', label: 'About' },
];

export default function LandingShowcaseModal({
  activeTab,
  onSelectTab,
  onClose,
  onStartNow,
}) {
  useEffect(() => {
    if (!activeTab) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, onClose]);

  if (!activeTab) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#18121E]/55 dark:bg-[#0D0812]/80 backdrop-blur-md animate-fade-in-up"
      role="dialog"
      aria-modal="true"
      aria-label="About Sayable"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-[32px] bg-[#FFFBF7]/95 dark:bg-[#21172B]/95 backdrop-blur-xl p-6 sm:p-10 relative shadow-[0_30px_90px_rgba(24,18,30,0.34)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle ambient gradient wash */}
        <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-gradient-to-br from-[#8B5CF6]/20 via-[#E83F6F]/18 to-[#FFBF00]/18 blur-3xl" />

        <button
          type="button"
          onClick={onClose}
          className="btn-spring absolute top-5 right-5 w-9 h-9 rounded-full bg-[#18121E]/[0.06] dark:bg-white/10 text-[#3D2F4C] dark:text-[#FFF9F5] flex items-center justify-center"
          aria-label="Close overview"
        >
          <X size={17} />
        </button>

        {/* Tab Switcher without heavy borders */}
        <div className="relative z-10 flex flex-wrap items-center gap-2 mb-7">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`btn-spring px-4 py-2 rounded-full text-xs sm:text-sm font-semibold ${
                  active
                    ? 'bg-[#18121E] text-[#FFF9F5] dark:bg-[#FFF9F5] dark:text-[#18121E]'
                    : 'text-[#5E4D6E] dark:text-[#B8A9C9] hover:text-[#18121E] dark:hover:text-[#FFF9F5] hover:bg-[#18121E]/[0.05] dark:hover:bg-white/[0.07]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content Body — open typography, generous whitespace, NO stacked boxes */}
        <div className="relative z-10 space-y-6">
          {activeTab === 'how-it-works' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-[#18121E] dark:text-[#FFF9F5]">
                  Three relaxed steps to{' '}
                  <span className="text-coach-gradient">clearer speaking.</span>
                </h2>
                <p className="text-sm sm:text-base text-[#5E4D6E] dark:text-[#B8A9C9] mt-2 max-w-xl">
                  Built to feel like chatting with a thoughtful coach—zero robotic drills.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 pt-2">
                <div className="space-y-2">
                  <span className="font-mono text-xs font-semibold text-[#8B5CF6] dark:text-[#C4B5FD]">
                    01 · PICK YOUR TOPIC
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#18121E] dark:text-[#FFF9F5]">
                    Choose or write your own
                  </h3>
                  <p className="text-sm text-[#5E4D6E] dark:text-[#B8A9C9] leading-relaxed">
                    Browse curated conversations, ask AI for a prompt, or type any real-life topic and pick a 1–20 min goal.
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="font-mono text-xs font-semibold text-[#E83F6F]">
                    02 · SPEAK NATURALLY
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#18121E] dark:text-[#FFF9F5]">
                    Think out loud live
                  </h3>
                  <p className="text-sm text-[#5E4D6E] dark:text-[#B8A9C9] leading-relaxed">
                    Watch your live soundwave react in a calm, distraction-free room while pauses are gently tracked.
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="font-mono text-xs font-semibold text-[#F97316] dark:text-[#FFBF00]">
                    03 · GROW EFFORTLESSLY
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#18121E] dark:text-[#FFF9F5]">
                    Practical, kind feedback
                  </h3>
                  <p className="text-sm text-[#5E4D6E] dark:text-[#B8A9C9] leading-relaxed">
                    Hear back your pauses, spot filler words, get sharper vocabulary swaps, and read a stronger rewrite.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'features' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-[#18121E] dark:text-[#FFF9F5]">
                  Designed to feel{' '}
                  <span className="text-coach-gradient">encouraging, never stiff.</span>
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 pt-1">
                <div className="flex items-start gap-3">
                  <HeartHandshake size={20} className="text-[#E83F6F] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-display text-base font-bold text-[#18121E] dark:text-[#FFF9F5]">
                      Judgment-free practice space
                    </h3>
                    <p className="text-sm text-[#5E4D6E] dark:text-[#B8A9C9] mt-0.5">
                      Practice aloud anytime at your own rhythm without red-pen anxiety.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Sliders size={20} className="text-[#8B5CF6] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-display text-base font-bold text-[#18121E] dark:text-[#FFF9F5]">
                      Flexible 1–20 minute timer
                    </h3>
                    <p className="text-sm text-[#5E4D6E] dark:text-[#B8A9C9] mt-0.5">
                      Do a quick 1-minute warm-up answer or rehearse a full 20-minute talk.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mic size={20} className="text-[#F97316] dark:text-[#FFBF00] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-display text-base font-bold text-[#18121E] dark:text-[#FFF9F5]">
                      Real pace, pauses &amp; playback
                    </h3>
                    <p className="text-sm text-[#5E4D6E] dark:text-[#B8A9C9] mt-0.5">
                      Tap pause markers on your recording timeline to hear exact hesitation spots.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Sparkles size={20} className="text-[#E83F6F] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-display text-base font-bold text-[#18121E] dark:text-[#FFF9F5]">
                      Tailored rewrites &amp; progress
                    </h3>
                    <p className="text-sm text-[#5E4D6E] dark:text-[#B8A9C9] mt-0.5">
                      See your exact words tightened clearly and save sessions when logged in.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'about' && (
            <div className="space-y-4 max-w-2xl">
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-[#18121E] dark:text-[#FFF9F5]">
                Fluency comes from{' '}
                <span className="text-coach-gradient">speaking more often.</span>
              </h2>
              <p className="text-base text-[#5E4D6E] dark:text-[#B8A9C9] leading-relaxed">
                Most tools treat English speaking like a grammar quiz.{' '}
                <span className="brand-wordmark font-extrabold text-[#18121E] dark:text-[#FFF9F5]">
                  Sayable
                </span>{' '}
                gives you an approachable speaking companion that listens to real spontaneous speech, measures genuine pacing and pauses, highlights fillers without shaming, and helps you express the exact idea you meant with more clarity and poise.
              </p>
            </div>
          )}

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartNow}
              className="btn-dark px-7 py-3 text-sm sm:text-base inline-flex items-center gap-2 group"
            >
              <span>Start Speaking</span>
              <ArrowRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn-soft px-5 py-3 text-sm"
            >
              Back
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
