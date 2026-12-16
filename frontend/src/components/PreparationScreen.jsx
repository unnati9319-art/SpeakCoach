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
          <h2 className="text-xs font-mono font-semibold text-primary-400 uppercase tracking-[0.2em]">
            Preparation
          </h2>
          {topicMeta?.category && (
            <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-md bg-dark-900 border border-dark-border text-raygrey-200">
              {topicMeta.category}
            </span>
          )}
        </div>
        <h3 className="text-2xl md:text-3xl font-semibold tracking-[-0.02em] text-white px-2 leading-tight">
          {topic}
        </h3>
        {topicMeta?.tip && (
          <p className="text-xs sm:text-sm text-raygrey-200 max-w-xl mx-auto flex items-center justify-center gap-1.5 pt-1">
            <Lightbulb size={14} className="text-secondary-500 shrink-0" />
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
            stroke="url(#prep-ray-gradient)"
            strokeWidth="7"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-linear"
            strokeLinecap="round"
            style={{ filter: 'drop-shadow(0 0 10px rgba(255, 99, 99, 0.45))' }}
          />
          <defs>
            <linearGradient id="prep-ray-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ff6363" />
              <stop offset="100%" stopColor="#ffcdcd" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-4xl font-mono font-bold text-white tabular-nums">
            {timeLeft}
          </span>
          <span className="text-[10px] font-mono uppercase tracking-widest text-raygrey-300">
            sec
          </span>
        </div>
      </div>

      {/* Quick Scratchpad */}
      <div className="w-full max-w-xl space-y-2">
        <div className="flex items-center justify-between text-xs text-raygrey-200 px-1">
          <span className="font-medium text-raygrey-100">Quick Bullet Notes (optional)</span>
          <span className="font-mono text-[11px] text-raygrey-300">
            PREP: Point · Reason · Example · Point
          </span>
        </div>
        <textarea
          value={prepNotes}
          onChange={(e) => setPrepNotes(e.target.value)}
          rows={3}
          placeholder="- Main point&#10;- Supporting example&#10;- Closing thought"
          className="w-full px-4 py-3 bg-dark-900/75 rounded-xl border border-dark-border text-white placeholder-raygrey-300 focus:ring-1 focus:ring-primary-500/70 focus:border-primary-500/70 outline-none text-sm leading-relaxed resize-none custom-scrollbar"
        />
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-4 w-full">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-raygrey-200 hover:text-white transition-colors px-4 py-2.5"
          >
            <ArrowLeft size={15} />
            <span>Change Topic</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleSkip}
          className="ray-btn-light inline-flex items-center gap-2 text-sm font-semibold px-6 py-2.5 rounded-xl"
        >
          <Play size={14} fill="currentColor" />
          <span>Start Speaking Now</span>
        </button>
      </div>
    </div>
  );
}
