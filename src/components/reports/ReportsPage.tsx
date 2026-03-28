import { useState } from 'react';
import type { AppState, ReportFramework } from '@/types';
import { generateESGReport } from '@/services/aiService';
import { formatDateTime } from '@/utils/formatters';

interface Props {
  state: AppState;
  onAddReport: (report: Awaited<ReturnType<typeof generateESGReport>>) => void;
}

const FRAMEWORKS: { id: ReportFramework; label: string; desc: string }[] = [
  { id: 'CSRD', label: 'CSRD', desc: 'Corporate Sustainability Reporting Directive (EU)' },
  { id: 'GRI', label: 'GRI', desc: 'Global Reporting Initiative Standards' },
  { id: 'TCFD', label: 'TCFD', desc: 'Task Force on Climate-related Financial Disclosures' },
  { id: 'SASB', label: 'SASB', desc: 'Sustainability Accounting Standards Board' },
  { id: 'CDP', label: 'CDP', desc: 'Carbon Disclosure Project' },
];

export function ReportsPage({ state, onAddReport }: Props) {
  const [selectedFramework, setSelectedFramework] = useState<ReportFramework>('CSRD');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [viewReport, setViewReport] = useState<(typeof state.aiReports)[0] | null>(null);

  async function handleGenerate() {
    setLoading(true);
    setError('');
    try {
      const report = await generateESGReport(state, selectedFramework);
      onAddReport(report);
      setViewReport(report);
    } catch (e) {
      setError('Failed to generate report. Check API key / network.');
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  if (viewReport) {
    return (
      <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="page-header">
          <div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <button className="btn btn-ghost" style={{ padding: '4px 8px', fontSize: 12 }} onClick={() => setViewReport(null)}>← Back</button>
              <span className="section-title">{viewReport.title}</span>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
              <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', background: 'var(--accent-dim)', color: 'var(--accent)', padding: '2px 8px', borderRadius: 4 }}>{viewReport.framework}</span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                Generated {formatDateTime(viewReport.generatedAt)}
              </span>
            </div>
          </div>
          <button
            className="btn btn-secondary"
            onClick={() => {
              const blob = new Blob([viewReport.content], { type: 'text/plain' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `${viewReport.framework}_ESG_Report_${new Date().toISOString().slice(0, 10)}.txt`;
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            ↓ Download
          </button>
        </div>

        {viewReport.sections.map((section) => (
          <div key={section.id} className="card">
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, marginBottom: 12, color: 'var(--accent)' }}>
              {section.title}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
              {section.content}
            </div>
            {section.dataPoints && section.dataPoints.length > 0 && (
              <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div className="label">Key Data Points</div>
                {section.dataPoints.map((dp, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                    <span style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 2 }}>◆</span>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{dp}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div className="page-header">
        <div>
          <div className="section-title">ESG Reports</div>
          <div className="section-subtitle" style={{ marginTop: 4 }}>
            AI-generated, framework-ready sustainability reports
          </div>
        </div>
      </div>

      {error && (
        <div style={{ padding: '12px 16px', background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)', borderRadius: 'var(--radius-md)', fontSize: 13, color: 'var(--color-rose)' }}>
          {error}
        </div>
      )}

      {/* Framework Selector */}
      <div className="card">
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, marginBottom: 4 }}>⊞ Generate New Report</div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 16 }}>
          Select a reporting framework to auto-generate a disclosure document from your ESG data.
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 }}>
          {FRAMEWORKS.map((fw) => {
            const isEnabled = state.organization.reportingFrameworks.includes(fw.id);
            const isSelected = selectedFramework === fw.id;
            return (
              <button
                key={fw.id}
                onClick={() => setSelectedFramework(fw.id)}
                style={{
                  padding: '10px 16px',
                  borderRadius: 'var(--radius-md)',
                  border: `1px solid ${isSelected ? 'var(--accent)' : 'var(--border-strong)'}`,
                  background: isSelected ? 'var(--accent-dim)' : 'var(--bg-overlay)',
                  color: isSelected ? 'var(--accent)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                  textAlign: 'left',
                  minWidth: 140,
                }}
              >
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, marginBottom: 4 }}>
                  {fw.label}
                  {isEnabled && <span style={{ fontSize: 9, marginLeft: 6, color: 'var(--color-emerald)', background: 'rgba(52,211,153,0.1)', padding: '1px 5px', borderRadius: 3 }}>ACTIVE</span>}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', lineHeight: 1.4 }}>{fw.desc}</div>
              </button>
            );
          })}
        </div>
        <button
          className="btn btn-primary"
          onClick={handleGenerate}
          disabled={loading}
          style={{ opacity: loading ? 0.7 : 1 }}
        >
          {loading ? '⏳ Generating Report…' : `⊞ Generate ${selectedFramework} Report`}
        </button>
      </div>

      {/* Past Reports */}
      {state.aiReports.length > 0 && (
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, marginBottom: 14 }}>Report History</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {state.aiReports.map((report) => (
              <div
                key={report.id}
                className="card"
                style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                onClick={() => setViewReport(report)}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--accent)')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
              >
                <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>{report.framework}</span>
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{report.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>
                      Generated {formatDateTime(report.generatedAt)} · {report.sections.length} sections
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="btn btn-secondary"
                    style={{ fontSize: 11, padding: '4px 10px' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      const blob = new Blob([report.content], { type: 'text/plain' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `${report.framework}_ESG_Report.txt`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                  >↓ Export</button>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>View →</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reporting calendar */}
      <div className="card">
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, marginBottom: 14 }}>📅 Reporting Calendar</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { name: 'CSRD Annual Report', due: '2026-06-30', status: 'upcoming' },
            { name: 'GRI Standards Disclosure', due: '2026-03-31', status: 'overdue' },
            { name: 'TCFD Climate Report', due: '2026-09-15', status: 'upcoming' },
            { name: 'CDP Questionnaire', due: '2026-07-31', status: 'upcoming' },
          ].map((item) => (
            <div key={item.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'var(--bg-overlay)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{item.name}</div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>Due {item.due}</span>
                <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', fontWeight: 600, color: item.status === 'overdue' ? 'var(--color-rose)' : 'var(--color-amber)' }}>
                  {item.status === 'overdue' ? '⚠ OVERDUE' : 'UPCOMING'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
