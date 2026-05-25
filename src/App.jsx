import { useState, useEffect } from 'react';
import { Settings as SettingsIcon } from 'lucide-react';
import { SetupScreen } from './components/SetupScreen';
import { InterviewScreen } from './components/InterviewScreen';
import { SummaryScreen } from './components/SummaryScreen';
import { Settings } from './components/Settings';
import { storageService } from './services/storage.service';

// App screens
const SCREEN = {
  SETUP: 'setup',
  INTERVIEW: 'interview',
  SUMMARY: 'summary',
};

function App() {
  const [screen, setScreen] = useState(SCREEN.SETUP);
  const [currentInterview, setCurrentInterview] = useState(null);
  const [completedInterview, setCompletedInterview] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState({});

  useEffect(() => {
    const s = storageService.getSettings();
    setSettings(s);
    // Show settings on first launch if no keys configured
    if (!s.deepgramKey && !s.anthropicKey) {
      setShowSettings(true);
    }
  }, []);

  const handleSettingsClose = () => {
    setSettings(storageService.getSettings());
    setShowSettings(false);
  };

  const handleInterviewStart = (interviewData) => {
    setCurrentInterview(interviewData);
    setScreen(SCREEN.INTERVIEW);
  };

  const handleInterviewComplete = (completedData) => {
    storageService.saveInterview({
      ...completedData,
      // Don't persist the audio blob to localStorage (too large)
      audioBlob: undefined,
    });
    setCompletedInterview(completedData);
    setScreen(SCREEN.SUMMARY);
  };

  const handleNewInterview = () => {
    setCurrentInterview(null);
    setCompletedInterview(null);
    setScreen(SCREEN.SETUP);
  };

  return (
    <div className="relative">
      {/* Settings button (visible on setup screen) */}
      {screen === SCREEN.SETUP && (
        <button
          onClick={() => setShowSettings(true)}
          className="fixed top-4 right-4 z-40 flex items-center gap-1.5 bg-white/80 backdrop-blur border border-slate-200 text-slate-600 hover:text-slate-800 px-3 py-2 rounded-lg text-sm font-medium shadow-sm transition-colors"
        >
          <SettingsIcon size={15} />
          API Settings
          {(!settings.deepgramKey || !settings.anthropicKey) && (
            <span className="w-2 h-2 rounded-full bg-amber-400 ml-0.5" title="API keys not configured" />
          )}
        </button>
      )}

      {/* Screens */}
      {screen === SCREEN.SETUP && (
        <SetupScreen onStart={handleInterviewStart} />
      )}

      {screen === SCREEN.INTERVIEW && currentInterview && (
        <InterviewScreen
          interview={currentInterview}
          deepgramKey={settings.deepgramKey}
          onComplete={handleInterviewComplete}
        />
      )}

      {screen === SCREEN.SUMMARY && completedInterview && (
        <SummaryScreen
          interview={completedInterview}
          anthropicKey={settings.anthropicKey}
          onNewInterview={handleNewInterview}
        />
      )}

      {/* Settings modal */}
      {showSettings && <Settings onClose={handleSettingsClose} />}
    </div>
  );
}

export default App;
