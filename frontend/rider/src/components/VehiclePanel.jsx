import React from 'react';
import { motion } from 'framer-motion';
import { Users, Clock, Route } from 'lucide-react';
import { VehicleIllustration } from './AutomotiveArt';

const VEHICLE_META = {
  UberGo: {
    label: 'Economy',
    subtitle: 'UberGo • Affordable everyday rides',
    capacity: 4,
  },
  Sedan: {
    label: 'Premium',
    subtitle: 'Sedan • Quiet executive comfort',
    capacity: 4,
  },
  SUV: {
    label: 'SUV',
    subtitle: 'SUV • Extra room for 6',
    capacity: 6,
  },
};

function VehiclePanel({ fareData, selectedVehicle, onVehicleSelect }) {
  if (!fareData) {
    return (
      <div className="space-y-2.5 mt-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 rounded-xl bg-[#1a1a1a] animate-pulse" />
        ))}
      </div>
    );
  }

  const distance = Number(fareData.distance).toFixed(1);
  const duration = Math.ceil(fareData.duration);

  return (
    <div className="mt-2.5">
      {/* Distance & Time */}
      <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#1a1a1a] border border-white/10 mb-3 text-xs">
        <span className="inline-flex items-center gap-1.5 text-[#929292]">
          <Route className="w-3.5 h-3.5 text-[#FFD400]" />
          <span className="font-semibold text-white">{distance} km</span> trip
        </span>
        <span className="inline-flex items-center gap-1.5 text-[#929292]">
          <Clock className="w-3.5 h-3.5 text-[#FFD400]" />
          <span className="font-semibold text-white">{duration} mins</span> est.
        </span>
      </div>

      {/* Vehicle Cards */}
      <div className="space-y-2.5">
        {fareData.vehicles.map((vehicle, index) => {
          const meta = VEHICLE_META[vehicle.type] || {
            label: vehicle.type,
            subtitle: 'City ride',
            capacity: 4,
          };
          const isSelected = selectedVehicle?.type === vehicle.type;

          return (
            <motion.button
              key={vehicle.type || index}
              type="button"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => onVehicleSelect && onVehicleSelect(vehicle)}
              className={`w-full text-left flex items-center justify-between gap-3 p-3 rounded-xl border transition-all ${
                isSelected
                  ? 'bg-[#1a1a1a] border-[#FFD400]'
                  : 'bg-[#0c0c0c] border-white/10 hover:border-white/25 hover:bg-[#151515]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-24 h-14 shrink-0 rounded-lg bg-[#080808] overflow-hidden p-1 flex items-center justify-center">
                  <VehicleIllustration type={vehicle.type} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-display font-bold text-base text-white">
                      {meta.label}
                    </p>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#929292]">
                      <Users className="w-3 h-3" /> {meta.capacity}
                    </span>
                  </div>
                  <p className="text-xs text-[#929292] truncate">{meta.subtitle}</p>
                  <p className="text-xs text-[#FFD400] font-medium mt-0.5">{vehicle.eta} away</p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <p className="font-display font-bold text-lg text-white">₹{vehicle.fare}</p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export default VehiclePanel;
