import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowRight,
  Trash2,
  ChevronDown,
  ChevronUp,
  Gauge,
  AlertCircle,
  Sparkles,
  Calendar,
  Award,
} from 'lucide-react';
import { apiUrl } from '../config/api';

function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export default function HistoryScreen({ authToken, onStartPractice }) {
  const [sessions, setSessions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHistory = useCallback(async () => {
    if (!authToken) {
      setLoading(false);
      setError('Please log in to view your speaking history.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await fetch(apiUrl('/api/sessions'), {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to load sessions.');
      }

      setSessions(data.sessions || []);
      setSummary(data.summary || null);
    } catch (err) {
      setError(err.message || 'Could not load practice history.');
    } finally {
      setLoading(false);
    }
  }, [authToken]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    try {
      const response = await fetch(apiUrl(`/api/sessions/${id}`), {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      if (!response.ok) return;
      setSessions((prev) => prev.filter((item) => item.id !== id));
      fetchHistory();
    } catch (err) {
      console.error('Delete session failed:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center flex-grow space-y-4 animate-fade-in-up">
        <div className="w-12 h-12 rounded-full border-4 border-dark-600 border-t-primary-500 animate-spin" />
        <p className="text-sm font-mono text-raygrey-200">Loading your practice history...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center flex-grow text-center space-y-4 animate-fade-in-up">
        <div className="bg-primary-500/10 border border-primary-500/35 text-primary-200 p-5 rounded-xl max-w-md text-sm">
          <AlertCircle className="mx-auto mb-2 text-primary-500" size={26} />
          {error}
        </div>
        <button
          type="button"
          onClick={fetchHistory}
          className="ray-btn-light px-5 py-2.5 rounded-xl text-sm font-semibold"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full animate-fade-in-up space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-white tracking-[-0.02em]">
            Progress &amp; History
          </h2>
          <p className="text-xs sm:text-sm text-raygrey-200 mt-0.5">
            Track your speaking speed, fillers, pauses, and clarity over time.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartPractice}
          className="ray-btn-light rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 self-start sm:self-auto"
        >
          <span>New Practice</span>
          <ArrowRight size={14} />
        </button>
      </div>

      {/* Summary Stats */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="ray-card rounded-xl p-4">
            <div className="flex items-center gap-1.5 text-xs text-raygrey-200 mb-1">
              <Award size={13} className="text-primary-400" />
              <span>Sessions</span>
            </div>
            <div className="text-2xl font-mono font-bold text-white">
              {summary.totalSessions}
            </div>
          </div>

          <div className="ray-card rounded-xl p-4">
            <div className="flex items-center gap-1.5 text-xs text-raygrey-200 mb-1">
              <Sparkles size={13} className="text-mint-400" />
              <span>Avg Scores</span>
            </div>
            <div className="text-lg font-mono font-bold text-white">
              {summary.avgFluencyScore} <span className="text-xs text-raygrey-300 font-normal">flu</span> ·{' '}
              {summary.avgClarityScore} <span className="text-xs text-raygrey-300 font-normal">clr</span>
            </div>
          </div>

          <div className="ray-card rounded-xl p-4">
            <div className="flex items-center gap-1.5 text-xs text-raygrey-200 mb-1">
              <Gauge size={13} className="text-secondary-500" />
              <span>Avg Pace</span>
            </div>
            <div className="text-2xl font-mono font-bold text-white">
              {summary.avgWpm} <span className="text-xs text-raygrey-300 font-normal">WPM</span>
            </div>
          </div>

          <div className="ray-card rounded-xl p-4">
            <div className="flex items-center gap-1.5 text-xs text-raygrey-200 mb-1">
              <AlertCircle size={13} className="text-primary-500" />
              <span>Avg Fillers</span>
            </div>
            <div className="text-2xl font-mono font-bold text-white">
              {summary.avgFillersPerMin}
              <span className="text-xs text-raygrey-300 font-normal">/min</span>
            </div>
          </div>
        </div>
      )}

      {/* Sessions List */}
      {sessions.length === 0 ? (
        <div className="flex-grow flex flex-col items-center justify-center text-center ray-card rounded-2xl p-8 space-y-3">
          <p className="text-white font-medium">No saved sessions yet</p>
          <p className="text-xs sm:text-sm text-raygrey-200 max-w-sm">
            Complete your first practice speech and your metrics, transcript, and AI coaching will appear here automatically.
          </p>
          <button
            type="button"
            onClick={onStartPractice}
            className="ray-btn-light rounded-xl px-5 py-2.5 text-sm font-semibold mt-2"
          >
            Start First Speech
          </button>
        </div>
      ) : (
        <div className="space-y-3 overflow-y-auto custom-scrollbar pr-1 max-h-[340px]">
          {sessions.map((item) => {
            const isExpanded = expandedId === item.id;
            const fb = item.feedback || {};
            return (
              <div key={item.id} className="ray-card rounded-xl overflow-hidden">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setExpandedId(isExpanded ? null : item.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setExpandedId(isExpanded ? null : item.id);
                    }
                  }}
                  className="p-4 flex items-start justify-between gap-3 cursor-pointer hover:bg-white/[0.02] transition-colors"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                      <span className="px-2 py-0.5 rounded bg-primary-500/15 text-primary-400 border border-primary-500/30">
                        {item.category || 'Impromptu'}
                      </span>
                      <span className="text-raygrey-300 flex items-center gap-1">
                        <Calendar size={11} />
                        {formatDate(item.created_at)}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base font-medium text-white truncate">
                      {item.topic}
                    </p>
                    <div className="flex flex-wrap gap-3 text-xs font-mono text-raygrey-200">
                      <span>Fluency: {item.fluency_score}/10</span>
                      <span>Clarity: {item.clarity_score}/10</span>
                      <span>{item.wpm} WPM</span>
                      <span>{item.pause_count} pauses</span>
                      <span>{item.filler_count} fillers</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => handleDelete(e, item.id)}
                      className="p-1.5 rounded-lg text-raygrey-300 hover:text-primary-400 hover:bg-primary-500/10 transition-colors"
                      aria-label="Delete session"
                    >
                      <Trash2 size={14} />
                    </button>
                    <span className="text-raygrey-300">
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </span>
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-4 pb-4 pt-3 border-t border-dark-border space-y-3 text-xs sm:text-sm">
                    {fb.clarity_comment && (
                      <div>
                        <span className="font-mono text-[11px] uppercase tracking-wider text-secondary-500 block mb-1">
                          Clarity
                        </span>
                        <p className="text-raygrey-100 leading-relaxed">{fb.clarity_comment}</p>
                      </div>
                    )}

                    {fb.improved_rewrite && (
                      <div className="p-3 rounded-lg bg-primary-500/10 border border-primary-500/25">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-primary-400 block mb-1">
                          Stronger Version
                        </span>
                        <p className="text-raygrey-50 italic leading-relaxed">
                          "{fb.improved_rewrite}"
                        </p>
                      </div>
                    )}

                    {item.transcript && (
                      <div>
                        <span className="font-mono text-[11px] uppercase tracking-wider text-raygrey-300 block mb-1">
                          Transcript ({item.word_count} words)
                        </span>
                        <p className="text-raygrey-200 leading-relaxed whitespace-pre-wrap">
                          {item.transcript}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
