import { useState, useEffect, useRef, useCallback } from 'react';
import { Mic, Pause, Square, Play, Flag, StickyNote, AlertCircle, ChevronRight } from 'lucide-react';
import { useAudioRecorder } from '../hooks/useAudioRecorder';
import { storageService } from '../services/storage.service';

const SPEAKER_COLORS = [
  'bg-brand-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-violet-500',
];

const SPEAKER_LABELS = (i) => i === 0 ? 'Interviewer' : `Speaker ${i + 1}`;

function formatDuration(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`;
}

export function InterviewScreen({ interview, onComplete, deepgramKey, demo }) {
  const [segments, setSegments] = useState([]);
  const [interimText, setInterimText] = useState('');
  const [notes, setNotes] = useState('');
  const [showNotes, setShowNotes] = useState(false);
  const [error, setError] = useState(null);
  const [activeQuestion, setActiveQuestion] = useState(0);
  const transcriptEndRef = useRef(null);
  const segmentsRef = useRef([]);

  const handleTranscript = useCallback(({ text, isFinal, speaker, start }) => {
    if (isFinal) {
      setInterimText('');
      if (text.trim()) {
        const seg = { text: text.trim(), speaker, start, id: Date.now() };
        segmentsRef.current = [...segmentsRef.current, seg];
        setSegments([...segmentsRef.current]);
      }
    } else {
      setInterimText(text);
    }
  }, []);

  const { state, duration, start, pause, resume, stop, audioBlob } = useAudioRecorder({
    deepgramKey,
    demo,
    onTranscript: handleTranscript,
    onError: setError,
  });

  // Auto-scroll transcript
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [segments, interimText]);

  const handleStop = async () => {
    const blob = await stop();
    onComplete({
      ...interview,
      segments: segmentsRef.current,
      notes,
      duration,
      audioBlob: blob,
      endedAt: new Date().toISOString(),
    });
  };

  const isRecording = state === 'recording';
  const isPaused = state === 'paused';
  const isActive = isRecording || isPaused;

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      {/* Top bar */}
      <div className="bg-slate-800 border-b border-slate-700 px-6 py-3 flex items-center justify-between">
        <div>
          <div className="text-white font-semibold text-sm">{interview.subject || 'Untitled Interview'}</div>
          <div className="text-slate-400 text-xs">{interview.topic || 'No topic set'}{demo && <span className="ml-2 text-amber-300">· DEMO</span>}</div>
        </div>
        <div className="flex items-center gap-4">
          {/* Timer */}
          <div className={`flex items-center gap-2 font-mono text-lg ${isRecording ? 'text-red-400' : 'text-slate-400'}`}>
            {isRecording && (
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
              </span>
            )}
            {formatDuration(duration)}
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Transcript panel */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Error banner */}
          {error && (
            <div className="bg-red-900/40 border border-red-700 text-red-300 px-4 py-3 flex items-center gap-2 text-sm">
              <AlertCircle size={16} />
              {error}
              <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-200">✕</button>
            </div>
          )}

          {/* Start prompt */}
          {state === 'idle' || state === 'requesting' ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
              <div className="w-20 h-20 rounded-full bg-brand-500/20 flex items-center justify-center mb-6">
                <Mic size={36} className="text-brand-400" />
              </div>
              <h2 className="text-xl font-semibold text-white mb-2">Ready to record</h2>
              <p className="text-slate-400 max-w-sm mb-8">
                {demo
                  ? 'Demo mode: Start Recording plays a simulated interview. No microphone or API keys needed.'
                  : deepgramKey
                  ? 'Click Start Recording to begin. The transcript will appear here in real time.'
                  : 'No Deepgram API key found. Add it in Settings to enable live transcription.'}
              </p>
              <button
                onClick={start}
                disabled={state === 'requesting'}
                className="inline-flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white font-semibold px-6 py-3 rounded-xl transition-colors disabled:opacity-50"
              >
                {state === 'requesting' ? 'Requesting mic...' : <><Mic size={18} /> Start Recording</>}
              </button>
            </div>
          ) : (
            /* Live transcript */
            <div className="flex-1 overflow-y-auto p-6 space-y-3 transcript-container">
              {segments.length === 0 && !interimText && (
                <div className="text-slate-500 text-sm italic">Listening… speak to begin the transcript.</div>
              )}
              {segments.map((seg) => (
                <div key={seg.id} className="flex gap-3">
                  <div className={`w-2 rounded-full flex-shrink-0 mt-1 ${SPEAKER_COLORS[seg.speaker % SPEAKER_COLORS.length]}`} style={{ minHeight: '1rem' }} />
                  <div>
                    <div className="flex items-baseline gap-2 mb-0.5">
                      <span className="text-xs font-semibold text-slate-400">{SPEAKER_LABELS(seg.speaker)}</span>
                      <span className="timestamp">{formatDuration(Math.floor(seg.start ?? 0))}</span>
                    </div>
                    <p className="text-white text-sm leading-relaxed">{seg.text}</p>
                  </div>
                </div>
              ))}
              {/* Interim (in-progress) text */}
              {interimText && (
                <div className="flex gap-3 opacity-50">
                  <div className="w-2 rounded-full bg-slate-500 flex-shrink-0 mt-1" style={{ minHeight: '1rem' }} />
                  <p className="text-slate-300 text-sm italic">{interimText}</p>
                </div>
              )}
              <div ref={transcriptEndRef} />
            </div>
          )}

          {/* Controls */}
          {isActive && (
            <div className="border-t border-slate-700 bg-slate-800 px-6 py-4 flex items-center justify-center gap-4">
              {isRecording ? (
                <button
                  onClick={pause}
                  className="inline-flex items-center gap-2 bg-slate-600 hover:bg-slate-500 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
                >
                  <Pause size={16} /> Pause
                </button>
              ) : (
                <button
                  onClick={resume}
                  className="inline-flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
                >
                  <Play size={16} /> Resume
                </button>
              )}
              <button
                onClick={() => setShowNotes(v => !v)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${showNotes ? 'bg-amber-500 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
              >
                <StickyNote size={16} /> Notes
              </button>
              <button
                onClick={handleStop}
                className="inline-flex items-center gap-2 bg-red-500/90 hover:bg-red-500 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
              >
                <Square size={16} /> End Interview
              </button>
            </div>
          )}
        </div>

        {/* Right sidebar — questions */}
        <div className="w-64 bg-slate-800 border-l border-slate-700 flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-700">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Starter Questions</div>
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1.5">
            {interview.questions?.length > 0 ? interview.questions.map((q, i) => (
              <button
                key={i}
                onClick={() => setActiveQuestion(i)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-xs leading-relaxed transition-all ${
                  activeQuestion === i
                    ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
                    : 'text-slate-400 hover:bg-slate-700 hover:text-slate-200'
                }`}
              >
                <span className="font-mono text-slate-500 mr-1">{i + 1}.</span> {q}
              </button>
            )) : (
              <p className="text-slate-500 text-xs px-2">No starter questions added.</p>
            )}
          </div>

          {/* Notes panel */}
          {showNotes && (
            <div className="border-t border-slate-700">
              <div className="px-4 py-2 border-b border-slate-700 flex items-center gap-2">
                <StickyNote size={13} className="text-amber-400" />
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Notes</span>
              </div>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Jot notes here…"
                className="w-full bg-transparent text-slate-300 text-xs px-4 py-3 resize-none focus:outline-none h-32"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
