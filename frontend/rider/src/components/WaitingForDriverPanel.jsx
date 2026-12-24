import React from 'react';

function WaitingForDriverPanel({ ride, onCancel }) {
    return (
        <div className="flex flex-col items-center justify-center h-full">
            <h2 className="text-2xl font-bold text-center">Searching for a driver...</h2>

            <p className="text-gray-500 mt-2">
                Please wait while we find the nearest driver.
            </p>

            <div className="mt-8 text-5xl animate-pulse">🚗</div>

            {ride && (
                <div className="mt-6 text-center space-y-1 text-sm text-gray-700 w-full bg-gray-50 p-4 rounded-xl">
                    <p>
                        <strong>Pickup:</strong> {ride.pickup || ride.pickupLocation}
                    </p>
                    <p>
                        <strong>Destination:</strong> {ride.destination || ride.dropoffLocation}
                    </p>
                    <p>
                        <strong>Vehicle:</strong> {ride.vehicleType || 'UberGo'} • <strong>Fare:</strong> ₹{ride.fare}
                    </p>
                    <p className="capitalize">
                        <strong>Status:</strong> {ride.status}
                    </p>
                </div>
            )}

            <button
                onClick={onCancel}
                className="w-full bg-red-100 text-red-600 rounded-lg py-3 font-semibold hover:bg-red-200 transition mt-6"
            >
                Cancel Ride
            </button>
        </div>
    );
}

export default WaitingForDriverPanel;
