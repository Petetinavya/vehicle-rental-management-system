import React, { useEffect, useState, useCallback } from 'react'
import { User, Bell, CheckCheck, Save } from 'lucide-react'
import api, { getErrorMessage } from '../api/client'
import DashboardLayout from '../components/DashboardLayout'
import { LoadingSpinner, StatusBadge } from '../components/Common'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function ProfilePage() {
  const { user, updateLocalUser, setUnreadCount } = useAuth()
  const { showToast } = useToast()
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    address: user?.address || '',
    licenseNumber: user?.licenseNumber || '',
  })
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [uRes, nRes] = await Promise.all([
        api.get('/api/users/me'),
        api.get('/api/notifications/my').catch(() => ({ data: [] })),
      ])
      setForm({
        fullName: uRes.data.fullName || '',
        phone: uRes.data.phone || '',
        address: uRes.data.address || '',
        licenseNumber: uRes.data.licenseNumber || '',
      })
      updateLocalUser(uRes.data)
      const list = Array.isArray(nRes.data) ? nRes.data : []
      setNotifications(list)
      setUnreadCount(list.filter((x) => !x.isRead).length)
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load profile'), 'error')
    } finally {
      setLoading(false)
    }
  }, [showToast, setUnreadCount])

  useEffect(() => { loadData() }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const { data } = await api.put(`/api/users/${user.userId}`, form)
      updateLocalUser(data)
      showToast('Profile updated successfully!')
    } catch (err) {
      showToast(getErrorMessage(err, 'Update failed'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const markRead = async (id) => {
    try {
      await api.patch(`/api/notifications/${id}/read`)
      const updated = notifications.map((n) => (n.notificationId === id ? { ...n, isRead: true } : n))
      setNotifications(updated)
      setUnreadCount(updated.filter((x) => !x.isRead).length)
    } catch {
      // silent
    }
  }

  const markAllRead = async () => {
    try {
      await api.patch('/api/notifications/read-all')
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
      setUnreadCount(0)
      showToast('All notifications marked as read')
    } catch (err) {
      showToast(getErrorMessage(err), 'error')
    }
  }

  return (
    <DashboardLayout title="My Profile & Notifications" subtitle="Manage your account information and view Kafka event alerts">
      {loading ? (
        <LoadingSpinner label="Loading profile..." />
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          <form onSubmit={handleSave} className="lg:col-span-5 card p-6 space-y-4 h-fit">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white font-display font-bold text-lg">
                  <User className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-slate-900">{user?.fullName}</h2>
                  <p className="text-xs text-slate-500">{user?.email}</p>
                </div>
              </div>
              <StatusBadge status={user?.role} />
            </div>

            <div>
              <label className="label-text">Full Name</label>
              <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required className="input-field" />
            </div>
            <div>
              <label className="label-text">Phone Number</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-text">Driving License Number</label>
              <input value={form.licenseNumber} onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-text">Address</label>
              <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-field" />
            </div>
            <button type="submit" disabled={saving} className="btn-primary w-full">
              <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>

          <div className="lg:col-span-7 card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="font-display text-lg font-bold flex items-center gap-2">
                <Bell className="h-5 w-5 text-brand-600" /> Notifications Inbox ({notifications.length})
              </h2>
              {notifications.some((n) => !n.isRead) && (
                <button onClick={markAllRead} className="btn-secondary py-1.5 text-xs">
                  <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                </button>
              )}
            </div>

            {notifications.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">No notifications yet.</p>
            ) : (
              <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                {notifications.map((n) => (
                  <div
                    key={n.notificationId}
                    onClick={() => !n.isRead && markRead(n.notificationId)}
                    className={`rounded-xl border p-4 cursor-pointer transition ${
                      n.isRead ? 'border-slate-100 bg-slate-50' : 'border-brand-200 bg-brand-50/70 hover:bg-brand-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-slate-900">{n.title}</span>
                      <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-bold uppercase text-brand-700">
                        {n.deliveryChannel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">{n.message}</p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                      <span>{n.eventType}</span>
                      <span>{n.createdAt ? new Date(n.createdAt).toLocaleString('en-IN') : ''}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
