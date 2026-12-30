import React from 'react'

export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" />
      <p className="text-sm font-medium text-slate-500">{label}</p>
    </div>
  )
}

export function StatusBadge({ status }) {
  const s = String(status || '').toUpperCase()
  const styles = {
    AVAILABLE: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    CONFIRMED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    PAID: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    ACTIVE: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    BOOKED: 'bg-amber-50 text-amber-700 ring-amber-200',
    PENDING: 'bg-amber-50 text-amber-700 ring-amber-200',
    COMPLETED: 'bg-brand-50 text-brand-700 ring-brand-200',
    MAINTENANCE: 'bg-rose-50 text-rose-700 ring-rose-200',
    CANCELLED: 'bg-rose-50 text-rose-700 ring-rose-200',
    FAILED: 'bg-rose-50 text-rose-700 ring-rose-200',
    INACTIVE: 'bg-slate-100 text-slate-600 ring-slate-200',
    REFUNDED: 'bg-purple-50 text-purple-700 ring-purple-200',
    ADMIN: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
    CUSTOMER: 'bg-sky-50 text-sky-700 ring-sky-200',
  }[s] || 'bg-slate-100 text-slate-700 ring-slate-200'

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${styles}`}>
      {s || 'UNKNOWN'}
    </span>
  )
}
