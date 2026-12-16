import React, { useState, useEffect, useRef } from 'react';
import { Lightbulb, ArrowLeft, Play } from 'lucide-react';

export default function PreparationScreen({
  topic,
  topicMeta,
  prepTime,
  prepNotes,
  setPrepNotes,
  onComplete,
  onBack,
}) {
  const [timeLeft, setTimeLeft] = useState(prepTime);
  const onCompleteRef = useRef(onComplete);
  const completedRef = useRef(false);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    completedRef.current = false;
    setTimeLeft(prepTime);

    if (prepTime <= 0) {
      completedRef.current = true;
      onCompleteRef.current();
      return undefined;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (!completedRef.current) {
            completedRef.current = true;
            queueMicrotask(() => onCompleteRef.current());
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [prepTime]);

  const handleSkip = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  };

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const maxTime = Math.max(prepTime, 1);
  const strokeDashoffset = circumference - (timeLeft / maxTime) * circumference;

  return (
    <div className="flex flex-col items-center justify-between flex-grow animate-fade-in-up space-y-6">
      {/* Topic Header */}
      <div className="text-center w-full space-y-2">
        <div className="flex items-center justify-center gap-2">
          <h2 className="text-xs font-semibold text-primary-400 uppercase tracking-[0.2em]">
            Preparation
          </h2>
          {topicMeta?.category && (
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-dark-800 border border-dark-border text-slate-300">
              {topicMeta.category}
            </span>
          )}
        </div>
        <h3 className="text-2xl md:text-3xl font-bold text-white px-2 leading-tight">
          {topic}
        </h3>
        {topicMeta?.tip && (
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto flex items-center justify-center gap-1.5 pt-1">
            <Lightbulb size={14} className="text-secondary-400 shrink-0" />
            <span>{topicMeta.tip}</span>
          </p>
        )}
      </div>

      {/* Circular Countdown Timer */}
      <div className="relative flex items-center justify-center animate-pulse-glow">
        <svg className="w-36 h-36 transform -rotate-90">
          <circle
            cx="72"
            cy="72"
            r={radius}
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="7"
            fill="transparent"
          />
          <circle
            cx="72"
            cy="72"
            r={radius}
            stroke="url(#prep-gradient)"
            strokeWidth="7"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-linear"
            strokeLinecap="round"
            style={{ filter: 'drop-shadow(0 0 8px rgba(139,92,246,0.5))' }}
          />
          <defs>
            <linearGradient id="prep-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-400">
            {timeLeft}
          </span>
          <span className="text-[10px] uppercase tracking-widest text-slate-500">sec</span>
        </div>
      </div>

      {/* Quick Scratchpad */}
      <div className="w-full max-w-xl space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400 px-1">
          <span className="font-medium text-slate-300">Quick Bullet Notes (optional)</span>
          <span className="text-slate-500">PREP: Point • Reason • Example • Point</span>
        </div>
        <textarea
          value={prepNotes}
          onChange={(e) => setPrepNotes(e.target.value)}
          rows={3}
          placeholder="- Main point&#10;- Supporting example&#10;- Closing thought"
          className="w-full px-4 py-3 bg-dark-900/60 rounded-xl border border-dark-border text-slate-200 placeholder-slate-600 focus:ring-2 focus:ring-primary-500/70 focus:border-primary-500/70 outline-none text-sm leading-relaxed resize-none custom-scrollbar"
        />
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-4 w-full">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white transition-colors px-4 py-2.5"
          >
            <ArrowLeft size={15} />
            <span>Change Topic</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleSkip}
          className="inline-flex items-center gap-2 bg-primary-500 hover:bg-primary-400 text-white text-sm font-semibold px-6 py-3 rounded-xl transition-all hover:shadow-[0_0_20px_rgba(139,92,246,0.35)]"
        >
          <Play size={15} fill="currentColor" />
          <span>Start Speaking Now</span>
        </button>
      </div>
    </div>
  );
}
