import React, { useContext, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import socket from '../services/socket';
import { BrandLogo } from './AutomotiveArt';

function Navbar({ transparent = false }) {
  const { user, setUser } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await api.post('/users/logout');
    } catch {
      // Proceed locally
    }
    localStorage.removeItem('token');
    socket.disconnect();
    setUser(null);
    setMobileOpen(false);
    navigate('/login');
  };

  const navItems = [
    { label: 'Home', to: '/', isAnchor: false },
    { label: 'Ride', to: '/book', isAnchor: false },
    { label: 'Fleet', to: '/#services', isAnchor: true },
    ...(user ? [{ label: 'My trips', to: '/dashboard', isAnchor: false }] : []),
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        transparent
          ? 'bg-[#080808]/75 backdrop-blur-xl border-b border-white/[0.08]'
          : 'bg-[#080808]/95 backdrop-blur-xl border-b border-white/[0.1]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4">
        {/* Left: Space Walk Brand */}
        <Link
          to="/"
          className="shrink-0 focus:outline-none hover:opacity-90 transition-opacity"
        >
          <BrandLogo size="sm" />
        </Link>

        {/* Center: Clean Desktop Navigation with Active Indicator */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = !item.isAnchor && location.pathname === item.to;
            const classes = `relative px-4 py-2 text-sm font-medium transition-colors rounded-full ${
              isActive ? 'text-white' : 'text-[#9a9a9a] hover:text-white'
            }`;

            if (item.isAnchor) {
              return (
                <a key={item.label} href={item.to} className={classes}>
                  {item.label}
                </a>
              );
            }

            return (
              <Link key={item.label} to={item.to} className={classes}>
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-dot"
                    className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-4 h-[2px] rounded-full bg-[#FFD400]"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Balanced Desktop Actions */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-white/[0.06] text-sm font-medium text-white/90 hover:text-white transition"
              >
                <span className="w-6 h-6 rounded-full bg-[#1a1a1a] border border-white/15 flex items-center justify-center text-[11px] font-bold text-[#FFD400] uppercase">
                  {user.fullname?.firstname?.[0] || 'U'}
                </span>
                <span className="capitalize max-w-[110px] truncate">
                  {user.fullname?.firstname || 'Account'}
                </span>
              </Link>

              <Link
                to="/book"
                className="bg-[#FFD400] hover:bg-[#ffe03d] active:scale-[0.98] text-[#080808] px-4 py-2 rounded-full text-sm font-semibold transition shadow-[0_0_20px_rgba(255,212,0,0.18)]"
              >
                Book a ride
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                title="Log out"
                aria-label="Log out"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#929292] hover:text-white hover:bg-white/[0.06] transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3.5 py-2 rounded-full text-sm font-medium text-white/85 hover:text-white hover:bg-white/[0.05] transition"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="bg-[#FFD400] hover:bg-[#ffe03d] active:scale-[0.98] text-[#080808] px-4.5 py-2 rounded-full text-sm font-semibold transition shadow-[0_0_20px_rgba(255,212,0,0.18)]"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Right Actions */}
        <div className="flex md:hidden items-center gap-2">
          <Link
            to={user ? '/book' : '/login'}
            className="bg-[#FFD400] active:scale-[0.97] text-[#080808] px-3.5 py-1.5 rounded-full text-xs font-semibold transition"
          >
            {user ? 'Book ride' : 'Log in'}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-white/10 transition"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-white/10 bg-[#080808]/95 backdrop-blur-xl overflow-hidden"
          >
            <div className="px-4 py-4 flex flex-col gap-1">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-3 rounded-xl text-base font-medium text-white hover:bg-white/[0.05]"
              >
                Home
              </Link>
              <Link
                to="/book"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-3 rounded-xl text-base font-medium text-white hover:bg-white/[0.05]"
              >
                Book a ride
              </Link>
              <a
                href="/#services"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-3 rounded-xl text-base font-medium text-[#929292] hover:text-white hover:bg-white/[0.05]"
              >
                Fleet &amp; services
              </a>
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-3 rounded-xl text-base font-medium text-white hover:bg-white/[0.05]"
                  >
                    My trips &amp; account
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-2 px-3 py-3 rounded-xl text-base font-medium text-red-400 hover:bg-red-500/10 text-left flex items-center justify-between"
                  >
                    <span>Log out</span>
                    <LogOut className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2.5 pt-3 mt-2 border-t border-white/10">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="py-3 rounded-xl bg-[#111111] border border-white/15 text-center text-sm font-semibold text-white"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="py-3 rounded-xl bg-[#FFD400] text-center text-sm font-semibold text-[#080808]"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export default Navbar;
