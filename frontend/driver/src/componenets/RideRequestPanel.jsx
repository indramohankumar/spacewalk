import React from 'react';
import { motion } from 'framer-motion';
import { Check, X, Navigation, Radio } from 'lucide-react';

function RideRequestPanel({ ride, onAccept, onReject }) {
  if (!ride) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-4"
    >
      <div className="flex items-center justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-display uppercase tracking-[0.2em] text-[#FFD400]">
            <Radio className="w-3 h-3 animate-pulse" />
            Incoming Dispatch
          </span>
          <h2 className="font-display text-xl font-bold text-white mt-0.5">New Ride Request</h2>
          {ride.vehicleType && (
            <p className="text-xs text-[#929292] mt-0.5">
              {ride.vehicleType} {ride.distance ? `• ${ride.distance} km` : ''}
            </p>
          )}
        </div>
        <span className="px-3 py-1 rounded-lg bg-[#FFD400] text-[#080808] text-[10px] font-display font-bold uppercase tracking-widest">
          Live
        </span>
      </div>

      <div className="p-4 rounded-xl bg-[#111111] border border-[#252525] space-y-3">
        <div className="flex items-start gap-3">
          <div className="mt-1.5 flex flex-col items-center">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FFD400] ring-4 ring-[#FFD400]/15" />
            <span className="w-px h-7 bg-[#252525] my-1" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#929292]">Pickup</p>
            <p className="text-sm font-medium text-white mt-0.5">{ride.pickup}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="mt-1.5">
            <Navigation className="w-3.5 h-3.5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#929292]">Destination</p>
            <p className="text-sm font-medium text-white mt-0.5">{ride.destination}</p>
          </div>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-[#171717] border border-[#FFD400]/40 flex items-center justify-between neo-glow-yellow">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#929292]">Estimated Payout</p>
          <p className="text-xs text-white/80 capitalize mt-0.5">
            {ride.paymentMethod || 'online'} payment
          </p>
        </div>
        <p className="font-display text-2xl font-bold text-[#FFD400]">₹{ride.fare}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          onClick={onReject}
          className="py-3.5 rounded-xl border border-[#252525] bg-[#171717] hover:border-red-500/50 hover:text-red-400 text-xs font-display font-bold uppercase tracking-[0.14em] text-[#929292] transition flex items-center justify-center gap-2"
        >
          <X className="w-4 h-4" />
          Decline
        </button>
        <button
          type="button"
          onClick={onAccept}
          className="neo-btn-yellow py-3.5 rounded-xl text-xs font-display font-bold uppercase tracking-[0.14em] flex items-center justify-center gap-2"
        >
          <Check className="w-4 h-4" />
          Accept Ride
        </button>
      </div>
    </motion.div>
  );
}

export default RideRequestPanel;
