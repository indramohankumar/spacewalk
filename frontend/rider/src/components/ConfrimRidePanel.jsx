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
  SUV: 'SUV',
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
        <div className="w-14 h-14 rounded-2xl bg-[#FFD400]/15 border border-[#FFD400]/60 flex items-center justify-center mb-4">
          <CheckCircle2 className="w-7 h-7 text-[#FFD400]" />
        </div>
        <h3 className="font-display text-2xl font-bold text-white">Payment confirmed</h3>
        <p className="text-sm text-[#929292] mt-1.5 max-w-xs">
          Finding the nearest available driver for your trip...
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-3.5"
    >
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          disabled={isBusy}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#929292] hover:text-white transition disabled:opacity-50"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Change vehicle
        </button>
      </div>

      {/* Selected Vehicle Summary */}
      <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#1a1a1a] border border-[#FFD400]/50">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-20 h-12 rounded-lg bg-[#080808] overflow-hidden p-1 shrink-0">
            <VehicleIllustration type={vehicle?.type} />
          </div>
          <div className="min-w-0">
            <h4 className="font-display font-bold text-base text-white truncate">
              {CLASS_LABEL[vehicle?.type] || vehicle?.type || 'Economy'}
            </h4>
            <div className="flex items-center gap-2.5 text-xs text-[#929292] mt-0.5">
              <span className="text-[#FFD400] font-medium">{vehicle?.eta || '2 mins'}</span>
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
          <p className="font-display text-2xl font-bold text-white">₹{vehicle?.fare || 0}</p>
        </div>
      </div>

      {/* Pickup & Destination */}
      <div className="p-3.5 rounded-xl bg-[#0c0c0c] border border-white/10 space-y-2.5">
        <div className="flex items-start gap-3">
          <div className="mt-1.5 flex flex-col items-center">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FFD400]" />
            <span className="w-px h-6 bg-white/15 my-1" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] text-[#929292]">Pickup</p>
            <p className="text-sm font-medium text-white truncate">{pickup}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="mt-1.5">
            <span className="block w-2.5 h-2.5 rounded-sm bg-white" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] text-[#929292]">Drop-off</p>
            <p className="text-sm font-medium text-white truncate">{destination}</p>
          </div>
        </div>
      </div>

      {/* Payment Method */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          disabled={isBusy}
          onClick={() => {
            setPaymentMethod('online');
            if (onResetPaymentState) onResetPaymentState();
          }}
          className={`p-3 rounded-xl border text-left transition min-h-[64px] ${
            paymentMethod === 'online'
              ? 'bg-[#1a1a1a] border-[#FFD400] text-white'
              : 'bg-[#0c0c0c] border-white/10 text-[#929292] hover:border-white/25'
          }`}
        >
          <CreditCard className={`w-4 h-4 mb-1.5 ${paymentMethod === 'online' ? 'text-[#FFD400]' : 'text-[#929292]'}`} />
          <p className="text-xs font-semibold text-white">Pay Online</p>
          <p className="text-[11px] text-[#929292]">UPI / Card (Razorpay)</p>
        </button>

        <button
          type="button"
          disabled={isBusy}
          onClick={() => {
            setPaymentMethod('cash');
            if (onResetPaymentState) onResetPaymentState();
          }}
          className={`p-3 rounded-xl border text-left transition min-h-[64px] ${
            paymentMethod === 'cash'
              ? 'bg-[#1a1a1a] border-[#FFD400] text-white'
              : 'bg-[#0c0c0c] border-white/10 text-[#929292] hover:border-white/25'
          }`}
        >
          <Banknote className={`w-4 h-4 mb-1.5 ${paymentMethod === 'cash' ? 'text-[#FFD400]' : 'text-[#929292]'}`} />
          <p className="text-xs font-semibold text-white">Pay Cash</p>
          <p className="text-[11px] text-[#929292]">Pay driver directly</p>
        </button>
      </div>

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

      <button
        type="button"
        disabled={isBusy}
        onClick={() => onConfirm(paymentMethod)}
        className="bg-[#FFD400] hover:bg-[#ffe03d] active:scale-[0.99] text-[#080808] w-full h-12 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
      >
        {isBusy ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            {paymentState === 'creating_order'
              ? 'Opening Razorpay...'
              : paymentState === 'verifying'
              ? 'Verifying payment...'
              : 'Completing checkout...'}
          </>
        ) : paymentMethod === 'online' ? (
          <>
            <ShieldCheck className="w-4 h-4" />
            {paymentState === 'failed'
              ? `Retry payment • ₹${vehicle?.fare || 0}`
              : `Pay ₹${vehicle?.fare || 0} & book`}
          </>
        ) : (
          `Book ${vehicle?.type || 'Ride'} • ₹${vehicle?.fare || 0}`
        )}
      </button>
    </motion.div>
  );
}

export default ConfirmRidePanel;
