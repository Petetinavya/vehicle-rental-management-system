import React, { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, CalendarCheck, MapPin, ShieldCheck, ArrowRight } from 'lucide-react'
import api, { FALLBACK_VEHICLE_IMG, formatCurrency, getErrorMessage } from '../api/client'
import DashboardLayout from '../components/DashboardLayout'
import { LoadingSpinner, StatusBadge } from '../components/Common'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'

export default function BookingPage() {
  const { vehicleId } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { refreshUnreadCount } = useAuth()
  const today = new Date().toISOString().split('T')[0]

  const [vehicle, setVehicle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    pickupDate: today,
    returnDate: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
    pickupLocation: 'Hyderabad Airport Hub',
    notes: '',
  })

  useEffect(() => {
    api.get(`/api/vehicles/${vehicleId}`)
      .then(({ data }) => setVehicle(data))
      .catch((err) => showToast(getErrorMessage(err, 'Vehicle not found'), 'error'))
      .finally(() => setLoading(false))
  }, [vehicleId, showToast])

  const calcDays = () => {
    if (!form.pickupDate || !form.returnDate) return 0
    const d1 = new Date(form.pickupDate)
    const d2 = new Date(form.returnDate)
    const diff = Math.floor((d2 - d1) / 86400000) + 1
    return diff > 0 ? diff : 0
  }

  const totalDays = calcDays()
  const totalAmount = vehicle ? totalDays * Number(vehicle.pricePerDay) : 0

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (totalDays <= 0) {
      setError('Return date must be on or after pickup date.')
      return
    }
    setSubmitting(true)
    try {
      const { data } = await api.post('/api/bookings', {
        vehicleId: Number(vehicleId),
        pickupDate: form.pickupDate,
        returnDate: form.returnDate,
        pickupLocation: form.pickupLocation,
        notes: form.notes,
      })
      showToast(`Booking #${data.bookingId} created! Complete simulated payment to confirm.`)
      refreshUnreadCount()
      navigate(`/payment/${data.bookingId}`)
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to create booking.')
      setError(msg)
      showToast(msg, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <DashboardLayout title="Book Vehicle" subtitle="Select rental dates and confirm pricing before checkout">
      <Link to={`/vehicles/${vehicleId}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to Vehicle Details
      </Link>

      {loading ? (
        <LoadingSpinner label="Loading vehicle details..." />
      ) : !vehicle ? (
        <div className="card p-8 text-center">Vehicle not found.</div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          <form onSubmit={handleSubmit} className="lg:col-span-7 card p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-brand-600" /> Rental Details
            </h2>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Pickup Date *</label>
                <input
                  type="date"
                  required
                  min={today}
                  value={form.pickupDate}
                  onChange={(e) => setForm({ ...form, pickupDate: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Return Date *</label>
                <input
                  type="date"
                  required
                  min={form.pickupDate}
                  value={form.returnDate}
                  onChange={(e) => setForm({ ...form, returnDate: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="label-text">Pickup Hub / Location *</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <select
                  value={form.pickupLocation}
                  onChange={(e) => setForm({ ...form, pickupLocation: e.target.value })}
                  className="input-field pl-10"
                >
                  <option>Hyderabad Airport Hub</option>
                  <option>Jubilee Hills Station</option>
                  <option>Gachibowli Tech Hub</option>
                  <option>Bengaluru MG Road Hub</option>
                  <option>Indiranagar Hub</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label-text">Trip Notes (Optional)</label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Any special requests (e.g. child seat, airport terminal gate)..."
                className="input-field"
              />
            </div>

            <button type="submit" disabled={submitting || totalDays <= 0} className="btn-primary w-full py-3.5 text-base">
              {submitting ? 'Creating Booking...' : <>Create Booking & Proceed to Payment <ArrowRight className="h-4 w-4" /></>}
            </button>
          </form>

          <div className="lg:col-span-5 space-y-4">
            <div className="card overflow-hidden">
              <img
                src={vehicle.imageUrl || FALLBACK_VEHICLE_IMG}
                alt={vehicle.vehicleName}
                onError={(e) => { e.currentTarget.src = FALLBACK_VEHICLE_IMG }}
                className="aspect-[16/9] w-full object-cover"
              />
              <div className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold uppercase text-brand-600">{vehicle.brand}</p>
                    <h3 className="font-display text-lg font-bold text-slate-900">{vehicle.vehicleName}</h3>
                  </div>
                  <StatusBadge status={vehicle.availabilityStatus} />
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2.5 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Rate per day</span>
                    <span className="font-semibold text-slate-900">{formatCurrency(vehicle.pricePerDay)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Duration (inclusive)</span>
                    <span className="font-semibold text-slate-900">{totalDays} day{totalDays === 1 ? '' : 's'}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-extrabold text-slate-900">
                    <span>Estimated Total</span>
                    <span className="text-brand-700">{formatCurrency(totalAmount)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  Booking creates a Kafka notification event & reserves your vehicle after simulated payment.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
