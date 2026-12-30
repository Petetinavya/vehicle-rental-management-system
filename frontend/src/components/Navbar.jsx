import React, { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Car, Bell, LogOut, Menu, X, LayoutDashboard, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { isAuthenticated, user, isAdmin, unreadCount, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const navClass = ({ isActive }) =>
    `text-sm font-medium transition ${isActive ? 'text-brand-600' : 'text-slate-600 hover:text-slate-900'}`

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md no-print">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-indigo-800 text-white shadow-sm">
            <Car className="h-5 w-5" />
          </div>
          <div>
            <span className="font-display text-lg font-extrabold tracking-tight text-slate-900">Drive<span className="text-brand-600">Ease</span></span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          <NavLink to="/" className={navClass} end>Home</NavLink>
          <NavLink to="/vehicles" className={navClass}>Fleet</NavLink>
          <NavLink to="/search" className={navClass}>Search</NavLink>
          <NavLink to="/feedback" className={navClass}>Reviews</NavLink>
          {isAuthenticated && !isAdmin && (
            <NavLink to="/bookings" className={navClass}>My Bookings</NavLink>
          )}
          {isAuthenticated && isAdmin && (
            <NavLink to="/admin/dashboard" className={navClass}>Admin Panel</NavLink>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="btn-secondary py-2 px-4">Sign In</Link>
              <Link to="/register" className="btn-primary py-2 px-4">Get Started</Link>
            </>
          ) : (
            <>
              <Link
                to="/profile"
                className="relative rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition"
                title="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </Link>
              <Link
                to={isAdmin ? '/admin/dashboard' : '/customer/dashboard'}
                className="btn-secondary py-2 px-3.5"
              >
                <LayoutDashboard className="h-4 w-4 text-brand-600" />
                <span>{user?.fullName?.split(' ')[0]}</span>
              </Link>
              <button onClick={handleLogout} className="rounded-xl p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition" title="Logout">
                <LogOut className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        <button onClick={() => setOpen(!open)} className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden space-y-2">
          <Link onClick={() => setOpen(false)} to="/" className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-50">Home</Link>
          <Link onClick={() => setOpen(false)} to="/vehicles" className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-50">Fleet</Link>
          <Link onClick={() => setOpen(false)} to="/search" className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-50">Search Available</Link>
          <Link onClick={() => setOpen(false)} to="/feedback" className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-50">Reviews</Link>
          {isAuthenticated ? (
            <>
              <Link onClick={() => setOpen(false)} to={isAdmin ? '/admin/dashboard' : '/customer/dashboard'} className="block rounded-lg px-3 py-2 text-sm font-semibold text-brand-600 hover:bg-brand-50">
                Dashboard ({user?.fullName})
              </Link>
              <Link onClick={() => setOpen(false)} to="/profile" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-50">
                <User className="h-4 w-4" /> My Profile
              </Link>
              <button onClick={handleLogout} className="w-full text-left rounded-lg px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50">Logout</button>
            </>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link onClick={() => setOpen(false)} to="/login" className="btn-secondary flex-1">Sign In</Link>
              <Link onClick={() => setOpen(false)} to="/register" className="btn-primary flex-1">Register</Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}
