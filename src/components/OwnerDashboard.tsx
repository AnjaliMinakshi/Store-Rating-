import React, { useState, useEffect } from 'react';
import { Store, User, Star, LogOut, TrendingUp, Smile, CheckCircle, RefreshCw, Key, Shield, Info, Edit, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import UpdatePassword from './UpdatePassword';

interface OwnerDashboardProps {
  currentUser: any;
  onLogout: () => void;
  onUpdateCurrentUser: (user: any) => void;
}

export default function OwnerDashboard({ currentUser, onLogout, onUpdateCurrentUser }: OwnerDashboardProps) {
  const [details, setDetails] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState<'home' | 'dashboard' | 'profile'>('home');
  const [loading, setLoading] = useState(false);
  const [sortField, setSortField] = useState<'userName' | 'rating' | 'updatedAt'>('updatedAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Edit Profile States
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(currentUser.name || '');
  const [editEmail, setEditEmail] = useState(currentUser.email || '');
  const [editAddress, setEditAddress] = useState(currentUser.address || '');
  const [editStoreName, setEditStoreName] = useState('');
  const [editStoreAddress, setEditStoreAddress] = useState('');
  const [editError, setEditError] = useState('');
  const [editSuccess, setEditSuccess] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const fetchDetails = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/owner/details/${currentUser.id}`);
      if (response.ok) {
        const data = await response.json();
        setDetails(data);
        // Pre-fill store details
        setEditStoreName(data.storeName || '');
        setEditStoreAddress(data.address || '');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [currentUser.id]);

  const handleSort = (field: 'userName' | 'rating' | 'updatedAt') => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditError('');
    setEditSuccess('');

    if (editName.length < 3 || editName.length > 60) {
      setEditError('Personal Name must be 3 to 60 characters long.');
      return;
    }
    if (editStoreName.length < 3 || editStoreName.length > 60) {
      setEditError('Enterprise Store Name must be 3 to 60 characters long for ratings compliance.');
      return;
    }
    if (editAddress.length > 400 || editStoreAddress.length > 400) {
      setEditError('Addresses cannot exceed 400 characters.');
      return;
    }

    setIsSavingProfile(true);

    try {
      const response = await fetch('/api/owner/update-profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: currentUser.id,
          name: editName,
          email: editEmail,
          address: editAddress,
          storeName: editStoreName,
          storeAddress: editStoreAddress
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update owner profile details.');
      }

      setEditSuccess('Your profile and corporate store details have been persisted successfully!');
      
      // Update state
      onUpdateCurrentUser(data.user);
      
      setTimeout(() => {
        setIsEditingProfile(false);
        fetchDetails();
      }, 1500);
    } catch (err: any) {
      setEditError(err.message);
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Sorting logic for submitted ratings
  const sortedRatings = details?.usersWhoRated ? [...details.usersWhoRated].sort((a: any, b: any) => {
    let blockA = a[sortField];
    let blockB = b[sortField];

    if (sortField === 'updatedAt') {
      blockA = new Date(blockA).getTime();
      blockB = new Date(blockB).getTime();
    }

    if (blockA < blockB) return sortDirection === 'asc' ? -1 : 1;
    if (blockA > blockB) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  }) : [];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-slate-300 flex flex-col font-sans">
      
      {/* Top Header Navigation Bar (Top-placed per requirements) */}
      <header className="sticky top-0 z-40 bg-[#0f0f0f]/95 backdrop-blur-md border-b border-slate-800 w-full">
        <div className="flex flex-col sm:flex-row justify-between items-center px-6 py-4 max-w-7xl mx-auto w-full gap-4">
          
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 bg-slate-200 rounded flex items-center justify-center">
              <div className="w-3 h-3 bg-[#0a0a0a] rotate-45"></div>
            </div>
            <span className="font-serif italic text-base text-slate-100 tracking-tight">StoreRate</span>
          </div>

          {/* Unified High-End Top Navigation Tabs */}
          <nav className="flex items-center gap-1.5 bg-[#070707] border border-slate-800/80 p-1 rounded-full">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'home'
                  ? 'bg-slate-100 text-[#0a0a0a]'
                  : 'text-slate-400 hover:text-slate-250'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              Home
            </button>
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'dashboard'
                  ? 'bg-slate-100 text-[#0a0a0a]'
                  : 'text-slate-400 hover:text-slate-250'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'profile'
                  ? 'bg-slate-100 text-[#0a0a0a]'
                  : 'text-slate-400 hover:text-slate-250'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              Profile Settings
            </button>
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden lg:inline text-xs font-semibold text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-full">
              Merchant: {currentUser.name.split(' ')[0]}
            </span>
            <button
              onClick={onLogout}
              className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-950/20 rounded-lg transition-colors cursor-pointer flex items-center gap-1 text-xs font-semibold border border-transparent hover:border-red-900/30"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>

        </div>
      </header>

      {/* Content Canvas */}
      <main className="flex-grow w-full max-w-7xl mx-auto px-6 py-8 pb-32">
        {loading && !details ? (
          <div className="flex flex-col items-center justify-center py-20">
            <RefreshCw className="w-8 h-8 text-slate-500 animate-spin mb-2" />
            <span className="text-xs text-slate-500 font-semibold">Gathering dashboard stats...</span>
          </div>
        ) : !details ? (
          <div className="text-center py-12 bg-[#0f0f0f] rounded-xl border border-slate-800 max-w-2xl mx-auto">
            <p className="text-sm font-semibold text-slate-505 text-slate-500">Could not load linked merchant store data.</p>
          </div>
        ) : (
          <div className="space-y-8">
            
            {/* VIEW 1: HOME (METRICS OVERVIEW) */}
            {activeTab === 'home' && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                {/* Hero Overview Card */}
                <section className="relative overflow-hidden rounded-2xl bg-[#0f0f0f] border border-slate-800 p-8 shadow-2xl">
                  <div className="absolute -top-12 -right-12 w-48 h-48 bg-slate-900/50 rounded-full blur-3xl"></div>
                  <div className="absolute top-1/2 left-0 w-32 h-32 bg-slate-900/40 rounded-full blur-2xl"></div>

                  <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div>
                      <span className="text-[10px] font-bold tracking-[0.2em] text-slate-500 uppercase mb-2 block">
                        GLOBAL PERFORMANCE
                      </span>
                      <h3 className="text-3xl font-serif italic text-slate-100 mb-3 tracking-tight">
                        {details.storeName}
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-4">
                        <MapPin className="w-3.5 h-3.5 text-slate-600" />
                        <span>{details.address}</span>
                      </div>
                      <p className="text-slate-400 text-sm max-w-lg leading-relaxed">
                        Your enterprise store rating status is active. Build consumer confidence by providing premier services and encouraging transparent reviews.
                      </p>
                    </div>

                    <div className="flex flex-col items-center bg-[#121212] p-6 rounded-xl border border-slate-850 min-w-[240px]">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                        AVERAGE RATING
                      </span>
                      <div className="flex items-end gap-1 mb-1.5">
                        <span className="text-4xl font-serif italic font-black text-slate-100 leading-none">
                          {details.averageRating > 0 ? details.averageRating : '0.0'}
                        </span>
                        <span className="text-sm font-bold text-slate-500">/ 5.0</span>
                      </div>
                      <div className="flex gap-0.5 mb-2">
                        {[1, 2, 3, 4, 5].map((star) => {
                          const floor = Math.floor(details.averageRating);
                          const isFilled = star <= floor;
                          return (
                            <Star
                              key={star}
                              className={`w-4 h-4 ${
                                isFilled
                                  ? 'text-amber-500 fill-amber-500'
                                  : 'text-slate-800'
                              }`}
                            />
                          );
                        })}
                      </div>
                      <span className="text-xs text-slate-500 font-medium">
                        Based on {details.ratingsCount} review statements
                      </span>
                    </div>
                  </div>
                </section>

                {/* Bento widgets Grid */}
                <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Widget 1 Review Volume */}
                  <div className="bg-[#0f0f0f] border border-slate-800 p-6 rounded-2xl flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="p-3 bg-[#151515] text-slate-200 border border-slate-800 rounded-xl">
                          <TrendingUp className="w-5 h-5" />
                        </span>
                        <span className="text-xs font-bold text-emerald-400">+12.4%</span>
                      </div>
                      <h4 className="text-sm font-semibold mt-4 text-slate-100">Review Volume</h4>
                      <p className="text-xs text-slate-500 mt-1">Compared to last month</p>
                    </div>
                    <div className="mt-4 h-12 w-full flex items-end gap-1.5">
                      <div className="bg-slate-900 w-full h-1/2 rounded-t-xs" />
                      <div className="bg-slate-900 w-full h-2/3 rounded-t-xs" />
                      <div className="bg-slate-800 w-full h-3/4 rounded-t-xs" />
                      <div className="bg-slate-305 bg-slate-300 w-full h-full rounded-t-xs" />
                    </div>
                  </div>

                  {/* Widget 2 sentiment */}
                  <div className="bg-[#0f0f0f] border border-slate-800 p-6 rounded-2xl">
                    <span className="p-3 bg-[#151515] text-slate-200 border border-slate-800 rounded-xl inline-block mb-3">
                      <Smile className="w-5 h-5" />
                    </span>
                    <h4 className="text-sm font-semibold text-slate-100">Customer Sentiment</h4>
                    <p className="text-[11px] text-slate-505 text-slate-500 mt-0.5 mb-6">Dominant emotion: Optimistic</p>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold text-slate-400">
                        <span>Positive Ratings Ratio</span>
                        <span>94%</span>
                      </div>
                      <div className="w-full bg-[#181818] h-2 rounded-full overflow-hidden">
                        <div className="bg-slate-200 h-full w-[94%] rounded-full" />
                      </div>
                    </div>
                  </div>

                  {/* Widget 3 verification Completion */}
                  <div className="bg-gradient-to-br from-[#121212] to-[#1c1c1c] border border-slate-800 text-slate-300 p-6 rounded-2xl relative overflow-hidden group">
                    <div className="relative z-10 h-full flex flex-col justify-between">
                      <div>
                        <h4 className="text-base font-serif italic text-slate-100 mb-1">Corporate Profile Verified</h4>
                        <p className="text-xs text-slate-400 leading-relaxed max-w-[200px]">
                          Your merchant account is mapped with official business address compliance records.
                        </p>
                      </div>
                      <div className="mt-4">
                        <span className="text-[10px] font-bold bg-slate-100 text-[#0a0a0a] px-3 py-1.5 rounded-lg inline-block uppercase tracking-wider">
                          Merchant Active Status
                        </span>
                      </div>
                    </div>
                    <Shield className="absolute -right-4 -bottom-4 w-32 h-32 text-slate-800/10 rotate-12" />
                  </div>
                </section>
              </motion.div>
            )}

            {/* VIEW 2: DASHBOARD (CUSTOMER REVIEWS LIST) */}
            {activeTab === 'dashboard' && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="flex justify-between items-center bg-[#0c0c0c] p-4 rounded-xl border border-slate-850">
                  <div>
                    <h3 className="text-lg font-serif italic text-slate-100">Ratings Received Analysis</h3>
                    <p className="text-xs text-slate-500">Read and audit live ratings registered to {details.storeName}.</p>
                  </div>
                  <span className="text-xs text-slate-400 font-semibold bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-full">
                    Total: {details.ratingsCount} Entries
                  </span>
                </div>

                {sortedRatings.length === 0 ? (
                  <div className="text-center py-16 bg-[#0f0f0f] border border-slate-800 rounded-2xl">
                    <p className="text-sm font-medium text-slate-500">No ratings have been submitted for your store yet.</p>
                  </div>
                ) : (
                  <div className="bg-[#0f0f0f] border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
                    <div className="divide-y divide-slate-850">
                      
                      {/* Sorting Table Header */}
                      <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 bg-[#0d0d0d] text-[10px] font-bold text-slate-550 uppercase tracking-widest text-slate-500">
                        <button onClick={() => handleSort('userName')} className="col-span-5 text-left flex items-center gap-1 cursor-pointer hover:text-slate-300">
                          Consumer User {sortField === 'userName' && (sortDirection === 'asc' ? '▲' : '▼')}
                        </button>
                        <button onClick={() => handleSort('rating')} className="col-span-3 text-left flex items-center gap-1 cursor-pointer hover:text-slate-300">
                          Submitted Score {sortField === 'rating' && (sortDirection === 'asc' ? '▲' : '▼')}
                        </button>
                        <button onClick={() => handleSort('updatedAt')} className="col-span-4 text-left flex items-center gap-1 cursor-pointer hover:text-slate-300">
                          Submission Date {sortField === 'updatedAt' && (sortDirection === 'asc' ? '▲' : '▼')}
                        </button>
                      </div>

                      {sortedRatings.map((item: any) => (
                        <div
                          key={item.userId}
                          className="p-6 flex flex-col md:grid md:grid-cols-12 gap-4 items-start md:items-center hover:bg-[#121212]/50 transition-colors"
                        >
                          {/* Avatar & User meta */}
                          <div className="col-span-5 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 text-slate-300 flex items-center justify-center font-bold text-xs uppercase shadow-sm">
                              {item.userName.substring(0, 2)}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-200 leading-tight">
                                {item.userName}
                              </p>
                              <p className="text-[10px] text-slate-500 mt-1 font-mono tracking-wide selection:bg-slate-800">
                                {item.userEmail}
                              </p>
                            </div>
                          </div>

                          {/* Stars count */}
                          <div className="col-span-3 flex flex-col gap-1">
                            <div className="flex gap-0.5">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`w-3.5 h-3.5 ${
                                    star <= item.rating
                                      ? 'text-amber-500 fill-amber-500'
                                      : 'text-slate-800'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-xs text-slate-500 font-semibold md:hidden">
                              {item.rating} Stars
                            </span>
                          </div>

                          {/* Date details */}
                          <div className="col-span-4 text-xs text-slate-500 w-full flex flex-col justify-between md:items-start">
                            <p className="text-slate-600 text-[9px] uppercase font-bold tracking-widest mb-1 md:hidden">
                              Submitted on
                            </p>
                            <p className="font-serif italic text-slate-300">
                              {new Date(item.updatedAt).toLocaleDateString(undefined, {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                              })}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* VIEW 3: PROFILE (SEE & EDIT PROFILE!) */}
            {activeTab === 'profile' && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                  
                  {/* Personal and Store Details View Mode */}
                  <div className="md:col-span-5 space-y-6">
                    <section className="bg-[#0f0f0f] border border-[#1b1c1d] rounded-2xl p-6 shadow-xl space-y-5">
                      <div className="flex justify-between items-center border-b border-slate-800/85 pb-4">
                        <span className="text-xs font-bold uppercase tracking-widest text-slate-450 text-slate-400">
                          Active Profile Info
                        </span>
                        {!isEditingProfile && (
                          <button
                            onClick={() => {
                              setEditName(currentUser.name);
                              setEditEmail(currentUser.email);
                              setEditAddress(currentUser.address || '');
                              setEditStoreName(details.storeName || '');
                              setEditStoreAddress(details.address || '');
                              setEditError('');
                              setEditSuccess('');
                              setIsEditingProfile(true);
                            }}
                            className="bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer flex items-center gap-1 transition-colors"
                          >
                            <Edit className="w-3.5 h-3.5 text-slate-400" />
                            <span>Edit Profile</span>
                          </button>
                        )}
                      </div>

                      <div className="space-y-4">
                        <div>
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Merchant Account Owner</span>
                          <p className="text-base font-serif italic text-slate-200">{currentUser.name}</p>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Official Corporate Email</span>
                          <p className="text-xs font-mono text-slate-300">{currentUser.email}</p>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Personal Corporate Address</span>
                          <p className="text-xs text-slate-400 font-sans">{currentUser.address || 'Address not listed'}</p>
                        </div>

                        <div className="pt-4 border-t border-slate-850 space-y-4">
                          <h4 className="text-[10px] font-extrabold tracking-widest text-[#94a3b8] uppercase">Corporate Store Asset</h4>
                          <div>
                            <span className="text-[10px] font-bold text-slate-550 block text-slate-500">Corporate Name</span>
                            <p className="text-xs font-serif italic text-slate-200">{details.storeName}</p>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-slate-550 block text-slate-500">Business Address</span>
                            <p className="text-xs text-slate-400 font-sans">{details.address}</p>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-850 flex items-center justify-between text-xs text-slate-500">
                          <span>Verification Rank:</span>
                          <span className="font-bold text-emerald-400 bg-emerald-950/20 px-2.5 py-0.5 rounded-full border border-emerald-900/40">
                            Verified Store Rate Owner
                          </span>
                        </div>
                      </div>
                    </section>

                    <div className="p-4 bg-slate-900/10 border border-slate-850 rounded-xl text-xs text-slate-500 leading-relaxed flex gap-2">
                      <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      <p>As a registered owner, any updates to your Store Corporate Name immediately cascades to customer rating history logs across the platform.</p>
                    </div>
                  </div>

                  {/* Profile Edit Mode Form or Password update */}
                  <div className="md:col-span-7 space-y-6">
                    {isEditingProfile ? (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-[#0f0f0f] border border-slate-800 rounded-2xl p-6 shadow-xl"
                      >
                        <h3 className="text-lg font-serif italic text-slate-100 mb-4 border-b border-slate-850 pb-2">
                          Edit Profile & Corporate details
                        </h3>

                        {editError && (
                          <div className="mb-4 p-3 bg-red-950/20 border border-red-900/50 rounded-xl text-xs font-mono text-red-300">
                            {editError}
                          </div>
                        )}

                        {editSuccess && (
                          <div className="mb-4 p-3 bg-emerald-950/20 border border-emerald-900/50 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                            <span>{editSuccess}</span>
                          </div>
                        )}

                        <form onSubmit={handleSaveProfile} className="space-y-4">
                          
                          {/* Owner account info */}
                          <div className="p-4 bg-[#121212]/30 border border-slate-850 rounded-xl space-y-4">
                            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Account details</h4>
                            
                            <div className="space-y-1.5 flex flex-col">
                              <label className="text-xs font-semibold text-slate-300" htmlFor="owner-name">Owner Full Name</label>
                              <input
                                id="owner-name"
                                type="text"
                                required
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                className="px-3 py-2 bg-[#151515] border border-slate-800 focus:border-slate-600 text-slate-200 rounded-xl text-xs focus:outline-none"
                              />
                              <span className="text-[9px] text-slate-500">Must be between 3 to 60 characters.</span>
                            </div>

                            <div className="space-y-1.5 flex flex-col">
                              <label className="text-xs font-semibold text-slate-300" htmlFor="owner-email">Owner Profile Email</label>
                              <input
                                id="owner-email"
                                type="email"
                                required
                                value={editEmail}
                                onChange={(e) => setEditEmail(e.target.value)}
                                className="px-3 py-2 bg-[#151515] border border-slate-800 focus:border-slate-600 text-slate-200 rounded-xl text-xs focus:outline-none"
                              />
                            </div>

                            <div className="space-y-1.5 flex flex-col">
                              <label className="text-xs font-semibold text-slate-300" htmlFor="owner-address">Merchant Personal/Mail Address</label>
                              <textarea
                                id="owner-address"
                                rows={2}
                                value={editAddress}
                                onChange={(e) => setEditAddress(e.target.value)}
                                className="px-3 py-2 bg-[#151515] border border-slate-800 focus:border-slate-600 text-slate-200 rounded-xl text-xs focus:outline-none resize-none"
                              />
                            </div>
                          </div>

                          {/* Linked store info */}
                          <div className="p-4 bg-[#121212]/30 border border-slate-850 rounded-xl space-y-4">
                            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Linked Business Store Info</h4>

                            <div className="space-y-1.5 flex flex-col">
                              <label className="text-xs font-semibold text-slate-300" htmlFor="store-name">Corporate Store Name *</label>
                              <input
                                id="store-name"
                                type="text"
                                required
                                value={editStoreName}
                                onChange={(e) => setEditStoreName(e.target.value)}
                                className="px-3 py-2 bg-[#151515] border border-slate-800 focus:border-slate-600 text-slate-200 rounded-xl text-xs focus:outline-none"
                              />
                              <span className="text-[9px] text-slate-500">Must be between 3 to 60 characters.</span>
                            </div>

                            <div className="space-y-1.5 flex flex-col">
                              <label className="text-xs font-semibold text-slate-300" htmlFor="store-address">Actual Store Address *</label>
                              <textarea
                                id="store-address"
                                required
                                rows={2}
                                value={editStoreAddress}
                                onChange={(e) => setEditStoreAddress(e.target.value)}
                                className="px-3 py-2 bg-[#151515] border border-slate-800 focus:border-slate-600 text-slate-200 rounded-xl text-xs focus:outline-none resize-none"
                              />
                            </div>
                          </div>

                          {/* Submit Actions */}
                          <div className="flex gap-3 pt-2">
                            <button
                              type="submit"
                              id="btn-save-profile"
                              disabled={isSavingProfile}
                              className="flex-1 bg-slate-100 hover:bg-white text-[#0a0a0a] font-bold py-2.5 px-4 rounded-lg text-xs shadow-md transition-all cursor-pointer"
                            >
                              {isSavingProfile ? 'Saving Changes...' : 'Save Profile Details'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setIsEditingProfile(false);
                                setEditError('');
                              }}
                              className="flex-1 bg-[#0f0f0f] border border-slate-800 hover:border-slate-700 hover:bg-slate-900/50 text-slate-400 font-bold py-2.5 px-4 rounded-lg text-xs transition-colors cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>

                        </form>
                      </motion.div>
                    ) : (
                      <UpdatePassword currentUser={currentUser} onCancel={() => setActiveTab('home')} />
                    )}
                  </div>

                </div>
              </motion.div>
            )}

          </div>
        )}
      </main>
    </div>
  );
}
