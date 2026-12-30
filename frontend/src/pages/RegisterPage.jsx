import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Car, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { getErrorMessage } from '../api/client'
import Navbar from '../components/Navbar'

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    licenseNumber: '',
    address: '',
  })
  const [error, setError] = useState('')
  const { register, loading } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.fullName.trim().length < 2) return setError('Full name must be at least 2 characters.')
    if (form.password.length < 6) return setError('Password must be at least 6 characters.')
    if (form.password !== form.confirmPassword) return setError('Passwords do not match.')

    try {
      const { confirmPassword, ...payload } = form
      await register(payload)
      showToast('Account created successfully! Welcome to DriveEase.')
      navigate('/customer/dashboard', { replace: true })
    } catch (err) {
      const msg = getErrorMessage(err, 'Registration failed.')
      setError(msg)
      showToast(msg, 'error')
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <div className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="card w-full max-w-xl overflow-hidden">
          <div className="bg-ink-900 px-8 py-6 text-white text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-600 mb-3">
              <Car className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-extrabold">Create Customer Account</h1>
            <p className="mt-1 text-sm text-slate-300">Start booking verified vehicles across our hubs</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label-text">Full Name *</label>
                <input name="fullName" required value={form.fullName} onChange={handleChange} placeholder="e.g. Aarav Sharma" className="input-field" />
              </div>
              <div>
                <label className="label-text">Email Address *</label>
                <input name="email" type="email" required value={form.email} onChange={handleChange} placeholder="name@example.com" className="input-field" />
              </div>
              <div>
                <label className="label-text">Phone Number</label>
                <input name="phone" value={form.phone} onChange={handleChange} placeholder="+91 9876543210" className="input-field" />
              </div>
              <div>
                <label className="label-text">Password *</label>
                <input name="password" type="password" required minLength={6} value={form.password} onChange={handleChange} placeholder="Min 6 characters" className="input-field" />
              </div>
              <div>
                <label className="label-text">Confirm Password *</label>
                <input name="confirmPassword" type="password" required value={form.confirmPassword} onChange={handleChange} placeholder="Re-enter password" className="input-field" />
              </div>
              <div>
                <label className="label-text">Driving License Number</label>
                <input name="licenseNumber" value={form.licenseNumber} onChange={handleChange} placeholder="TS09-2024-XXXXXX" className="input-field" />
              </div>
              <div>
                <label className="label-text">City / Address</label>
                <input name="address" value={form.address} onChange={handleChange} placeholder="Hyderabad, Telangana" className="input-field" />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
              {loading ? 'Creating Account...' : <>Register Account <ArrowRight className="h-4 w-4" /></>}
            </button>

            <p className="text-center text-sm text-slate-600 pt-1">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">Sign in</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}
