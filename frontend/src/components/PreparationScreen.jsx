import React, { useState, useEffect, useRef } from 'react';
import { Lightbulb, ArrowLeft, Play } from 'lucide-react';

function formatClock(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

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

  const progress = prepTime > 0 ? Math.max(0, Math.min(100, (timeLeft / prepTime) * 100)) : 0;
  const isUrgent = timeLeft <= 10;

  return (
    <div className="flex-grow flex items-center justify-center animate-fade-in-up py-6">
      <div className="w-full max-w-3xl mx-auto space-y-8">
        {/* Centered Open Prompt & Countdown */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-surface-100 text-xs font-medium text-ink-700">
            <span>Prepare</span>
            {topicMeta?.category && (
              <>
                <span className="text-ink-400">·</span>
                <span className="text-ink-500">{topicMeta.category}</span>
              </>
            )}
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-ink-900 leading-tight">
            “{topic}”
          </h1>

          {topicMeta?.tip && (
            <p className="text-sm text-ink-500 max-w-lg mx-auto inline-flex items-center justify-center gap-2">
              <Lightbulb size={15} className="text-sunny-500 shrink-0" />
              <span>{topicMeta.tip}</span>
            </p>
          )}
        </div>

        {/* Clean Progress Track + Timer */}
        <div className="max-w-md mx-auto space-y-2.5">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium text-ink-500">
              Recording begins when timer ends
            </span>
            <span
              className={`text-3xl font-mono font-semibold tabular-nums ${
                isUrgent ? 'text-coral-500' : 'text-ink-900'
              }`}
            >
              {formatClock(timeLeft)}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-surface-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ease-linear ${
                isUrgent ? 'bg-coral-500' : 'bg-sky-500'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Soft Borderless Cue Notes Pad */}
        <div className="soft-panel rounded-3xl p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between text-xs text-ink-500">
            <span className="font-semibold text-ink-900">Quick Notes (optional)</span>
            <span>Visible while you speak</span>
          </div>
          <textarea
            value={prepNotes}
            onChange={(e) => setPrepNotes(e.target.value)}
            rows={4}
            placeholder={'Point: Your main thought in 1 sentence\nReason & Example: One concrete story\nWrap: Closing line'}
            className="w-full bg-transparent text-ink-900 placeholder-ink-400 outline-none text-sm sm:text-base leading-relaxed resize-none"
            autoFocus
          />
        </div>

        {/* Springy Pill Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="btn-soft px-5 py-3 text-sm inline-flex items-center gap-1.5"
            >
              <ArrowLeft size={15} />
              <span>Back</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSkip}
            className="btn-dark px-7 py-3 text-sm sm:text-base inline-flex items-center gap-2"
          >
            <Play size={14} fill="currentColor" />
            <span>Start Speaking Now</span>
          </button>
        </div>
      </div>
    </div>
  );
}
