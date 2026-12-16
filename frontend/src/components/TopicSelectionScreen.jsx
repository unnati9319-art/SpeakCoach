import React, { useState } from 'react';
import { Sparkles, RefreshCw, ArrowRight, Clock, Mic } from 'lucide-react';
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
  { label: 'No Limit', value: 0 },
];

export default function TopicSelectionScreen({
  userName,
  defaultPrepTime = 60,
  defaultSpeakTime = 60,
  onSelect,
}) {
  const [prepTime, setPrepTime] = useState(defaultPrepTime);
  const [speakTime, setSpeakTime] = useState(defaultSpeakTime);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('Medium');
  const [generatedTopic, setGeneratedTopic] = useState(null);
  const [recentGenerated, setRecentGenerated] = useState([]);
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

  const startTopic = (topic, meta) => {
    onSelect(topic, {
      prepTime,
      speakTime,
      meta,
    });
  };

  const handleGenerateTopic = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch(apiUrl('/api/topic'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: selectedCategory,
          difficulty,
          excludeTopics: recentGenerated,
        }),
      });

      if (!response.ok) {
        throw new Error(`Topic request failed (${response.status})`);
      }

      const data = await response.json();
      setGeneratedTopic(data);
      setRecentGenerated((prev) => [...prev.slice(-14), data.topic]);
    } catch (error) {
      console.warn('Using local curated topic fallback:', error.message);
      const fallback = pickRandomLocalTopic(selectedCategory, recentGenerated);
      setGeneratedTopic(fallback);
      setRecentGenerated((prev) => [...prev.slice(-14), fallback.topic]);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-full animate-fade-in-up space-y-5">
      {/* Header + Timers */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-3xl font-semibold text-white tracking-wide">Hi {userName},</h2>
            <p className="text-slate-400 mt-1 text-base">
              Generate an AI prompt or pick a topic to practice.
            </p>
          </div>
        </div>

        {/* Prep & Speak Timers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex items-center justify-between gap-2 bg-dark-800/60 px-4 py-2.5 rounded-xl border border-dark-border">
            <div className="flex items-center gap-2 text-slate-300 text-sm font-medium">
              <Clock size={16} className="text-primary-400 shrink-0" />
              <span>Prep</span>
            </div>
            <div className="flex items-center gap-1.5">
              {PREP_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setPrepTime(preset)}
                  className={`px-2 py-1 rounded-lg text-xs font-medium transition-colors ${
                    prepTime === preset
                      ? 'bg-primary-500 text-white'
                      : 'bg-dark-900/70 text-slate-400 hover:text-white'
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
                className="w-14 px-2 py-1 bg-dark-900 rounded-lg border border-dark-border text-white focus:ring-2 focus:ring-primary-500 outline-none text-center text-xs font-semibold"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 bg-dark-800/60 px-4 py-2.5 rounded-xl border border-dark-border">
            <div className="flex items-center gap-2 text-slate-300 text-sm font-medium">
              <Mic size={16} className="text-secondary-400 shrink-0" />
              <span>Speak</span>
            </div>
            <div className="flex items-center gap-1.5">
              {SPEAK_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setSpeakTime(preset.value)}
                  className={`px-2 py-1 rounded-lg text-xs font-medium transition-colors ${
                    speakTime === preset.value
                      ? 'bg-secondary-500 text-dark-900 font-semibold'
                      : 'bg-dark-900/70 text-slate-400 hover:text-white'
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
                className="w-14 px-2 py-1 bg-dark-900 rounded-lg border border-dark-border text-white focus:ring-2 focus:ring-secondary-500 outline-none text-center text-xs font-semibold"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Category & Difficulty Controls + Random AI Generator */}
      <div className="bg-dark-800/50 border border-dark-border rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {TOPIC_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                  selectedCategory === category
                    ? 'bg-primary-500/20 text-primary-400 border border-primary-500/50'
                    : 'bg-dark-900/50 text-slate-400 border border-dark-border hover:text-white'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 bg-dark-900/60 p-1 rounded-lg border border-dark-border">
            {DIFFICULTIES.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setDifficulty(level)}
                className={`px-2 py-0.5 rounded-md text-xs font-medium transition-colors ${
                  difficulty === level
                    ? 'bg-dark-700 text-white'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {generatedTopic ? (
          <div className="bg-dark-900/70 border border-primary-500/40 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-primary-500/15 text-primary-400 border border-primary-500/30">
                  {generatedTopic.category}
                </span>
                <span className="text-xs text-slate-500">
                  {generatedTopic.source === 'ai' ? 'AI Generated' : 'Random Pick'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleGenerateTopic}
                disabled={isGenerating}
                className="flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors disabled:opacity-50"
              >
                <RefreshCw size={13} className={isGenerating ? 'animate-spin' : ''} />
                <span>{isGenerating ? 'Generating...' : 'Another'}</span>
              </button>
            </div>

            <p className="text-white text-lg font-medium leading-snug">
              {generatedTopic.topic}
            </p>

            {generatedTopic.tip && (
              <p className="text-xs text-slate-400 leading-relaxed">
                Tip: {generatedTopic.tip}
              </p>
            )}

            <button
              type="button"
              onClick={() =>
                startTopic(generatedTopic.topic, {
                  category: generatedTopic.category,
                  tip: generatedTopic.tip,
                  source: generatedTopic.source,
                })
              }
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-primary-500 hover:bg-primary-400 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all hover:shadow-[0_0_20px_rgba(139,92,246,0.35)]"
            >
              <span>Practice This Topic</span>
              <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleGenerateTopic}
            disabled={isGenerating}
            className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl bg-gradient-to-r from-primary-500/20 to-secondary-500/20 hover:from-primary-500/30 hover:to-secondary-500/30 border border-primary-500/40 text-white font-medium transition-all disabled:opacity-60"
          >
            <Sparkles size={18} className={`text-primary-400 ${isGenerating ? 'animate-pulse' : ''}`} />
            <span>
              {isGenerating
                ? 'Generating a fresh topic...'
                : `Generate Random ${selectedCategory === 'All' ? '' : `${selectedCategory} `}Topic`}
            </span>
          </button>
        )}
      </div>

      {/* Curated Topics List */}
      <div className="flex flex-col flex-grow min-h-0">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-slate-500">
            Or pick from library ({filteredTopics.length})
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-grow overflow-y-auto custom-scrollbar pr-2 max-h-[220px]">
          {filteredTopics.map((item, idx) => (
            <button
              key={`${item.category}-${idx}`}
              type="button"
              onClick={() =>
                startTopic(item.topic, {
                  category: item.category,
                  tip: item.tip,
                  source: 'curated',
                })
              }
              className="group relative text-left p-4 rounded-xl bg-dark-800/40 backdrop-blur-md border border-dark-border hover:border-primary-500/50 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgb(139,92,246,0.12)] flex flex-col justify-between gap-2 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-secondary-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <span className="relative z-10 text-slate-200 font-medium group-hover:text-white leading-snug text-sm transition-colors">
                {item.topic}
              </span>
              <span className="relative z-10 text-[11px] uppercase tracking-wider text-slate-500 group-hover:text-primary-400 transition-colors">
                {item.category}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
