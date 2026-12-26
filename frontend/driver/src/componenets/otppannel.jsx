import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Play, AlertTriangle } from 'lucide-react';

function OTPPanel({ ride, onStart }) {
  const [otp, setOtp] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [starting, setStarting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!otp.trim()) {
      setErrorMsg('Please enter the 4-digit rider OTP');
      return;
    }

    setStarting(true);
    try {
      await onStart(otp.trim());
    } catch (error) {
      setErrorMsg(error.response?.data?.message || 'Invalid OTP');
    } finally {
      setStarting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-4"
    >
      <div>
        <div className="inline-flex items-center gap-2 text-[10px] font-display uppercase tracking-[0.2em] text-[#FFD400] mb-1">
          <ShieldCheck className="w-3.5 h-3.5" />
          Boarding Verification
        </div>
        <h2 className="font-display text-xl font-bold text-white">Verify Rider OTP</h2>
        <p className="text-xs text-[#929292] mt-1">
          Ask the passenger for their 4-digit security PIN to begin the trip.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/40 text-xs text-red-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="p-4 rounded-xl bg-[#111111] border border-[#252525] space-y-2.5 text-xs">
        <div>
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#929292]">Pickup</p>
          <p className="text-white font-medium mt-0.5 truncate">{ride.pickup}</p>
        </div>
        <div className="pt-2 border-t border-[#252525]">
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#929292]">Destination</p>
          <p className="text-white font-medium mt-0.5 truncate">{ride.destination}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          maxLength={4}
          inputMode="numeric"
          placeholder="• • • •"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          className="w-full bg-[#171717] border border-[#252525] focus:border-[#FFD400] rounded-xl py-4 px-4 outline-none tracking-[0.45em] text-center font-display text-2xl font-bold text-[#FFD400] placeholder-[#555] transition"
        />
        <button
          type="submit"
          disabled={starting}
          className="neo-btn-yellow w-full py-3.5 rounded-xl font-display font-bold text-xs uppercase tracking-[0.16em] flex items-center justify-center gap-2 disabled:opacity-60"
        >
          <Play className="w-4 h-4" />
          {starting ? 'Verifying...' : 'Verify & Start Ride'}
        </button>
      </form>
    </motion.div>
  );
}

export default OTPPanel;
