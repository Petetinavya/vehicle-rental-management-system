import React, { useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import {
  Car, LayoutDashboard, CalendarCheck, Users, Search, MessageSquare,
  User, LogOut, Menu, X, Bell, Home
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function DashboardLayout({ children, title, subtitle }) {
  const { user, isAdmin, unreadCount, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
    { to: '/admin/vehicles', label: 'Vehicle Management', icon: Car },
    { to: '/admin/bookings', label: 'Booking Management', icon: CalendarCheck },
    { to: '/admin/customers', label: 'Customer Management', icon: Users },
    { to: '/feedback', label: 'Reviews & Feedback', icon: MessageSquare },
    { to: '/profile', label: 'Profile & Alerts', icon: User },
  ]

  const customerLinks = [
    { to: '/customer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/vehicles', label: 'Browse Fleet', icon: Car },
    { to: '/search', label: 'Search Available', icon: Search },
    { to: '/bookings', label: 'Booking History', icon: CalendarCheck },
    { to: '/feedback', label: 'Reviews & Feedback', icon: MessageSquare },
    { to: '/profile', label: 'My Profile', icon: User },
  ]

  const links = isAdmin ? adminLinks : customerLinks

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-ink-900 text-slate-300">
      <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Car className="h-4 w-4" />
          </div>
          <span className="font-display text-lg font-bold text-white">Drive<span className="text-brand-500">Ease</span></span>
        </Link>
        <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 py-4">
        <div className="rounded-xl bg-white/5 p-3 border border-white/10">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-200">{user?.role}</p>
          <p className="mt-0.5 truncate text-sm font-semibold text-white">{user?.fullName}</p>
          <p className="truncate text-xs text-slate-400">{user?.email}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 overflow-y-auto">
        {links.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1">{item.label}</span>
              {item.to === '/profile' && unreadCount > 0 && (
                <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">{unreadCount}</span>
              )}
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-white/10 p-3 space-y-1">
        <Link to="/" className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-white transition">
          <Home className="h-4 w-4" /> Public Site
        </Link>
        <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-rose-300 hover:bg-rose-500/10 hover:text-rose-200 transition">
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col no-print">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden no-print">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-64 max-w-full">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col lg:pl-64 min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100">
              <Menu className="h-5 w-5" />
            </button>
            <div className="truncate">
              <h1 className="truncate font-display text-lg font-bold text-slate-900">{title}</h1>
              {subtitle && <p className="hidden sm:block truncate text-xs text-slate-500">{subtitle}</p>}
            </div>
          </div>
          <Link to="/profile" className="relative rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 transition">
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
