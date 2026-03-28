import type { AppState, Alert } from '@/types';
import { riskColor, riskLabel, formatRelative } from '@/utils/formatters';

interface Props {
  state: AppState;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
}

const TYPE_ICONS: Record<Alert['type'], string> = {
  compliance: '⚖️',
  deadline: '📅',
  risk: '⚠️',
  milestone: '🏁',
  benchmark: '📊',
};

export function AlertsPage({ state, onMarkRead, onMarkAllRead }: Props) {
  const unread = state.alerts.filter((a) => !a.read);
  const read = state.alerts.filter((a) => a.read);

  return (
    <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-header">
        <div>
          <div className="section-title">Alerts & Notifications</div>
          <div className="section-subtitle" style={{ marginTop: 4 }}>
            {unread.length} unread · {state.alerts.length} total
          </div>
        </div>
        {unread.length > 0 && (
          <button className="btn btn-secondary" onClick={onMarkAllRead}>
            Mark all read
          </button>
        )}
      </div>

      {unread.length > 0 && (
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, marginBottom: 12, color: 'var(--text-secondary)' }}>
            UNREAD
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {unread.map((alert) => (
              <AlertCard key={alert.id} alert={alert} onMarkRead={onMarkRead} />
            ))}
          </div>
        </div>
      )}

      {read.length > 0 && (
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, marginBottom: 12, color: 'var(--text-muted)' }}>
            READ
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {read.map((alert) => (
              <AlertCard key={alert.id} alert={alert} onMarkRead={onMarkRead} dimmed />
            ))}
          </div>
        </div>
      )}

      {state.alerts.length === 0 && (
        <div className="card empty-state">
          <div style={{ fontSize: 32 }}>◎</div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16 }}>All clear</div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>No alerts to display</div>
        </div>
      )}
    </div>
  );
}

function AlertCard({ alert, onMarkRead, dimmed }: { alert: Alert; onMarkRead: (id: string) => void; dimmed?: boolean }) {
  return (
    <div
      style={{
        padding: '14px 16px',
        background: dimmed ? 'var(--bg-surface)' : 'var(--bg-elevated)',
        border: `1px solid ${dimmed ? 'var(--border)' : 'var(--border-strong)'}`,
        borderRadius: 'var(--radius-md)',
        borderLeft: `3px solid ${riskColor(alert.severity)}`,
        opacity: dimmed ? 0.6 : 1,
        display: 'flex',
        gap: 14,
        alignItems: 'flex-start',
        transition: 'opacity 0.15s',
      }}
    >
      <div style={{ fontSize: 20, flexShrink: 0, marginTop: 2 }}>{TYPE_ICONS[alert.type]}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 4 }}>
          <div style={{ fontWeight: 600, fontSize: 13 }}>{alert.title}</div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}>
            <span style={{ fontSize: 10, color: riskColor(alert.severity), fontFamily: 'var(--font-mono)', fontWeight: 600, textTransform: 'uppercase' }}>{riskLabel(alert.severity)}</span>
            <span style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{formatRelative(alert.createdAt)}</span>
          </div>
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: alert.read ? 0 : 10 }}>{alert.description}</div>
        {!alert.read && (
          <button
            className="btn btn-ghost"
            style={{ fontSize: 11, padding: '3px 8px' }}
            onClick={() => onMarkRead(alert.id)}
          >
            Mark as read
          </button>
        )}
      </div>
    </div>
  );
}
