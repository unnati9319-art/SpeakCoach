import { createClient } from '@supabase/supabase-js';

let cachedClient;
let cachedKey = '';

function getConfig() {
  const url = process.env.SUPABASE_URL?.trim() || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';
  const isValidUrl =
    /^https?:\/\//i.test(url) && !url.includes('your-project-id');
  const isValidKey =
    serviceKey.length > 0 && serviceKey !== 'your_supabase_service_role_key';
  return { url, serviceKey, configured: isValidUrl && isValidKey };
}

export function isSupabaseConfigured() {
  return getConfig().configured;
}

/**
 * Lazily construct the backend Supabase admin client from current env vars.
 */
export function getSupabaseAdmin() {
  const { url, serviceKey, configured } = getConfig();
  if (!configured) return null;

  const signature = `${url}:${serviceKey}`;
  if (!cachedClient || cachedKey !== signature) {
    cachedClient = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    cachedKey = signature;
  }
  return cachedClient;
}

/**
 * Verify a Supabase JWT from Authorization: Bearer <token> and return the auth user or null.
 */
export async function getAuthenticatedUser(req) {
  const client = getSupabaseAdmin();
  if (!client) return null;

  const header = req.headers?.authorization || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;

  const token = match[1].trim();
  if (!token) return null;

  try {
    const { data, error } = await client.auth.getUser(token);
    if (error || !data?.user) return null;
    return data.user;
  } catch (err) {
    console.warn('Supabase auth verification failed:', err.message);
    return null;
  }
}

/**
 * Ensure a profile row exists for an authenticated user.
 */
export async function ensureUserProfile(user) {
  const client = getSupabaseAdmin();
  if (!client || !user?.id) return null;

  const meta = user.user_metadata || {};
  const payload = {
    id: user.id,
    name: String(meta.full_name || meta.name || '').trim(),
    email: String(user.email || '').trim(),
    phone: String(meta.phone || '').trim(),
  };

  const { data, error } = await client
    .from('profiles')
    .upsert(payload, { onConflict: 'id', ignoreDuplicates: true })
    .select('*')
    .maybeSingle();

  if (error) {
    console.warn('Could not upsert profile:', error.message);
    return payload;
  }
  return data || payload;
}

/**
 * Persist an analyzed speaking session for an authenticated user without failing the response on DB errors.
 */
export async function savePracticeSession({
  user,
  topic,
  category = 'Impromptu',
  prepTime = 60,
  durationSeconds = 0,
  transcript = '',
  metrics = {},
  feedback = {},
}) {
  const client = getSupabaseAdmin();
  if (!client || !user?.id) {
    return { saved: false, sessionId: null };
  }

  try {
    await ensureUserProfile(user);

    const row = {
      user_id: user.id,
      topic: String(topic || 'Impromptu Practice').trim(),
      category: String(category || 'Impromptu').trim(),
      prep_time: Math.max(0, Math.round(Number(prepTime) || 0)),
      speak_duration: Math.max(0, Math.round(Number(durationSeconds) || Number(metrics.durationSec) || 0)),
      transcript: String(transcript || ''),
      word_count: Math.max(0, Math.round(Number(metrics.wordCount) || 0)),
      wpm: Math.max(0, Math.round(Number(metrics.wpm) || 0)),
      pause_count: Math.max(0, Math.round(Number(metrics.pauseCount) || 0)),
      long_pause_count: Math.max(0, Math.round(Number(metrics.longPauseCount) || 0)),
      longest_pause_sec: Number(Number(metrics.longestPauseSec || 0).toFixed(1)),
      filler_count: Math.max(0, Math.round(Number(metrics.fillerCount ?? feedback.filler_word_count) || 0)),
      fillers_per_minute: Number(Number(metrics.fillersPerMinute || 0).toFixed(1)),
      filler_breakdown: Array.isArray(metrics.fillerBreakdown) ? metrics.fillerBreakdown : [],
      fluency_score: Math.max(0, Math.min(10, Math.round(Number(feedback.fluency_score) || 0))),
      clarity_score: Math.max(0, Math.min(10, Math.round(Number(feedback.clarity_score) || 0))),
      feedback: feedback || {},
    };

    const { data, error } = await client
      .from('practice_sessions')
      .insert(row)
      .select('id')
      .single();

    if (error) {
      console.error('Failed to save practice session:', error.message);
      return { saved: false, sessionId: null };
    }

    return { saved: true, sessionId: data.id };
  } catch (err) {
    console.error('Unexpected DB save error:', err.message);
    return { saved: false, sessionId: null };
  }
}

/**
 * Compute aggregate progress statistics across a user's sessions.
 */
function summarizeSessions(sessions) {
  const totalSessions = sessions.length;
  if (totalSessions === 0) {
    return {
      totalSessions: 0,
      avgFluencyScore: 0,
      avgClarityScore: 0,
      avgWpm: 0,
      avgFillersPerMin: 0,
    };
  }

  const avg = (picker) =>
    Number((sessions.reduce((sum, s) => sum + (Number(picker(s)) || 0), 0) / totalSessions).toFixed(1));

  return {
    totalSessions,
    avgFluencyScore: avg((s) => s.fluency_score),
    avgClarityScore: avg((s) => s.clarity_score),
    avgWpm: Math.round(sessions.reduce((sum, s) => sum + (Number(s.wpm) || 0), 0) / totalSessions),
    avgFillersPerMin: avg((s) => s.fillers_per_minute),
  };
}

/**
 * Fetch practice sessions and summary stats for a specific user.
 */
export async function listUserSessions(userId, limit = 50) {
  const client = getSupabaseAdmin();
  if (!client) throw new Error('Supabase is not configured');

  const safeLimit = Math.max(1, Math.min(100, Number(limit) || 50));
  const { data, error } = await client
    .from('practice_sessions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(safeLimit);

  if (error) throw error;
  const sessions = data || [];
  return { sessions, summary: summarizeSessions(sessions) };
}

/**
 * Delete a single practice session owned by the given user.
 */
export async function deleteUserSession(userId, sessionId) {
  const client = getSupabaseAdmin();
  if (!client) throw new Error('Supabase is not configured');

  const { data, error } = await client
    .from('practice_sessions')
    .delete()
    .eq('id', sessionId)
    .eq('user_id', userId)
    .select('id');

  if (error) throw error;
  return Array.isArray(data) && data.length > 0;
}
