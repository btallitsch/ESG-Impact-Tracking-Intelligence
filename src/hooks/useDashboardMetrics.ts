import { useMemo } from 'react';
import type { AppState } from '@/types';
import {
  computeESGScore,
  detectComplianceRisks,
  buildMetricHistory,
  computeAuditCompletionRate,
  computeInitiativeHealthScore,
} from '@/utils/esgCalculators';

export function useDashboardMetrics(state: AppState) {
  const esgScore = useMemo(
    () => computeESGScore(state.audits, state.initiatives),
    [state.audits, state.initiatives]
  );

  const complianceRisks = useMemo(
    () => detectComplianceRisks(state.audits, state.initiatives),
    [state.audits, state.initiatives]
  );

  const metricHistory = useMemo(
    () => buildMetricHistory(state.metricHistory),
    [state.metricHistory]
  );

  const auditCompletionRate = useMemo(
    () => computeAuditCompletionRate(state.audits),
    [state.audits]
  );

  const initiativeHealth = useMemo(
    () => computeInitiativeHealthScore(state.initiatives),
    [state.initiatives]
  );

  const unreadAlerts = useMemo(
    () => state.alerts.filter((a) => !a.read).length,
    [state.alerts]
  );

  const criticalRisks = useMemo(
    () => complianceRisks.filter((r) => r.riskLevel === 'critical' || r.riskLevel === 'high').length,
    [complianceRisks]
  );

  return {
    esgScore,
    complianceRisks,
    metricHistory,
    auditCompletionRate,
    initiativeHealth,
    unreadAlerts,
    criticalRisks,
  };
}
