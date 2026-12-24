import React, { useState, useContext, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import DriverAuthContext from '../context/DriverAuthContext';
import api from '../services/api';
import socket from '../services/socket';
import LiveMap from '../componenets/LiveMap';
import RideRequestPanel from '../componenets/RideRequestPanel';
import AcceptedRidePanel from '../componenets/AcceptedRidePanel';
import OTPPanel from '../componenets/otppannel';
import RideInProgressPanel from '../componenets/RideInProgressPanel';
import RideCompletedPanel from '../componenets/RideCompletedPanel';
import toast from 'react-hot-toast';

const RideStatus = {
    IDLE: 'idle',
    ACCEPTED: 'accepted',
    ARRIVED: 'arrived',
    ONGOING: 'ongoing',
    COMPLETED: 'completed',
};

function DriverHome() {
    const { driver, setDriver } = useContext(DriverAuthContext);
    const navigate = useNavigate();

    const [newRide, setNewRide] = useState(null);
    const [currentRide, setCurrentRide] = useState(null);
    const [rideStatus, setRideStatus] = useState(RideStatus.IDLE);
    const [driverLocation, setDriverLocation] = useState(null);
    const [isOnline, setIsOnline] = useState(true);
    const [historyOpen, setHistoryOpen] = useState(false);
    const [historyData, setHistoryData] = useState({ rides: [], summary: { completedRides: 0, totalAmount: 0 } });

    const fetchPendingRides = useCallback(async () => {
        try {
            const { data } = await api.get('/rides/pending');
            if (data?.data?.length > 0) {
                setNewRide((prev) => prev || data.data[0]);
            }
        } catch (error) {
            console.error('Failed to fetch pending rides:', error);
        }
    }, []);

    const driverId = driver?._id;

    // Restore active ride on mount / page refresh
    useEffect(() => {
        if (!driverId) return;

        const restoreActiveRide = async () => {
            try {
                const { data } = await api.get('/rides/current');
                const ride = data?.data;
                if (ride) {
                    setCurrentRide(ride);
                    if (ride.status === 'accepted') setRideStatus(RideStatus.ACCEPTED);
                    else if (ride.status === 'arrived') setRideStatus(RideStatus.ARRIVED);
                    else if (ride.status === 'ongoing') setRideStatus(RideStatus.ONGOING);
                } else {
                    await fetchPendingRides();
                }
            } catch (error) {
                console.error('Failed to restore current ride:', error);
            }
        };

        restoreActiveRide();
    }, [driverId, fetchPendingRides]);

    // Connect authenticated socket
    useEffect(() => {
        if (!driverId) return;
        const token = localStorage.getItem('token');
        if (!token) return;

        socket.auth = { token };
        socket.connect();

        const handleConnect = () => {
            socket.emit('join', { id: driverId, role: 'driver', token });
        };

        socket.on('connect', handleConnect);
        if (socket.connected) {
            handleConnect();
        }

        return () => {
            socket.off('connect', handleConnect);
            socket.disconnect();
        };
    }, [driverId]);

    // Track driver geolocation when online
    useEffect(() => {
        if (!driverId || !isOnline) return;
        if (!navigator.geolocation) {
            console.error('Geolocation is not supported by this browser.');
            return;
        }

        const watchId = navigator.geolocation.watchPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                setDriverLocation({ latitude, longitude });
                if (socket.connected) {
                    socket.emit('location-update', { latitude, longitude });
                }
            },
            (error) => {
                console.error('Error getting location:', error);
            }
        );

        return () => {
            navigator.geolocation.clearWatch(watchId);
        };
    }, [driverId, isOnline]);

    // Listen for incoming rides and cancellations
    useEffect(() => {
        const handleNewRide = (ride) => {
            if (!isOnline) return;
            setNewRide(ride);
        };

        const handleRideTaken = ({ rideId }) => {
            setNewRide((prev) => (prev && prev._id === rideId ? null : prev));
        };

        const handleSocketCancel = () => {
            toast.error('The rider cancelled the ride.');
            setCurrentRide(null);
            setNewRide(null);
            setRideStatus(RideStatus.IDLE);
        };

        socket.on('new-ride', handleNewRide);
        socket.on('ride-taken', handleRideTaken);
        socket.on('ride-cancelled', handleSocketCancel);

        return () => {
            socket.off('new-ride', handleNewRide);
            socket.off('ride-taken', handleRideTaken);
            socket.off('ride-cancelled', handleSocketCancel);
        };
    }, [isOnline]);

    const handleToggleOnline = async () => {
        const nextOnline = !isOnline;
        try {
            await api.patch('/drivers/status', { status: nextOnline ? 'online' : 'offline' });
            setIsOnline(nextOnline);
            if (!nextOnline) {
                setNewRide(null);
                toast('You are now offline');
            } else {
                toast.success('You are now online');
                await fetchPendingRides();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update status');
        }
    };

    const handleOpenHistory = async () => {
        try {
            const { data } = await api.get('/rides/history');
            setHistoryData(data.data);
            setHistoryOpen(true);
        } catch {
            toast.error('Failed to load trip history');
        }
    };

    const handleLogout = async () => {
        try {
            await api.post('/drivers/logout');
        } catch {
            // Proceed with local logout even if network fails
        }
        localStorage.removeItem('token');
        socket.disconnect();
        setDriver(null);
        navigate('/driverlogin');
    };

    const handleAcceptRide = async (rideId) => {
        try {
            const response = await api.patch(`/rides/${rideId}/accept`);
            setCurrentRide(response.data.data);
            setNewRide(null);
            setRideStatus(RideStatus.ACCEPTED);
            toast.success('Ride accepted!');
        } catch (error) {
            toast.error(
                error.response?.data?.message || 'Failed to accept the ride. Please try again.'
            );
            setNewRide(null);
        }
    };

    const handleArrived = async () => {
        try {
            const response = await api.patch(`/rides/${currentRide._id}/arrive`);
            setCurrentRide(response.data.data);
            setRideStatus(RideStatus.ARRIVED);
            toast.success('Arrived at pickup location!');
        } catch (error) {
            toast.error(
                error.response?.data?.message || 'Failed to mark arrival. Please try again.'
            );
        }
    };

    const handleStartRide = async (otp) => {
        const response = await api.patch(`/rides/${currentRide._id}/start`, { otp });
        setCurrentRide(response.data.data);
        setRideStatus(RideStatus.ONGOING);
        toast.success('Ride started!');
    };

    const handleCompleteRide = async () => {
        try {
            const response = await api.patch(`/rides/${currentRide._id}/complete`);
            setCurrentRide(response.data.data);
            setRideStatus(RideStatus.COMPLETED);
            toast.success('Ride completed successfully!');
        } catch (error) {
            toast.error('Error completing ride: ' + (error.response?.data?.message || error.message));
        }
    };

    const resetDriverState = () => {
        setCurrentRide(null);
        setNewRide(null);
        setRideStatus(RideStatus.IDLE);
        if (isOnline) {
            fetchPendingRides();
        }
    };

    const handleCancelRide = async () => {
        try {
            await api.patch(`/rides/${currentRide._id}/cancel`, {});
            toast.success('Ride cancelled successfully!');
            resetDriverState();
        } catch (error) {
            toast.error('Error cancelling ride: ' + (error.response?.data?.message || error.message));
        }
    };

    const activeMapRide = currentRide || newRide;

    return (
        <div className="h-screen bg-white relative overflow-hidden">
            {/* Top Driver Control Bar */}
            <div className="fixed top-4 left-4 right-4 z-30 flex items-center justify-between gap-2 bg-white/95 backdrop-blur px-4 py-3 rounded-2xl shadow-lg border border-gray-100">
                <div>
                    <p className="font-bold text-sm text-gray-900 capitalize">
                        {driver?.fullname?.firstname} {driver?.fullname?.lastname}
                    </p>
                    <p className="text-xs text-gray-500 uppercase">
                        {driver?.vehicle?.model} • {driver?.vehicle?.plateNumber}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleToggleOnline}
                        disabled={rideStatus !== RideStatus.IDLE}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                            isOnline
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-200 text-gray-700'
                        } disabled:opacity-60`}
                    >
                        {isOnline ? 'Online' : 'Offline'}
                    </button>
                    <button
                        onClick={handleOpenHistory}
                        className="px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-100 hover:bg-gray-200 transition"
                    >
                        Trips
                    </button>
                    <button
                        onClick={handleLogout}
                        className="px-3 py-1.5 rounded-full text-xs font-semibold bg-red-50 text-red-600 hover:bg-red-100 transition"
                    >
                        Logout
                    </button>
                </div>
            </div>

            <LiveMap
                driverLocation={driverLocation}
                pickup={activeMapRide?.pickupCoordinates}
                destination={activeMapRide?.dropoffCoordinates}
                route={activeMapRide?.routeGeometry}
            />

            {rideStatus === RideStatus.IDLE && !newRide && (
                <div className="fixed bottom-0 left-0 right-0 z-20 bg-white rounded-t-2xl p-6 shadow-2xl text-center">
                    <p className="text-gray-800 text-lg font-semibold">
                        {isOnline ? 'Waiting for nearby ride requests...' : 'You are currently offline'}
                    </p>
                    <p className="text-gray-400 text-sm mt-1">
                        {isOnline
                            ? 'Stay on this screen to receive live ride alerts'
                            : 'Switch to Online to start receiving rides'}
                    </p>
                </div>
            )}

            {newRide && rideStatus === RideStatus.IDLE && (
                <RideRequestPanel
                    ride={newRide}
                    onAccept={() => handleAcceptRide(newRide._id)}
                    onReject={() => setNewRide(null)}
                />
            )}

            {rideStatus === RideStatus.ACCEPTED && (
                <AcceptedRidePanel
                    ride={currentRide}
                    onArrived={handleArrived}
                    onCancel={handleCancelRide}
                />
            )}

            {rideStatus === RideStatus.ARRIVED && (
                <OTPPanel ride={currentRide} onStart={handleStartRide} />
            )}

            {rideStatus === RideStatus.ONGOING && (
                <RideInProgressPanel ride={currentRide} onComplete={handleCompleteRide} />
            )}

            {rideStatus === RideStatus.COMPLETED && (
                <RideCompletedPanel ride={currentRide} onFinish={resetDriverState} />
            )}

            {/* Trip History & Earnings Modal */}
            {historyOpen && (
                <div className="fixed inset-0 z-40 bg-black/40 flex items-end sm:items-center justify-center">
                    <div className="bg-white w-full max-w-md max-h-[80vh] rounded-t-3xl sm:rounded-3xl p-6 overflow-y-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold">Trip History &amp; Earnings</h3>
                            <button
                                onClick={() => setHistoryOpen(false)}
                                className="px-3 py-1 bg-gray-100 rounded-full text-sm font-semibold"
                            >
                                Close
                            </button>
                        </div>

                        <div className="grid grid-cols-2 gap-3 mb-5">
                            <div className="bg-gray-50 p-3 rounded-xl">
                                <p className="text-xs text-gray-500">Completed Trips</p>
                                <p className="text-2xl font-black">{historyData.summary?.completedRides || 0}</p>
                            </div>
                            <div className="bg-green-50 p-3 rounded-xl">
                                <p className="text-xs text-green-700">Total Earnings</p>
                                <p className="text-2xl font-black text-green-800">₹{historyData.summary?.totalAmount || 0}</p>
                            </div>
                        </div>

                        {historyData.rides?.length === 0 ? (
                            <p className="text-center text-gray-400 py-8">No past trips yet.</p>
                        ) : (
                            <div className="space-y-3">
                                {historyData.rides.map((r) => (
                                    <div key={r._id} className="p-3 border rounded-xl text-sm">
                                        <div className="flex justify-between font-semibold">
                                            <span className="capitalize">{r.status}</span>
                                            <span>₹{r.fare}</span>
                                        </div>
                                        <p className="text-gray-600 mt-1 truncate">From: {r.pickup}</p>
                                        <p className="text-gray-600 truncate">To: {r.destination}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default DriverHome;
