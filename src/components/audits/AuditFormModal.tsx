import { useState } from 'react';
import type { Audit, ESGCategory, AuditStatus, RiskLevel } from '@/types';

type FormData = Omit<Audit, 'id' | 'evidence' | 'createdAt' | 'updatedAt'>;

interface Props {
  initial: Audit | null;
  onSave: (data: FormData) => void;
  onClose: () => void;
}

export function AuditFormModal({ initial, onSave, onClose }: Props) {
  const [form, setForm] = useState<FormData>({
    title: initial?.title ?? '',
    category: initial?.category ?? 'environmental',
    status: initial?.status ?? 'scheduled',
    site: initial?.site ?? '',
    auditor: initial?.auditor ?? '',
    scheduledDate: initial?.scheduledDate?.slice(0, 10) ?? new Date().toISOString().slice(0, 10),
    completedDate: initial?.completedDate?.slice(0, 10) ?? '',
    score: initial?.score,
    findings: initial?.findings ?? '',
    recommendations: initial?.recommendations ?? '',
    riskLevel: initial?.riskLevel ?? 'low',
    tags: initial?.tags ?? [],
  });
  const [tagInput, setTagInput] = useState('');

  function set<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function addTag() {
    const t = tagInput.trim().toLowerCase().replace(/\s+/g, '-');
    if (t && !form.tags.includes(t)) set('tags', [...form.tags, t]);
    setTagInput('');
  }

  function handleSubmit() {
    if (!form.title.trim() || !form.site.trim() || !form.auditor.trim()) {
      alert('Title, site, and auditor are required.');
      return;
    }
    onSave({
      ...form,
      scheduledDate: new Date(form.scheduledDate).toISOString(),
      completedDate: form.completedDate ? new Date(form.completedDate).toISOString() : undefined,
    });
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17 }}>
            {initial ? 'Edit Audit' : 'New Audit'}
          </div>
          <button className="btn btn-ghost" style={{ padding: '6px', fontSize: 18 }} onClick={onClose}>✕</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="label">Title *</label>
            <input className="input" value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Scope 2 Carbon Audit Q2" />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="label">Category</label>
              <select className="select" value={form.category} onChange={(e) => set('category', e.target.value as ESGCategory)}>
                <option value="environmental">Environmental</option>
                <option value="social">Social</option>
                <option value="governance">Governance</option>
              </select>
            </div>
            <div className="form-group">
              <label className="label">Status</label>
              <select className="select" value={form.status} onChange={(e) => set('status', e.target.value as AuditStatus)}>
                <option value="scheduled">Scheduled</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="flagged">Flagged</option>
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="label">Site / Location *</label>
              <input className="input" value={form.site} onChange={(e) => set('site', e.target.value)} placeholder="e.g. Chicago Plant" />
            </div>
            <div className="form-group">
              <label className="label">Auditor *</label>
              <input className="input" value={form.auditor} onChange={(e) => set('auditor', e.target.value)} placeholder="Name or role" />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="label">Scheduled Date</label>
              <input className="input" type="date" value={form.scheduledDate} onChange={(e) => set('scheduledDate', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="label">Completed Date</label>
              <input className="input" type="date" value={form.completedDate ?? ''} onChange={(e) => set('completedDate', e.target.value)} />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="label">Score (0–100)</label>
              <input className="input" type="number" min="0" max="100" value={form.score ?? ''} onChange={(e) => set('score', e.target.value ? Number(e.target.value) : undefined)} placeholder="Optional" />
            </div>
            <div className="form-group">
              <label className="label">Risk Level</label>
              <select className="select" value={form.riskLevel} onChange={(e) => set('riskLevel', e.target.value as RiskLevel)}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="label">Findings</label>
            <textarea className="textarea" rows={3} value={form.findings} onChange={(e) => set('findings', e.target.value)} placeholder="Key findings from this audit…" />
          </div>

          <div className="form-group">
            <label className="label">Recommendations</label>
            <textarea className="textarea" rows={3} value={form.recommendations} onChange={(e) => set('recommendations', e.target.value)} placeholder="Recommended actions…" />
          </div>

          <div className="form-group">
            <label className="label">Tags</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="input" value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }} placeholder="Add tag + Enter" />
              <button className="btn btn-secondary" onClick={addTag}>Add</button>
            </div>
            {form.tags.length > 0 && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                {form.tags.map((t) => (
                  <span key={t} className="tag" style={{ cursor: 'pointer' }} onClick={() => set('tags', form.tags.filter((x) => x !== t))}>
                    {t} ✕
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24 }}>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit}>
            {initial ? 'Save Changes' : 'Create Audit'}
          </button>
        </div>
      </div>
    </div>
  );
}
