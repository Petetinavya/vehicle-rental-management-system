import React, { useEffect, useState, useCallback } from 'react'
import { Search, SlidersHorizontal, RotateCcw, Car } from 'lucide-react'
import api, { getErrorMessage } from '../api/client'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import VehicleCard from '../components/VehicleCard'
import { LoadingSpinner } from '../components/Common'
import { useToast } from '../context/ToastContext'

const TYPES = ['ALL', 'SUV', 'SEDAN', 'ELECTRIC', 'LUXURY', 'HATCHBACK', 'VAN', 'BIKE']

export default function VehicleListingPage() {
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [type, setType] = useState('ALL')
  const [status, setStatus] = useState('ALL')
  const [maxPrice, setMaxPrice] = useState('')
  const [sort, setSort] = useState('price_asc')
  const { showToast } = useToast()

  const fetchVehicles = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (query.trim()) params.query = query.trim()
      if (type !== 'ALL') params.type = type
      if (status !== 'ALL') params.status = status
      if (maxPrice) params.maxPrice = maxPrice
      if (sort) params.sort = sort
      const { data } = await api.get('/api/vehicles/search', { params })
      setVehicles(Array.isArray(data) ? data : [])
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load vehicles'), 'error')
    } finally {
      setLoading(false)
    }
  }, [query, type, status, maxPrice, sort, showToast])

  useEffect(() => {
    const t = setTimeout(fetchVehicles, 200)
    return () => clearTimeout(t)
  }, [fetchVehicles])

  const reset = () => {
    setQuery('')
    setType('ALL')
    setStatus('ALL')
    setMaxPrice('')
    setSort('price_asc')
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl w-full flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Fleet Directory</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900">Explore Our Vehicles</h1>
          <p className="mt-1 text-sm text-slate-500">Live vehicle inventory powered by Spring Boot VehicleService & MySQL.</p>
        </div>

        {/* Filter Bar */}
        <div className="card p-5 mb-8 space-y-4">
          <div className="grid gap-4 md:grid-cols-12">
            <div className="md:col-span-4 relative">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, brand, or model..."
                className="input-field pl-10"
              />
            </div>
            <div className="md:col-span-2">
              <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field">
                <option value="ALL">All Statuses</option>
                <option value="AVAILABLE">Available</option>
                <option value="BOOKED">Booked</option>
                <option value="MAINTENANCE">Maintenance</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Max ₹/day"
                className="input-field"
              />
            </div>
            <div className="md:col-span-2">
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="input-field">
                <option value="price_asc">Price: Low → High</option>
                <option value="price_desc">Price: High → Low</option>
                <option value="name_asc">Name: A → Z</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <button onClick={reset} className="btn-secondary w-full">
                <RotateCcw className="h-4 w-4" /> Reset
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 mr-1">
              <SlidersHorizontal className="h-3.5 w-3.5" /> Type:
            </span>
            {TYPES.map((t) => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                  type === t
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Searching fleet..." />
        ) : vehicles.length === 0 ? (
          <div className="card p-12 text-center">
            <Car className="mx-auto h-10 w-10 text-slate-300 mb-3" />
            <h3 className="font-display text-lg font-bold text-slate-800">No matching vehicles</h3>
            <p className="text-sm text-slate-500 mt-1">Try widening your filters or resetting your search.</p>
            <button onClick={reset} className="btn-primary mt-4">Show All Vehicles</button>
          </div>
        ) : (
          <>
            <p className="mb-4 text-xs font-semibold text-slate-500">Showing {vehicles.length} vehicle{vehicles.length === 1 ? '' : 's'}</p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {vehicles.map((v) => <VehicleCard key={v.vehicleId} vehicle={v} />)}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}
