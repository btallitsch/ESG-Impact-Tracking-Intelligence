import { useState } from 'react';
import type { AppState, ReportFramework } from '@/types';
import { generateInsights, getAIActionSuggestions } from '@/services/aiService';
import { detectComplianceRisks } from '@/utils/esgCalculators';
import { riskColor, riskLabel, categoryLabel, formatDateTime } from '@/utils/formatters';

interface Props {
  state: AppState;
  onSetInsights: (insights: ReturnType<typeof generateInsights> extends Promise<infer T> ? T : never) => void;
}

export function IntelligencePage({ state, onSetInsights }: Props) {
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [loadingAction, setLoadingAction] = useState(false);
  const [actionFocus, setActionFocus] = useState('Reduce Scope 2 emissions');
  const [actionResult, setActionResult] = useState('');
  const [error, setError] = useState('');

  const risks = detectComplianceRisks(state.audits, state.initiatives);

  async function handleGenerateInsights() {
    setLoadingInsights(true);
    setError('');
    try {
      const insights = await generateInsights(state);
      onSetInsights(insights);
    } catch (e) {
      setError('Failed to generate insights. Check API key / network.');
      console.error(e);
    } finally {
      setLoadingInsights(false);
    }
  }

  async function handleGetActions() {
    setLoadingAction(true);
    setError('');
    setActionResult('');
    try {
      const result = await getAIActionSuggestions(state, actionFocus);
      setActionResult(result);
    } catch (e) {
      setError('Failed to get suggestions. Check API key / network.');
      console.error(e);
    } finally {
      setLoadingAction(false);
    }
  }

  const typeIcon: Record<string, string> = {
    benchmark: '📊',
    risk: '⚠️',
    action: '🎯',
    prediction: '🔮',
  };

  const priorityColor: Record<string, string> = {
    high: 'var(--color-rose)',
    medium: 'var(--color-amber)',
    low: 'var(--color-emerald)',
  };

  return (
    <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div className="page-header">
        <div>
          <div className="section-title">ESG Intelligence Layer</div>
          <div className="section-subtitle" style={{ marginTop: 4 }}>
            AI-powered benchmarks, risk predictions, and action recommendations
          </div>
        </div>
        <button
          className="btn btn-primary"
          onClick={handleGenerateInsights}
          disabled={loadingInsights}
          style={{ opacity: loadingInsights ? 0.7 : 1 }}
        >
          {loadingInsights ? '⏳ Analyzing…' : '◬ Generate AI Insights'}
        </button>
      </div>

      {error && (
        <div style={{ padding: '12px 16px', background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)', borderRadius: 'var(--radius-md)', fontSize: 13, color: 'var(--color-rose)' }}>
          {error}
        </div>
      )}

      {/* AI Insights */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15 }}>AI Insights</div>
          {state.aiInsights.length > 0 && (
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              Generated {formatDateTime(state.aiInsights[0]?.generatedAt ?? new Date().toISOString())}
            </div>
          )}
        </div>

        {state.aiInsights.length === 0 ? (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '40px 20px' }}>
            <div style={{ fontSize: 40 }}>◬</div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16 }}>No insights yet</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', textAlign: 'center', maxWidth: 380 }}>
              Click "Generate AI Insights" to get AI-powered benchmarks, risk predictions, and actionable recommendations based on your ESG data.
            </div>
            <button className="btn btn-primary" onClick={handleGenerateInsights} disabled={loadingInsights}>
              {loadingInsights ? '⏳ Analyzing…' : 'Generate Insights'}
            </button>
          </div>
        ) : (
          <div className="grid-2">
            {state.aiInsights.map((insight) => (
              <div key={insight.id} className="card" style={{ borderLeft: `3px solid ${priorityColor[insight.priority]}` }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 10 }}>
                  <span style={{ fontSize: 20 }}>{typeIcon[insight.type] ?? '💡'}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{insight.title}</div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{insight.type}</span>
                      <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: priorityColor[insight.priority], fontWeight: 600, textTransform: 'uppercase' }}>{insight.priority} priority</span>
                      <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{categoryLabel(insight.category as Parameters<typeof categoryLabel>[0])}</span>
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{insight.body}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Action Advisor */}
      <div className="card">
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, marginBottom: 4 }}>🎯 Action Advisor</div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 16 }}>
          Ask the AI for specific, prioritized actions based on your ESG data and a focus area.
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <input
            className="input"
            value={actionFocus}
            onChange={(e) => setActionFocus(e.target.value)}
            placeholder="e.g. Reduce Scope 2 emissions, improve DEI scores…"
            style={{ flex: 1 }}
          />
          <button
            className="btn btn-primary"
            onClick={handleGetActions}
            disabled={loadingAction || !actionFocus.trim()}
            style={{ flexShrink: 0, opacity: loadingAction ? 0.7 : 1 }}
          >
            {loadingAction ? '⏳ Thinking…' : 'Get Actions'}
          </button>
        </div>

        {actionResult && (
          <div style={{ marginTop: 16, padding: '16px', background: 'var(--bg-overlay)', borderRadius: 'var(--radius-md)', borderLeft: '3px solid var(--accent)' }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent)', marginBottom: 10, fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>AI Recommendations</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{actionResult}</div>
          </div>
        )}
      </div>

      {/* Compliance Risk Matrix */}
      <div className="card">
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, marginBottom: 4 }}>⚠️ Compliance Risk Matrix</div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 16 }}>Auto-detected risks from your audits and initiative data.</div>

        {risks.length === 0 ? (
          <div style={{ fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
            ✅ No compliance risks detected
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {risks.map((risk) => (
              <div key={risk.id} style={{
                padding: '14px 16px',
                background: 'var(--bg-overlay)',
                borderRadius: 'var(--radius-md)',
                borderLeft: `3px solid ${riskColor(risk.riskLevel)}`,
                display: 'grid',
                gridTemplateColumns: '1fr auto',
                gap: 16,
                alignItems: 'start',
              }}>
                <div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', fontWeight: 700, color: riskColor(risk.riskLevel), textTransform: 'uppercase' }}>
                      {riskLabel(risk.riskLevel)} Risk
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      {categoryLabel(risk.category)}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 8 }}>{risk.description}</div>
                  {risk.mitigationActions.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {risk.mitigationActions.map((action, i) => (
                        <div key={i} style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', gap: 6 }}>
                          <span style={{ color: 'var(--accent)', flexShrink: 0 }}>→</span>
                          {action}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: 4 }}>LIKELIHOOD</div>
                  <div style={{ fontSize: 16, fontWeight: 700, fontFamily: 'var(--font-mono)', color: riskColor(risk.riskLevel) }}>
                    {Math.round(risk.likelihood * 100)}%
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: 8 }}>IMPACT</div>
                  <div style={{ fontSize: 16, fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                    {Math.round(risk.impact * 100)}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Benchmark Panel */}
      <div className="card">
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, marginBottom: 4 }}>📊 Industry Benchmarks</div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 16 }}>
          Anonymized cross-company benchmark data for your industry ({state.organization.industry}).
        </div>
        <div className="grid-3">
          {[
            { label: 'Your ESG Score', value: '78.4', bench: '72.2', delta: '+6.2', pos: true },
            { label: 'Audit Frequency', value: `${state.audits.length} audits`, bench: '4.1 avg', delta: 'Above avg', pos: true },
            { label: 'Initiative Health', value: '75%', bench: '61%', delta: '+14%', pos: true },
          ].map((b) => (
            <div key={b.label} style={{ background: 'var(--bg-overlay)', borderRadius: 'var(--radius-md)', padding: '14px' }}>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', marginBottom: 8 }}>{b.label}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 22, marginBottom: 4 }}>{b.value}</div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Industry avg: {b.bench}</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: b.pos ? 'var(--color-emerald)' : 'var(--color-rose)', marginTop: 4, fontFamily: 'var(--font-mono)' }}>
                {b.delta}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
