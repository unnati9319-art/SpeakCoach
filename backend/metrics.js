const SINGLE_HESITATION_FILLERS = ['um', 'umm', 'uh', 'uhh', 'er', 'erm', 'hmm', 'hm'];
const PHRASE_FILLERS = ['you know', 'i mean', 'kind of', 'sort of'];
const CRUTCH_WORDS = ['basically', 'actually', 'literally'];

/**
 * Normalize repeated filler variants (e.g., "ummm" -> "umm", "uhhh" -> "uhh")
 * for cleaner breakdown grouping.
 */
function normalizeToken(raw) {
  const cleaned = raw.toLowerCase().replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, '');
  if (/^u+m+$/.test(cleaned)) return 'um';
  if (/^u+h+$/.test(cleaned)) return 'uh';
  if (/^e+r+m+$/.test(cleaned)) return 'erm';
  if (/^h+m+$/.test(cleaned)) return 'hmm';
  return cleaned;
}

/**
 * Count filler words and phrases deterministically from a verbatim transcript.
 */
export function analyzeFillers(transcript) {
  const text = String(transcript || '').trim();
  if (!text) {
    return { total: 0, breakdown: [] };
  }

  const counts = new Map();
  const increment = (label, amount = 1) => {
    counts.set(label, (counts.get(label) || 0) + amount);
  };

  // Multi-word filler phrases
  const lowered = text.toLowerCase();
  for (const phrase of PHRASE_FILLERS) {
    const regex = new RegExp(`\\b${phrase.replace(/\s+/g, '\\s+')}\\b`, 'g');
    const matches = lowered.match(regex);
    if (matches && matches.length > 0) {
      increment(phrase, matches.length);
    }
  }

  // Single-word hesitation fillers & verbal crutches
  const tokens = text.split(/\s+/).map(normalizeToken).filter(Boolean);
  const hesitationSet = new Set(SINGLE_HESITATION_FILLERS);
  const crutchSet = new Set(CRUTCH_WORDS);

  for (const token of tokens) {
    if (hesitationSet.has(token) || crutchSet.has(token)) {
      increment(token, 1);
    }
  }

  const breakdown = Array.from(counts.entries())
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count);

  const total = breakdown.reduce((sum, item) => sum + item.count, 0);
  return { total, breakdown };
}

/**
 * Classify speaking pace in words per minute.
 */
function classifyPace(wpm) {
  if (!wpm || wpm <= 0) return 'Too short to measure';
  if (wpm < 100) return 'Slow / Deliberate';
  if (wpm <= 155) return 'Natural & Clear';
  return 'Fast';
}

/**
 * Compute deterministic speech metrics combining transcript analysis and browser VAD pause telemetry.
 */
export function computeSpeechMetrics({
  transcript = '',
  durationSeconds = 0,
  audioMetrics = {},
} = {}) {
  const cleanText = String(transcript || '').trim();
  const words = cleanText
    ? cleanText.split(/\s+/).filter((w) => /[a-z0-9]/i.test(w))
    : [];
  const wordCount = words.length;

  const safeDuration = Math.max(0, Number(durationSeconds) || Number(audioMetrics.durationSec) || 0);
  const durationMinutes = safeDuration / 60;
  const wpm = safeDuration >= 3 && wordCount > 0 ? Math.round(wordCount / durationMinutes) : 0;

  const speakingSec = Math.max(0, Number(audioMetrics.speakingSec) || 0);
  const activeWpm =
    speakingSec >= 3 && wordCount > 0 ? Math.round(wordCount / (speakingSec / 60)) : wpm;

  const fillers = analyzeFillers(cleanText);
  const fillersPerMinute =
    safeDuration >= 5 ? Number((fillers.total / durationMinutes).toFixed(1)) : fillers.total;

  const rawPauses = Array.isArray(audioMetrics.pauses) ? audioMetrics.pauses : [];
  const pauses = rawPauses
    .map((p) => ({
      startSec: Number(Number(p.startSec || 0).toFixed(1)),
      durationSec: Number(Number(p.durationSec || 0).toFixed(1)),
    }))
    .filter((p) => p.durationSec >= 0.5);

  const pauseCount =
    typeof audioMetrics.pauseCount === 'number' ? audioMetrics.pauseCount : pauses.length;
  const longPauseCount =
    typeof audioMetrics.longPauseCount === 'number'
      ? audioMetrics.longPauseCount
      : pauses.filter((p) => p.durationSec >= 1.5).length;
  const longestPauseSec =
    typeof audioMetrics.longestPauseSec === 'number'
      ? Number(audioMetrics.longestPauseSec.toFixed(1))
      : pauses.reduce((max, p) => Math.max(max, p.durationSec), 0);
  const totalSilenceSec =
    typeof audioMetrics.totalSilenceSec === 'number'
      ? Number(audioMetrics.totalSilenceSec.toFixed(1))
      : Number(pauses.reduce((sum, p) => sum + p.durationSec, 0).toFixed(1));

  return {
    durationSec: Number(safeDuration.toFixed(1)),
    speakingSec: Number((speakingSec || Math.max(0, safeDuration - totalSilenceSec)).toFixed(1)),
    wordCount,
    wpm,
    activeWpm,
    paceLabel: classifyPace(wpm),
    fillerCount: fillers.total,
    fillersPerMinute,
    fillerBreakdown: fillers.breakdown,
    pauseCount,
    longPauseCount,
    longestPauseSec,
    totalSilenceSec,
    pauses,
  };
}
