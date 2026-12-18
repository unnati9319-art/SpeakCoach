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

function renderHighlightedTranscript(text) {
  if (!text) return 'No speech was detected in this recording.';
  const parts = String(text).split(FILLER_HIGHLIGHT_REGEX);
  return parts.map((part, idx) => {
    if (idx % 2 === 1) {
      return (
        <mark
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded-md bg-coral-100 text-coral-500 font-medium"
        >
          {part}
        </mark>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function PauseTimelinePlayer({ src, pauses = [], durationHint = 0 }) {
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

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      await audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  };

  const jumpTo = async (seconds) => {
    const audio = audioRef.current;
    if (!audio) return;
    const clamped = Math.max(0, Math.min(duration, seconds));
    audio.currentTime = clamped;
    setCurrentTime(clamped);
    if (audio.paused) {
      await audio.play().catch(() => {});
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
    <div className="soft-panel rounded-3xl p-4 sm:px-5">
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

      <div className="flex items-center gap-4">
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

        <div className="flex-grow space-y-1.5">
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
            className="relative h-2 rounded-full bg-surface-200 cursor-pointer"
          >
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-ink-900"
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
                  className="btn-spring absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-coral-500 border-2 border-white z-10"
                  style={{ left: `${pct}%` }}
                />
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs font-mono text-ink-500">
            <span>
              {formatClock(currentTime)} / {formatClock(duration)}
            </span>
            {pauses.length > 0 && (
              <span className="flex items-center gap-1.5 font-sans">
                <span className="w-2 h-2 rounded-full bg-coral-500 inline-block" />
                Tap any dot to hear a pause ({pauses.length})
              </span>
            )}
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
        <div className="w-10 h-10 rounded-full border-[3px] border-surface-200 border-t-ink-900 animate-spin" />
        <div className="text-center space-y-1">
          <p className="text-ink-900 font-semibold text-base">
            Listening back &amp; writing your feedback...
          </p>
          <p className="text-xs text-ink-500">
            Measuring pace, pauses, filler words &amp; clarity
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center flex-grow text-center animate-fade-in-up">
        <div className="bg-coral-100 text-coral-500 p-6 rounded-3xl mb-6 max-w-md">
          <AlertCircle className="mx-auto mb-2" size={26} />
          <p className="text-sm font-medium">{error}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={runAnalysis}
            className="btn-dark px-6 py-3 text-sm"
          >
            Retry Analysis
          </button>
          <button
            type="button"
            onClick={onRetrySameTopic}
            className="btn-soft px-6 py-3 text-sm"
          >
            Re-record Topic
          </button>
          <button
            type="button"
            onClick={onNewTopic}
            className="btn-soft px-6 py-3 text-sm text-ink-700"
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

  return (
    <div className="max-w-4xl w-full mx-auto flex flex-col animate-fade-in-up space-y-8 pb-14">
      {/* Top Hero Summary (no heavy boxes) */}
      <section className="space-y-5 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium">
            <span className="px-3 py-1 rounded-full bg-surface-100 text-ink-700">
              {topicCategory || 'Feedback'}
            </span>
            {topic && <span className="text-ink-500 truncate max-w-md">“{topic}”</span>}
          </div>

          {savedSessionId ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint-100 text-mint-500 text-xs font-semibold">
              <BookmarkCheck size={13} />
              Saved to history
            </span>
          ) : (
            !authToken &&
            onOpenAuth && (
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="btn-soft px-3.5 py-1 text-xs text-sky-500"
              >
                Sign in to save →
              </button>
            )
          )}
        </div>

        <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-ink-900 leading-tight">
          {feedback.encouragement}
        </h1>

        {feedback.clarity_comment && (
          <p className="text-base text-ink-700 leading-relaxed max-w-3xl">
            {feedback.clarity_comment}
          </p>
        )}

        {/* Dual Score Pills */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-sky-100 text-ink-900 text-sm font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
            <span>Fluency {fluencyScore}/10</span>
          </div>
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-mint-100 text-ink-900 text-sm font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-mint-500" />
            <span>Clarity {clarityScore}/10</span>
          </div>
        </div>

        {/* Custom Audio Player */}
        {recordingResult?.audioUrl && (
          <PauseTimelinePlayer
            src={recordingResult.audioUrl}
            pauses={pausesList}
            durationHint={metrics.durationSec || recordingResult.durationSeconds}
          />
        )}
      </section>

      {/* Open Inline Metrics (no boxes — sitting cleanly on whitespace) */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-6 border-y border-black/[0.06]">
        <div>
          <div className="text-xs font-medium text-ink-500">Speaking Pace</div>
          <div className="font-display text-3xl font-bold text-ink-900 mt-1">
            {metrics.wpm || 0} <span className="text-sm font-normal text-ink-400">WPM</span>
          </div>
          <div className="text-xs text-ink-500 mt-0.5">{metrics.paceLabel || '—'}</div>
        </div>

        <div>
          <div className="text-xs font-medium text-ink-500">Pauses</div>
          <div className="font-display text-3xl font-bold text-ink-900 mt-1">
            {metrics.pauseCount ?? 0}
          </div>
          <div className="text-xs text-ink-500 mt-0.5">
            {metrics.longPauseCount ?? 0} long · max {metrics.longestPauseSec ?? 0}s
          </div>
        </div>

        <div>
          <div className="text-xs font-medium text-ink-500">Filler Words</div>
          <div className="font-display text-3xl font-bold text-coral-500 mt-1">
            {fillerCount}
          </div>
          <div className="text-xs text-ink-500 mt-0.5">
            {metrics.fillersPerMinute ?? 0} per min
          </div>
        </div>

        <div>
          <div className="text-xs font-medium text-ink-500">Length</div>
          <div className="font-display text-3xl font-bold text-ink-900 mt-1">
            {metrics.wordCount ?? 0}{' '}
            <span className="text-sm font-normal text-ink-400">words</span>
          </div>
          <div className="text-xs text-ink-500 mt-0.5">
            in {metrics.durationSec ?? recordingResult?.durationSeconds ?? 0}s
          </div>
        </div>
      </section>

      {/* Side-by-Side Transcript vs Stronger Rewrite (soft borderless surfaces) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="soft-panel rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-ink-900">What You Said</h2>
            {fillerCount > 0 && (
              <span className="text-xs font-medium text-coral-500">Fillers highlighted</span>
            )}
          </div>
          <p className="text-sm sm:text-[15px] text-ink-700 leading-relaxed whitespace-pre-wrap">
            {renderHighlightedTranscript(transcript)}
          </p>
          {metrics.fillerBreakdown && metrics.fillerBreakdown.length > 0 && (
            <div className="pt-2 flex flex-wrap gap-1.5">
              {metrics.fillerBreakdown.map((item) => (
                <span
                  key={item.word}
                  className="px-2.5 py-1 rounded-full text-xs font-medium bg-white text-coral-500"
                >
                  “{item.word}” × {item.count}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="bg-sky-100/70 rounded-3xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 font-display text-sm font-bold text-ink-900">
              <Sparkles size={15} className="text-sky-500" />
              <span>Stronger Way to Say It</span>
            </div>
            <p className="text-base text-ink-900 font-medium leading-relaxed">
              “{feedback.improved_rewrite || feedback.structure_comment}”
            </p>
          </div>
          {feedback.structure_comment && (
            <p className="text-xs text-ink-700 leading-relaxed pt-2 border-t border-black/[0.06]">
              <strong>Structure:</strong> {feedback.structure_comment}
            </p>
          )}
        </div>
      </section>

      {/* Top Fixes (Open numbered list, no grid of boxes) */}
      {Array.isArray(feedback.top_fixes) && feedback.top_fixes.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-lg font-bold text-ink-900">
            What to focus on next
          </h2>
          <div className="divide-y divide-black/[0.05]">
            {feedback.top_fixes.map((fix, idx) => (
              <div key={idx} className="py-3.5 flex items-baseline gap-4">
                <span className="font-mono text-xs font-semibold text-coral-500">
                  0{idx + 1}
                </span>
                <p className="text-sm sm:text-base text-ink-700 leading-relaxed">{fix}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Grammar & Vocabulary Diffs */}
      {((feedback.grammar_issues && feedback.grammar_issues.length > 0) ||
        (feedback.vocabulary_suggestions && feedback.vocabulary_suggestions.length > 0)) && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-2">
          {feedback.grammar_issues && feedback.grammar_issues.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-display text-base font-bold text-ink-900">Grammar Polish</h3>
              <div className="divide-y divide-black/[0.05]">
                {feedback.grammar_issues.map((issue, idx) => (
                  <div key={idx} className="py-3 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="line-through text-coral-500">{issue.original}</span>
                      <ArrowRight size={12} className="text-ink-400" />
                      <span className="text-mint-500 font-semibold">{issue.corrected}</span>
                    </div>
                    <p className="text-xs text-ink-500">{issue.note}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {feedback.vocabulary_suggestions && feedback.vocabulary_suggestions.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-display text-base font-bold text-ink-900">Sharper Words</h3>
              <div className="divide-y divide-black/[0.05]">
                {feedback.vocabulary_suggestions.map((vocab, idx) => (
                  <div key={idx} className="py-3 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="text-ink-500">“{vocab.used}”</span>
                      <ArrowRight size={12} className="text-ink-400" />
                      <span className="text-ink-900 font-semibold">{vocab.suggested}</span>
                    </div>
                    <p className="text-xs text-ink-500">{vocab.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Springy Retry CTAs */}
      <div className="pt-4 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onRetrySameTopic}
          className="btn-dark px-7 py-3.5 text-sm sm:text-base inline-flex items-center gap-2"
        >
          <RotateCcw size={16} />
          <span>Retry This Topic</span>
        </button>

        <button
          type="button"
          onClick={onNewTopic}
          className="btn-soft px-7 py-3.5 text-sm sm:text-base inline-flex items-center gap-2 group"
        >
          <RefreshCw
            size={16}
            className="text-ink-700 group-hover:rotate-180 transition-transform duration-500"
          />
          <span>Try Another Topic</span>
        </button>
      </div>
    </div>
  );
}
