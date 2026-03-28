import type { Audit } from '@/types';
import { formatDate, auditStatusLabel, riskLabel, riskColor, scoreToGrade } from '@/utils/formatters';
import { addEvidence, removeEvidence } from '@/services/auditService';
import { CategoryBadge } from './AuditsPage';

interface Props {
  audit: Audit;
  onClose: () => void;
  onEdit: () => void;
  onDelete: (id: string) => void;
  onUpdate: (audit: Audit) => void;
}

export function AuditDetailModal({ audit, onClose, onEdit, onDelete, onUpdate }: Props) {
  function handleAddNote() {
    const note = prompt('Enter note text:');
    if (note?.trim()) {
      onUpdate(addEvidence(audit, { name: 'Note', type: 'note', note: note.trim() }));
    }
  }

  function handleRemoveEvidence(id: string) {
    onUpdate(removeEvidence(audit, id));
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, lineHeight: 1.3, marginBottom: 8 }}>{audit.title}</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <CategoryBadge cat={audit.category} />
              <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', fontWeight: 500, color: riskColor(audit.riskLevel) }}>● {riskLabel(audit.riskLevel)} Risk</span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{audit.site}</span>
            </div>
          </div>
          <button className="btn btn-ghost" style={{ padding: '6px', fontSize: 18, lineHeight: 1 }} onClick={onClose}>✕</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 20 }}>
          <InfoCard label="Status" value={auditStatusLabel(audit.status)} />
          <InfoCard label="Score" value={audit.score != null ? `${audit.score} (${scoreToGrade(audit.score)})` : 'Pending'} highlight={audit.score != null} />
          <InfoCard label="Auditor" value={audit.auditor} />
          <InfoCard label="Scheduled" value={formatDate(audit.scheduledDate)} />
          {audit.completedDate && <InfoCard label="Completed" value={formatDate(audit.completedDate)} />}
          <InfoCard label="Evidence" value={`${audit.evidence.length} item${audit.evidence.length !== 1 ? 's' : ''}`} />
        </div>

        {audit.tags.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
            {audit.tags.map((t) => <span key={t} className="tag">{t}</span>)}
          </div>
        )}

        {audit.findings && (
          <div style={{ marginBottom: 16 }}>
            <div className="label">Findings</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, background: 'var(--bg-overlay)', padding: '12px', borderRadius: 'var(--radius-md)', borderLeft: '3px solid var(--color-amber)' }}>{audit.findings}</div>
          </div>
        )}

        {audit.recommendations && (
          <div style={{ marginBottom: 16 }}>
            <div className="label">Recommendations</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, background: 'var(--bg-overlay)', padding: '12px', borderRadius: 'var(--radius-md)', borderLeft: '3px solid var(--color-emerald)' }}>{audit.recommendations}</div>
          </div>
        )}

        {/* Evidence */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div className="label" style={{ margin: 0 }}>Evidence & Attachments</div>
            <button className="btn btn-ghost" style={{ fontSize: 11, padding: '3px 8px' }} onClick={handleAddNote}>+ Add Note</button>
          </div>
          {audit.evidence.length === 0 ? (
            <div style={{ fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic' }}>No evidence uploaded yet.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {audit.evidence.map((ev) => (
                <div key={ev.id} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 12px', background: 'var(--bg-overlay)', borderRadius: 'var(--radius-md)' }}>
                  <span style={{ fontSize: 14 }}>
                    {ev.type === 'document' ? '📄' : ev.type === 'image' ? '🖼️' : ev.type === 'link' ? '🔗' : '📝'}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 500 }}>{ev.name}</div>
                    {ev.note && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{ev.note}</div>}
                    {ev.url && <a href={ev.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11 }}>{ev.url}</a>}
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>{formatDate(ev.uploadedAt)}</div>
                  </div>
                  <button
                    className="btn btn-ghost"
                    style={{ fontSize: 11, padding: '3px 6px', color: 'var(--color-rose)' }}
                    onClick={() => handleRemoveEvidence(ev.id)}
                  >✕</button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <button className="btn btn-danger" onClick={() => { if (confirm('Delete this audit?')) onDelete(audit.id); }}>Delete</button>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary" onClick={onClose}>Close</button>
            <button className="btn btn-primary" onClick={onEdit}>Edit Audit</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoCard({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div style={{ background: 'var(--bg-overlay)', borderRadius: 'var(--radius-md)', padding: '10px 12px' }}>
      <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 13, fontWeight: 500, color: highlight ? 'var(--color-emerald)' : 'var(--text-primary)' }}>{value}</div>
    </div>
  );
}
