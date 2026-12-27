import React, { useState } from 'react';
import { Sparkles, RefreshCw, ArrowRight, SlidersHorizontal } from 'lucide-react';
import { apiUrl } from '../config/api';
import { CURATED_TOPICS, pickRandomLocalTopic } from '../data/topics';
import SpeakTimerPicker from './SpeakTimerPicker';

function FloatingStageDecor() {
  return (
    <>
      {/* Left Playful Vector Shapes (Hot Magenta + Sunset Gold palette) */}
      <div className="pointer-events-none hidden md:block absolute left-0 lg:left-4 xl:left-8 top-1/2 -translate-y-1/2 w-40 lg:w-52 h-64 select-none">
        <div className="absolute left-8 top-6 w-24 lg:w-28 h-24 lg:h-28 rounded-full bg-white/55 dark:bg-[#261C2E]/80 backdrop-blur-sm animate-float-reverse" />
        <svg
          viewBox="0 0 110 110"
          className="absolute left-2 lg:left-4 top-12 w-24 lg:w-28 h-24 lg:h-28 animate-float-slow drop-shadow-[0_12px_24px_rgba(232,63,111,0.28)]"
        >
          <rect x="14" y="16" width="76" height="72" rx="26" fill="#E83F6F" />
          <circle cx="42" cy="49" r="5" fill="#F8F4F9" />
          <circle cx="62" cy="49" r="5" fill="#F8F4F9" />
          <path
            d="M44 62c4 5 12 5 16 0"
            stroke="#F8F4F9"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
        <div className="absolute left-24 lg:left-28 top-44 w-5 lg:w-6 h-5 lg:h-6 rounded-full bg-[#FFBF00] shadow-[0_0_16px_rgba(255,191,0,0.45)] animate-float-slow" />
      </div>

      {/* Right Playful Vector Shapes */}
      <div className="pointer-events-none hidden md:block absolute right-0 lg:right-4 xl:right-8 top-1/2 -translate-y-1/2 w-40 lg:w-52 h-64 select-none">
        <div className="absolute right-8 top-10 w-20 lg:w-24 h-20 lg:h-24 rounded-full bg-white/55 dark:bg-[#261C2E]/80 backdrop-blur-sm animate-float-slow" />
        <svg
          viewBox="0 0 56 56"
          className="absolute right-12 lg:right-14 top-20 w-14 lg:w-16 h-14 lg:h-16 animate-float-reverse drop-shadow-[0_12px_24px_rgba(255,191,0,0.28)]"
        >
          <circle cx="28" cy="28" r="24" fill="#FFBF00" />
          <path
            d="M21 29v-2M25.5 33V23M30.5 35V21M35 30v-4"
            stroke="#18121E"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute right-4 lg:right-6 top-44 w-7 lg:w-8 h-7 lg:h-8 rounded-full border-[5px] border-[#E83F6F] animate-float-slow" />
      </div>
    </>
  );
}

export default function TopicSelectionScreen({
  userName,
  prepTime = 60,
  speakTime = 60,
  onChangeSpeakTime,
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

  return (
    <section className="relative flex-grow flex flex-col items-center justify-center text-center -mt-20 pt-24 pb-8 px-5 sm:px-8 animate-fade-in-up overflow-hidden">
      <div className="pointer-events-none absolute inset-0 max-w-6xl mx-auto">
        <FloatingStageDecor />
      </div>

      <div className="relative z-10 max-w-xl mx-auto px-4 space-y-5">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-[#261C2E]/90 border border-[#18121E]/[0.06] dark:border-[#F8F4F9]/10 backdrop-blur-md shadow-sm text-xs font-medium text-[#18121E] dark:text-[#F8F4F9]">
          <span className="w-2 h-2 rounded-full bg-gradient-to-r from-[#E83F6F] to-[#FFBF00]" />
          <span>{activeTopic.category}</span>
          <span className="text-[#9B8CA8] dark:text-[#F8F4F9]/40">·</span>
          <span className="text-[#6D5E79] dark:text-[#F8F4F9]/75">
            {activeTopic.source === 'ai' ? 'AI Prompt' : 'Ready to Speak'}
          </span>
        </div>

        <h1 className="font-display text-5xl sm:text-6xl font-bold tracking-[-0.035em] text-[#18121E] dark:text-[#F8F4F9] leading-[1.04]">
          Hello, {userName}.
        </h1>

        <p className="text-lg sm:text-2xl text-[#3B2E46] dark:text-[#F8F4F9]/90 font-medium leading-relaxed max-w-lg mx-auto">
          “{activeTopic.topic}”
        </p>

        {activeTopic.tip && (
          <p className="text-sm text-[#6D5E79] dark:text-[#F8F4F9]/70 max-w-md mx-auto leading-relaxed">
            {activeTopic.tip}
          </p>
        )}

        {/* Speaker Timer Selector (1 to 20 minutes) */}
        <div className="pt-1">
          <SpeakTimerPicker
            speakTime={speakTime}
            onChangeSpeakTime={onChangeSpeakTime}
            variant="stage"
          />
        </div>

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
              <RefreshCw size={16} className="text-[#FFBF00] animate-spin" />
            ) : (
              <Sparkles
                size={16}
                className="text-[#FFBF00] transition-transform duration-200 group-hover:rotate-12"
              />
            )}
            <span>{isGenerating ? 'Shuffling...' : 'Shuffle AI Topic'}</span>
          </button>
        </div>

        {/* Highlighted & Animated Browse Topics Button */}
        <div className="pt-3">
          <button
            type="button"
            onClick={onOpenBrowser}
            className="btn-browse-glow inline-flex items-center gap-2.5 px-5 py-2.5 text-xs sm:text-sm group"
          >
            <span className="w-2 h-2 rounded-full bg-[#E83F6F] animate-pulse shrink-0" />
            <SlidersHorizontal
              size={14}
              className="text-[#E83F6F] dark:text-[#FFBF00] transition-transform duration-200 group-hover:rotate-12"
            />
            <span>Browse all topics</span>
            <span className="px-2 py-0.5 rounded-full bg-[#FFBF00] text-[#18121E] text-[11px] font-mono font-semibold">
              {CURATED_TOPICS.length} prompts
            </span>
            <ArrowRight
              size={14}
              className="text-[#E83F6F] dark:text-[#FFBF00] transition-transform duration-200 group-hover:translate-x-1"
            />
          </button>
        </div>
      </div>
    </section>
  );
}
