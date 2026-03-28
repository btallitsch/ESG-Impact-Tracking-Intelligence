import { useState, useCallback, useEffect } from 'react';
import type { AppState, Audit, Initiative, Alert, AIInsight, AIReport } from '@/types';
import { loadState, saveState } from '@/utils/storage';

export function useAppState() {
  const [state, setState] = useState<AppState>(loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const updateState = useCallback((updater: (prev: AppState) => AppState) => {
    setState(updater);
  }, []);

  // ── Audits ──────────────────────────────────────────────────────────────────
  const addAudit = useCallback((audit: Audit) => {
    updateState((s) => ({ ...s, audits: [audit, ...s.audits] }));
  }, [updateState]);

  const replaceAudit = useCallback((updated: Audit) => {
    updateState((s) => ({
      ...s,
      audits: s.audits.map((a) => (a.id === updated.id ? updated : a)),
    }));
  }, [updateState]);

  const deleteAudit = useCallback((id: string) => {
    updateState((s) => ({ ...s, audits: s.audits.filter((a) => a.id !== id) }));
  }, [updateState]);

  // ── Initiatives ─────────────────────────────────────────────────────────────
  const addInitiative = useCallback((initiative: Initiative) => {
    updateState((s) => ({ ...s, initiatives: [initiative, ...s.initiatives] }));
  }, [updateState]);

  const replaceInitiative = useCallback((updated: Initiative) => {
    updateState((s) => ({
      ...s,
      initiatives: s.initiatives.map((i) => (i.id === updated.id ? updated : i)),
    }));
  }, [updateState]);

  const deleteInitiative = useCallback((id: string) => {
    updateState((s) => ({ ...s, initiatives: s.initiatives.filter((i) => i.id !== id) }));
  }, [updateState]);

  // ── Alerts ──────────────────────────────────────────────────────────────────
  const markAlertRead = useCallback((id: string) => {
    updateState((s) => ({
      ...s,
      alerts: s.alerts.map((a) => (a.id === id ? { ...a, read: true } : a)),
    }));
  }, [updateState]);

  const markAllAlertsRead = useCallback(() => {
    updateState((s) => ({ ...s, alerts: s.alerts.map((a) => ({ ...a, read: true })) }));
  }, [updateState]);

  const addAlert = useCallback((alert: Alert) => {
    updateState((s) => ({ ...s, alerts: [alert, ...s.alerts] }));
  }, [updateState]);

  // ── AI ───────────────────────────────────────────────────────────────────────
  const setInsights = useCallback((insights: AIInsight[]) => {
    updateState((s) => ({ ...s, aiInsights: insights }));
  }, [updateState]);

  const addReport = useCallback((report: AIReport) => {
    updateState((s) => ({ ...s, aiReports: [report, ...s.aiReports] }));
  }, [updateState]);

  return {
    state,
    addAudit,
    replaceAudit,
    deleteAudit,
    addInitiative,
    replaceInitiative,
    deleteInitiative,
    markAlertRead,
    markAllAlertsRead,
    addAlert,
    setInsights,
    addReport,
  };
}
