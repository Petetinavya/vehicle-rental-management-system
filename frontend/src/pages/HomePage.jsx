import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight, ShieldCheck, Zap, Clock, Star, Search, Car,
  CreditCard, Bell, CheckCircle2
} from 'lucide-react'
import api from '../api/client'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import VehicleCard from '../components/VehicleCard'
import { LoadingSpinner } from '../components/Common'

export default function HomePage() {
  const [vehicles, setVehicles] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchType, setSearchType] = useState('ALL')
  const [maxPrice, setMaxPrice] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([
      api.get('/api/vehicles/available').catch(() => ({ data: [] })),
      api.get('/api/feedback').catch(() => ({ data: [] })),
    ]).then(([vRes, fRes]) => {
      setVehicles(Array.isArray(vRes.data) ? vRes.data.slice(0, 6) : [])
      setReviews(Array.isArray(fRes.data) ? fRes.data.slice(0, 3) : [])
      setLoading(false)
    })
  }, [])

  const handleQuickSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (searchType && searchType !== 'ALL') params.set('type', searchType)
    if (maxPrice) params.set('maxPrice', maxPrice)
    navigate(`/search?${params.toString()}`)
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-ink-900 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(99,102,241,0.35),_transparent_55%),radial-gradient(circle_at_bottom_left,_rgba(16,185,129,0.18),_transparent_45%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold text-brand-200 backdrop-blur-sm">
                <Zap className="h-3.5 w-3.5 text-emerald-400" />
                Instant Microservices-Powered Fleet Booking
              </span>
              <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl leading-[1.1]">
                Drive the car you love, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-sky-300 to-emerald-300">on your terms.</span>
              </h1>
              <p className="max-w-xl text-base text-slate-300 sm:text-lg leading-relaxed">
                From city hatchbacks and electric sedans to executive luxury SUVs — book transparently in seconds with live availability, instant simulated invoicing, and Kafka-powered notifications.
              </p>

              {/* Quick Search Widget */}
              <form onSubmit={handleQuickSearch} className="rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-md shadow-2xl max-w-2xl">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-300">Vehicle Type</label>
                    <select
                      value={searchType}
                      onChange={(e) => setSearchType(e.target.value)}
                      className="mt-1 w-full rounded-xl border-0 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-brand-500"
                    >
                      <option value="ALL">All Categories</option>
                      <option value="SUV">SUV</option>
                      <option value="SEDAN">Sedan</option>
                      <option value="ELECTRIC">Electric</option>
                      <option value="LUXURY">Luxury</option>
                      <option value="HATCHBACK">Hatchback</option>
                      <option value="VAN">Van / MPV</option>
                      <option value="BIKE">Bike</option>
                    </select>
                  </div>
                  <div>
                    <label className="block px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-300">Max Budget / Day</label>
                    <input
                      type="number"
                      min="500"
                      placeholder="e.g. 5000"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="mt-1 w-full rounded-xl border-0 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                  <div className="flex items-end">
                    <button type="submit" className="btn-primary w-full py-2.5">
                      <Search className="h-4 w-4" /> Find Vehicles
                    </button>
                  </div>
                </div>
              </form>

              <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-slate-300">
                <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> Transparent Daily Rates</span>
                <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> Free Cancellation Before Trip</span>
                <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> Instant PDF Invoices</span>
              </div>
            </div>

            <div className="lg:col-span-5 hidden lg:block">
              <div className="relative rounded-3xl overflow-hidden border border-white/15 shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80"
                  alt="DriveEase Luxury Fleet"
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-900/90 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between rounded-2xl bg-white/10 p-4 backdrop-blur-md border border-white/15">
                  <div>
                    <p className="text-xs text-brand-200 font-semibold">Live Architecture</p>
                    <p className="font-display font-bold text-white">8 Spring Boot Microservices</p>
                  </div>
                  <div className="rounded-xl bg-emerald-500/20 px-3 py-1.5 text-xs font-bold text-emerald-300 border border-emerald-400/30">
                    Online
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Vehicles */}
      <section className="mx-auto max-w-7xl w-full px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Our Fleet</p>
            <h2 className="mt-1 font-display text-3xl font-extrabold text-slate-900">Featured Available Vehicles</h2>
          </div>
          <Link to="/vehicles" className="btn-secondary">
            Explore Full Fleet <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading live fleet from VehicleService..." />
        ) : vehicles.length === 0 ? (
          <div className="card p-10 text-center text-slate-500">
            <Car className="mx-auto h-10 w-10 text-slate-300 mb-3" />
            <p className="font-semibold text-slate-700">Fleet data unavailable</p>
            <p className="text-sm mt-1">Ensure the API Gateway (port 8090) and VehicleService (port 8083) are running.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {vehicles.map((v) => <VehicleCard key={v.vehicleId} vehicle={v} />)}
          </div>
        )}
      </section>

      {/* How It Works */}
      <section className="bg-white border-y border-slate-200/80 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Seamless Workflow</p>
            <h2 className="mt-1 font-display text-3xl font-extrabold text-slate-900">Rent a Vehicle in 4 Simple Steps</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Search, title: '1. Discover', desc: 'Filter live MySQL inventory by type, price, fuel, and dates.' },
              { icon: Car, title: '2. Reserve', desc: 'Automatic date overlap check and instant rental price calculation.' },
              { icon: CreditCard, title: '3. Simulated Pay', desc: 'Complete demo checkout to lock your booking and generate an invoice.' },
              { icon: Bell, title: '4. Kafka Alerts', desc: 'Real-time event-driven notifications delivered to your inbox.' },
            ].map((s) => (
              <div key={s.title} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white mb-4 shadow-sm">
                  <s.icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900">{s.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      {reviews.length > 0 && (
        <section className="mx-auto max-w-7xl w-full px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Testimonials</p>
              <h2 className="mt-1 font-display text-3xl font-extrabold text-slate-900">Loved by Our Drivers</h2>
            </div>
            <Link to="/feedback" className="btn-secondary">Read All Reviews <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {reviews.map((r) => (
              <div key={r.feedbackId} className="card p-6 flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 text-amber-400 mb-3">
                    {Array.from({ length: r.rating || 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">"{r.comment}"</p>
                </div>
                <div className="mt-4 border-t border-slate-100 pt-3 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900">{r.userName || 'Verified Customer'}</span>
                  <span className="text-slate-400">Vehicle #{r.vehicleId}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Trust Banner */}
      <section className="mx-auto max-w-7xl w-full px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-brand-700 via-indigo-700 to-ink-900 p-8 sm:p-12 text-white flex flex-col lg:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 text-emerald-300 text-xs font-semibold">
              <ShieldCheck className="h-4 w-4" /> Protected by Spring Security & JWT
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold">Ready for your next journey?</h2>
            <p className="text-indigo-100 text-sm">Create your free customer account in seconds and experience end-to-end digital vehicle rentals.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/register" className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-brand-700 hover:bg-indigo-50 transition">
              Create Free Account <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/vehicles" className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition">
              <Clock className="h-4 w-4" /> Browse Vehicles
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
