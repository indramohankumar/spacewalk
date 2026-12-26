import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Navigation, XCircle, CheckCircle2 } from 'lucide-react';

function AcceptedRidePanel({ ride, onArrived, onCancel }) {
  if (!ride) return null;
  const rider = ride.rider || ride.user;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-4"
    >
      <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#171717] border border-[#252525]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-[#080808] border border-[#FFD400]/50 flex items-center justify-center font-display font-bold text-lg text-[#FFD400] shrink-0">
            {rider?.fullname?.firstname?.[0]?.toUpperCase() || 'R'}
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-display uppercase tracking-[0.18em] text-[#929292]">
              Passenger
            </p>
            <p className="font-display font-bold text-base text-white capitalize truncate">
              {rider?.fullname?.firstname} {rider?.fullname?.lastname}
            </p>
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="text-[10px] uppercase tracking-wider text-[#929292]">Fare</p>
          <p className="font-display text-xl font-bold text-[#FFD400]">₹{ride.fare}</p>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-[#111111] border border-[#FFD400]/40 space-y-1">
        <div className="flex items-center gap-2 text-[10px] font-display uppercase tracking-[0.18em] text-[#FFD400]">
          <MapPin className="w-3.5 h-3.5" />
          Navigating to Pickup
        </div>
        <p className="text-sm font-medium text-white">{ride.pickup}</p>
      </div>

      <div className="p-4 rounded-xl bg-[#111111] border border-[#252525] space-y-1">
        <div className="flex items-center gap-2 text-[10px] font-display uppercase tracking-[0.18em] text-[#929292]">
          <Navigation className="w-3.5 h-3.5" />
          Dropoff Destination
        </div>
        <p className="text-sm font-medium text-white/90">{ride.destination}</p>
      </div>

      <button
        type="button"
        onClick={onArrived}
        className="neo-btn-yellow w-full py-3.5 rounded-xl font-display font-bold text-xs uppercase tracking-[0.16em] flex items-center justify-center gap-2"
      >
        <CheckCircle2 className="w-4 h-4" />
        I&apos;ve Arrived at Pickup
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="w-full py-3 rounded-xl border border-red-500/35 bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-display font-bold uppercase tracking-[0.14em] transition flex items-center justify-center gap-2"
      >
        <XCircle className="w-4 h-4" />
        Cancel Ride
      </button>
    </motion.div>
  );
}

export default AcceptedRidePanel;
