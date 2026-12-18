import React, { useState } from 'react';
import { Sparkles, RefreshCw, ArrowRight, SlidersHorizontal } from 'lucide-react';
import { apiUrl } from '../config/api';
import { pickRandomLocalTopic } from '../data/topics';

const CATEGORY_DOT = {
  Impromptu: 'bg-sky-400',
  Interview: 'bg-coral-500',
  Storytelling: 'bg-mint-500',
  Opinion: 'bg-sunny-400',
  'Explain Simply': 'bg-ink-900',
};

function FloatingStageDecor() {
  return (
    <>
      {/* Left Playful Vector Shapes (Family-inspired minimal accents) */}
      <div className="pointer-events-none hidden md:block absolute left-0 lg:left-4 xl:left-8 top-1/2 -translate-y-1/2 w-40 lg:w-52 h-64 select-none">
        <div className="absolute left-8 top-6 w-24 lg:w-28 h-24 lg:h-28 rounded-full bg-surface-100 animate-float-reverse" />
        <svg
          viewBox="0 0 110 110"
          className="absolute left-2 lg:left-4 top-12 w-24 lg:w-28 h-24 lg:h-28 animate-float-slow drop-shadow-[0_12px_24px_rgba(56,189,248,0.22)]"
        >
          <rect x="14" y="16" width="76" height="72" rx="26" fill="#38bdf8" />
          <circle cx="42" cy="49" r="5" fill="#18181b" />
          <circle cx="62" cy="49" r="5" fill="#18181b" />
          <path
            d="M44 62c4 5 12 5 16 0"
            stroke="#18181b"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
        <svg viewBox="0 0 40 40" className="absolute left-28 lg:left-32 top-6 w-7 lg:w-8 h-7 lg:h-8 animate-float-reverse">
          <path
            d="M20 3l4.5 11.5L36 19l-11.5 4.5L20 35l-4.5-11.5L4 19l11.5-4.5z"
            fill="#fbbf24"
          />
        </svg>
        <div className="absolute left-24 lg:left-28 top-44 w-6 lg:w-7 h-6 lg:h-7 rounded-full bg-coral-500 animate-float-slow" />
      </div>

      {/* Right Playful Vector Shapes */}
      <div className="pointer-events-none hidden md:block absolute right-0 lg:right-4 xl:right-8 top-1/2 -translate-y-1/2 w-40 lg:w-52 h-64 select-none">
        <div className="absolute right-8 top-10 w-20 lg:w-24 h-20 lg:h-24 rounded-full bg-surface-100 animate-float-slow" />
        <svg
          viewBox="0 0 110 110"
          className="absolute right-4 lg:right-6 top-8 w-20 lg:w-24 h-20 lg:h-24 animate-float-reverse drop-shadow-[0_12px_24px_rgba(22,199,117,0.2)]"
        >
          <rect x="14" y="22" width="82" height="60" rx="30" fill="#16c775" />
          <path
            d="M36 48c2-3 6-3 8 0M66 48c2-3 6-3 8 0"
            stroke="#18181b"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M46 60c5 5 13 5 18 0"
            stroke="#18181b"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
        <svg
          viewBox="0 0 56 56"
          className="absolute right-20 lg:right-24 top-36 w-12 lg:w-14 h-12 lg:h-14 animate-float-slow drop-shadow-[0_10px_20px_rgba(255,90,54,0.22)]"
        >
          <circle cx="28" cy="28" r="24" fill="#ff5a36" />
          <path
            d="M21 29v-2M25.5 33V23M30.5 35V21M35 30v-4"
            stroke="#ffffff"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute right-4 lg:right-6 top-40 w-7 lg:w-8 h-7 lg:h-8 rounded-full border-[5px] border-sky-400 animate-float-reverse" />
      </div>
    </>
  );
}

export default function TopicSelectionScreen({
  userName,
  prepTime = 60,
  speakTime = 60,
  difficulty = 'Medium',
  spotlight,
  setSpotlight,
  onSelect,
  onOpenBrowser,
}) {
  const [recentGenerated, setRecentGenerated] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const activeTopic = spotlight || pickRandomLocalTopic('All');

  const launchTopic = () => {
    onSelect(activeTopic.topic, {
      prepTime,
      speakTime,
      meta: {
        category: activeTopic.category,
        tip: activeTopic.tip,
        source: activeTopic.source || 'curated',
      },
    });
  };

  const handleGenerateTopic = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch(apiUrl('/api/topic'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: 'All',
          difficulty,
          excludeTopics: [activeTopic?.topic, ...recentGenerated].filter(Boolean),
        }),
      });

      if (!response.ok) {
        throw new Error(`Topic request failed (${response.status})`);
      }

      const data = await response.json();
      setSpotlight(data);
      setRecentGenerated((prev) => [...prev.slice(-14), data.topic]);
    } catch (error) {
      console.warn('Using local curated topic fallback:', error.message);
      const fallback = pickRandomLocalTopic(
        'All',
        [activeTopic?.topic, ...recentGenerated].filter(Boolean)
      );
      setSpotlight(fallback);
      setRecentGenerated((prev) => [...prev.slice(-14), fallback.topic]);
    } finally {
      setIsGenerating(false);
    }
  };

  const speakLabel = speakTime > 0 ? `${speakTime}s` : '∞';

  return (
    <section className="relative flex-grow flex flex-col items-center justify-center text-center py-6 animate-fade-in-up overflow-hidden">
      <FloatingStageDecor />

      <div className="relative z-10 max-w-xl mx-auto px-4 space-y-5">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-100 text-xs font-medium text-ink-700">
          <span
            className={`w-2 h-2 rounded-full ${
              CATEGORY_DOT[activeTopic.category] || 'bg-sky-400'
            }`}
          />
          <span>{activeTopic.category}</span>
          <span className="text-ink-400">·</span>
          <span className="text-ink-500">
            {activeTopic.source === 'ai' ? 'AI Prompt' : 'Ready to Speak'}
          </span>
        </div>

        <h1 className="font-display text-5xl sm:text-6xl font-bold tracking-[-0.035em] text-ink-900 leading-[1.04]">
          Hello, {userName}.
        </h1>

        <p className="text-lg sm:text-2xl text-ink-700 font-medium leading-relaxed max-w-lg mx-auto">
          “{activeTopic.topic}”
        </p>

        {activeTopic.tip && (
          <p className="text-sm text-ink-500 max-w-md mx-auto leading-relaxed">
            {activeTopic.tip}
          </p>
        )}

        {/* Springy Animated Pill CTAs */}
        <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={launchTopic}
            className="btn-dark px-7 py-3.5 text-sm sm:text-base inline-flex items-center gap-2 group"
          >
            <span>Start Speaking</span>
            <ArrowRight
              size={16}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </button>

          <button
            type="button"
            onClick={handleGenerateTopic}
            disabled={isGenerating}
            className="btn-soft px-6 py-3.5 text-sm sm:text-base inline-flex items-center gap-2 disabled:opacity-60 group"
          >
            {isGenerating ? (
              <RefreshCw size={16} className="text-coral-500 animate-spin" />
            ) : (
              <Sparkles
                size={16}
                className="text-coral-500 transition-transform duration-200 group-hover:rotate-12"
              />
            )}
            <span>{isGenerating ? 'Shuffling...' : 'Shuffle AI Topic'}</span>
          </button>
        </div>

        {/* Next-Page Link for Timers & All Topics (no scrolling on Home) */}
        <div className="pt-2">
          <button
            type="button"
            onClick={onOpenBrowser}
            className="btn-spring inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-ink-500 hover:text-ink-900 hover:bg-surface-100 group"
          >
            <SlidersHorizontal size={14} className="text-sky-500" />
            <span>
              Browse all topics &amp; timers ({prepTime}s prep · {speakLabel} speak)
            </span>
            <ArrowRight
              size={13}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </button>
        </div>
      </div>
    </section>
  );
}
