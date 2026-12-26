import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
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
    <div className="min-h-[100dvh] bg-[#080808] text-white grid grid-cols-1 lg:grid-cols-12">
      <div className="hidden lg:flex lg:col-span-6 relative flex-col justify-between p-12 border-r border-white/[0.08] overflow-hidden">
        <Link to="/" className="relative z-10 w-fit">
          <BrandLogo size="md" showTagline />
        </Link>

        <div className="relative z-10 my-auto">
          <HeroSupercar />
          <div className="mt-6">
            <h2 className="font-display text-4xl font-bold text-white leading-tight">
              Move beyond
              <br />
              ordinary journeys.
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
            Create account
          </h1>
          <p className="text-sm text-[#929292] mt-2">
            Get started with Space Walk in seconds.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[#b5b5b5] block mb-1.5">
                  First name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#929292] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="John"
                    value={firstname}
                    onChange={(e) => setFirstname(e.target.value)}
                    className="w-full h-12 bg-[#111111] border border-white/15 focus:border-[#FFD400] rounded-xl pl-10 pr-3 text-sm text-white placeholder-[#5a5a5a] outline-none transition"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-[#b5b5b5] block mb-1.5">
                  Last name
                </label>
                <input
                  type="text"
                  placeholder="Doe"
                  value={lastname}
                  onChange={(e) => setLastname(e.target.value)}
                  className="w-full h-12 bg-[#111111] border border-white/15 focus:border-[#FFD400] rounded-xl px-4 text-sm text-white placeholder-[#5a5a5a] outline-none transition"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#b5b5b5] block mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#929292] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-12 bg-[#111111] border border-white/15 focus:border-[#FFD400] rounded-xl pl-10 pr-4 text-sm text-white placeholder-[#5a5a5a] outline-none transition"
                  required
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
                  placeholder="Min 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-12 bg-[#111111] border border-white/15 focus:border-[#FFD400] rounded-xl pl-10 pr-4 text-sm text-white placeholder-[#5a5a5a] outline-none transition"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="bg-[#FFD400] hover:bg-[#ffe03d] text-[#080808] w-full h-12 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-2 transition mt-2 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-[#929292] mt-7">
            Already have an account?{' '}
            <Link to="/login" className="text-[#FFD400] font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
