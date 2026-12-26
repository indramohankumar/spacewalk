import React from 'react';
import { motion } from 'framer-motion';
import { Radio, XCircle } from 'lucide-react';
import { VehicleIllustration } from './AutomotiveArt';

function WaitingForDriverPanel({ ride, onCancel }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center text-center py-2"
    >
      {/* Radar Pulse */}
      <div className="relative w-24 h-24 flex items-center justify-center mb-4">
        <span className="absolute inset-0 rounded-full border border-[#FFD400]/40 neo-pulse-ring" />
        <span
          className="absolute inset-3 rounded-full border border-[#FFD400]/30 neo-pulse-ring"
          style={{ animationDelay: '0.6s' }}
        />
        <div className="w-16 h-16 rounded-2xl bg-[#171717] border border-[#FFD400]/70 flex items-center justify-center neo-glow-yellow">
          <Radio className="w-7 h-7 text-[#FFD400] animate-pulse" />
        </div>
      </div>

      <span className="text-[10px] font-display uppercase tracking-[0.25em] text-[#FFD400]">
        Live Dispatch Active
      </span>
      <h2 className="font-display text-2xl font-bold text-white mt-1">
        Locating Nearest Captain
      </h2>
      <p className="text-xs text-[#929292] mt-1 max-w-xs">
        Broadcasting your encrypted trip request to nearby verified vehicles.
      </p>

      {ride && (
        <div className="w-full mt-5 p-4 rounded-xl bg-[#111111] border border-[#252525] text-left space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-[#252525]">
            <div className="flex items-center gap-3">
              <div className="w-16 h-9 rounded-lg bg-[#080808] border border-[#252525] p-1">
                <VehicleIllustration type={ride.vehicleType} selected className="w-full h-full" />
              </div>
              <div>
                <p className="font-display font-bold text-sm text-white">
                  {ride.vehicleType || 'UberGo'}
                </p>
                <p className="text-[11px] uppercase tracking-wider text-[#FFD400]">
                  {ride.status || 'requested'}
                </p>
              </div>
            </div>
            <p className="font-display text-lg font-bold text-white">₹{ride.fare}</p>
          </div>

          <div className="space-y-2 text-xs">
            <div>
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#929292]">Pickup</p>
              <p className="text-white/90 truncate mt-0.5">{ride.pickup || ride.pickupLocation}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#929292]">Destination</p>
              <p className="text-white/90 truncate mt-0.5">{ride.destination || ride.dropoffLocation}</p>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={onCancel}
        className="w-full mt-4 py-3 rounded-xl border border-red-500/35 bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-display font-bold uppercase tracking-[0.14em] transition flex items-center justify-center gap-2"
      >
        <XCircle className="w-4 h-4" />
        Cancel Request
      </button>
    </motion.div>
  );
}

export default WaitingForDriverPanel;
