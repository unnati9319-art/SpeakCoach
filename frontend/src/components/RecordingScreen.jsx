import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Square, Clock, StickyNote, ChevronDown, ChevronUp, Mic } from 'lucide-react';

const BAR_COUNT = 16;
const VAD_SAMPLE_INTERVAL_MS = 50;
const MIN_PAUSE_MS = 600;
const LONG_PAUSE_SEC = 1.5;

function formatClock(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function selectSupportedMimeType() {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4',
  ];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || '';
}

export default function RecordingScreen({
  topic,
  speakTime = 60,
  prepNotes = '',
  onComplete,
  onBack,
}) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPreparingMic, setIsPreparingMic] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [audioLevels, setAudioLevels] = useState(() => Array(BAR_COUNT).fill(0.08));
  const [voiceDetected, setVoiceDetected] = useState(false);
  const [livePauseCount, setLivePauseCount] = useState(0);
  const [showNotes, setShowNotes] = useState(Boolean(prepNotes.trim()));
  const [error, setError] = useState(null);
  const [retryTrigger, setRetryTrigger] = useState(0);

  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioContextRef = useRef(null);
  const vadIntervalRef = useRef(null);
  const chunksRef = useRef([]);
  const hasCompletedRef = useRef(false);
  const isStoppingRef = useRef(false);
  const elapsedRef = useRef(0);
  const onCompleteRef = useRef(onComplete);

  const vadStateRef = useRef({
    startMs: 0,
    hasSpoken: false,
    noiseFloor: 0.012,
    isSilent: true,
    silenceStartMs: 0,
    activeSpeechMs: 0,
    pauses: [],
  });

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const releaseMediaResources = useCallback(() => {
    if (vadIntervalRef.current) {
      clearInterval(vadIntervalRef.current);
      vadIntervalRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
  }, []);

  const buildFinalMetrics = useCallback((durationSec) => {
    const vad = vadStateRef.current;
    const pauses = [...vad.pauses];

    if (vad.hasSpoken && vad.isSilent && vad.silenceStartMs > 0) {
      const trailingMs = Date.now() - vad.silenceStartMs;
      if (trailingMs >= MIN_PAUSE_MS && trailingMs < durationSec * 1000) {
        pauses.push({
          startSec: Number(((vad.silenceStartMs - vad.startMs) / 1000).toFixed(1)),
          durationSec: Number((trailingMs / 1000).toFixed(1)),
        });
      }
    }

    const totalSilenceSec = Number(
      pauses.reduce((sum, p) => sum + p.durationSec, 0).toFixed(1)
    );
    const longPauseCount = pauses.filter((p) => p.durationSec >= LONG_PAUSE_SEC).length;
    const longestPauseSec = pauses.reduce((max, p) => Math.max(max, p.durationSec), 0);

    return {
      durationSec,
      speakingSec: Number((vad.activeSpeechMs / 1000).toFixed(1)),
      pauseCount: pauses.length,
      longPauseCount,
      longestPauseSec: Number(longestPauseSec.toFixed(1)),
      totalSilenceSec,
      pauses,
    };
  }, []);

  const stopAndFinish = useCallback(() => {
    if (hasCompletedRef.current || isStoppingRef.current) return;
    isStoppingRef.current = true;
    setIsRecording(false);

    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      try {
        recorder.stop();
      } catch (stopErr) {
        console.warn('MediaRecorder stop warning:', stopErr);
        releaseMediaResources();
      }
    } else {
      releaseMediaResources();
    }
  }, [releaseMediaResources]);

  useEffect(() => {
    if (!isRecording) return undefined;

    const timer = setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        elapsedRef.current = next;
        if (speakTime > 0 && next >= speakTime) {
          clearInterval(timer);
          queueMicrotask(stopAndFinish);
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRecording, speakTime, stopAndFinish]);

  useEffect(() => {
    let cancelled = false;

    async function startAudioRecording() {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
        setIsPreparingMic(false);
        setError('Your browser does not support audio recording.');
        return;
      }

      setIsPreparingMic(true);
      setError(null);
      setElapsedSeconds(0);
      setLivePauseCount(0);
      setVoiceDetected(false);
      chunksRef.current = [];
      hasCompletedRef.current = false;
      isStoppingRef.current = false;
      elapsedRef.current = 0;

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        mediaStreamRef.current = stream;

        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const audioCtx = new AudioCtx();
        audioContextRef.current = audioCtx;
        if (audioCtx.state === 'suspended') {
          await audioCtx.resume();
        }

        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 1024;
        analyser.smoothingTimeConstant = 0.55;
        source.connect(analyser);

        const timeData = new Uint8Array(analyser.fftSize);
        const freqData = new Uint8Array(analyser.frequencyBinCount);

        vadStateRef.current = {
          startMs: Date.now(),
          hasSpoken: false,
          noiseFloor: 0.012,
          isSilent: true,
          silenceStartMs: 0,
          activeSpeechMs: 0,
          pauses: [],
        };

        vadIntervalRef.current = setInterval(() => {
          analyser.getByteTimeDomainData(timeData);
          analyser.getByteFrequencyData(freqData);

          let sumSquares = 0;
          for (let i = 0; i < timeData.length; i++) {
            const normalized = (timeData[i] - 128) / 128;
            sumSquares += normalized * normalized;
          }
          const rms = Math.sqrt(sumSquares / timeData.length);

          const bars = [];
          const step = Math.max(1, Math.floor((freqData.length * 0.45) / BAR_COUNT));
          for (let b = 0; b < BAR_COUNT; b++) {
            const idx = Math.min(freqData.length - 1, b * step + 1);
            const boost = Math.min(1, Math.max(0.08, (freqData[idx] / 255) * 1.45 + rms * 1.5));
            bars.push(boost);
          }
          setAudioLevels(bars);

          const now = Date.now();
          const vad = vadStateRef.current;

          if (rms < vad.noiseFloor * 1.4) {
            vad.noiseFloor = vad.noiseFloor * 0.92 + rms * 0.08;
          }
          const threshold = Math.max(0.014, Math.min(0.045, vad.noiseFloor * 2.2));
          const isSpeakingNow = rms >= threshold;

          if (isSpeakingNow) {
            if (!vad.hasSpoken) {
              vad.hasSpoken = true;
              setVoiceDetected(true);
            }
            if (vad.isSilent && vad.silenceStartMs > 0) {
              const pauseMs = now - vad.silenceStartMs;
              if (pauseMs >= MIN_PAUSE_MS) {
                vad.pauses.push({
                  startSec: Number(((vad.silenceStartMs - vad.startMs) / 1000).toFixed(1)),
                  durationSec: Number((pauseMs / 1000).toFixed(1)),
                });
                setLivePauseCount(vad.pauses.length);
              }
            }
            vad.isSilent = false;
            vad.silenceStartMs = 0;
            vad.activeSpeechMs += VAD_SAMPLE_INTERVAL_MS;
          } else if (vad.hasSpoken && !vad.isSilent) {
            vad.isSilent = true;
            vad.silenceStartMs = now;
          }
        }, VAD_SAMPLE_INTERVAL_MS);

        const preferredMime = selectSupportedMimeType();
        const recorder = preferredMime
          ? new MediaRecorder(stream, { mimeType: preferredMime })
          : new MediaRecorder(stream);

        recorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            chunksRef.current.push(event.data);
          }
        };

        recorder.onstop = () => {
          releaseMediaResources();
          if (cancelled || hasCompletedRef.current) return;
          hasCompletedRef.current = true;

          const finalMime = recorder.mimeType || preferredMime || 'audio/webm';
          const audioBlob = new Blob(chunksRef.current, { type: finalMime });
          const audioUrl = URL.createObjectURL(audioBlob);
          const durationSec = Math.max(
            elapsedRef.current,
            Math.round((Date.now() - vadStateRef.current.startMs) / 1000)
          );
          const audioMetrics = buildFinalMetrics(durationSec);

          onCompleteRef.current({
            audioBlob,
            audioUrl,
            mimeType: finalMime,
            durationSeconds: durationSec,
            audioMetrics,
          });
        };

        mediaRecorderRef.current = recorder;
        recorder.start(250);
        setIsPreparingMic(false);
        setIsRecording(true);
      } catch (err) {
        if (cancelled) return;
        console.error('Microphone setup failed:', err);
        releaseMediaResources();
        setIsPreparingMic(false);
        setIsRecording(false);

        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setError(
            'Microphone permission was denied. Please allow microphone access in your browser site settings and try again.'
          );
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          setError('No microphone detected. Please connect or enable a microphone and try again.');
        } else {
          setError(`Could not access microphone: ${err.message || err.name}`);
        }
      }
    }

    startAudioRecording();

    return () => {
      cancelled = true;
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.ondataavailable = null;
          mediaRecorderRef.current.onstop = null;
          mediaRecorderRef.current.stop();
        } catch (cleanupErr) {
          console.warn('Recorder cleanup warning:', cleanupErr);
        }
      }
      releaseMediaResources();
    };
  }, [retryTrigger, buildFinalMetrics, releaseMediaResources]);

  const handleRetryMic = () => {
    setRetryTrigger((n) => n + 1);
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center flex-grow text-center animate-fade-in-up">
        <div className="bg-primary-500/10 border border-primary-500/35 text-primary-200 p-6 rounded-xl mb-6 max-w-md">
          <p className="text-base leading-relaxed">{error}</p>
        </div>
        <div className="flex gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="ray-card text-raygrey-100 px-6 py-2.5 rounded-xl hover:text-white transition"
            >
              Back to Topics
            </button>
          )}
          <button
            type="button"
            onClick={handleRetryMic}
            className="ray-btn-light px-6 py-2.5 rounded-xl font-semibold"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const hasTimeLimit = speakTime > 0;
  const remainingSeconds = hasTimeLimit ? Math.max(0, speakTime - elapsedSeconds) : 0;
  const isNearEnd = hasTimeLimit && remainingSeconds <= 10;
  const progressPercent = hasTimeLimit
    ? Math.min(100, (elapsedSeconds / speakTime) * 100)
    : 0;

  return (
    <div className="flex flex-col h-full animate-fade-in-up space-y-5">
      {/* Header + Recording Timer */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-primary-400">
            Topic
          </span>
          <h2 className="text-lg sm:text-xl font-semibold tracking-[-0.01em] text-white mt-0.5 leading-snug">
            {topic}
          </h2>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0">
          <div
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border text-sm font-mono font-semibold tabular-nums ${
              isNearEnd
                ? 'bg-primary-500/20 border-primary-500/50 text-primary-200'
                : 'bg-dark-900/80 border-dark-border text-white'
            }`}
          >
            <Clock size={14} className={isNearEnd ? 'text-primary-400' : 'text-secondary-500'} />
            <span>
              {hasTimeLimit ? formatClock(remainingSeconds) : formatClock(elapsedSeconds)}
            </span>
            {!hasTimeLimit && <span className="text-xs text-raygrey-300 font-normal">elapsed</span>}
          </div>

          {isRecording && (
            <div className="flex items-center space-x-2 bg-primary-500/10 border border-primary-500/35 text-primary-400 px-3 py-1.5 rounded-lg shadow-[0_0_16px_rgba(255,99,99,0.2)] animate-pulse">
              <div className="w-2 h-2 bg-primary-500 rounded-full shadow-[0_0_8px_rgba(255,99,99,0.9)]" />
              <span className="text-[11px] font-mono font-semibold uppercase tracking-wide">
                Rec
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Optional Prep Notes Reference */}
      {prepNotes.trim() && (
        <div className="ray-card rounded-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowNotes((prev) => !prev)}
            className="w-full flex items-center justify-between px-4 py-2 text-xs font-medium text-raygrey-100 hover:text-white transition-colors"
          >
            <span className="flex items-center gap-1.5">
              <StickyNote size={13} className="text-secondary-500" />
              Your Prep Notes
            </span>
            {showNotes ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {showNotes && (
            <p className="px-4 pb-3 text-xs sm:text-sm text-raygrey-200 whitespace-pre-wrap border-t border-dark-border pt-2">
              {prepNotes}
            </p>
          )}
        </div>
      )}

      {/* Live Audio Visualizer & Mic Status */}
      <div className="flex-grow bg-dark-900/75 rounded-2xl border border-dark-border min-h-[240px] flex flex-col overflow-hidden shadow-inner">
        {hasTimeLimit && (
          <div className="w-full h-1 bg-dark-800">
            <div
              className={`h-full transition-all duration-1000 ease-linear ${
                isNearEnd
                  ? 'bg-primary-500'
                  : 'bg-gradient-to-r from-primary-500 to-primary-200'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}

        <div className="flex-grow flex flex-col items-center justify-center p-6 text-center space-y-6">
          {isPreparingMic ? (
            <p className="text-raygrey-200 font-mono text-sm animate-pulse">
              Connecting to microphone...
            </p>
          ) : (
            <>
              <div className="relative flex items-center justify-center">
                <div
                  className={`absolute inset-0 rounded-full blur-xl transition-opacity duration-300 ${
                    voiceDetected ? 'bg-primary-500/35 opacity-100' : 'bg-primary-500/15 opacity-60'
                  }`}
                />
                <div className="relative p-4 rounded-2xl bg-dark-700 border border-white/10 text-primary-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
                  <Mic size={26} />
                </div>
              </div>

              {/* Reactive Audio Bars */}
              <div className="flex items-center justify-center gap-1.5 h-20 w-full max-w-sm px-4">
                {audioLevels.map((lvl, idx) => (
                  <div
                    key={idx}
                    className="w-2 rounded-full bg-gradient-to-t from-primary-600 via-primary-500 to-primary-200 transition-all duration-75"
                    style={{
                      height: `${Math.round(lvl * 100)}%`,
                      opacity: 0.42 + lvl * 0.58,
                    }}
                  />
                ))}
              </div>

              <div className="space-y-1.5">
                <p className="text-white font-medium text-base">
                  {voiceDetected
                    ? 'Listening clearly — keep going!'
                    : 'Start speaking whenever you are ready...'}
                </p>
                <p className="text-xs font-mono text-raygrey-300">
                  Verbatim transcription with pauses &amp; fillers measured after you stop.
                  {livePauseCount > 0 ? ` · Pauses: ${livePauseCount}` : ''}
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Stop Action */}
      <div className="flex justify-center mt-auto">
        <button
          type="button"
          onClick={stopAndFinish}
          disabled={isPreparingMic}
          className="group relative flex items-center space-x-2 ray-card text-white font-medium px-8 py-3 rounded-xl hover:border-primary-500/60 transition-all duration-200 active:scale-95 overflow-hidden disabled:opacity-50"
        >
          <div className="absolute inset-0 bg-primary-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
          <Square size={14} fill="currentColor" className="text-primary-500 relative z-10" />
          <span className="relative z-10 text-sm sm:text-base tracking-wide">
            Stop &amp; Analyze
          </span>
        </button>
      </div>
    </div>
  );
}
