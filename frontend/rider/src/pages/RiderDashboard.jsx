import React, { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Navigation,
  Clock,
  CreditCard,
  History,
  User,
  ArrowRight,
  LogOut,
  CheckCircle2,
  XCircle,
  Shield,
  MapPin,
  Wallet,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Navbar from '../components/Navbar';
import LiveMap from '../components/LiveMap';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import socket from '../services/socket';

function RiderDashboard() {
  const { user, setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('rides');
  const [quickPickup, setQuickPickup] = useState('');
  const [quickDestination, setQuickDestination] = useState('');
  const [currentRide, setCurrentRide] = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);
  const [historyData, setHistoryData] = useState({
    rides: [],
    summary: { totalRides: 0, completedRides: 0, totalAmount: 0 },
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?._id) return;

    const loadDashboardData = async () => {
      setLoading(true);
      try {
        const [currentRes, historyRes] = await Promise.all([
          api.get('/rides/current'),
          api.get('/rides/history'),
        ]);
        setCurrentRide(currentRes.data?.data || null);
        if (historyRes.data?.data) {
          setHistoryData(historyRes.data.data);
        }
      } catch (error) {
        console.error('Dashboard load error:', error);
        toast.error('Unable to refresh dashboard telemetry');
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [user?._id]);

  // Keep current ride live via Socket.IO
  useEffect(() => {
    if (!user?._id) return;
    const token = localStorage.getItem('token');
    if (!token) return;

    socket.auth = { token };
    socket.connect();

    const handleConnect = () => {
      socket.emit('join', { id: user._id, role: 'user', token });
    };

    socket.on('connect', handleConnect);
    if (socket.connected) handleConnect();

    socket.on('ride-accepted', (ride) => setCurrentRide((prev) => ({ ...prev, ...ride })));
    socket.on('driver-location-update', (loc) => setDriverLocation(loc));
    socket.on('driver-arrived', (ride) => setCurrentRide((prev) => ({ ...prev, ...ride })));
    socket.on('ride-started', (ride) => setCurrentRide((prev) => ({ ...prev, ...ride })));
    socket.on('ride-completed', () => setCurrentRide(null));
    socket.on('ride-cancelled', () => setCurrentRide(null));

    return () => {
      socket.off('connect', handleConnect);
      socket.off('ride-accepted');
      socket.off('driver-location-update');
      socket.off('driver-arrived');
      socket.off('ride-started');
      socket.off('ride-completed');
      socket.off('ride-cancelled');
      socket.disconnect();
    };
  }, [user?._id]);

  const handleQuickBook = (e) => {
    e.preventDefault();
    navigate('/book', {
      state: {
        pickup: quickPickup.trim(),
        destination: quickDestination.trim(),
      },
    });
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

  const paidRides = (historyData.rides || []).filter(
    (r) => r.paymentStatus === 'paid' || r.paymentStatus === 'refunded' || r.razorpayPaymentId
  );

  return (
    <div className="min-h-screen bg-[#080808] text-white pt-20 pb-16">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#252525]"
        >
          <div>
            <span className="text-[11px] font-display uppercase tracking-[0.22em] text-[#FFD400]">
              Rider Command Hub
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1 capitalize">
              Welcome back, {user?.fullname?.firstname || 'Rider'}
            </h1>
            <p className="text-sm text-[#929292] mt-1">
              Manage active journeys, payment receipts, and quick dispatches.
            </p>
          </div>
          <Link
            to="/book"
            className="neo-btn-yellow px-6 py-3.5 rounded-xl font-display font-bold text-xs uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 self-start md:self-auto"
          >
            <Navigation className="w-4 h-4" />
            Open Booking Map
          </Link>
        </motion.div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-[#111111] border border-[#252525]">
            <p className="text-[11px] font-display uppercase tracking-[0.18em] text-[#929292]">
              Completed Rides
            </p>
            <p className="font-display text-3xl font-bold text-white mt-2">
              {loading ? '—' : historyData.summary?.completedRides || 0}
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-[#111111] border border-[#252525]">
            <p className="text-[11px] font-display uppercase tracking-[0.18em] text-[#929292]">
              Total Trips Logged
            </p>
            <p className="font-display text-3xl font-bold text-white mt-2">
              {loading ? '—' : historyData.summary?.totalRides || 0}
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-[#111111] border border-[#FFD400]/40 neo-glow-yellow">
            <p className="text-[11px] font-display uppercase tracking-[0.18em] text-[#FFD400]">
              Total Mobility Spend
            </p>
            <p className="font-display text-3xl font-bold text-white mt-2">
              ₹{loading ? '—' : historyData.summary?.totalAmount || 0}
            </p>
          </div>
        </div>

        {/* Main Grid: Quick Booking + Current Ride Tracking */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Quick Booking */}
          <div className="lg:col-span-5 p-6 rounded-2xl bg-[#111111] border border-[#252525] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-bold text-white">Quick Dispatch</h2>
                <span className="text-[10px] font-display uppercase tracking-[0.18em] text-[#FFD400]">
                  Instant Map
                </span>
              </div>
              <form onSubmit={handleQuickBook} className="space-y-3">
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#FFD400] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Pickup location"
                    value={quickPickup}
                    onChange={(e) => setQuickPickup(e.target.value)}
                    className="w-full bg-[#171717] border border-[#252525] focus:border-[#FFD400] rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-[#6d6d6d] outline-none transition"
                  />
                </div>
                <div className="relative">
                  <Navigation className="w-4 h-4 text-white absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Destination"
                    value={quickDestination}
                    onChange={(e) => setQuickDestination(e.target.value)}
                    className="w-full bg-[#171717] border border-[#252525] focus:border-[#FFD400] rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-[#6d6d6d] outline-none transition"
                  />
                </div>
                <button
                  type="submit"
                  className="neo-btn-yellow w-full py-3.5 rounded-xl font-display font-bold text-xs uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 mt-2"
                >
                  Continue on Live Map
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* Profile Card */}
            <div className="mt-6 pt-6 border-t border-[#252525]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-display uppercase tracking-[0.18em] text-[#929292]">
                  Profile &amp; Account
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-emerald-400">
                  <Shield className="w-3 h-3" /> Verified Rider
                </span>
              </div>
              <div className="p-4 rounded-xl bg-[#080808] border border-[#252525] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-[#FFD400]/15 border border-[#FFD400]/50 flex items-center justify-center font-display font-bold text-lg text-[#FFD400] shrink-0">
                    {user?.fullname?.firstname?.[0]?.toUpperCase() || <User className="w-5 h-5" />}
                  </div>
                  <div className="min-w-0">
                    <p className="font-display font-bold text-sm text-white capitalize truncate">
                      {user?.fullname?.firstname} {user?.fullname?.lastname}
                    </p>
                    <p className="text-xs text-[#929292] truncate">{user?.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3 py-2 rounded-lg bg-[#171717] border border-[#252525] hover:border-red-500/50 text-xs text-red-400 inline-flex items-center gap-1.5 transition shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            </div>
          </div>

          {/* Current Ride Live Status & Mini-Map */}
          <div className="lg:col-span-7 p-6 rounded-2xl bg-[#111111] border border-[#252525] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-white">Live Ride Status</h2>
                <p className="text-xs text-[#929292]">Real-time telemetry synced with your active trip</p>
              </div>
              {currentRide && (
                <Link
                  to="/book"
                  className="px-3.5 py-1.5 rounded-lg bg-[#FFD400] text-[#080808] font-display font-bold text-[11px] uppercase tracking-wider"
                >
                  Full-Screen Tracker
                </Link>
              )}
            </div>

            {currentRide ? (
              <div className="flex-1 flex flex-col gap-4">
                <div className="h-56 rounded-xl overflow-hidden border border-[#252525]">
                  <LiveMap
                    pickup={currentRide.pickupCoordinates}
                    destination={currentRide.dropoffCoordinates}
                    route={currentRide.routeGeometry}
                    driverLocation={driverLocation}
                    distanceKm={currentRide.distance}
                    etaMinutes={currentRide.duration}
                    statusLabel={currentRide.status}
                  />
                </div>
                <div className="p-4 rounded-xl bg-[#080808] border border-[#252525] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[#929292]">Status</p>
                    <p className="font-display font-bold text-[#FFD400] uppercase mt-0.5">
                      {currentRide.status}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-[#929292]">Destination</p>
                    <p className="text-white truncate mt-0.5">{currentRide.destination}</p>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-[10px] uppercase tracking-wider text-[#929292]">Fare / OTP</p>
                    <p className="font-display font-bold text-white mt-0.5">
                      ₹{currentRide.fare} {currentRide.otp ? `• PIN ${currentRide.otp}` : ''}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 rounded-xl bg-[#080808] border border-dashed border-[#252525] p-8 flex flex-col items-center justify-center text-center min-h-[260px]">
                <div className="w-12 h-12 rounded-xl bg-[#111111] border border-[#252525] flex items-center justify-center mb-3">
                  <Clock className="w-5 h-5 text-[#929292]" />
                </div>
                <p className="font-display font-bold text-base text-white">No Active Ride Right Now</p>
                <p className="text-xs text-[#929292] mt-1 max-w-xs">
                  When you book a ride, live driver location, route telemetry, and boarding OTP appear here automatically.
                </p>
                <Link
                  to="/book"
                  className="mt-5 px-5 py-2.5 rounded-lg bg-[#171717] border border-[#252525] hover:border-[#FFD400] text-xs font-display font-semibold uppercase tracking-wider text-[#FFD400] transition"
                >
                  Book a Ride
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Ride History & Payment History */}
        <div className="p-6 rounded-2xl bg-[#111111] border border-[#252525]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#252525]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('rides')}
                className={`px-4 py-2 rounded-xl text-xs font-display font-bold uppercase tracking-wider inline-flex items-center gap-2 transition ${
                  activeTab === 'rides'
                    ? 'bg-[#FFD400] text-[#080808]'
                    : 'bg-[#171717] text-[#929292] hover:text-white border border-[#252525]'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                Ride History ({historyData.rides?.length || 0})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('payments')}
                className={`px-4 py-2 rounded-xl text-xs font-display font-bold uppercase tracking-wider inline-flex items-center gap-2 transition ${
                  activeTab === 'payments'
                    ? 'bg-[#FFD400] text-[#080808]'
                    : 'bg-[#171717] text-[#929292] hover:text-white border border-[#252525]'
                }`}
              >
                <Wallet className="w-3.5 h-3.5" />
                Payment History ({paidRides.length})
              </button>
            </div>
          </div>

          {loading ? (
            <div className="space-y-3 mt-5">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-20 rounded-xl bg-[#171717] animate-pulse" />
              ))}
            </div>
          ) : activeTab === 'rides' ? (
            historyData.rides?.length === 0 ? (
              <p className="text-center text-sm text-[#929292] py-12">
                No completed or cancelled rides recorded yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
                {historyData.rides.map((r) => (
                  <div
                    key={r._id}
                    className="p-4 rounded-xl bg-[#080808] border border-[#252525] space-y-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 font-display font-bold text-white">
                        {r.status === 'completed' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-400" />
                        )}
                        {r.vehicleType || 'UberGo'} •{' '}
                        <span className="capitalize text-[#929292]">{r.status}</span>
                      </span>
                      <span className="font-display text-base font-bold text-[#FFD400]">
                        ₹{r.fare}
                      </span>
                    </div>
                    <div className="space-y-1 text-[#929292]">
                      <p className="truncate">
                        <span className="text-white/60">From:</span> {r.pickup}
                      </p>
                      <p className="truncate">
                        <span className="text-white/60">To:</span> {r.destination}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-[#252525] flex items-center justify-between text-[11px] text-[#929292]">
                      <span>{new Date(r.createdAt).toLocaleDateString()}</span>
                      <span className="capitalize">
                        {r.paymentMethod || 'online'} • {r.paymentStatus || 'pending'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : paidRides.length === 0 ? (
            <p className="text-center text-sm text-[#929292] py-12">
              No payment transactions recorded yet.
            </p>
          ) : (
            <div className="space-y-3 mt-5">
              {paidRides.map((r) => (
                <div
                  key={r._id}
                  className="p-4 rounded-xl bg-[#080808] border border-[#252525] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#111111] border border-[#252525] flex items-center justify-center shrink-0">
                      <CreditCard className="w-4 h-4 text-[#FFD400]" />
                    </div>
                    <div>
                      <p className="font-display font-bold text-white">
                        {r.vehicleType || 'UberGo'} Trip Receipt
                      </p>
                      <p className="text-[#929292] mt-0.5">
                        {new Date(r.createdAt).toLocaleString()} • Method:{' '}
                        <span className="capitalize text-white">{r.paymentMethod}</span>
                      </p>
                      {r.razorpayPaymentId && (
                        <p className="text-[11px] text-[#929292] font-mono mt-0.5">
                          ID: {r.razorpayPaymentId}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="sm:text-right flex sm:flex-col items-center sm:items-end justify-between">
                    <p className="font-display text-lg font-bold text-[#FFD400]">₹{r.fare}</p>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                        r.paymentStatus === 'paid'
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {r.paymentStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default RiderDashboard;
