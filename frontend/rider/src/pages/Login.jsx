import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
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
    <div className="min-h-[100dvh] bg-[#080808] text-white grid grid-cols-1 lg:grid-cols-12">
      <div className="hidden lg:flex lg:col-span-6 relative flex-col justify-between p-12 border-r border-white/[0.08] overflow-hidden">
        <Link to="/" className="relative z-10 w-fit">
          <BrandLogo size="md" showTagline />
        </Link>

        <div className="relative z-10 my-auto">
          <HeroSupercar />
          <div className="mt-6">
            <h2 className="font-display text-4xl font-bold text-white leading-tight">
              Your city.
              <br />
              On demand.
            </h2>
          </div>
        </div>

        <p className="relative z-10 text-xs text-[#929292]">
          Space Walk Urban Mobility
        </p>
      </div>

      <div className="lg:col-span-6 flex flex-col justify-center px-5 sm:px-12 lg:px-16 py-10">
        <div className="lg:hidden mb-8">
          <Link to="/">
            <BrandLogo size="md" />
          </Link>
        </div>

        <div className="w-full max-w-md mx-auto">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Sign in
          </h1>
          <p className="text-sm text-[#929292] mt-2">
            Enter your account details to request a ride.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label className="text-xs font-medium text-[#b5b5b5] block mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#929292] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-12 bg-[#111111] border border-white/15 focus:border-[#FFD400] rounded-xl pl-10 pr-4 text-sm text-white placeholder-[#5a5a5a] outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#b5b5b5] block mb-1.5">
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
                  className="w-full h-12 bg-[#111111] border border-white/15 focus:border-[#FFD400] rounded-xl pl-10 pr-4 text-sm text-white placeholder-[#5a5a5a] outline-none transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="bg-[#FFD400] hover:bg-[#ffe03d] text-[#080808] w-full h-12 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60 mt-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-[#929292] mt-7">
            New to Space Walk?{' '}
            <Link to="/register" className="text-[#FFD400] font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
