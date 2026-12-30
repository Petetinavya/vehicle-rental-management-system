import React from 'react'
import { Link } from 'react-router-dom'
import { Car, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-ink-900 text-slate-300 no-print">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
                <Car className="h-5 w-5" />
              </div>
              <span className="font-display text-xl font-bold text-white">DriveEase</span>
            </div>
            <p className="max-w-md text-sm text-slate-400 leading-relaxed">
              Modern cloud-ready Vehicle Rental Management System built with React, Spring Boot Microservices,
              Spring Cloud Gateway, Eureka Service Discovery, Apache Kafka, JWT Security, and MySQL.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs text-emerald-300 border border-white/10">
              <ShieldCheck className="h-3.5 w-3.5" />
              Simulated Payment Mode — Academic Capstone Project
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Explore</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/vehicles" className="hover:text-white transition">Browse Fleet</Link></li>
              <li><Link to="/search" className="hover:text-white transition">Check Availability</Link></li>
              <li><Link to="/feedback" className="hover:text-white transition">Customer Reviews</Link></li>
              <li><Link to="/register" className="hover:text-white transition">Create Account</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Contact</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-brand-500" /> Hyderabad & Bengaluru Hubs</li>
              <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-brand-500" /> +91 90000 00001</li>
              <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-brand-500" /> support@driveease.com</li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <p>© {new Date().getFullYear()} DriveEase Vehicle Rental Management System. All rights reserved.</p>
          <p>Spring Boot Microservices • React • Vite • Kafka • MySQL</p>
        </div>
      </div>
    </footer>
  )
}
