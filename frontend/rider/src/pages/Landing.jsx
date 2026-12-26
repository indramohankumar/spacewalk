import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Compass,
  ShieldCheck,
  Zap,
  Navigation,
  Users,
  Clock,
  Radio,
  CreditCard,
  ChevronRight,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { BrandLogo, HeroSupercar, VehicleIllustration } from '../components/AutomotiveArt';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

gsap.registerPlugin(ScrollTrigger);

const FLEET_CLASSES = [
  {
    type: 'UberGo',
    name: 'Economy',
    tagline: 'Agile Urban Mobility',
    description: 'Compact, crisp, and hyper-efficient city dispatch for effortless daily commutes.',
    capacity: '4 Passengers',
    eta: '~2 min dispatch',
    multiplier: '1.0x Base Fare',
  },
  {
    type: 'Sedan',
    name: 'Premium',
    tagline: 'Executive Night Cruiser',
    description: 'Quiet cabin insulation, refined suspension, and top-rated captains for city & airport runs.',
    capacity: '4 Passengers',
    eta: '~3 min dispatch',
    multiplier: '1.3x Fare Tier',
    featured: true,
  },
  {
    type: 'SUV',
    name: 'SUV',
    tagline: 'Commanding Flagship',
    description: 'Extra legroom, generous luggage capacity, and commanding road presence for groups.',
    capacity: '6 Passengers',
    eta: '~5 min dispatch',
    multiplier: '1.8x Fare Tier',
  },
];

const CAPABILITIES = [
  {
    icon: Radio,
    title: 'Sub-Second Socket Dispatch',
    detail: 'Bi-directional WebSocket telemetry pairs you with nearby captains and streams live coordinates.',
  },
  {
    icon: Compass,
    title: 'Dynamic OSRM Routing',
    detail: 'Real road-network polylines compute accurate distance, journey time, and upfront transparent fares.',
  },
  {
    icon: ShieldCheck,
    title: 'OTP Boarding Verification',
    detail: 'Every trip is protected by a unique 4-digit boarding PIN verified before ignition.',
  },
  {
    icon: CreditCard,
    title: 'Encrypted Razorpay Checkout',
    detail: 'HMAC-verified online UPI & card payments alongside instant cash settlement.',
  },
];

function Landing() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeRide, setActiveRide] = useState(null);
  const pageRef = useRef(null);

  // Subtle mouse parallax for hero car
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 60, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 60, damping: 20 });
  const carX = useTransform(smoothX, [-0.5, 0.5], [-14, 14]);
  const carY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);

  useEffect(() => {
    if (!user?._id) return;
    api
      .get('/rides/current')
      .then(({ data }) => {
        if (data?.data) setActiveRide(data.data);
      })
      .catch(() => {});
  }, [user?._id]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 26,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      gsap.utils.toArray('.reveal-card').forEach((card, i) => {
        gsap.from(card, {
          y: 28,
          opacity: 0,
          duration: 0.65,
          delay: (i % 3) * 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: card,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handleBookClick = (preferredVehicle) => {
    if (user) {
      navigate('/book', { state: preferredVehicle ? { preferredVehicle } : undefined });
    } else {
      navigate('/login', { state: { from: '/book', preferredVehicle } });
    }
  };

  return (
    <div ref={pageRef} className="min-h-screen bg-[#080808] text-white">
      <Navbar transparent />

      {/* Active Ride Live Banner */}
      {activeRide && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-2rem)] max-w-xl">
          <Link
            to="/book"
            className="neo-glass neo-glow-yellow rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 border border-[#FFD400]/50 hover:border-[#FFD400] transition"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FFD400] animate-pulse shrink-0" />
              <p className="text-xs font-medium text-white truncate">
                Active ride ({activeRide.status}) • {activeRide.destination}
              </p>
            </div>
            <span className="text-[11px] font-display font-bold uppercase tracking-wider text-[#FFD400] inline-flex items-center gap-1 shrink-0">
              Track Live <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        </div>
      )}

      {/* FULL-SCREEN HERO SECTION */}
      <section
        onMouseMove={handleHeroMouseMove}
        className="relative min-h-screen pt-20 pb-14 flex items-center overflow-hidden border-b border-[#252525]"
      >
        {/* Subtle Architectural Grid & Animated Ambient Lighting */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #252525 1px, transparent 1px), linear-gradient(to bottom, #252525 1px, transparent 1px)',
            backgroundSize: '64px 64px',
            maskImage: 'radial-gradient(ellipse at 65% 45%, black 15%, transparent 72%)',
          }}
        />
        <motion.div
          animate={{ opacity: [0.35, 0.55, 0.35], scale: [1, 1.06, 1] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -right-24 top-1/4 w-[620px] h-[420px] rounded-full blur-[120px]"
          style={{ background: 'radial-gradient(circle, rgba(255,212,0,0.22) 0%, transparent 70%)' }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
            {/* Left-side Typography */}
            <div className="lg:col-span-6 space-y-6">
              <div className="hero-stagger inline-flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-[#111111] border border-[#252525]">
                <span className="w-2 h-2 rounded-full bg-[#FFD400]" />
                <span className="text-[11px] font-display font-semibold uppercase tracking-[0.22em] text-[#929292]">
                  Neo-Noir Urban Mobility
                </span>
              </div>

              <h1 className="hero-stagger font-display font-bold text-5xl sm:text-6xl xl:text-[4.5rem] leading-[0.98] tracking-[-0.03em] text-white">
                YOUR CITY.
                <br />
                YOUR RIDE.
                <br />
                <span className="text-[#FFD400]">YOUR RULES.</span>
              </h1>

              <p className="hero-stagger text-base sm:text-lg text-[#929292] max-w-lg leading-relaxed">
                Move beyond ordinary journeys. Experience smarter, faster, and more reliable urban mobility.
              </p>

              <div className="hero-stagger flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => handleBookClick()}
                  className="neo-btn-yellow px-7 py-4 rounded-xl font-display font-bold text-xs sm:text-sm uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2.5"
                >
                  BOOK YOUR RIDE
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#services"
                  className="px-7 py-4 rounded-xl bg-[#111111] border border-[#252525] hover:border-[#FFD400]/60 text-white font-display font-semibold text-xs sm:text-sm uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 transition"
                >
                  EXPLORE OUR SERVICES
                </a>
              </div>

              {/* Minimal Telemetry Specs Bar */}
              <div className="hero-stagger grid grid-cols-3 gap-4 pt-6 border-t border-[#252525]/80 max-w-lg">
                <div>
                  <p className="font-display text-xl sm:text-2xl font-bold text-white">
                    &lt; 2<span className="text-[#FFD400]">m</span>
                  </p>
                  <p className="text-[11px] uppercase tracking-wider text-[#929292] mt-0.5">
                    Avg Dispatch
                  </p>
                </div>
                <div>
                  <p className="font-display text-xl sm:text-2xl font-bold text-white">
                    Live <span className="text-[#FFD400]">GPS</span>
                  </p>
                  <p className="text-[11px] uppercase tracking-wider text-[#929292] mt-0.5">
                    Socket Telemetry
                  </p>
                </div>
                <div>
                  <p className="font-display text-xl sm:text-2xl font-bold text-white">
                    100<span className="text-[#FFD400]">%</span>
                  </p>
                  <p className="text-[11px] uppercase tracking-wider text-[#929292] mt-0.5">
                    OTP Verified
                  </p>
                </div>
              </div>
            </div>

            {/* Right-side Cinematic Car Advertisement Visual */}
            <div className="lg:col-span-6 relative">
              <motion.div style={{ x: carX, y: carY }} className="relative">
                <HeroSupercar />
              </motion.div>
              {/* Floating Spec Badge */}
              <div className="hidden sm:flex items-center gap-3 neo-glass rounded-xl px-4 py-2.5 absolute bottom-4 right-4 border border-[#252525]">
                <Zap className="w-4 h-4 text-[#FFD400]" />
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#929292]">
                    Precision Fleet
                  </p>
                  <p className="text-xs font-display font-bold text-white">
                    Real-Time Geo-Matched Captains
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FLEET / SERVICES SECTION */}
      <section id="services" className="py-20 sm:py-28 border-b border-[#252525] bg-[#080808]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="text-[11px] font-display uppercase tracking-[0.25em] text-[#FFD400]">
                Curated Fleet Classes
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
                Engineered for Every Urban Mission
              </h2>
            </div>
            <p className="text-sm text-[#929292] max-w-md">
              Transparent real-time pricing calculated directly from live route distance and traffic duration.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FLEET_CLASSES.map((tier) => (
              <div
                key={tier.type}
                className={`reveal-card rounded-2xl p-6 bg-[#111111] border transition-all duration-300 flex flex-col justify-between group ${
                  tier.featured
                    ? 'border-[#FFD400]/60 neo-glow-yellow'
                    : 'border-[#252525] hover:border-[#FFD400]/45'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[11px] font-display uppercase tracking-[0.18em] text-[#FFD400]">
                      {tier.tagline}
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-[#171717] border border-[#252525] text-[10px] font-semibold uppercase tracking-wider text-[#929292]">
                      {tier.multiplier}
                    </span>
                  </div>

                  <div className="h-32 rounded-xl bg-[#080808] border border-[#252525] p-4 flex items-center justify-center mb-5 group-hover:border-[#FFD400]/30 transition">
                    <VehicleIllustration
                      type={tier.type}
                      selected={tier.featured}
                      className="w-full h-full group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  <h3 className="font-display text-2xl font-bold text-white">{tier.name}</h3>
                  <p className="text-xs text-[#FFD400] font-medium mt-0.5">{tier.type}</p>
                  <p className="text-sm text-[#929292] mt-3 leading-relaxed">{tier.description}</p>
                </div>

                <div className="mt-6 pt-5 border-t border-[#252525] flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xs text-[#929292]">
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-[#FFD400]" /> {tier.capacity}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#FFD400]" /> {tier.eta}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBookClick(tier.type)}
                    className="inline-flex items-center gap-1 text-xs font-display font-bold uppercase tracking-wider text-[#FFD400] hover:underline"
                  >
                    Book <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MOBILITY SYSTEM ARCHITECTURE */}
      <section className="py-20 sm:py-24 bg-[#080808]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <span className="text-[11px] font-display uppercase tracking-[0.25em] text-[#FFD400]">
              Precision Infrastructure
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
              Built Like a Live Telemetry Control System
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.title}
                  className="reveal-card p-6 rounded-2xl bg-[#111111] border border-[#252525] hover:border-[#FFD400]/40 transition"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#171717] border border-[#252525] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-[#FFD400]" />
                  </div>
                  <h3 className="font-display font-bold text-base text-white">{cap.title}</h3>
                  <p className="text-xs text-[#929292] mt-2 leading-relaxed">{cap.detail}</p>
                </div>
              );
            })}
          </div>

          {/* Bottom CTA */}
          <div className="mt-14 p-8 sm:p-10 rounded-2xl bg-[#111111] border border-[#252525] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <p className="text-[11px] font-display uppercase tracking-[0.22em] text-[#FFD400]">
                Ready for Departure
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                Command your next journey in seconds.
              </h3>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => handleBookClick()}
                className="neo-btn-yellow px-6 py-3.5 rounded-xl font-display font-bold text-xs uppercase tracking-[0.16em] inline-flex items-center gap-2"
              >
                <Navigation className="w-4 h-4" />
                Open Live Booking
              </button>
              {user && (
                <Link
                  to="/dashboard"
                  className="px-6 py-3.5 rounded-xl bg-[#171717] border border-[#252525] hover:border-[#FFD400]/50 text-xs font-display font-semibold uppercase tracking-[0.16em] text-white transition"
                >
                  Rider Dashboard
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="border-t border-[#252525] py-8 bg-[#080808]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <BrandLogo size="sm" />
          <p className="text-xs text-[#929292]">
            Spacewalk Mobility Platform • Real-Time Geospatial Dispatch
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Landing;
