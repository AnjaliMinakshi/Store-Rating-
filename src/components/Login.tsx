import React, { useState } from 'react';
import { Store, User, Shield, LogIn, Mail, Lock, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

interface LoginProps {
  onLoginSuccess: (user: any) => void;
  onNavigateToSignup: () => void;
}

export default function Login({ onLoginSuccess, onNavigateToSignup }: LoginProps) {
  const [selectedRole, setSelectedRole] = useState<'user' | 'owner' | 'admin'>('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, role: selectedRole }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Server connection error');
      }

      onLoginSuccess(data.user);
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
      className="w-full max-w-[1000px] flex flex-col md:flex-row bg-[#0f0f0f] rounded-2xl shadow-2xl overflow-hidden border border-slate-800"
    >
      {/* Left side: branding/hero illustration */}
      <section className="hidden md:flex flex-col justify-between w-1/2 p-12 bg-[#0c0c0c] relative overflow-hidden text-slate-300 border-r border-slate-800">
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/20 via-transparent to-transparent bg-cover" />
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-8 h-8 bg-slate-200 rounded flex items-center justify-center">
              <div className="w-4 h-4 bg-[#0a0a0a] rotate-45"></div>
            </div>
            <h1 className="text-slate-100 font-serif italic text-xl tracking-tight">StoreRate</h1>
          </div>
          <h2 className="font-serif text-3xl italic text-slate-100 mb-6 leading-tight">
            Objective insight for better decisions.
          </h2>
          <p className="font-sans text-slate-400 leading-relaxed text-sm max-w-[380px]">
            The unified rating system for stores, owners, and administrators. Seamlessly track customer experiences and build consumer trust.
          </p>
        </div>

        <div className="relative z-10 mt-auto pt-8">
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              <div className="w-9 h-9 rounded-full bg-slate-800 border-2 border-[#0c0c0c] flex items-center justify-center text-[10px] font-bold text-slate-300 uppercase">MA</div>
              <div className="w-9 h-9 rounded-full bg-slate-700 border-2 border-[#0c0c0c] flex items-center justify-center text-[10px] font-bold text-slate-300 uppercase">SL</div>
              <div className="w-9 h-9 rounded-full bg-slate-600 border-2 border-[#0c0c0c] flex items-center justify-center text-[10px] font-bold text-slate-300 uppercase">JD</div>
            </div>
            <span className="text-[10px] uppercase font-bold tracking-[0.16em] text-slate-500">
              TRUSTED BY 10k+ USERS
            </span>
          </div>
        </div>
      </section>

      {/* Right side: Login Form */}
      <section className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center bg-[#0f0f0f]">
        {/* Mobile Header */}
        <div className="md:hidden flex items-center gap-3 mb-8">
          <div className="w-6 h-6 bg-slate-200 rounded flex items-center justify-center">
            <div className="w-3 h-3 bg-[#0a0a0a] rotate-45"></div>
          </div>
          <span className="font-serif italic text-lg text-slate-100">StoreRate</span>
        </div>

        <div className="mb-6">
          <h3 className="text-2xl font-serif text-slate-100 italic">Welcome Back</h3>
          <p className="text-xs text-slate-550 mt-1.5 text-slate-500">Access your account and manage ratings.</p>
        </div>

        {error && (
          <div className="mb-6 p-3.5 bg-red-950/20 border border-red-900/50 rounded-xl text-xs font-mono text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {/* Role selector tab style */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
              I am a
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setSelectedRole('user')}
                className={`py-2 px-1 rounded-lg border text-xs font-medium transition-all duration-150 flex flex-col items-center gap-1 cursor-pointer ${
                  selectedRole === 'user'
                    ? 'bg-slate-800 border-slate-700 text-slate-100'
                    : 'border-slate-800 text-slate-400 bg-transparent hover:bg-slate-800/20'
                }`}
              >
                <Store className="w-4 h-4 text-slate-300" />
                <span className="text-[11px] font-medium">User</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedRole('owner')}
                className={`py-2 px-1 rounded-lg border text-xs font-medium transition-all duration-150 flex flex-col items-center gap-1 cursor-pointer ${
                  selectedRole === 'owner'
                    ? 'bg-slate-800 border-slate-700 text-slate-100'
                    : 'border-slate-800 text-slate-400 bg-transparent hover:bg-slate-800/20'
                }`}
              >
                <Store className="w-4 h-4 text-slate-300" />
                <span className="text-[11px] font-medium">Owner</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedRole('admin')}
                className={`py-2 px-1 rounded-lg border text-xs font-medium transition-all duration-150 flex flex-col items-center gap-1 cursor-pointer ${
                  selectedRole === 'admin'
                    ? 'bg-slate-800 border-slate-700 text-slate-100'
                    : 'border-slate-800 text-slate-400 bg-transparent hover:bg-slate-800/20'
                }`}
              >
                <Shield className="w-4 h-4 text-slate-300" />
                <span className="text-[11px] font-medium">Admin</span>
              </button>
            </div>
          </div>

          {/* Email Address */}
          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="text-xs font-semibold text-slate-300">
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
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#151515] border border-slate-800 text-slate-200 text-sm focus:outline-none focus:border-slate-600 transition-all placeholder:text-slate-700"
              />
            </div>
          </div>

          {/* Password */}
          <div className="flex flex-col gap-2">
            <label htmlFor="password" className="text-xs font-semibold text-slate-300">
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
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#151515] border border-slate-800 text-slate-200 text-sm focus:outline-none focus:border-slate-600 transition-all placeholder:text-slate-700"
              />
            </div>
          </div>

          {/* Action Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 py-3 bg-slate-100 hover:bg-white text-[#0a0a0a] font-semibold rounded-lg shadow-sm active:scale-[0.99] transition-all flex justify-center items-center gap-1.5 text-sm cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? 'Authenticating...' : 'Login'}
            <LogIn className="w-4 h-4 text-[#0a0a0a]" />
          </button>
        </form>

        <div className="text-center mt-8">
          <p className="text-xs text-slate-500">
            New to StoreRate?{' '}
            <button
              onClick={onNavigateToSignup}
              className="font-bold text-slate-300 hover:text-slate-150 hover:underline bg-transparent border-none p-0 cursor-pointer"
            >
              Sign Up
            </button>
          </p>
        </div>
      </section>
    </motion.main>
  );
}
