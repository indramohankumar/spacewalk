import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ArrowRight } from 'lucide-react';

function RideCompletedPanel({ ride, onFinish }) {
  if (!ride) return null;
  const rider = ride.rider || ride.user;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col gap-4 text-center"
    >
      <div className="flex flex-col items-center pt-2">
        <div className="w-16 h-16 rounded-2xl bg-[#FFD400]/15 border border-[#FFD400] flex items-center justify-center neo-glow-yellow mb-3">
          <CheckCircle2 className="w-8 h-8 text-[#FFD400]" />
        </div>
        <span className="text-[10px] font-display uppercase tracking-[0.22em] text-[#FFD400]">
          Mission Accomplished
        </span>
        <h2 className="font-display text-2xl font-bold text-white mt-1">Ride Completed</h2>
        <p className="text-xs text-[#929292] mt-1">
          Earnings have been credited to your captain ledger.
        </p>
      </div>

      <div className="p-4 rounded-xl bg-[#111111] border border-[#252525] space-y-2.5 text-xs text-left">
        <div className="flex justify-between">
          <span className="text-[#929292]">Passenger</span>
          <span className="font-semibold text-white capitalize">
            {rider?.fullname?.firstname} {rider?.fullname?.lastname}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#929292] shrink-0">Destination</span>
          <span className="font-medium text-white truncate">{ride.destination}</span>
        </div>
        <div className="pt-2 border-t border-[#252525] flex justify-between items-center">
          <span className="text-[#929292]">Trip Earnings</span>
          <span className="font-display text-xl font-bold text-[#FFD400]">₹{ride.fare}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onFinish}
        className="neo-btn-yellow w-full py-3.5 rounded-xl font-display font-bold text-xs uppercase tracking-[0.16em] flex items-center justify-center gap-2"
      >
        Return to Standby
        <ArrowRight className="w-4 h-4" />
      </button>
    </motion.div>
  );
}

export default RideCompletedPanel;
