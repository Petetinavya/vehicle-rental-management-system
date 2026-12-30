import React, { useEffect, useState, useCallback } from 'react'
import { CheckCircle, CornerDownLeft, XCircle, FileText } from 'lucide-react'
import api, { formatCurrency, getErrorMessage } from '../api/client'
import DashboardLayout from '../components/DashboardLayout'
import InvoiceModal from '../components/InvoiceModal'
import { LoadingSpinner, StatusBadge } from '../components/Common'
import { useToast } from '../context/ToastContext'

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([])
  const [payments, setPayments] = useState({})
  const [vehicles, setVehicles] = useState({})
  const [users, setUsers] = useState({})
  const [filter, setFilter] = useState('ALL')
  const [invoice, setInvoice] = useState(null)
  const [loading, setLoading] = useState(true)
  const { showToast } = useToast()

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [bRes, pRes, vRes, uRes] = await Promise.all([
        api.get('/api/bookings'),
        api.get('/api/payments').catch(() => ({ data: [] })),
        api.get('/api/vehicles').catch(() => ({ data: [] })),
        api.get('/api/users').catch(() => ({ data: [] })),
      ])
      setBookings(Array.isArray(bRes.data) ? bRes.data : [])
      const pMap = {}; (pRes.data || []).forEach((p) => { if (!pMap[p.bookingId]) pMap[p.bookingId] = p }); setPayments(pMap)
      const vMap = {}; (vRes.data || []).forEach((v) => { vMap[v.vehicleId] = v }); setVehicles(vMap)
      const uMap = {}; (uRes.data || []).forEach((u) => { uMap[u.userId] = u }); setUsers(uMap)
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load bookings'), 'error')
    } finally {
      setLoading(false)
    }
  }, [showToast])

  useEffect(() => { loadData() }, [loadData])

  const act = async (url, msg) => {
    try {
      await api.patch(url)
      showToast(msg)
      loadData()
    } catch (err) {
      showToast(getErrorMessage(err, 'Action failed'), 'error')
    }
  }

  const openInvoice = async (payment) => {
    try {
      const { data } = await api.get(`/api/payments/${payment.paymentId}/invoice`)
      setInvoice(data)
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not fetch invoice'), 'error')
    }
  }

  const filtered = filter === 'ALL' ? bookings : bookings.filter((b) => b.bookingStatus === filter)

  return (
    <DashboardLayout title="Booking Management" subtitle="Confirm reservations, mark vehicles returned, cancel bookings, and view invoices">
      <div className="mb-6 flex flex-wrap gap-2">
        {['ALL', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((st) => (
          <button
            key={st}
            onClick={() => setFilter(st)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === st ? 'bg-brand-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading all bookings..." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">ID</th>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Vehicle</th>
                  <th className="px-4 py-3.5">Dates</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((b) => {
                  const pay = payments[b.bookingId]
                  return (
                    <tr key={b.bookingId} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5 font-mono font-bold">#{b.bookingId}</td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-900">{users[b.customerId]?.fullName || `User #${b.customerId}`}</p>
                        <p className="text-xs text-slate-500">{users[b.customerId]?.email}</p>
                      </td>
                      <td className="px-4 py-3.5 font-medium">{vehicles[b.vehicleId]?.vehicleName || `Vehicle #${b.vehicleId}`}</td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">{b.pickupDate} → {b.returnDate} ({b.totalDays}d)</td>
                      <td className="px-4 py-3.5 font-bold">{formatCurrency(b.totalAmount)}</td>
                      <td className="px-4 py-3.5 space-x-1">
                        <StatusBadge status={b.bookingStatus} />
                        {pay && <StatusBadge status={pay.paymentStatus} />}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-1.5">
                        {b.bookingStatus === 'PENDING' && (
                          <button onClick={() => act(`/api/bookings/${b.bookingId}/confirm`, `Booking #${b.bookingId} confirmed`)} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">
                            <CheckCircle className="h-3.5 w-3.5" /> Confirm
                          </button>
                        )}
                        {b.bookingStatus === 'CONFIRMED' && (
                          <button onClick={() => act(`/api/bookings/${b.bookingId}/return`, `Vehicle marked returned for #${b.bookingId}`)} className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-700">
                            <CornerDownLeft className="h-3.5 w-3.5" /> Return
                          </button>
                        )}
                        {(b.bookingStatus === 'PENDING' || b.bookingStatus === 'CONFIRMED') && (
                          <button onClick={() => act(`/api/bookings/${b.bookingId}/cancel`, `Booking #${b.bookingId} cancelled`)} className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700">
                            <XCircle className="h-3.5 w-3.5" /> Cancel
                          </button>
                        )}
                        {pay && (
                          <button onClick={() => openInvoice(pay)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                            <FileText className="h-3.5 w-3.5" /> Invoice
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {filtered.length === 0 && <p className="p-8 text-center text-sm text-slate-500">No bookings match this filter.</p>}
          </div>
        </div>
      )}

      <InvoiceModal invoice={invoice} onClose={() => setInvoice(null)} />
    </DashboardLayout>
  )
}
