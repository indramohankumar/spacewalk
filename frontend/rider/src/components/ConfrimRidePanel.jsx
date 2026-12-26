import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CreditCard,
  Banknote,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Route,
  Clock,
} from 'lucide-react';
import { VehicleIllustration } from './AutomotiveArt';

const CLASS_LABEL = {
  UberGo: 'Economy • UberGo',
  Sedan: 'Premium • Sedan',
  SUV: 'Executive • SUV',
};

function ConfirmRidePanel({
  vehicle,
  pickup,
  destination,
  fareData,
  onBack,
  onConfirm,
  paymentState = 'idle',
  paymentError = '',
  onResetPaymentState,
}) {
  const [paymentMethod, setPaymentMethod] = useState('online');
  const isBusy =
    paymentState === 'creating_order' ||
    paymentState === 'awaiting_checkout' ||
    paymentState === 'verifying';

  if (paymentState === 'success') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="py-8 text-center flex flex-col items-center"
      >
        <div className="w-16 h-16 rounded-2xl bg-[#FFD400]/15 border border-[#FFD400] flex items-center justify-center neo-glow-yellow mb-4">
          <CheckCircle2 className="w-8 h-8 text-[#FFD400]" />
        </div>
        <h3 className="font-display text-2xl font-bold text-white">Payment Verified</h3>
        <p className="text-sm text-[#929292] mt-2 max-w-xs">
          Dispatching the nearest verified captain to your pickup point...
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          disabled={isBusy}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#171717] border border-[#252525] text-xs font-medium text-[#929292] hover:text-white hover:border-[#3a3a3a] transition disabled:opacity-50"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Change Vehicle
        </button>
        <span className="text-[11px] font-display uppercase tracking-[0.2em] text-[#FFD400]">
          Checkout
        </span>
      </div>

      {/* Selected Vehicle Summary */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-[#171717] border border-[#FFD400]/50 neo-glow-yellow">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-20 h-11 rounded-lg bg-[#080808] border border-[#252525] p-1 shrink-0">
            <VehicleIllustration type={vehicle?.type} selected className="w-full h-full" />
          </div>
          <div className="min-w-0">
            <h4 className="font-display font-bold text-base text-white truncate">
              {CLASS_LABEL[vehicle?.type] || vehicle?.type || 'Economy • UberGo'}
            </h4>
            <div className="flex items-center gap-2.5 text-xs text-[#929292] mt-0.5">
              <span className="text-[#FFD400] font-medium">{vehicle?.eta || '2 mins'} away</span>
              {fareData?.distance && (
                <span className="inline-flex items-center gap-1">
                  <Route className="w-3 h-3" /> {Number(fareData.distance).toFixed(1)} km
                </span>
              )}
              {fareData?.duration && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {Math.ceil(fareData.duration)}m
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="text-right shrink-0 pl-2">
          <p className="text-[10px] uppercase tracking-wider text-[#929292]">Total Fare</p>
          <p className="font-display text-2xl font-bold text-[#FFD400]">₹{vehicle?.fare || 0}</p>
        </div>
      </div>

      {/* Route Timeline */}
      <div className="p-4 rounded-xl bg-[#111111] border border-[#252525] space-y-3">
        <div className="flex items-start gap-3">
          <div className="mt-1.5 flex flex-col items-center">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FFD400] ring-4 ring-[#FFD400]/15" />
            <span className="w-px h-7 bg-[#252525] my-1" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#929292]">Pickup</p>
            <p className="text-sm font-medium text-white truncate mt-0.5">{pickup}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="mt-1.5">
            <span className="block w-2.5 h-2.5 rounded-sm bg-white" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#929292]">Destination</p>
            <p className="text-sm font-medium text-white truncate mt-0.5">{destination}</p>
          </div>
        </div>
      </div>

      {/* Fare Breakdown */}
      <div className="px-4 py-3 rounded-xl bg-[#111111] border border-[#252525] text-xs space-y-1.5">
        <div className="flex justify-between text-[#929292]">
          <span>Estimated trip ({fareData?.distance ? `${Number(fareData.distance).toFixed(1)} km` : 'Standard'})</span>
          <span className="text-white">₹{vehicle?.fare || 0}</span>
        </div>
        <div className="flex justify-between text-[#929292]">
          <span>Vehicle Tier</span>
          <span className="text-white">{vehicle?.type || 'UberGo'}</span>
        </div>
        <div className="pt-1.5 border-t border-[#252525] flex justify-between font-display font-bold text-sm text-white">
          <span>Total Payable</span>
          <span className="text-[#FFD400]">₹{vehicle?.fare || 0}</span>
        </div>
      </div>

      {/* Payment Method Selection */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          disabled={isBusy}
          onClick={() => {
            setPaymentMethod('online');
            if (onResetPaymentState) onResetPaymentState();
          }}
          className={`p-3 rounded-xl border text-left transition flex flex-col gap-1 ${
            paymentMethod === 'online'
              ? 'bg-[#171717] border-[#FFD400] text-white'
              : 'bg-[#111111] border-[#252525] text-[#929292] hover:border-[#3a3a3a]'
          }`}
        >
          <div className="flex items-center justify-between">
            <CreditCard className={`w-4 h-4 ${paymentMethod === 'online' ? 'text-[#FFD400]' : 'text-[#929292]'}`} />
            <span className="text-[10px] uppercase tracking-wider text-[#FFD400]">Instant</span>
          </div>
          <p className="text-xs font-display font-bold text-white mt-1">Pay Online</p>
          <p className="text-[11px] text-[#929292]">Razorpay UPI / Card</p>
        </button>

        <button
          type="button"
          disabled={isBusy}
          onClick={() => {
            setPaymentMethod('cash');
            if (onResetPaymentState) onResetPaymentState();
          }}
          className={`p-3 rounded-xl border text-left transition flex flex-col gap-1 ${
            paymentMethod === 'cash'
              ? 'bg-[#171717] border-[#FFD400] text-white'
              : 'bg-[#111111] border-[#252525] text-[#929292] hover:border-[#3a3a3a]'
          }`}
        >
          <div className="flex items-center justify-between">
            <Banknote className={`w-4 h-4 ${paymentMethod === 'cash' ? 'text-[#FFD400]' : 'text-[#929292]'}`} />
            <span className="text-[10px] uppercase tracking-wider text-[#929292]">Direct</span>
          </div>
          <p className="text-xs font-display font-bold text-white mt-1">Pay Cash</p>
          <p className="text-[11px] text-[#929292]">Settle at dropoff</p>
        </button>
      </div>

      {/* Payment Error Banner */}
      {paymentState === 'failed' && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/40 flex items-start gap-2.5 text-xs text-red-300">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold text-red-200">Payment could not be completed</p>
            <p className="text-red-300/80 mt-0.5">
              {paymentError || 'Please retry Razorpay checkout or switch to Cash.'}
            </p>
          </div>
        </div>
      )}

      {/* Primary Action */}
      <button
        type="button"
        disabled={isBusy}
        onClick={() => onConfirm(paymentMethod)}
        className="neo-btn-yellow w-full py-3.5 rounded-xl font-display font-bold text-sm uppercase tracking-[0.14em] flex items-center justify-center gap-2 disabled:opacity-60"
      >
        {isBusy ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            {paymentState === 'creating_order'
              ? 'Initializing Razorpay...'
              : paymentState === 'verifying'
              ? 'Verifying Signature...'
              : 'Complete Checkout...'}
          </>
        ) : paymentMethod === 'online' ? (
          <>
            <ShieldCheck className="w-4 h-4" />
            {paymentState === 'failed'
              ? `Retry Payment • ₹${vehicle?.fare || 0}`
              : `Pay ₹${vehicle?.fare || 0} & Confirm`}
          </>
        ) : (
          `Confirm ${vehicle?.type || 'Ride'} • Cash`
        )}
      </button>
    </motion.div>
  );
}

export default ConfirmRidePanel;
