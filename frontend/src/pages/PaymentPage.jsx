import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  CreditCard, Smartphone, Building2, Wallet, ShieldAlert, CheckCircle2, FileText, ArrowRight
} from 'lucide-react'
import api, { formatCurrency, getErrorMessage } from '../api/client'
import DashboardLayout from '../components/DashboardLayout'
import InvoiceModal from '../components/InvoiceModal'
import { LoadingSpinner, StatusBadge } from '../components/Common'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'

const METHODS = [
  { id: 'CARD', label: 'Credit / Debit Card', icon: CreditCard },
  { id: 'UPI', label: 'UPI Payment', icon: Smartphone },
  { id: 'NET_BANKING', label: 'Net Banking', icon: Building2 },
  { id: 'WALLET', label: 'Digital Wallet', icon: Wallet },
]

export default function PaymentPage() {
  const { bookingId } = useParams()
  const { showToast } = useToast()
  const { refreshUnreadCount } = useAuth()

  const [booking, setBooking] = useState(null)
  const [existingPayment, setExistingPayment] = useState(null)
  const [invoice, setInvoice] = useState(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [method, setMethod] = useState('CARD')
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242')
  const [cardExpiry, setCardExpiry] = useState('12/28')
  const [cardCvv, setCardCvv] = useState('123')
  const [upiId, setUpiId] = useState('demo@upi')

  useEffect(() => {
    Promise.all([
      api.get(`/api/bookings/${bookingId}`),
      api.get(`/api/payments/booking/${bookingId}`).catch(() => ({ data: null })),
    ])
      .then(([bRes, pRes]) => {
        setBooking(bRes.data)
        setExistingPayment(pRes.data)
      })
      .catch((err) => showToast(getErrorMessage(err, 'Failed to load booking'), 'error'))
      .finally(() => setLoading(false))
  }, [bookingId, showToast])

  const handlePay = async (e) => {
    e.preventDefault()
    if (!booking) return
    setProcessing(true)
    try {
      const last4 = method === 'CARD' ? cardNumber.replace(/\D/g, '').slice(-4) : undefined
      const { data } = await api.post('/api/payments', {
        bookingId: booking.bookingId,
        amount: booking.totalAmount,
        paymentMethod: method,
        cardLast4: last4,
        paymentNotes: method === 'UPI' ? `Simulated UPI: ${upiId}` : `Simulated ${method} checkout`,
      })
      setExistingPayment(data)
      setBooking({ ...booking, bookingStatus: 'CONFIRMED' })
      refreshUnreadCount()
      showToast('Simulated payment completed & booking confirmed!')
    } catch (err) {
      showToast(getErrorMessage(err, 'Payment failed'), 'error')
    } finally {
      setProcessing(false)
    }
  }

  const openInvoice = async () => {
    if (!existingPayment) return
    try {
      const { data } = await api.get(`/api/payments/${existingPayment.paymentId}/invoice`)
      setInvoice(data)
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not load invoice'), 'error')
    }
  }

  return (
    <DashboardLayout title="Simulated Checkout" subtitle={`Booking #${bookingId} — Demo Payment & Invoice Generation`}>
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
        <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5 text-amber-600" />
        <div>
          <p className="font-bold">SIMULATED PAYMENT FLOW — DEMO MODE ONLY</p>
          <p className="text-xs text-amber-800 mt-0.5">
            No real payment gateway is called and no real money is charged. Use any sample details below to record a simulated transaction, confirm your booking, and trigger a Kafka confirmation notification.
          </p>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading booking summary..." />
      ) : !booking ? (
        <div className="card p-8 text-center">Booking not found.</div>
      ) : existingPayment ? (
        <div className="card max-w-2xl mx-auto p-8 text-center space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-extrabold text-slate-900">Payment Confirmed (Simulated)</h2>
            <p className="mt-1 text-sm text-slate-500">Your booking #{booking.bookingId} is now confirmed and ready for pickup.</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 grid grid-cols-2 gap-4 text-left text-sm">
            <div>
              <p className="text-xs text-slate-500">Invoice Number</p>
              <p className="font-mono font-bold text-slate-900">{existingPayment.invoiceNumber}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Transaction Ref</p>
              <p className="font-mono font-semibold text-slate-900 break-all">{existingPayment.transactionRef}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Amount Recorded</p>
              <p className="font-bold text-emerald-700">{formatCurrency(existingPayment.amount)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Payment Status</p>
              <StatusBadge status={existingPayment.paymentStatus} />
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button onClick={openInvoice} className="btn-primary">
              <FileText className="h-4 w-4" /> View / Print Invoice
            </button>
            <Link to="/bookings" className="btn-secondary">
              Go to Booking History <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          <form onSubmit={handlePay} className="lg:col-span-7 card p-6 sm:p-8 space-y-6">
            <h2 className="font-display text-xl font-bold text-slate-900">Select Payment Method</h2>
            <div className="grid grid-cols-2 gap-3">
              {METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id)}
                  className={`flex items-center gap-2.5 rounded-xl border p-3.5 text-left text-sm font-semibold transition ${
                    method === m.id
                      ? 'border-brand-600 bg-brand-50 text-brand-700 ring-2 ring-brand-500/20'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <m.icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{m.label}</span>
                </button>
              ))}
            </div>

            {method === 'CARD' && (
              <div className="space-y-4">
                <div>
                  <label className="label-text">Test Card Number</label>
                  <input value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} className="input-field font-mono" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label-text">Expiry</label>
                    <input value={cardExpiry} onChange={(e) => setCardExpiry(e.target.value)} className="input-field font-mono" required />
                  </div>
                  <div>
                    <label className="label-text">CVV (Demo)</label>
                    <input value={cardCvv} onChange={(e) => setCardCvv(e.target.value)} maxLength={4} className="input-field font-mono" required />
                  </div>
                </div>
              </div>
            )}

            {method === 'UPI' && (
              <div>
                <label className="label-text">Simulated UPI ID</label>
                <input value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="name@upi" className="input-field" required />
              </div>
            )}

            {(method === 'NET_BANKING' || method === 'WALLET') && (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-600">
                Click confirm below to record an instant simulated <strong>{method}</strong> transaction.
              </div>
            )}

            <button type="submit" disabled={processing} className="btn-primary w-full py-3.5 text-base">
              {processing ? 'Processing Simulated Payment...' : `Pay ${formatCurrency(booking.totalAmount)} (Simulated)`}
            </button>
          </form>

          <div className="lg:col-span-5">
            <div className="card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-slate-900">Booking Summary</h3>
                <StatusBadge status={booking.bookingStatus} />
              </div>
              <div className="space-y-2.5 text-sm border-y border-slate-100 py-4">
                <div className="flex justify-between"><span className="text-slate-500">Booking ID</span><span className="font-semibold">#{booking.bookingId}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Vehicle ID</span><span className="font-semibold">#{booking.vehicleId}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Pickup</span><span className="font-semibold">{booking.pickupDate}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Return</span><span className="font-semibold">{booking.returnDate}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Duration</span><span className="font-semibold">{booking.totalDays} day{booking.totalDays === 1 ? '' : 's'}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Location</span><span className="font-semibold">{booking.pickupLocation}</span></div>
              </div>
              <div className="flex justify-between items-center text-lg font-extrabold">
                <span>Total Due</span>
                <span className="text-brand-700">{formatCurrency(booking.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <InvoiceModal invoice={invoice} onClose={() => setInvoice(null)} />
    </DashboardLayout>
  )
}
