import { format, formatDistanceToNow, parseISO } from 'date-fns';
import type { ESGCategory, RiskLevel, AuditStatus, InitiativeStatus } from '@/types';

export function formatDate(iso: string): string {
  return format(parseISO(iso), 'MMM d, yyyy');
}

export function formatDateTime(iso: string): string {
  return format(parseISO(iso), 'MMM d, yyyy · h:mm a');
}

export function formatRelative(iso: string): string {
  return formatDistanceToNow(parseISO(iso), { addSuffix: true });
}

export function formatScore(score: number): string {
  return score.toFixed(1);
}

export function formatPercent(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function categoryLabel(cat: ESGCategory): string {
  const map: Record<ESGCategory, string> = {
    environmental: 'Environmental',
    social: 'Social',
    governance: 'Governance',
  };
  return map[cat];
}

export function riskLabel(risk: RiskLevel): string {
  return risk.charAt(0).toUpperCase() + risk.slice(1);
}

export function auditStatusLabel(s: AuditStatus): string {
  const map: Record<AuditStatus, string> = {
    scheduled: 'Scheduled',
    'in-progress': 'In Progress',
    completed: 'Completed',
    flagged: 'Flagged',
  };
  return map[s];
}

export function initiativeStatusLabel(s: InitiativeStatus): string {
  const map: Record<InitiativeStatus, string> = {
    planned: 'Planned',
    active: 'Active',
    'on-hold': 'On Hold',
    completed: 'Completed',
    'at-risk': 'At Risk',
  };
  return map[s];
}

export function scoreToGrade(score: number): string {
  if (score >= 85) return 'A';
  if (score >= 70) return 'B';
  if (score >= 55) return 'C';
  if (score >= 40) return 'D';
  return 'F';
}

export function scoreToColor(score: number): string {
  if (score >= 75) return 'var(--color-emerald)';
  if (score >= 55) return 'var(--color-amber)';
  return 'var(--color-rose)';
}

export function riskColor(risk: RiskLevel): string {
  const map: Record<RiskLevel, string> = {
    low: 'var(--color-emerald)',
    medium: 'var(--color-amber)',
    high: 'var(--color-orange)',
    critical: 'var(--color-rose)',
  };
  return map[risk];
}
