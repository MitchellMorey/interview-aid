import { useState, useEffect } from 'react';
import { Download, FileText, Volume2, ArrowLeft, Sparkles, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { aiService } from '../services/ai.service';
import { exportService } from '../services/export.service';

const SPEAKER_LABELS = (i) => i === 0 ? 'Interviewer' : `Speaker ${i + 1}`;
const SPEAKER_COLORS = ['text-brand-400', 'text-emerald-400', 'text-amber-400', 'text-rose-400', 'text-violet-400'];

function formatDuration(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function formatDate(iso) {
  return iso ? new Date(iso).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  }) : 'Unknown date';
}

// Render markdown-ish bold and headers from Claude's output
function RichText({ text }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-2">
      {lines.map((line, i) => {
        if (line.startsWith('## ') || line.startsWith('**') && line.endsWith('**')) {
          const clean = line.replace(/^#+\s*/, '').replace(/\*\*/g, '');
          return <h3 key={i} className="text-base font-semibold text-slate-800 mt-4 mb-1">{clean}</h3>;
        }
        if (line.startsWith('- ') || line.startsWith('• ')) {
          return <p key={i} className="text-sm text-slate-600 pl-4 before:content-['•'] before:mr-2 before:text-brand-400">{line.slice(2)}</p>;
        }
        if (line.trim() === '') return <div key={i} className="h-1" />;
        // Inline bold
        const parts = line.split(/\*\*(.*?)\*\*/g);
        return (
          <p key={i} className="text-sm text-slate-700 leading-relaxed">
            {parts.map((part, j) => j % 2 === 1 ? <strong key={j}>{part}</strong> : part)}
          </p>
        );
      })}
    </div>
  );
}

export function SummaryScreen({ interview, anthropicKey, demo, onNewInterview }) {
  const [summary, setSummary] = useState('');
  const [summaryState, setSummaryState] = useState('idle'); // idle | loading | done | error
  const [summaryError, setSummaryError] = useState('');
  const [activeTab, setActiveTab] = useState('transcript');

  const fullTranscriptText = interview.segments
    ?.map(s => `${SPEAKER_LABELS(s.speaker)}: ${s.text}`)
    .join('\n') || '';

  const generateSummary = async () => {
    setSummaryState('loading');
    setSummaryError('');
    try {
      const result = await aiService.generateSummary({
        apiKey: anthropicKey,
        demo,
        transcript: fullTranscriptText,
        subject: interview.subject,
        topic: interview.topic,
        notes: interview.notes,
      });
      setSummary(result);
      setSummaryState('done');
      setActiveTab('summary');
    } catch (err) {
      setSummaryError(err.message);
      setSummaryState('error');
    }
  };

  useEffect(() => {
    if ((demo || anthropicKey) && fullTranscriptText) {
      generateSummary();
    }
  }, []);

  const downloadTranscript = () => {
    const text = exportService.formatTranscriptAsText(
      interview.segments ?? [],
      interview.subject,
      interview.topic,
      formatDate(interview.startedAt)
    );
    const slug = (interview.subject || 'interview').toLowerCase().replace(/\s+/g, '-');
    exportService.downloadText(text, `${slug}-transcript.txt`);
  };

  const downloadAudio = () => {
    if (interview.audioBlob) {
      const slug = (interview.subject || 'interview').toLowerCase().replace(/\s+/g, '-');
      exportService.downloadAudio(interview.audioBlob, `${slug}-audio.webm`);
    }
  };

  const downloadSummary = () => {
    if (summary) {
      const slug = (interview.subject || 'interview').toLowerCase().replace(/\s+/g, '-');
      exportService.downloadText(summary, `${slug}-summary.txt`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-800">
              {interview.subject ? `Interview: ${interview.subject}` : 'Interview Complete'}
            </h1>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-xs text-slate-500">{formatDate(interview.startedAt)}</span>
              {interview.duration > 0 && (
                <span className="text-xs text-slate-400">· {formatDuration(interview.duration)} recorded</span>
              )}
              {interview.topic && (
                <span className="text-xs bg-brand-50 text-brand-600 px-2 py-0.5 rounded-full">{interview.topic}</span>
              )}
            </div>
          </div>
          <button
            onClick={onNewInterview}
            className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 font-medium"
          >
            <ArrowLeft size={16} /> New Interview
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-6">
        {/* Export actions */}
        <div className="flex flex-wrap gap-3 mb-6">
          <button
            onClick={downloadTranscript}
            disabled={!interview.segments?.length}
            className="inline-flex items-center gap-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 text-sm font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-40"
          >
            <FileText size={15} /> Download Transcript
          </button>
          {interview.audioBlob && (
            <button
              onClick={downloadAudio}
              className="inline-flex items-center gap-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              <Volume2 size={15} /> Download Audio
            </button>
          )}
          {summary && (
            <button
              onClick={downloadSummary}
              className="inline-flex items-center gap-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              <Download size={15} /> Download Summary
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 mb-6">
          {['transcript', 'summary', 'notes'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${
                activeTab === tab
                  ? 'border-brand-500 text-brand-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Transcript tab */}
        {activeTab === 'transcript' && (
          <div className="bg-white rounded-xl border border-slate-100 p-6 space-y-4">
            {!interview.segments?.length ? (
              <p className="text-slate-400 text-sm italic">No transcript was captured.</p>
            ) : (
              interview.segments.map((seg, i) => (
                <div key={i} className="flex gap-4">
                  <div className="flex-shrink-0 w-24 text-right">
                    <div className={`text-xs font-semibold ${SPEAKER_COLORS[seg.speaker % SPEAKER_COLORS.length]}`}>
                      {SPEAKER_LABELS(seg.speaker)}
                    </div>
                    <div className="text-xs text-slate-300 font-mono">{formatDuration(Math.floor(seg.start ?? 0))}</div>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed flex-1">{seg.text}</p>
                </div>
              ))
            )}
          </div>
        )}

        {/* Summary tab */}
        {activeTab === 'summary' && (
          <div className="bg-white rounded-xl border border-slate-100 p-6">
            {summaryState === 'loading' && (
              <div className="flex items-center gap-3 text-slate-500 py-8 justify-center">
                <Loader2 size={20} className="animate-spin text-brand-500" />
                <span className="text-sm">Claude is reading the transcript and generating your summary…</span>
              </div>
            )}
            {summaryState === 'done' && summary && (
              <div>
                <div className="flex items-center gap-2 mb-4 pb-4 border-b border-slate-100">
                  <Sparkles size={15} className="text-brand-500" />
                  <span className="text-xs text-slate-500 font-medium">Generated by Claude</span>
                </div>
                <RichText text={summary} />
              </div>
            )}
            {summaryState === 'error' && (
              <div className="space-y-4">
                <div className="flex items-start gap-3 text-red-600 bg-red-50 rounded-lg p-4">
                  <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium">Couldn't generate summary</div>
                    <div className="text-xs mt-1 text-red-500">{summaryError}</div>
                  </div>
                </div>
                <button
                  onClick={generateSummary}
                  className="inline-flex items-center gap-2 text-sm text-brand-600 hover:text-brand-700 font-medium"
                >
                  <RefreshCw size={14} /> Try again
                </button>
              </div>
            )}
            {summaryState === 'idle' && !anthropicKey && !demo && (
              <div className="text-center py-8">
                <Sparkles size={28} className="text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-slate-500">Add your Anthropic API key in Settings to generate an AI summary.</p>
              </div>
            )}
          </div>
        )}

        {/* Notes tab */}
        {activeTab === 'notes' && (
          <div className="bg-white rounded-xl border border-slate-100 p-6">
            {interview.notes ? (
              <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{interview.notes}</p>
            ) : (
              <p className="text-slate-400 text-sm italic">No notes were taken during this interview.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
