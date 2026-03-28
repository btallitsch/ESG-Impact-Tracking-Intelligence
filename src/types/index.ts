// ─── Core Domain Types ───────────────────────────────────────────────────────

export type ESGCategory = 'environmental' | 'social' | 'governance';

export type AuditStatus = 'scheduled' | 'in-progress' | 'completed' | 'flagged';

export type InitiativeStatus = 'planned' | 'active' | 'on-hold' | 'completed' | 'at-risk';

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export type ReportFramework = 'CSRD' | 'GRI' | 'TCFD' | 'SASB' | 'CDP';

export type IndustryType =
  | 'manufacturing'
  | 'retail'
  | 'financial-services'
  | 'technology'
  | 'healthcare'
  | 'non-profit'
  | 'real-estate'
  | 'energy'
  | 'other';

// ─── Audit ────────────────────────────────────────────────────────────────────

export interface AuditEvidence {
  id: string;
  name: string;
  type: 'document' | 'image' | 'link' | 'note';
  url?: string;
  note?: string;
  uploadedAt: string;
}

export interface Audit {
  id: string;
  title: string;
  category: ESGCategory;
  status: AuditStatus;
  site: string;
  auditor: string;
  scheduledDate: string;
  completedDate?: string;
  score?: number; // 0–100
  findings: string;
  recommendations: string;
  evidence: AuditEvidence[];
  riskLevel: RiskLevel;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

// ─── Initiative ───────────────────────────────────────────────────────────────

export interface Milestone {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
  completedDate?: string;
}

export interface Initiative {
  id: string;
  title: string;
  description: string;
  category: ESGCategory;
  status: InitiativeStatus;
  owner: string;
  startDate: string;
  targetDate: string;
  progress: number; // 0–100
  budget?: number;
  budgetSpent?: number;
  kpis: KPI[];
  milestones: Milestone[];
  linkedAuditIds: string[];
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface KPI {
  id: string;
  name: string;
  unit: string;
  baseline: number;
  target: number;
  current: number;
  trend: 'up' | 'down' | 'flat';
}

// ─── Metrics & Scoring ────────────────────────────────────────────────────────

export interface ESGScore {
  overall: number;
  environmental: number;
  social: number;
  governance: number;
  trend: number; // delta from last period
  lastUpdated: string;
}

export interface MetricSnapshot {
  date: string;
  environmental: number;
  social: number;
  governance: number;
  overall: number;
}

export interface ComplianceRisk {
  id: string;
  category: ESGCategory;
  description: string;
  riskLevel: RiskLevel;
  likelihood: number; // 0–1
  impact: number; // 0–1
  mitigationActions: string[];
  dueDate?: string;
}

// ─── AI / Intelligence Layer ──────────────────────────────────────────────────

export interface AIInsight {
  id: string;
  type: 'benchmark' | 'risk' | 'action' | 'prediction';
  category: ESGCategory | 'cross-cutting';
  title: string;
  body: string;
  priority: 'low' | 'medium' | 'high';
  generatedAt: string;
}

export interface AIReport {
  id: string;
  framework: ReportFramework;
  title: string;
  generatedAt: string;
  content: string;
  sections: ReportSection[];
}

export interface ReportSection {
  id: string;
  title: string;
  content: string;
  dataPoints?: string[];
}

// ─── Alert ────────────────────────────────────────────────────────────────────

export interface Alert {
  id: string;
  type: 'compliance' | 'deadline' | 'risk' | 'milestone' | 'benchmark';
  severity: RiskLevel;
  title: string;
  description: string;
  linkedEntityId?: string;
  linkedEntityType?: 'audit' | 'initiative';
  read: boolean;
  createdAt: string;
}

// ─── Organization Config ──────────────────────────────────────────────────────

export interface Organization {
  id: string;
  name: string;
  industry: IndustryType;
  size: 'small' | 'medium' | 'large' | 'enterprise';
  reportingFrameworks: ReportFramework[];
  fiscalYearStart: string; // MM-DD
  createdAt: string;
}

// ─── App State ────────────────────────────────────────────────────────────────

export interface AppState {
  organization: Organization;
  audits: Audit[];
  initiatives: Initiative[];
  alerts: Alert[];
  aiInsights: AIInsight[];
  aiReports: AIReport[];
  metricHistory: MetricSnapshot[];
}

// ─── UI Types ─────────────────────────────────────────────────────────────────

export type NavSection =
  | 'dashboard'
  | 'audits'
  | 'initiatives'
  | 'intelligence'
  | 'reports'
  | 'alerts'
  | 'settings';

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
}
