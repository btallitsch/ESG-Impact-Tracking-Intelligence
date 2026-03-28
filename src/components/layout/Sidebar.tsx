import type { NavSection } from '@/types';

interface NavItem {
  id: NavSection;
  label: string;
  icon: string;
  badge?: number;
}

interface SidebarProps {
  active: NavSection;
  onNav: (section: NavSection) => void;
  unreadAlerts: number;
}

export function Sidebar({ active, onNav, unreadAlerts }: SidebarProps) {
  const items: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: '▦' },
    { id: 'audits', label: 'Audits', icon: '⊙' },
    { id: 'initiatives', label: 'Initiatives', icon: '◈' },
    { id: 'intelligence', label: 'Intelligence', icon: '◬' },
    { id: 'reports', label: 'Reports', icon: '⊞' },
    { id: 'alerts', label: 'Alerts', icon: '◎', badge: unreadAlerts },
    { id: 'settings', label: 'Settings', icon: '⊗' },
  ];

  return (
    <aside style={styles.sidebar}>
      {/* Logo */}
      <div style={styles.logo}>
        <div style={styles.logoIcon}>
          <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--accent)', fontFamily: 'var(--font-display)' }}>ESG</span>
        </div>
        <div style={styles.logoText}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, letterSpacing: '-0.01em' }}>Impact</div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.05em' }}>TRACKER</div>
        </div>
      </div>

      <div style={styles.divider} />

      <nav style={styles.nav}>
        {items.map((item) => {
          const isActive = item.id === active;
          return (
            <button
              key={item.id}
              onClick={() => onNav(item.id)}
              style={{
                ...styles.navItem,
                ...(isActive ? styles.navItemActive : {}),
              }}
            >
              <span style={{ ...styles.navIcon, ...(isActive ? { color: 'var(--accent)' } : {}) }}>
                {item.icon}
              </span>
              <span style={styles.navLabel}>{item.label}</span>
              {item.badge != null && item.badge > 0 && (
                <span style={styles.badge}>{item.badge}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div style={{ flex: 1 }} />

      {/* Bottom org info */}
      <div style={styles.orgInfo}>
        <div style={{ width: 28, height: 28, borderRadius: 6, background: 'var(--accent-dim)', border: '1px solid var(--accent-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontSize: 10, color: 'var(--accent)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>MIG</span>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 11, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Meridian Industrial</div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>CSRD · GRI · TCFD</div>
        </div>
      </div>
    </aside>
  );
}

const styles: Record<string, React.CSSProperties> = {
  sidebar: {
    width: 'var(--sidebar-w)',
    minWidth: 'var(--sidebar-w)',
    background: 'var(--bg-surface)',
    borderRight: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    padding: '16px 10px',
    gap: 4,
    overflowY: 'auto',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '4px 6px 12px',
  },
  logoIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    background: 'var(--accent-dim)',
    border: '1px solid var(--accent-glow)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    display: 'flex',
    flexDirection: 'column',
    lineHeight: 1.2,
  },
  divider: {
    height: 1,
    background: 'var(--border)',
    margin: '0 6px 12px',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '8px 10px',
    borderRadius: 'var(--radius-md)',
    border: 'none',
    background: 'transparent',
    color: 'var(--text-secondary)',
    fontSize: 13,
    fontFamily: 'var(--font-body)',
    cursor: 'pointer',
    width: '100%',
    textAlign: 'left',
    transition: 'all 0.15s ease',
  },
  navItemActive: {
    background: 'var(--accent-dim)',
    color: 'var(--text-primary)',
    borderLeft: '2px solid var(--accent)',
  },
  navIcon: {
    fontSize: 15,
    width: 18,
    flexShrink: 0,
  },
  navLabel: {
    flex: 1,
    fontWeight: 500,
  },
  badge: {
    background: 'var(--color-rose)',
    color: '#fff',
    fontSize: 10,
    fontWeight: 700,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'var(--font-mono)',
  },
  orgInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '10px 6px',
    borderTop: '1px solid var(--border)',
    marginTop: 8,
  },
};
