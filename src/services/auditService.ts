import { v4 as uuid } from 'uuid';
import type { Audit, AuditEvidence } from '@/types';

export function createAudit(partial: Omit<Audit, 'id' | 'evidence' | 'createdAt' | 'updatedAt'>): Audit {
  const now = new Date().toISOString();
  return {
    ...partial,
    id: uuid(),
    evidence: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function updateAudit(existing: Audit, changes: Partial<Audit>): Audit {
  return { ...existing, ...changes, updatedAt: new Date().toISOString() };
}

export function addEvidence(audit: Audit, evidence: Omit<AuditEvidence, 'id' | 'uploadedAt'>): Audit {
  const newEvidence: AuditEvidence = {
    ...evidence,
    id: uuid(),
    uploadedAt: new Date().toISOString(),
  };
  return {
    ...audit,
    evidence: [...audit.evidence, newEvidence],
    updatedAt: new Date().toISOString(),
  };
}

export function removeEvidence(audit: Audit, evidenceId: string): Audit {
  return {
    ...audit,
    evidence: audit.evidence.filter((e) => e.id !== evidenceId),
    updatedAt: new Date().toISOString(),
  };
}

export function filterAudits(
  audits: Audit[],
  filters: {
    category?: string;
    status?: string;
    riskLevel?: string;
    search?: string;
  }
): Audit[] {
  return audits.filter((a) => {
    if (filters.category && a.category !== filters.category) return false;
    if (filters.status && a.status !== filters.status) return false;
    if (filters.riskLevel && a.riskLevel !== filters.riskLevel) return false;
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (
        !a.title.toLowerCase().includes(q) &&
        !a.site.toLowerCase().includes(q) &&
        !a.auditor.toLowerCase().includes(q)
      )
        return false;
    }
    return true;
  });
}
