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
    <div className="flex-grow flex items-center justify-center animate-fade-in-up -mt-8 py-4">
      <div className="w-full max-w-3xl mx-auto space-y-5">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#7C3AED] dark:text-[#C4B5FD]">
            <span className="w-2 h-2 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#E83F6F]" />
            <span>Prepare</span>
            {topicMeta?.category && (
              <>
                <span className="opacity-40">·</span>
                <span className="text-[#5E4D6E] dark:text-[#B8A9C9]">{topicMeta.category}</span>
              </>
            )}
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.035em] text-[#18121E] dark:text-[#FFF9F5] leading-tight">
            “{topic}”
          </h1>

          {topicMeta?.tip && (
            <p className="text-sm sm:text-base text-[#5E4D6E] dark:text-[#B8A9C9] max-w-lg mx-auto flex items-start justify-center gap-2 leading-relaxed">
              <Lightbulb size={16} className="text-[#F97316] dark:text-[#FFBF00] shrink-0 mt-1" />
              <span>{topicMeta.tip}</span>
            </p>
          )}
        </div>

        {/* Sleek Preparation Progress Ribbon */}
        <div className="max-w-md mx-auto space-y-2">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium text-[#6C5B7D] dark:text-[#B8A9C9]">
              Speaking opens automatically in
            </span>
            <span
              className={`text-2xl sm:text-3xl font-mono font-semibold tabular-nums ${
                isUrgent ? 'text-[#E83F6F]' : 'text-[#18121E] dark:text-[#FFBF00]'
              }`}
            >
              {formatClock(timeLeft)}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#18121E]/[0.08] dark:bg-white/[0.1] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ease-linear ${
                isUrgent
                  ? 'bg-[#E83F6F]'
                  : 'bg-gradient-to-r from-[#8B5CF6] via-[#E83F6F] to-[#FFBF00]'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Adjustable Practice Goal (1-20 min) */}
        <div className="flex justify-center">
          <SpeakTimerPicker
            speakTime={speakTime}
            onChangeSpeakTime={onChangeSpeakTime}
            variant="compact"
          />
        </div>

        {/* Open Borderless Scratchpad Surface */}
        <div className="max-w-2xl mx-auto rounded-3xl bg-white/55 dark:bg-[#241A2E]/55 backdrop-blur-md p-5 sm:p-6 space-y-2.5 shadow-[0_10px_32px_rgba(24,18,30,0.04)]">
          <div className="flex items-center justify-between text-xs text-[#6C5B7D] dark:text-[#B8A9C9]">
            <span className="font-semibold text-[#18121E] dark:text-[#FFF9F5]">
              Jot down quick cues (optional)
            </span>
            <span>Stays tucked nearby while you speak</span>
          </div>
          <textarea
            value={prepNotes}
            onChange={(e) => setPrepNotes(e.target.value)}
            rows={3}
            placeholder={'Point: Your main thought in one sentence\nStory: One concrete memory or reason\nClose: Clean takeaway'}
            className="w-full bg-transparent text-[#18121E] dark:text-[#FFF9F5] placeholder-[#9886AA] dark:placeholder-[#B8A9C9]/45 outline-none text-sm sm:text-base leading-relaxed resize-none"
            autoFocus
          />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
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
            className="btn-dark px-7 py-3.5 text-sm sm:text-base inline-flex items-center gap-2"
          >
            <Play size={14} fill="currentColor" />
            <span>Start Speaking Now</span>
          </button>
        </div>
      </div>
    </div>
  );
}
