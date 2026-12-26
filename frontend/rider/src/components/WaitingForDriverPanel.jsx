import React from 'react';
import { motion } from 'framer-motion';
import { Loader2, XCircle } from 'lucide-react';
import { VehicleIllustration } from './AutomotiveArt';

function WaitingForDriverPanel({ ride, onCancel }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center text-center py-2"
    >
      <div className="w-12 h-12 rounded-full bg-[#FFD400]/15 border border-[#FFD400]/50 flex items-center justify-center mb-3">
        <Loader2 className="w-6 h-6 text-[#FFD400] animate-spin" />
      </div>

      <h2 className="font-display text-xl font-bold text-white">
        Looking for nearby drivers
      </h2>
      <p className="text-xs text-[#929292] mt-1 max-w-xs">
        Connecting you with the closest available driver.
      </p>

      {ride && (
        <div className="w-full mt-4 p-3.5 rounded-xl bg-[#0c0c0c] border border-white/10 text-left space-y-2.5">
          <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-16 h-10 rounded-lg bg-[#080808] overflow-hidden p-0.5">
                <VehicleIllustration type={ride.vehicleType} />
              </div>
              <div>
                <p className="font-display font-bold text-sm text-white">
                  {ride.vehicleType || 'UberGo'}
                </p>
                <p className="text-xs capitalize text-[#FFD400]">{ride.status || 'requested'}</p>
              </div>
            </div>
            <p className="font-display text-lg font-bold text-white">₹{ride.fare}</p>
          </div>

          <div className="space-y-1.5 text-xs">
            <p className="text-[#929292] truncate">
              <span className="text-white/70">From:</span> {ride.pickup || ride.pickupLocation}
            </p>
            <p className="text-[#929292] truncate">
              <span className="text-white/70">To:</span> {ride.destination || ride.dropoffLocation}
            </p>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={onCancel}
        className="w-full mt-4 h-12 rounded-xl border border-red-500/35 bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-semibold transition flex items-center justify-center gap-2"
      >
        <XCircle className="w-4 h-4" />
        Cancel ride
      </button>
    </motion.div>
  );
}

export default WaitingForDriverPanel;
