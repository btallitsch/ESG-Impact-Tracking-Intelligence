import { v4 as uuid } from 'uuid';
import type { Initiative, Milestone, KPI } from '@/types';

export function createInitiative(
  partial: Omit<Initiative, 'id' | 'milestones' | 'kpis' | 'createdAt' | 'updatedAt'>
): Initiative {
  const now = new Date().toISOString();
  return {
    ...partial,
    id: uuid(),
    milestones: [],
    kpis: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function updateInitiative(existing: Initiative, changes: Partial<Initiative>): Initiative {
  return { ...existing, ...changes, updatedAt: new Date().toISOString() };
}

export function addMilestone(
  initiative: Initiative,
  milestone: Omit<Milestone, 'id'>
): Initiative {
  const newMilestone: Milestone = { ...milestone, id: uuid() };
  return {
    ...initiative,
    milestones: [...initiative.milestones, newMilestone],
    updatedAt: new Date().toISOString(),
  };
}

export function toggleMilestone(initiative: Initiative, milestoneId: string): Initiative {
  return {
    ...initiative,
    milestones: initiative.milestones.map((m) =>
      m.id === milestoneId
        ? { ...m, completed: !m.completed, completedDate: !m.completed ? new Date().toISOString() : undefined }
        : m
    ),
    updatedAt: new Date().toISOString(),
  };
}

export function addKPI(initiative: Initiative, kpi: Omit<KPI, 'id'>): Initiative {
  const newKPI: KPI = { ...kpi, id: uuid() };
  return {
    ...initiative,
    kpis: [...initiative.kpis, newKPI],
    updatedAt: new Date().toISOString(),
  };
}

export function updateKPIValue(initiative: Initiative, kpiId: string, current: number): Initiative {
  return {
    ...initiative,
    kpis: initiative.kpis.map((k) =>
      k.id === kpiId
        ? {
            ...k,
            current,
            trend: current > k.current ? 'up' : current < k.current ? 'down' : 'flat',
          }
        : k
    ),
    updatedAt: new Date().toISOString(),
  };
}

export function computeAutoProgress(initiative: Initiative): number {
  if (initiative.milestones.length === 0) return initiative.progress;
  const done = initiative.milestones.filter((m) => m.completed).length;
  return Math.round((done / initiative.milestones.length) * 100);
}
