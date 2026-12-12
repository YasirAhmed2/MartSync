import type { ReactNode } from 'react';
import { Store } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';

interface StarterLayoutProps {
  children: ReactNode;
}

export function StarterLayout({ children }: StarterLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
              <Store className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-slate-900">MartSync</h1>
              <p className="text-xs text-slate-500">
                Multi-Branch Inventory, Sales &amp; Stock-Transfer Platform
              </p>
            </div>
          </div>
          <StatusBadge tone="slate" label="Phase 1 Foundation" />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
