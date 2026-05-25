/**
 * Transcription Service
 * Connects to Deepgram's real-time WebSocket API.
 * Docs: https://developers.deepgram.com/docs/getting-started-with-live-streaming-audio
 */

export const transcriptionService = {
  socket: null,
  isConnected: false,

  connect({ apiKey, onTranscript, onError, onOpen }) {
    if (!apiKey) {
      onError?.('No Deepgram API key configured. Please add it in Settings.');
      return;
    }

    const url = 'wss://api.deepgram.com/v1/listen?' + new URLSearchParams({
      model: 'nova-3',
      language: 'en-US',
      smart_format: 'true',
      diarize: 'true',          // speaker separation
      punctuate: 'true',
      interim_results: 'true',
      utterance_end_ms: '1000',
      vad_events: 'true',
    });

    this.socket = new WebSocket(url, ['token', apiKey]);

    this.socket.onopen = () => {
      this.isConnected = true;
      onOpen?.();
    };

    this.socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'Results') {
          const alt = data.channel?.alternatives?.[0];
          if (!alt || !alt.transcript) return;

          const isFinal = data.is_final;
          const speaker = alt.words?.[0]?.speaker ?? 0;
          const text = alt.transcript;

          onTranscript?.({ text, isFinal, speaker, start: data.start });
        }
      } catch (e) {
        console.error('Deepgram parse error:', e);
      }
    };

    this.socket.onerror = (e) => {
      onError?.('Transcription connection error. Check your Deepgram API key.');
      console.error('Deepgram WS error:', e);
    };

    this.socket.onclose = (e) => {
      this.isConnected = false;
      if (e.code !== 1000) {
        onError?.(`Transcription disconnected (code ${e.code}).`);
      }
    };
  },

  sendAudio(chunk) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(chunk);
    }
  },

  disconnect() {
    if (this.socket) {
      this.socket.close(1000, 'Interview ended');
      this.socket = null;
      this.isConnected = false;
    }
  },
};
