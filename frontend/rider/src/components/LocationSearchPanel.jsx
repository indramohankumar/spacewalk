import React from 'react';
import { MapPin } from 'lucide-react';
import { motion } from 'framer-motion';

function LocationSearchPanel({ suggestedLocations = [], loading = false, onLocationSelect }) {
  if (loading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-12 rounded-xl bg-[#1a1a1a] animate-pulse"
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
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-white/10 bg-[#0c0c0c] overflow-hidden divide-y divide-white/[0.06] max-h-56 overflow-y-auto"
    >
      {suggestedLocations.map((location, index) => (
        <button
          key={`${location}-${index}`}
          type="button"
          onClick={() => onLocationSelect(location)}
          className="w-full flex items-center gap-3 px-3.5 py-3 text-left hover:bg-[#1a1a1a] active:bg-[#1f1f1f] transition min-h-[48px]"
        >
          <div className="w-8 h-8 rounded-lg bg-[#1a1a1a] flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4 text-[#FFD400]" />
          </div>
          <p className="text-sm text-white/90 truncate">{location}</p>
        </button>
      ))}
    </motion.div>
  );
}

export default LocationSearchPanel;
