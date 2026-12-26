import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ChevronRight, Clock, Users, ShieldCheck, MapPin, CreditCard, Navigation } from 'lucide-react';
import Navbar from '../components/Navbar';
import { BrandLogo, HeroSupercar, VehicleIllustration } from '../components/AutomotiveArt';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

gsap.registerPlugin(ScrollTrigger);

const FLEET_CLASSES = [
  {
    type: 'UberGo',
    name: 'Economy',
    subtitle: 'Everyday city rides',
    description: 'Compact, fuel-efficient hatchbacks for quick daily commutes across the city.',
    capacity: 'Up to 4',
    eta: '2 min away',
  },
  {
    type: 'Sedan',
    name: 'Premium',
    subtitle: 'Executive sedans',
    description: 'Spacious matte-finish sedans with quiet cabins for business travel and airport runs.',
    capacity: 'Up to 4',
    eta: '3 min away',
    featured: true,
  },
  {
    type: 'SUV',
    name: 'SUV',
    subtitle: 'Extra space & luggage',
    description: 'Full-size SUVs with seating for six and generous room for groups or luggage.',
    capacity: 'Up to 6',
    eta: '5 min away',
  },
];

const STANDARDS = [
  {
    icon: MapPin,
    title: 'Live driver tracking',
    detail: 'Watch your assigned car move in real time from pickup confirmation to drop-off.',
  },
  {
    icon: Navigation,
    title: 'Upfront route pricing',
    detail: 'Fares are calculated from live road distance and travel time before you confirm.',
  },
  {
    icon: ShieldCheck,
    title: '4-digit pickup PIN',
    detail: 'Every ride stays locked until you share your boarding OTP with your driver.',
  },
  {
    icon: CreditCard,
    title: 'UPI, card, or cash',
    detail: 'Pay securely online with Razorpay or settle directly with your driver at arrival.',
  },
];

function Landing() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeRide, setActiveRide] = useState(null);
  const pageRef = useRef(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 55, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 55, damping: 20 });
  const carX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const carY = useTransform(smoothY, [-0.5, 0.5], [-6, 6]);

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
      gsap.from('.hero-enter', {
        y: 20,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      gsap.utils.toArray('.fleet-reveal').forEach((card, i) => {
        gsap.from(card, {
          y: 22,
          opacity: 0,
          duration: 0.55,
          delay: (i % 3) * 0.07,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: card,
            start: 'top 88%',
            once: true,
          },
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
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

      {/* Active Ride Pill */}
      {activeRide && (
        <div className="fixed top-16 sm:top-20 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-2rem)] max-w-md">
          <Link
            to="/book"
            className="bg-[#111111]/95 backdrop-blur-md rounded-full px-4 py-2 flex items-center justify-between gap-3 border border-[#FFD400]/50 shadow-xl"
          >
            <span className="text-xs font-medium text-white truncate">
              Ride {activeRide.status} • {activeRide.destination}
            </span>
            <span className="text-xs font-semibold text-[#FFD400] inline-flex items-center gap-0.5 shrink-0">
              Track <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        </div>
      )}

      {/* HERO SECTION */}
      <section
        onMouseMove={handleHeroMouseMove}
        className="relative min-h-[100dvh] pt-16 sm:pt-20 pb-12 flex items-center overflow-hidden border-b border-white/[0.08]"
      >
        {/* Subtle studio radial glow */}
        <div
          className="pointer-events-none absolute right-0 top-1/3 w-[540px] h-[360px] rounded-full blur-[130px] opacity-25"
          style={{ background: 'radial-gradient(circle, rgba(255,212,0,0.28) 0%, transparent 72%)' }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center">
            {/* Mobile-first: Car image sits cleanly on top on mobile, right side on desktop */}
            <div className="order-1 lg:order-2 lg:col-span-7">
              <motion.div style={{ x: carX, y: carY }} className="relative">
                <HeroSupercar />
              </motion.div>
            </div>

            {/* Left Typography */}
            <div className="order-2 lg:order-1 lg:col-span-5 space-y-5 sm:space-y-6">
              <h1 className="hero-enter font-display font-bold text-[2.65rem] sm:text-6xl xl:text-[4.25rem] leading-[0.98] tracking-[-0.03em] text-white">
                YOUR CITY.
                <br />
                YOUR RIDE.
                <br />
                <span className="text-[#FFD400]">YOUR RULES.</span>
              </h1>

              <p className="hero-enter text-sm sm:text-lg text-[#929292] max-w-md leading-relaxed">
                Move beyond ordinary journeys. Experience smarter, faster, and more reliable urban mobility.
              </p>

              <div className="hero-enter flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => handleBookClick()}
                  className="bg-[#FFD400] hover:bg-[#ffe03d] active:scale-[0.99] text-[#080808] px-7 py-4 rounded-xl font-display font-bold text-sm tracking-wide inline-flex items-center justify-center gap-2 transition min-h-[50px]"
                >
                  BOOK YOUR RIDE
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#services"
                  className="px-7 py-4 rounded-xl bg-transparent border border-white/20 hover:border-white/50 text-white font-display font-semibold text-sm tracking-wide inline-flex items-center justify-center transition min-h-[50px]"
                >
                  EXPLORE OUR SERVICES
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FLEET CLASSES */}
      <section id="services" className="py-16 sm:py-24 border-b border-white/[0.08] bg-[#080808]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-12">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
                Choose your ride class
              </h2>
              <p className="text-sm sm:text-base text-[#929292] mt-2 max-w-xl">
                Three vehicle tiers designed for daily city trips, executive travel, and group journeys.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {FLEET_CLASSES.map((tier) => (
              <div
                key={tier.type}
                className={`fleet-reveal rounded-2xl p-5 sm:p-6 bg-[#111111] border transition-colors duration-200 flex flex-col justify-between ${
                  tier.featured
                    ? 'border-[#FFD400]/50'
                    : 'border-white/10 hover:border-white/25'
                }`}
              >
                <div>
                  <div className="h-40 sm:h-44 rounded-xl bg-[#080808] overflow-hidden flex items-center justify-center mb-5 p-2">
                    <VehicleIllustration type={tier.type} />
                  </div>

                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-2xl font-bold text-white">{tier.name}</h3>
                    <span className="text-xs font-medium text-[#FFD400]">{tier.eta}</span>
                  </div>
                  <p className="text-xs text-[#929292] mt-0.5">{tier.subtitle}</p>
                  <p className="text-sm text-[#b0b0b0] mt-3 leading-relaxed">{tier.description}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-4 text-xs text-[#929292]">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-white/70" /> {tier.capacity}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-white/70" /> Instant pickup
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBookClick(tier.type)}
                    className="text-sm font-semibold text-[#FFD400] hover:underline inline-flex items-center gap-1"
                  >
                    Book <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* REAL STANDARDS STRIP */}
      <section className="py-16 sm:py-20 bg-[#080808]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-8">
            Built for reliable city travel
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STANDARDS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="fleet-reveal p-5 rounded-2xl bg-[#111111] border border-white/10"
                >
                  <Icon className="w-5 h-5 text-[#FFD400] mb-4" />
                  <h3 className="font-display font-semibold text-base text-white">{item.title}</h3>
                  <p className="text-sm text-[#929292] mt-1.5 leading-relaxed">{item.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/[0.08] py-8 bg-[#080808]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <BrandLogo size="sm" />
          <div className="flex items-center gap-6 text-xs text-[#929292]">
            <Link to="/book" className="hover:text-white transition">
              Book a ride
            </Link>
            <a href="#services" className="hover:text-white transition">
              Fleet
            </a>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('spacewalk:replay-intro'))}
              className="hover:text-[#FFD400] transition"
            >
              Replay intro
            </button>
            {user ? (
              <Link to="/dashboard" className="hover:text-white transition">
                My trips
              </Link>
            ) : (
              <Link to="/login" className="hover:text-white transition">
                Log in
              </Link>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Landing;
