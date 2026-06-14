import React, { useState } from 'react';
import { Lock, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface UpdatePasswordProps {
  currentUser: any;
  onCancel: () => void;
}

export default function UpdatePassword({ currentUser, onCancel }: UpdatePasswordProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Strength checkers
  const hasMinLength = newPassword.length >= 8 && newPassword.length <= 16;
  const hasUpper = /[A-Z]/.test(newPassword);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);
  const isFormValid = hasMinLength && hasUpper && hasSpecial && newPassword === confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!hasMinLength) {
      setError('New password must be between 8 and 16 characters.');
      return;
    }
    if (!hasUpper) {
      setError('New password must include at least one uppercase letter.');
      return;
    }
    if (!hasSpecial) {
      setError('New password must include at least one special character.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Confirm password must match the new password.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/users/update-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: currentUser.id,
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update password');
      }

      setSuccess('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      setTimeout(() => {
        onCancel();
      }, 1500);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.main
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-[#0f0f0f] border border-slate-800 rounded-2xl shadow-xl overflow-hidden"
    >
      <div className="p-6 bg-[#0c0c0c] border-b border-slate-800">
        <h2 className="text-lg font-serif italic text-slate-100">Update Password</h2>
        <p className="text-xs text-slate-500 mt-1">Keep your account secure by choosing a strong password.</p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-5 bg-[#0f0f0f]">
        {error && (
          <div className="p-3 bg-red-950/20 border border-red-900/50 rounded-xl text-xs font-mono text-red-400">
            {error}
          </div>
        )}

        {success && (
          <div className="p-3 bg-emerald-950/20 border border-emerald-900/50 rounded-xl text-xs text-emerald-400 flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Current Password */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300" htmlFor="currentPassword">
            Current Password
          </label>
          <div className="relative">
            <input
              id="currentPassword"
              type={showCurrent ? 'text' : 'password'}
              required
              placeholder="Enter current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-[#151515] border border-slate-850 rounded-xl text-xs focus:outline-none focus:border-slate-650 text-slate-200 placeholder:text-slate-700 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowCurrent(!showCurrent)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 bg-transparent cursor-pointer"
            >
              {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* New Password */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300" htmlFor="newPassword">
            New Password
          </label>
          <div className="relative">
            <input
              id="newPassword"
              type={showNew ? 'text' : 'password'}
              required
              placeholder="Create new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-[#151515] border border-slate-850 rounded-xl text-xs focus:outline-none focus:border-slate-650 text-slate-200 placeholder:text-slate-705 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowNew(!showNew)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-350 bg-transparent cursor-pointer"
            >
              {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {/* Guidelines interactive strength meter */}
          <div className="grid grid-cols-1 gap-1.5 mt-2 bg-[#111111] p-3 rounded-xl border border-slate-800/80 text-[10px] text-slate-500">
            <div className="flex items-center gap-1.5">
              <div className={`w-1.5 h-1.5 rounded-full ${hasMinLength ? 'bg-emerald-500' : 'bg-slate-700'}`} />
              <span className={hasMinLength ? 'text-slate-300 font-bold' : ''}>8-16 characters</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className={`w-1.5 h-1.5 rounded-full ${hasUpper ? 'bg-emerald-500' : 'bg-slate-700'}`} />
              <span className={hasUpper ? 'text-slate-300 font-bold' : ''}>1 uppercase letter</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className={`w-1.5 h-1.5 rounded-full ${hasSpecial ? 'bg-emerald-500' : 'bg-slate-700'}`} />
              <span className={hasSpecial ? 'text-slate-300 font-bold' : ''}>1 special character (e.g. @, #, $)</span>
            </div>
          </div>
        </div>

        {/* Confirm password */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300" htmlFor="confirmPassword">
            Confirm New Password
          </label>
          <div className="relative">
            <input
              id="confirmPassword"
              type={showConfirm ? 'text' : 'password'}
              required
              placeholder="Repeat new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-[#151515] border border-slate-850 rounded-xl text-xs focus:outline-none focus:border-slate-655 text-slate-200 placeholder:text-slate-705 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200 bg-transparent cursor-pointer"
            >
              {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {confirmPassword.length > 0 && newPassword !== confirmPassword && (
            <p className="text-red-400 text-[10px] font-bold mt-1">Passwords do not match</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting || !isFormValid}
            className="flex-1 bg-slate-100 hover:bg-white text-[#0a0a0a] font-bold py-2.5 px-4 rounded-lg text-xs shadow-md transition-all flex justify-center items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            {isSubmitting ? 'Updating...' : 'Update Password'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-[#0f0f0f] border border-slate-800 hover:border-slate-700 hover:bg-slate-800 text-slate-400 font-bold py-2.5 px-4 rounded-lg text-xs transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </form>
    </motion.main>
  );
}
