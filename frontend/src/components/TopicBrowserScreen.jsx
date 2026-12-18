import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Clock, Mic, Sparkles, RefreshCw } from 'lucide-react';
import { apiUrl } from '../config/api';
import {
  TOPIC_CATEGORIES,
  DIFFICULTIES,
  CURATED_TOPICS,
  pickRandomLocalTopic,
} from '../data/topics';

const PREP_PRESETS = [0, 30, 60];
const SPEAK_PRESETS = [
  { label: '30s', value: 30 },
  { label: '60s', value: 60 },
  { label: '120s', value: 120 },
  { label: '∞', value: 0 },
];

const CATEGORY_DOT = {
  Impromptu: 'bg-sky-400',
  Interview: 'bg-coral-500',
  Storytelling: 'bg-mint-500',
  Opinion: 'bg-sunny-400',
  'Explain Simply': 'bg-ink-900',
};

export default function TopicBrowserScreen({
  prepTime,
  setPrepTime,
  speakTime,
  setSpeakTime,
  difficulty,
  setDifficulty,
  onSelect,
  onBack,
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isGenerating, setIsGenerating] = useState(false);

  const filteredTopics =
    selectedCategory === 'All'
      ? CURATED_TOPICS
      : CURATED_TOPICS.filter((item) => item.category === selectedCategory);

  const handleTimeChange = (setter, max) => (e) => {
    const parsed = parseInt(e.target.value, 10);
    if (Number.isNaN(parsed)) {
      setter(0);
      return;
    }
    setter(Math.max(0, Math.min(max, parsed)));
  };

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
          difficulty,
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
    <div className="max-w-3xl w-full mx-auto flex flex-col flex-grow animate-fade-in-up space-y-6 pb-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="btn-soft px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5"
        >
          <ArrowLeft size={14} />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={handleGenerateAndLaunch}
          disabled={isGenerating}
          className="btn-dark px-5 py-2.5 text-xs sm:text-sm inline-flex items-center gap-2 disabled:opacity-60 group"
        >
          {isGenerating ? (
            <RefreshCw size={14} className="animate-spin" />
          ) : (
            <Sparkles size={14} className="text-sky-400" />
          )}
          <span>
            {isGenerating
              ? 'Generating...'
              : `Generate ${selectedCategory === 'All' ? 'Random' : selectedCategory} Topic`}
          </span>
        </button>
      </div>

      {/* Heading */}
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-ink-900">
          Topics &amp; Timers
        </h1>
        <p className="text-sm text-ink-500 mt-1">
          Adjust your prep and speaking window, or tap any topic below to start right away.
        </p>
      </div>

      {/* Pill Timers & Difficulty */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="inline-flex items-center gap-1.5 bg-surface-100 px-3.5 py-1.5 rounded-full text-xs">
          <Clock size={13} className="text-sky-500 shrink-0" />
          <span className="text-ink-500 font-medium mr-1">Prep</span>
          {PREP_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setPrepTime(preset)}
              className={`btn-spring px-2.5 py-1 rounded-full font-mono text-xs ${
                prepTime === preset
                  ? 'bg-ink-900 text-white font-semibold'
                  : 'text-ink-700 hover:bg-surface-200'
              }`}
            >
              {preset}s
            </button>
          ))}
          <input
            aria-label="Prep time in seconds"
            type="number"
            min="0"
            max="300"
            value={prepTime}
            onChange={handleTimeChange(setPrepTime, 300)}
            className="w-11 ml-0.5 py-0.5 bg-white rounded-full text-ink-900 text-center text-xs font-mono font-medium outline-none"
          />
        </div>

        <div className="inline-flex items-center gap-1.5 bg-surface-100 px-3.5 py-1.5 rounded-full text-xs">
          <Mic size={13} className="text-coral-500 shrink-0" />
          <span className="text-ink-500 font-medium mr-1">Speak</span>
          {SPEAK_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setSpeakTime(preset.value)}
              className={`btn-spring px-2.5 py-1 rounded-full font-mono text-xs ${
                speakTime === preset.value
                  ? 'bg-ink-900 text-white font-semibold'
                  : 'text-ink-700 hover:bg-surface-200'
              }`}
            >
              {preset.label}
            </button>
          ))}
          <input
            aria-label="Speak time in seconds"
            type="number"
            min="0"
            max="600"
            value={speakTime}
            onChange={handleTimeChange(setSpeakTime, 600)}
            className="w-11 ml-0.5 py-0.5 bg-white rounded-full text-ink-900 text-center text-xs font-mono font-medium outline-none"
          />
        </div>

        <div className="inline-flex items-center gap-1 bg-surface-100 p-1 rounded-full text-xs">
          {DIFFICULTIES.map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setDifficulty(level)}
              className={`btn-spring px-3 py-1 rounded-full font-medium ${
                difficulty === level
                  ? 'bg-white text-ink-900 shadow-sm'
                  : 'text-ink-500 hover:text-ink-900'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {TOPIC_CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setSelectedCategory(category)}
            className={`btn-spring px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium ${
              selectedCategory === category
                ? 'bg-ink-900 text-white'
                : 'bg-surface-100 text-ink-700 hover:bg-surface-200'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Clean Scrollable Topic Rows inside container */}
      <div className="divide-y divide-black/[0.05] overflow-y-auto custom-scrollbar pr-1 flex-grow max-h-[420px]">
        {filteredTopics.map((item, idx) => (
          <button
            key={`${item.category}-${idx}`}
            type="button"
            onClick={() => launchTopic(item)}
            className="w-full group flex items-center justify-between gap-4 py-3.5 px-4 rounded-2xl hover:bg-surface-100 transition-all text-left"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  CATEGORY_DOT[item.category] || 'bg-ink-400'
                }`}
              />
              <span className="text-sm sm:text-base font-medium text-ink-900 truncate">
                {item.topic}
              </span>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span className="text-xs text-ink-400 hidden sm:inline">{item.category}</span>
              <ArrowRight
                size={15}
                className="text-ink-400 group-hover:text-ink-900 group-hover:translate-x-0.5 transition-all"
              />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
