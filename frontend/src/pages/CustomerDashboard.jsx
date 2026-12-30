import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Car, CalendarCheck, Bell, CreditCard, ArrowRight, Search } from 'lucide-react'
import api, { formatCurrency } from '../api/client'
import DashboardLayout from '../components/DashboardLayout'
import { LoadingSpinner, StatusBadge } from '../components/Common'
import { useAuth } from '../context/AuthContext'

export default function CustomerDashboard() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [payments, setPayments] = useState([])
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/api/bookings/my').catch(() => ({ data: [] })),
      api.get('/api/payments/my').catch(() => ({ data: [] })),
      api.get('/api/notifications/my').catch(() => ({ data: [] })),
    ]).then(([bRes, pRes, nRes]) => {
      setBookings(Array.isArray(bRes.data) ? bRes.data : [])
      setPayments(Array.isArray(pRes.data) ? pRes.data : [])
      setNotifications(Array.isArray(nRes.data) ? nRes.data : [])
      setLoading(false)
    })
  }, [])

  const activeCount = bookings.filter((b) => b.bookingStatus === 'CONFIRMED' || b.bookingStatus === 'PENDING').length
  const totalSpent = payments.filter((p) => p.paymentStatus === 'PAID').reduce((s, p) => s + Number(p.amount || 0), 0)
  const unread = notifications.filter((n) => !n.isRead).length

  return (
    <DashboardLayout title={`Welcome, ${user?.fullName || 'Customer'}`} subtitle="Your personal rental dashboard and recent Kafka notifications">
      {loading ? (
        <LoadingSpinner label="Loading your dashboard..." />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Total Bookings', val: bookings.length, icon: CalendarCheck, color: 'bg-brand-50 text-brand-700' },
              { label: 'Active / Pending', val: activeCount, icon: Car, color: 'bg-amber-50 text-amber-700' },
              { label: 'Total Spent (Sim)', val: formatCurrency(totalSpent), icon: CreditCard, color: 'bg-emerald-50 text-emerald-700' },
              { label: 'Unread Alerts', val: unread, icon: Bell, color: 'bg-rose-50 text-rose-700' },
            ].map((k) => (
              <div key={k.label} className="card p-5 flex items-center gap-4">
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${k.color}`}>
                  <k.icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{k.label}</p>
                  <p className="font-display text-2xl font-extrabold text-slate-900">{k.val}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Link to="/search" className="card p-6 flex items-center justify-between hover:border-brand-300 transition group">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">Find Available Vehicles</h3>
                <p className="text-sm text-slate-500">Filter by dates, category, and daily budget</p>
              </div>
              <Search className="h-6 w-6 text-brand-600 group-hover:scale-110 transition" />
            </Link>
            <Link to="/bookings" className="card p-6 flex items-center justify-between hover:border-brand-300 transition group">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">Manage Bookings & Invoices</h3>
                <p className="text-sm text-slate-500">Pay pending rentals, print invoices, or leave reviews</p>
              </div>
              <ArrowRight className="h-6 w-6 text-brand-600 group-hover:translate-x-1 transition" />
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg font-bold">Recent Bookings</h2>
                <Link to="/bookings" className="text-xs font-semibold text-brand-600">View all</Link>
              </div>
              {bookings.length === 0 ? (
                <p className="text-sm text-slate-500">You have no bookings yet.</p>
              ) : (
                <div className="space-y-3">
                  {bookings.slice(0, 4).map((b) => (
                    <div key={b.bookingId} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-sm">
                      <div>
                        <p className="font-semibold text-slate-900">Booking #{b.bookingId} (Vehicle #{b.vehicleId})</p>
                        <p className="text-xs text-slate-500">{b.pickupDate} → {b.returnDate}</p>
                      </div>
                      <div className="text-right space-y-1">
                        <StatusBadge status={b.bookingStatus} />
                        <p className="text-xs font-bold text-slate-900">{formatCurrency(b.totalAmount)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg font-bold">Recent Notifications</h2>
                <Link to="/profile" className="text-xs font-semibold text-brand-600">Open inbox</Link>
              </div>
              {notifications.length === 0 ? (
                <p className="text-sm text-slate-500">No notifications yet. Events from Booking & Payment services appear here.</p>
              ) : (
                <div className="space-y-3">
                  {notifications.slice(0, 4).map((n) => (
                    <div key={n.notificationId} className={`rounded-xl border p-3.5 text-sm ${n.isRead ? 'border-slate-100 bg-slate-50' : 'border-brand-200 bg-brand-50/60'}`}>
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-slate-900">{n.title}</p>
                        <span className="text-[10px] font-bold uppercase text-brand-600">{n.deliveryChannel}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{n.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
