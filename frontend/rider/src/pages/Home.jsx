import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import LocationSearchPanel from '../components/LocationSearchPanel';
import api from '../services/api';
import VehiclePanel from '../components/VehiclePanel';
import ConfrimRidePanel from './../components/ConfrimRidePanel';
import WaitingForDriverPanel from '../components/WaitingForDriverPanel';
import DriverDetailsPanel from '../components/DriverDetailsPanel';
import LiveMap from '../components/LiveMap';
import socket from '../services/socket';
import { AuthContext } from './../context/AuthContext';
import { toast } from 'react-hot-toast';

const RidePhase = {
    IDLE: 'idle',
    SEARCHING: 'searching',
    CONFIRMING: 'confirming',
    WAITING: 'waiting',
    ACCEPTED: 'accepted',
    ARRIVED: 'arrived',
    ONGOING: 'ongoing',
    COMPLETED: 'completed',
};

const statusToPhase = (status) => {
    switch (status) {
        case 'requested':
            return RidePhase.WAITING;
        case 'accepted':
            return RidePhase.ACCEPTED;
        case 'arrived':
            return RidePhase.ARRIVED;
        case 'ongoing':
            return RidePhase.ONGOING;
        default:
            return RidePhase.IDLE;
    }
};

function Home() {
    const { user, setUser } = useContext(AuthContext);
    const navigate = useNavigate();

    const [pickup, setPickup] = useState('');
    const [destination, setDestination] = useState('');
    const [panelOpen, setPanelOpen] = useState(false);
    const [suggestedLocations, setSuggestedLocations] = useState([]);
    const [activeInput, setActiveInput] = useState('');
    const [fareData, setFareData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [selectedVehicle, setSelectedVehicle] = useState(null);
    const [currentRide, setCurrentRide] = useState(null);
    const [ridePhase, setRidePhase] = useState(RidePhase.IDLE);
    const [driverLocation, setDriverLocation] = useState(null);
    const [historyOpen, setHistoryOpen] = useState(false);
    const [historyData, setHistoryData] = useState({ rides: [], summary: { completedRides: 0, totalAmount: 0 } });

    const userId = user?._id;

    // Restore active ride on mount / page refresh
    useEffect(() => {
        if (!userId) return;

        const restoreCurrentRide = async () => {
            try {
                const { data } = await api.get('/rides/current');
                const ride = data?.data;
                if (ride) {
                    setCurrentRide(ride);
                    setRidePhase(statusToPhase(ride.status));
                }
            } catch (error) {
                console.error('Failed to restore current ride:', error);
            }
        };

        restoreCurrentRide();
    }, [userId]);

    // Connect authenticated socket
    useEffect(() => {
        if (!userId) return;
        const token = localStorage.getItem('token');
        if (!token) return;

        socket.auth = { token };
        socket.connect();

        const handleConnect = () => {
            socket.emit('join', { id: userId, role: 'user', token });
        };

        socket.on('connect', handleConnect);
        if (socket.connected) {
            handleConnect();
        }

        return () => {
            socket.off('connect', handleConnect);
            socket.disconnect();
        };
    }, [userId]);

    useEffect(() => {
        socket.on('ride-accepted', (ride) => {
            setCurrentRide((prev) => ({ ...prev, ...ride }));
            setRidePhase(RidePhase.ACCEPTED);
        });
        socket.on('driver-location-update', (location) => {
            setDriverLocation(location);
        });
        socket.on('driver-arrived', (ride) => {
            setCurrentRide((prev) => ({ ...prev, ...ride }));
            setRidePhase(RidePhase.ARRIVED);
            toast.success('Your driver has arrived!');
        });
        socket.on('ride-started', (ride) => {
            setCurrentRide((prev) => ({ ...prev, ...ride }));
            setRidePhase(RidePhase.ONGOING);
            toast.success('Your ride has started!');
        });
        socket.on('ride-completed', (ride) => {
            setCurrentRide((prev) => ({ ...prev, ...ride }));
            setRidePhase(RidePhase.COMPLETED);
        });
        socket.on('ride-cancelled', () => {
            setCurrentRide(null);
            setDriverLocation(null);
            setRidePhase(RidePhase.IDLE);
            toast.error('Your ride has been cancelled.');
        });

        return () => {
            socket.off('ride-accepted');
            socket.off('driver-location-update');
            socket.off('driver-arrived');
            socket.off('ride-started');
            socket.off('ride-completed');
            socket.off('ride-cancelled');
        };
    }, []);

    const createRideOnBackend = async ({ paymentMethod, razorpayOrderId, razorpayPaymentId } = {}) => {
        const rideRes = await api.post('/rides/create', {
            pickupLocation: pickup,
            dropoffLocation: destination,
            vehicleType: selectedVehicle.type || 'UberGo',
            paymentMethod,
            razorpayOrderId,
            razorpayPaymentId,
        });
        setCurrentRide(rideRes.data.data);
        setRidePhase(RidePhase.WAITING);
    };

    const handleConfirmRide = async (paymentMethod = 'online') => {
        if (paymentMethod === 'cash') {
            try {
                await createRideOnBackend({ paymentMethod: 'cash' });
                toast.success('Ride requested! Searching for nearby drivers.');
            } catch (error) {
                toast.error(error.response?.data?.message || 'Failed to create ride');
            }
            return;
        }

        if (!window.Razorpay) {
            toast.error('Razorpay checkout failed to load. Please try Cash or reload.');
            return;
        }

        try {
            const { data: order } = await api.post('/payments/create-order', {
                amount: selectedVehicle.fare,
            });

            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: order.amount,
                currency: order.currency,
                name: 'Uber Clone',
                description: `${selectedVehicle.type} Ride Payment`,
                order_id: order.id,
                handler: async function (response) {
                    try {
                        await api.post('/payments/verify', {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                        });

                        await createRideOnBackend({
                            paymentMethod: 'online',
                            razorpayOrderId: response.razorpay_order_id,
                            razorpayPaymentId: response.razorpay_payment_id,
                        });
                        toast.success('Payment Successful and Ride Created!');
                    } catch (error) {
                        toast.error(error.response?.data?.message || 'Payment verification failed');
                    }
                },
                theme: { color: '#000000' },
                modal: {
                    ondismiss: function () {
                        toast.error('Payment cancelled');
                    },
                },
            };

            const razorpay = new window.Razorpay(options);
            razorpay.on('payment.failed', function (response) {
                console.error('Payment failed:', response.error);
                toast.error('Payment failed. Please try again.');
            });
            razorpay.open();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create payment order');
        }
    };

    const handleVehicleSelect = (vehicle) => {
        setSelectedVehicle(vehicle);
        setRidePhase(RidePhase.CONFIRMING);
    };

    const handleLocationSelect = (location) => {
        if (activeInput === 'pickup') {
            setPickup(location);
        } else {
            setDestination(location);
        }
        setPanelOpen(false);
    };

    const handleFindRide = async () => {
        if (!pickup || !destination) {
            toast.error('Please enter pickup and destination');
            return;
        }

        setPanelOpen(false);
        setLoading(true);
        try {
            const { data } = await api.get(
                `/rides/get-fare?pickup=${encodeURIComponent(pickup)}&destination=${encodeURIComponent(destination)}`
            );
            setFareData(data.data);
            setRidePhase(RidePhase.SEARCHING);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Could not get fare estimate. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const fetchSuggestedLocations = async () => {
            const query = activeInput === 'pickup' ? pickup : destination;
            if (!query.trim()) {
                setSuggestedLocations([]);
                return;
            }
            try {
                const { data } = await api.get(`/maps/suggestions?input=${encodeURIComponent(query)}`);
                setSuggestedLocations(data.suggestions);
            } catch (error) {
                console.error('Error fetching suggested locations:', error);
            }
        };

        const timerId = setTimeout(fetchSuggestedLocations, 500);
        return () => clearTimeout(timerId);
    }, [pickup, destination, activeInput]);

    const handleCancelRide = async () => {
        try {
            await api.patch(`/rides/${currentRide._id}/cancel`, {});
            setCurrentRide(null);
            setDriverLocation(null);
            setRidePhase(RidePhase.IDLE);
            setPickup('');
            setDestination('');
            setFareData(null);
            setSelectedVehicle(null);
            toast.success('Ride cancelled successfully');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Could not cancel ride. Please try again.');
        }
    };

    const handleOpenHistory = async () => {
        try {
            const { data } = await api.get('/rides/history');
            setHistoryData(data.data);
            setHistoryOpen(true);
        } catch {
            toast.error('Failed to load ride history');
        }
    };

    const handleLogout = async () => {
        try {
            await api.post('/users/logout');
        } catch {
            // Proceed locally
        }
        localStorage.removeItem('token');
        socket.disconnect();
        setUser(null);
        navigate('/login');
    };

    return (
        <div className="h-screen relative overflow-hidden">
            {/* Top Rider Control Bar */}
            <div className="fixed top-4 left-4 right-4 z-30 flex items-center justify-between gap-2 bg-white/95 backdrop-blur px-4 py-3 rounded-2xl shadow-lg border border-gray-100">
                <div>
                    <p className="font-bold text-sm text-gray-900">UBER</p>
                    <p className="text-xs text-gray-500 capitalize">
                        Hi, {user?.fullname?.firstname || 'Rider'}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleOpenHistory}
                        className="px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-100 hover:bg-gray-200 transition"
                    >
                        Rides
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
                pickup={currentRide?.pickupCoordinates || fareData?.pickupCoordinates}
                destination={currentRide?.dropoffCoordinates || fareData?.dropoffCoordinates}
                route={currentRide?.routeGeometry || fareData?.routeGeometry}
                driverLocation={driverLocation}
            />

            <div
                className={`absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl p-6 transition-all duration-300 z-20 ${
                    panelOpen ? 'h-[70%] overflow-y-auto' : 'h-auto'
                }`}
            >
                {ridePhase === RidePhase.IDLE && (
                    <>
                        <h2 className="text-2xl font-semibold">Where to?</h2>

                        <div className="mt-6">
                            <input
                                type="text"
                                placeholder="Enter pickup location"
                                value={pickup}
                                onChange={(e) => setPickup(e.target.value)}
                                onFocus={() => {
                                    setPanelOpen(true);
                                    setActiveInput('pickup');
                                }}
                                className="w-full bg-gray-100 rounded-lg px-4 py-3"
                            />
                        </div>

                        <div className="mt-4">
                            <input
                                type="text"
                                placeholder="Where to?"
                                value={destination}
                                onChange={(e) => setDestination(e.target.value)}
                                onFocus={() => {
                                    setPanelOpen(true);
                                    setActiveInput('destination');
                                }}
                                className="w-full bg-gray-200 rounded-lg px-4 py-3"
                            />
                        </div>

                        <button
                            onClick={handleFindRide}
                            disabled={loading}
                            className="w-full bg-black text-white rounded-lg py-3 mt-6 font-semibold hover:bg-gray-900 transition disabled:bg-gray-400"
                        >
                            {loading ? 'Finding rides...' : 'Find Ride'}
                        </button>
                    </>
                )}

                {panelOpen && ridePhase === RidePhase.IDLE && (
                    <LocationSearchPanel
                        suggestedLocations={suggestedLocations}
                        activeInput={activeInput}
                        onLocationSelect={handleLocationSelect}
                    />
                )}

                {ridePhase === RidePhase.SEARCHING && fareData && (
                    <div>
                        <button
                            onClick={() => {
                                setRidePhase(RidePhase.IDLE);
                                setFareData(null);
                            }}
                            className="text-sm text-gray-500 font-medium mb-2 hover:text-black"
                        >
                            ← Change locations
                        </button>
                        <VehiclePanel fareData={fareData} onVehicleSelect={handleVehicleSelect} />
                    </div>
                )}

                {ridePhase === RidePhase.CONFIRMING && selectedVehicle && (
                    <ConfrimRidePanel
                        vehicle={selectedVehicle}
                        pickup={pickup}
                        destination={destination}
                        fareData={fareData}
                        onBack={() => setRidePhase(RidePhase.SEARCHING)}
                        onConfirm={handleConfirmRide}
                    />
                )}

                {ridePhase === RidePhase.WAITING && (
                    <WaitingForDriverPanel ride={currentRide} onCancel={handleCancelRide} />
                )}

                {ridePhase === RidePhase.ACCEPTED && currentRide && (
                    <DriverDetailsPanel ride={currentRide} onCancel={handleCancelRide} />
                )}

                {ridePhase === RidePhase.ARRIVED && (
                    <div className="text-center py-6">
                        <div className="text-4xl mb-3">📍</div>
                        <h3 className="text-xl font-bold">Driver has arrived!</h3>
                        <p className="text-gray-500 mt-2">Meet your driver at the pickup point</p>
                        <p className="text-gray-400 text-sm mt-1">
                            Share this OTP with the driver to start the ride:
                        </p>
                        {currentRide?.otp && (
                            <div className="mt-4 text-4xl font-black tracking-widest text-green-600 bg-green-50 py-3 rounded-xl border border-green-200">
                                {currentRide.otp}
                            </div>
                        )}
                        <button
                            onClick={handleCancelRide}
                            className="w-full bg-red-100 text-red-600 rounded-lg py-3 font-semibold hover:bg-red-200 transition mt-6"
                        >
                            Cancel Ride
                        </button>
                    </div>
                )}

                {ridePhase === RidePhase.ONGOING && (
                    <div className="text-center py-6">
                        <div className="text-4xl mb-3">🚗</div>
                        <h3 className="text-xl font-bold">Ride in progress</h3>
                        <p className="text-gray-500 mt-2">Sit back and enjoy your ride</p>
                        {currentRide && (
                            <p className="text-gray-400 text-sm mt-1">
                                Heading to: {currentRide.destination}
                            </p>
                        )}
                    </div>
                )}

                {ridePhase === RidePhase.COMPLETED && (
                    <div className="text-center py-6">
                        <div className="text-4xl mb-3">✅</div>
                        <h3 className="text-xl font-bold">Ride Completed!</h3>
                        {currentRide && <p className="text-2xl font-black mt-2">₹{currentRide.fare}</p>}
                        <button
                            onClick={() => {
                                setCurrentRide(null);
                                setDriverLocation(null);
                                setRidePhase(RidePhase.IDLE);
                                setPickup('');
                                setDestination('');
                                setFareData(null);
                                setSelectedVehicle(null);
                            }}
                            className="w-full bg-black text-white rounded-lg py-3 mt-6 font-semibold hover:bg-gray-900 transition"
                        >
                            Book Another Ride
                        </button>
                    </div>
                )}
            </div>

            {/* Ride History Modal */}
            {historyOpen && (
                <div className="fixed inset-0 z-40 bg-black/40 flex items-end sm:items-center justify-center">
                    <div className="bg-white w-full max-w-md max-h-[80vh] rounded-t-3xl sm:rounded-3xl p-6 overflow-y-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold">Your Rides</h3>
                            <button
                                onClick={() => setHistoryOpen(false)}
                                className="px-3 py-1 bg-gray-100 rounded-full text-sm font-semibold"
                            >
                                Close
                            </button>
                        </div>

                        {historyData.rides?.length === 0 ? (
                            <p className="text-center text-gray-400 py-8">No past rides yet.</p>
                        ) : (
                            <div className="space-y-3">
                                {historyData.rides.map((r) => (
                                    <div key={r._id} className="p-3 border rounded-xl text-sm">
                                        <div className="flex justify-between font-semibold">
                                            <span className="capitalize">
                                                {r.vehicleType || 'UberGo'} • {r.status}
                                            </span>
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

export default Home;
