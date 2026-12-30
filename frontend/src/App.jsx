import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import ProtectedRoute from './components/ProtectedRoute'

import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import VehicleListingPage from './pages/VehicleListingPage'
import VehicleDetailsPage from './pages/VehicleDetailsPage'
import SearchAvailablePage from './pages/SearchAvailablePage'
import BookingPage from './pages/BookingPage'
import PaymentPage from './pages/PaymentPage'
import BookingHistoryPage from './pages/BookingHistoryPage'
import CustomerDashboard from './pages/CustomerDashboard'
import ProfilePage from './pages/ProfilePage'
import FeedbackPage from './pages/FeedbackPage'
import AdminDashboard from './pages/AdminDashboard'
import AdminVehiclesPage from './pages/AdminVehiclesPage'
import AdminBookingsPage from './pages/AdminBookingsPage'
import AdminCustomersPage from './pages/AdminCustomersPage'

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Public Pages */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/vehicles" element={<VehicleListingPage />} />
            <Route path="/vehicles/:id" element={<VehicleDetailsPage />} />
            <Route path="/search" element={<SearchAvailablePage />} />
            <Route path="/feedback" element={<FeedbackPage />} />

            {/* Authenticated Customer & Shared Pages */}
            <Route path="/customer/dashboard" element={<ProtectedRoute><CustomerDashboard /></ProtectedRoute>} />
            <Route path="/book/:vehicleId" element={<ProtectedRoute><BookingPage /></ProtectedRoute>} />
            <Route path="/payment/:bookingId" element={<ProtectedRoute><PaymentPage /></ProtectedRoute>} />
            <Route path="/bookings" element={<ProtectedRoute><BookingHistoryPage /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

            {/* Admin-Only Pages */}
            <Route path="/admin/dashboard" element={<ProtectedRoute role="ADMIN"><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/vehicles" element={<ProtectedRoute role="ADMIN"><AdminVehiclesPage /></ProtectedRoute>} />
            <Route path="/admin/bookings" element={<ProtectedRoute role="ADMIN"><AdminBookingsPage /></ProtectedRoute>} />
            <Route path="/admin/customers" element={<ProtectedRoute role="ADMIN"><AdminCustomersPage /></ProtectedRoute>} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}
