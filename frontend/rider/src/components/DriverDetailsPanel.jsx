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
  { key: 'accepted', label: 'On the way' },
  { key: 'arrived', label: 'Arrived' },
  { key: 'ongoing', label: 'On trip' },
];

function DriverDetailsPanel({ ride, phase, onCancel }) {
  const [showContact, setShowContact] = useState(false);

  if (!ride) return null;

  const { driver, otp } = ride;
  const currentStepIndex = phase === 'ongoing' ? 2 : phase === 'arrived' ? 1 : 0;

  const statusHeading =
    phase === 'ongoing'
      ? 'Heading to destination'
      : phase === 'arrived'
      ? 'Your driver has arrived'
      : 'Meet your driver';

  const statusSub =
    phase === 'ongoing'
      ? ride.destination
      : phase === 'arrived'
      ? 'Share your 4-digit PIN when you board'
      : 'Driver is heading to your pickup point';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-3.5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-xl font-bold text-white">{statusHeading}</h2>
          <p className="text-xs text-[#929292] mt-0.5 truncate">{statusSub}</p>
        </div>
        {ride.duration && (
          <div className="px-2.5 py-1 rounded-lg bg-[#1a1a1a] border border-white/10 shrink-0">
            <p className="font-display text-xs font-bold text-[#FFD400] inline-flex items-center gap-1">
              <Clock className="w-3 h-3" /> {Math.ceil(ride.duration)} min
            </p>
          </div>
        )}
      </div>

      {/* Progress */}
      <div className="grid grid-cols-3 gap-2">
        {STEPS.map((step, idx) => {
          const active = idx <= currentStepIndex;
          return (
            <div key={step.key} className="flex flex-col gap-1">
              <div className={`h-1 rounded-full ${active ? 'bg-[#FFD400]' : 'bg-white/10'}`} />
              <span className={`text-[11px] ${active ? 'text-white font-medium' : 'text-[#929292]'}`}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Driver & Vehicle */}
      {driver && (
        <div className="p-3.5 rounded-xl bg-[#1a1a1a] border border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-full bg-[#080808] border border-[#FFD400]/50 flex items-center justify-center font-display font-bold text-base text-[#FFD400] shrink-0">
              {driver.fullname?.firstname?.[0]?.toUpperCase() || 'D'}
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

          <div className="text-right px-2.5 py-1.5 rounded-lg bg-[#080808] border border-white/10 shrink-0">
            <p className="text-[10px] text-[#929292] capitalize">
              {driver.vehicle?.color} {driver.vehicle?.model || 'Vehicle'}
            </p>
            <p className="font-display font-bold text-sm uppercase tracking-wider text-[#FFD400]">
              {driver.vehicle?.plateNumber || driver.vehicle?.plate || '—'}
            </p>
          </div>
        </div>
      )}

      {/* Boarding OTP */}
      {otp && phase !== 'ongoing' && (
        <div className="p-3.5 rounded-xl bg-[#FFD400]/10 border border-[#FFD400]/45 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#FFD400] shrink-0" />
            <div>
              <p className="text-xs font-semibold text-white">Pickup PIN</p>
              <p className="text-[11px] text-[#b5b5b5]">Give this to your driver</p>
            </div>
          </div>
          <div className="font-display font-bold text-2xl tracking-[0.24em] text-[#FFD400] bg-[#080808] px-3 py-1 rounded-lg border border-[#FFD400]/30">
            {otp}
          </div>
        </div>
      )}

      {phase === 'ongoing' && (
        <div className="p-3.5 rounded-xl bg-[#0c0c0c] border border-white/10 flex items-center gap-3">
          <Navigation className="w-4 h-4 text-[#FFD400] shrink-0" />
          <div className="min-w-0">
            <p className="text-[11px] text-[#929292]">Destination</p>
            <p className="text-xs font-medium text-white truncate">{ride.destination}</p>
          </div>
          <CheckCircle2 className="w-4 h-4 text-emerald-400 ml-auto shrink-0" />
        </div>
      )}

      {driver && (
        <div>
          <button
            type="button"
            onClick={() => setShowContact((prev) => !prev)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c0c0c] border border-white/10 hover:border-white/25 text-xs font-medium text-white flex items-center justify-between transition"
          >
            <span className="inline-flex items-center gap-2">
              <Car className="w-4 h-4 text-[#FFD400]" />
              Driver &amp; vehicle details
            </span>
            {showContact ? <ChevronUp className="w-4 h-4 text-[#929292]" /> : <ChevronDown className="w-4 h-4 text-[#929292]" />}
          </button>

          {showContact && (
            <div className="mt-2 p-3 rounded-xl bg-[#0c0c0c] border border-white/10 text-xs text-[#929292] leading-relaxed">
              Driver{' '}
              <span className="text-white font-semibold capitalize">
                {driver.fullname?.firstname} {driver.fullname?.lastname}
              </span>{' '}
              is arriving in a{' '}
              <span className="text-white font-medium">
                {driver.vehicle?.color} {driver.vehicle?.model}
              </span>{' '}
              (<span className="text-[#FFD400] font-semibold uppercase">{driver.vehicle?.plateNumber}</span>).
            </div>
          )}
        </div>
      )}

      {phase !== 'ongoing' && (
        <button
          type="button"
          onClick={onCancel}
          className="w-full h-11 rounded-xl border border-red-500/35 bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-semibold transition flex items-center justify-center gap-2"
        >
          <XCircle className="w-4 h-4" />
          Cancel ride
        </button>
      )}
    </motion.div>
  );
}

export default DriverDetailsPanel;
