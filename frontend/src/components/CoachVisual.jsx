import React from 'react';

/**
 * Friendly expressive AI Speaking Coach visual companion.
 * Supports hero showcase mode and live microphone-reactive speaking mode.
 */
export default function CoachVisual({
  mode = 'hero',
  isListening = false,
  isPreparing = false,
  energy = 0,
}) {
  const isLive = mode === 'live';
  const clampedEnergy = Math.max(0, Math.min(1, energy));
  const orbScale = isLive
    ? isListening
      ? 1 + clampedEnergy * 0.14
      : 0.96
    : 1;

  if (isLive) {
    return (
      <div className="relative flex items-center justify-center w-44 h-44 sm:w-52 sm:h-52 mx-auto select-none">
        {/* Soft pulsing outer acoustic halos */}
        <div
          className={`absolute inset-0 rounded-full transition-transform duration-300 blur-xl ${
            isListening
              ? 'bg-gradient-to-tr from-[#8B5CF6]/40 via-[#E83F6F]/40 to-[#FFBF00]/35 animate-pulse'
              : 'bg-gradient-to-tr from-[#8B5CF6]/20 to-[#E83F6F]/20'
          }`}
          style={{ transform: `scale(${1.05 + clampedEnergy * 0.25})` }}
        />

        <div
          className={`absolute inset-3 rounded-full border border-[#E83F6F]/25 dark:border-[#FFBF00]/25 transition-transform duration-200 ${
            isListening ? 'opacity-100' : 'opacity-40'
          }`}
          style={{ transform: `scale(${1 + clampedEnergy * 0.16})` }}
        />

        {/* Expressive central companion face */}
        <div
          className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-[44%] flex flex-col items-center justify-center shadow-[0_20px_50px_rgba(232,63,111,0.34)] transition-transform duration-150"
          style={{
            transform: `scale(${orbScale})`,
            background: 'linear-gradient(135deg, #8B5CF6 0%, #E83F6F 56%, #FF9F43 100%)',
          }}
        >
          {/* Friendly eyes */}
          <div className="flex items-center gap-5 mb-2.5">
            <span className="w-2.5 h-3.5 rounded-full bg-[#FFF9F5] transition-transform" />
            <span className="w-2.5 h-3.5 rounded-full bg-[#FFF9F5] transition-transform" />
          </div>
          {/* Responsive mouth / listening wave */}
          {isPreparing ? (
            <span className="w-3 h-3 rounded-full bg-[#FFF9F5]/85 animate-pulse" />
          ) : isListening ? (
            <svg viewBox="0 0 38 14" className="w-9 h-3.5">
              <path
                d="M4 6c4 6 26 6 30 0"
                stroke="#FFF9F5"
                strokeWidth="3.2"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          ) : (
            <span className="w-5 h-1 rounded-full bg-[#FFF9F5]/85" />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-[380px] h-[220px] sm:h-[300px] lg:h-[340px] mx-auto flex items-center justify-center select-none">
      {/* Ambient floating violet/coral/peach aura without box edges */}
      <div className="pointer-events-none absolute w-56 h-56 sm:w-72 sm:h-72 rounded-full bg-gradient-to-tr from-[#8B5CF6]/25 via-[#E83F6F]/22 to-[#FDBA74]/30 blur-3xl animate-aurora-drift" />

      {/* Organic acoustic rings */}
      <div className="pointer-events-none absolute w-44 h-44 sm:w-60 sm:h-60 rounded-full border border-[#8B5CF6]/20 dark:border-[#C4B5FD]/15 animate-pulse" />
      <div className="pointer-events-none absolute w-56 h-56 sm:w-76 sm:h-76 rounded-full border border-[#E83F6F]/15 dark:border-[#FB7185]/15" />

      {/* Expressive AI Coach Character */}
      <div
        className="relative z-10 w-28 h-28 sm:w-36 sm:h-36 lg:w-44 lg:h-44 rounded-[42%] flex flex-col items-center justify-center shadow-[0_24px_60px_rgba(232,63,111,0.34)] animate-float-slow"
        style={{
          background: 'linear-gradient(135deg, #8B5CF6 0%, #E83F6F 55%, #FFAD5C 100%)',
        }}
      >
        {/* Warm playful eyes */}
        <div className="flex items-center gap-4 sm:gap-6 mb-2 sm:mb-3">
          <div className="w-2.5 h-3 sm:w-3 sm:h-4 rounded-full bg-[#FFF9F5] relative">
            <span className="absolute top-0.5 right-0.5 w-1 h-1 rounded-full bg-[#18121E]/25" />
          </div>
          <div className="w-2.5 h-3 sm:w-3 sm:h-4 rounded-full bg-[#FFF9F5] relative">
            <span className="absolute top-0.5 right-0.5 w-1 h-1 rounded-full bg-[#18121E]/25" />
          </div>
        </div>
        {/* Encouraging smile */}
        <svg viewBox="0 0 42 16" className="w-8 h-3 sm:w-10 sm:h-4">
          <path
            d="M5 5c5 8 27 8 32 0"
            stroke="#FFF9F5"
            strokeWidth="3.6"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
        {/* Subtle blush accent */}
        <div className="flex items-center justify-between w-16 sm:w-24 -mt-2 sm:-mt-3 opacity-45">
          <span className="w-2.5 h-1.5 sm:w-3.5 sm:h-2 rounded-full bg-[#FFF9F5]" />
          <span className="w-2.5 h-1.5 sm:w-3.5 sm:h-2 rounded-full bg-[#FFF9F5]" />
        </div>
      </div>

      {/* Floating conversational bubble 1 (Top-left) */}
      <div className="absolute top-1 left-2 sm:top-4 sm:-left-4 z-20 px-3 py-2 sm:px-4 sm:py-2.5 rounded-2xl rounded-bl-sm bg-white/85 dark:bg-[#241A2E]/90 backdrop-blur-md shadow-[0_12px_30px_rgba(24,18,30,0.09)] dark:shadow-[0_12px_30px_rgba(0,0,0,0.45)] animate-float-reverse max-w-[175px] sm:max-w-[210px]">
        <p className="text-[11px] sm:text-xs font-medium text-[#18121E] dark:text-[#FFF9F5] leading-snug">
          “Tell me about a trip that surprised you!”
        </p>
      </div>

      {/* Floating conversational feedback pill (Bottom-right) */}
      <div className="absolute bottom-2 right-2 sm:bottom-5 sm:-right-4 z-20 px-3 py-2 sm:px-4 sm:py-2.5 rounded-2xl rounded-tr-sm bg-[#18121E] dark:bg-[#FFF9F5] text-[#FFF9F5] dark:text-[#18121E] shadow-[0_14px_34px_rgba(24,18,30,0.22)] animate-float-slow flex items-center gap-2 sm:gap-2.5">
        <span className="flex items-end gap-0.5 h-3.5" aria-hidden="true">
          <span className="w-1 h-2 rounded-full bg-[#8B5CF6] animate-pulse" />
          <span className="w-1 h-3.5 rounded-full bg-[#E83F6F] animate-pulse" />
          <span className="w-1 h-2.5 rounded-full bg-[#FFBF00] animate-pulse" />
        </span>
        <span className="text-[11px] sm:text-xs font-mono font-semibold whitespace-nowrap">
          132 WPM · Smooth flow
        </span>
      </div>

      {/* Playful floating orb accent */}
      <div className="hidden sm:block absolute bottom-12 left-4 w-5 h-5 rounded-full bg-gradient-to-br from-[#FDBA74] to-[#E83F6F] opacity-85 animate-float-reverse" />
    </div>
  );
}
