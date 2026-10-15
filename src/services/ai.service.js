/**
 * AI Service
 * Handles Claude API calls for summary generation.
 * Uses the Anthropic Messages API directly from the browser.
 */

import { mockSummary } from './mock.service';

const ANTHROPIC_API = 'https://api.anthropic.com/v1/messages';

export const aiService = {
  async generateSummary({ apiKey, demo, transcript, subject, topic, notes }) {
    if (demo) return mockSummary({ subject, topic });
    if (!apiKey) throw new Error('No Anthropic API key configured.');

    const systemPrompt = `You are an expert interview analyst specializing in journalistic and oral history interviews.
Analyze the provided interview transcript and produce a comprehensive, well-structured summary.`;

    const userPrompt = `Please analyze this interview and provide:

1. **Executive Summary** (2-3 paragraphs capturing the essence of the conversation)
2. **Key Themes** (3-6 major themes or topics covered)
3. **Notable Quotes** (5-8 of the most compelling or revealing quotes, with speaker attribution)
4. **Key Facts & Claims** (important factual information mentioned)
5. **Follow-up Areas** (topics that deserve deeper exploration in future interviews)

Interview Details:
- Subject: ${subject || 'Unknown'}
- Topic: ${topic || 'General'}
- Interviewer Notes: ${notes || 'None'}

Transcript:
${transcript}

Format your response clearly with the section headers above. Be specific and quote directly from the transcript where relevant.`;

    const response = await fetch(ANTHROPIC_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 2000,
        messages: [{ role: 'user', content: userPrompt }],
        system: systemPrompt,
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err?.error?.message || `API error ${response.status}`);
    }

    const data = await response.json();
    return data.content?.[0]?.text ?? '';
  },
};
