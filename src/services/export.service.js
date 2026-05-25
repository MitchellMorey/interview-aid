/**
 * Export Service
 * Handles file downloads — identical in web and Electron.
 */

export const exportService = {
  downloadText(content, filename) {
    const blob = new Blob([content], { type: 'text/plain' });
    this._download(blob, filename);
  },

  downloadAudio(blob, filename) {
    this._download(blob, filename);
  },

  downloadJSON(data, filename) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    this._download(blob, filename);
  },

  formatTranscriptAsText(segments, subject, topic, date) {
    const header = [
      `INTERVIEW TRANSCRIPT`,
      `Subject: ${subject || 'Unknown'}`,
      `Topic: ${topic || 'General'}`,
      `Date: ${date || new Date().toLocaleDateString()}`,
      ``,
      `---`,
      ``,
    ].join('\n');

    const body = segments.map(seg => {
      const time = this._formatTime(seg.start ?? 0);
      const speaker = `Speaker ${(seg.speaker ?? 0) + 1}`;
      return `[${time}] ${speaker}:\n${seg.text}\n`;
    }).join('\n');

    return header + body;
  },

  _formatTime(seconds) {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  },

  _download(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },
};
