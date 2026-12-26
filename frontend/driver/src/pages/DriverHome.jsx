import React, { useState, useContext, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Power,
  Wallet,
  LogOut,
  Radio,
  MapPin,
  ChevronDown,
  ChevronUp,
  Car,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import DriverAuthContext from '../context/DriverAuthContext';
import api from '../services/api';
import socket from '../services/socket';
import LiveMap from '../componenets/LiveMap';
import RideRequestPanel from '../componenets/RideRequestPanel';
import AcceptedRidePanel from '../componenets/AcceptedRidePanel';
import OTPPanel from '../componenets/otppannel';
import RideInProgressPanel from '../componenets/RideInProgressPanel';
import RideCompletedPanel from '../componenets/RideCompletedPanel';
import { BrandLogo } from '../componenets/AutomotiveArt';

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
  const [sheetCollapsed, setSheetCollapsed] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyData, setHistoryData] = useState({
    rides: [],
    summary: { completedRides: 0, totalAmount: 0 },
  });

  const driverId = driver?._id;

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

  const fetchEarningsSummary = useCallback(async () => {
    try {
      const { data } = await api.get('/rides/history');
      if (data?.data) setHistoryData(data.data);
    } catch {
      // Non-fatal on background summary load
    }
  }, []);

  // Restore active ride + load earnings summary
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
    fetchEarningsSummary();
  }, [driverId, fetchPendingRides, fetchEarningsSummary]);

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
      },
      { enableHighAccuracy: true }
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
      toast('New ride request incoming!', { icon: '⚡' });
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
        toast('Status set to Offline');
      } else {
        toast.success('You are Online & ready for dispatch');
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
      // Proceed locally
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
      toast.success('Ride accepted! Navigate to pickup.');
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
      toast.success('Marked arrival at pickup location');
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
    toast.success('OTP verified — ride started!');
  };

  const handleCompleteRide = async () => {
    try {
      const response = await api.patch(`/rides/${currentRide._id}/complete`);
      setCurrentRide(response.data.data);
      setRideStatus(RideStatus.COMPLETED);
      fetchEarningsSummary();
      toast.success('Ride completed! Earnings updated.');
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
      toast.success('Ride cancelled');
      resetDriverState();
    } catch (error) {
      toast.error('Error cancelling ride: ' + (error.response?.data?.message || error.message));
    }
  };

  const activeMapRide = currentRide || newRide;

  return (
    <div className="h-screen w-screen bg-[#080808] text-white relative overflow-hidden">
      {/* Top Captain Command Bar */}
      <header className="fixed top-0 left-0 right-0 z-40 h-16 bg-[#080808]/90 backdrop-blur-xl border-b border-[#252525] px-4 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-4 min-w-0">
          <BrandLogo size="sm" />
          <div className="hidden sm:block h-5 w-px bg-[#252525]" />
          <div className="hidden sm:block min-w-0">
            <p className="font-display font-bold text-xs text-white capitalize truncate">
              {driver?.fullname?.firstname} {driver?.fullname?.lastname}
            </p>
            <p className="text-[10px] text-[#929292] uppercase tracking-wider truncate">
              {driver?.vehicle?.model} • {driver?.vehicle?.plateNumber}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Online / Offline Toggle */}
          <button
            type="button"
            onClick={handleToggleOnline}
            disabled={rideStatus !== RideStatus.IDLE}
            className={`px-3.5 py-2 rounded-xl text-xs font-display font-bold uppercase tracking-wider inline-flex items-center gap-2 border transition disabled:opacity-60 ${
              isOnline
                ? 'bg-[#FFD400] text-[#080808] border-[#FFD400] shadow-[0_0_18px_rgba(255,212,0,0.3)]'
                : 'bg-[#111111] text-[#929292] border-[#252525] hover:text-white'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            {isOnline ? 'Online' : 'Offline'}
          </button>

          <button
            type="button"
            onClick={handleOpenHistory}
            className="px-3.5 py-2 rounded-xl bg-[#111111] border border-[#252525] hover:border-[#FFD400]/60 text-xs font-display font-semibold uppercase tracking-wider text-white inline-flex items-center gap-1.5 transition"
          >
            <Wallet className="w-3.5 h-3.5 text-[#FFD400]" />
            <span className="hidden sm:inline">Earnings</span>
            <span className="text-[#FFD400]">₹{historyData.summary?.totalAmount || 0}</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            className="p-2 rounded-xl bg-[#111111] border border-[#252525] hover:border-red-500/50 text-[#929292] hover:text-red-400 transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Full-Screen Dark Map */}
      <div className="absolute inset-0 pt-16">
        <LiveMap
          driverLocation={driverLocation}
          pickup={activeMapRide?.pickupCoordinates}
          destination={activeMapRide?.dropoffCoordinates}
          route={activeMapRide?.routeGeometry}
          distanceKm={activeMapRide?.distance}
          etaMinutes={activeMapRide?.duration}
          statusLabel={
            rideStatus !== RideStatus.IDLE
              ? rideStatus
              : newRide
              ? 'Incoming Request'
              : isOnline
              ? 'Radar Online'
              : 'Offline'
          }
        />
      </div>

      {/* Responsive Captain Command Dock */}
      <div
        className={`fixed z-30 left-0 right-0 bottom-0 lg:left-5 lg:top-20 lg:bottom-5 lg:right-auto lg:w-[408px] flex flex-col transition-all duration-300 ${
          sheetCollapsed ? 'h-16 lg:h-auto' : 'max-h-[82vh] lg:max-h-full'
        }`}
      >
        <div className="neo-glass rounded-t-2xl lg:rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden h-full lg:h-auto lg:max-h-full border border-[#252525]">
          <div className="px-5 py-3.5 border-b border-[#252525] flex items-center justify-between bg-[#080808]/60 shrink-0">
            <div className="flex items-center gap-2.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  isOnline ? 'bg-[#FFD400] animate-pulse' : 'bg-[#555]'
                }`}
              />
              <span className="text-[11px] font-display font-bold uppercase tracking-[0.2em] text-white">
                Captain Telemetry
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSheetCollapsed((c) => !c)}
              className="lg:hidden p-1.5 rounded-lg bg-[#171717] border border-[#252525] text-[#929292]"
              aria-label="Toggle captain panel"
            >
              {sheetCollapsed ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          </div>

          {!sheetCollapsed && (
            <div className="p-5 overflow-y-auto flex-1">
              {/* IDLE STANDBY */}
              {rideStatus === RideStatus.IDLE && !newRide && (
                <div className="space-y-5">
                  <div className="p-5 rounded-xl bg-[#111111] border border-[#252525] text-center">
                    <div className="relative w-16 h-16 mx-auto flex items-center justify-center mb-3">
                      {isOnline && (
                        <span className="absolute inset-0 rounded-full border border-[#FFD400]/40 neo-pulse-ring" />
                      )}
                      <div
                        className={`w-12 h-12 rounded-xl border flex items-center justify-center ${
                          isOnline
                            ? 'bg-[#FFD400]/15 border-[#FFD400] text-[#FFD400]'
                            : 'bg-[#171717] border-[#252525] text-[#929292]'
                        }`}
                      >
                        <Radio className="w-5 h-5" />
                      </div>
                    </div>
                    <h2 className="font-display text-lg font-bold text-white">
                      {isOnline ? 'Scanning for Nearby Rides' : 'Dispatch Paused (Offline)'}
                    </h2>
                    <p className="text-xs text-[#929292] mt-1">
                      {isOnline
                        ? 'Live ride alerts will surface here instantaneously.'
                        : 'Toggle Online above to start receiving trip requests.'}
                    </p>
                  </div>

                  {/* Driver Vehicle & Telemetry Snapshot */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-[#111111] border border-[#252525]">
                      <p className="text-[10px] uppercase tracking-wider text-[#929292]">
                        Completed Trips
                      </p>
                      <p className="font-display text-2xl font-bold text-white mt-1">
                        {historyData.summary?.completedRides || 0}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#111111] border border-[#FFD400]/40">
                      <p className="text-[10px] uppercase tracking-wider text-[#FFD400]">
                        Total Earnings
                      </p>
                      <p className="font-display text-2xl font-bold text-white mt-1">
                        ₹{historyData.summary?.totalAmount || 0}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#111111] border border-[#252525] space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-[#929292]">
                        <Car className="w-3.5 h-3.5 text-[#FFD400]" /> Assigned Vehicle
                      </span>
                      <span className="font-medium text-white">
                        {driver?.vehicle?.color} {driver?.vehicle?.model}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-[#929292]">
                        <MapPin className="w-3.5 h-3.5 text-[#FFD400]" /> GPS Signal
                      </span>
                      <span className="font-mono text-[11px] text-white/90">
                        {driverLocation
                          ? `${driverLocation.latitude.toFixed(4)}, ${driverLocation.longitude.toFixed(4)}`
                          : isOnline
                          ? 'Acquiring...'
                          : 'Standby'}
                      </span>
                    </div>
                  </div>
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
            </div>
          )}
        </div>
      </div>

      {/* Trip History & Earnings Modal */}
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
                    Captain Ledger
                  </span>
                  <h3 className="font-display text-xl font-bold text-white">
                    Trip History &amp; Earnings
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setHistoryOpen(false)}
                  className="px-3 py-1.5 rounded-lg bg-[#171717] border border-[#252525] text-xs font-medium text-[#929292] hover:text-white transition"
                >
                  Close
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 my-4">
                <div className="bg-[#080808] border border-[#252525] p-4 rounded-xl">
                  <p className="text-[10px] uppercase tracking-wider text-[#929292]">
                    Completed Trips
                  </p>
                  <p className="font-display text-2xl font-bold text-white mt-1">
                    {historyData.summary?.completedRides || 0}
                  </p>
                </div>
                <div className="bg-[#080808] border border-[#FFD400]/45 p-4 rounded-xl neo-glow-yellow">
                  <p className="text-[10px] uppercase tracking-wider text-[#FFD400]">
                    Total Earnings
                  </p>
                  <p className="font-display text-2xl font-bold text-white mt-1">
                    ₹{historyData.summary?.totalAmount || 0}
                  </p>
                </div>
              </div>

              <div className="overflow-y-auto space-y-3 pr-1">
                {historyData.rides?.length === 0 ? (
                  <p className="text-center text-sm text-[#929292] py-10">No past trips yet.</p>
                ) : (
                  historyData.rides.map((r) => (
                    <div
                      key={r._id}
                      className="p-4 rounded-xl bg-[#080808] border border-[#252525] text-xs space-y-1.5"
                    >
                      <div className="flex justify-between items-center font-display font-bold">
                        <span className="inline-flex items-center gap-1.5 capitalize text-white">
                          {r.status === 'completed' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5 text-red-400" />
                          )}
                          {r.status}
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

export default DriverHome;
