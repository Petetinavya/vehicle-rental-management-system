import React, { useEffect, useState, useCallback } from 'react'
import { Search, Pencil, Trash2, X, ShieldCheck, Ban } from 'lucide-react'
import api, { getErrorMessage } from '../api/client'
import DashboardLayout from '../components/DashboardLayout'
import { LoadingSpinner, StatusBadge } from '../components/Common'
import { useToast } from '../context/ToastContext'

export default function AdminCustomersPage() {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ fullName: '', phone: '', address: '', licenseNumber: '' })
  const { showToast } = useToast()

  const loadUsers = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/api/users')
      setUsers(Array.isArray(data) ? data : [])
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load customers'), 'error')
    } finally {
      setLoading(false)
    }
  }, [showToast])

  useEffect(() => { loadUsers() }, [loadUsers])

  const openEdit = (u) => {
    setEditing(u)
    setForm({
      fullName: u.fullName || '',
      phone: u.phone || '',
      address: u.address || '',
      licenseNumber: u.licenseNumber || '',
    })
  }

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      await api.put(`/api/users/${editing.userId}`, form)
      showToast('Customer updated!')
      setEditing(null)
      loadUsers()
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update customer'), 'error')
    }
  }

  const toggleActive = async (u) => {
    try {
      await api.patch(`/api/users/${u.userId}/status`, { active: !u.active })
      showToast(`${u.fullName} is now ${!u.active ? 'ACTIVE' : 'INACTIVE'}`)
      loadUsers()
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not change status'), 'error')
    }
  }

  const handleDelete = async (u) => {
    if (!window.confirm(`Delete customer "${u.fullName}"?`)) return
    try {
      await api.delete(`/api/users/${u.userId}`)
      showToast('Customer deleted.')
      setUsers((prev) => prev.filter((x) => x.userId !== u.userId))
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not delete customer'), 'error')
    }
  }

  const filtered = users.filter((u) =>
    `${u.fullName} ${u.email} ${u.phone || ''}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <DashboardLayout title="Customer Management" subtitle="View, edit, activate/deactivate, and manage registered accounts">
      <div className="mb-6 relative max-w-md">
        <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customers by name or email..." className="input-field pl-10" />
      </div>

      {loading ? (
        <LoadingSpinner label="Loading customer directory..." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Phone</th>
                  <th className="px-4 py-3.5">License</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((u) => (
                  <tr key={u.userId} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{u.fullName}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">{u.phone || '—'}</td>
                    <td className="px-4 py-3.5 font-mono text-xs">{u.licenseNumber || '—'}</td>
                    <td className="px-4 py-3.5"><StatusBadge status={u.role} /></td>
                    <td className="px-4 py-3.5"><StatusBadge status={u.active ? 'ACTIVE' : 'INACTIVE'} /></td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-1.5">
                      <button onClick={() => openEdit(u)} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-brand-50 hover:text-brand-600" title="Edit">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      {u.role !== 'ADMIN' && (
                        <>
                          <button onClick={() => toggleActive(u)} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-amber-50 hover:text-amber-600" title={u.active ? 'Deactivate' : 'Activate'}>
                            {u.active ? <Ban className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                          </button>
                          <button onClick={() => handleDelete(u)} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-rose-50 hover:text-rose-600" title="Delete">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="card w-full max-w-md">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="font-display text-lg font-bold">Edit Customer</h3>
              <button onClick={() => setEditing(null)} className="p-1 rounded-lg hover:bg-slate-100"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="label-text">Full Name</label>
                <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="label-text">Phone</label>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="label-text">License Number</label>
                <input value={form.licenseNumber} onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="label-text">Address</label>
                <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-field" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditing(null)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
