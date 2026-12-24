import React, { useState } from 'react';

function ConfirmRidePanel({ vehicle, pickup, destination, onBack, onConfirm }) {
    const [paymentMethod, setPaymentMethod] = useState('online');

    return (
        <div className="flex flex-col gap-4">
            <div className="flex justify-between items-center mb-2">
                <button onClick={onBack} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                    </svg>
                </button>
                <h3 className="text-2xl font-bold">Confirm your Ride</h3>
                <div className="w-10"></div>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                <div className="flex items-center gap-4">
                    <div className="text-4xl">{vehicle?.icon || '🚗'}</div>
                    <div>
                        <h4 className="font-bold text-xl">{vehicle?.type || 'UberGo'}</h4>
                        <p className="text-gray-500 text-sm">Dropoff in {vehicle?.eta || 'few mins'}</p>
                    </div>
                </div>
                <div className="text-2xl font-bold text-black">₹{vehicle?.fare || '0'}</div>
            </div>

            <div className="flex flex-col gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100 mt-1">
                <div className="flex items-start gap-4">
                    <div className="mt-1 w-4 h-4 bg-black rounded-full shadow-sm flex-shrink-0"></div>
                    <div className="flex-1 border-b border-gray-200 pb-3">
                        <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-1">Pickup</p>
                        <h4 className="font-semibold text-gray-800 leading-tight">{pickup}</h4>
                    </div>
                </div>

                <div className="flex items-start gap-4">
                    <div className="mt-1 w-4 h-4 border-[3px] border-black rounded-sm shadow-sm flex-shrink-0"></div>
                    <div className="flex-1">
                        <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-1">Dropoff</p>
                        <h4 className="font-semibold text-gray-800 leading-tight">{destination}</h4>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-1">
                <button
                    type="button"
                    onClick={() => setPaymentMethod('online')}
                    className={`p-3 rounded-xl border text-left transition ${
                        paymentMethod === 'online'
                            ? 'border-black bg-gray-50 font-semibold'
                            : 'border-gray-200 text-gray-600'
                    }`}
                >
                    <p className="text-sm">Pay Online</p>
                    <p className="text-xs text-gray-500">Razorpay UPI / Card</p>
                </button>
                <button
                    type="button"
                    onClick={() => setPaymentMethod('cash')}
                    className={`p-3 rounded-xl border text-left transition ${
                        paymentMethod === 'cash'
                            ? 'border-black bg-gray-50 font-semibold'
                            : 'border-gray-200 text-gray-600'
                    }`}
                >
                    <p className="text-sm">Pay with Cash</p>
                    <p className="text-xs text-gray-500">Pay driver directly</p>
                </button>
            </div>

            <button
                onClick={() => onConfirm(paymentMethod)}
                className="w-full bg-black text-white font-bold text-lg py-4 rounded-xl mt-2 hover:bg-gray-800 transition active:scale-[0.98] shadow-lg shadow-gray-300"
            >
                {paymentMethod === 'online'
                    ? `Pay ₹${vehicle?.fare || 0} & Confirm`
                    : `Confirm ${vehicle?.type || 'Ride'} (Cash)`}
            </button>
        </div>
    );
}

export default ConfirmRidePanel;
