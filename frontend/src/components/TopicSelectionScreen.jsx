import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  RefreshCw,
  ArrowRight,
  Compass,
  Lightbulb,
  MessageSquarePlus,
} from 'lucide-react';
import { apiUrl } from '../config/api';
import {
  TOPIC_CATEGORIES,
  CURATED_TOPICS,
  pickRandomLocalTopic,
} from '../data/topics';
import SpeakTimerPicker from './SpeakTimerPicker';

const CATEGORY_VIBE_DOTS = {
  All: 'bg-gradient-to-r from-[#8B5CF6] to-[#E83F6F]',
  Impromptu: 'bg-[#E83F6F]',
  Interview: 'bg-[#8B5CF6]',
  Storytelling: 'bg-[#F97316]',
  Opinion: 'bg-[#FFBF00]',
  'Explain Simply': 'bg-[#FB7185]',
};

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
  const [customTopic, setCustomTopic] = useState('');
  const [browseCategory, setBrowseCategory] = useState('All');

  const activeTopic = spotlight || pickRandomLocalTopic('All');

  const categoryQuickList = useMemo(() => {
    const pool =
      browseCategory === 'All'
        ? CURATED_TOPICS
        : CURATED_TOPICS.filter((t) => t.category === browseCategory);
    return pool.slice(0, 3);
  }, [browseCategory]);

  const launchTopic = (topicObj) => {
    onSelect(topicObj.topic, {
      prepTime,
      speakTime,
      meta: {
        category: topicObj.category,
        tip: topicObj.tip,
        source: topicObj.source || 'curated',
      },
    });
  };

  const handleGenerateTopic = async (requestedCategory = browseCategory) => {
    setIsGenerating(true);
    try {
      const response = await fetch(apiUrl('/api/topic'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: requestedCategory,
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
        requestedCategory,
        [activeTopic?.topic, ...recentGenerated].filter(Boolean)
      );
      setSpotlight(fallback);
      setRecentGenerated((prev) => [...prev.slice(-14), fallback.topic]);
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
      tip: 'Speak naturally: open with your main idea, share one concrete example, and wrap up clearly.',
      source: 'custom',
    });
  };

  return (
    <section className="relative flex-grow flex items-center justify-center -mt-20 pt-24 pb-8 px-5 sm:px-10 animate-fade-in-up overflow-hidden">
      <div className="relative z-10 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left: Personal Greeting + Today's Spotlight Prompt + Secondary Timer */}
        <div className="lg:col-span-7 space-y-5 text-center lg:text-left flex flex-col items-center lg:items-start">
          <div className="space-y-2.5">
            <p className="text-sm sm:text-base font-medium text-[#7C3AED] dark:text-[#C4B5FD]">
              Hey {userName}, ready to find your voice today?
            </p>

            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#6C5B7D] dark:text-[#B8A9C9]">
              <span
                className={`w-2 h-2 rounded-full ${
                  CATEGORY_VIBE_DOTS[activeTopic.category] || CATEGORY_VIBE_DOTS.All
                }`}
              />
              <span>{activeTopic.category}</span>
              <span className="opacity-40">·</span>
              <span>{activeTopic.source === 'ai' ? 'AI Prompt' : 'Coach Pick'}</span>
            </div>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.035em] text-[#18121E] dark:text-[#FFF9F5] leading-[1.09] max-w-2xl">
            “{activeTopic.topic}”
          </h1>

          {activeTopic.tip && (
            <p className="text-sm sm:text-base text-[#5E4D6E] dark:text-[#B8A9C9] max-w-lg inline-flex items-start gap-2 leading-relaxed">
              <Lightbulb size={16} className="text-[#F97316] dark:text-[#FFBF00] shrink-0 mt-1" />
              <span>{activeTopic.tip}</span>
            </p>
          )}

          {/* Primary & Secondary Actions */}
          <div className="pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-3">
            <button
              type="button"
              onClick={() => launchTopic(activeTopic)}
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
              onClick={() => handleGenerateTopic(browseCategory)}
              disabled={isGenerating}
              className="btn-soft px-6 py-3.5 text-sm sm:text-base inline-flex items-center gap-2 disabled:opacity-60 group"
            >
              {isGenerating ? (
                <RefreshCw size={16} className="text-[#8B5CF6] dark:text-[#FFBF00] animate-spin" />
              ) : (
                <Sparkles
                  size={16}
                  className="text-[#8B5CF6] dark:text-[#FFBF00] transition-transform duration-200 group-hover:rotate-12"
                />
              )}
              <span>{isGenerating ? 'Thinking...' : 'Shuffle Topic'}</span>
            </button>
          </div>

          {/* Secondary Configuration: Compact Expandable 1-20 min Practice Timer */}
          <div className="w-full flex justify-center lg:justify-start pt-1">
            <SpeakTimerPicker
              speakTime={speakTime}
              onChangeSpeakTime={onChangeSpeakTime}
              variant="compact"
            />
          </div>
        </div>

        {/* Right: Custom Topic Bar + Open Editorial Topic Collection (No Rectangular Card Boxes) */}
        <div className="lg:col-span-5 w-full space-y-6">
          {/* Custom Topic Entry */}
          <div className="space-y-2.5">
            <label
              htmlFor="custom-topic-input"
              className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#6C5B7D] dark:text-[#B8A9C9]"
            >
              <MessageSquarePlus size={14} className="text-[#E83F6F]" />
              <span>What would you like to talk about today?</span>
            </label>

            <form
              onSubmit={handleCustomSubmit}
              className="flex items-center gap-2 bg-white/75 dark:bg-[#241A2E]/80 backdrop-blur-md p-1.5 rounded-full shadow-[0_8px_28px_rgba(24,18,30,0.05)] focus-within:ring-2 focus-within:ring-[#8B5CF6]/40"
            >
              <input
                id="custom-topic-input"
                type="text"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="Write your own topic..."
                className="flex-grow min-w-0 px-4 py-2 bg-transparent text-sm text-[#18121E] dark:text-[#FFF9F5] placeholder-[#9886AA] dark:placeholder-[#B8A9C9]/55 outline-none"
              />
              <button
                type="submit"
                disabled={!customTopic.trim()}
                className="btn-spring px-4 py-2 rounded-full bg-[#18121E] dark:bg-[#FFF9F5] text-[#FFF9F5] dark:text-[#18121E] text-xs font-semibold shrink-0 disabled:opacity-35 disabled:cursor-not-allowed"
              >
                Speak on This
              </button>
            </form>
          </div>

          {/* Interactive Vibe Switcher */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {TOPIC_CATEGORIES.map((category) => {
                const isSelected = browseCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setBrowseCategory(category)}
                    className={`btn-spring inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
                      isSelected
                        ? 'bg-[#18121E] text-[#FFF9F5] dark:bg-[#FFF9F5] dark:text-[#18121E]'
                        : 'bg-[#18121E]/[0.045] dark:bg-white/[0.06] text-[#5E4D6E] dark:text-[#B8A9C9] hover:text-[#18121E] dark:hover:text-[#FFF9F5]'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        CATEGORY_VIBE_DOTS[category] || CATEGORY_VIBE_DOTS.All
                      }`}
                    />
                    <span>{category}</span>
                  </button>
                );
              })}
            </div>

            {/* Open Hairline Prompt List — Zero Boxed Card Borders */}
            <div className="divide-y divide-[#18121E]/[0.07] dark:divide-white/[0.08]">
              {categoryQuickList.map((item) => (
                <button
                  key={item.topic}
                  type="button"
                  onClick={() => launchTopic(item)}
                  className="group w-full py-3.5 px-2 -mx-2 rounded-2xl flex items-center justify-between gap-3 text-left hover:bg-[#8B5CF6]/[0.07] dark:hover:bg-white/[0.05] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm sm:text-base font-medium text-[#18121E] dark:text-[#FFF9F5] group-hover:text-[#7C3AED] dark:group-hover:text-[#FFBF00] transition-colors truncate">
                      {item.topic}
                    </p>
                    <p className="text-xs text-[#8D7B9E] dark:text-[#B8A9C9]/70 mt-0.5">
                      {item.category}
                    </p>
                  </div>
                  <ArrowRight
                    size={15}
                    className="text-[#9886AA] group-hover:text-[#E83F6F] group-hover:translate-x-1 transition-all shrink-0"
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onOpenBrowser}
              className="btn-spring inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#7C3AED] dark:text-[#FFBF00] hover:text-[#E83F6F] pt-1 group"
            >
              <Compass size={15} />
              <span>Explore all {CURATED_TOPICS.length} conversations</span>
              <ArrowRight
                size={14}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
