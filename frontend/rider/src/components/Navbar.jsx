import React, { useContext, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LayoutDashboard, Navigation, LogOut, ArrowUpRight, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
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

  const navLinkClass = (path) =>
    `text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
      location.pathname === path ? 'text-[#FFD400]' : 'text-[#929292] hover:text-white'
    }`;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
        transparent
          ? 'bg-[#080808]/75 backdrop-blur-xl border-b border-[#252525]/70'
          : 'bg-[#080808]/90 backdrop-blur-xl border-b border-[#252525]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0 focus:outline-none">
          <BrandLogo size="sm" />
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-8">
          <Link to="/" className={navLinkClass('/')}>
            Home
          </Link>
          <a href="/#services" className="text-xs font-medium uppercase tracking-[0.16em] text-[#929292] hover:text-white transition-colors">
            Fleet
          </a>
          <Link to="/book" className={navLinkClass('/book')}>
            Book Ride
          </Link>
          {user && (
            <Link to="/dashboard" className={navLinkClass('/dashboard')}>
              Dashboard
            </Link>
          )}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/dashboard"
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-[#111111] border border-[#252525] hover:border-[#FFD400]/50 transition"
              >
                <span className="w-6 h-6 rounded-md bg-[#FFD400]/15 text-[#FFD400] flex items-center justify-center text-xs font-bold uppercase">
                  {user.fullname?.firstname?.[0] || <User className="w-3.5 h-3.5" />}
                </span>
                <span className="text-xs font-medium text-white capitalize">
                  {user.fullname?.firstname || 'Rider'}
                </span>
              </Link>
              <Link
                to="/book"
                className="neo-btn-yellow px-4 py-2 rounded-lg text-xs font-display font-bold uppercase tracking-[0.12em] inline-flex items-center gap-1.5"
              >
                <Navigation className="w-3.5 h-3.5" />
                Live Map
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="p-2 rounded-lg bg-[#111111] border border-[#252525] text-[#929292] hover:text-white hover:border-red-500/50 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#929292] hover:text-white transition"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="neo-btn-yellow px-4 py-2 rounded-lg text-xs font-display font-bold uppercase tracking-[0.12em] inline-flex items-center gap-1.5"
              >
                Get Started
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="md:hidden p-2 rounded-lg bg-[#111111] border border-[#252525] text-white"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-[#252525] bg-[#080808]/95 backdrop-blur-xl overflow-hidden"
          >
            <div className="px-4 py-4 flex flex-col gap-2">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-white hover:bg-[#111111]"
              >
                Home
              </Link>
              <Link
                to="/book"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-white hover:bg-[#111111] flex items-center justify-between"
              >
                <span>Book a Ride</span>
                <Navigation className="w-4 h-4 text-[#FFD400]" />
              </Link>
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2.5 rounded-lg text-sm font-medium text-white hover:bg-[#111111] flex items-center justify-between"
                  >
                    <span>Rider Dashboard</span>
                    <LayoutDashboard className="w-4 h-4 text-[#FFD400]" />
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-2 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 bg-red-500/10 border border-red-500/20 text-left flex items-center justify-between"
                  >
                    <span>Sign Out</span>
                    <LogOut className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-2.5 rounded-lg border border-[#252525] bg-[#111111] text-center text-xs font-semibold uppercase tracking-wider text-white"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="neo-btn-yellow px-4 py-2.5 rounded-lg text-center text-xs font-display font-bold uppercase tracking-wider"
                  >
                    Register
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
