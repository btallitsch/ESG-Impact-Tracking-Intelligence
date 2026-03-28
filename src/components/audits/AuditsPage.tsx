import { useState } from 'react';
import type { Audit, AppState, AuditStatus, ESGCategory, RiskLevel } from '@/types';
import { createAudit, updateAudit, filterAudits } from '@/services/auditService';
import {
  formatDate, auditStatusLabel, categoryLabel, riskLabel,
  riskColor, scoreToGrade
} from '@/utils/formatters';
import { AuditDetailModal } from './AuditDetailModal';
import { AuditFormModal } from './AuditFormModal';

interface Props {
  state: AppState;
  onAddAudit: (a: Audit) => void;
  onUpdateAudit: (a: Audit) => void;
  onDeleteAudit: (id: string) => void;
}

const STATUS_COLORS: Record<AuditStatus, string> = {
  scheduled: 'var(--color-sky)',
  'in-progress': 'var(--color-amber)',
  completed: 'var(--color-emerald)',
  flagged: 'var(--color-rose)',
};

export function AuditsPage({ state, onAddAudit, onUpdateAudit, onDeleteAudit }: Props) {
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterRisk, setFilterRisk] = useState('');
  const [selected, setSelected] = useState<Audit | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<Audit | null>(null);

  const filtered = filterAudits(state.audits, {
    category: filterCat || undefined,
    status: filterStatus || undefined,
    riskLevel: filterRisk || undefined,
    search: search || undefined,
  });

  function handleSave(partial: Omit<Audit, 'id' | 'evidence' | 'createdAt' | 'updatedAt'>) {
    if (editTarget) {
      onUpdateAudit(updateAudit(editTarget, partial));
    } else {
      onAddAudit(createAudit(partial));
    }
    setShowForm(false);
    setEditTarget(null);
  }

  function handleEdit(audit: Audit) {
    setSelected(null);
    setEditTarget(audit);
    setShowForm(true);
  }

  return (
    <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div className="page-header">
        <div>
          <div className="section-title">Audits & Site Visits</div>
          <div className="section-subtitle" style={{ marginTop: 4 }}>{filtered.length} of {state.audits.length} records</div>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditTarget(null); setShowForm(true); }}>
          + New Audit
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <input
          className="input"
          style={{ maxWidth: 240 }}
          placeholder="Search audits, sites, auditors…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="select" style={{ maxWidth: 160 }} value={filterCat} onChange={(e) => setFilterCat(e.target.value)}>
          <option value="">All Categories</option>
          <option value="environmental">Environmental</option>
          <option value="social">Social</option>
          <option value="governance">Governance</option>
        </select>
        <select className="select" style={{ maxWidth: 160 }} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="scheduled">Scheduled</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="flagged">Flagged</option>
        </select>
        <select className="select" style={{ maxWidth: 160 }} value={filterRisk} onChange={(e) => setFilterRisk(e.target.value)}>
          <option value="">All Risk Levels</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
      </div>

      {/* Summary Chips */}
      <div style={{ display: 'flex', gap: 10 }}>
        {(['scheduled','in-progress','completed','flagged'] as AuditStatus[]).map((s) => {
          const count = state.audits.filter((a) => a.status === s).length;
          return (
            <button
              key={s}
              onClick={() => setFilterStatus(filterStatus === s ? '' : s)}
              style={{
                padding: '4px 12px', borderRadius: 20, fontSize: 12, fontFamily: 'var(--font-mono)',
                border: `1px solid ${STATUS_COLORS[s]}`,
                background: filterStatus === s ? STATUS_COLORS[s] : 'transparent',
                color: filterStatus === s ? '#0a0f0d' : STATUS_COLORS[s],
                cursor: 'pointer', fontWeight: 500, transition: 'all 0.15s',
              }}
            >
              {auditStatusLabel(s)} · {count}
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div className="empty-state">No audits match your filters</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Title', 'Category', 'Site', 'Status', 'Score', 'Risk', 'Date', ''].map((h) => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((audit, i) => (
                <tr
                  key={audit.id}
                  onClick={() => setSelected(audit)}
                  style={{
                    borderBottom: i < filtered.length - 1 ? '1px solid var(--border)' : 'none',
                    cursor: 'pointer',
                    transition: 'background 0.12s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-overlay)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ fontSize: 13, fontWeight: 500, maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{audit.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, fontFamily: 'var(--font-mono)' }}>{audit.auditor}</div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <CategoryBadge cat={audit.category} />
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-secondary)', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{audit.site}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{
                      fontSize: 11, fontFamily: 'var(--font-mono)', fontWeight: 500,
                      color: STATUS_COLORS[audit.status],
                      background: `${STATUS_COLORS[audit.status]}18`,
                      padding: '2px 8px', borderRadius: 20,
                    }}>
                      {auditStatusLabel(audit.status)}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    {audit.score != null ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600 }}>{audit.score}</span>
                        <span style={{ fontSize: 11, fontWeight: 700, color: audit.score >= 75 ? 'var(--color-emerald)' : audit.score >= 55 ? 'var(--color-amber)' : 'var(--color-rose)' }}>
                          {scoreToGrade(audit.score)}
                        </span>
                      </div>
                    ) : <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>—</span>}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', fontWeight: 600, color: riskColor(audit.riskLevel) }}>
                      {riskLabel(audit.riskLevel)}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap' }}>
                    {formatDate(audit.scheduledDate)}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <button
                      className="btn btn-ghost"
                      style={{ fontSize: 11, padding: '4px 8px' }}
                      onClick={(e) => { e.stopPropagation(); handleEdit(audit); }}
                    >Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selected && (
        <AuditDetailModal
          audit={selected}
          onClose={() => setSelected(null)}
          onEdit={() => handleEdit(selected)}
          onDelete={(id) => { onDeleteAudit(id); setSelected(null); }}
          onUpdate={onUpdateAudit}
        />
      )}

      {showForm && (
        <AuditFormModal
          initial={editTarget}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditTarget(null); }}
        />
      )}
    </div>
  );
}

export function CategoryBadge({ cat }: { cat: ESGCategory }) {
  const colors: Record<ESGCategory, [string, string]> = {
    environmental: ['#34d399', 'rgba(52,211,153,0.12)'],
    social: ['#38bdf8', 'rgba(56,189,248,0.12)'],
    governance: ['#a78bfa', 'rgba(167,139,250,0.12)'],
  };
  const [color, bg] = colors[cat];
  return (
    <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', fontWeight: 500, color, background: bg, padding: '2px 8px', borderRadius: 20 }}>
      {categoryLabel(cat)}
    </span>
  );
}

export function RiskBadge({ risk }: { risk: RiskLevel }) {
  return (
    <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', fontWeight: 600, color: riskColor(risk) }}>
      ● {riskLabel(risk)}
    </span>
  );
}
