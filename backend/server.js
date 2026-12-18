import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';
import { TOPIC_CATEGORIES, pickFallbackTopic } from './topics.js';
import { computeSpeechMetrics } from './metrics.js';
import {
  isSupabaseConfigured,
  getSupabaseAdmin,
  getAuthenticatedUser,
  ensureUserProfile,
  savePracticeSession,
  listUserSessions,
  deleteUserSession,
} from './supabase.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const app = express();
app.use(cors());
app.use(express.json({ limit: '25mb' }));

const rawApiKey = process.env.GEMINI_API_KEY?.trim() || '';
const hasConfiguredApiKey = rawApiKey.length > 0 && rawApiKey !== 'your_key_here';
const ai = hasConfiguredApiKey ? new GoogleGenAI({ apiKey: rawApiKey }) : null;

const DEFAULT_MODEL_CANDIDATES = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.8-flash',
];
const MODEL_CANDIDATES = Array.from(
  new Set([
    ...(process.env.GEMINI_MODEL?.trim() ? [process.env.GEMINI_MODEL.trim()] : []),
    ...DEFAULT_MODEL_CANDIDATES,
  ])
);
const TRANSCRIBE_MODELS = [
  'gemini-3.5-transcribe',
  'gemini-transcribe-1',
  'gemini-3.5-flash-lite',
];
const GEMINI_TIMEOUT_MS = 18000;
const VALID_DIFFICULTIES = new Set(['Easy', 'Medium', 'Challenging']);

const TRANSCRIBE_PROMPT = `Transcribe the spoken audio verbatim in English.
Important rules:
- Preserve filler words and hesitations exactly as spoken (such as "um", "uh", "er", "erm", "like", "you know", repeated words, or false starts).
- Do NOT polish grammar or rewrite sentences.
- If there is no intelligible speech (silence or background noise only), return an empty response with no placeholder text.`;

const FEEDBACK_SYSTEM_PROMPT = `You are an experienced, honest, encouraging spoken English coach helping speakers improve fluency, clarity, and delivery.
The user was given a topic, had a brief preparation window, then spoke spontaneously.
You will receive:
1) A verbatim transcript of their speech (which may contain filler words, hesitations, and spoken fragments)
2) Objective measured metrics (speaking pace in WPM, pause counts, longest pause, filler counts)
3) Optional topic and timing context.

Guidelines:
- Do NOT grade conversational speech as harshly as written academic essays; flag grammar errors only when they noticeably hurt naturalness or clarity.
- Use the provided measured pause/filler/WPM metrics directly—do not invent contradictory counts.
- Evaluate "clarity_score" (1-10) and "clarity_comment" on how clearly and coherently they conveyed their main message and stayed on topic.
- Provide 2-3 high-impact "top_fixes" (short, concrete actions for their next attempt).
- Provide an "improved_rewrite" that keeps their exact ideas and voice, tightened into a clear, confident spoken response.
- If the transcript is empty or very short (< 8 words), give low scores (1-2), note gently that little/no speech was captured, and encourage another attempt.

Respond ONLY in this exact JSON format with no extra text or markdown:
{
  "fluency_score": 0,
  "clarity_score": 0,
  "clarity_comment": "",
  "grammar_issues": [{"original": "", "corrected": "", "note": ""}],
  "filler_word_count": 0,
  "fluency_comment": "",
  "vocabulary_suggestions": [{"used": "", "suggested": "", "reason": ""}],
  "structure_comment": "",
  "top_fixes": [""],
  "improved_rewrite": "",
  "encouragement": ""
}`;

const TOPIC_SYSTEM_PROMPT = `You are a speaking coach creating crisp, engaging impromptu speaking prompts.
Generate ONE fresh, specific, open-ended speaking prompt tailored to the requested category and difficulty.
Avoid repeating any previously shown topics.
Respond ONLY in this exact JSON format with no extra text or markdown:
{
  "topic": "",
  "category": "",
  "tip": ""
}
Rules:
- "topic" should be 1 clear sentence or question (under 22 words) that is easy to understand at a glance.
- "category" must be one of: ${TOPIC_CATEGORIES.join(', ')}.
- "tip" should be 1 short practical speaking hint (under 20 words) for structuring the answer.`;

/**
 * Strip optional markdown code fences before parsing JSON from Gemini.
 */
function parseGeminiJson(text) {
  const cleaned = String(text || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

/**
 * Generate structured JSON from Gemini, falling back across fast models on errors/timeouts.
 */
async function generateJsonWithFallback({ contents, systemInstruction, temperature }) {
  let lastError;
  for (const model of MODEL_CANDIDATES) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          ...(typeof temperature === 'number' ? { temperature } : {}),
          abortSignal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
        },
      });
      return { data: parseGeminiJson(response.text), model };
    } catch (error) {
      lastError = error;
      console.warn(`Model ${model} failed (${error?.status || error?.name || 'error'}):`, error.message);
    }
  }
  throw lastError;
}

/**
 * Transcribe base64 audio verbatim using Gemini transcription models with fallback.
 */
async function transcribeAudioWithFallback({ audioBase64, mimeType }) {
  const baseMime = String(mimeType || 'audio/webm').split(';')[0].trim() || 'audio/webm';
  let lastError;

  for (const model of TRANSCRIBE_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [
          {
            role: 'user',
            parts: [
              { inlineData: { mimeType: baseMime, data: audioBase64 } },
              { text: TRANSCRIBE_PROMPT },
            ],
          },
        ],
        config: {
          abortSignal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
        },
      });

      const rawText = (response.text || '').trim();
      const cleaned = /^\[?(no speech|silence|inaudible|empty)\]?\.?$/i.test(rawText)
        ? ''
        : rawText;
      return { transcript: cleaned, model };
    } catch (error) {
      lastError = error;
      console.warn(`Transcribe model ${model} failed (${error?.status || error?.name || 'error'}):`, error.message);
    }
  }

  throw lastError;
}

/**
 * Generate coaching feedback from transcript, deterministic metrics, and session context.
 */
async function generateCoachingFeedback({ transcript, topic, prepTime, speakTime, metrics }) {
  const cleanTranscript = String(transcript || '').trim();

  if (!cleanTranscript) {
    return {
      fluency_score: 0,
      clarity_score: 0,
      clarity_comment: 'No spoken words were detected in this recording.',
      grammar_issues: [],
      filler_word_count: 0,
      fluency_comment:
        'It looks like no speech was captured. Make sure your microphone is unmuted and speak near the mic.',
      vocabulary_suggestions: [],
      structure_comment: 'Record at least 15-30 seconds so we can evaluate your structure and flow.',
      top_fixes: [
        'Check that the mic visualizer bars move while you speak.',
        'Speak clearly for at least 15-20 seconds before stopping.',
      ],
      improved_rewrite: '',
      encouragement:
        "No worries—check your mic input level and give this topic another try!",
    };
  }

  const contextLines = [];
  if (typeof topic === 'string' && topic.trim()) {
    contextLines.push(`Topic: ${topic.trim()}`);
  }
  if (typeof prepTime === 'number' && Number.isFinite(prepTime)) {
    contextLines.push(`Preparation time: ${prepTime} seconds`);
  }
  if (typeof speakTime === 'number' && Number.isFinite(speakTime) && speakTime > 0) {
    contextLines.push(`Configured/elapsed speak time: ${speakTime} seconds`);
  }
  if (metrics) {
    contextLines.push(
      `Measured metrics: ${metrics.wordCount} words, ${metrics.wpm} WPM (${metrics.paceLabel}), ${metrics.pauseCount} pauses (${metrics.longPauseCount} long pauses >= 1.5s, longest ${metrics.longestPauseSec}s), ${metrics.fillerCount} filler words`
    );
  }

  const userContent = `${contextLines.join('\n')}\n\nVerbatim spoken transcript:\n${cleanTranscript}`;
  const { data: feedback } = await generateJsonWithFallback({
    contents: userContent,
    systemInstruction: FEEDBACK_SYSTEM_PROMPT,
  });

  if (metrics && typeof metrics.fillerCount === 'number') {
    feedback.filler_word_count = metrics.fillerCount;
  }

  return feedback;
}

/**
 * Middleware-style helper that requires Supabase configuration and a verified user token.
 */
async function requireAuthenticatedUser(req, res) {
  if (!isSupabaseConfigured()) {
    res.status(503).json({
      error: 'Database is not configured on the backend server.',
    });
    return null;
  }

  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required. Please log in.' });
    return null;
  }
  return user;
}

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    geminiConfigured: hasConfiguredApiKey,
    supabaseConfigured: isSupabaseConfigured(),
    model: MODEL_CANDIDATES[0],
    fallbackModels: MODEL_CANDIDATES.slice(1),
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/topic', async (req, res) => {
  const { category = 'All', difficulty = 'Medium', excludeTopics = [] } = req.body || {};

  const safeCategory =
    category === 'All' || TOPIC_CATEGORIES.includes(category) ? category : 'All';
  const safeDifficulty = VALID_DIFFICULTIES.has(difficulty) ? difficulty : 'Medium';
  const recentExclusions = Array.isArray(excludeTopics)
    ? excludeTopics.slice(-15).map((t) => String(t).trim()).filter(Boolean)
    : [];

  if (!ai) {
    return res.json(pickFallbackTopic({ category: safeCategory, excludeTopics: recentExclusions }));
  }

  try {
    const promptLines = [
      `Category: ${safeCategory === 'All' ? 'Any (' + TOPIC_CATEGORIES.join(', ') + ')' : safeCategory}`,
      `Difficulty: ${safeDifficulty}`,
    ];
    if (recentExclusions.length > 0) {
      promptLines.push(`Avoid these recent topics:\n- ${recentExclusions.join('\n- ')}`);
    }

    const { data } = await generateJsonWithFallback({
      contents: promptLines.join('\n'),
      systemInstruction: TOPIC_SYSTEM_PROMPT,
      temperature: 1.0,
    });

    if (typeof data?.topic !== 'string' || !data.topic.trim()) {
      throw new Error('Invalid topic payload from Gemini');
    }

    const resolvedCategory = TOPIC_CATEGORIES.includes(data.category)
      ? data.category
      : safeCategory === 'All'
        ? 'Impromptu'
        : safeCategory;

    return res.json({
      topic: data.topic.trim(),
      category: resolvedCategory,
      tip: typeof data.tip === 'string' ? data.tip.trim() : '',
      source: 'ai',
    });
  } catch (error) {
    console.warn('Falling back to curated topic after Gemini error:', error.message);
    return res.json(pickFallbackTopic({ category: safeCategory, excludeTopics: recentExclusions }));
  }
});

app.post('/api/analyze-speech', async (req, res) => {
  try {
    const {
      audioBase64,
      mimeType,
      topic,
      category,
      prepTime,
      speakTime,
      durationSeconds,
      audioMetrics,
    } = req.body || {};

    if (typeof audioBase64 !== 'string' || !audioBase64.trim()) {
      return res.status(400).json({ error: 'Recorded audio (audioBase64) is required.' });
    }

    if (!ai) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the backend server. Add it to .env and restart.',
      });
    }

    const user = await getAuthenticatedUser(req);

    const { transcript, model: transcribeModel } = await transcribeAudioWithFallback({
      audioBase64,
      mimeType,
    });

    const metrics = computeSpeechMetrics({
      transcript,
      durationSeconds: durationSeconds ?? speakTime ?? 0,
      audioMetrics,
    });

    const feedback = await generateCoachingFeedback({
      transcript,
      topic,
      prepTime,
      speakTime: durationSeconds ?? speakTime,
      metrics,
    });

    // Save non-empty sessions for logged-in users
    let savedSessionId = null;
    if (user && transcript.trim().length > 0) {
      const saveResult = await savePracticeSession({
        user,
        topic,
        category,
        prepTime,
        durationSeconds: durationSeconds ?? speakTime ?? 0,
        transcript,
        metrics,
        feedback,
      });
      savedSessionId = saveResult.sessionId;
    }

    return res.json({
      transcript,
      transcribeModel,
      metrics,
      feedback,
      savedSessionId,
    });
  } catch (error) {
    console.error('Error analyzing speech:', error);
    return res.status(500).json({
      error: 'An error occurred while transcribing and analyzing your speech. Please try again.',
    });
  }
});

app.post('/api/feedback', async (req, res) => {
  try {
    const { transcript, topic, category, prepTime, speakTime, audioMetrics } = req.body || {};

    if (typeof transcript !== 'string') {
      return res.status(400).json({ error: 'Transcript is required and must be a string' });
    }

    if (!ai) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the backend server. Add it to .env and restart.',
      });
    }

    const user = await getAuthenticatedUser(req);

    const metrics = computeSpeechMetrics({
      transcript,
      durationSeconds: speakTime || 0,
      audioMetrics,
    });

    const feedback = await generateCoachingFeedback({
      transcript,
      topic,
      prepTime,
      speakTime,
      metrics,
    });

    let savedSessionId = null;
    if (user && transcript.trim().length > 0) {
      const saveResult = await savePracticeSession({
        user,
        topic,
        category,
        prepTime,
        durationSeconds: speakTime || 0,
        transcript,
        metrics,
        feedback,
      });
      savedSessionId = saveResult.sessionId;
    }

    return res.json({
      ...feedback,
      metrics,
      savedSessionId,
    });
  } catch (error) {
    console.error('Error generating feedback:', error);
    return res.status(500).json({ error: 'An error occurred while generating feedback. Please try again.' });
  }
});

app.get('/api/profile', async (req, res) => {
  const user = await requireAuthenticatedUser(req, res);
  if (!user) return;

  try {
    const profile = await ensureUserProfile(user);
    return res.json({ profile });
  } catch (error) {
    console.error('Error loading profile:', error);
    return res.status(500).json({ error: 'Failed to load profile.' });
  }
});

app.put('/api/profile', async (req, res) => {
  const user = await requireAuthenticatedUser(req, res);
  if (!user) return;

  try {
    const client = getSupabaseAdmin();
    const { name, phone } = req.body || {};

    const cleanName = typeof name === 'string' ? name.trim() : undefined;
    const cleanPhone = typeof phone === 'string' ? phone.trim() : undefined;

    const updates = {
      id: user.id,
      email: user.email || '',
      updated_at: new Date().toISOString(),
      ...(cleanName !== undefined ? { name: cleanName } : {}),
      ...(cleanPhone !== undefined ? { phone: cleanPhone } : {}),
    };

    const { data, error } = await client
      .from('profiles')
      .upsert(updates, { onConflict: 'id' })
      .select('*')
      .single();

    if (error) throw error;
    return res.json({ profile: data });
  } catch (error) {
    console.error('Error updating profile:', error);
    return res.status(500).json({ error: 'Failed to update profile.' });
  }
});

app.get('/api/sessions', async (req, res) => {
  const user = await requireAuthenticatedUser(req, res);
  if (!user) return;

  try {
    const result = await listUserSessions(user.id, req.query.limit);
    return res.json(result);
  } catch (error) {
    console.error('Error fetching sessions:', error);
    return res.status(500).json({ error: 'Failed to load practice history.' });
  }
});

app.delete('/api/sessions/:id', async (req, res) => {
  const user = await requireAuthenticatedUser(req, res);
  if (!user) return;

  try {
    const deleted = await deleteUserSession(user.id, req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Session not found.' });
    }
    return res.json({ deleted: true });
  } catch (error) {
    console.error('Error deleting session:', error);
    return res.status(500).json({ error: 'Failed to delete session.' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
