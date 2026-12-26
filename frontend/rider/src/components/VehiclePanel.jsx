import React from 'react';
import { motion } from 'framer-motion';
import { Users, Clock, Route, Sparkles } from 'lucide-react';
import { VehicleIllustration } from './AutomotiveArt';

const VEHICLE_META = {
  UberGo: {
    label: 'Economy',
    subtitle: 'UberGo • Swift urban hatchbacks',
    capacity: 4,
  },
  Sedan: {
    label: 'Premium',
    subtitle: 'Sedan • Executive comfort class',
    capacity: 4,
  },
  SUV: {
    label: 'SUV',
    subtitle: 'SUV • Spacious 6-seat flagship',
    capacity: 6,
  },
};

function VehiclePanel({ fareData, selectedVehicle, onVehicleSelect }) {
  if (!fareData) {
    return (
      <div className="space-y-3 mt-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 rounded-xl bg-[#171717] border border-[#252525] animate-pulse" />
        ))}
      </div>
    );
  }

  const distance = Number(fareData.distance).toFixed(1);
  const duration = Math.ceil(fareData.duration);

  return (
    <div className="mt-3">
      {/* Route Summary Strip */}
      <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#171717] border border-[#252525] mb-3.5">
        <div className="flex items-center gap-2 text-xs text-[#929292]">
          <Route className="w-3.5 h-3.5 text-[#FFD400]" />
          <span>Distance</span>
          <span className="font-display font-bold text-white">{distance} km</span>
        </div>
        <div className="w-px h-3.5 bg-[#252525]" />
        <div className="flex items-center gap-2 text-xs text-[#929292]">
          <Clock className="w-3.5 h-3.5 text-[#FFD400]" />
          <span>Est. Trip</span>
          <span className="font-display font-bold text-white">{duration} mins</span>
        </div>
      </div>

      {/* Vehicle Cards */}
      <div className="space-y-2.5">
        {fareData.vehicles.map((vehicle, index) => {
          const meta = VEHICLE_META[vehicle.type] || {
            label: vehicle.type,
            subtitle: 'Urban Mobility Class',
            capacity: 4,
          };
          const isSelected = selectedVehicle?.type === vehicle.type;

          return (
            <motion.button
              key={vehicle.type || index}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => onVehicleSelect && onVehicleSelect(vehicle)}
              className={`w-full text-left flex items-center justify-between gap-3 p-3.5 rounded-xl border transition-all duration-200 ${
                isSelected
                  ? 'bg-[#171717] border-[#FFD400] neo-glow-yellow'
                  : 'bg-[#111111] border-[#252525] hover:border-[#3d3d3d] hover:bg-[#151515]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-24 h-12 shrink-0 flex items-center justify-center rounded-lg bg-[#080808] border border-[#252525]/80 p-1">
                  <VehicleIllustration
                    type={vehicle.type}
                    selected={isSelected}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-display font-bold text-base text-white">
                      {meta.label}
                    </p>
                    {vehicle.type === 'Sedan' && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#FFD400]/15 text-[#FFD400] text-[10px] font-semibold uppercase tracking-wider">
                        <Sparkles className="w-2.5 h-2.5" /> Popular
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#929292] truncate">{meta.subtitle}</p>
                  <div className="flex items-center gap-3 mt-1 text-[11px] text-[#929292]">
                    <span className="inline-flex items-center gap-1 text-[#FFD400] font-medium">
                      <Clock className="w-3 h-3" /> {vehicle.eta}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3 h-3" /> {meta.capacity} seats
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <p className="font-display font-bold text-lg text-white">
                  ₹{vehicle.fare}
                </p>
                <p className="text-[10px] uppercase tracking-wider text-[#929292]">
                  {isSelected ? 'Selected' : 'Select'}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export default VehiclePanel;
