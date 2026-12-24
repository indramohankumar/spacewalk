import React, { useState } from 'react';

function DriverDetailsPanel({ ride, onCancel }) {
    const [showContact, setShowContact] = useState(false);

    if (!ride || !ride.driver) return null;

    const { driver, otp } = ride;

    return (
        <div className="bg-white p-6 rounded-t-3xl shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
            <h2 className="text-2xl font-bold text-center mb-6 border-b pb-4">Meet your driver</h2>

            <div className="flex items-center justify-between mb-6 gap-3">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gray-200 rounded-full overflow-hidden flex items-center justify-center text-2xl">
                        👤
                    </div>
                    <div>
                        <p className="font-bold text-lg capitalize">
                            {driver.fullname?.firstname} {driver.fullname?.lastname}
                        </p>
                        <p className="text-sm text-gray-500 font-medium">
                            {ride.vehicleType || 'UberGo'} • ₹{ride.fare}
                        </p>
                    </div>
                </div>

                <div className="text-right bg-gray-100 p-3 rounded-xl border border-gray-200">
                    <p className="text-xs text-gray-500 font-semibold uppercase">
                        {driver.vehicle?.color} {driver.vehicle?.model || driver.vehicle?.vehicleType}
                    </p>
                    <p className="font-bold text-lg uppercase tracking-wider">
                        {driver.vehicle?.plateNumber || driver.vehicle?.plate}
                    </p>
                </div>
            </div>

            {otp && (
                <div className="flex justify-between items-center bg-green-50 text-green-800 p-4 rounded-xl border border-green-200 mb-6">
                    <div className="flex flex-col">
                        <span className="text-sm font-semibold uppercase tracking-wide">Provide this PIN</span>
                        <span className="text-xs">to start your ride</span>
                    </div>
                    <div className="font-bold text-3xl tracking-widest">{otp}</div>
                </div>
            )}

            {showContact && (
                <div className="mb-4 p-3 rounded-xl bg-gray-50 border border-gray-200 text-sm text-gray-700">
                    Driver{' '}
                    <span className="font-semibold capitalize">
                        {driver.fullname?.firstname} {driver.fullname?.lastname}
                    </span>{' '}
                    is on the way in a{' '}
                    <span className="font-semibold">
                        {driver.vehicle?.color} {driver.vehicle?.model}
                    </span>{' '}
                    ({driver.vehicle?.plateNumber}). Share OTP <span className="font-bold">{otp}</span> at pickup.
                </div>
            )}

            <button
                onClick={() => setShowContact((prev) => !prev)}
                className="w-full bg-black text-white rounded-lg py-3 font-semibold hover:bg-gray-900 transition mb-2"
            >
                {showContact ? 'Hide Driver Info' : 'Driver & Vehicle Info'}
            </button>
            <button
                onClick={onCancel}
                className="w-full bg-red-100 text-red-600 rounded-lg py-3 font-semibold hover:bg-red-200 transition"
            >
                Cancel Ride
            </button>
        </div>
    );
}

export default DriverDetailsPanel;
