import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowRight,
  Trash2,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Calendar,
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
        <div className="w-10 h-10 rounded-full border-[3px] border-[#FFBF00]/30 border-t-[#E83F6F] animate-spin" />
        <p className="text-sm text-[#6D5E79] dark:text-[#F8F4F9]/70">Loading your history...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center flex-grow text-center space-y-4 animate-fade-in-up">
        <div className="bg-coral-100 dark:bg-coral-500/15 text-coral-500 dark:text-coral-400 p-5 rounded-3xl max-w-md text-sm font-medium">
          <AlertCircle className="mx-auto mb-2" size={24} />
          {error}
        </div>
        <button type="button" onClick={fetchHistory} className="btn-dark px-6 py-2.5 text-sm">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl w-full mx-auto flex flex-col animate-fade-in-up space-y-8 pb-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink-900 dark:text-white tracking-[-0.03em]">
            Your Progress
          </h1>
          <p className="text-sm text-ink-500 dark:text-zinc-400 mt-1">
            Past recordings, metrics, and coached improvements.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartPractice}
          className="btn-dark px-5 py-2.5 text-sm inline-flex items-center gap-1.5 self-start sm:self-auto"
        >
          <span>New Practice</span>
          <ArrowRight size={14} />
        </button>
      </div>

      {summary && (
        <div className="soft-panel rounded-3xl p-6 sm:px-8 grid grid-cols-2 sm:grid-cols-4 gap-6">
          <div>
            <div className="text-xs font-medium text-ink-500 dark:text-zinc-400">Sessions</div>
            <div className="font-display text-3xl font-bold text-ink-900 dark:text-white mt-1">
              {summary.totalSessions}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-[#6D5E79] dark:text-[#F8F4F9]/65">Avg Scores</div>
            <div className="font-display text-3xl font-bold text-[#18121E] dark:text-[#F8F4F9] mt-1">
              {summary.avgFluencyScore}{' '}
              <span className="text-sm font-normal text-[#9B8CA8]">/</span>{' '}
              <span className="text-[#FFBF00]">{summary.avgClarityScore}</span>
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-ink-500 dark:text-zinc-400">Avg Pace</div>
            <div className="font-display text-3xl font-bold text-ink-900 dark:text-white mt-1">
              {summary.avgWpm}{' '}
              <span className="text-sm font-normal text-ink-400 dark:text-zinc-500">WPM</span>
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-ink-500 dark:text-zinc-400">Avg Fillers</div>
            <div className="font-display text-3xl font-bold text-coral-500 mt-1">
              {summary.avgFillersPerMin}
              <span className="text-sm font-normal text-ink-400 dark:text-zinc-500">/min</span>
            </div>
          </div>
        </div>
      )}

      {sessions.length === 0 ? (
        <div className="soft-panel rounded-3xl p-10 text-center space-y-3">
          <p className="text-ink-900 dark:text-white font-semibold text-base">
            No saved sessions yet
          </p>
          <p className="text-sm text-ink-500 dark:text-zinc-400 max-w-md mx-auto">
            Record your first speech and your scores, pace, and coaching notes will appear here.
          </p>
          <button type="button" onClick={onStartPractice} className="btn-dark px-6 py-3 text-sm mt-2">
            Start First Speech
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {sessions.map((item) => {
            const isExpanded = expandedId === item.id;
            const fb = item.feedback || {};
            return (
              <div key={item.id}>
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
                  className="soft-panel p-4 rounded-2xl flex items-start justify-between gap-4 cursor-pointer hover:border-[#E83F6F]/40 transition-colors"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FFBF00] text-[#18121E] font-semibold">
                        {item.category || 'Impromptu'}
                      </span>
                      <span className="text-ink-400 dark:text-zinc-500 flex items-center gap-1">
                        <Calendar size={11} />
                        {formatDate(item.created_at)}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base font-semibold text-ink-900 dark:text-white truncate">
                      {item.topic}
                    </p>
                    <div className="flex flex-wrap gap-3 text-xs font-mono text-ink-500 dark:text-zinc-400">
                      <span>Fluency {item.fluency_score}/10</span>
                      <span>·</span>
                      <span>Clarity {item.clarity_score}/10</span>
                      <span>·</span>
                      <span>{item.wpm} WPM</span>
                      <span>·</span>
                      <span>{item.pause_count} pauses</span>
                      <span>·</span>
                      <span>{item.filler_count} fillers</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => handleDelete(e, item.id)}
                      className="p-2 rounded-full text-ink-400 dark:text-zinc-500 hover:text-coral-500 dark:hover:text-coral-400 hover:bg-coral-100 dark:hover:bg-coral-500/15 transition-colors"
                      aria-label="Delete session"
                    >
                      <Trash2 size={14} />
                    </button>
                    <span className="text-ink-400 dark:text-zinc-500 p-1">
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </span>
                  </div>
                </div>

                {isExpanded && (
                  <div className="mx-4 mb-4 p-5 rounded-2xl soft-panel space-y-3 text-sm">
                    {fb.clarity_comment && (
                      <div>
                        <span className="text-xs font-semibold text-ink-500 dark:text-zinc-400 block mb-0.5">
                          Clarity
                        </span>
                        <p className="text-ink-700 dark:text-zinc-300 leading-relaxed">
                          {fb.clarity_comment}
                        </p>
                      </div>
                    )}

                    {fb.improved_rewrite && (
                      <div className="p-4 rounded-2xl bg-sky-100/70 dark:bg-sky-500/10">
                        <span className="text-xs font-semibold text-sky-500 dark:text-sky-400 block mb-1">
                          Stronger Version
                        </span>
                        <p className="text-ink-900 dark:text-white font-medium leading-relaxed">
                          “{fb.improved_rewrite}”
                        </p>
                      </div>
                    )}

                    {item.transcript && (
                      <div>
                        <span className="text-xs font-semibold text-ink-500 dark:text-zinc-400 block mb-0.5">
                          Transcript ({item.word_count} words)
                        </span>
                        <p className="text-ink-700 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap">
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
