import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Loader2, Lock, Mail, User } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { BrandLogo, HeroSupercar } from '../components/AutomotiveArt';

function Register() {
  const { setUser } = useContext(AuthContext);
  const [firstname, setFirstname] = useState('');
  const [lastname, setLastname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await api.post('/users/register', {
        fullname: {
          firstname,
          lastname,
        },
        email,
        password,
      });

      localStorage.setItem('token', response.data.token);
      setUser(response.data.user);
      toast.success('Account created!');
      navigate('/book');
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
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
              Membership
            </span>
            <h2 className="font-display text-4xl font-bold text-white mt-2 leading-tight">
              Move Beyond
              <br />
              Ordinary Journeys.
            </h2>
          </div>
        </div>

        <p className="relative z-10 text-xs text-[#929292]">
          Instant dispatch • Verified fleet • Transparent upfront fares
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
            Onboarding
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1.5">
            Create Rider Account
          </h1>
          <p className="text-sm text-[#929292] mt-2">
            Start booking precision urban mobility in seconds.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-display uppercase tracking-[0.14em] text-[#929292] block mb-2">
                  First Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#929292] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="John"
                    value={firstname}
                    onChange={(e) => setFirstname(e.target.value)}
                    className="w-full bg-[#111111] border border-[#252525] focus:border-[#FFD400] rounded-xl pl-10 pr-3 py-3.5 text-sm text-white placeholder-[#5a5a5a] outline-none transition"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-display uppercase tracking-[0.14em] text-[#929292] block mb-2">
                  Last Name
                </label>
                <input
                  type="text"
                  placeholder="Doe"
                  value={lastname}
                  onChange={(e) => setLastname(e.target.value)}
                  className="w-full bg-[#111111] border border-[#252525] focus:border-[#FFD400] rounded-xl px-4 py-3.5 text-sm text-white placeholder-[#5a5a5a] outline-none transition"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-display uppercase tracking-[0.14em] text-[#929292] block mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#929292] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#111111] border border-[#252525] focus:border-[#FFD400] rounded-xl pl-10 pr-4 py-3.5 text-sm text-white placeholder-[#5a5a5a] outline-none transition"
                  required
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
                  placeholder="Min 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#111111] border border-[#252525] focus:border-[#FFD400] rounded-xl pl-10 pr-4 py-3.5 text-sm text-white placeholder-[#5a5a5a] outline-none transition"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="neo-btn-yellow w-full py-4 rounded-xl font-display font-bold text-xs uppercase tracking-[0.18em] flex items-center justify-center gap-2 mt-2 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-[#929292] mt-8">
            Already have an account?{' '}
            <Link to="/login" className="text-[#FFD400] font-semibold hover:underline">
              Sign in here
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export default Register;
