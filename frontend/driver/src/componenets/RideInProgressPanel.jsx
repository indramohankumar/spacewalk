import React from 'react';
import { motion } from 'framer-motion';
import { Flag, Navigation } from 'lucide-react';

function RideInProgressPanel({ ride, onComplete }) {
  if (!ride) return null;
  const rider = ride.rider || ride.user;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-4"
    >
      <div className="flex justify-between items-center p-4 rounded-xl bg-[#171717] border border-[#252525]">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-display uppercase tracking-[0.18em] text-emerald-400">
              Trip Ongoing
            </span>
          </div>
          <h2 className="font-display text-lg font-bold text-white capitalize truncate">
            {rider?.fullname?.firstname} {rider?.fullname?.lastname}
          </h2>
        </div>
        <div className="text-right shrink-0">
          <p className="text-[10px] uppercase tracking-wider text-[#929292]">Fare</p>
          <p className="font-display text-xl font-bold text-[#FFD400]">₹{ride.fare}</p>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-[#111111] border border-[#252525] space-y-1">
        <div className="flex items-center gap-2 text-[10px] font-display uppercase tracking-[0.18em] text-[#929292]">
          <Navigation className="w-3.5 h-3.5 text-[#FFD400]" />
          Active Destination
        </div>
        <p className="text-sm font-medium text-white">{ride.destination}</p>
      </div>

      <button
        type="button"
        onClick={onComplete}
        className="neo-btn-yellow w-full py-4 rounded-xl font-display font-bold text-xs uppercase tracking-[0.16em] flex items-center justify-center gap-2"
      >
        <Flag className="w-4 h-4" />
        Complete Ride
      </button>
    </motion.div>
  );
}

export default RideInProgressPanel;
