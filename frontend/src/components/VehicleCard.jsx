import React from 'react'
import { Link } from 'react-router-dom'
import { Fuel, Gauge, Users, ArrowRight } from 'lucide-react'
import { FALLBACK_VEHICLE_IMG, formatCurrency } from '../api/client'
import { StatusBadge } from './Common'

export default function VehicleCard({ vehicle }) {
  const isAvailable = String(vehicle.availabilityStatus).toUpperCase() === 'AVAILABLE'

  return (
    <div className="card group overflow-hidden flex flex-col transition duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <img
          src={vehicle.imageUrl || FALLBACK_VEHICLE_IMG}
          alt={vehicle.vehicleName}
          onError={(e) => { e.currentTarget.src = FALLBACK_VEHICLE_IMG }}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span className="rounded-full bg-ink-900/80 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
            {vehicle.vehicleType}
          </span>
        </div>
        <div className="absolute right-3 top-3">
          <StatusBadge status={vehicle.availabilityStatus} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">{vehicle.brand}</p>
            <h3 className="truncate font-display text-lg font-bold text-slate-900">{vehicle.vehicleName}</h3>
          </div>
          <div className="text-right shrink-0">
            <p className="font-display text-lg font-extrabold text-slate-900">{formatCurrency(vehicle.pricePerDay)}</p>
            <p className="text-[11px] text-slate-500">per day</p>
          </div>
        </div>

        <p className="mt-2 line-clamp-2 text-xs text-slate-500 leading-relaxed">{vehicle.description}</p>

        <div className="mt-4 grid grid-cols-3 gap-2 border-y border-slate-100 py-3 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <Fuel className="h-3.5 w-3.5 text-slate-400" />
            <span className="truncate">{vehicle.fuelType || 'Petrol'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Gauge className="h-3.5 w-3.5 text-slate-400" />
            <span className="truncate">{vehicle.transmission || 'Auto'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-slate-400" />
            <span>{vehicle.seatingCapacity || 5} Seats</span>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <Link to={`/vehicles/${vehicle.vehicleId}`} className="btn-secondary flex-1 py-2 text-xs">
            Details
          </Link>
          <Link
            to={isAvailable ? `/book/${vehicle.vehicleId}` : `/vehicles/${vehicle.vehicleId}`}
            className={`flex-1 py-2 text-xs ${isAvailable ? 'btn-primary' : 'btn-secondary opacity-70'}`}
          >
            {isAvailable ? <>Book Now <ArrowRight className="h-3.5 w-3.5" /></> : 'View Status'}
          </Link>
        </div>
      </div>
    </div>
  )
}
