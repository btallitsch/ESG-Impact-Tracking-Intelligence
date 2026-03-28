import type { AppState, AIInsight, AIReport, ReportFramework } from '@/types';
import { summarizeAppState } from '@/utils/esgCalculators';
import { v4 as uuid } from 'uuid';

const API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-20250514';

async function callClaude(systemPrompt: string, userPrompt: string): Promise<string> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1000,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  const data = await response.json();
  return data.content?.map((b: { type: string; text?: string }) => b.text ?? '').join('') ?? '';
}

export async function generateInsights(state: AppState): Promise<AIInsight[]> {
  const summary = summarizeAppState(state);

  const system = `You are an ESG intelligence analyst. Given organization data, generate 4 concise, actionable insights.
Respond ONLY with valid JSON array. No markdown, no preamble. Format:
[{"type":"benchmark|risk|action|prediction","category":"environmental|social|governance|cross-cutting","title":"...","body":"...","priority":"low|medium|high"}]`;

  const prompt = `Organization ESG data:\n${summary}\n\nGenerate 4 distinct insights covering: a benchmark comparison, a compliance risk prediction, a concrete action recommendation, and a forward-looking prediction.`;

  const raw = await callClaude(system, prompt);
  const clean = raw.replace(/```json|```/g, '').trim();
  const parsed = JSON.parse(clean) as Array<{
    type: AIInsight['type'];
    category: AIInsight['category'];
    title: string;
    body: string;
    priority: AIInsight['priority'];
  }>;

  return parsed.map((p) => ({
    ...p,
    id: uuid(),
    generatedAt: new Date().toISOString(),
  }));
}

export async function generateESGReport(
  state: AppState,
  framework: ReportFramework
): Promise<AIReport> {
  const summary = summarizeAppState(state);

  const system = `You are an ESG reporting specialist. Generate a structured ${framework} sustainability report.
Respond ONLY with valid JSON. No markdown, no preamble. Format:
{"title":"...","sections":[{"id":"s1","title":"...","content":"...","dataPoints":["..."]}]}
Generate 5 sections appropriate for ${framework} framework.`;

  const prompt = `Organization data:\n${summary}\n\nGenerate a ${framework}-compliant ESG report with executive summary, environmental performance, social impact, governance, and forward-looking statements.`;

  const raw = await callClaude(system, prompt);
  const clean = raw.replace(/```json|```/g, '').trim();
  const parsed = JSON.parse(clean) as {
    title: string;
    sections: Array<{ id: string; title: string; content: string; dataPoints?: string[] }>;
  };

  const content = parsed.sections.map((s) => `## ${s.title}\n${s.content}`).join('\n\n');

  return {
    id: uuid(),
    framework,
    title: parsed.title,
    generatedAt: new Date().toISOString(),
    content,
    sections: parsed.sections,
  };
}

export async function getAIActionSuggestions(
  state: AppState,
  focusArea: string
): Promise<string> {
  const summary = summarizeAppState(state);

  const system = `You are an ESG strategy advisor. Provide 3 specific, prioritized action recommendations. Be concrete and measurable. Use plain text with numbered list.`;

  const prompt = `Organization data:\n${summary}\n\nFocus area: ${focusArea}\n\nProvide 3 specific actions this organization should take in the next 90 days, with expected impact.`;

  return callClaude(system, prompt);
}
