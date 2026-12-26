import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Navigation,
  ChevronDown,
  ChevronUp,
  Car,
  XCircle,
  Clock,
  CheckCircle2,
} from 'lucide-react';

const STEPS = [
  { key: 'accepted', label: 'Matched' },
  { key: 'arrived', label: 'Arrived' },
  { key: 'ongoing', label: 'En Route' },
];

function DriverDetailsPanel({ ride, phase, onCancel }) {
  const [showContact, setShowContact] = useState(false);

  if (!ride) return null;

  const { driver, otp } = ride;
  const currentStepIndex = phase === 'ongoing' ? 2 : phase === 'arrived' ? 1 : 0;

  const statusHeading =
    phase === 'ongoing'
      ? 'Ride In Progress'
      : phase === 'arrived'
      ? 'Captain Has Arrived'
      : 'Captain En Route';

  const statusSub =
    phase === 'ongoing'
      ? `Heading to ${ride.destination}`
      : phase === 'arrived'
      ? 'Meet your captain at pickup and share your boarding PIN'
      : 'Track your captain live on the dark telemetry map';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-4"
    >
      {/* Live Status Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-[#FFD400] animate-pulse" />
            <span className="text-[10px] font-display uppercase tracking-[0.2em] text-[#FFD400]">
              Live Tracking
            </span>
          </div>
          <h2 className="font-display text-xl font-bold text-white">{statusHeading}</h2>
          <p className="text-xs text-[#929292] mt-0.5 line-clamp-2">{statusSub}</p>
        </div>
        {ride.duration && (
          <div className="px-3 py-1.5 rounded-lg bg-[#171717] border border-[#252525] text-right shrink-0">
            <p className="text-[10px] uppercase tracking-wider text-[#929292]">Est.</p>
            <p className="font-display text-sm font-bold text-[#FFD400] inline-flex items-center gap-1">
              <Clock className="w-3 h-3" /> {Math.ceil(ride.duration)}m
            </p>
          </div>
        )}
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-3 gap-2">
        {STEPS.map((step, idx) => {
          const active = idx <= currentStepIndex;
          return (
            <div key={step.key} className="flex flex-col gap-1.5">
              <div
                className={`h-1 rounded-full transition-colors ${
                  active ? 'bg-[#FFD400] shadow-[0_0_8px_rgba(255,212,0,0.5)]' : 'bg-[#252525]'
                }`}
              />
              <span
                className={`text-[10px] font-display uppercase tracking-wider ${
                  active ? 'text-white' : 'text-[#929292]'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Driver + Vehicle Card */}
      {driver && (
        <div className="p-4 rounded-xl bg-[#171717] border border-[#252525] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-[#080808] border border-[#FFD400]/50 flex items-center justify-center font-display font-bold text-lg text-[#FFD400] shrink-0">
              {driver.fullname?.firstname?.[0]?.toUpperCase() || 'C'}
            </div>
            <div className="min-w-0">
              <p className="font-display font-bold text-base text-white capitalize truncate">
                {driver.fullname?.firstname} {driver.fullname?.lastname}
              </p>
              <p className="text-xs text-[#929292]">
                {ride.vehicleType || 'UberGo'} • <span className="text-white font-semibold">₹{ride.fare}</span>
              </p>
            </div>
          </div>

          <div className="text-right px-3 py-2 rounded-lg bg-[#080808] border border-[#252525] shrink-0">
            <p className="text-[10px] text-[#929292] uppercase tracking-wider">
              {driver.vehicle?.color} {driver.vehicle?.model || 'Vehicle'}
            </p>
            <p className="font-display font-bold text-sm uppercase tracking-widest text-[#FFD400] mt-0.5">
              {driver.vehicle?.plateNumber || driver.vehicle?.plate || '—'}
            </p>
          </div>
        </div>
      )}

      {/* Security OTP PIN (visible until ride starts) */}
      {otp && phase !== 'ongoing' && (
        <div className="p-4 rounded-xl bg-[#FFD400]/10 border border-[#FFD400]/45 flex items-center justify-between gap-3 neo-glow-yellow">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[#FFD400] shrink-0" />
            <div>
              <p className="text-xs font-display font-bold uppercase tracking-[0.14em] text-white">
                Boarding OTP
              </p>
              <p className="text-[11px] text-[#929292]">Share with captain to begin</p>
            </div>
          </div>
          <div className="font-display font-bold text-2xl tracking-[0.28em] text-[#FFD400] bg-[#080808] px-3.5 py-1.5 rounded-lg border border-[#FFD400]/30">
            {otp}
          </div>
        </div>
      )}

      {/* Ongoing Route Pill */}
      {phase === 'ongoing' && (
        <div className="p-3.5 rounded-xl bg-[#111111] border border-[#252525] flex items-center gap-3">
          <Navigation className="w-4 h-4 text-[#FFD400] shrink-0" />
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#929292]">Destination</p>
            <p className="text-xs font-medium text-white truncate">{ride.destination}</p>
          </div>
          <CheckCircle2 className="w-4 h-4 text-emerald-400 ml-auto shrink-0" />
        </div>
      )}

      {/* Expandable Driver & Vehicle Info */}
      {driver && (
        <div>
          <button
            type="button"
            onClick={() => setShowContact((prev) => !prev)}
            className="w-full px-4 py-3 rounded-xl bg-[#111111] border border-[#252525] hover:border-[#3a3a3a] text-xs font-display font-semibold uppercase tracking-[0.14em] text-white flex items-center justify-between transition"
          >
            <span className="inline-flex items-center gap-2">
              <Car className="w-4 h-4 text-[#FFD400]" />
              Driver &amp; Vehicle Details
            </span>
            {showContact ? <ChevronUp className="w-4 h-4 text-[#929292]" /> : <ChevronDown className="w-4 h-4 text-[#929292]" />}
          </button>

          {showContact && (
            <div className="mt-2 p-3.5 rounded-xl bg-[#111111] border border-[#252525] text-xs text-[#929292] leading-relaxed">
              Captain{' '}
              <span className="text-white font-semibold capitalize">
                {driver.fullname?.firstname} {driver.fullname?.lastname}
              </span>{' '}
              is operating a{' '}
              <span className="text-white font-medium">
                {driver.vehicle?.color} {driver.vehicle?.model}
              </span>{' '}
              (<span className="text-[#FFD400] font-semibold uppercase">{driver.vehicle?.plateNumber}</span>).
              {otp && phase !== 'ongoing' ? (
                <>
                  {' '}
                  Confirm plate number before boarding and provide OTP{' '}
                  <span className="text-[#FFD400] font-bold">{otp}</span>.
                </>
              ) : null}
            </div>
          )}
        </div>
      )}

      {/* Cancel Allowed before ongoing */}
      {phase !== 'ongoing' && (
        <button
          type="button"
          onClick={onCancel}
          className="w-full py-3 rounded-xl border border-red-500/35 bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-display font-bold uppercase tracking-[0.14em] transition flex items-center justify-center gap-2"
        >
          <XCircle className="w-4 h-4" />
          Cancel Ride
        </button>
      )}
    </motion.div>
  );
}

export default DriverDetailsPanel;
