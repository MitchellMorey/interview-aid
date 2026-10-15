/**
 * Mock Service (Demo Mode)
 * Simulated transcription + AI output so the app can be built and tested
 * without Deepgram or Anthropic keys (no cost, no mic needed).
 */

// Speaker 0 = interviewer, 1 = subject
export const DEMO_SCRIPT = [
  [0, "Thanks for sitting down with me today. Could you start by telling me a little about where you grew up?"],
  [1, "Of course. I grew up in a small town in central Wisconsin, about forty miles from the nearest city. My father ran a hardware store and my mother taught third grade."],
  [0, "What was the town like in those years?"],
  [1, "Everybody knew everybody. The store was kind of the town square. Farmers would come in on Saturday mornings and stay for an hour just talking, even if they only needed a box of nails."],
  [0, "Did that shape what you ended up doing for a living?"],
  [1, "Absolutely. I learned that most of what people tell you is not what they came to say. You have to listen for the second sentence. That habit followed me into my whole career."],
  [0, "Tell me about a moment when that really mattered."],
  [1, "In nineteen ninety-eight we had a flood that took out two bridges. Overnight the store became a relief center. I was nineteen, running the register, and I watched neighbors who hadn't spoken in years sharing generators."],
  [0, "What do you remember feeling during that week?"],
  [1, "Honestly, a mix of fear and pride. We lost about a third of our inventory, but nobody left without what they needed. My dad never wrote any of it down as debt."],
  [0, "Looking back, what would you want younger people to take from that experience?"],
  [1, "That community isn't an abstraction. It's a set of small, repeated favors. And you don't find out whether you have one until something goes wrong."],
  [0, "That's a powerful place to end. Is there anything I didn't ask that you wish I had?"],
  [1, "Just that I'm grateful somebody is writing this down. Most of these stories disappear when the people who lived them do."],
];

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export const mockTranscription = {
  _timer: null,
  _paused: false,
  _stopped: true,

  connect({ onTranscript, onOpen }) {
    this._stopped = false;
    this._paused = false;
    setTimeout(() => { onOpen?.(); this._run(onTranscript); }, 300);
  },

  async _run(onTranscript) {
    let clock = 0; // seconds into the "recording"
    for (const [speaker, line] of DEMO_SCRIPT) {
      const words = line.split(' ');
      let shown = [];
      for (const w of words) {
        while (this._paused && !this._stopped) await delay(150);
        if (this._stopped) return;
        shown.push(w);
        onTranscript?.({ text: shown.join(' '), isFinal: false, speaker, start: clock });
        await delay(110 + Math.random() * 90);
        clock += 0.35;
      }
      if (this._stopped) return;
      onTranscript?.({ text: line, isFinal: true, speaker, start: clock - words.length * 0.35 });
      await delay(700);
    }
  },

  pause() { this._paused = true; },
  resume() { this._paused = false; },
  disconnect() { this._stopped = true; },
};

export async function mockSummary({ subject, topic }) {
  await delay(1800);
  const who = subject || 'the subject';
  return `## Executive Summary
**[DEMO] This is simulated output, not a real AI summary.** In this conversation, ${who} reflects on growing up in a small central Wisconsin town where the family hardware store served as an informal town square${topic ? ` (topic: ${topic})` : ''}.

The interview centers on how listening to neighbors shaped ${who}'s career, and on the 1998 flood, when the store became a relief center and neighbors cooperated despite old rifts.

The closing message is that community is built from small, repeated favors, and that personal stories like this one are at risk of being lost.

## Key Themes
- Small-town community and the hardware store as a gathering place
- Listening for "the second sentence"
- Crisis and mutual aid (the 1998 flood)
- Family values: generosity over ledger-keeping
- Preserving oral history

## Notable Quotes
- "You have to listen for the second sentence." — Speaker 2
- "Community isn't an abstraction. It's a set of small, repeated favors." — Speaker 2
- "Most of these stories disappear when the people who lived them do." — Speaker 2
- "Nobody left without what they needed." — Speaker 2

## Key Facts & Claims
- Grew up about forty miles from the nearest city in central Wisconsin
- Father ran a hardware store; mother taught third grade
- 1998 flood destroyed two bridges; store lost about a third of its inventory
- Subject was nineteen and working the register at the time

## Follow-up Areas
- Which neighbors had been estranged, and how the flood changed those relationships
- How the store recovered financially after giving goods away
- Specific cases where "the second sentence" changed an outcome in later work
- What the town looks like today`;
}

export const MOCK_SUGGESTIONS = [
  "You mentioned the flood — what did the first 24 hours look like?",
  "Who were some of the neighbors who hadn't spoken, and what changed?",
  "How did your father decide not to record debts?",
];
