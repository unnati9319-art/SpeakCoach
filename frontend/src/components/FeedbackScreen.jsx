import React, { useState, useEffect, useCallback } from 'react';
import {
  RefreshCw,
  RotateCcw,
  CheckCircle2,
  MessageCircle,
  AlertCircle,
  Gauge,
  PauseCircle,
  Sparkles,
  Volume2,
  Target,
  FileText,
  BookmarkCheck,
} from 'lucide-react';
import { apiUrl } from '../config/api';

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
  const [showTranscript, setShowTranscript] = useState(false);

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
      <div className="flex flex-col items-center justify-center flex-grow space-y-6 animate-fade-in-up">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-dark-600" />
          <div className="absolute inset-0 rounded-full border-4 border-primary-500 border-t-transparent animate-spin" />
        </div>
        <div className="text-center space-y-1.5">
          <p className="text-white font-medium tracking-wide text-base sm:text-lg">
            Transcribing &amp; analyzing your speech...
          </p>
          <p className="text-xs font-mono text-raygrey-300">
            Measuring pacing, pauses, filler words, and message clarity
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center flex-grow text-center animate-fade-in-up">
        <div className="bg-primary-500/10 border border-primary-500/35 text-primary-200 p-6 rounded-xl mb-6 max-w-md">
          <AlertCircle className="mx-auto mb-3 text-primary-500" size={30} />
          <p className="text-sm sm:text-base">{error}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={runAnalysis}
            className="ray-btn-light px-6 py-2.5 rounded-xl font-semibold text-sm"
          >
            Retry Analysis
          </button>
          <button
            type="button"
            onClick={onRetrySameTopic}
            className="ray-card text-white px-6 py-2.5 rounded-xl hover:border-white/20 transition text-sm"
          >
            Re-record Topic
          </button>
          <button
            type="button"
            onClick={onNewTopic}
            className="bg-dark-900 border border-dark-border text-raygrey-200 px-6 py-2.5 rounded-xl hover:text-white transition text-sm"
          >
            Pick Another Topic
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

  return (
    <div className="flex flex-col h-full animate-fade-in-up overflow-y-auto pr-2 custom-scrollbar space-y-6">
      {/* Topic + Save status + Audio Playback */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-dark-900/70 border border-dark-border text-sm text-raygrey-100">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-primary-400 mr-2">
              Topic:
            </span>
            {topic}
          </div>

          {savedSessionId ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-mint-400 shrink-0">
              <BookmarkCheck size={13} />
              Saved to history
            </span>
          ) : (
            !authToken &&
            onOpenAuth && (
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="text-[11px] font-mono text-secondary-400 hover:underline shrink-0 text-left sm:text-right"
              >
                Sign up to save history →
              </button>
            )
          )}
        </div>

        {recordingResult?.audioUrl && (
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3 rounded-xl ray-card">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-secondary-500 shrink-0">
              <Volume2 size={14} />
              <span>Your Recording</span>
            </div>
            <audio
              controls
              src={recordingResult.audioUrl}
              className="w-full h-9 accent-primary-500"
            />
          </div>
        )}
      </div>

      {/* Scores & Encouragement Header */}
      <div className="ray-card p-6 rounded-2xl flex flex-col sm:flex-row items-center gap-6">
        <div className="flex items-center gap-4 shrink-0">
          <div className="relative w-24 h-24 flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-dark-900">
            <span className="text-3xl font-mono font-bold text-white">
              {fluencyScore}
              <span className="text-xs text-raygrey-300">/10</span>
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-primary-400 mt-0.5">
              Fluency
            </span>
          </div>

          <div className="relative w-24 h-24 flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-dark-900">
            <span className="text-3xl font-mono font-bold text-white">
              {clarityScore}
              <span className="text-xs text-raygrey-300">/10</span>
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-secondary-500 mt-0.5">
              Clarity
            </span>
          </div>
        </div>

        <div className="text-center sm:text-left">
          <h2 className="text-lg font-semibold text-white mb-1.5 tracking-[-0.01em]">
            Coach Summary
          </h2>
          <p className="text-raygrey-100 leading-relaxed text-sm sm:text-base">
            {feedback.encouragement}
          </p>
        </div>
      </div>

      {/* Measured Delivery Metrics */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="ray-card rounded-xl p-4">
          <div className="flex items-center gap-1.5 text-xs text-raygrey-200 mb-1">
            <Gauge size={14} className="text-secondary-500" />
            <span>Pace</span>
          </div>
          <div className="text-2xl font-mono font-bold text-white">
            {metrics.wpm || 0}{' '}
            <span className="text-xs font-normal text-raygrey-300">WPM</span>
          </div>
          <div className="text-[11px] text-raygrey-300 mt-0.5">{metrics.paceLabel || '—'}</div>
        </div>

        <div className="ray-card rounded-xl p-4">
          <div className="flex items-center gap-1.5 text-xs text-raygrey-200 mb-1">
            <PauseCircle size={14} className="text-primary-400" />
            <span>Pauses</span>
          </div>
          <div className="text-2xl font-mono font-bold text-white">
            {metrics.pauseCount ?? 0}
          </div>
          <div className="text-[11px] text-raygrey-300 mt-0.5">
            {metrics.longPauseCount ?? 0} long · max {metrics.longestPauseSec ?? 0}s
          </div>
        </div>

        <div className="ray-card rounded-xl p-4">
          <div className="flex items-center gap-1.5 text-xs text-raygrey-200 mb-1">
            <AlertCircle size={14} className="text-primary-500" />
            <span>Filler Words</span>
          </div>
          <div className="text-2xl font-mono font-bold text-white">{fillerCount}</div>
          <div className="text-[11px] text-raygrey-300 mt-0.5">
            {metrics.fillersPerMinute ?? 0} per min
          </div>
        </div>

        <div className="ray-card rounded-xl p-4">
          <div className="flex items-center gap-1.5 text-xs text-raygrey-200 mb-1">
            <FileText size={14} className="text-mint-400" />
            <span>Words</span>
          </div>
          <div className="text-2xl font-mono font-bold text-white">
            {metrics.wordCount ?? 0}
          </div>
          <div className="text-[11px] text-raygrey-300 mt-0.5">
            in {metrics.durationSec ?? recordingResult?.durationSeconds ?? 0}s
          </div>
        </div>
      </section>

      {/* Filler Breakdown Chips */}
      {metrics.fillerBreakdown && metrics.fillerBreakdown.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 px-4 py-3 rounded-xl bg-dark-900/60 border border-dark-border text-xs">
          <span className="text-raygrey-200 font-medium">Detected fillers:</span>
          {metrics.fillerBreakdown.map((item) => (
            <span
              key={item.word}
              className="px-2.5 py-1 rounded-md font-mono bg-primary-500/10 border border-primary-500/30 text-primary-200 font-medium"
            >
              "{item.word}" × {item.count}
            </span>
          ))}
        </div>
      )}

      {/* Top Fixes & Clarity */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="ray-card rounded-xl p-5 space-y-2">
          <h3 className="font-semibold text-white flex items-center gap-2 text-sm sm:text-base">
            <Target size={16} className="text-secondary-500" />
            <span>Message Clarity</span>
          </h3>
          <p className="text-raygrey-100 text-sm leading-relaxed">{feedback.clarity_comment}</p>
        </div>

        <div className="ray-card rounded-xl p-5 space-y-2">
          <h3 className="font-semibold text-white flex items-center gap-2 text-sm sm:text-base">
            <Sparkles size={16} className="text-primary-400" />
            <span>Top Fixes for Next Try</span>
          </h3>
          {Array.isArray(feedback.top_fixes) && feedback.top_fixes.length > 0 ? (
            <ul className="space-y-1.5 text-sm text-raygrey-100 list-disc list-inside">
              {feedback.top_fixes.map((fix, idx) => (
                <li key={idx} className="leading-relaxed">
                  {fix}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-raygrey-200 text-sm">{feedback.structure_comment}</p>
          )}
        </div>
      </section>

      {/* Improved Rewrite */}
      {feedback.improved_rewrite && (
        <section className="bg-gradient-to-br from-primary-500/10 to-dark-800 border border-primary-500/30 rounded-xl p-5 space-y-2">
          <h3 className="font-semibold text-white text-sm sm:text-base">
            Stronger Way to Say Your Idea
          </h3>
          <p className="text-raygrey-50 text-sm sm:text-base leading-relaxed italic">
            "{feedback.improved_rewrite}"
          </p>
        </section>
      )}

      {/* Verbatim Transcript Toggle */}
      <section className="ray-card rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowTranscript((prev) => !prev)}
          className="w-full flex items-center justify-between px-5 py-3 text-sm font-medium text-raygrey-100 hover:text-white transition-colors"
        >
          <span>Verbatim Transcript ({metrics.wordCount ?? 0} words)</span>
          <span className="text-xs font-mono text-primary-400">
            {showTranscript ? 'Hide' : 'Show'}
          </span>
        </button>
        {showTranscript && (
          <div className="px-5 pb-4 pt-2 border-t border-dark-border text-sm text-raygrey-100 leading-relaxed whitespace-pre-wrap">
            {transcript || 'No speech was detected in this recording.'}
          </div>
        )}
      </section>

      {/* Grammar Issues */}
      {feedback.grammar_issues && feedback.grammar_issues.length > 0 && (
        <section>
          <h3 className="text-base sm:text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <CheckCircle2 className="text-mint-400" size={18} />
            Grammar Highlights
          </h3>
          <div className="space-y-2.5">
            {feedback.grammar_issues.map((issue, idx) => (
              <div key={idx} className="ray-card rounded-xl p-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1.5">
                  <span className="line-through text-primary-400 font-medium text-sm sm:text-base">
                    {issue.original}
                  </span>
                  <span className="hidden sm:inline text-raygrey-300">→</span>
                  <span className="text-mint-400 font-medium text-sm sm:text-base">
                    {issue.corrected}
                  </span>
                </div>
                <p className="text-raygrey-200 text-sm">{issue.note}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Vocabulary Suggestions */}
      {feedback.vocabulary_suggestions && feedback.vocabulary_suggestions.length > 0 && (
        <section>
          <h3 className="text-base sm:text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <MessageCircle className="text-secondary-500" size={18} />
            Vocabulary Upgrades
          </h3>
          <div className="space-y-2.5">
            {feedback.vocabulary_suggestions.map((vocab, idx) => (
              <div key={idx} className="ray-card rounded-xl p-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1.5">
                  <span className="text-raygrey-100 font-medium text-sm sm:text-base">
                    "{vocab.used}"
                  </span>
                  <span className="hidden sm:inline text-raygrey-300">→</span>
                  <span className="text-secondary-400 font-medium text-sm sm:text-base">
                    {vocab.suggested}
                  </span>
                </div>
                <p className="text-raygrey-200 text-sm">{vocab.reason}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Fluency & Structure Details */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="ray-card rounded-xl p-5">
          <h4 className="font-semibold text-white mb-2 text-sm sm:text-base">
            Fluency Feedback
          </h4>
          <p className="text-raygrey-100 text-sm leading-relaxed">{feedback.fluency_comment}</p>
        </div>

        <div className="ray-card rounded-xl p-5">
          <h4 className="font-semibold text-white mb-2 text-sm sm:text-base">Structure</h4>
          <p className="text-raygrey-100 text-sm leading-relaxed">{feedback.structure_comment}</p>
        </div>
      </section>

      {/* Bottom Actions */}
      <div className="pt-2 pb-4 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onRetrySameTopic}
          className="ray-btn-light inline-flex items-center gap-2 font-semibold px-6 py-3 rounded-xl text-sm"
        >
          <RotateCcw size={16} />
          <span>Retry This Topic</span>
        </button>

        <button
          type="button"
          onClick={onNewTopic}
          className="group inline-flex items-center gap-2 ray-card text-white font-medium px-6 py-3 rounded-xl hover:border-primary-500/45 transition-all text-sm"
        >
          <RefreshCw
            size={16}
            className="text-primary-400 group-hover:rotate-180 transition-transform duration-500"
          />
          <span>Try Another Topic</span>
        </button>
      </div>
    </div>
  );
}
