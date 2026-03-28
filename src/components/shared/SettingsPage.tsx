import { useState } from 'react';
import type { AppState, Organization, ReportFramework, IndustryType } from '@/types';

interface Props {
  state: AppState;
  onSave: (org: Organization) => void;
  onReset: () => void;
}

const INDUSTRIES: { value: IndustryType; label: string }[] = [
  { value: 'manufacturing', label: 'Manufacturing' },
  { value: 'retail', label: 'Retail' },
  { value: 'financial-services', label: 'Financial Services' },
  { value: 'technology', label: 'Technology' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'non-profit', label: 'Non-Profit' },
  { value: 'real-estate', label: 'Real Estate' },
  { value: 'energy', label: 'Energy' },
  { value: 'other', label: 'Other' },
];

const ALL_FRAMEWORKS: ReportFramework[] = ['CSRD', 'GRI', 'TCFD', 'SASB', 'CDP'];

export function SettingsPage({ state, onSave, onReset }: Props) {
  const [form, setForm] = useState<Organization>({ ...state.organization });
  const [saved, setSaved] = useState(false);

  function toggleFramework(fw: ReportFramework) {
    const has = form.reportingFrameworks.includes(fw);
    setForm((f) => ({
      ...f,
      reportingFrameworks: has
        ? f.reportingFrameworks.filter((x) => x !== fw)
        : [...f.reportingFrameworks, fw],
    }));
  }

  function handleSave() {
    onSave(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div className="page-header">
        <div>
          <div className="section-title">Settings</div>
          <div className="section-subtitle" style={{ marginTop: 4 }}>Organization configuration & preferences</div>
        </div>
      </div>

      <div className="card">
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, marginBottom: 20 }}>Organization Profile</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label className="label">Organization Name</label>
            <input className="input" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="label">Industry</label>
              <select className="select" value={form.industry} onChange={(e) => setForm((f) => ({ ...f, industry: e.target.value as IndustryType }))}>
                {INDUSTRIES.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="label">Organization Size</label>
              <select className="select" value={form.size} onChange={(e) => setForm((f) => ({ ...f, size: e.target.value as Organization['size'] }))}>
                <option value="small">Small (1–50)</option>
                <option value="medium">Medium (51–500)</option>
                <option value="large">Large (501–5,000)</option>
                <option value="enterprise">Enterprise (5,000+)</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="label">Fiscal Year Start (MM-DD)</label>
            <input className="input" style={{ maxWidth: 160 }} value={form.fiscalYearStart} onChange={(e) => setForm((f) => ({ ...f, fiscalYearStart: e.target.value }))} placeholder="01-01" />
          </div>
        </div>
      </div>

      <div className="card">
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, marginBottom: 8 }}>Reporting Frameworks</div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 16 }}>
          Enable the frameworks your organization is required or committed to report against.
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {ALL_FRAMEWORKS.map((fw) => {
            const active = form.reportingFrameworks.includes(fw);
            return (
              <button
                key={fw}
                onClick={() => toggleFramework(fw)}
                style={{
                  padding: '8px 16px',
                  borderRadius: 'var(--radius-md)',
                  border: `1px solid ${active ? 'var(--accent)' : 'var(--border-strong)'}`,
                  background: active ? 'var(--accent-dim)' : 'transparent',
                  color: active ? 'var(--accent)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 600,
                  fontSize: 13,
                  transition: 'all 0.15s',
                }}
              >
                {fw}
              </button>
            );
          })}
        </div>
      </div>

      <div className="card" style={{ borderColor: 'rgba(244,63,94,0.2)' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, marginBottom: 8 }}>Danger Zone</div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 16 }}>
          Reset all data to the seed dataset. This cannot be undone.
        </div>
        <button className="btn btn-danger" onClick={() => { if (confirm('Reset all data? This cannot be undone.')) onReset(); }}>
          Reset to Demo Data
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button className="btn btn-primary" onClick={handleSave} style={{ minWidth: 120 }}>
          {saved ? '✓ Saved' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}
