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
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import LocationSearchPanel from '../components/LocationSearchPanel';
import VehiclePanel from '../components/VehiclePanel';
import ConfrimRidePanel from '../components/ConfrimRidePanel';
import WaitingForDriverPanel from '../components/WaitingForDriverPanel';
import DriverDetailsPanel from '../components/DriverDetailsPanel';
import LiveMap from '../components/LiveMap';
import Navbar from '../components/Navbar';
import { BrandLogo } from '../components/AutomotiveArt';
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
      setSheetCollapsed(false);
      toast.success('Driver is on the way!');
    });
    socket.on('driver-location-update', (loc) => {
      setDriverLocation(loc);
    });
    socket.on('driver-arrived', (ride) => {
      setCurrentRide((prev) => ({ ...prev, ...ride }));
      setRidePhase(RidePhase.ARRIVED);
      setSheetCollapsed(false);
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
      setSheetCollapsed(false);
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

  const handleDetectCurrentLocation = useCallback((fillPickup = false) => {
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
  }, []);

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
        toast.success('Ride requested! Searching for nearby drivers.');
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
        name: 'Space Walk',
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
            toast.success('Payment verified and ride requested!');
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
      ? 'Finding driver'
      : ridePhase === RidePhase.ACCEPTED
      ? 'Driver en route'
      : ridePhase === RidePhase.ARRIVED
      ? 'Driver arrived'
      : ridePhase === RidePhase.ONGOING
      ? 'On trip'
      : ridePhase === RidePhase.SEARCHING
      ? 'Route ready'
      : null;

  const sheetTitle =
    ridePhase === RidePhase.IDLE
      ? 'Request a ride'
      : ridePhase === RidePhase.SEARCHING
      ? 'Choose a ride'
      : ridePhase === RidePhase.CONFIRMING
      ? 'Confirm your ride'
      : ridePhase === RidePhase.WAITING
      ? 'Finding a driver'
      : ridePhase === RidePhase.COMPLETED
      ? 'Trip completed'
      : 'Live trip';

  return (
    <div className="h-dvh-screen w-screen relative overflow-hidden bg-[#080808] text-white">
      {/* Desktop Navbar; on Mobile we use a super-clean floating overlay header so the map gets maximum room */}
      <div className="hidden lg:block">
        <Navbar />
      </div>

      {/* Mobile Floating Top Bar */}
      <div className="lg:hidden fixed top-3 left-3 right-3 z-30 flex items-center justify-between gap-2 pointer-events-none">
        <Link
          to="/"
          className="pointer-events-auto h-10 px-3 rounded-full bg-[#111111]/90 backdrop-blur-md border border-white/15 flex items-center gap-2 shadow-xl"
        >
          <BrandLogo size="sm" />
        </Link>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={handleOpenHistory}
            className="h-10 px-3.5 rounded-full bg-[#111111]/90 backdrop-blur-md border border-white/15 text-xs font-medium text-white inline-flex items-center gap-1.5 shadow-xl"
          >
            <History className="w-3.5 h-3.5 text-[#FFD400]" />
            Rides
          </button>
          <Link
            to="/dashboard"
            aria-label="Rider dashboard"
            className="w-10 h-10 rounded-full bg-[#111111]/90 backdrop-blur-md border border-white/15 flex items-center justify-center text-white shadow-xl"
          >
            <LayoutDashboard className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Full-Screen Dark Interactive Map */}
      <div className="absolute inset-0 lg:pt-16">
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

      {/* Responsive Booking Dock: Left Side Panel on Desktop, Uber-style Bottom Sheet on Mobile */}
      <div
        className={`fixed z-30 left-0 right-0 bottom-0 lg:left-5 lg:top-20 lg:bottom-5 lg:right-auto lg:w-[400px] flex flex-col transition-all duration-300 ${
          sheetCollapsed
            ? 'h-auto'
            : panelOpen && ridePhase === RidePhase.IDLE
            ? 'max-h-[84dvh] lg:max-h-full'
            : 'max-h-[72dvh] lg:max-h-full'
        }`}
      >
        <div className="bg-[#111111]/95 backdrop-blur-xl rounded-t-3xl lg:rounded-2xl shadow-[0_-12px_40px_rgba(0,0,0,0.85)] lg:shadow-[0_24px_60px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden h-full lg:h-auto lg:max-h-full border-t lg:border border-white/10">
          {/* Mobile Drag Handle + Sheet Header */}
          <div
            onClick={() => {
              if (window.innerWidth < 1024) setSheetCollapsed((c) => !c);
            }}
            className="px-5 pt-2.5 pb-3 border-b border-white/[0.08] flex flex-col gap-2 cursor-pointer lg:cursor-default shrink-0"
          >
            <div className="w-10 h-1 rounded-full bg-white/25 mx-auto lg:hidden" />
            <div className="flex items-center justify-between">
              <span className="font-display font-semibold text-sm text-white">
                {sheetTitle}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenHistory();
                  }}
                  className="hidden lg:inline-flex px-2.5 py-1 rounded-lg bg-[#181818] border border-white/10 hover:border-white/25 text-xs font-medium text-[#b5b5b5] hover:text-white items-center gap-1.5 transition"
                >
                  <History className="w-3.5 h-3.5 text-[#FFD400]" />
                  Rides
                </button>
                <Link
                  to="/dashboard"
                  onClick={(e) => e.stopPropagation()}
                  title="My trips & account"
                  className="hidden lg:inline-flex p-1.5 rounded-lg bg-[#181818] border border-white/10 hover:border-white/25 text-[#b5b5b5] hover:text-white transition"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSheetCollapsed((c) => !c);
                  }}
                  className="lg:hidden p-1 rounded-lg text-[#929292]"
                  aria-label="Toggle booking sheet"
                >
                  {sheetCollapsed ? (
                    <ChevronUp className="w-5 h-5" />
                  ) : (
                    <ChevronDown className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Sheet Content */}
          {!sheetCollapsed && (
            <div className="p-4 sm:p-5 pb-safe overflow-y-auto flex-1">
              {/* IDLE */}
              {ridePhase === RidePhase.IDLE && (
                <div className="space-y-3.5">
                  <div className="space-y-2.5">
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#FFD400]" />
                      <input
                        type="text"
                        placeholder="Pickup location"
                        value={pickup}
                        onChange={(e) => setPickup(e.target.value)}
                        onFocus={() => {
                          setPanelOpen(true);
                          setActiveInput('pickup');
                        }}
                        className="w-full h-12 bg-[#1a1a1a] border border-white/10 focus:border-[#FFD400] rounded-xl pl-9 pr-12 text-sm text-white placeholder-[#7a7a7a] outline-none transition"
                      />
                      <button
                        type="button"
                        onClick={() => handleDetectCurrentLocation(true)}
                        disabled={locating}
                        title="Use current GPS location"
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg bg-[#111111] border border-white/10 text-[#FFD400] hover:bg-[#FFD400] hover:text-[#080808] flex items-center justify-center transition disabled:opacity-50"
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
                        placeholder="Where to?"
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        onFocus={() => {
                          setPanelOpen(true);
                          setActiveInput('destination');
                        }}
                        className="w-full h-12 bg-[#1a1a1a] border border-white/10 focus:border-[#FFD400] rounded-xl pl-9 pr-4 text-sm text-white placeholder-[#7a7a7a] outline-none transition"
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
                    className="bg-[#FFD400] hover:bg-[#ffe03d] active:scale-[0.99] text-[#080808] w-full h-12 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Calculating route...
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4" />
                        See prices
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* SEARCHING */}
              {ridePhase === RidePhase.SEARCHING && fareData && (
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setRidePhase(RidePhase.IDLE);
                      setFareData(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#929292] hover:text-white transition mb-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Change locations
                  </button>
                  <VehiclePanel
                    fareData={fareData}
                    selectedVehicle={selectedVehicle}
                    onVehicleSelect={handleVehicleSelect}
                  />
                </div>
              )}

              {/* CONFIRMING */}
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

              {/* WAITING */}
              {ridePhase === RidePhase.WAITING && (
                <WaitingForDriverPanel ride={currentRide} onCancel={handleCancelRide} />
              )}

              {/* ACCEPTED / ARRIVED / ONGOING */}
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

              {/* COMPLETED */}
              {ridePhase === RidePhase.COMPLETED && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-3 flex flex-col items-center"
                >
                  <div className="w-14 h-14 rounded-2xl bg-[#FFD400]/15 border border-[#FFD400]/60 flex items-center justify-center mb-3">
                    <CheckCircle2 className="w-7 h-7 text-[#FFD400]" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white">
                    You&apos;ve arrived
                  </h3>
                  {currentRide && (
                    <div className="w-full mt-4 p-4 rounded-xl bg-[#080808] border border-white/10 space-y-2 text-xs">
                      <div className="flex justify-between items-center">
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

                  <div className="grid grid-cols-2 gap-3 w-full mt-4">
                    <button
                      type="button"
                      onClick={() => navigate('/dashboard')}
                      className="h-12 rounded-xl bg-[#1a1a1a] border border-white/10 text-xs font-semibold text-white transition"
                    >
                      My trips
                    </button>
                    <button
                      type="button"
                      onClick={resetToIdle}
                      className="bg-[#FFD400] text-[#080808] h-12 rounded-xl text-xs font-bold"
                    >
                      Book again
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Quick Ride History Modal */}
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
              className="w-full max-w-lg max-h-[82dvh] bg-[#111111] border border-white/10 rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 flex flex-col pb-safe"
            >
              <div className="flex justify-between items-center pb-4 border-b border-white/10">
                <h3 className="font-display text-xl font-bold text-white">Recent Rides</h3>
                <div className="flex items-center gap-2">
                  <Link
                    to="/dashboard"
                    className="px-3 py-1.5 rounded-lg bg-[#1a1a1a] border border-white/10 text-xs font-medium text-[#FFD400]"
                  >
                    All trips
                  </Link>
                  <button
                    type="button"
                    onClick={() => setHistoryOpen(false)}
                    className="px-3 py-1.5 rounded-lg bg-[#1a1a1a] border border-white/10 text-xs font-medium text-[#929292] hover:text-white"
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
                      className="p-4 rounded-xl bg-[#080808] border border-white/10 text-xs space-y-1.5"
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
