/**
 * Audio Service
 * Wraps MediaRecorder for browser. Replace with Electron APIs for desktop.
 */

export const audioService = {
  mediaRecorder: null,
  audioChunks: [],
  stream: null,

  async requestPermission() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  start(onChunk) {
    if (!this.stream) throw new Error('No audio stream. Call requestPermission first.');
    this.audioChunks = [];
    this.mediaRecorder = new MediaRecorder(this.stream, { mimeType: 'audio/webm' });

    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        this.audioChunks.push(e.data);
        onChunk && onChunk(e.data);
      }
    };

    this.mediaRecorder.start(250); // emit chunks every 250ms for streaming
    return true;
  },

  pause() {
    if (this.mediaRecorder?.state === 'recording') {
      this.mediaRecorder.pause();
    }
  },

  resume() {
    if (this.mediaRecorder?.state === 'paused') {
      this.mediaRecorder.resume();
    }
  },

  stop() {
    return new Promise((resolve) => {
      if (!this.mediaRecorder) { resolve(null); return; }
      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.audioChunks, { type: 'audio/webm' });
        resolve(blob);
      };
      this.mediaRecorder.stop();
    });
  },

  getState() {
    return this.mediaRecorder?.state ?? 'inactive';
  },

  release() {
    this.stream?.getTracks().forEach(t => t.stop());
    this.stream = null;
    this.mediaRecorder = null;
    this.audioChunks = [];
  },
};
