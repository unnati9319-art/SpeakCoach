import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  RefreshCw,
  MessageSquarePlus,
} from 'lucide-react';
import { apiUrl } from '../config/api';
import {
  TOPIC_CATEGORIES,
  CURATED_TOPICS,
  pickRandomLocalTopic,
} from '../data/topics';

const PAGE_SIZE = 8;

const CATEGORY_ACCENTS = {
  All: 'bg-gradient-to-r from-[#8B5CF6] to-[#E83F6F]',
  Impromptu: 'bg-[#E83F6F]',
  Interview: 'bg-[#8B5CF6]',
  Storytelling: 'bg-[#F97316]',
  Opinion: 'bg-[#FFBF00]',
  'Explain Simply': 'bg-[#FB7185]',
};

export default function TopicBrowserScreen({
  prepTime = 60,
  speakTime = 60,
  onSelect,
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [customTopic, setCustomTopic] = useState('');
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

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    const cleaned = customTopic.trim();
    if (!cleaned) return;
    launchTopic({
      topic: cleaned,
      category: 'Custom',
      tip: 'Open clearly with your point, back it up with one story, and finish smoothly.',
      source: 'custom',
    });
  };

  return (
    <section className="relative flex-grow flex flex-col items-center justify-center -mt-20 pt-24 pb-10 px-5 sm:px-10 animate-fade-in-up overflow-hidden">
      <div className="relative z-10 w-full max-w-5xl mx-auto space-y-7">
        {/* Editorial Header Row + Custom Topic Launcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-wider text-[#7C3AED] dark:text-[#C4B5FD]">
              {selectedCategory} · {filteredTopics.length} prompts
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.035em] text-[#18121E] dark:text-[#FFF9F5] leading-[1.06]">
              Explore Conversations.
            </h1>
            <p className="text-sm sm:text-base text-[#5E4D6E] dark:text-[#B8A9C9]">
              Tap any idea to begin, write your own, or let AI craft one.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGenerateAndLaunch}
            disabled={isGenerating}
            className="btn-dark px-6 py-3 text-sm sm:text-base inline-flex items-center gap-2 disabled:opacity-60 self-start md:self-auto group shrink-0"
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
                : `AI ${selectedCategory === 'All' ? 'Surprise' : selectedCategory} Topic`}
            </span>
          </button>
        </div>

        {/* Custom Topic Input + Category Collection Pills */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {TOPIC_CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`btn-spring inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium ${
                    isSelected
                      ? 'bg-[#18121E] text-[#FFF9F5] dark:bg-[#FFF9F5] dark:text-[#18121E] shadow-sm'
                      : 'bg-[#18121E]/[0.05] dark:bg-white/[0.06] text-[#5E4D6E] dark:text-[#B8A9C9] hover:text-[#18121E] dark:hover:text-[#FFF9F5]'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      CATEGORY_ACCENTS[category] || CATEGORY_ACCENTS.All
                    }`}
                  />
                  <span>{category}</span>
                </button>
              );
            })}
          </div>

          <form
            onSubmit={handleCustomSubmit}
            className="flex items-center gap-2 bg-white/75 dark:bg-[#241A2E]/80 backdrop-blur-md p-1 rounded-full shadow-[0_6px_22px_rgba(24,18,30,0.04)] focus-within:ring-2 focus-within:ring-[#8B5CF6]/40 w-full lg:w-80 shrink-0"
          >
            <MessageSquarePlus size={15} className="text-[#E83F6F] ml-3 shrink-0" />
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="Write custom topic..."
              className="flex-grow min-w-0 py-2 bg-transparent text-xs sm:text-sm text-[#18121E] dark:text-[#FFF9F5] placeholder-[#9886AA] outline-none"
            />
            <button
              type="submit"
              disabled={!customTopic.trim()}
              className="btn-spring px-3.5 py-1.5 rounded-full bg-[#18121E] dark:bg-[#FFF9F5] text-[#FFF9F5] dark:text-[#18121E] text-xs font-semibold shrink-0 disabled:opacity-35"
            >
              Start
            </button>
          </form>
        </div>

        {/* Open 2-Column Editorial Topic Rows — Avoid Box Walls & Repetitive Borders */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 divide-y divide-[#18121E]/[0.07] dark:divide-white/[0.08] md:divide-y-0">
          {visibleTopics.map((item, idx) => (
            <button
              key={`${item.category}-${safePage}-${idx}`}
              type="button"
              onClick={() => launchTopic(item)}
              className="group flex items-center justify-between gap-4 py-4 px-3 -mx-3 rounded-2xl md:border-b md:border-[#18121E]/[0.07] md:dark:border-white/[0.08] hover:bg-gradient-to-r hover:from-[#8B5CF6]/[0.08] hover:to-[#E83F6F]/[0.05] text-left transition-all"
            >
              <div className="flex items-start gap-3 min-w-0">
                <span
                  className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                    CATEGORY_ACCENTS[item.category] || CATEGORY_ACCENTS.All
                  }`}
                />
                <div className="min-w-0">
                  <p className="font-display text-base sm:text-lg font-semibold text-[#18121E] dark:text-[#FFF9F5] group-hover:text-[#7C3AED] dark:group-hover:text-[#FFBF00] leading-snug transition-colors">
                    {item.topic}
                  </p>
                  <p className="text-xs text-[#8D7B9E] dark:text-[#B8A9C9]/70 mt-1 line-clamp-1">
                    {item.category} · {item.tip}
                  </p>
                </div>
              </div>

              <ArrowRight
                size={16}
                className="text-[#9886AA] dark:text-[#B8A9C9]/50 group-hover:text-[#E83F6F] dark:group-hover:text-[#FFBF00] group-hover:translate-x-1 transition-all shrink-0"
              />
            </button>
          ))}
        </div>

        {/* Clean Borderless Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center pt-1">
            <div className="inline-flex items-center gap-2 bg-[#18121E]/[0.05] dark:bg-white/[0.07] px-2.5 py-1.5 rounded-full">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={safePage === 0}
                aria-label="Previous prompt page"
                className="btn-spring p-1.5 rounded-full text-[#3D2F4C] dark:text-[#FFF9F5] hover:bg-white/60 dark:hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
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
                        ? 'w-5 bg-gradient-to-r from-[#8B5CF6] to-[#E83F6F]'
                        : 'w-2 bg-[#9886AA]/45 dark:bg-white/25 hover:bg-[#FFBF00]'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={safePage >= totalPages - 1}
                aria-label="Next prompt page"
                className="btn-spring p-1.5 rounded-full text-[#3D2F4C] dark:text-[#FFF9F5] hover:bg-white/60 dark:hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
