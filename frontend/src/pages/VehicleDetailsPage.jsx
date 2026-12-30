import React, { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Calendar, Fuel, Gauge, Users, Hash, ShieldCheck, Star, ArrowRight
} from 'lucide-react'
import api, { FALLBACK_VEHICLE_IMG, formatCurrency, getErrorMessage } from '../api/client'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { LoadingSpinner, StatusBadge } from '../components/Common'
import { useToast } from '../context/ToastContext'

export default function VehicleDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [vehicle, setVehicle] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      api.get(`/api/vehicles/${id}`),
      api.get(`/api/feedback/vehicle/${id}`).catch(() => ({ data: [] })),
    ])
      .then(([vRes, fRes]) => {
        setVehicle(vRes.data)
        setReviews(Array.isArray(fRes.data) ? fRes.data : [])
      })
      .catch((err) => {
        showToast(getErrorMessage(err, 'Vehicle not found'), 'error')
      })
      .finally(() => setLoading(false))
  }, [id, showToast])

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <LoadingSpinner label="Loading vehicle specifications..." />
      </div>
    )
  }

  if (!vehicle) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <div className="mx-auto max-w-2xl py-20 px-4 text-center">
          <h2 className="font-display text-2xl font-bold">Vehicle not found</h2>
          <Link to="/vehicles" className="btn-primary mt-4">Back to Fleet</Link>
        </div>
      </div>
    )
  }

  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length).toFixed(1)
    : null
  const isAvailable = String(vehicle.availabilityStatus).toUpperCase() === 'AVAILABLE'

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl w-full flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <div className="card overflow-hidden">
              <img
                src={vehicle.imageUrl || FALLBACK_VEHICLE_IMG}
                alt={vehicle.vehicleName}
                onError={(e) => { e.currentTarget.src = FALLBACK_VEHICLE_IMG }}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>

            <div className="card p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-900">About this vehicle</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{vehicle.description}</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100">
                {[
                  { icon: Fuel, label: 'Fuel Type', val: vehicle.fuelType || 'Petrol' },
                  { icon: Gauge, label: 'Transmission', val: vehicle.transmission || 'Automatic' },
                  { icon: Users, label: 'Seating', val: `${vehicle.seatingCapacity || 5} Passengers` },
                  { icon: Calendar, label: 'Model Year', val: vehicle.modelYear || 2024 },
                  { icon: Hash, label: 'Registration', val: vehicle.registrationNumber },
                  { icon: ShieldCheck, label: 'Category', val: vehicle.vehicleType },
                ].map((spec) => (
                  <div key={spec.label} className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <spec.icon className="h-3.5 w-3.5 text-brand-600" /> {spec.label}
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{spec.val}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Vehicle Reviews */}
            <div className="card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Customer Reviews {avgRating && <span className="ml-2 text-sm font-semibold text-amber-600">★ {avgRating} ({reviews.length})</span>}
                </h2>
                <Link to={`/feedback?vehicleId=${vehicle.vehicleId}`} className="text-xs font-semibold text-brand-600 hover:text-brand-700">
                  Write a Review
                </Link>
              </div>
              {reviews.length === 0 ? (
                <p className="text-sm text-slate-500">No reviews yet for this vehicle. Be the first to review it!</p>
              ) : (
                <div className="space-y-3">
                  {reviews.map((r) => (
                    <div key={r.feedbackId} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-semibold text-slate-900">{r.userName}</span>
                        <span className="flex items-center gap-0.5 text-amber-400">
                          {Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Booking CTA Panel */}
          <div className="lg:col-span-5">
            <div className="card sticky top-24 p-6 sm:p-8 space-y-6">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-600">{vehicle.brand} • {vehicle.model}</p>
                  <h1 className="mt-1 font-display text-2xl font-extrabold text-slate-900">{vehicle.vehicleName}</h1>
                </div>
                <StatusBadge status={vehicle.availabilityStatus} />
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Daily Rental Rate</p>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="font-display text-4xl font-extrabold text-slate-900">{formatCurrency(vehicle.pricePerDay)}</span>
                  <span className="text-sm text-slate-500">/ day (incl. GST)</span>
                </div>
              </div>

              <ul className="space-y-2.5 text-sm text-slate-600">
                <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Comprehensive insurance included</li>
                <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Automatic date overlap validation</li>
                <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Instant digital invoice & Kafka confirmation</li>
              </ul>

              {isAvailable ? (
                <Link to={`/book/${vehicle.vehicleId}`} className="btn-primary w-full py-3.5 text-base">
                  Proceed to Booking <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <div className="space-y-2">
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                    This vehicle is currently marked <strong>{vehicle.availabilityStatus}</strong>. You can still try booking non-overlapping future dates if it is not under maintenance.
                  </div>
                  {vehicle.availabilityStatus !== 'MAINTENANCE' && (
                    <Link to={`/book/${vehicle.vehicleId}`} className="btn-secondary w-full py-3">
                      Check Future Dates <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
