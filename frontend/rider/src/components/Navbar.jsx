import React, { useContext, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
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

  const navLinkClass = (path) =>
    `text-sm font-medium transition-colors ${
      location.pathname === path ? 'text-white' : 'text-[#929292] hover:text-white'
    }`;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-200 ${
        transparent
          ? 'bg-[#080808]/80 backdrop-blur-md border-b border-white/[0.07]'
          : 'bg-[#080808]/95 backdrop-blur-md border-b border-[#252525]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-10">
          <Link to="/" className="shrink-0 focus:outline-none">
            <BrandLogo size="sm" />
          </Link>

          {/* Clean Grounded Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7">
            <Link to="/book" className={navLinkClass('/book')}>
              Ride
            </Link>
            <a
              href="/#services"
              className="text-sm font-medium text-[#929292] hover:text-white transition-colors"
            >
              Fleet
            </a>
            {user && (
              <Link to="/dashboard" className={navLinkClass('/dashboard')}>
                My trips
              </Link>
            )}
          </nav>
        </div>

        {/* Desktop Right Actions */}
        <div className="hidden md:flex items-center gap-5">
          {user ? (
            <>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 text-sm font-medium text-white/90 hover:text-white transition"
              >
                <span className="w-7 h-7 rounded-full bg-[#1a1a1a] border border-white/15 flex items-center justify-center text-xs font-semibold text-[#FFD400] uppercase">
                  {user.fullname?.firstname?.[0] || 'U'}
                </span>
                <span className="capitalize">{user.fullname?.firstname || 'Account'}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="text-sm font-medium text-[#929292] hover:text-white transition"
              >
                Log out
              </button>
              <Link
                to="/book"
                className="bg-[#FFD400] hover:bg-[#ffe03d] text-[#080808] px-4 py-2 rounded-full text-sm font-semibold transition"
              >
                Book a ride
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-white/85 hover:text-white transition"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="bg-[#FFD400] hover:bg-[#ffe03d] text-[#080808] px-4 py-2 rounded-full text-sm font-semibold transition"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Right Actions */}
        <div className="flex md:hidden items-center gap-2.5">
          <Link
            to={user ? '/book' : '/login'}
            className="bg-[#FFD400] text-[#080808] px-3.5 py-1.5 rounded-full text-xs font-semibold"
          >
            {user ? 'Book ride' : 'Log in'}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="p-2 rounded-full text-white hover:bg-white/10 transition"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Clean Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-white/10 bg-[#080808] overflow-hidden"
          >
            <div className="px-4 py-4 flex flex-col gap-1">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-3 rounded-xl text-base font-medium text-white hover:bg-[#111111]"
              >
                Home
              </Link>
              <Link
                to="/book"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-3 rounded-xl text-base font-medium text-white hover:bg-[#111111]"
              >
                Book a ride
              </Link>
              <a
                href="/#services"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-3 rounded-xl text-base font-medium text-[#929292] hover:text-white hover:bg-[#111111]"
              >
                Fleet &amp; services
              </a>
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-3 rounded-xl text-base font-medium text-white hover:bg-[#111111]"
                  >
                    My trips &amp; account
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-2 px-3 py-3 rounded-xl text-base font-medium text-red-400 hover:bg-red-500/10 text-left"
                  >
                    Log out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2.5 pt-3 mt-2 border-t border-white/10">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="py-3 rounded-xl bg-[#111111] border border-[#252525] text-center text-sm font-semibold text-white"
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
