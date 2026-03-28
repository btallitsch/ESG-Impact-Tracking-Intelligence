# ESG Impact Tracker

A full-featured ESG (Environmental, Social, Governance) tracking and intelligence platform built with React + TypeScript.

## Features

- **Dashboard** — Executive ESG score overview, trend charts, compliance risk summary, unread alerts
- **Audits** — Log site visits, sustainability audits, evidence uploads; full CRUD with filtering
- **Initiatives** — Track ESG programs with milestones, KPIs, budget, and progress
- **Intelligence** — AI-powered insights (benchmarks, risk predictions, action recommendations) via Claude API
- **Reports** — Auto-generate CSRD / GRI / TCFD / SASB / CDP reports via AI; downloadable
- **Alerts** — Real-time compliance, deadline, milestone, and benchmark alerts
- **Settings** — Organization profile, active reporting frameworks, data reset

## Architecture

```
src/
├── types/          # All TypeScript interfaces & enums
├── utils/          # Pure functions (storage, formatters, ESG calculators, seed data)
├── services/       # Business logic (auditService, initiativeService, aiService)
├── hooks/          # React hooks (useAppState, useDashboardMetrics)
└── components/
    ├── layout/     # Sidebar
    ├── dashboard/  # DashboardPage
    ├── audits/     # AuditsPage, AuditDetailModal, AuditFormModal
    ├── initiatives/# InitiativesPage, InitiativeFormModal
    ├── ai/         # IntelligencePage
    ├── reports/    # ReportsPage
    ├── alerts/     # AlertsPage
    └── shared/     # SettingsPage
```

## Getting Started

```bash
npm install
npm run dev
```

## AI Features (Claude API)

The Intelligence and Reports pages call the Anthropic Claude API directly from the browser. This works out of the box on **claude.ai artifacts** (API key is injected automatically).

If running standalone, you need to proxy requests or add your API key server-side — never expose API keys in client code in production.

## Data Persistence

All data is stored in `localStorage` under the key `esg_tracker_v1`. The app ships with a realistic seed dataset (Meridian Industrial Group).

## Tech Stack

- React 18 + TypeScript
- Vite
- Recharts (charts)
- Lucide React (icons)
- date-fns (date formatting)
- uuid (ID generation)
- Anthropic Claude API (AI intelligence layer)
