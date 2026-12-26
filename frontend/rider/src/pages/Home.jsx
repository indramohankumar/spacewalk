import React, { useState, useEffect, useContext, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Crosshair,
  Search,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  History,
  LayoutDashboard,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import LocationSearchPanel from '../components/LocationSearchPanel';
import VehiclePanel from '../components/VehiclePanel';
import ConfrimRidePanel from '../components/ConfrimRidePanel';
import WaitingForDriverPanel from '../components/WaitingForDriverPanel';
import DriverDetailsPanel from '../components/DriverDetailsPanel';
import LiveMap from '../components/LiveMap';
import Navbar from '../components/Navbar';
import api from '../services/api';
import socket from '../services/socket';
import { AuthContext } from '../context/AuthContext';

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
  const { user } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const [pickup, setPickup] = useState(location.state?.pickup || '');
  const [destination, setDestination] = useState(location.state?.destination || '');
  const [panelOpen, setPanelOpen] = useState(false);
  const [sheetCollapsed, setSheetCollapsed] = useState(false);
  const [suggestedLocations, setSuggestedLocations] = useState([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [activeInput, setActiveInput] = useState('');
  const [fareData, setFareData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [currentRide, setCurrentRide] = useState(null);
  const [ridePhase, setRidePhase] = useState(RidePhase.IDLE);
  const [driverLocation, setDriverLocation] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [locating, setLocating] = useState(false);
  const [paymentState, setPaymentState] = useState('idle');
  const [paymentError, setPaymentError] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyData, setHistoryData] = useState({
    rides: [],
    summary: { completedRides: 0, totalAmount: 0 },
  });

  const userId = user?._id;
  const preferredVehicle = location.state?.preferredVehicle;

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
      toast.success('Captain matched and en route!');
    });
    socket.on('driver-location-update', (loc) => {
      setDriverLocation(loc);
    });
    socket.on('driver-arrived', (ride) => {
      setCurrentRide((prev) => ({ ...prev, ...ride }));
      setRidePhase(RidePhase.ARRIVED);
      toast.success('Your captain has arrived at pickup!');
    });
    socket.on('ride-started', (ride) => {
      setCurrentRide((prev) => ({ ...prev, ...ride }));
      setRidePhase(RidePhase.ONGOING);
      toast.success('Journey started!');
    });
    socket.on('ride-completed', (ride) => {
      setCurrentRide((prev) => ({ ...prev, ...ride }));
      setRidePhase(RidePhase.COMPLETED);
      toast.success('You have arrived at your destination.');
    });
    socket.on('ride-cancelled', () => {
      setCurrentRide(null);
      setDriverLocation(null);
      setRidePhase(RidePhase.IDLE);
      setPaymentState('idle');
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

  const handleDetectCurrentLocation = useCallback(
    (fillPickup = false) => {
      if (!navigator.geolocation) {
        toast.error('Geolocation is not supported in this browser.');
        return;
      }

      setLocating(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ latitude, longitude });

          if (fillPickup) {
            try {
              const res = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
              );
              const json = await res.json();
              const label =
                json?.display_name || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
              setPickup(label);
              setPanelOpen(false);
              toast.success('Current pickup location detected');
            } catch {
              setPickup(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
              setPanelOpen(false);
            }
          }
          setLocating(false);
        },
        () => {
          toast.error('Location permission denied. Enter pickup manually.');
          setLocating(false);
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    },
    []
  );

  // Obtain initial GPS position gently on mount for map centering
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        },
        () => {}
      );
    }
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
    setPaymentState('idle');
    setPaymentError('');
  };

  const handleConfirmRide = async (paymentMethod = 'online') => {
    setPaymentError('');

    if (paymentMethod === 'cash') {
      try {
        setPaymentState('verifying');
        await createRideOnBackend({ paymentMethod: 'cash' });
        toast.success('Ride requested! Searching for nearby captains.');
      } catch (error) {
        setPaymentState('failed');
        const msg = error.response?.data?.message || 'Failed to create ride';
        setPaymentError(msg);
        toast.error(msg);
      }
      return;
    }

    if (!window.Razorpay) {
      setPaymentState('failed');
      setPaymentError('Razorpay checkout script failed to load. Please try Cash or reload.');
      toast.error('Razorpay checkout failed to load.');
      return;
    }

    try {
      setPaymentState('creating_order');
      const { data: order } = await api.post('/payments/create-order', {
        amount: selectedVehicle.fare,
      });

      setPaymentState('awaiting_checkout');
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: 'SPACEWALK',
        description: `${selectedVehicle.type} Ride Payment`,
        order_id: order.id,
        handler: async function (response) {
          try {
            setPaymentState('verifying');
            await api.post('/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            setPaymentState('success');
            await createRideOnBackend({
              paymentMethod: 'online',
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
            });
            toast.success('Payment verified and ride dispatched!');
          } catch (error) {
            setPaymentState('failed');
            const msg = error.response?.data?.message || 'Payment verification failed';
            setPaymentError(msg);
            toast.error(msg);
          }
        },
        theme: { color: '#FFD400' },
        modal: {
          ondismiss: function () {
            setPaymentState('idle');
            toast.error('Payment checkout dismissed');
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', function (response) {
        console.error('Payment failed:', response.error);
        setPaymentState('failed');
        setPaymentError(response.error?.description || 'Transaction declined by gateway.');
        toast.error('Payment failed. Please try again.');
      });
      razorpay.open();
    } catch (error) {
      setPaymentState('failed');
      const msg = error.response?.data?.message || 'Failed to create payment order';
      setPaymentError(msg);
      toast.error(msg);
    }
  };

  const handleVehicleSelect = (vehicle) => {
    setSelectedVehicle(vehicle);
    setPaymentState('idle');
    setPaymentError('');
    setRidePhase(RidePhase.CONFIRMING);
  };

  const handleLocationSelect = (selected) => {
    if (activeInput === 'pickup') {
      setPickup(selected);
    } else {
      setDestination(selected);
    }
    setPanelOpen(false);
  };

  const handleFindRide = async () => {
    if (!pickup || !destination) {
      toast.error('Please enter both pickup and destination');
      return;
    }

    setPanelOpen(false);
    setLoading(true);
    try {
      const { data } = await api.get(
        `/rides/get-fare?pickup=${encodeURIComponent(pickup)}&destination=${encodeURIComponent(
          destination
        )}`
      );
      setFareData(data.data);
      if (preferredVehicle && data.data?.vehicles) {
        const match = data.data.vehicles.find((v) => v.type === preferredVehicle);
        if (match) setSelectedVehicle(match);
      }
      setRidePhase(RidePhase.SEARCHING);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not get fare estimate. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchSuggestedLocations = async () => {
      const query = activeInput === 'pickup' ? pickup : destination;
      if (!query.trim() || !panelOpen) {
        setSuggestedLocations([]);
        return;
      }
      setSuggestionsLoading(true);
      try {
        const { data } = await api.get(`/maps/suggestions?input=${encodeURIComponent(query)}`);
        setSuggestedLocations(data.suggestions || []);
      } catch (error) {
        console.error('Error fetching suggested locations:', error);
      } finally {
        setSuggestionsLoading(false);
      }
    };

    const timerId = setTimeout(fetchSuggestedLocations, 450);
    return () => clearTimeout(timerId);
  }, [pickup, destination, activeInput, panelOpen]);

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
      setPaymentState('idle');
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

  const resetToIdle = () => {
    setCurrentRide(null);
    setDriverLocation(null);
    setRidePhase(RidePhase.IDLE);
    setPickup('');
    setDestination('');
    setFareData(null);
    setSelectedVehicle(null);
    setPaymentState('idle');
    setPaymentError('');
  };

  const activeDistance = currentRide?.distance ?? fareData?.distance;
  const activeDuration = currentRide?.duration ?? fareData?.duration;
  const activeStatusLabel =
    ridePhase === RidePhase.WAITING
      ? 'Dispatching'
      : ridePhase === RidePhase.ACCEPTED
      ? 'Captain En Route'
      : ridePhase === RidePhase.ARRIVED
      ? 'At Pickup'
      : ridePhase === RidePhase.ONGOING
      ? 'En Route'
      : ridePhase === RidePhase.SEARCHING
      ? 'Route Ready'
      : null;

  return (
    <div className="h-screen w-screen relative overflow-hidden bg-[#080808] text-white">
      <Navbar />

      {/* Full-Screen Dark Interactive Map */}
      <div className="absolute inset-0 pt-16">
        <LiveMap
          pickup={currentRide?.pickupCoordinates || fareData?.pickupCoordinates}
          destination={currentRide?.dropoffCoordinates || fareData?.dropoffCoordinates}
          route={currentRide?.routeGeometry || fareData?.routeGeometry}
          driverLocation={driverLocation}
          userLocation={userLocation}
          onLocateMe={() => handleDetectCurrentLocation(ridePhase === RidePhase.IDLE)}
          locating={locating}
          distanceKm={activeDistance}
          etaMinutes={activeDuration}
          statusLabel={activeStatusLabel}
        />
      </div>

      {/* Responsive Command Dock: Left Side Panel on Desktop, Bottom Sheet on Mobile */}
      <div
        className={`fixed z-30 left-0 right-0 bottom-0 lg:left-5 lg:top-20 lg:bottom-5 lg:right-auto lg:w-[408px] flex flex-col transition-all duration-300 ${
          sheetCollapsed ? 'h-16 lg:h-auto' : 'max-h-[80vh] lg:max-h-full'
        }`}
      >
        <div className="neo-glass rounded-t-2xl lg:rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden h-full lg:h-auto lg:max-h-full border border-[#252525]">
          {/* Mobile Collapse Handle + Quick Header */}
          <div className="px-5 py-3.5 border-b border-[#252525] flex items-center justify-between bg-[#080808]/60 shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[#FFD400]" />
              <span className="text-[11px] font-display font-bold uppercase tracking-[0.2em] text-white">
                {ridePhase === RidePhase.IDLE
                  ? 'Command Dispatch'
                  : ridePhase === RidePhase.SEARCHING
                  ? 'Select Fleet'
                  : ridePhase === RidePhase.CONFIRMING
                  ? 'Confirm & Pay'
                  : 'Live Telemetry'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleOpenHistory}
                title="Recent Rides"
                className="px-2.5 py-1 rounded-lg bg-[#171717] border border-[#252525] hover:border-[#FFD400]/50 text-[11px] font-medium text-[#929292] hover:text-white inline-flex items-center gap-1.5 transition"
              >
                <History className="w-3.5 h-3.5 text-[#FFD400]" />
                Rides
              </button>
              <Link
                to="/dashboard"
                title="Rider Dashboard"
                className="p-1.5 rounded-lg bg-[#171717] border border-[#252525] hover:border-[#FFD400]/50 text-[#929292] hover:text-white transition"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => setSheetCollapsed((c) => !c)}
                className="lg:hidden p-1.5 rounded-lg bg-[#171717] border border-[#252525] text-[#929292]"
                aria-label="Toggle booking sheet"
              >
                {sheetCollapsed ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Scrollable Body */}
          {!sheetCollapsed && (
            <div className="p-5 overflow-y-auto flex-1">
              {/* PHASE: IDLE (Pickup & Destination) */}
              {ridePhase === RidePhase.IDLE && (
                <div className="space-y-4">
                  <div>
                    <h1 className="font-display text-2xl font-bold text-white">
                      Where to, <span className="text-[#FFD400] capitalize">{user?.fullname?.firstname || 'Rider'}</span>?
                    </h1>
                    <p className="text-xs text-[#929292] mt-1">
                      Set pickup and dropoff to compute live route &amp; instant fares.
                    </p>
                  </div>

                  {/* Connected Inputs */}
                  <div className="relative space-y-3">
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#FFD400]" />
                      <input
                        type="text"
                        placeholder="Enter pickup location"
                        value={pickup}
                        onChange={(e) => setPickup(e.target.value)}
                        onFocus={() => {
                          setPanelOpen(true);
                          setActiveInput('pickup');
                        }}
                        className="w-full bg-[#171717] border border-[#252525] focus:border-[#FFD400] rounded-xl pl-9 pr-11 py-3.5 text-sm text-white placeholder-[#6d6d6d] outline-none transition"
                      />
                      <button
                        type="button"
                        onClick={() => handleDetectCurrentLocation(true)}
                        disabled={locating}
                        title="Use current GPS location"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-[#111111] border border-[#252525] text-[#FFD400] hover:bg-[#FFD400] hover:text-[#080808] transition disabled:opacity-50"
                      >
                        {locating ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Crosshair className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-sm bg-white" />
                      <input
                        type="text"
                        placeholder="Enter destination"
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        onFocus={() => {
                          setPanelOpen(true);
                          setActiveInput('destination');
                        }}
                        className="w-full bg-[#171717] border border-[#252525] focus:border-[#FFD400] rounded-xl pl-9 pr-4 py-3.5 text-sm text-white placeholder-[#6d6d6d] outline-none transition"
                      />
                    </div>
                  </div>

                  {panelOpen && (
                    <LocationSearchPanel
                      suggestedLocations={suggestedLocations}
                      loading={suggestionsLoading}
                      activeInput={activeInput}
                      onLocationSelect={handleLocationSelect}
                    />
                  )}

                  <button
                    type="button"
                    onClick={handleFindRide}
                    disabled={loading}
                    className="neo-btn-yellow w-full py-3.5 rounded-xl font-display font-bold text-xs sm:text-sm uppercase tracking-[0.16em] flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Calculating Route...
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4" />
                        Find Available Rides
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* PHASE: SEARCHING (Vehicle Selection) */}
              {ridePhase === RidePhase.SEARCHING && fareData && (
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setRidePhase(RidePhase.IDLE);
                      setFareData(null);
                    }}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#171717] border border-[#252525] text-xs font-medium text-[#929292] hover:text-white transition"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Edit Locations
                  </button>
                  <VehiclePanel
                    fareData={fareData}
                    selectedVehicle={selectedVehicle}
                    onVehicleSelect={handleVehicleSelect}
                  />
                </div>
              )}

              {/* PHASE: CONFIRMING & PAYMENT */}
              {ridePhase === RidePhase.CONFIRMING && selectedVehicle && (
                <ConfrimRidePanel
                  vehicle={selectedVehicle}
                  pickup={pickup}
                  destination={destination}
                  fareData={fareData}
                  onBack={() => setRidePhase(RidePhase.SEARCHING)}
                  onConfirm={handleConfirmRide}
                  paymentState={paymentState}
                  paymentError={paymentError}
                  onResetPaymentState={() => {
                    setPaymentState('idle');
                    setPaymentError('');
                  }}
                />
              )}

              {/* PHASE: WAITING */}
              {ridePhase === RidePhase.WAITING && (
                <WaitingForDriverPanel ride={currentRide} onCancel={handleCancelRide} />
              )}

              {/* PHASE: ACCEPTED / ARRIVED / ONGOING */}
              {(ridePhase === RidePhase.ACCEPTED ||
                ridePhase === RidePhase.ARRIVED ||
                ridePhase === RidePhase.ONGOING) &&
                currentRide && (
                  <DriverDetailsPanel
                    ride={currentRide}
                    phase={ridePhase}
                    onCancel={handleCancelRide}
                  />
                )}

              {/* PHASE: COMPLETED */}
              {ridePhase === RidePhase.COMPLETED && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-4 flex flex-col items-center"
                >
                  <div className="w-16 h-16 rounded-2xl bg-[#FFD400]/15 border border-[#FFD400] flex items-center justify-center neo-glow-yellow mb-4">
                    <CheckCircle2 className="w-8 h-8 text-[#FFD400]" />
                  </div>
                  <span className="text-[10px] font-display uppercase tracking-[0.22em] text-[#FFD400]">
                    Arrival Confirmed
                  </span>
                  <h3 className="font-display text-2xl font-bold text-white mt-1">
                    Journey Completed
                  </h3>
                  {currentRide && (
                    <div className="w-full mt-4 p-4 rounded-xl bg-[#111111] border border-[#252525] space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[#929292]">Total Fare</span>
                        <span className="font-display text-lg font-bold text-[#FFD400]">
                          ₹{currentRide.fare}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#929292]">Payment</span>
                        <span className="capitalize text-white font-medium">
                          {currentRide.paymentMethod || 'online'} •{' '}
                          <span className="text-emerald-400">
                            {currentRide.paymentStatus || 'paid'}
                          </span>
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3 w-full mt-5">
                    <button
                      type="button"
                      onClick={() => navigate('/dashboard')}
                      className="py-3 rounded-xl bg-[#171717] border border-[#252525] hover:border-[#FFD400]/50 text-xs font-display font-semibold uppercase tracking-wider text-white transition"
                    >
                      Dashboard
                    </button>
                    <button
                      type="button"
                      onClick={resetToIdle}
                      className="neo-btn-yellow py-3 rounded-xl text-xs font-display font-bold uppercase tracking-wider flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Book Again
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Quick Ride History Drawer Modal */}
      <AnimatePresence>
        {historyOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              className="w-full max-w-lg max-h-[82vh] bg-[#111111] border border-[#252525] rounded-t-2xl sm:rounded-2xl p-6 flex flex-col"
            >
              <div className="flex justify-between items-center pb-4 border-b border-[#252525]">
                <div>
                  <span className="text-[10px] font-display uppercase tracking-[0.2em] text-[#FFD400]">
                    Trip Log
                  </span>
                  <h3 className="font-display text-xl font-bold text-white">Your Recent Rides</h3>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to="/dashboard"
                    className="px-3 py-1.5 rounded-lg bg-[#171717] border border-[#252525] text-xs font-medium text-[#FFD400] hover:border-[#FFD400]/60 transition"
                  >
                    Full Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={() => setHistoryOpen(false)}
                    className="px-3 py-1.5 rounded-lg bg-[#171717] border border-[#252525] text-xs font-medium text-[#929292] hover:text-white transition"
                  >
                    Close
                  </button>
                </div>
              </div>

              <div className="mt-4 overflow-y-auto space-y-3 pr-1">
                {historyData.rides?.length === 0 ? (
                  <p className="text-center text-sm text-[#929292] py-10">No past rides yet.</p>
                ) : (
                  historyData.rides.map((r) => (
                    <div
                      key={r._id}
                      className="p-4 rounded-xl bg-[#080808] border border-[#252525] text-xs space-y-1.5"
                    >
                      <div className="flex justify-between items-center font-display font-bold">
                        <span className="capitalize text-white">
                          {r.vehicleType || 'UberGo'} •{' '}
                          <span
                            className={
                              r.status === 'completed' ? 'text-emerald-400' : 'text-red-400'
                            }
                          >
                            {r.status}
                          </span>
                        </span>
                        <span className="text-base text-[#FFD400]">₹{r.fare}</span>
                      </div>
                      <p className="text-[#929292] truncate">From: {r.pickup}</p>
                      <p className="text-[#929292] truncate">To: {r.destination}</p>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Home;
