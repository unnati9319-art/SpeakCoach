import React, { useState, useEffect } from 'react';
import { Clock, Minus, Plus, ChevronDown } from 'lucide-react';

export const MIN_SPEAK_MINUTES = 1;
export const MAX_SPEAK_MINUTES = 20;
export const MIN_SPEAK_SECONDS = MIN_SPEAK_MINUTES * 60;
export const MAX_SPEAK_SECONDS = MAX_SPEAK_MINUTES * 60;
export const SPEAK_PRESET_MINUTES = [1, 3, 5, 10, 15, 20];

/**
 * Clamp a minute value strictly inside the 1 to 20 minute practice window.
 */
export function clampSpeakMinutes(minutes) {
  const parsed = Number(minutes);
  if (!Number.isFinite(parsed)) return MIN_SPEAK_MINUTES;
  return Math.min(MAX_SPEAK_MINUTES, Math.max(MIN_SPEAK_MINUTES, Math.round(parsed)));
}

/**
 * Convert seconds to whole minutes clamped inside [60, 1200] seconds (1 to 20 min).
 */
export function clampSpeakSeconds(seconds) {
  const parsed = Number(seconds);
  if (!Number.isFinite(parsed)) return MIN_SPEAK_SECONDS;
  return clampSpeakMinutes(parsed / 60) * 60;
}

/**
 * Return a concise coaching intent label matching the chosen speaking length.
 */
export function getPracticeFocusLabel(minutes) {
  if (minutes <= 2) return 'Quick warm-up';
  if (minutes <= 5) return 'Structured talk';
  if (minutes <= 12) return 'Deep dive';
  return 'Full keynote';
}

/**
 * Bounded 1 to 20 minute speaker timer selector in border-free Midnight Plum / Violet / Coral style.
 */
export default function SpeakTimerPicker({
  speakTime = MIN_SPEAK_SECONDS,
  onChangeSpeakTime,
  variant = 'compact',
}) {
  const isCompact = variant === 'compact';
  const minutes = clampSpeakMinutes(speakTime / 60);
  const [draftValue, setDraftValue] = useState(String(minutes));
  const [isExpanded, setIsExpanded] = useState(!isCompact);

  useEffect(() => {
    setDraftValue(String(minutes));
  }, [minutes]);

  useEffect(() => {
    setIsExpanded(!isCompact);
  }, [variant, isCompact]);

  const commitMinutes = (nextMinutes) => {
    const clamped = clampSpeakMinutes(nextMinutes);
    setDraftValue(String(clamped));
    onChangeSpeakTime?.(clamped * 60);
  };

  const handleInputChange = (e) => {
    const digitsOnly = e.target.value.replace(/[^\d]/g, '').slice(0, 2);
    if (digitsOnly === '') {
      setDraftValue('');
      return;
    }

    const parsed = Number(digitsOnly);
    if (parsed > MAX_SPEAK_MINUTES) {
      commitMinutes(MAX_SPEAK_MINUTES);
      return;
    }

    setDraftValue(digitsOnly);
    if (parsed >= MIN_SPEAK_MINUTES) {
      onChangeSpeakTime?.(parsed * 60);
    }
  };

  const handleInputBlur = () => {
    commitMinutes(draftValue === '' ? minutes : draftValue);
  };

  const handleInputKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.currentTarget.blur();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      commitMinutes(minutes + 1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      commitMinutes(minutes - 1);
    }
  };

  const sliderProgress =
    ((minutes - MIN_SPEAK_MINUTES) / (MAX_SPEAK_MINUTES - MIN_SPEAK_MINUTES)) * 100;
  const focusLabel = getPracticeFocusLabel(minutes);
  const stepButtonClass = isCompact ? 'w-7 h-7' : 'w-8 h-8';
  const stepIconSize = isCompact ? 13 : 14;

  return (
    <div className={isCompact ? 'w-full max-w-md' : 'w-full max-w-md mx-auto'}>
      <div
        className={`soft-panel text-left transition-all ${
          isCompact ? 'rounded-2xl px-4 py-2.5' : 'rounded-3xl px-5 py-3.5'
        }`}
      >
        <div className="flex items-center justify-between gap-2.5">
          {isCompact ? (
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-expanded={isExpanded}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#5E4D6E] dark:text-[#B8A9C9] hover:text-[#18121E] dark:hover:text-[#FFF9F5] transition-colors"
            >
              <Clock size={14} className="text-[#8B5CF6] dark:text-[#FFBF00] shrink-0" />
              <span className="font-semibold text-[#18121E] dark:text-[#FFF9F5]">Timer</span>
              <span className="hidden sm:inline opacity-45">·</span>
              <span className="hidden sm:inline text-[#8D7B9E] dark:text-[#B8A9C9]/75">
                {focusLabel}
              </span>
              <ChevronDown
                size={14}
                className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
              />
            </button>
          ) : (
            <div className="flex items-center gap-2 min-w-0">
              <Clock size={15} className="text-[#8B5CF6] dark:text-[#FFBF00] shrink-0" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs sm:text-sm font-semibold text-[#18121E] dark:text-[#FFF9F5]">
                    Speak Timer
                  </span>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#8B5CF6]/12 dark:bg-[#FFBF00]/18 text-[#7C3AED] dark:text-[#FFBF00]">
                    {focusLabel}
                  </span>
                </div>
                <p className="text-[11px] text-[#8D7B9E] dark:text-[#B8A9C9]/70">
                  Set {MIN_SPEAK_MINUTES}–{MAX_SPEAK_MINUTES} min goal
                </p>
              </div>
            </div>
          )}

          <div className="inline-flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => commitMinutes(minutes - 1)}
              disabled={minutes <= MIN_SPEAK_MINUTES}
              aria-label="Decrease speaking timer by 1 minute"
              className={`btn-spring ${stepButtonClass} rounded-full inline-flex items-center justify-center bg-[#18121E]/[0.055] dark:bg-white/[0.08] text-[#18121E] dark:text-[#FFF9F5] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#8B5CF6]/18`}
            >
              <Minus size={stepIconSize} />
            </button>

            <label
              className={`inline-flex items-center gap-1 rounded-full bg-[#18121E]/[0.05] dark:bg-[#18121E]/75 font-mono font-semibold text-[#18121E] dark:text-[#FFBF00] focus-within:ring-2 focus-within:ring-[#8B5CF6]/40 ${
                isCompact ? 'px-2.5 py-1 text-xs' : 'px-3 py-1 text-sm'
              }`}
            >
              <input
                type="text"
                inputMode="numeric"
                aria-label="Speaking duration in minutes"
                value={draftValue}
                onChange={handleInputChange}
                onBlur={handleInputBlur}
                onKeyDown={handleInputKeyDown}
                className={`no-spinner bg-transparent text-center outline-none tabular-nums ${
                  isCompact ? 'w-5' : 'w-6'
                }`}
              />
              <span
                className={`font-sans font-medium text-[#5E4D6E] dark:text-[#B8A9C9] ${
                  isCompact ? 'text-[11px]' : 'text-xs'
                }`}
              >
                min
              </span>
            </label>

            <button
              type="button"
              onClick={() => commitMinutes(minutes + 1)}
              disabled={minutes >= MAX_SPEAK_MINUTES}
              aria-label="Increase speaking timer by 1 minute"
              className={`btn-spring ${stepButtonClass} rounded-full inline-flex items-center justify-center bg-[#18121E]/[0.055] dark:bg-white/[0.08] text-[#18121E] dark:text-[#FFF9F5] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#8B5CF6]/18`}
            >
              <Plus size={stepIconSize} />
            </button>
          </div>
        </div>

        {isExpanded && (
          <div className="space-y-2.5 pt-3">
            <div className="flex items-center gap-2.5">
              <span className="text-[11px] font-mono text-[#8D7B9E] dark:text-[#B8A9C9]/60 w-7 text-left shrink-0">
                {MIN_SPEAK_MINUTES}m
              </span>
              <input
                type="range"
                min={MIN_SPEAK_MINUTES}
                max={MAX_SPEAK_MINUTES}
                step={1}
                value={minutes}
                aria-label="Practice speaking duration in minutes (1 to 20)"
                onChange={(e) => commitMinutes(e.target.value)}
                className="speak-range-slider w-full cursor-pointer"
                style={{ '--slider-progress': `${sliderProgress}%` }}
              />
              <span className="text-[11px] font-mono text-[#8D7B9E] dark:text-[#B8A9C9]/60 w-8 text-right shrink-0">
                {MAX_SPEAK_MINUTES}m
              </span>
            </div>

            <div className="flex items-center justify-between gap-1.5">
              {SPEAK_PRESET_MINUTES.map((preset) => {
                const isActive = minutes === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => commitMinutes(preset)}
                    aria-pressed={isActive}
                    className={`btn-spring flex-1 py-1 rounded-full text-xs font-mono font-medium transition-colors ${
                      isActive
                        ? 'bg-gradient-to-r from-[#8B5CF6] to-[#E83F6F] text-[#FFF9F5] shadow-[0_4px_12px_rgba(232,63,111,0.3)]'
                        : 'bg-[#18121E]/[0.05] dark:bg-white/[0.07] text-[#5E4D6E] dark:text-[#B8A9C9] hover:bg-[#8B5CF6]/15 hover:text-[#18121E] dark:hover:text-[#FFF9F5]'
                    }`}
                  >
                    {preset}m
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
