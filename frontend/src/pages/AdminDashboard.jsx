import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Car, CalendarCheck, Users, IndianRupee, ArrowRight, CheckCircle2 } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import api, { formatCurrency } from '../api/client'
import DashboardLayout from '../components/DashboardLayout'
import { LoadingSpinner, StatusBadge } from '../components/Common'

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#0ea5e9', '#8b5cf6', '#64748b']

export default function AdminDashboard() {
  const [vehicles, setVehicles] = useState([])
  const [bookings, setBookings] = useState([])
  const [users, setUsers] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/api/vehicles').catch(() => ({ data: [] })),
      api.get('/api/bookings').catch(() => ({ data: [] })),
      api.get('/api/users').catch(() => ({ data: [] })),
      api.get('/api/bookings/stats').catch(() => ({ data: null })),
    ]).then(([vRes, bRes, uRes, sRes]) => {
      setVehicles(Array.isArray(vRes.data) ? vRes.data : [])
      setBookings(Array.isArray(bRes.data) ? bRes.data : [])
      setUsers(Array.isArray(uRes.data) ? uRes.data : [])
      setStats(sRes.data)
      setLoading(false)
    })
  }, [])

  const availableVehicles = vehicles.filter((v) => v.availabilityStatus === 'AVAILABLE').length
  const customersCount = users.filter((u) => u.role === 'CUSTOMER').length
  const revenue = stats?.totalRevenue || bookings
    .filter((b) => b.bookingStatus === 'CONFIRMED' || b.bookingStatus === 'COMPLETED')
    .reduce((sum, b) => sum + Number(b.totalAmount || 0), 0)

  const statusData = [
    { name: 'Pending', count: bookings.filter((b) => b.bookingStatus === 'PENDING').length },
    { name: 'Confirmed', count: bookings.filter((b) => b.bookingStatus === 'CONFIRMED').length },
    { name: 'Completed', count: bookings.filter((b) => b.bookingStatus === 'COMPLETED').length },
    { name: 'Cancelled', count: bookings.filter((b) => b.bookingStatus === 'CANCELLED').length },
  ]

  const typeCounts = {}
  vehicles.forEach((v) => { typeCounts[v.vehicleType] = (typeCounts[v.vehicleType] || 0) + 1 })
  const fleetData = Object.entries(typeCounts).map(([name, value]) => ({ name, value }))

  return (
    <DashboardLayout title="Admin Dashboard" subtitle="Fleet analytics, revenue overview, and operational controls">
      {loading ? (
        <LoadingSpinner label="Loading platform analytics..." />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Total Fleet', val: vehicles.length, sub: `${availableVehicles} available`, icon: Car, color: 'bg-brand-50 text-brand-700' },
              { label: 'Total Bookings', val: bookings.length, sub: `${statusData[0].count} pending`, icon: CalendarCheck, color: 'bg-amber-50 text-amber-700' },
              { label: 'Customers', val: customersCount, sub: `${users.length} total accounts`, icon: Users, color: 'bg-sky-50 text-sky-700' },
              { label: 'Booking Revenue', val: formatCurrency(revenue), sub: 'Simulated total', icon: IndianRupee, color: 'bg-emerald-50 text-emerald-700' },
            ].map((k) => (
              <div key={k.label} className="card p-5">
                <div className="flex items-center justify-between">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${k.color}`}>
                    <k.icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-medium text-slate-400">{k.sub}</span>
                </div>
                <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">{k.label}</p>
                <p className="font-display text-2xl font-extrabold text-slate-900">{k.val}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 card p-6">
              <h2 className="font-display text-lg font-bold text-slate-900 mb-4">Bookings by Status</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusData}>
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#4f46e5" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 card p-6">
              <h2 className="font-display text-lg font-bold text-slate-900 mb-4">Fleet Distribution</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={fleetData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={85} label>
                      {fleetData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-slate-900">Recent Bookings</h2>
              <Link to="/admin/bookings" className="text-xs font-semibold text-brand-600 inline-flex items-center gap-1">
                Manage All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-3 pr-4">Booking</th>
                    <th className="py-3 pr-4">Customer</th>
                    <th className="py-3 pr-4">Vehicle</th>
                    <th className="py-3 pr-4">Dates</th>
                    <th className="py-3 pr-4">Amount</th>
                    <th className="py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bookings.slice(0, 6).map((b) => (
                    <tr key={b.bookingId} className="hover:bg-slate-50">
                      <td className="py-3 pr-4 font-mono font-semibold">#{b.bookingId}</td>
                      <td className="py-3 pr-4">User #{b.customerId}</td>
                      <td className="py-3 pr-4">Vehicle #{b.vehicleId}</td>
                      <td className="py-3 pr-4 text-xs text-slate-600">{b.pickupDate} → {b.returnDate}</td>
                      <td className="py-3 pr-4 font-semibold">{formatCurrency(b.totalAmount)}</td>
                      <td className="py-3"><StatusBadge status={b.bookingStatus} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {bookings.length === 0 && (
                <p className="text-sm text-slate-500 py-6 text-center">No bookings recorded yet.</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Link to="/admin/vehicles" className="card p-5 flex items-center gap-3 hover:border-brand-300 transition">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <span className="font-semibold text-sm">Add / Edit Fleet Vehicles</span>
            </Link>
            <Link to="/admin/bookings" className="card p-5 flex items-center gap-3 hover:border-brand-300 transition">
              <CheckCircle2 className="h-5 w-5 text-brand-600" />
              <span className="font-semibold text-sm">Confirm / Return Bookings</span>
            </Link>
            <Link to="/admin/customers" className="card p-5 flex items-center gap-3 hover:border-brand-300 transition">
              <CheckCircle2 className="h-5 w-5 text-sky-600" />
              <span className="font-semibold text-sm">Manage Customer Accounts</span>
            </Link>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
