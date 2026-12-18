import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Square, Clock, StickyNote, ChevronDown, ChevronUp, Mic } from 'lucide-react';

const VAD_SAMPLE_INTERVAL_MS = 50;
const MIN_PAUSE_MS = 600;
const LONG_PAUSE_SEC = 1.5;

function formatClock(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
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
  const [voiceDetected, setVoiceDetected] = useState(false);
  const [livePauseCount, setLivePauseCount] = useState(0);
  const [showNotes, setShowNotes] = useState(Boolean(prepNotes.trim()));
  const [error, setError] = useState(null);
  const [retryTrigger, setRetryTrigger] = useState(0);

  const canvasRef = useRef(null);
  const analyserRef = useRef(null);
  const rafRef = useRef(null);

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
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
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
    analyserRef.current = null;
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
    if (!isRecording || !canvasRef.current || !analyserRef.current) return undefined;

    const canvas = canvasRef.current;
    const analyser = analyserRef.current;
    const freqData = new Uint8Array(analyser.frequencyBinCount);
    const smoothed = new Float32Array(42);

    const drawFrame = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const width = Math.max(1, Math.floor(rect.width * dpr));
      const height = Math.max(1, Math.floor(rect.height * dpr));

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, width, height);

      analyser.getByteFrequencyData(freqData);

      const barCount = smoothed.length;
      const gap = 6 * dpr;
      const totalGap = gap * (barCount - 1);
      const barWidth = Math.max(3 * dpr, (width - totalGap) / barCount);
      const centerY = height / 2;

      const grad = ctx.createLinearGradient(0, 0, width, 0);
      grad.addColorStop(0, '#E83F6F');
      grad.addColorStop(0.5, '#FFBF00');
      grad.addColorStop(1, '#E83F6F');

      for (let i = 0; i < barCount; i++) {
        const distFromCenter = Math.abs(i - (barCount - 1) / 2) / ((barCount - 1) / 2);
        const binIndex = Math.min(
          freqData.length - 1,
          Math.floor(distFromCenter * freqData.length * 0.42) + 1
        );
        const target = freqData[binIndex] / 255;
        smoothed[i] = smoothed[i] * 0.72 + target * 0.28;

        const amp = Math.max(0.06, smoothed[i]);
        const barHeight = Math.max(5 * dpr, amp * (height * 0.85));
        const x = i * (barWidth + gap);
        const y = centerY - barHeight / 2;

        ctx.fillStyle = grad;
        ctx.globalAlpha = 0.35 + amp * 0.65;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, barWidth / 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafRef.current = requestAnimationFrame(drawFrame);
    };

    rafRef.current = requestAnimationFrame(drawFrame);
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isRecording]);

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
        analyserRef.current = analyser;

        const timeData = new Uint8Array(analyser.fftSize);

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

          let sumSquares = 0;
          for (let i = 0; i < timeData.length; i++) {
            const normalized = (timeData[i] - 128) / 128;
            sumSquares += normalized * normalized;
          }
          const rms = Math.sqrt(sumSquares / timeData.length);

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
        <div className="bg-coral-100 dark:bg-coral-500/15 text-coral-500 dark:text-coral-400 p-6 rounded-3xl mb-6 max-w-md">
          <p className="text-base font-medium leading-relaxed">{error}</p>
        </div>
        <div className="flex gap-3">
          {onBack && (
            <button type="button" onClick={onBack} className="btn-soft px-6 py-3 text-sm">
              Back
            </button>
          )}
          <button type="button" onClick={handleRetryMic} className="btn-dark px-6 py-3 text-sm">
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
    <div className="flex-grow flex flex-col justify-center animate-fade-in-up max-w-3xl w-full mx-auto -mt-10 py-6 space-y-7">
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2.5">
          {isRecording && (
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 dark:bg-[#261C2E]/90 border border-[#18121E]/[0.06] dark:border-[#F8F4F9]/10 backdrop-blur-md shadow-sm text-[#E83F6F] text-xs font-semibold">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E83F6F] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#E83F6F]" />
              </span>
              Recording
            </span>
          )}

          <span
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full backdrop-blur-md shadow-sm text-xs font-mono font-semibold tabular-nums border ${
              isNearEnd
                ? 'bg-[#E83F6F]/15 border-[#E83F6F]/40 text-[#E83F6F]'
                : 'bg-white/80 dark:bg-[#261C2E]/90 border-[#18121E]/[0.06] dark:border-[#F8F4F9]/10 text-[#18121E] dark:text-[#FFBF00]'
            }`}
          >
            <Clock size={13} />
            {hasTimeLimit ? formatClock(remainingSeconds) : formatClock(elapsedSeconds)}
          </span>
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.035em] text-[#18121E] dark:text-[#F8F4F9] leading-snug">
          “{topic}”
        </h1>

        {hasTimeLimit && (
          <div className="max-w-xs mx-auto h-1.5 rounded-full bg-white/75 dark:bg-[#261C2E] backdrop-blur-sm overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ease-linear ${
                isNearEnd ? 'bg-[#E83F6F]' : 'bg-gradient-to-r from-[#E83F6F] to-[#FFBF00]'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}
      </div>

      {prepNotes.trim() && (
        <div className="soft-panel rounded-2xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowNotes((prev) => !prev)}
            className="w-full flex items-center justify-between px-5 py-3 text-xs font-semibold text-[#3B2E46] dark:text-[#F8F4F9]/85 hover:text-[#18121E] dark:hover:text-[#F8F4F9] transition-colors"
          >
            <span className="flex items-center gap-2">
              <StickyNote size={14} className="text-[#FFBF00]" />
              Your Notes
            </span>
            {showNotes ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
          {showNotes && (
            <p className="px-5 pb-4 text-sm text-[#3B2E46] dark:text-[#F8F4F9]/80 whitespace-pre-wrap leading-relaxed">
              {prepNotes}
            </p>
          )}
        </div>
      )}

      <div className="soft-panel rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center min-h-[210px] space-y-4 relative overflow-hidden">
        <div
          className={`pointer-events-none absolute inset-0 transition-opacity duration-500 bg-gradient-to-r from-[#E83F6F]/10 via-transparent to-[#FFBF00]/10 ${
            voiceDetected ? 'opacity-100' : 'opacity-45'
          }`}
        />
        {isPreparingMic ? (
          <div className="relative z-10 flex flex-col items-center gap-2.5 text-[#6D5E79] dark:text-[#F8F4F9]/70">
            <Mic size={24} className="text-[#E83F6F] animate-pulse" />
            <p className="text-sm font-medium">Connecting microphone...</p>
          </div>
        ) : (
          <div className="relative z-10 w-full flex flex-col items-center space-y-4">
            <div className="w-full max-w-lg h-24 flex items-center justify-center">
              <canvas ref={canvasRef} className="w-full h-full block" />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[#6D5E79] dark:text-[#F8F4F9]/70">
              <span className="font-medium text-[#18121E] dark:text-[#F8F4F9]">
                {voiceDetected ? 'Listening clearly' : 'Start speaking whenever ready'}
              </span>
              <span>·</span>
              <span className="font-mono text-[#FFBF00]">Pauses detected: {livePauseCount}</span>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={stopAndFinish}
          disabled={isPreparingMic}
          className="btn-dark px-8 py-3.5 text-sm sm:text-base inline-flex items-center gap-2.5 disabled:opacity-50"
        >
          <Square size={14} fill="currentColor" className="text-[#FFBF00]" />
          <span>Stop &amp; Analyze</span>
        </button>
      </div>
    </div>
  );
}
