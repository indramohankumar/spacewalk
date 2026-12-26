import React from 'react';
import { MapPin, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';

function LocationSearchPanel({ suggestedLocations = [], loading = false, activeInput, onLocationSelect }) {
  if (loading) {
    return (
      <div className="mt-3 space-y-2">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-12 rounded-xl bg-[#171717] border border-[#252525] animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (!suggestedLocations || suggestedLocations.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-3 rounded-xl border border-[#252525] bg-[#111111] overflow-hidden divide-y divide-[#252525]/70 max-h-60 overflow-y-auto"
    >
      <div className="px-3.5 py-2 bg-[#171717] flex items-center justify-between">
        <span className="text-[10px] font-display uppercase tracking-[0.2em] text-[#929292]">
          {activeInput === 'pickup' ? 'Pickup Suggestions' : 'Destination Suggestions'}
        </span>
        <span className="text-[10px] text-[#FFD400]">{suggestedLocations.length} found</span>
      </div>
      {suggestedLocations.map((location, index) => (
        <button
          key={`${location}-${index}`}
          type="button"
          onClick={() => onLocationSelect(location)}
          className="w-full flex items-center justify-between gap-3 px-3.5 py-3 text-left hover:bg-[#171717] transition group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#171717] border border-[#252525] group-hover:border-[#FFD400]/60 flex items-center justify-center shrink-0 transition">
              <MapPin className="w-4 h-4 text-[#FFD400]" />
            </div>
            <p className="text-sm text-white/90 group-hover:text-white truncate">
              {location}
            </p>
          </div>
          <ArrowUpRight className="w-4 h-4 text-[#929292] group-hover:text-[#FFD400] shrink-0 transition" />
        </button>
      ))}
    </motion.div>
  );
}

export default LocationSearchPanel;
