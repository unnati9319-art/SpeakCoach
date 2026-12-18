import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  RefreshCw,
  RotateCcw,
  AlertCircle,
  Play,
  Pause,
  BookmarkCheck,
  Sparkles,
  ArrowRight,
  Copy,
  Check,
  Volume2,
  Highlighter,
  CheckCircle2,
  Circle,
  MessageSquareText,
} from 'lucide-react';
import { apiUrl } from '../config/api';

const FILLER_HIGHLIGHT_REGEX =
  /(\b(?:you\s+know|i\s+mean|kind\s+of|sort\s+of|u+m+|u+h+|e+r+m*|h+m+|basically|actually|literally)\b)/gi;

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read recorded audio.'));
    reader.readAsDataURL(blob);
  });
}

function formatClock(sec) {
  const safe = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function renderHighlightedTranscript(text, highlightEnabled) {
  if (!text) return 'No speech was detected in this recording.';
  if (!highlightEnabled) return text;
  const parts = String(text).split(FILLER_HIGHLIGHT_REGEX);
  return parts.map((part, idx) => {
    if (idx % 2 === 1) {
      return (
        <mark
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded-md bg-[#FCE7EE] dark:bg-[#E83F6F]/25 text-[#E83F6F] dark:text-[#F15B84] font-semibold"
        >
          {part}
        </mark>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function ScoreCircleRing({ label, score, color, active, onClick }) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(10, Number(score) || 0));
  const offset = circumference - (clamped / 10) * circumference;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`btn-spring group w-36 h-36 sm:w-40 sm:h-40 flex flex-col items-center justify-center rounded-full transition-all shrink-0 ${
        active
          ? 'bg-white/90 dark:bg-[#32253C]/90 shadow-[0_10px_28px_rgba(24,18,30,0.1)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)] ring-1 ring-[#18121E]/[0.08] dark:ring-[#F8F4F9]/15'
          : 'hover:bg-white/60 dark:hover:bg-[#32253C]/45'
      }`}
    >
      <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center">
        <svg viewBox="0 0 96 96" className="w-full h-full -rotate-90">
          <circle
            cx="48"
            cy="48"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="7"
            className="text-[#18121E]/[0.08] dark:text-[#F8F4F9]/10"
          />
          <circle
            cx="48"
            cy="48"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-2xl sm:text-3xl font-bold text-ink-900 dark:text-white leading-none tabular-nums">
            {clamped}
          </span>
          <span className="text-[11px] font-medium text-ink-400 dark:text-zinc-500 mt-0.5">
            / 10
          </span>
        </div>
      </div>
      <span className="text-xs font-semibold text-ink-700 dark:text-zinc-200 mt-1.5 flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
        {label}
      </span>
    </button>
  );
}

function PauseTimelinePlayer({ src, pauses = [], durationHint = 0, jumpRequest }) {
  const audioRef = useRef(null);
  const trackRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(Math.max(1, durationHint || 0));

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(Math.max(1, durationHint || 0));
  }, [src, durationHint]);

  const jumpTo = useCallback(
    async (seconds) => {
      const audio = audioRef.current;
      if (!audio) return;
      const clamped = Math.max(0, Math.min(duration, seconds));
      audio.currentTime = clamped;
      setCurrentTime(clamped);
      if (audio.paused) {
        await audio.play().catch(() => {});
      }
    },
    [duration]
  );

  useEffect(() => {
    if (jumpRequest && typeof jumpRequest.sec === 'number') {
      jumpTo(jumpRequest.sec);
    }
  }, [jumpRequest, jumpTo]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      await audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  };

  const handleTrackClick = (e) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    jumpTo(ratio * duration);
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="soft-panel rounded-full px-4 py-3 sm:px-5 sm:py-3.5">
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
      />

      <div className="flex items-center gap-3.5">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause recording' : 'Play recording'}
          className="w-10 h-10 rounded-full btn-dark flex items-center justify-center shrink-0"
        >
          {isPlaying ? (
            <Pause size={15} fill="currentColor" />
          ) : (
            <Play size={15} fill="currentColor" className="ml-0.5" />
          )}
        </button>

        <div className="flex-grow space-y-1.5 min-w-0">
          <div
            ref={trackRef}
            onClick={handleTrackClick}
            role="slider"
            tabIndex={0}
            aria-label="Audio playback timeline"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(currentTime)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') jumpTo(currentTime + 3);
              if (e.key === 'ArrowLeft') jumpTo(currentTime - 3);
            }}
            className="relative h-2 rounded-full bg-[#E5DCEB] dark:bg-[#18121E]/70 cursor-pointer"
          >
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#E83F6F] to-[#FFBF00]"
              style={{ width: `${progressPct}%` }}
            />

            {pauses.map((pause, idx) => {
              const pct =
                duration > 0 ? Math.min(98, Math.max(2, (pause.startSec / duration) * 100)) : 0;
              return (
                <button
                  key={`${pause.startSec}-${idx}`}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    jumpTo(Math.max(0, pause.startSec - 0.5));
                  }}
                  title={`Pause (${pause.durationSec}s) at ${formatClock(pause.startSec)} — click to listen`}
                  className="btn-spring absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#FFBF00] border-2 border-white dark:border-[#261C2E] z-10"
                  style={{ left: `${pct}%` }}
                />
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-[#6D5E79] dark:text-[#F8F4F9]/65">
            <span>
              {formatClock(currentTime)} / {formatClock(duration)}
            </span>
            <span className="flex items-center gap-1.5 font-sans">
              <Volume2 size={12} className="text-[#E83F6F]" />
              {pauses.length > 0
                ? `${pauses.length} pause markers — tap dot to jump`
                : 'Audio playback'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function FeedbackScreen({
  recordingResult,
  topic,
  topicCategory,
  prepTime,
  speakTime,
  authToken,
  onOpenAuth,
  onRetrySameTopic,
  onNewTopic,
}) {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeScoreDial, setActiveScoreDial] = useState('fluency');
  const [highlightFillers, setHighlightFillers] = useState(true);
  const [copiedRewrite, setCopiedRewrite] = useState(false);
  const [activeCoachTab, setActiveCoachTab] = useState('focus');
  const [checkedFixes, setCheckedFixes] = useState({});
  const [jumpRequest, setJumpRequest] = useState(null);

  const runAnalysis = useCallback(async () => {
    if (!recordingResult?.audioBlob) {
      setError('No recorded audio found. Please try recording again.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const audioBase64 = await blobToBase64(recordingResult.audioBlob);
      const headers = {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      };

      const response = await fetch(apiUrl('/api/analyze-speech'), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          audioBase64,
          mimeType: recordingResult.mimeType,
          topic,
          category: topicCategory,
          prepTime,
          speakTime,
          durationSeconds: recordingResult.durationSeconds,
          audioMetrics: recordingResult.audioMetrics,
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to analyze speech.');
      }

      setAnalysis(data);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Something went wrong while analyzing your speech.');
    } finally {
      setLoading(false);
    }
  }, [recordingResult, topic, topicCategory, prepTime, speakTime, authToken]);

  useEffect(() => {
    runAnalysis();
  }, [runAnalysis]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center flex-grow space-y-4 animate-fade-in-up">
        <div className="w-12 h-12 rounded-full border-[3px] border-[#FFBF00]/30 border-t-[#E83F6F] animate-spin" />
        <div className="text-center space-y-1">
          <p className="text-[#18121E] dark:text-[#F8F4F9] font-semibold text-base">
            Listening back &amp; writing your feedback...
          </p>
          <p className="text-xs text-[#6D5E79] dark:text-[#F8F4F9]/65">
            Measuring pace, pauses, filler words &amp; clarity
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center flex-grow text-center animate-fade-in-up">
        <div className="soft-panel text-coral-500 dark:text-coral-400 p-6 rounded-3xl mb-6 max-w-md">
          <AlertCircle className="mx-auto mb-2" size={26} />
          <p className="text-sm font-medium">{error}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={runAnalysis} className="btn-dark px-6 py-3 text-sm">
            Retry Analysis
          </button>
          <button type="button" onClick={onRetrySameTopic} className="btn-soft px-6 py-3 text-sm">
            Re-record Topic
          </button>
          <button
            type="button"
            onClick={onNewTopic}
            className="btn-soft px-6 py-3 text-sm text-ink-700 dark:text-zinc-300"
          >
            Pick Another
          </button>
        </div>
      </div>
    );
  }

  if (!analysis) return null;

  const { transcript = '', metrics = {}, feedback = {}, savedSessionId } = analysis;
  const fluencyScore = Math.max(0, Math.min(10, Number(feedback.fluency_score) || 0));
  const clarityScore = Math.max(0, Math.min(10, Number(feedback.clarity_score) || 0));
  const fillerCount = metrics.fillerCount ?? Number(feedback.filler_word_count) ?? 0;
  const pausesList = metrics.pauses || recordingResult?.audioMetrics?.pauses || [];
  const fixes = Array.isArray(feedback.top_fixes) ? feedback.top_fixes : [];
  const grammarIssues = Array.isArray(feedback.grammar_issues) ? feedback.grammar_issues : [];
  const vocabSuggestions = Array.isArray(feedback.vocabulary_suggestions)
    ? feedback.vocabulary_suggestions
    : [];

  const rewriteText = feedback.improved_rewrite || feedback.structure_comment || '';
  const pacePct = Math.min(100, Math.max(6, Math.round(((metrics.wpm || 0) / 180) * 100)));
  const longestPause = pausesList.reduce(
    (best, cur) => (!best || cur.durationSec > best.durationSec ? cur : best),
    null
  );

  const handleCopyRewrite = () => {
    if (!rewriteText) return;
    navigator.clipboard?.writeText(rewriteText).catch(() => {});
    setCopiedRewrite(true);
    setTimeout(() => setCopiedRewrite(false), 1800);
  };

  const toggleFix = (idx) => {
    setCheckedFixes((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const coachTabs = [
    { id: 'focus', label: 'Focus', count: fixes.length },
    { id: 'grammar', label: 'Grammar', count: grammarIssues.length },
    { id: 'vocab', label: 'Vocab', count: vocabSuggestions.length },
  ];

  return (
    <div className="w-full flex flex-col animate-fade-in-up space-y-5 pb-6">
      {/* Top Hero Row: Headline + Quick Retry/New Topic Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-[#261C2E]/90 border border-[#18121E]/[0.06] dark:border-[#F8F4F9]/10 backdrop-blur-md shadow-sm text-[#18121E] dark:text-[#F8F4F9]">
              <span className="w-2 h-2 rounded-full bg-gradient-to-r from-[#E83F6F] to-[#FFBF00]" />
              {topicCategory || 'Feedback'}
            </span>
            {topic && (
              <span className="text-[#6D5E79] dark:text-[#F8F4F9]/70 truncate max-w-md">“{topic}”</span>
            )}
            {savedSessionId ? (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFBF00] text-[#18121E] font-semibold shadow-sm">
                <BookmarkCheck size={12} />
                Saved
              </span>
            ) : (
              !authToken &&
              onOpenAuth && (
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="btn-spring px-3 py-1 rounded-full bg-[#FFBF00] text-[#18121E] font-semibold shadow-sm hover:bg-[#FFD038]"
                >
                  Sign in to save →
                </button>
              )
            )}
          </div>

          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-[#18121E] dark:text-[#F8F4F9] leading-tight">
            {feedback.encouragement}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onRetrySameTopic}
            className="btn-dark px-5 py-2.5 text-sm inline-flex items-center gap-2"
          >
            <RotateCcw size={15} />
            <span>Retry Topic</span>
          </button>

          <button
            type="button"
            onClick={onNewTopic}
            className="btn-soft px-5 py-2.5 text-sm inline-flex items-center gap-2 group"
          >
            <RefreshCw
              size={15}
              className="text-[#3B2E46] dark:text-[#FFBF00] group-hover:rotate-180 transition-transform duration-500"
            />
            <span>Another Topic</span>
          </button>
        </div>
      </div>

      {/* Top Bento Row: Dual Circular Score Rings (Left 5) + Audio Capsule & 4 Shaped Metrics (Right 7) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Interactive Circular Rings + Verdict Bubble */}
        <div className="lg:col-span-5 soft-panel rounded-[32px] p-5 flex flex-col justify-between space-y-3 relative overflow-hidden">
          <div className="pointer-events-none absolute -top-12 -left-12 w-40 h-40 rounded-full bg-[#E83F6F]/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 -right-12 w-40 h-40 rounded-full bg-[#FFBF00]/15 blur-2xl" />

          <div className="relative z-10 flex items-center justify-around gap-2">
            <ScoreCircleRing
              label="Fluency"
              score={fluencyScore}
              color="#E83F6F"
              active={activeScoreDial === 'fluency'}
              onClick={() => setActiveScoreDial('fluency')}
            />
            <ScoreCircleRing
              label="Clarity"
              score={clarityScore}
              color="#FFBF00"
              active={activeScoreDial === 'clarity'}
              onClick={() => setActiveScoreDial('clarity')}
            />
          </div>

          <div className="relative z-10 rounded-2xl bg-white/65 dark:bg-[#18121E]/55 px-4 py-3 text-xs sm:text-sm text-[#3B2E46] dark:text-[#F8F4F9]/85 leading-relaxed">
            <span className="font-semibold text-[#18121E] dark:text-[#FFBF00] mr-1.5">
              {activeScoreDial === 'fluency' ? 'Flow & Delivery:' : 'Clarity Note:'}
            </span>
            {activeScoreDial === 'fluency'
              ? feedback.clarity_comment ||
                `Spoke at ${metrics.wpm || 0} WPM with ${metrics.pauseCount ?? 0} pauses and ${fillerCount} filler words.`
              : feedback.structure_comment ||
                feedback.clarity_comment ||
                'Organize thoughts cleanly into one point, one example, and a short wrap.'}
          </div>
        </div>

        {/* Right: Pill Audio Player + 4 Varied Geometric Metric Tiles */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-4">
          {recordingResult?.audioUrl && (
            <PauseTimelinePlayer
              src={recordingResult.audioUrl}
              pauses={pausesList}
              durationHint={metrics.durationSec || recordingResult.durationSeconds}
              jumpRequest={jumpRequest}
            />
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-grow">
            {/* Tile 1: Speaking Pace (Rounded Card + Live Gauge Bar) */}
            <div className="soft-panel rounded-3xl p-4 flex flex-col justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6D5E79] dark:text-[#F8F4F9]/60">
                Pace
              </span>
              <div className="my-2">
                <div className="font-display text-3xl font-bold text-[#18121E] dark:text-[#F8F4F9] leading-none">
                  {metrics.wpm || 0}
                </div>
                <span className="text-xs text-[#6D5E79] dark:text-[#F8F4F9]/65">WPM</span>
              </div>
              <div className="space-y-1.5">
                <div className="w-full h-1.5 rounded-full bg-[#18121E]/[0.08] dark:bg-[#18121E]/70 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#E83F6F] to-[#FFBF00] transition-all duration-500"
                    style={{ width: `${pacePct}%` }}
                  />
                </div>
                <p className="text-[11px] text-[#6D5E79] dark:text-[#F8F4F9]/65 truncate">
                  {metrics.paceLabel || 'Ready'}
                </p>
              </div>
            </div>

            {/* Tile 2: Pauses (Sculpted Corner Radius + Interactive Jump to Longest Pause) */}
            <button
              type="button"
              onClick={() => {
                if (longestPause) {
                  setJumpRequest({
                    sec: Math.max(0, longestPause.startSec - 0.5),
                    nonce: Date.now(),
                  });
                }
              }}
              disabled={!longestPause}
              title={
                longestPause
                  ? `Tap to hear longest pause (${longestPause.durationSec}s)`
                  : 'No long pauses detected'
              }
              className="btn-spring soft-panel rounded-[28px] rounded-tr-[46px] p-4 flex flex-col justify-between text-left disabled:cursor-default disabled:transform-none hover:border-[#FFBF00]/50"
            >
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6D5E79] dark:text-[#F8F4F9]/60 flex items-center justify-between">
                <span>Pauses</span>
                {longestPause && <Play size={11} className="text-[#FFBF00]" />}
              </span>
              <div className="my-2">
                <div className="font-display text-3xl font-bold text-[#18121E] dark:text-[#FFBF00] leading-none">
                  {metrics.pauseCount ?? 0}
                </div>
                <span className="text-xs text-[#6D5E79] dark:text-[#F8F4F9]/65">
                  {metrics.longPauseCount ?? 0} long
                </span>
              </div>
              <p className="text-[11px] text-[#6D5E79] dark:text-[#F8F4F9]/65">
                {longestPause ? `Tap to hear max ${longestPause.durationSec}s` : 'Smooth flow'}
              </p>
            </button>

            {/* Tile 3: Filler Words (Circular Glow Accent + Click to Toggle Highlight) */}
            <button
              type="button"
              onClick={() => setHighlightFillers((prev) => !prev)}
              title="Toggle filler word highlights in transcript"
              className="btn-spring soft-panel rounded-[36px] p-4 flex flex-col justify-between text-left relative overflow-hidden"
            >
              <div className="pointer-events-none absolute -bottom-4 -right-4 w-16 h-16 rounded-full bg-[#E83F6F]/18" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6D5E79] dark:text-[#F8F4F9]/60">
                Fillers
              </span>
              <div className="my-2 flex items-baseline gap-2">
                <div className="font-display text-3xl font-bold text-[#E83F6F] leading-none">
                  {fillerCount}
                </div>
                <span className="w-2.5 h-2.5 rounded-full bg-[#E83F6F]" />
              </div>
              <p className="text-[11px] text-[#6D5E79] dark:text-[#F8F4F9]/65">
                {metrics.fillersPerMinute ?? 0}/min · {highlightFillers ? 'Marked' : 'Hidden'}
              </p>
            </button>

            {/* Tile 4: Word Length (Asymmetric Bottom-Left Arch Card) */}
            <div className="soft-panel rounded-[28px] rounded-bl-[46px] p-4 flex flex-col justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6D5E79] dark:text-[#F8F4F9]/60">
                Words
              </span>
              <div className="my-2">
                <div className="font-display text-3xl font-bold text-[#18121E] dark:text-[#F8F4F9] leading-none">
                  {metrics.wordCount ?? 0}
                </div>
                <span className="text-xs text-[#6D5E79] dark:text-[#F8F4F9]/65">total</span>
              </div>
              <p className="text-[11px] text-[#6D5E79] dark:text-[#F8F4F9]/65">
                in {metrics.durationSec ?? recordingResult?.durationSeconds ?? 0}s
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 3-Column Bento Workspace: Transcript (4) + Rewrite (4) + Interactive Tabs (4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Card 1: Interactive Transcript */}
        <div className="lg:col-span-4 soft-panel rounded-[32px] p-5 flex flex-col justify-between space-y-3 min-h-[240px]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-bold text-[#18121E] dark:text-[#F8F4F9] flex items-center gap-1.5">
              <MessageSquareText size={15} className="text-[#E83F6F]" />
              <span>What You Said</span>
            </h2>

            <button
              type="button"
              onClick={() => setHighlightFillers((prev) => !prev)}
              className={`btn-spring px-2.5 py-1 rounded-full text-[11px] font-medium inline-flex items-center gap-1 ${
                highlightFillers
                  ? 'bg-[#FCE7EE] dark:bg-[#E83F6F]/25 text-[#E83F6F] dark:text-[#F15B84]'
                  : 'bg-white/75 dark:bg-[#18121E]/60 text-[#6D5E79] dark:text-[#F8F4F9]/65'
              }`}
            >
              <Highlighter size={11} />
              <span>{highlightFillers ? 'Fillers On' : 'Fillers Off'}</span>
            </button>
          </div>

          <div className="flex-grow overflow-y-auto custom-scrollbar max-h-[175px] pr-1">
            <p className="text-sm text-[#3B2E46] dark:text-[#F8F4F9]/85 leading-relaxed whitespace-pre-wrap">
              {renderHighlightedTranscript(transcript, highlightFillers)}
            </p>
          </div>

          {metrics.fillerBreakdown && metrics.fillerBreakdown.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {metrics.fillerBreakdown.map((item) => (
                <span
                  key={item.word}
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#FCE7EE] dark:bg-[#E83F6F]/20 text-[#E83F6F] dark:text-[#F15B84]"
                >
                  “{item.word}” × {item.count}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Card 2: Stronger Way to Say It (Sunset Gold & Magenta Glow Card + Copy Button) */}
        <div className="lg:col-span-4 rounded-[32px] rounded-tl-[14px] p-5 bg-gradient-to-br from-[#FCE7EE]/90 via-white/85 to-[#FFF6D6]/85 dark:from-[#E83F6F]/[0.16] dark:via-[#261C2E]/90 dark:to-[#FFBF00]/[0.14] backdrop-blur-md border border-[#E83F6F]/20 dark:border-[#F8F4F9]/12 shadow-[0_12px_34px_rgba(24,18,30,0.06)] dark:shadow-[0_14px_38px_rgba(10,6,14,0.45)] flex flex-col justify-between space-y-3 min-h-[240px]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-display text-sm font-bold text-[#18121E] dark:text-[#F8F4F9]">
              <Sparkles size={15} className="text-[#E83F6F] dark:text-[#FFBF00]" />
              <span>Stronger Way to Say It</span>
            </div>

            {rewriteText && (
              <button
                type="button"
                onClick={handleCopyRewrite}
                className="btn-spring px-2.5 py-1 rounded-full bg-white/85 dark:bg-[#18121E]/60 text-[11px] font-medium text-[#18121E] dark:text-[#F8F4F9] inline-flex items-center gap-1 hover:bg-white dark:hover:bg-[#18121E]"
              >
                {copiedRewrite ? (
                  <>
                    <Check size={11} className="text-[#FFBF00]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={11} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            )}
          </div>

          <p className="text-sm sm:text-base text-[#18121E] dark:text-[#F8F4F9] font-medium leading-relaxed flex-grow">
            “{rewriteText || 'Record at least 15–30 seconds to receive a tailored rewrite.'}”
          </p>

          {feedback.structure_comment && (
            <div className="rounded-2xl bg-white/70 dark:bg-[#18121E]/55 px-3.5 py-2.5 text-xs text-[#3B2E46] dark:text-[#F8F4F9]/80 leading-relaxed">
              <span className="font-semibold text-[#18121E] dark:text-[#FFBF00]">Structure: </span>
              {feedback.structure_comment}
            </div>
          )}
        </div>

        {/* Card 3: Interactive Coach Hub (Focus Checklist / Grammar / Vocab Switcher) */}
        <div className="lg:col-span-4 soft-panel rounded-[32px] rounded-br-[14px] p-5 flex flex-col space-y-3 min-h-[240px]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-bold text-[#18121E] dark:text-[#F8F4F9]">
              Coach Notes
            </h2>

            <div className="inline-flex items-center gap-1 bg-[#18121E]/[0.05] dark:bg-[#18121E]/65 p-0.5 rounded-full">
              {coachTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCoachTab(tab.id)}
                  className={`btn-spring px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all ${
                    activeCoachTab === tab.id
                      ? 'bg-[#E83F6F] text-[#F8F4F9] shadow-sm'
                      : 'text-[#6D5E79] dark:text-[#F8F4F9]/65 hover:text-[#18121E] dark:hover:text-[#F8F4F9]'
                  }`}
                >
                  {tab.label}
                  {tab.count > 0 ? ` (${tab.count})` : ''}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-grow overflow-y-auto custom-scrollbar max-h-[185px] pr-1">
            {activeCoachTab === 'focus' && (
              <div className="space-y-2">
                {fixes.length > 0 ? (
                  fixes.map((fix, idx) => {
                    const done = Boolean(checkedFixes[idx]);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => toggleFix(idx)}
                        className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-2xl transition-colors ${
                          done
                            ? 'bg-[#FFBF00]/15 dark:bg-[#FFBF00]/15 opacity-75'
                            : 'bg-white/65 dark:bg-[#18121E]/50 hover:bg-white dark:hover:bg-[#18121E]/80'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 size={16} className="text-[#FFBF00] shrink-0 mt-0.5" />
                        ) : (
                          <Circle size={16} className="text-[#E83F6F] shrink-0 mt-0.5" />
                        )}
                        <span
                          className={`text-xs sm:text-sm leading-relaxed ${
                            done
                              ? 'line-through text-[#6D5E79] dark:text-[#F8F4F9]/55'
                              : 'text-[#3B2E46] dark:text-[#F8F4F9]/90'
                          }`}
                        >
                          {fix}
                        </span>
                      </button>
                    );
                  })
                ) : (
                  <p className="text-xs text-[#6D5E79] dark:text-[#F8F4F9]/65 py-4 text-center">
                    No extra fixes right now — great delivery!
                  </p>
                )}
              </div>
            )}

            {activeCoachTab === 'grammar' && (
              <div className="space-y-2.5">
                {grammarIssues.length > 0 ? (
                  grammarIssues.map((issue, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-2xl bg-white/65 dark:bg-[#18121E]/50 space-y-1"
                    >
                      <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm">
                        <span className="line-through text-[#E83F6F]">{issue.original}</span>
                        <ArrowRight size={12} className="text-[#9B8CA8]" />
                        <span className="text-[#FFBF00] font-semibold">
                          {issue.corrected}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6D5E79] dark:text-[#F8F4F9]/65">{issue.note}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-[#6D5E79] dark:text-[#F8F4F9]/65 py-4 text-center">
                    No grammar corrections needed in this clip.
                  </p>
                )}
              </div>
            )}

            {activeCoachTab === 'vocab' && (
              <div className="space-y-2.5">
                {vocabSuggestions.length > 0 ? (
                  vocabSuggestions.map((vocab, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-2xl bg-white/65 dark:bg-[#18121E]/50 space-y-1"
                    >
                      <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm">
                        <span className="text-[#6D5E79] dark:text-[#F8F4F9]/65">“{vocab.used}”</span>
                        <ArrowRight size={12} className="text-[#9B8CA8]" />
                        <span className="text-[#18121E] dark:text-[#FFBF00] font-semibold">
                          {vocab.suggested}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6D5E79] dark:text-[#F8F4F9]/65">{vocab.reason}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-[#6D5E79] dark:text-[#F8F4F9]/65 py-4 text-center">
                    Speak a little longer to unlock sharper word swaps.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
