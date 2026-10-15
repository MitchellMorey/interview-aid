import { useState, useEffect } from 'react';
import { storageService } from '../services/storage.service';
import { Eye, EyeOff, Save, CheckCircle, ExternalLink } from 'lucide-react';

export function Settings({ onClose }) {
  const [form, setForm] = useState({ deepgramKey: '', anthropicKey: '', demoMode: true });
  const [showDeepgram, setShowDeepgram] = useState(false);
  const [showAnthropic, setShowAnthropic] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const settings = storageService.getSettings();
    setForm({
      deepgramKey: settings.deepgramKey || '',
      anthropicKey: settings.anthropicKey || '',
      demoMode: storageService.isDemoMode(settings),
    });
  }, []);

  const handleSave = () => {
    storageService.saveSettings(form);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose?.();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100">
          <h2 className="text-xl font-semibold text-slate-800">API Settings</h2>
          <p className="text-sm text-slate-500 mt-1">
            Your keys are stored locally on this device and never sent to our servers.
          </p>
        </div>

        {/* Form */}
        <div className="px-6 py-5 space-y-5">
          {/* Demo mode */}
          <label className="flex items-start gap-3 p-3 rounded-lg bg-amber-50 border border-amber-200 cursor-pointer">
            <input
              type="checkbox"
              checked={form.demoMode}
              onChange={e => setForm(f => ({ ...f, demoMode: e.target.checked }))}
              className="mt-1"
            />
            <span>
              <span className="block text-sm font-medium text-slate-800">Demo mode</span>
              <span className="block text-xs text-slate-600">
                Uses a simulated interview transcript and sample AI output. No API keys, microphone, or costs.
                Turn off and add your keys to use the real services.
              </span>
            </span>
          </label>

          {/* Deepgram */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Deepgram API Key
              <span className="text-slate-400 font-normal ml-1">(for real-time transcription)</span>
            </label>
            <div className="relative">
              <input
                type={showDeepgram ? 'text' : 'password'}
                value={form.deepgramKey}
                onChange={e => setForm(f => ({ ...f, deepgramKey: e.target.value }))}
                placeholder="dg_..."
                className="w-full pr-10 pl-3 py-2.5 border border-slate-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => setShowDeepgram(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showDeepgram ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <a
              href="https://console.deepgram.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-brand-600 hover:text-brand-700 mt-1.5"
            >
              Get a free Deepgram key <ExternalLink size={11} />
            </a>
          </div>

          {/* Anthropic */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Anthropic API Key
              <span className="text-slate-400 font-normal ml-1">(for AI summaries)</span>
            </label>
            <div className="relative">
              <input
                type={showAnthropic ? 'text' : 'password'}
                value={form.anthropicKey}
                onChange={e => setForm(f => ({ ...f, anthropicKey: e.target.value }))}
                placeholder="sk-ant-..."
                className="w-full pr-10 pl-3 py-2.5 border border-slate-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => setShowAnthropic(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showAnthropic ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <a
              href="https://console.anthropic.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-brand-600 hover:text-brand-700 mt-1.5"
            >
              Get an Anthropic API key <ExternalLink size={11} />
            </a>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
          <button
            onClick={onClose}
            className="text-sm text-slate-500 hover:text-slate-700 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="inline-flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors"
          >
            {saved ? (
              <><CheckCircle size={16} /> Saved!</>
            ) : (
              <><Save size={16} /> Save Keys</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
