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
  prepTime,
  speakTime,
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
      const response = await fetch(apiUrl('/api/analyze-speech'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64,
          mimeType: recordingResult.mimeType,
          topic,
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
  }, [recordingResult, topic, prepTime, speakTime]);

  useEffect(() => {
    runAnalysis();
  }, [runAnalysis]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center flex-grow space-y-6 animate-fade-in-up">
        <div className="relative w-20 h-20">
          <div className="absolute inset-0 rounded-full border-4 border-dark-600" />
          <div className="absolute inset-0 rounded-full border-4 border-primary-500 border-t-transparent animate-spin" />
          <div
            className="absolute inset-0 rounded-full border-4 border-secondary-500 border-b-transparent animate-spin"
            style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}
          />
        </div>
        <div className="text-center space-y-1.5">
          <p className="text-primary-400 font-medium animate-pulse tracking-wide text-lg">
            Transcribing &amp; analyzing your speech...
          </p>
          <p className="text-xs text-slate-500">
            Measuring pacing, pauses, filler words, and message clarity
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center flex-grow text-center animate-fade-in-up">
        <div className="bg-red-900/20 border border-red-500/30 text-red-400 p-6 rounded-xl mb-6 max-w-md backdrop-blur-md">
          <AlertCircle className="mx-auto mb-3 text-red-500" size={32} />
          <p className="text-base">{error}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={runAnalysis}
            className="bg-primary-500 text-white px-6 py-3 rounded-xl hover:bg-primary-400 transition shadow-lg font-medium"
          >
            Retry Analysis
          </button>
          <button
            type="button"
            onClick={onRetrySameTopic}
            className="bg-dark-700 border border-dark-border text-white px-6 py-3 rounded-xl hover:bg-dark-600 transition shadow-lg"
          >
            Re-record Topic
          </button>
          <button
            type="button"
            onClick={onNewTopic}
            className="bg-dark-800 border border-dark-border text-slate-300 px-6 py-3 rounded-xl hover:text-white transition"
          >
            Pick Another Topic
          </button>
        </div>
      </div>
    );
  }

  if (!analysis) return null;

  const { transcript = '', metrics = {}, feedback = {} } = analysis;
  const fluencyScore = Math.max(0, Math.min(10, Number(feedback.fluency_score) || 0));
  const clarityScore = Math.max(0, Math.min(10, Number(feedback.clarity_score) || 0));
  const fillerCount = metrics.fillerCount ?? Number(feedback.filler_word_count) ?? 0;

  return (
    <div className="flex flex-col h-full animate-fade-in-up overflow-y-auto pr-2 custom-scrollbar space-y-6">
      {/* Topic + Audio Playback */}
      <div className="space-y-3">
        {topic && (
          <div className="px-4 py-2.5 rounded-xl bg-dark-900/50 border border-dark-border text-sm text-slate-300">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary-400 mr-2">
              Topic:
            </span>
            {topic}
          </div>
        )}

        {recordingResult?.audioUrl && (
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3 rounded-xl bg-dark-800/50 border border-dark-border">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-secondary-400 shrink-0">
              <Volume2 size={15} />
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
      <div className="bg-dark-800/60 backdrop-blur-md p-6 rounded-2xl border border-dark-border flex flex-col sm:flex-row items-center gap-6 shadow-[0_4px_30px_rgba(0,0,0,0.4)]">
        <div className="flex items-center gap-4 shrink-0">
          <div className="relative w-24 h-24 flex flex-col items-center justify-center rounded-full border border-dark-border bg-gradient-to-br from-dark-800 to-dark-900">
            <span className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-400">
              {fluencyScore}
              <span className="text-xs text-slate-500">/10</span>
            </span>
            <span className="text-[10px] uppercase tracking-wider text-primary-400 mt-0.5">
              Fluency
            </span>
          </div>

          <div className="relative w-24 h-24 flex flex-col items-center justify-center rounded-full border border-dark-border bg-gradient-to-br from-dark-800 to-dark-900">
            <span className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-400">
              {clarityScore}
              <span className="text-xs text-slate-500">/10</span>
            </span>
            <span className="text-[10px] uppercase tracking-wider text-secondary-400 mt-0.5">
              Clarity
            </span>
          </div>
        </div>

        <div className="text-center sm:text-left">
          <h2 className="text-xl font-bold text-white mb-1.5 tracking-wide">Coach Summary</h2>
          <p className="text-slate-300 leading-relaxed text-base">{feedback.encouragement}</p>
        </div>
      </div>

      {/* Measured Delivery Metrics */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-dark-800/40 border border-dark-border rounded-xl p-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
            <Gauge size={14} className="text-secondary-400" />
            <span>Pace</span>
          </div>
          <div className="text-2xl font-bold text-white">
            {metrics.wpm || 0} <span className="text-xs font-normal text-slate-400">WPM</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{metrics.paceLabel || '—'}</div>
        </div>

        <div className="bg-dark-800/40 border border-dark-border rounded-xl p-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
            <PauseCircle size={14} className="text-primary-400" />
            <span>Pauses</span>
          </div>
          <div className="text-2xl font-bold text-white">{metrics.pauseCount ?? 0}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {metrics.longPauseCount ?? 0} long • max {metrics.longestPauseSec ?? 0}s
          </div>
        </div>

        <div className="bg-dark-800/40 border border-dark-border rounded-xl p-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
            <AlertCircle size={14} className="text-amber-400" />
            <span>Filler Words</span>
          </div>
          <div className="text-2xl font-bold text-white">{fillerCount}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {metrics.fillersPerMinute ?? 0} per min
          </div>
        </div>

        <div className="bg-dark-800/40 border border-dark-border rounded-xl p-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
            <FileText size={14} className="text-slate-300" />
            <span>Words</span>
          </div>
          <div className="text-2xl font-bold text-white">{metrics.wordCount ?? 0}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            in {metrics.durationSec ?? recordingResult?.durationSeconds ?? 0}s
          </div>
        </div>
      </section>

      {/* Filler Breakdown Chips */}
      {metrics.fillerBreakdown && metrics.fillerBreakdown.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 px-4 py-3 rounded-xl bg-dark-800/30 border border-dark-border text-xs">
          <span className="text-slate-400 font-medium">Detected fillers:</span>
          {metrics.fillerBreakdown.map((item) => (
            <span
              key={item.word}
              className="px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 font-medium"
            >
              "{item.word}" × {item.count}
            </span>
          ))}
        </div>
      )}

      {/* Top Fixes & Clarity */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-dark-800/40 border border-dark-border rounded-xl p-5 space-y-2">
          <h3 className="font-semibold text-white flex items-center gap-2">
            <Target size={18} className="text-secondary-400" />
            <span>Message Clarity</span>
          </h3>
          <p className="text-slate-300 text-sm leading-relaxed">{feedback.clarity_comment}</p>
        </div>

        <div className="bg-dark-800/40 border border-dark-border rounded-xl p-5 space-y-2">
          <h3 className="font-semibold text-white flex items-center gap-2">
            <Sparkles size={18} className="text-primary-400" />
            <span>Top Fixes for Next Try</span>
          </h3>
          {Array.isArray(feedback.top_fixes) && feedback.top_fixes.length > 0 ? (
            <ul className="space-y-1.5 text-sm text-slate-300 list-disc list-inside">
              {feedback.top_fixes.map((fix, idx) => (
                <li key={idx} className="leading-relaxed">
                  {fix}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-400 text-sm">{feedback.structure_comment}</p>
          )}
        </div>
      </section>

      {/* Improved Rewrite */}
      {feedback.improved_rewrite && (
        <section className="bg-gradient-to-br from-primary-500/10 to-secondary-500/10 border border-primary-500/30 rounded-xl p-5 space-y-2">
          <h3 className="font-semibold text-white text-base">
            Stronger Way to Say Your Idea
          </h3>
          <p className="text-slate-200 text-sm sm:text-base leading-relaxed italic">
            "{feedback.improved_rewrite}"
          </p>
        </section>
      )}

      {/* Verbatim Transcript Toggle */}
      <section className="bg-dark-800/40 border border-dark-border rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowTranscript((prev) => !prev)}
          className="w-full flex items-center justify-between px-5 py-3 text-sm font-medium text-slate-300 hover:text-white transition-colors"
        >
          <span>Verbatim Transcript ({metrics.wordCount ?? 0} words)</span>
          <span className="text-xs text-primary-400">
            {showTranscript ? 'Hide' : 'Show'}
          </span>
        </button>
        {showTranscript && (
          <div className="px-5 pb-4 pt-2 border-t border-dark-border/60 text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
            {transcript || 'No speech was detected in this recording.'}
          </div>
        )}
      </section>

      {/* Grammar Issues */}
      {feedback.grammar_issues && feedback.grammar_issues.length > 0 && (
        <section>
          <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <CheckCircle2 className="text-primary-400" size={20} />
            Grammar Highlights
          </h3>
          <div className="space-y-2.5">
            {feedback.grammar_issues.map((issue, idx) => (
              <div
                key={idx}
                className="bg-dark-800/40 border border-dark-border rounded-xl p-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1.5">
                  <span className="line-through text-red-400/80 font-medium">
                    {issue.original}
                  </span>
                  <span className="hidden sm:inline text-slate-500">→</span>
                  <span className="text-secondary-400 font-medium">{issue.corrected}</span>
                </div>
                <p className="text-slate-400 text-sm">{issue.note}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Vocabulary Suggestions */}
      {feedback.vocabulary_suggestions && feedback.vocabulary_suggestions.length > 0 && (
        <section>
          <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <MessageCircle className="text-secondary-400" size={20} />
            Vocabulary Upgrades
          </h3>
          <div className="space-y-2.5">
            {feedback.vocabulary_suggestions.map((vocab, idx) => (
              <div
                key={idx}
                className="bg-dark-800/40 border border-dark-border rounded-xl p-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1.5">
                  <span className="text-slate-300 font-medium">"{vocab.used}"</span>
                  <span className="hidden sm:inline text-slate-500">→</span>
                  <span className="text-primary-400 font-medium">{vocab.suggested}</span>
                </div>
                <p className="text-slate-400 text-sm">{vocab.reason}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Fluency & Structure Details */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-dark-800/40 border border-dark-border rounded-xl p-5">
          <h4 className="font-semibold text-white mb-2 text-base">Fluency Feedback</h4>
          <p className="text-slate-300 text-sm leading-relaxed">{feedback.fluency_comment}</p>
        </div>

        <div className="bg-dark-800/40 border border-dark-border rounded-xl p-5">
          <h4 className="font-semibold text-white mb-2 text-base">Structure</h4>
          <p className="text-slate-300 text-sm leading-relaxed">{feedback.structure_comment}</p>
        </div>
      </section>

      {/* Bottom Actions: Retry Same Topic or New Topic */}
      <div className="pt-2 pb-4 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onRetrySameTopic}
          className="inline-flex items-center gap-2 bg-primary-500 hover:bg-primary-400 text-white font-semibold px-6 py-3.5 rounded-xl transition-all shadow-lg hover:shadow-[0_0_20px_rgba(139,92,246,0.35)]"
        >
          <RotateCcw size={18} />
          <span>Retry This Topic</span>
        </button>

        <button
          type="button"
          onClick={onNewTopic}
          className="group inline-flex items-center gap-2 bg-dark-700 border border-dark-border text-white font-medium px-6 py-3.5 rounded-xl hover:border-primary-500/50 transition-all shadow-lg"
        >
          <RefreshCw
            size={18}
            className="text-primary-400 group-hover:rotate-180 transition-transform duration-500"
          />
          <span>Try Another Topic</span>
        </button>
      </div>
    </div>
  );
}
