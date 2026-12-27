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
        <div className="w-10 h-10 rounded-full border-[3px] border-[#8B5CF6]/25 border-t-[#E83F6F] animate-spin" />
        <p className="text-sm text-[#6C5B7D] dark:text-[#B8A9C9]">Loading your history...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center flex-grow text-center space-y-4 animate-fade-in-up">
        <div className="max-w-md space-y-2 text-[#E83F6F]">
          <AlertCircle className="mx-auto" size={26} />
          <p className="text-sm font-medium">{error}</p>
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
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#18121E] dark:text-[#FFF9F5] tracking-[-0.03em]">
            Your Progress
          </h1>
          <p className="text-sm text-[#5E4D6E] dark:text-[#B8A9C9] mt-1">
            Past recordings, metrics, and coach notes.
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

      {/* Open Typographic Summary Strip (No Heavy Container Box) */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-4 border-y border-[#18121E]/[0.08] dark:border-white/[0.08]">
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-[#8D7B9E] dark:text-[#B8A9C9]">
              Sessions
            </div>
            <div className="font-display text-3xl font-bold text-[#18121E] dark:text-[#FFF9F5] mt-1">
              {summary.totalSessions}
            </div>
          </div>

          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-[#8D7B9E] dark:text-[#B8A9C9]">
              Avg Scores
            </div>
            <div className="font-display text-3xl font-bold text-[#18121E] dark:text-[#FFF9F5] mt-1">
              {summary.avgFluencyScore}{' '}
              <span className="text-sm font-normal text-[#9886AA]">/</span>{' '}
              <span className="text-[#8B5CF6] dark:text-[#FFBF00]">{summary.avgClarityScore}</span>
            </div>
          </div>

          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-[#8D7B9E] dark:text-[#B8A9C9]">
              Avg Pace
            </div>
            <div className="font-display text-3xl font-bold text-[#18121E] dark:text-[#FFF9F5] mt-1">
              {summary.avgWpm}{' '}
              <span className="text-sm font-normal text-[#8D7B9E]">WPM</span>
            </div>
          </div>

          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-[#8D7B9E] dark:text-[#B8A9C9]">
              Avg Fillers
            </div>
            <div className="font-display text-3xl font-bold text-[#E83F6F] mt-1">
              {summary.avgFillersPerMin}
              <span className="text-sm font-normal text-[#8D7B9E]">/min</span>
            </div>
          </div>
        </div>
      )}

      {sessions.length === 0 ? (
        <div className="py-12 text-center space-y-3">
          <p className="font-display text-lg font-semibold text-[#18121E] dark:text-[#FFF9F5]">
            No saved sessions yet
          </p>
          <p className="text-sm text-[#5E4D6E] dark:text-[#B8A9C9] max-w-md mx-auto">
            Record your first speech and your scores, pace, and coaching notes will appear here.
          </p>
          <button type="button" onClick={onStartPractice} className="btn-dark px-6 py-3 text-sm mt-2">
            Start First Speech
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#18121E]/[0.07] dark:divide-white/[0.08]">
          {sessions.map((item) => {
            const isExpanded = expandedId === item.id;
            const fb = item.feedback || {};
            return (
              <div key={item.id} className="py-1">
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
                  className="py-4 px-3 -mx-3 rounded-2xl flex items-start justify-between gap-4 cursor-pointer hover:bg-[#8B5CF6]/[0.06] dark:hover:bg-white/[0.04] transition-colors"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FFBF00]/20 text-[#9A6800] dark:text-[#FFBF00] font-semibold">
                        {item.category || 'Impromptu'}
                      </span>
                      <span className="text-[#8D7B9E] dark:text-[#B8A9C9]/70 flex items-center gap-1">
                        <Calendar size={11} />
                        {formatDate(item.created_at)}
                      </span>
                    </div>
                    <p className="font-display text-base sm:text-lg font-semibold text-[#18121E] dark:text-[#FFF9F5] truncate">
                      {item.topic}
                    </p>
                    <div className="flex flex-wrap gap-3 text-xs font-mono text-[#6C5B7D] dark:text-[#B8A9C9]">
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
                      className="p-2 rounded-full text-[#8D7B9E] hover:text-[#E83F6F] hover:bg-[#E83F6F]/10 transition-colors"
                      aria-label="Delete session"
                    >
                      <Trash2 size={14} />
                    </button>
                    <span className="text-[#8D7B9E] p-1">
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </span>
                  </div>
                </div>

                {isExpanded && (
                  <div className="pb-5 pt-2 px-3 space-y-4 text-sm">
                    {fb.clarity_comment && (
                      <div>
                        <span className="text-xs font-semibold text-[#7C3AED] dark:text-[#C4B5FD] block mb-0.5">
                          Clarity
                        </span>
                        <p className="text-[#3D2F4C] dark:text-[#FFF9F5]/85 leading-relaxed">
                          {fb.clarity_comment}
                        </p>
                      </div>
                    )}

                    {fb.improved_rewrite && (
                      <div className="p-4 rounded-2xl bg-gradient-to-r from-[#8B5CF6]/[0.10] to-[#E83F6F]/[0.08]">
                        <span className="text-xs font-semibold text-[#7C3AED] dark:text-[#FFBF00] block mb-1">
                          Stronger Version
                        </span>
                        <p className="text-[#18121E] dark:text-[#FFF9F5] font-medium leading-relaxed">
                          “{fb.improved_rewrite}”
                        </p>
                      </div>
                    )}

                    {item.transcript && (
                      <div>
                        <span className="text-xs font-semibold text-[#6C5B7D] dark:text-[#B8A9C9] block mb-0.5">
                          Transcript ({item.word_count} words)
                        </span>
                        <p className="text-[#5E4D6E] dark:text-[#B8A9C9] leading-relaxed whitespace-pre-wrap">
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
