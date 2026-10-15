import { useState, useRef, useCallback } from 'react';
import { audioService } from '../services/audio.service';
import { transcriptionService } from '../services/transcription.service';

export function useAudioRecorder({ deepgramKey, demo, onTranscript, onError }) {
  const [state, setState] = useState('idle'); // idle | requesting | recording | paused | stopped
  const [duration, setDuration] = useState(0);
  const timerRef = useRef(null);
  const audioBlobRef = useRef(null);

  const start = useCallback(async () => {
    setState('requesting');
    const perm = demo ? { success: true } : await audioService.requestPermission();
    if (!perm.success) {
      onError?.('Microphone access denied: ' + perm.error);
      setState('idle');
      return;
    }

    // Connect Deepgram first
    transcriptionService.connect({
      apiKey: deepgramKey,
      demo,
      onTranscript,
      onError: (msg) => onError?.(msg),
      onOpen: () => {
        // Start recording once WS is open
        if (!demo) {
          audioService.start((chunk) => {
            transcriptionService.sendAudio(chunk);
          });
        }
        setState('recording');
        setDuration(0);
        timerRef.current = setInterval(() => setDuration(d => d + 1), 1000);
      },
    });
  }, [deepgramKey, demo, onTranscript, onError]);

  const pause = useCallback(() => {
    if (demo) transcriptionService.pause(); else audioService.pause();
    clearInterval(timerRef.current);
    setState('paused');
  }, [demo]);

  const resume = useCallback(() => {
    if (demo) transcriptionService.resume(); else audioService.resume();
    timerRef.current = setInterval(() => setDuration(d => d + 1), 1000);
    setState('recording');
  }, [demo]);

  const stop = useCallback(async () => {
    clearInterval(timerRef.current);
    const blob = demo ? null : await audioService.stop();
    transcriptionService.disconnect();
    audioBlobRef.current = blob;
    setState('stopped');
    return blob;
  }, [demo]);

  const reset = useCallback(() => {
    audioService.release();
    setDuration(0);
    setState('idle');
    audioBlobRef.current = null;
  }, []);

  return { state, duration, start, pause, resume, stop, reset, audioBlob: audioBlobRef };
}
