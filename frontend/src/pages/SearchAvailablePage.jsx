import React, { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, CalendarCheck2 } from 'lucide-react'
import api, { getErrorMessage } from '../api/client'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import VehicleCard from '../components/VehicleCard'
import { LoadingSpinner } from '../components/Common'
import { useToast } from '../context/ToastContext'

export default function SearchAvailablePage() {
  const [searchParams] = useSearchParams()
  const [type, setType] = useState(searchParams.get('type') || 'ALL')
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '')
  const [query, setQuery] = useState('')
  const [pickupDate, setPickupDate] = useState(() => new Date(Date.now() + 86400000).toISOString().split('T')[0])
  const [returnDate, setReturnDate] = useState(() => new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0])
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const { showToast } = useToast()

  const runSearch = useCallback(async () => {
    setLoading(true)
    try {
      const params = { status: 'AVAILABLE', sort: 'price_asc' }
      if (type !== 'ALL') params.type = type
      if (maxPrice) params.maxPrice = maxPrice
      if (query.trim()) params.query = query.trim()
      const { data } = await api.get('/api/vehicles/search', { params })
      setResults(Array.isArray(data) ? data : [])
    } catch (err) {
      showToast(getErrorMessage(err, 'Search failed'), 'error')
    } finally {
      setLoading(false)
    }
  }, [type, maxPrice, query, showToast])

  useEffect(() => {
    runSearch()
  }, [runSearch])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (returnDate < pickupDate) {
      showToast('Return date must be on or after pickup date', 'error')
      return
    }
    runSearch()
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl w-full flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Availability Finder</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900">Search Available Vehicles</h1>
          <p className="mt-1 text-sm text-slate-500">Pick your travel dates and budget to instantly find ready-to-drive vehicles.</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 mb-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            <div className="lg:col-span-2">
              <label className="label-text">Keyword</label>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tesla, Fortuner, BMW..." className="input-field" />
            </div>
            <div>
              <label className="label-text">Pickup Date</label>
              <input type="date" value={pickupDate} min={new Date().toISOString().split('T')[0]} onChange={(e) => setPickupDate(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label-text">Return Date</label>
              <input type="date" value={returnDate} min={pickupDate} onChange={(e) => setReturnDate(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label-text">Category</label>
              <select value={type} onChange={(e) => setType(e.target.value)} className="input-field">
                <option value="ALL">All Types</option>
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
              <label className="label-text">Max ₹/Day</label>
              <input type="number" min="0" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="Any" className="input-field" />
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button type="submit" className="btn-primary">
              <Search className="h-4 w-4" /> Check Available Fleet
            </button>
          </div>
        </form>

        {loading ? (
          <LoadingSpinner label="Checking available vehicles..." />
        ) : results.length === 0 ? (
          <div className="card p-12 text-center">
            <CalendarCheck2 className="mx-auto h-10 w-10 text-slate-300 mb-3" />
            <h3 className="font-display text-lg font-bold text-slate-800">No vehicles available for your filters</h3>
            <p className="text-sm text-slate-500 mt-1">Adjust your max budget or choose another category.</p>
          </div>
        ) : (
          <>
            <p className="mb-4 text-xs font-semibold text-emerald-700">
              {results.length} available vehicle{results.length === 1 ? '' : 's'} ready for pickup
            </p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((v) => <VehicleCard key={v.vehicleId} vehicle={v} />)}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}
