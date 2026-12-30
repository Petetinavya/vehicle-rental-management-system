import React, { useEffect, useState, useCallback } from 'react'
import { Plus, Pencil, Trash2, X, Search } from 'lucide-react'
import api, { FALLBACK_VEHICLE_IMG, formatCurrency, getErrorMessage } from '../api/client'
import DashboardLayout from '../components/DashboardLayout'
import { LoadingSpinner, StatusBadge } from '../components/Common'
import { useToast } from '../context/ToastContext'

const EMPTY_FORM = {
  vehicleName: '',
  brand: '',
  model: '',
  vehicleType: 'SUV',
  registrationNumber: '',
  pricePerDay: '',
  availabilityStatus: 'AVAILABLE',
  imageUrl: '',
  description: '',
  fuelType: 'Petrol',
  transmission: 'Automatic',
  seatingCapacity: 5,
  modelYear: 2024,
}

export default function AdminVehiclesPage() {
  const [vehicles, setVehicles] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const { showToast } = useToast()

  const loadVehicles = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/api/vehicles')
      setVehicles(Array.isArray(data) ? data : [])
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load fleet'), 'error')
    } finally {
      setLoading(false)
    }
  }, [showToast])

  useEffect(() => { loadVehicles() }, [loadVehicles])

  const openAdd = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setModalOpen(true)
  }

  const openEdit = (v) => {
    setEditingId(v.vehicleId)
    setForm({
      vehicleName: v.vehicleName || '',
      brand: v.brand || '',
      model: v.model || '',
      vehicleType: v.vehicleType || 'SUV',
      registrationNumber: v.registrationNumber || '',
      pricePerDay: v.pricePerDay || '',
      availabilityStatus: v.availabilityStatus || 'AVAILABLE',
      imageUrl: v.imageUrl || '',
      description: v.description || '',
      fuelType: v.fuelType || 'Petrol',
      transmission: v.transmission || 'Automatic',
      seatingCapacity: v.seatingCapacity || 5,
      modelYear: v.modelYear || 2024,
    })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        ...form,
        pricePerDay: Number(form.pricePerDay),
        seatingCapacity: Number(form.seatingCapacity),
        modelYear: Number(form.modelYear),
      }
      if (editingId) {
        await api.put(`/api/vehicles/${editingId}`, payload)
        showToast('Vehicle updated successfully!')
      } else {
        await api.post('/api/vehicles', payload)
        showToast('New vehicle added to fleet!')
      }
      setModalOpen(false)
      loadVehicles()
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not save vehicle'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}" permanently?`)) return
    try {
      await api.delete(`/api/vehicles/${id}`)
      showToast('Vehicle deleted.')
      setVehicles((prev) => prev.filter((v) => v.vehicleId !== id))
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not delete vehicle'), 'error')
    }
  }

  const handleStatusChange = async (id, status) => {
    try {
      await api.patch(`/api/vehicles/${id}/status`, { availabilityStatus: status })
      showToast(`Status updated to ${status}`)
      setVehicles((prev) => prev.map((v) => (v.vehicleId === id ? { ...v, availabilityStatus: status } : v)))
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update status'), 'error')
    }
  }

  const filtered = vehicles.filter((v) =>
    `${v.vehicleName} ${v.brand} ${v.registrationNumber} ${v.vehicleType}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <DashboardLayout title="Vehicle Management" subtitle="Add, edit, delete, and manage availability of your rental fleet">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search fleet..." className="input-field pl-10" />
        </div>
        <button onClick={openAdd} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Vehicle
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading fleet table..." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Vehicle</th>
                  <th className="px-4 py-3.5">Type</th>
                  <th className="px-4 py-3.5">Reg. No</th>
                  <th className="px-4 py-3.5">Price/Day</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((v) => (
                  <tr key={v.vehicleId} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={v.imageUrl || FALLBACK_VEHICLE_IMG}
                          alt={v.vehicleName}
                          onError={(e) => { e.currentTarget.src = FALLBACK_VEHICLE_IMG }}
                          className="h-10 w-14 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                        <div>
                          <p className="font-semibold text-slate-900">{v.vehicleName}</p>
                          <p className="text-xs text-slate-500">{v.brand} • {v.model} ({v.modelYear})</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-700">{v.vehicleType}</td>
                    <td className="px-4 py-3.5 font-mono text-xs">{v.registrationNumber}</td>
                    <td className="px-4 py-3.5 font-bold">{formatCurrency(v.pricePerDay)}</td>
                    <td className="px-4 py-3.5">
                      <select
                        value={v.availabilityStatus}
                        onChange={(e) => handleStatusChange(v.vehicleId, e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold"
                      >
                        <option value="AVAILABLE">AVAILABLE</option>
                        <option value="BOOKED">BOOKED</option>
                        <option value="MAINTENANCE">MAINTENANCE</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex gap-1.5">
                        <button onClick={() => openEdit(v)} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-brand-50 hover:text-brand-600" title="Edit">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => handleDelete(v.vehicleId, v.vehicleName)} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-rose-50 hover:text-rose-600" title="Delete">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="card w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="font-display text-lg font-bold">{editingId ? 'Edit Vehicle' : 'Add New Vehicle'}</h3>
              <button onClick={() => setModalOpen(false)} className="rounded-lg p-1 hover:bg-slate-100"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="label-text">Vehicle Name *</label>
                  <input required value={form.vehicleName} onChange={(e) => setForm({ ...form, vehicleName: e.target.value })} className="input-field" placeholder="e.g. Toyota Fortuner Legender" />
                </div>
                <div>
                  <label className="label-text">Brand *</label>
                  <input required value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="label-text">Model *</label>
                  <input required value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="label-text">Vehicle Type *</label>
                  <select value={form.vehicleType} onChange={(e) => setForm({ ...form, vehicleType: e.target.value })} className="input-field">
                    {['SUV', 'SEDAN', 'ELECTRIC', 'LUXURY', 'HATCHBACK', 'VAN', 'BIKE'].map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label-text">Registration Number *</label>
                  <input required value={form.registrationNumber} onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })} className="input-field font-mono" placeholder="TS-09-EV-2001" />
                </div>
                <div>
                  <label className="label-text">Price Per Day (INR) *</label>
                  <input type="number" min="1" step="0.01" required value={form.pricePerDay} onChange={(e) => setForm({ ...form, pricePerDay: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="label-text">Availability Status</label>
                  <select value={form.availabilityStatus} onChange={(e) => setForm({ ...form, availabilityStatus: e.target.value })} className="input-field">
                    <option value="AVAILABLE">AVAILABLE</option>
                    <option value="BOOKED">BOOKED</option>
                    <option value="MAINTENANCE">MAINTENANCE</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">Fuel Type</label>
                  <select value={form.fuelType} onChange={(e) => setForm({ ...form, fuelType: e.target.value })} className="input-field">
                    {['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'].map((f) => <option key={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label-text">Transmission</label>
                  <select value={form.transmission} onChange={(e) => setForm({ ...form, transmission: e.target.value })} className="input-field">
                    <option>Automatic</option>
                    <option>Manual</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">Seats</label>
                  <input type="number" min="1" max="20" value={form.seatingCapacity} onChange={(e) => setForm({ ...form, seatingCapacity: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="label-text">Year</label>
                  <input type="number" min="1995" max="2030" value={form.modelYear} onChange={(e) => setForm({ ...form, modelYear: e.target.value })} className="input-field" />
                </div>
                <div className="sm:col-span-2">
                  <label className="label-text">Image URL</label>
                  <input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="input-field" placeholder="https://..." />
                </div>
                <div className="sm:col-span-2">
                  <label className="label-text">Description</label>
                  <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : (editingId ? 'Update Vehicle' : 'Add Vehicle')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
