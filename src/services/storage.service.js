/**
 * Storage Service
 * Abstracts all persistence. Swap this for Electron's fs module when packaging.
 */

const KEYS = {
  SETTINGS: 'interview_aid_settings',
  INTERVIEWS: 'interview_aid_interviews',
};

export const storageService = {
  getSettings() {
    try {
      const raw = localStorage.getItem(KEYS.SETTINGS);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  },

  // Demo mode: explicit setting wins; otherwise on when no keys are saved
  isDemoMode(settings = this.getSettings()) {
    if (typeof settings.demoMode === 'boolean') return settings.demoMode;
    return !settings.deepgramKey && !settings.anthropicKey;
  },

  saveSettings(settings) {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  },

  getInterviews() {
    try {
      const raw = localStorage.getItem(KEYS.INTERVIEWS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  saveInterview(interview) {
    const interviews = this.getInterviews();
    const idx = interviews.findIndex(i => i.id === interview.id);
    if (idx >= 0) {
      interviews[idx] = interview;
    } else {
      interviews.unshift(interview);
    }
    localStorage.setItem(KEYS.INTERVIEWS, JSON.stringify(interviews));
    return interview;
  },

  deleteInterview(id) {
    const interviews = this.getInterviews().filter(i => i.id !== id);
    localStorage.setItem(KEYS.INTERVIEWS, JSON.stringify(interviews));
  },
};
