import React, { useState, useEffect } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, RefreshCw } from 'lucide-react';
import { apiUrl } from '../config/api';
import {
  TOPIC_CATEGORIES,
  CURATED_TOPICS,
  pickRandomLocalTopic,
} from '../data/topics';

const PAGE_SIZE = 8;

function SubtleStageAccents() {
  return (
    <div className="pointer-events-none hidden xl:block absolute inset-0 max-w-7xl mx-auto select-none">
      {/* Left Hot Magenta accent */}
      <svg
        viewBox="0 0 110 110"
        className="absolute left-6 top-1/3 w-20 h-20 opacity-90 animate-float-slow drop-shadow-[0_12px_24px_rgba(232,63,111,0.24)]"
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

      {/* Right Sunset Gold accent */}
      <svg
        viewBox="0 0 56 56"
        className="absolute right-8 top-1/3 w-16 h-16 opacity-90 animate-float-reverse drop-shadow-[0_12px_24px_rgba(255,191,0,0.25)]"
      >
        <circle cx="28" cy="28" r="24" fill="#FFBF00" />
        <path
          d="M21 29v-2M25.5 33V23M30.5 35V21M35 30v-4"
          stroke="#18121E"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute right-16 bottom-1/4 w-7 h-7 rounded-full border-[5px] border-[#E83F6F]/85 animate-float-slow" />
    </div>
  );
}

export default function TopicBrowserScreen({
  prepTime = 60,
  speakTime = 60,
  onSelect,
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [page, setPage] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);

  const filteredTopics =
    selectedCategory === 'All'
      ? CURATED_TOPICS
      : CURATED_TOPICS.filter((item) => item.category === selectedCategory);

  const totalPages = Math.max(1, Math.ceil(filteredTopics.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visibleTopics = filteredTopics.slice(
    safePage * PAGE_SIZE,
    safePage * PAGE_SIZE + PAGE_SIZE
  );

  useEffect(() => {
    setPage(0);
  }, [selectedCategory]);

  const launchTopic = (item) => {
    onSelect(item.topic, {
      prepTime,
      speakTime,
      meta: {
        category: item.category,
        tip: item.tip,
        source: item.source || 'curated',
      },
    });
  };

  const handleGenerateAndLaunch = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch(apiUrl('/api/topic'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: selectedCategory,
          difficulty: 'Medium',
          excludeTopics: [],
        }),
      });
      if (!response.ok) throw new Error('Topic generation failed');
      const data = await response.json();
      launchTopic(data);
    } catch {
      const fallback = pickRandomLocalTopic(selectedCategory);
      launchTopic(fallback);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <section className="relative flex-grow flex flex-col items-center justify-center -mt-20 pt-24 pb-10 px-5 sm:px-8 animate-fade-in-up overflow-hidden">
      <SubtleStageAccents />

      <div className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center space-y-6">
        {/* Centered Header Stack matching "Hello, Aditya." */}
        <div className="text-center space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-[#261C2E]/90 border border-[#18121E]/[0.06] dark:border-[#F8F4F9]/10 backdrop-blur-md text-xs font-medium text-[#18121E] dark:text-[#F8F4F9] shadow-sm">
            <span className="w-2 h-2 rounded-full bg-gradient-to-r from-[#E83F6F] to-[#FFBF00]" />
            <span>{selectedCategory}</span>
            <span className="text-[#9B8CA8] dark:text-[#F8F4F9]/40">·</span>
            <span className="text-[#6D5E79] dark:text-[#F8F4F9]/75">
              {filteredTopics.length} prompts
            </span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.035em] text-[#18121E] dark:text-[#F8F4F9] leading-[1.06]">
            Explore Topics.
          </h1>

          <p className="text-sm sm:text-base text-[#6D5E79] dark:text-[#F8F4F9]/70 max-w-xl mx-auto">
            Tap any conversation starter below, or let AI spark a fresh one.
          </p>

          <div className="pt-1">
            <button
              type="button"
              onClick={handleGenerateAndLaunch}
              disabled={isGenerating}
              className="btn-dark px-6 py-3 text-sm sm:text-base inline-flex items-center gap-2 disabled:opacity-60 group"
            >
              {isGenerating ? (
                <RefreshCw size={15} className="animate-spin" />
              ) : (
                <Sparkles
                  size={15}
                  className="text-[#FFBF00] transition-transform duration-200 group-hover:rotate-12"
                />
              )}
              <span>
                {isGenerating
                  ? 'Creating...'
                  : `Generate ${selectedCategory === 'All' ? 'AI' : selectedCategory} Topic`}
              </span>
            </button>
          </div>
        </div>

        {/* Clean Category Filter Pills in Sunset Gold & Magenta */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {TOPIC_CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`btn-spring px-4 py-2 rounded-full text-xs sm:text-sm font-medium ${
                  isSelected
                    ? 'bg-[#FFBF00] text-[#18121E] font-semibold shadow-[0_8px_20px_rgba(255,191,0,0.28)]'
                    : 'bg-white/80 dark:bg-[#261C2E]/85 backdrop-blur-md text-[#3B2E46] dark:text-[#F8F4F9]/85 hover:bg-white dark:hover:bg-[#32253C] border border-[#18121E]/[0.06] dark:border-[#F8F4F9]/10 shadow-sm'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Clean Symmetrical 2-Column Muted Eggplant / Warm Pearl Prompt Cards */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
          {visibleTopics.map((item, idx) => (
            <button
              key={`${item.category}-${safePage}-${idx}`}
              type="button"
              onClick={() => launchTopic(item)}
              className="btn-spring group soft-panel flex items-center justify-between gap-3.5 px-5 py-4 rounded-2xl hover:border-[#E83F6F]/45 dark:hover:border-[#E83F6F]/45 hover:bg-gradient-to-r hover:from-[#FCE7EE]/70 hover:to-[#FFF6D6]/60 dark:hover:from-[#E83F6F]/15 dark:hover:to-[#FFBF00]/10 text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-2 h-2 rounded-full bg-gradient-to-br from-[#E83F6F] to-[#FFBF00] shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-medium text-[#18121E] dark:text-[#F8F4F9] leading-snug">
                    {item.topic}
                  </p>
                  <p className="text-xs text-[#6D5E79] dark:text-[#F8F4F9]/60 mt-0.5">
                    {item.category}
                  </p>
                </div>
              </div>

              <ArrowRight
                size={16}
                className="text-[#9B8CA8] dark:text-[#F8F4F9]/45 group-hover:text-[#E83F6F] dark:group-hover:text-[#FFBF00] group-hover:translate-x-1 transition-all shrink-0"
              />
            </button>
          ))}
        </div>

        {/* Compact Pagination When Category Has > 8 Topics */}
        {totalPages > 1 && (
          <div className="inline-flex items-center gap-2 bg-white/80 dark:bg-[#261C2E]/90 border border-[#18121E]/[0.06] dark:border-[#F8F4F9]/10 backdrop-blur-md px-2.5 py-1.5 rounded-full shadow-sm">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={safePage === 0}
              aria-label="Previous prompt page"
              className="btn-spring p-1.5 rounded-full text-[#3B2E46] dark:text-[#F8F4F9] hover:bg-[#F1EAF5] dark:hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={16} />
            </button>

            <div className="flex items-center gap-1.5 px-1">
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPage(idx)}
                  aria-label={`Prompt page ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    safePage === idx
                      ? 'w-5 bg-[#E83F6F]'
                      : 'w-2 bg-[#9B8CA8]/50 dark:bg-[#F8F4F9]/30 hover:bg-[#FFBF00]'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={safePage >= totalPages - 1}
              aria-label="Next prompt page"
              className="btn-spring p-1.5 rounded-full text-[#3B2E46] dark:text-[#F8F4F9] hover:bg-[#F1EAF5] dark:hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
