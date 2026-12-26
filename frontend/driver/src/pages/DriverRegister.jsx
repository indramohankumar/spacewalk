import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Loader2, AlertTriangle } from 'lucide-react';
import DriverAuthContext from '../context/DriverAuthContext';
import api from '../services/api';
import { BrandLogo, HeroSupercar } from '../componenets/AutomotiveArt';

function DriverRegister() {
  const { setDriver } = useContext(DriverAuthContext);
  const navigate = useNavigate();
  const [firstname, setFirstname] = useState('');
  const [lastname, setLastname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [vehicleColor, setVehicleColor] = useState('');
  const [plateNumber, setPlateNumber] = useState('');
  const [capacity, setCapacity] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const response = await api.post('/drivers/register', {
        fullname: {
          firstname,
          lastname,
        },
        email,
        password,
        vehicle: {
          model: vehicleModel,
          color: vehicleColor,
          plateNumber: plateNumber,
          capacity: Number(capacity),
        },
      });
      localStorage.setItem('token', response.data.token);
      setDriver(response.data.driver);
      navigate('/driverhome');
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed. Try again.';
      setErrorMsg(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] text-white grid grid-cols-1 lg:grid-cols-12">
      {/* Left Visual */}
      <div className="hidden lg:flex lg:col-span-5 relative flex-col justify-between p-12 border-r border-[#252525] overflow-hidden">
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 w-[480px] h-[480px] rounded-full blur-[120px] opacity-30"
          style={{ background: 'radial-gradient(circle, #FFD400 0%, transparent 70%)' }}
        />
        <BrandLogo size="md" showTagline />
        <div className="relative z-10 my-auto">
          <HeroSupercar />
          <div className="mt-8">
            <span className="text-[11px] font-display uppercase tracking-[0.22em] text-[#FFD400]">
              Fleet Onboarding
            </span>
            <h2 className="font-display text-3xl font-bold text-white mt-2 leading-tight">
              Drive with Precision.
              <br />
              Earn on Your Terms.
            </h2>
          </div>
        </div>
        <p className="relative z-10 text-xs text-[#929292]">
          Spacewalk Captain Network
        </p>
      </div>

      {/* Right Form */}
      <div className="lg:col-span-7 flex flex-col justify-center px-6 sm:px-12 lg:px-16 py-10">
        <div className="lg:hidden mb-8">
          <BrandLogo size="md" showTagline />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-lg mx-auto"
        >
          <span className="text-[11px] font-display uppercase tracking-[0.22em] text-[#FFD400]">
            Registration
          </span>
          <h1 className="font-display text-3xl font-bold text-white mt-1">
            Create Captain Account
          </h1>
          <p className="text-sm text-[#929292] mt-1.5">
            Register your profile and vehicle details to activate live dispatch.
          </p>

          {errorMsg && (
            <div className="mt-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/40 text-xs text-red-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-display uppercase tracking-[0.14em] text-[#929292] block mb-2">
                Full Name
              </label>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="First name"
                  value={firstname}
                  onChange={(e) => setFirstname(e.target.value)}
                  className="w-full bg-[#111111] border border-[#252525] focus:border-[#FFD400] px-4 py-3 rounded-xl text-sm text-white placeholder-[#5a5a5a] outline-none transition"
                />
                <input
                  type="text"
                  placeholder="Last name"
                  value={lastname}
                  onChange={(e) => setLastname(e.target.value)}
                  className="w-full bg-[#111111] border border-[#252525] focus:border-[#FFD400] px-4 py-3 rounded-xl text-sm text-white placeholder-[#5a5a5a] outline-none transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-display uppercase tracking-[0.14em] text-[#929292] block mb-2">
                  Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="captain@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#111111] border border-[#252525] focus:border-[#FFD400] px-4 py-3 rounded-xl text-sm text-white placeholder-[#5a5a5a] outline-none transition"
                />
              </div>
              <div>
                <label className="text-xs font-display uppercase tracking-[0.14em] text-[#929292] block mb-2">
                  Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="Min 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#111111] border border-[#252525] focus:border-[#FFD400] px-4 py-3 rounded-xl text-sm text-white placeholder-[#5a5a5a] outline-none transition"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 py-2">
              <div className="flex-1 h-px bg-[#252525]" />
              <span className="text-[10px] font-display uppercase tracking-[0.22em] text-[#FFD400]">
                Vehicle Specifications
              </span>
              <div className="flex-1 h-px bg-[#252525]" />
            </div>

            <div>
              <label className="text-xs font-display uppercase tracking-[0.14em] text-[#929292] block mb-2">
                Vehicle Model
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Toyota Innova, Honda City"
                value={vehicleModel}
                onChange={(e) => setVehicleModel(e.target.value)}
                className="w-full bg-[#111111] border border-[#252525] focus:border-[#FFD400] px-4 py-3 rounded-xl text-sm text-white placeholder-[#5a5a5a] outline-none transition"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-display uppercase tracking-[0.14em] text-[#929292] block mb-2">
                  Color
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Obsidian Black"
                  value={vehicleColor}
                  onChange={(e) => setVehicleColor(e.target.value)}
                  className="w-full bg-[#111111] border border-[#252525] focus:border-[#FFD400] px-4 py-3 rounded-xl text-sm text-white placeholder-[#5a5a5a] outline-none transition"
                />
              </div>
              <div>
                <label className="text-xs font-display uppercase tracking-[0.14em] text-[#929292] block mb-2">
                  Plate Number
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MH 12 AB 1234"
                  value={plateNumber}
                  onChange={(e) => setPlateNumber(e.target.value)}
                  className="w-full bg-[#111111] border border-[#252525] focus:border-[#FFD400] px-4 py-3 rounded-xl text-sm text-white placeholder-[#5a5a5a] outline-none transition uppercase"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-display uppercase tracking-[0.14em] text-[#929292] block mb-2">
                Seating Capacity
              </label>
              <select
                required
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="w-full bg-[#111111] border border-[#252525] focus:border-[#FFD400] px-4 py-3 rounded-xl text-sm text-white outline-none transition"
              >
                <option value="" className="bg-[#111111]">
                  Select capacity
                </option>
                <option value="2" className="bg-[#111111]">
                  2 seats (Motorcycle)
                </option>
                <option value="3" className="bg-[#111111]">
                  3 seats (Auto)
                </option>
                <option value="4" className="bg-[#111111]">
                  4 seats (Car / Sedan)
                </option>
                <option value="6" className="bg-[#111111]">
                  6 seats (SUV)
                </option>
              </select>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="neo-btn-yellow w-full py-4 rounded-xl font-display font-bold text-xs uppercase tracking-[0.18em] flex items-center justify-center gap-2 mt-2 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Registering...
                </>
              ) : (
                <>
                  Activate Captain Account
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-[#929292] mt-6">
            Already registered?{' '}
            <Link to="/driverlogin" className="text-[#FFD400] font-semibold hover:underline">
              Sign in here
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export default DriverRegister;
