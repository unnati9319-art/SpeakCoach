import React, { useState, useEffect, useRef } from 'react';
import { Lightbulb, ArrowLeft, Play } from 'lucide-react';
import SpeakTimerPicker from './SpeakTimerPicker';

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
  speakTime = 60,
  onChangeSpeakTime,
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
    <div className="flex-grow flex items-center justify-center animate-fade-in-up -mt-6 py-3">
      <div className="w-full max-w-3xl mx-auto space-y-4">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 dark:bg-[#261C2E]/90 border border-[#18121E]/[0.06] dark:border-[#F8F4F9]/10 backdrop-blur-md shadow-sm text-xs font-medium text-[#18121E] dark:text-[#F8F4F9]">
            <span className="w-2 h-2 rounded-full bg-gradient-to-r from-[#E83F6F] to-[#FFBF00]" />
            <span>Prepare</span>
            {topicMeta?.category && (
              <>
                <span className="text-[#9B8CA8] dark:text-[#F8F4F9]/40">·</span>
                <span className="text-[#6D5E79] dark:text-[#F8F4F9]/75">{topicMeta.category}</span>
              </>
            )}
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.035em] text-[#18121E] dark:text-[#F8F4F9] leading-tight">
            “{topic}”
          </h1>

          {topicMeta?.tip && (
            <p className="text-sm sm:text-base text-[#6D5E79] dark:text-[#F8F4F9]/75 max-w-lg mx-auto inline-flex items-center justify-center gap-2">
              <Lightbulb size={15} className="text-[#FFBF00] shrink-0" />
              <span>{topicMeta.tip}</span>
            </p>
          )}
        </div>

        {/* Sunset Gold & Magenta Gradient Progress Track + Timer */}
        <div className="max-w-md mx-auto space-y-2.5">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium text-[#6D5E79] dark:text-[#F8F4F9]/65">
              Recording begins when timer ends
            </span>
            <span
              className={`text-3xl font-mono font-semibold tabular-nums ${
                isUrgent ? 'text-[#E83F6F]' : 'text-[#18121E] dark:text-[#FFBF00]'
              }`}
            >
              {formatClock(timeLeft)}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-white/75 dark:bg-[#261C2E] backdrop-blur-sm overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ease-linear ${
                isUrgent ? 'bg-[#E83F6F]' : 'bg-gradient-to-r from-[#E83F6F] to-[#FFBF00]'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Adjustable Speak Goal Timer (1-20 min) */}
        <SpeakTimerPicker
          speakTime={speakTime}
          onChangeSpeakTime={onChangeSpeakTime}
          variant="compact"
        />

        {/* Frosted Muted Eggplant / Warm Pearl Cue Notes Pad */}
        <div className="soft-panel rounded-3xl p-5 sm:p-6 space-y-3 relative overflow-hidden">
          <div className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-[#E83F6F]/12 blur-2xl" />
          <div className="flex items-center justify-between text-xs text-[#6D5E79] dark:text-[#F8F4F9]/65 relative z-10">
            <span className="font-semibold text-[#18121E] dark:text-[#F8F4F9]">
              Quick Notes (optional)
            </span>
            <span>Visible while you speak</span>
          </div>
          <textarea
            value={prepNotes}
            onChange={(e) => setPrepNotes(e.target.value)}
            rows={3}
            placeholder={'Point: Your main thought in 1 sentence\nReason & Example: One concrete story\nWrap: Closing line'}
            className="relative z-10 w-full bg-transparent text-[#18121E] dark:text-[#F8F4F9] placeholder-[#9B8CA8] dark:placeholder-[#F8F4F9]/40 outline-none text-sm sm:text-base leading-relaxed resize-none"
            autoFocus
          />
        </div>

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
