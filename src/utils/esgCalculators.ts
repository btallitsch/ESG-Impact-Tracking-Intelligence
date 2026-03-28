import type { Audit, Initiative, ESGScore, ComplianceRisk, MetricSnapshot, AppState } from '@/types';

export function computeESGScore(
  audits: Audit[],
  initiatives: Initiative[]
): ESGScore {
  const completed = audits.filter((a) => a.status === 'completed' && a.score !== undefined);

  const byCategory = (cat: 'environmental' | 'social' | 'governance') => {
    const relevant = completed.filter((a) => a.category === cat);
    if (relevant.length === 0) return 60; // neutral baseline
    return relevant.reduce((sum, a) => sum + (a.score ?? 0), 0) / relevant.length;
  };

  const initiativeBonus = (cat: 'environmental' | 'social' | 'governance') => {
    const active = initiatives.filter(
      (i) => i.category === cat && (i.status === 'active' || i.status === 'completed')
    );
    return Math.min(active.length * 2, 10); // max +10 from active initiatives
  };

  const envRaw = byCategory('environmental') + initiativeBonus('environmental');
  const socRaw = byCategory('social') + initiativeBonus('social');
  const govRaw = byCategory('governance') + initiativeBonus('governance');

  const clamp = (v: number) => Math.min(100, Math.max(0, v));

  const environmental = clamp(envRaw);
  const social = clamp(socRaw);
  const governance = clamp(govRaw);
  const overall = clamp((environmental * 0.4 + social * 0.35 + governance * 0.25));

  return {
    overall,
    environmental,
    social,
    governance,
    trend: 2.4, // simulated trend
    lastUpdated: new Date().toISOString(),
  };
}

export function detectComplianceRisks(
  audits: Audit[],
  initiatives: Initiative[]
): ComplianceRisk[] {
  const risks: ComplianceRisk[] = [];

  // Flagged audits → high risk
  audits
    .filter((a) => a.status === 'flagged')
    .forEach((a, i) => {
      risks.push({
        id: `risk-audit-${i}`,
        category: a.category,
        description: `Flagged audit "${a.title}" at ${a.site} requires immediate resolution.`,
        riskLevel: 'high',
        likelihood: 0.8,
        impact: 0.75,
        mitigationActions: [
          'Schedule follow-up audit within 30 days',
          'Engage site manager for corrective action plan',
        ],
        dueDate: a.scheduledDate,
      });
    });

  // At-risk initiatives
  initiatives
    .filter((i) => i.status === 'at-risk')
    .forEach((init, i) => {
      risks.push({
        id: `risk-init-${i}`,
        category: init.category,
        description: `Initiative "${init.title}" is at risk of missing its target date.`,
        riskLevel: 'medium',
        likelihood: 0.65,
        impact: 0.5,
        mitigationActions: [
          'Review resource allocation',
          'Escalate to executive sponsor',
          'Consider scope reduction for current cycle',
        ],
        dueDate: init.targetDate,
      });
    });

  // Overdue milestones
  const now = new Date().toISOString();
  initiatives.forEach((init) => {
    const overdue = init.milestones.filter((m) => !m.completed && m.dueDate < now);
    if (overdue.length > 0) {
      risks.push({
        id: `risk-milestone-${init.id}`,
        category: init.category,
        description: `${overdue.length} overdue milestone(s) in "${init.title}".`,
        riskLevel: 'medium',
        likelihood: 0.7,
        impact: 0.4,
        mitigationActions: ['Update milestone status', 'Reassign if necessary'],
      });
    }
  });

  return risks.slice(0, 6); // cap at 6 for UI
}

export function buildMetricHistory(existing: MetricSnapshot[]): MetricSnapshot[] {
  if (existing.length >= 12) return existing;

  // Generate 12-month history if not enough data
  const history: MetricSnapshot[] = [];
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const base = 55 + i * 1.8;
    history.push({
      date: d.toISOString().slice(0, 10),
      environmental: Math.min(100, base + Math.random() * 6 - 2),
      social: Math.min(100, base - 3 + Math.random() * 6),
      governance: Math.min(100, base + 4 + Math.random() * 4),
      overall: Math.min(100, base + 1 + Math.random() * 4),
    });
  }
  return history;
}

export function computeAuditCompletionRate(audits: Audit[]): number {
  if (audits.length === 0) return 0;
  return (audits.filter((a) => a.status === 'completed').length / audits.length) * 100;
}

export function computeInitiativeHealthScore(initiatives: Initiative[]): number {
  if (initiatives.length === 0) return 0;
  const healthy = initiatives.filter(
    (i) => i.status === 'active' || i.status === 'completed'
  ).length;
  return (healthy / initiatives.length) * 100;
}

export function summarizeAppState(state: AppState): string {
  const score = computeESGScore(state.audits, state.initiatives);
  const completedAudits = state.audits.filter((a) => a.status === 'completed').length;
  const activeInitiatives = state.initiatives.filter((i) => i.status === 'active').length;
  const flaggedAudits = state.audits.filter((a) => a.status === 'flagged').length;

  return `
Organization: ${state.organization.name} (${state.organization.industry}, ${state.organization.size})
ESG Scores — Overall: ${score.overall.toFixed(1)}, Environmental: ${score.environmental.toFixed(1)}, Social: ${score.social.toFixed(1)}, Governance: ${score.governance.toFixed(1)}
Audits: ${state.audits.length} total, ${completedAudits} completed, ${flaggedAudits} flagged
Initiatives: ${state.initiatives.length} total, ${activeInitiatives} active
Reporting Frameworks: ${state.organization.reportingFrameworks.join(', ')}
Recent Alerts: ${state.alerts.filter((a) => !a.read).length} unread
`.trim();
}
