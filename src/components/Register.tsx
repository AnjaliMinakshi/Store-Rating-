import React, { useState } from 'react';
import { Mail, Lock, ArrowLeft, User as UserIcon, MapPin, Info, CheckCircle, Shield, Store, Globe } from 'lucide-react';
import { motion } from 'motion/react';

interface RegisterProps {
  onRegisterSuccess: () => void;
  onNavigateToLogin: () => void;
}

export default function Register({ onRegisterSuccess, onNavigateToLogin }: RegisterProps) {
  const [selectedRole, setSelectedRole] = useState<'user' | 'owner' | 'admin'>('user');

  // Input states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');

  // Store owner business states
  const [storeName, setStoreName] = useState('');
  const [storeEmail, setStoreEmail] = useState('');
  const [storeAddress, setStoreAddress] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Field validation live status
  const nameValid = name.length >= 3 && name.length <= 60;
  const addressValid = address.length <= 400;
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const pwdLength = password.length >= 8 && password.length <= 16;
  const pwdUpper = /[A-Z]/.test(password);
  const pwdSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  const passwordValid = pwdLength && pwdUpper && pwdSpecial;

  // Store owner business validations
  const storeNameValid = storeName.length >= 3 && storeName.length <= 60;
  const storeEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(storeEmail);
  const storeAddressValid = storeAddress.length <= 400;

  const getFormProgressValidity = () => {
    if (!nameValid || !emailValid || !address || !addressValid || !passwordValid) {
      return false;
    }
    if (selectedRole === 'owner') {
      if (!storeNameValid || !storeEmailValid || !storeAddress || !storeAddressValid) {
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!nameValid) {
      setError('Full Name must be between 3 and 60 characters.');
      return;
    }
    if (!emailValid) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!address) {
      setError('Business Address is required.');
      return;
    }
    if (!addressValid) {
      setError('Address cannot exceed 400 characters.');
      return;
    }
    if (!passwordValid) {
      setError('Password does not meet validation criteria (8-16 chars, 1 uppercase, 1 special).');
      return;
    }

    if (selectedRole === 'owner') {
      if (!storeNameValid) {
        setError('Store Name must be between 3 and 60 characters.');
        return;
      }
      if (!storeEmailValid) {
        setError('Please enter a valid store business email address.');
        return;
      }
      if (!storeAddress || !storeAddressValid) {
        setError('Store Address is required and cannot exceed 400 characters.');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const payload: any = {
        name,
        email,
        address,
        password,
        role: selectedRole
      };

      if (selectedRole === 'owner') {
        payload.storeName = storeName;
        payload.storeEmail = storeEmail;
        payload.storeAddress = storeAddress;
      }

      const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Server registration error');
      }

      setSuccess(true);
      setTimeout(() => {
        onRegisterSuccess();
      }, 1500);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.main 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-[1054px] flex flex-col md:flex-row bg-[#0f0f0f] rounded-2xl shadow-2xl overflow-hidden border border-slate-800"
    >
      {/* Branding Column */}
      <section className="hidden md:flex flex-col justify-between w-[35%] p-10 bg-[#0c0c0c] relative overflow-hidden text-slate-300 border-r border-slate-800">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-8 h-8 bg-slate-200 rounded flex items-center justify-center">
              <div className="w-4 h-4 bg-[#0a0a0a] rotate-45"></div>
            </div>
            <h1 className="text-slate-100 font-serif italic text-xl tracking-tight">StoreRate</h1>
          </div>
          <h2 className="text-xl font-serif italic text-slate-100 mb-4">Create Account</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Join the transparent store rating ecosystem. Objective feedback, validated reviews, and real-time business performance analytics.
          </p>

          <div className="mt-8 p-3.5 bg-slate-900/60 border border-slate-800/80 rounded-xl">
            <h3 className="text-[10px] font-bold tracking-wider text-slate-400 uppercase mb-2">Role Permissions Summary:</h3>
            {selectedRole === 'user' && (
              <p className="text-[11px] text-slate-500 leading-normal">
                As a <span className="font-bold text-slate-300">Normal User</span>, you can browse all registered stores, read public reviews/ratings, and dynamically submit or modify your absolute store rating logs.
              </p>
            )}
            {selectedRole === 'owner' && (
              <p className="text-[11px] text-slate-500 leading-normal">
                As a <span className="font-bold text-slate-300">Store Owner</span>, you will see a detailed dashboard of your linked business, manage corporate profile details, and read ratings of your customers.
              </p>
            )}
            {selectedRole === 'admin' && (
              <p className="text-[11px] text-slate-500 leading-normal">
                As a <span className="font-bold text-slate-300">System Admin</span>, you gain absolute operational control to add or remove any stores, manage users, and view global performance stats.
              </p>
            )}
          </div>
        </div>

        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-lg bg-slate-800/50 border border-slate-700/30">
              <CheckCircle className="w-4 h-4 text-slate-300" />
            </span>
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
              Verified Reviews Only
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-lg bg-slate-800/50 border border-slate-700/30">
              <CheckCircle className="w-4 h-4 text-slate-300" />
            </span>
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
              Anti-Fraud Security
            </span>
          </div>
        </div>

        <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-slate-900 rounded-full opacity-10 blur-3xl"></div>
      </section>

      {/* Form Column */}
      <section className="w-full md:w-[65%] p-6 md:p-10 bg-[#0f0f0f] max-h-[90vh] overflow-y-auto no-scrollbar">
        <div className="max-w-[540px] mx-auto">
          {/* Mobile Header Logo */}
          <div className="md:hidden flex items-center gap-3 mb-6">
            <div className="w-6 h-6 bg-slate-200 rounded flex items-center justify-center">
              <div className="w-3 h-3 bg-[#0a0a0a] rotate-45"></div>
            </div>
            <span className="font-serif italic text-lg text-slate-100">StoreRate</span>
          </div>

          <div className="mb-6">
            <h2 id="register-header" className="text-2xl font-serif italic text-slate-100">Register New Account</h2>
            <p className="text-xs text-slate-505 text-slate-500 mt-1">Complete the separate role criteria form to join StoreRate.</p>
          </div>

          {/* Role selector tab style */}
          <div className="flex flex-col gap-2 mb-6 bg-slate-900/40 p-1.5 border border-slate-850 rounded-xl">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 pl-1.5 py-1 text-slate-500">
              I am registering as an
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                id="register-role-user"
                onClick={() => {
                  setSelectedRole('user');
                  setError('');
                }}
                className={`py-2.5 px-2 rounded-lg border text-xs font-semibold transition-all duration-150 flex flex-col items-center gap-1 cursor-pointer ${
                  selectedRole === 'user'
                    ? 'bg-slate-850 border-slate-700 text-slate-200 shadow-sm'
                    : 'border-transparent text-slate-500 bg-transparent hover:text-slate-305'
                }`}
              >
                <UserIcon className="w-4 h-4" />
                <span className="text-[10px] uppercase tracking-wide">User</span>
              </button>
              <button
                type="button"
                id="register-role-owner"
                onClick={() => {
                  setSelectedRole('owner');
                  setError('');
                }}
                className={`py-2.5 px-2 rounded-lg border text-xs font-semibold transition-all duration-150 flex flex-col items-center gap-1 cursor-pointer ${
                  selectedRole === 'owner'
                    ? 'bg-slate-850 border-slate-700 text-slate-200 shadow-sm'
                    : 'border-transparent text-slate-500 bg-transparent hover:text-slate-305'
                }`}
              >
                <Store className="w-4 h-4" />
                <span className="text-[10px] uppercase tracking-wide">Owner</span>
              </button>
              <button
                type="button"
                id="register-role-admin"
                onClick={() => {
                  setSelectedRole('admin');
                  setError('');
                }}
                className={`py-2.5 px-2 rounded-lg border text-xs font-semibold transition-all duration-150 flex flex-col items-center gap-1 cursor-pointer ${
                  selectedRole === 'admin'
                    ? 'bg-slate-850 border-slate-700 text-slate-200 shadow-sm'
                    : 'border-transparent text-slate-500 bg-transparent hover:text-slate-305'
                }`}
              >
                <Shield className="w-4 h-4" />
                <span className="text-[10px] uppercase tracking-wide">Admin</span>
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-3.5 bg-red-950/20 border border-red-900/50 rounded-xl text-xs font-mono text-red-400">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-6 p-3.5 bg-emerald-950/20 border border-emerald-900/40 rounded-xl text-xs font-sans text-emerald-400 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Registration completed! Redirecting to login...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* --- PERSONAL / COMMON FIELDS --- */}
            <div className="p-4 bg-slate-900/20 border border-slate-800/60 rounded-xl space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800/80 pb-2">
                User Credentials
              </h3>

              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-350 text-slate-300" htmlFor="name">
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600 w-4 h-4" />
                  <input
                    id="name"
                    type="text"
                    required
                    placeholder="John Alexander Smith"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={60}
                    className={`w-full pl-10 pr-4 py-2 rounded-lg text-xs focus:outline-none transition-all bg-[#151515] border ${
                      name.length > 0 && !nameValid ? 'border-red-900 text-red-300' : 'border-slate-800 text-slate-200 focus:border-slate-605'
                    }`}
                  />
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-500 px-1 pt-0.5">
                  <span className="flex items-center gap-1">
                    <Info className="w-3.5 h-3.5 text-slate-600" /> Required: 3 to 60 characters.
                  </span>
                  <span>{name.length}/60</span>
                </div>
              </div>

              {/* Email Address */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-350 text-slate-300" htmlFor="email">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600 w-4 h-4" />
                  <input
                    id="email"
                    type="email"
                    required
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2 rounded-lg text-xs focus:outline-none transition-all bg-[#151515] border ${
                      email.length > 0 && !emailValid ? 'border-red-900 text-red-300' : 'border-slate-800 text-slate-200 focus:border-slate-605'
                    }`}
                  />
                </div>
                <p className="text-[10px] text-slate-505 text-slate-500 px-1 pt-0.5">
                  Please enter a valid professional email address.
                </p>
              </div>

              {/* Business Address */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-350 text-slate-300" htmlFor="address">
                  Business Address
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 text-slate-600 w-4 h-4" />
                  <textarea
                    id="address"
                    required
                    placeholder="Street, City, Zip Code"
                    rows={2}
                    maxLength={400}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2 rounded-lg text-xs focus:outline-none transition-all resize-none bg-[#151515] border ${
                      address.length > 400 ? 'border-red-900 text-red-300' : 'border-slate-800 text-slate-200 focus:border-slate-605'
                    }`}
                  />
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-500 px-1 pt-0.5">
                  <span>Full physical address (Max 400 chars).</span>
                  <span>{address.length}/400</span>
                </div>
              </div>
            </div>

            {/* --- OWNER EXCLUSIVE STORE FIELDS --- */}
            {selectedRole === 'owner' && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="p-4 bg-slate-900/20 border border-slate-800/60 rounded-xl space-y-4"
              >
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800/80 pb-2 flex items-center gap-1.5">
                  <Store className="w-4 h-4 text-slate-400" />
                  Linked Corporate Store Registration
                </h3>

                {/* Store Name */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-300" htmlFor="storeName">
                    Corporate Store Name *
                  </label>
                  <div className="relative">
                    <Store className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-6ff text-slate-600 w-4 h-4" />
                    <input
                      id="storeName"
                      type="text"
                      required={selectedRole === 'owner'}
                      placeholder="e.g., Luxe Threads Boutique LLC"
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      maxLength={60}
                      className={`w-full pl-10 pr-4 py-2 rounded-lg text-xs focus:outline-none transition-all bg-[#151515] border ${
                        storeName.length > 0 && !storeNameValid ? 'border-red-900 text-red-303' : 'border-slate-800 text-slate-200 focus:border-slate-605'
                      }`}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-500 px-1 pt-0.5">
                    <span>Must be between 3-60 characters.</span>
                    <span>{storeName.length}/60</span>
                  </div>
                </div>

                {/* Store Email */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-300" htmlFor="storeEmail">
                    Business Email *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-6bb text-slate-600 w-4 h-4" />
                    <input
                      id="storeEmail"
                      type="email"
                      required={selectedRole === 'owner'}
                      placeholder="admin@business.com"
                      value={storeEmail}
                      onChange={(e) => setStoreEmail(e.target.value)}
                      className={`w-full pl-10 pr-4 py-2 rounded-lg text-xs focus:outline-none transition-all bg-[#151515] border ${
                        storeEmail.length > 0 && !storeEmailValid ? 'border-red-905 text-red-303' : 'border-slate-800 text-slate-200 focus:border-slate-605'
                      }`}
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 px-1 pt-0.5">
                    Used for all official store and customer rating administration messages.
                  </p>
                </div>

                {/* Store Address */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-300" htmlFor="storeAddress">
                    Business Address *
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 text-slate-600 w-4 h-4" />
                    <textarea
                      id="storeAddress"
                      required={selectedRole === 'owner'}
                      placeholder="Full street address, suite, city, and zip code..."
                      rows={2}
                      maxLength={400}
                      value={storeAddress}
                      onChange={(e) => setStoreAddress(e.target.value)}
                      className={`w-full pl-10 pr-4 py-2 rounded-lg text-xs focus:outline-none transition-all resize-none bg-[#151515] border ${
                        storeAddress.length > 400 ? 'border-red-900 text-red-300' : 'border-slate-800 text-slate-200 focus:border-slate-605'
                      }`}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-500 px-1 pt-0.5">
                    <span>Maximum 400 characters allowed.</span>
                    <span>{storeAddress.length}/400</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* --- PASSWORD & WRAP UP --- */}
            <div className="p-4 bg-slate-900/20 border border-slate-800/60 rounded-xl space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800/80 pb-2">
                Security Password
              </h3>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-350 text-slate-300" htmlFor="password">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600 w-4 h-4" />
                  <input
                    id="password"
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2 rounded-lg text-xs focus:outline-none transition-all bg-[#151515] border ${
                      password.length > 0 && !passwordValid ? 'border-red-900 text-red-305' : 'border-slate-800 text-slate-200 focus:border-slate-605'
                    }`}
                  />
                </div>
                {/* Guidelines checklist */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-3 bg-slate-950/60 rounded-xl text-[10px] text-slate-500 border border-slate-900">
                  <div className="flex items-center gap-1.5">
                    <div className={`w-1.5 h-1.5 rounded-full ${pwdLength ? 'bg-emerald-500 shadow-sm' : 'bg-slate-705 bg-slate-700'}`} />
                    <span className={pwdLength ? 'text-slate-300' : ''}>8-16 characters</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className={`w-1.5 h-1.5 rounded-full ${pwdUpper ? 'bg-emerald-500 shadow-sm' : 'bg-slate-705 bg-slate-700'}`} />
                    <span className={pwdUpper ? 'text-slate-300' : ''}>1 uppercase letter</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className={`w-1.5 h-1.5 rounded-full ${pwdSpecial ? 'bg-emerald-500 shadow-sm' : 'bg-slate-705 bg-slate-700'}`} />
                    <span className={pwdSpecial ? 'text-slate-300' : ''}>1 special char</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 flex flex-col gap-3">
              <button
                type="submit"
                id="register-submit-button"
                disabled={isSubmitting || success || !getFormProgressValidity()}
                className="w-full py-3 bg-slate-100 hover:bg-white text-[#0a0a0a] font-bold rounded-lg text-xs transition-all shadow-md cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Creating Account...' : 'Sign Up'}
              </button>

              <button
                type="button"
                id="register-back-login"
                onClick={onNavigateToLogin}
                className="w-full py-3 bg-transparent hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 font-semibold rounded-lg text-xs transition-all cursor-pointer"
              >
                Back to Login
              </button>
            </div>
          </form>

          <p className="mt-8 text-center text-[10px] text-slate-600 leading-relaxed uppercase tracking-widest font-semibold">
            By signing up, you agree to the StoreRate Terms of Service and Privacy Policy.
          </p>
        </div>
      </section>
    </motion.main>
  );
}
