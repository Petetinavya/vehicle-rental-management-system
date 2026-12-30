import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Car, Lock, Mail, ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { getErrorMessage } from '../api/client'
import Navbar from '../components/Navbar'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [error, setError] = useState('')
  const { login, loading } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Please enter both email and password.')
      return
    }
    try {
      const user = await login(email.trim(), password)
      showToast(`Welcome back, ${user.fullName}!`)
      const redirectTo = location.state?.from || (user.role === 'ADMIN' ? '/admin/dashboard' : '/customer/dashboard')
      navigate(redirectTo, { replace: true })
    } catch (err) {
      const msg = getErrorMessage(err, 'Invalid credentials.')
      setError(msg)
      showToast(msg, 'error')
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="card w-full max-w-md overflow-hidden">
          <div className="bg-ink-900 px-8 py-7 text-white text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 mb-3 shadow-lg">
              <Car className="h-6 w-6" />
            </div>
            <h1 className="font-display text-2xl font-extrabold">Sign in to DriveEase</h1>
            <p className="mt-1 text-sm text-slate-300">Access your bookings, fleet management, and profile</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-5">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label className="label-text">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div>
              <label className="label-text">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input-field pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Signing in...' : <>Sign In <ArrowRight className="h-4 w-4" /></>}
            </button>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 space-y-1">
              <p className="font-semibold text-slate-800">Capstone Demo Accounts (see README.md):</p>
              <p>Admin: <code className="font-mono text-brand-700">admin@driveease.com</code></p>
              <p>Customer: <code className="font-mono text-brand-700">aarav@example.com</code></p>
            </div>

            <p className="text-center text-sm text-slate-600">
              New to DriveEase?{' '}
              <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
                Create a customer account
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}
