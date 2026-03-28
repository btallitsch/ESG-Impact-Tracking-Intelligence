import { useState } from 'react';
import type { NavSection } from '@/types';
import { useAppState } from '@/hooks/useAppState';
import { Sidebar } from '@/components/layout/Sidebar';
import { DashboardPage } from '@/components/dashboard/DashboardPage';
import { AuditsPage } from '@/components/audits/AuditsPage';
import { InitiativesPage } from '@/components/initiatives/InitiativesPage';
import { IntelligencePage } from '@/components/ai/IntelligencePage';
import { ReportsPage } from '@/components/reports/ReportsPage';
import { AlertsPage } from '@/components/alerts/AlertsPage';
import { SettingsPage } from '@/components/shared/SettingsPage';
import { generateSeedData } from '@/utils/seedData';
import { clearState } from '@/utils/storage';

export function App() {
  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const {
    state,
    addAudit, replaceAudit, deleteAudit,
    addInitiative, replaceInitiative, deleteInitiative,
    markAlertRead, markAllAlertsRead,
    setInsights, addReport,
  } = useAppState();

  const unreadAlerts = state.alerts.filter((a) => !a.read).length;

  function handleReset() {
    clearState();
    window.location.reload();
  }

  function handleSaveOrg(org: typeof state.organization) {
    // Quick patch via replaceInitiative pattern — store org in state directly
    // We'll use a simple reload after patching localStorage
    const current = JSON.parse(localStorage.getItem('esg_tracker_v1') ?? '{}');
    current.organization = org;
    localStorage.setItem('esg_tracker_v1', JSON.stringify(current));
    window.location.reload();
  }

  return (
    <div className="app-layout">
      <Sidebar
        active={activeNav}
        onNav={setActiveNav}
        unreadAlerts={unreadAlerts}
      />
      <main className="main-content">
        {activeNav === 'dashboard' && (
          <DashboardPage state={state} onNav={(s) => setActiveNav(s as NavSection)} />
        )}
        {activeNav === 'audits' && (
          <AuditsPage
            state={state}
            onAddAudit={addAudit}
            onUpdateAudit={replaceAudit}
            onDeleteAudit={deleteAudit}
          />
        )}
        {activeNav === 'initiatives' && (
          <InitiativesPage
            state={state}
            onAdd={addInitiative}
            onUpdate={replaceInitiative}
            onDelete={deleteInitiative}
          />
        )}
        {activeNav === 'intelligence' && (
          <IntelligencePage
            state={state}
            onSetInsights={setInsights}
          />
        )}
        {activeNav === 'reports' && (
          <ReportsPage
            state={state}
            onAddReport={addReport}
          />
        )}
        {activeNav === 'alerts' && (
          <AlertsPage
            state={state}
            onMarkRead={markAlertRead}
            onMarkAllRead={markAllAlertsRead}
          />
        )}
        {activeNav === 'settings' && (
          <SettingsPage
            state={state}
            onSave={handleSaveOrg}
            onReset={handleReset}
          />
        )}
      </main>
    </div>
  );
}
