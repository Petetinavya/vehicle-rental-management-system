import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8090'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('vrms_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isAuthEndpoint = err.config?.url?.includes('/api/auth/login') || err.config?.url?.includes('/api/auth/register')
    if (err.response?.status === 401 && !isAuthEndpoint) {
      localStorage.removeItem('vrms_token')
      localStorage.removeItem('vrms_user')
      if (!window.location.pathname.startsWith('/login')) {
        window.dispatchEvent(new Event('vrms:unauthorized'))
      }
    }
    return Promise.reject(err)
  }
)

export const getErrorMessage = (err, fallback = 'Something went wrong. Please try again.') => {
  return (
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    (err?.code === 'ERR_NETWORK'
      ? 'Cannot reach API Gateway (http://localhost:8090). Ensure backend services are running.'
      : null) ||
    err?.message ||
    fallback
  )
}

export const formatCurrency = (val) => {
  const num = Number(val || 0)
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num)
}

export const FALLBACK_VEHICLE_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#4f46e5"/></linearGradient></defs>
      <rect width="800" height="500" fill="url(#g)"/>
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#e0e7ff" font-family="Arial,sans-serif" font-size="36" font-weight="bold">DriveEase Fleet</text>
    </svg>`
  )

export default api
