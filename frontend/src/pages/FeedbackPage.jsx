import React, { useEffect, useState, useCallback } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Star, Trash2, Send } from 'lucide-react'
import api, { getErrorMessage } from '../api/client'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { LoadingSpinner } from '../components/Common'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function FeedbackPage() {
  const [searchParams] = useSearchParams()
  const { isAuthenticated, user, isAdmin } = useAuth()
  const { showToast } = useToast()

  const [reviews, setReviews] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [filterVehicle, setFilterVehicle] = useState('ALL')
  const [form, setForm] = useState({
    vehicleId: searchParams.get('vehicleId') || '',
    bookingId: searchParams.get('bookingId') || '',
    rating: 5,
    comment: '',
  })

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [rRes, vRes] = await Promise.all([
        api.get('/api/feedback'),
        api.get('/api/vehicles').catch(() => ({ data: [] })),
      ])
      setReviews(Array.isArray(rRes.data) ? rRes.data : [])
      setVehicles(Array.isArray(vRes.data) ? vRes.data : [])
      if (!form.vehicleId && vRes.data?.length) {
        setForm((prev) => ({ ...prev, vehicleId: String(vRes.data[0].vehicleId) }))
      }
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load reviews'), 'error')
    } finally {
      setLoading(false)
    }
  }, [showToast])

  useEffect(() => { loadData() }, [])

  const vehicleMap = {}
  vehicles.forEach((v) => { vehicleMap[v.vehicleId] = v.vehicleName })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.comment.trim().length < 5) {
      showToast('Please write at least 5 characters.', 'error')
      return
    }
    setSubmitting(true)
    try {
      await api.post('/api/feedback', {
        vehicleId: Number(form.vehicleId),
        bookingId: form.bookingId ? Number(form.bookingId) : null,
        rating: Number(form.rating),
        comment: form.comment.trim(),
      })
      showToast('Thank you! Your review has been published.')
      setForm((prev) => ({ ...prev, comment: '' }))
      loadData()
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to submit review'), 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this review?')) return
    try {
      await api.delete(`/api/feedback/${id}`)
      showToast('Review deleted.')
      setReviews((prev) => prev.filter((r) => r.feedbackId !== id))
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not delete review'), 'error')
    }
  }

  const displayed = filterVehicle === 'ALL' ? reviews : reviews.filter((r) => String(r.vehicleId) === filterVehicle)

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl w-full flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Community Voices</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900">Feedback & Reviews</h1>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="card p-6 sticky top-24">
              <h2 className="font-display text-lg font-bold text-slate-900 mb-4">Share Your Experience</h2>
              {!isAuthenticated ? (
                <div className="text-sm text-slate-600 space-y-3">
                  <p>Sign in to rate a vehicle and leave feedback for other customers.</p>
                  <Link to="/login" className="btn-primary w-full">Sign In to Review</Link>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="label-text">Select Vehicle</label>
                    <select
                      value={form.vehicleId}
                      onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}
                      className="input-field"
                      required
                    >
                      {vehicles.map((v) => (
                        <option key={v.vehicleId} value={v.vehicleId}>{v.vehicleName}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="label-text">Rating</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setForm({ ...form, rating: star })}
                          className="p-1"
                        >
                          <Star className={`h-7 w-7 ${star <= form.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="label-text">Your Review</label>
                    <textarea
                      rows={4}
                      required
                      value={form.comment}
                      onChange={(e) => setForm({ ...form, comment: e.target.value })}
                      placeholder="How was the vehicle condition, pickup, and ride?"
                      className="input-field"
                    />
                  </div>

                  <button type="submit" disabled={submitting} className="btn-primary w-full">
                    <Send className="h-4 w-4" /> {submitting ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-semibold text-slate-600">{displayed.length} review{displayed.length === 1 ? '' : 's'}</p>
              <select value={filterVehicle} onChange={(e) => setFilterVehicle(e.target.value)} className="input-field max-w-xs">
                <option value="ALL">All Vehicles</option>
                {vehicles.map((v) => <option key={v.vehicleId} value={String(v.vehicleId)}>{v.vehicleName}</option>)}
              </select>
            </div>

            {loading ? (
              <LoadingSpinner label="Loading reviews..." />
            ) : displayed.length === 0 ? (
              <div className="card p-10 text-center text-slate-500">No reviews yet.</div>
            ) : (
              displayed.map((r) => (
                <div key={r.feedbackId} className="card p-5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-slate-900">{r.userName}</p>
                      <p className="text-xs text-brand-600 font-medium">{vehicleMap[r.vehicleId] || `Vehicle #${r.vehicleId}`}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex text-amber-400">
                        {Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
                      </div>
                      {(isAdmin || user?.userId === r.userId) && (
                        <button onClick={() => handleDelete(r.feedbackId)} className="text-slate-400 hover:text-rose-600">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{r.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
