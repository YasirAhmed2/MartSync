import { Activity, Database, Layers, RefreshCw, ShieldCheck } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { useHealthCheck } from '../../hooks/useHealthCheck';
import { webEnv } from '../../lib/env';

const PHASE_MODULES = [
  {
    name: 'Auth & Branch RBAC',
    detail: 'Argon2id + JWT + branch-scoped middleware',
    phase: 'Phase 2',
  },
  {
    name: 'Catalogue & GRN',
    detail: 'Central SKUs, suppliers, batch & expiry intake',
    phase: 'Phase 4',
  },
  {
    name: 'POS & Sales Import',
    detail: 'Atomic FEFO checkout, Raast/card/cash, CSV/Excel',
    phase: 'Phase 5',
  },
  {
    name: 'Inter-Branch Transfers',
    detail: 'Request, dispatch in-transit, partial receipt',
    phase: 'Phase 7',
  },
];

export function FoundationOverview() {
  const { state, health, errorMessage, retry } = useHealthCheck();

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Workspace &amp; API Connectivity
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Frontend configured against{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-800">
                {webEnv.apiBaseUrl}
              </code>
            </p>
          </div>

          <div className="flex items-center gap-3">
            {state === 'loading' && <StatusBadge tone="amber" label="Checking API..." />}
            {state === 'connected' && <StatusBadge tone="emerald" label="API Connected" />}
            {state === 'error' && <StatusBadge tone="rose" label="API Offline" />}
            <button
              type="button"
              onClick={retry}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-2 focus:outline-offset-2 focus:outline-indigo-600"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Retry
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
              <Activity className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              Backend Service
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-900">
              {health
                ? `${health.service} (${health.environment})`
                : state === 'error'
                  ? 'Unreachable'
                  : 'Checking...'}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
              <Database className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              PostgreSQL Status
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-900">
              {health ? health.database.replaceAll('_', ' ') : 'Pending API response'}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
              <ShieldCheck className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              Last Health Timestamp
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-900">
              {health ? new Date(health.timestamp).toLocaleString() : '—'}
            </p>
          </div>
        </div>

        {state === 'error' && errorMessage && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            Could not reach <code className="font-mono text-xs">{webEnv.apiBaseUrl}/health</code>:{' '}
            {errorMessage}. Start the API workspace with{' '}
            <code className="font-mono text-xs">npm run dev</code>.
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-indigo-600" aria-hidden="true" />
          <h3 className="text-base font-semibold text-slate-900">Planned Implementation Roadmap</h3>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {PHASE_MODULES.map((item) => (
            <div
              key={item.name}
              className="flex items-start justify-between rounded-lg border border-slate-200 p-4"
            >
              <div>
                <h4 className="text-sm font-semibold text-slate-900">{item.name}</h4>
                <p className="mt-1 text-xs text-slate-600">{item.detail}</p>
              </div>
              <StatusBadge tone="slate" label={item.phase} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
