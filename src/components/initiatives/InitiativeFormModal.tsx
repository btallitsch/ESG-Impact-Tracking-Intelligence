import { useState } from 'react';
import type { Initiative, ESGCategory, InitiativeStatus } from '@/types';

type FormData = Omit<Initiative, 'id' | 'milestones' | 'kpis' | 'createdAt' | 'updatedAt'>;

interface Props {
  initial: Initiative | null;
  onSave: (data: FormData) => void;
  onClose: () => void;
}

export function InitiativeFormModal({ initial, onSave, onClose }: Props) {
  const [form, setForm] = useState<FormData>({
    title: initial?.title ?? '',
    description: initial?.description ?? '',
    category: initial?.category ?? 'environmental',
    status: initial?.status ?? 'planned',
    owner: initial?.owner ?? '',
    startDate: initial?.startDate?.slice(0, 10) ?? new Date().toISOString().slice(0, 10),
    targetDate: initial?.targetDate?.slice(0, 10) ?? '',
    progress: initial?.progress ?? 0,
    budget: initial?.budget,
    budgetSpent: initial?.budgetSpent,
    linkedAuditIds: initial?.linkedAuditIds ?? [],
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
    if (!form.title.trim() || !form.owner.trim() || !form.targetDate) {
      alert('Title, owner, and target date are required.');
      return;
    }
    onSave({
      ...form,
      startDate: new Date(form.startDate).toISOString(),
      targetDate: new Date(form.targetDate).toISOString(),
    });
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17 }}>
            {initial ? 'Edit Initiative' : 'New Initiative'}
          </div>
          <button className="btn btn-ghost" style={{ padding: '6px', fontSize: 18 }} onClick={onClose}>✕</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="label">Title *</label>
            <input className="input" value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Net Zero by 2030 Roadmap" />
          </div>

          <div className="form-group">
            <label className="label">Description</label>
            <textarea className="textarea" rows={2} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Brief description of the initiative…" />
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
              <select className="select" value={form.status} onChange={(e) => set('status', e.target.value as InitiativeStatus)}>
                <option value="planned">Planned</option>
                <option value="active">Active</option>
                <option value="on-hold">On Hold</option>
                <option value="at-risk">At Risk</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="label">Owner *</label>
              <input className="input" value={form.owner} onChange={(e) => set('owner', e.target.value)} placeholder="Name or team" />
            </div>
            <div className="form-group">
              <label className="label">Progress (%)</label>
              <input className="input" type="number" min="0" max="100" value={form.progress} onChange={(e) => set('progress', Math.min(100, Math.max(0, Number(e.target.value))))} />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="label">Start Date</label>
              <input className="input" type="date" value={form.startDate} onChange={(e) => set('startDate', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="label">Target Date *</label>
              <input className="input" type="date" value={form.targetDate} onChange={(e) => set('targetDate', e.target.value)} />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="label">Budget (USD)</label>
              <input className="input" type="number" min="0" value={form.budget ?? ''} onChange={(e) => set('budget', e.target.value ? Number(e.target.value) : undefined)} placeholder="Optional" />
            </div>
            <div className="form-group">
              <label className="label">Spent (USD)</label>
              <input className="input" type="number" min="0" value={form.budgetSpent ?? ''} onChange={(e) => set('budgetSpent', e.target.value ? Number(e.target.value) : undefined)} placeholder="Optional" />
            </div>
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
            {initial ? 'Save Changes' : 'Create Initiative'}
          </button>
        </div>
      </div>
    </div>
  );
}
