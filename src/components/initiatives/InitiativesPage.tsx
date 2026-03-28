import { useState } from 'react';
import type { Initiative, AppState } from '@/types';
import { createInitiative, updateInitiative, toggleMilestone } from '@/services/initiativeService';
import {
  formatDate, initiativeStatusLabel, categoryLabel, formatPercent, formatCurrency
} from '@/utils/formatters';
import { CategoryBadge } from '@/components/audits/AuditsPage';
import { InitiativeFormModal } from './InitiativeFormModal';

interface Props {
  state: AppState;
  onAdd: (i: Initiative) => void;
  onUpdate: (i: Initiative) => void;
  onDelete: (id: string) => void;
}

const STATUS_COLORS: Record<string, string> = {
  planned: 'var(--color-sky)',
  active: 'var(--color-emerald)',
  'on-hold': 'var(--color-amber)',
  completed: 'var(--text-muted)',
  'at-risk': 'var(--color-rose)',
};

export function InitiativesPage({ state, onAdd, onUpdate, onDelete }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<Initiative | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCat, setFilterCat] = useState('');

  const filtered = state.initiatives.filter((i) => {
    if (filterStatus && i.status !== filterStatus) return false;
    if (filterCat && i.category !== filterCat) return false;
    return true;
  });

  function handleSave(data: Omit<Initiative, 'id' | 'milestones' | 'kpis' | 'createdAt' | 'updatedAt'>) {
    if (editTarget) {
      onUpdate(updateInitiative(editTarget, data));
    } else {
      onAdd(createInitiative(data));
    }
    setShowForm(false);
    setEditTarget(null);
  }

  function handleToggleMilestone(initiative: Initiative, milestoneId: string) {
    onUpdate(toggleMilestone(initiative, milestoneId));
  }

  return (
    <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-header">
        <div>
          <div className="section-title">ESG Initiatives</div>
          <div className="section-subtitle" style={{ marginTop: 4 }}>{filtered.length} of {state.initiatives.length} programmes</div>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditTarget(null); setShowForm(true); }}>
          + New Initiative
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <select className="select" style={{ maxWidth: 180 }} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="planned">Planned</option>
          <option value="active">Active</option>
          <option value="on-hold">On Hold</option>
          <option value="at-risk">At Risk</option>
          <option value="completed">Completed</option>
        </select>
        <select className="select" style={{ maxWidth: 180 }} value={filterCat} onChange={(e) => setFilterCat(e.target.value)}>
          <option value="">All Categories</option>
          <option value="environmental">Environmental</option>
          <option value="social">Social</option>
          <option value="governance">Governance</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="card empty-state">No initiatives match your filters</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map((init) => {
            const isExpanded = expandedId === init.id;
            const completedMilestones = init.milestones.filter((m) => m.completed).length;
            return (
              <div key={init.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                {/* Header row */}
                <div
                  style={{ padding: '16px 20px', cursor: 'pointer', display: 'flex', gap: 16, alignItems: 'flex-start' }}
                  onClick={() => setExpandedId(isExpanded ? null : init.id)}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 6, flexWrap: 'wrap' }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15 }}>{init.title}</div>
                      <CategoryBadge cat={init.category} />
                      <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', fontWeight: 500, color: STATUS_COLORS[init.status] ?? 'var(--text-muted)' }}>
                        ● {initiativeStatusLabel(init.status)}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 12, maxWidth: 600 }}>{init.description}</div>
                    {/* Progress */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ flex: 1, maxWidth: 280 }}>
                        <div className="progress-bar" style={{ height: 6 }}>
                          <div className="progress-fill" style={{
                            width: `${init.progress}%`,
                            background: init.status === 'at-risk' ? 'var(--color-rose)' : init.status === 'completed' ? 'var(--color-emerald)' : 'var(--accent)',
                          }} />
                        </div>
                      </div>
                      <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-secondary)' }}>
                        {formatPercent(init.progress)}
                      </span>
                      {init.milestones.length > 0 && (
                        <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                          {completedMilestones}/{init.milestones.length} milestones
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', flexShrink: 0 }}>
                    {init.budget && (
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: 2 }}>BUDGET</div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{formatCurrency(init.budget)}</div>
                        {init.budgetSpent != null && (
                          <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{formatCurrency(init.budgetSpent)} spent</div>
                        )}
                      </div>
                    )}
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: 2 }}>TARGET</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{formatDate(init.targetDate)}</div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Owner: {init.owner}</div>
                    </div>
                    <div style={{ fontSize: 18, color: 'var(--text-muted)', marginTop: 4 }}>{isExpanded ? '▲' : '▼'}</div>
                  </div>
                </div>

                {/* Expanded detail */}
                {isExpanded && (
                  <div style={{ borderTop: '1px solid var(--border)', padding: '16px 20px', background: 'var(--bg-elevated)' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                      {/* Milestones */}
                      <div>
                        <div className="label" style={{ marginBottom: 10 }}>Milestones</div>
                        {init.milestones.length === 0 ? (
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>No milestones defined</div>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {init.milestones.map((m) => (
                              <div
                                key={m.id}
                                onClick={() => handleToggleMilestone(init, m.id)}
                                style={{ display: 'flex', gap: 10, alignItems: 'flex-start', cursor: 'pointer', padding: '6px 8px', borderRadius: 6, transition: 'background 0.12s' }}
                                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-overlay)')}
                                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                              >
                                <div style={{
                                  width: 16, height: 16, borderRadius: 4, border: `2px solid ${m.completed ? 'var(--color-emerald)' : 'var(--border-strong)'}`,
                                  background: m.completed ? 'var(--color-emerald)' : 'transparent',
                                  flexShrink: 0, marginTop: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}>
                                  {m.completed && <span style={{ fontSize: 9, color: '#0a0f0d', fontWeight: 800 }}>✓</span>}
                                </div>
                                <div style={{ flex: 1 }}>
                                  <div style={{ fontSize: 12, fontWeight: 500, textDecoration: m.completed ? 'line-through' : 'none', color: m.completed ? 'var(--text-muted)' : 'var(--text-primary)' }}>{m.title}</div>
                                  <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>Due {formatDate(m.dueDate)}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* KPIs */}
                      <div>
                        <div className="label" style={{ marginBottom: 10 }}>Key Performance Indicators</div>
                        {init.kpis.length === 0 ? (
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>No KPIs defined</div>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {init.kpis.map((kpi) => {
                              const pct = kpi.target === kpi.baseline ? 100 : Math.abs((kpi.current - kpi.baseline) / (kpi.target - kpi.baseline)) * 100;
                              const capped = Math.min(100, pct);
                              return (
                                <div key={kpi.id}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                    <span style={{ fontSize: 12, fontWeight: 500 }}>{kpi.name}</span>
                                    <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: kpi.trend === 'up' ? 'var(--color-emerald)' : kpi.trend === 'down' ? 'var(--color-rose)' : 'var(--text-muted)' }}>
                                      {kpi.trend === 'up' ? '↑' : kpi.trend === 'down' ? '↓' : '→'} {kpi.current} {kpi.unit}
                                    </span>
                                  </div>
                                  <div className="progress-bar">
                                    <div className="progress-fill" style={{ width: `${capped}%` }} />
                                  </div>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 3 }}>
                                    <span style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>Baseline: {kpi.baseline}</span>
                                    <span style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>Target: {kpi.target}</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Tags + Actions */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {init.tags.map((t) => <span key={t} className="tag">{t}</span>)}
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-danger" style={{ fontSize: 11, padding: '4px 10px' }} onClick={() => { if (confirm('Delete this initiative?')) onDelete(init.id); }}>Delete</button>
                        <button className="btn btn-secondary" style={{ fontSize: 11, padding: '4px 10px' }} onClick={() => { setEditTarget(init); setShowForm(true); }}>Edit</button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <InitiativeFormModal
          initial={editTarget}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditTarget(null); }}
        />
      )}
    </div>
  );
}
