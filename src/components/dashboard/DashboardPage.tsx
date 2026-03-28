import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadialBarChart, RadialBar, Legend,
} from 'recharts';
import type { AppState } from '@/types';
import { useDashboardMetrics } from '@/hooks/useDashboardMetrics';
import { formatDate, scoreToGrade, formatPercent, riskColor, riskLabel } from '@/utils/formatters';

interface Props {
  state: AppState;
  onNav: (section: string) => void;
}

export function DashboardPage({ state, onNav }: Props) {
  const {
    esgScore,
    complianceRisks,
    metricHistory,
    auditCompletionRate,
    initiativeHealth,
    criticalRisks,
  } = useDashboardMetrics(state);

  const unread = state.alerts.filter((a) => !a.read);

  const chartData = metricHistory.map((m) => ({
    date: m.date.slice(5), // MM-DD
    E: +m.environmental.toFixed(1),
    S: +m.social.toFixed(1),
    G: +m.governance.toFixed(1),
    Overall: +m.overall.toFixed(1),
  }));

  const radialData = [
    { name: 'Governance', value: esgScore.governance, fill: 'var(--color-violet)' },
    { name: 'Social', value: esgScore.social, fill: 'var(--color-sky)' },
    { name: 'Environmental', value: esgScore.environmental, fill: 'var(--color-emerald)' },
  ];

  return (
    <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Page header */}
      <div className="page-header">
        <div>
          <div className="section-title">Executive Overview</div>
          <div className="section-subtitle" style={{ marginTop: 4 }}>
            {state.organization.name} · {state.organization.reportingFrameworks.join(' · ')}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {unread.length > 0 && (
            <button className="btn btn-secondary" onClick={() => onNav('alerts')}>
              <span style={{ color: 'var(--color-rose)' }}>●</span>
              {unread.length} Alert{unread.length !== 1 ? 's' : ''}
            </button>
          )}
          <button className="btn btn-primary" onClick={() => onNav('reports')}>
            Generate Report
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid-4">
        <ScoreCard
          label="ESG Score"
          value={esgScore.overall.toFixed(1)}
          grade={scoreToGrade(esgScore.overall)}
          trend={`+${esgScore.trend.toFixed(1)}`}
          color="var(--color-emerald)"
          sub="Overall performance"
        />
        <ScoreCard
          label="Environmental"
          value={esgScore.environmental.toFixed(1)}
          grade={scoreToGrade(esgScore.environmental)}
          color="var(--color-teal)"
          sub="E pillar score"
        />
        <ScoreCard
          label="Social"
          value={esgScore.social.toFixed(1)}
          grade={scoreToGrade(esgScore.social)}
          color="var(--color-sky)"
          sub="S pillar score"
        />
        <ScoreCard
          label="Governance"
          value={esgScore.governance.toFixed(1)}
          grade={scoreToGrade(esgScore.governance)}
          color="var(--color-violet)"
          sub="G pillar score"
        />
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
        {/* Trend Chart */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15 }}>ESG Score Trends</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>12-month rolling performance</div>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              {[['E', 'var(--color-emerald)'], ['S', 'var(--color-sky)'], ['G', 'var(--color-violet)'], ['Overall', 'var(--color-amber)']].map(([key, color]) => (
                <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
                  <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{key}</span>
                </div>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gE" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#34d399" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gS" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} />
              <YAxis domain={[40, 100]} tick={{ fontSize: 10, fill: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-strong)', borderRadius: 8, fontSize: 12 }} />
              <Area type="monotone" dataKey="E" stroke="#34d399" strokeWidth={1.5} fill="url(#gE)" dot={false} />
              <Area type="monotone" dataKey="S" stroke="#38bdf8" strokeWidth={1.5} fill="url(#gS)" dot={false} />
              <Area type="monotone" dataKey="G" stroke="#a78bfa" strokeWidth={1.5} fill="url(#gG)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Radial Chart */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, width: '100%', marginBottom: 8 }}>Pillar Balance</div>
          <ResponsiveContainer width="100%" height={200}>
            <RadialBarChart cx="50%" cy="50%" innerRadius="30%" outerRadius="90%" data={radialData}>
              <RadialBar dataKey="value" cornerRadius={4} background={{ fill: 'var(--bg-overlay)' }} />
              <Legend iconSize={8} iconType="circle" formatter={(v) => <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{v}</span>} />
              <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-strong)', borderRadius: 8, fontSize: 12 }} formatter={(v) => [`${v}/100`, '']} />
            </RadialBarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Stats + Risks Row */}
      <div className="grid-2">
        {/* Operational Stats */}
        <div className="card">
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Operational Health</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <StatBar label="Audit Completion Rate" value={auditCompletionRate} color="var(--color-emerald)" />
            <StatBar label="Initiative Health Score" value={initiativeHealth} color="var(--color-sky)" />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginTop: 4 }}>
              <MiniStat label="Total Audits" value={state.audits.length} />
              <MiniStat label="Active Initiatives" value={state.initiatives.filter(i => i.status === 'active').length} />
              <MiniStat label="Critical Risks" value={criticalRisks} color={criticalRisks > 0 ? 'var(--color-rose)' : undefined} />
            </div>
          </div>
        </div>

        {/* Compliance Risks */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15 }}>Compliance Risks</div>
            <button className="btn btn-ghost" style={{ fontSize: 12, padding: '4px 8px' }} onClick={() => onNav('intelligence')}>
              AI Analysis →
            </button>
          </div>
          {complianceRisks.length === 0 ? (
            <div className="empty-state" style={{ padding: '20px' }}>No active risks detected</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {complianceRisks.slice(0, 4).map((risk) => (
                <div key={risk.id} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '10px', background: 'var(--bg-overlay)', borderRadius: 'var(--radius-md)', borderLeft: `3px solid ${riskColor(risk.riskLevel)}` }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 2 }}>{risk.description}</div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span style={{ fontSize: 10, color: riskColor(risk.riskLevel), fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{riskLabel(risk.riskLevel)}</span>
                      <span style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        {formatPercent(risk.likelihood * 100, 0)} likelihood
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Alerts */}
      {unread.length > 0 && (
        <div className="card" style={{ borderColor: 'rgba(244,63,94,0.2)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15 }}>
              🔔 Unread Alerts
            </div>
            <button className="btn btn-ghost" style={{ fontSize: 12, padding: '4px 8px' }} onClick={() => onNav('alerts')}>
              View all →
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {unread.slice(0, 3).map((alert) => (
              <div key={alert.id} style={{
                display: 'flex', gap: 12, alignItems: 'center', padding: '10px 12px',
                background: 'var(--bg-overlay)', borderRadius: 'var(--radius-md)',
                borderLeft: `3px solid ${riskColor(alert.severity)}`
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{alert.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>{alert.description}</div>
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', whiteSpace: 'nowrap', fontFamily: 'var(--font-mono)' }}>
                  {formatDate(alert.createdAt)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ScoreCard({ label, value, grade, trend, color, sub }: {
  label: string; value: string; grade: string; color: string;
  trend?: string; sub: string;
}) {
  return (
    <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: -10, right: -10, width: 60, height: 60, borderRadius: '50%', background: color, opacity: 0.06 }} />
      <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 36, lineHeight: 1, color: 'var(--text-primary)' }}>{value}</div>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 22, color, lineHeight: 1.2, marginBottom: 2 }}>{grade}</div>
      </div>
      <div style={{ marginTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{sub}</span>
        {trend && <span style={{ fontSize: 11, color: 'var(--color-emerald)', fontFamily: 'var(--font-mono)', fontWeight: 500 }}>{trend}</span>}
      </div>
    </div>
  );
}

function StatBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{label}</span>
        <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', fontWeight: 500, color }}>{formatPercent(value)}</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${value}%`, background: color }} />
      </div>
    </div>
  );
}

function MiniStat({ label, value, color }: { label: string; value: number; color?: string }) {
  return (
    <div style={{ background: 'var(--bg-overlay)', borderRadius: 'var(--radius-md)', padding: '10px 12px' }}>
      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 22, color: color ?? 'var(--text-primary)' }}>{value}</div>
      <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>{label.toUpperCase()}</div>
    </div>
  );
}
