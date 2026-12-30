import React, { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { CreditCard, FileText, XCircle, Star, CalendarCheck } from 'lucide-react'
import api, { formatCurrency, getErrorMessage } from '../api/client'
import DashboardLayout from '../components/DashboardLayout'
import InvoiceModal from '../components/InvoiceModal'
import { LoadingSpinner, StatusBadge } from '../components/Common'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'

export default function BookingHistoryPage() {
  const [bookings, setBookings] = useState([])
  const [payments, setPayments] = useState({})
  const [vehicles, setVehicles] = useState({})
  const [filter, setFilter] = useState('ALL')
  const [invoice, setInvoice] = useState(null)
  const [loading, setLoading] = useState(true)
  const { showToast } = useToast()
  const { refreshUnreadCount } = useAuth()

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [bRes, pRes, vRes] = await Promise.all([
        api.get('/api/bookings/my'),
        api.get('/api/payments/my').catch(() => ({ data: [] })),
        api.get('/api/vehicles').catch(() => ({ data: [] })),
      ])
      setBookings(Array.isArray(bRes.data) ? bRes.data : [])
      const pMap = {}
      ;(pRes.data || []).forEach((p) => { if (!pMap[p.bookingId]) pMap[p.bookingId] = p })
      setPayments(pMap)
      const vMap = {}
      ;(vRes.data || []).forEach((v) => { vMap[v.vehicleId] = v })
      setVehicles(vMap)
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load bookings'), 'error')
    } finally {
      setLoading(false)
    }
  }, [showToast])

  useEffect(() => { loadData() }, [loadData])

  const handleCancel = async (id) => {
    if (!window.confirm(`Cancel booking #${id}?`)) return
    try {
      await api.patch(`/api/bookings/${id}/cancel`)
      showToast(`Booking #${id} cancelled.`)
      refreshUnreadCount()
      loadData()
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not cancel booking'), 'error')
    }
  }

  const openInvoice = async (payment) => {
    try {
      const { data } = await api.get(`/api/payments/${payment.paymentId}/invoice`)
      setInvoice(data)
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to generate invoice'), 'error')
    }
  }

  const filtered = filter === 'ALL' ? bookings : bookings.filter((b) => b.bookingStatus === filter)

  return (
    <DashboardLayout title="Booking History" subtitle="Track reservations, simulated payments, invoices, and trip reviews">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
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
        <Link to="/vehicles" className="btn-primary py-2">New Booking</Link>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your bookings..." />
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <CalendarCheck className="mx-auto h-10 w-10 text-slate-300 mb-3" />
          <h3 className="font-display text-lg font-bold text-slate-800">No bookings found</h3>
          <p className="text-sm text-slate-500 mt-1">Browse our fleet to reserve your next vehicle.</p>
          <Link to="/vehicles" className="btn-primary mt-4">Browse Fleet</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((b) => {
            const veh = vehicles[b.vehicleId]
            const pay = payments[b.bookingId]
            return (
              <div key={b.bookingId} className="card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-500">#{b.bookingId}</span>
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {veh ? veh.vehicleName : `Vehicle #${b.vehicleId}`}
                    </h3>
                    <StatusBadge status={b.bookingStatus} />
                    {pay && <StatusBadge status={pay.paymentStatus} />}
                  </div>
                  <p className="text-xs text-slate-500">
                    {b.pickupDate} → {b.returnDate} ({b.totalDays} day{b.totalDays === 1 ? '' : 's'}) • {b.pickupLocation}
                  </p>
                  <p className="text-sm font-extrabold text-brand-700">{formatCurrency(b.totalAmount)}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {b.bookingStatus === 'PENDING' && !pay && (
                    <Link to={`/payment/${b.bookingId}`} className="btn-primary py-2 text-xs">
                      <CreditCard className="h-3.5 w-3.5" /> Pay Now
                    </Link>
                  )}
                  {pay && (
                    <button onClick={() => openInvoice(pay)} className="btn-secondary py-2 text-xs">
                      <FileText className="h-3.5 w-3.5" /> Invoice
                    </button>
                  )}
                  {b.bookingStatus === 'COMPLETED' && (
                    <Link to={`/feedback?vehicleId=${b.vehicleId}&bookingId=${b.bookingId}`} className="btn-secondary py-2 text-xs">
                      <Star className="h-3.5 w-3.5 text-amber-500" /> Review
                    </Link>
                  )}
                  {(b.bookingStatus === 'PENDING' || b.bookingStatus === 'CONFIRMED') && (
                    <button onClick={() => handleCancel(b.bookingId)} className="btn-danger py-2 text-xs">
                      <XCircle className="h-3.5 w-3.5" /> Cancel
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <InvoiceModal invoice={invoice} onClose={() => setInvoice(null)} />
    </DashboardLayout>
  )
}
