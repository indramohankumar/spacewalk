import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Loader2, Lock, Mail } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { BrandLogo, HeroSupercar } from '../components/AutomotiveArt';

function Login() {
  const { setUser } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from || '/book';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await api.post('/users/login', {
        email,
        password,
      });
      localStorage.setItem('token', response.data.token);
      setUser(response.data.user);
      toast.success('Welcome back!');
      navigate(redirectTo, {
        state: location.state?.preferredVehicle
          ? { preferredVehicle: location.state.preferredVehicle }
          : undefined,
        replace: true,
      });
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] text-white grid grid-cols-1 lg:grid-cols-12">
      {/* Left Cinematic Visual Panel */}
      <div className="hidden lg:flex lg:col-span-6 relative flex-col justify-between p-12 border-r border-[#252525] overflow-hidden">
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 w-[520px] h-[520px] rounded-full blur-[120px] opacity-30"
          style={{ background: 'radial-gradient(circle, #FFD400 0%, transparent 70%)' }}
        />

        <Link to="/" className="relative z-10 w-fit">
          <BrandLogo size="md" showTagline />
        </Link>

        <div className="relative z-10 my-auto">
          <HeroSupercar />
          <div className="mt-8">
            <span className="text-[11px] font-display uppercase tracking-[0.22em] text-[#FFD400]">
              Rider Access
            </span>
            <h2 className="font-display text-4xl font-bold text-white mt-2 leading-tight">
              Your City.
              <br />
              On Demand.
            </h2>
          </div>
        </div>

        <p className="relative z-10 text-xs text-[#929292]">
          Real-time WebSocket dispatch • Encrypted Razorpay checkout
        </p>
      </div>

      {/* Right Auth Form */}
      <div className="lg:col-span-6 flex flex-col justify-center px-6 sm:px-12 lg:px-16 py-12">
        <div className="lg:hidden mb-10">
          <Link to="/">
            <BrandLogo size="md" />
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md mx-auto"
        >
          <span className="text-[11px] font-display uppercase tracking-[0.22em] text-[#FFD400]">
            Sign In
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1.5">
            Welcome Back
          </h1>
          <p className="text-sm text-[#929292] mt-2">
            Access your live map, trip history, and instant dispatch.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="text-xs font-display uppercase tracking-[0.14em] text-[#929292] block mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#929292] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="rider@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#111111] border border-[#252525] focus:border-[#FFD400] rounded-xl pl-10 pr-4 py-3.5 text-sm text-white placeholder-[#5a5a5a] outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-display uppercase tracking-[0.14em] text-[#929292] block mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#929292] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#111111] border border-[#252525] focus:border-[#FFD400] rounded-xl pl-10 pr-4 py-3.5 text-sm text-white placeholder-[#5a5a5a] outline-none transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="neo-btn-yellow w-full py-4 rounded-xl font-display font-bold text-xs uppercase tracking-[0.18em] flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing In...
                </>
              ) : (
                <>
                  Continue to Spacewalk
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-[#929292] mt-8">
            New to Spacewalk?{' '}
            <Link to="/register" className="text-[#FFD400] font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export default Login;
