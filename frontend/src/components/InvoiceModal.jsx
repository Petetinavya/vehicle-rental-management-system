import React from 'react'
import { Car, Printer, X, ShieldAlert } from 'lucide-react'
import { formatCurrency } from '../api/client'
import { StatusBadge } from './Common'

export default function InvoiceModal({ invoice, onClose }) {
  if (!invoice) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="card relative w-full max-w-2xl overflow-hidden bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 bg-ink-900 px-6 py-4 text-white no-print">
          <div className="flex items-center gap-2.5">
            <Car className="h-5 w-5 text-brand-500" />
            <h3 className="font-display text-lg font-bold">Rental Invoice</h3>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20 transition">
              <Printer className="h-3.5 w-3.5" /> Print / PDF
            </button>
            <button onClick={onClose} className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-slate-900">Drive<span className="text-brand-600">Ease</span></h2>
              <p className="text-xs text-slate-500 mt-1">{invoice.issuedBy || 'DriveEase Vehicle Rental Management System'}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Invoice Number</p>
              <p className="font-mono text-sm font-bold text-slate-900">{invoice.invoiceNumber}</p>
              <div className="mt-1"><StatusBadge status={invoice.paymentStatus} /></div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-xs text-slate-500">Booking ID</p>
              <p className="font-semibold text-slate-900">#{invoice.bookingId}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Payment Method</p>
              <p className="font-semibold text-slate-900">{invoice.paymentMethod}{invoice.cardLast4 ? ` (•••• ${invoice.cardLast4})` : ''}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Transaction Ref</p>
              <p className="font-mono text-xs font-semibold text-slate-900 break-all">{invoice.transactionRef}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Paid Date</p>
              <p className="font-semibold text-slate-900">
                {invoice.paidAt ? new Date(invoice.paidAt).toLocaleDateString('en-IN') : 'N/A'}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Base Rental Subtotal</span>
              <span className="font-medium text-slate-900">{formatCurrency(invoice.subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>GST (18% included)</span>
              <span className="font-medium text-slate-900">{formatCurrency(invoice.gstTax18Percent)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-bold text-slate-900">
              <span>Total Paid</span>
              <span className="text-brand-700">{formatCurrency(invoice.totalAmount)}</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
            <p>{invoice.disclaimer || 'SIMULATED PAYMENT RECEIPT — Academic demonstration only. No real funds were charged.'}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
