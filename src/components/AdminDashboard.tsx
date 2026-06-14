import React, { useState, useEffect } from 'react';
import { Store, User, Shield, LogOut, Plus, Users, PlusCircle, Search, ArrowLeft, Eye, RefreshCw, Key, Check, Info, MapPin, EyeOff, Star, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import UpdatePassword from './UpdatePassword';

interface AdminDashboardProps {
  currentUser: any;
  onLogout: () => void;
}

export default function AdminDashboard({ currentUser, onLogout }: AdminDashboardProps) {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [activity, setActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Active top navigation tab
  const [activeTab, setActiveTab] = useState<'home' | 'dashboard' | 'addUser' | 'addStore' | 'profile'>('home');
  // Secondary sub-tab for dashboard
  const [dashboardSubTab, setDashboardSubTab] = useState<'users' | 'stores'>('users');

  // Listings state
  const [usersList, setUsersList] = useState<any[]>([]);
  const [storesList, setStoresList] = useState<any[]>([]);

  // Search/Filters states
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | 'admin' | 'user' | 'owner'>('All');

  // Sorting options
  const [sortField, setSortField] = useState<string>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Action status feedbacks
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Add User Form states
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserAddress, setNewUserAddress] = useState('');
  const [newUserRole, setNewUserRole] = useState<'admin' | 'user' | 'owner'>('user');
  const [newUserStoreId, setNewUserStoreId] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Add Store Form states
  const [newStoreName, setNewStoreName] = useState('');
  const [newStoreEmail, setNewStoreEmail] = useState('');
  const [newStoreAddress, setNewStoreAddress] = useState('');
  const [storeFormError, setStoreFormError] = useState('');
  const [storeFormSuccess, setStoreFormSuccess] = useState('');

  // Validations
  const isAddUserValid =
    newUserName.length >= 3 && newUserName.length <= 60 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newUserEmail) &&
    newUserAddress.length <= 400 &&
    newUserPassword.length >= 8 && newUserPassword.length <= 16 &&
    /[A-Z]/.test(newUserPassword) &&
    /[!@#$%^&*(),.?":{}|<>]/.test(newUserPassword);

  const isAddStoreValid =
    newStoreName.length >= 3 && newStoreName.length <= 60 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newStoreEmail) &&
    newStoreAddress.length <= 400;

  const fetchStatsAndActivity = async () => {
    try {
      const statsRes = await fetch('/api/admin/stats');
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      const actRes = await fetch('/api/admin/activity');
      if (actRes.ok) {
        const actData = await actRes.json();
        setActivity(actData);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsersList = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/users');
      if (res.ok) {
        const data = await res.json();
        setUsersList(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStoresList = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/stores');
      if (res.ok) {
        const data = await res.json();
        setStoresList(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatsAndActivity();
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'dashboard') {
      if (dashboardSubTab === 'users') {
        fetchUsersList();
      } else {
        fetchStoresList();
      }
    } else if (activeTab === 'addUser') {
      fetchStoresList(); // need stores for dropdown link
    }
  }, [activeTab, dashboardSubTab]);

  // DELETE user handler
  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm('Are you absolutely sure you want to remove this account? Linking details will be modified.')) {
      return;
    }

    setActionError('');
    setActionSuccess('');

    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete user');
      }

      setActionSuccess(data.message || 'User deleted successfully.');
      fetchUsersList();
      fetchStatsAndActivity();

      setTimeout(() => setActionSuccess(''), 3000);
    } catch (err: any) {
      setActionError(err.message);
      setTimeout(() => setActionError(''), 4500);
    }
  };

  // DELETE store handler
  const handleDeleteStore = async (storeId: string) => {
    if (!window.confirm('Are you absolutely sure you want to remove this store? Linked owners and average ratings records will be modified.')) {
      return;
    }

    setActionError('');
    setActionSuccess('');

    try {
      const res = await fetch(`/api/admin/stores/${storeId}`, {
        method: 'DELETE',
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete store');
      }

      setActionSuccess(data.message || 'Store deleted successfully.');
      fetchStoresList();
      fetchStatsAndActivity();

      setTimeout(() => setActionSuccess(''), 3000);
    } catch (err: any) {
      setActionError(err.message);
      setTimeout(() => setActionError(''), 4500);
    }
  };

  const handleCreateUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (newUserName.length < 3 || newUserName.length > 60) {
      setFormError('Full Name must be between 3 and 60 characters.');
      return;
    }
    if (newUserPassword.length < 8 || newUserPassword.length > 16) {
      setFormError('Password must be between 8 and 16 characters.');
      return;
    }
    if (!/[A-Z]/.test(newUserPassword) || !/[!@#$%^&*(),.?":{}|<>]/.test(newUserPassword)) {
      setFormError('Password must contain at least 1 uppercase letter and 1 special character.');
      return;
    }
    if (newUserAddress.length > 400) {
      setFormError('Address cannot exceed 400 characters.');
      return;
    }

    try {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newUserName,
          email: newUserEmail,
          password: newUserPassword,
          address: newUserAddress,
          role: newUserRole,
          storeId: newUserRole === 'owner' ? newUserStoreId : undefined
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to register admin defined user.');
      }

      setFormSuccess('User account registered successfully within the system!');

      // Reset
      setNewUserName('');
      setNewUserEmail('');
      setNewUserPassword('');
      setNewUserAddress('');
      setNewUserRole('user');
      setNewUserStoreId('');

      setTimeout(() => {
        setActiveTab('dashboard');
        setDashboardSubTab('users');
      }, 1500);
    } catch (err: any) {
      setFormError(err.message);
    }
  };

  const handleCreateStoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStoreFormError('');
    setStoreFormSuccess('');

    if (newStoreName.length < 3 || newStoreName.length > 60) {
      setStoreFormError('Store Name must be between 3 and 60 characters.');
      return;
    }
    if (newStoreAddress.length > 400) {
      setStoreFormError('Store Address cannot exceed 400 characters.');
      return;
    }

    try {
      const response = await fetch('/api/admin/stores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newStoreName,
          email: newStoreEmail,
          address: newStoreAddress
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create store listing.');
      }

      setStoreFormSuccess('A brand new store listing has been compiled in the index database!');
      setNewStoreName('');
      setNewStoreEmail('');
      setNewStoreAddress('');

      setTimeout(() => {
        setActiveTab('dashboard');
        setDashboardSubTab('stores');
      }, 1500);
    } catch (err: any) {
      setStoreFormError(err.message);
    }
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Filter & sorting algorithms for users
  const filteredUsers = usersList.filter((u) => {
    const matchesRole = roleFilter === 'All' || u.role === roleFilter;
    const matchesSearch =
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.address.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRole && matchesSearch;
  });

  // Filter & sorting algorithms for stores
  const filteredStoresList = storesList.filter((st) => {
    return (
      st.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      st.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      st.address.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }).sort((a, b) => {
    let rawA = a[sortField];
    let rawB = b[sortField];

    if (sortField === 'overallRating') {
      rawA = a.overallRating || 0;
      rawB = b.overallRating || 0;
    }

    if (rawA < rawB) return sortDirection === 'asc' ? -1 : 1;
    if (rawA > rawB) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-slate-300 flex flex-col font-sans">
      
      {/* Top Header Navigation Bar (Top-placed per requirements) */}
      <header className="sticky top-0 z-40 bg-[#0f0f0f]/95 backdrop-blur-md border-b border-slate-800 shadow-xl">
        <div className="flex flex-col sm:flex-row justify-between items-center px-6 py-4 max-w-7xl mx-auto w-full gap-4">
          
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 bg-slate-200 rounded flex items-center justify-center">
              <div className="w-3 h-3 bg-[#0a0a0a] rotate-45"></div>
            </div>
            <span className="font-serif italic text-base text-slate-100 tracking-tight">StoreRate Console</span>
          </div>

          {/* Unified High-End Top Navigation Tabs */}
          <nav className="flex items-center gap-1.5 bg-[#070707] border border-slate-800/85 p-1 rounded-full">
            <button
              onClick={() => { setActiveTab('home'); setSearchQuery(''); }}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'home'
                  ? 'bg-slate-100 text-[#0a0a0a]'
                  : 'text-slate-400 hover:text-slate-250'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              Home Overview
            </button>
            <button
              onClick={() => { setActiveTab('dashboard'); setSearchQuery(''); }}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'dashboard'
                  ? 'bg-slate-100 text-[#0a0a0a]'
                  : 'text-slate-400 hover:text-slate-250'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Users & Stores
            </button>
            <button
              onClick={() => { setActiveTab('addUser'); }}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'addUser'
                  ? 'bg-slate-100 text-[#0a0a0a]'
                  : 'text-slate-400 hover:text-slate-250'
              }`}
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Add User
            </button>
            <button
              onClick={() => { setActiveTab('addStore'); }}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'addStore'
                  ? 'bg-slate-100 text-[#0a0a0a]'
                  : 'text-slate-400 hover:text-slate-250'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              Add Store
            </button>
            <button
              onClick={() => { setActiveTab('profile'); }}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'profile'
                  ? 'bg-slate-100 text-[#0a0a0a]'
                  : 'text-slate-400 hover:text-slate-250'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              Profile
            </button>
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden lg:inline text-xs font-bold text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-full select-none">
              Role: System Admin
            </span>
            <button
              onClick={onLogout}
              className="p-1.5 text-red-400 hover:text-red-305 hover:bg-red-950/20 rounded-lg transition-colors cursor-pointer flex items-center gap-1 text-xs font-semibold border border-transparent hover:border-red-900/30"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>

        </div>
      </header>

      {/* Main Panel Canvas */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-8 pb-32">
        
        {/* Dynamic Screen Routing */}

        {/* 1. Administrative Overview Screen */}
        {activeTab === 'home' && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8 animate-in fade-in duration-150"
          >
            {/* System welcome header */}
            <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="text-3xl font-serif italic text-slate-100 tracking-tight">
                  System Overview
                </h2>
                <p className="text-slate-500 text-sm mt-1">
                  Welcome back, Admin. Displaying overall platform indices and logs.
                </p>
              </div>

              {/* Primary Add Triggers matching layout mockup */}
              <div className="flex gap-2.5">
                <button
                  onClick={() => {
                    setStoreFormError('');
                    setStoreFormSuccess('');
                    setActiveTab('addStore');
                  }}
                  className="bg-slate-100 hover:bg-white text-[#0a0a0a] px-4 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Onboard Store
                </button>
                <button
                  onClick={() => {
                    setFormError('');
                    setFormSuccess('');
                    setActiveTab('addUser');
                  }}
                  className="border border-slate-800 text-slate-300 bg-[#0f0f0f] hover:bg-[#151515] px-4 py-2.5 rounded-xl font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <PlusCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                  Onboard User
                </button>
              </div>
            </section>

            {/* Quick Indices Cards */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Total Users */}
              <div className="bg-[#0f0f0f] p-6 rounded-2xl border border-slate-850 shadow-2xl flex flex-col justify-between">
                <div>
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">
                    Total Registrants
                  </h4>
                  <div className="flex justify-between items-baseline">
                    <span className="text-4xl font-serif italic font-black text-slate-100 select-all">
                      {stats.totalUsers}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold bg-[#151515] border border-slate-800 px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Live state
                    </span>
                  </div>
                </div>
              </div>

              {/* Total Stores */}
              <div className="bg-[#0f0f0f] p-6 rounded-2xl border border-slate-850 shadow-2xl flex flex-col justify-between">
                <div>
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">
                    Active Businesses
                  </h4>
                  <div className="flex justify-between items-baseline">
                    <span className="text-4xl font-serif italic font-black text-slate-100 select-all">
                      {stats.totalStores}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold bg-[#151515] border border-slate-800 px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Index list
                    </span>
                  </div>
                </div>
              </div>

              {/* Total Ratings */}
              <div className="bg-[#0f0f0f] p-6 rounded-2xl border border-slate-850 shadow-2xl flex flex-col justify-between">
                <div>
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">
                    Submitted Ratings
                  </h4>
                  <div className="flex justify-between items-baseline">
                    <span className="text-4xl font-serif italic font-black text-slate-100 select-all">
                      {stats.totalRatings}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold bg-[#151515] border border-slate-800 px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Consolidated
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Asymmetric layout bento grid */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Recent platform index logs */}
              <div className="lg:col-span-12 bg-[#0f0f0f] rounded-2xl border border-slate-800 shadow-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-800/80 flex justify-between items-center bg-[#0c0c0c]">
                  <h3 className="text-sm font-serif italic text-slate-100">
                    Console Audit Activity Trail
                  </h3>
                  <button
                    onClick={fetchStatsAndActivity}
                    className="text-[10px] bg-slate-900 border border-slate-800 hover:border-slate-700 font-bold text-slate-400 px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-all cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                    Refresh logs
                  </button>
                </div>

                {activity.length === 0 ? (
                  <div className="p-12 text-center text-slate-650 text-xs font-semibold text-slate-500">
                    No recent administrative logs found.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-850 text-xs text-slate-400 max-h-[500px] overflow-y-auto no-scrollbar">
                    {activity.map((act) => (
                      <div key={act.id} className="p-5 flex justify-between hover:bg-[#121212]/30 transition-colors gap-4">
                        <div className="flex gap-2.5 items-start">
                          <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <div>
                            <p className="text-slate-200">
                              <span className="font-bold text-slate-100">{act.user}</span> rated store{' '}
                              <span className="font-serif italic text-slate-350 text-slate-300 font-bold">{act.target}</span> about{' '}
                              <span className="font-extrabold text-amber-500">{act.rating} Stars</span>
                            </p>
                            <span className="text-[10px] text-slate-600 block mt-1">Audit log statement ID: {act.id}</span>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-slate-600 font-bold whitespace-nowrap">
                          {new Date(act.time).toLocaleTimeString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </motion.div>
        )}

        {/* 2. Unified Workspace Tab (Manage actors & stores with DELETE capabilities!) */}
        {activeTab === 'dashboard' && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Action status toast notifications */}
            {actionError && (
              <div className="p-3.5 bg-red-950/20 border border-red-900/50 rounded-xl text-xs font-mono text-red-400">
                {actionError}
              </div>
            )}
            {actionSuccess && (
              <div className="p-3.5 bg-emerald-950/20 border border-emerald-900/40 rounded-xl text-xs text-emerald-400">
                {actionSuccess}
              </div>
            )}

            {/* Selector sub tabs for user registries vs stores lists */}
            <div className="flex justify-between items-center bg-[#0c0c0c] p-4 rounded-xl border border-slate-850">
              <div className="flex items-center gap-2 bg-[#070707] p-1 border border-slate-850 rounded-lg">
                <button
                  onClick={() => { setDashboardSubTab('users'); setSearchQuery(''); }}
                  className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                    dashboardSubTab === 'users'
                      ? 'bg-slate-850 text-slate-100'
                      : 'text-slate-550 text-slate-500 hover:text-slate-300'
                  }`}
                >
                  User Registrants ({usersList.length})
                </button>
                <button
                  onClick={() => { setDashboardSubTab('stores'); setSearchQuery(''); }}
                  className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                    dashboardSubTab === 'stores'
                      ? 'bg-slate-850 text-slate-100'
                      : 'text-slate-550 text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Store Listings ({storesList.length})
                </button>
              </div>

              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-4">
                ADMIN WORKSPACE
              </span>
            </div>

            {/* Shared live Search Box */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
              <input
                type="text"
                placeholder={
                  dashboardSubTab === 'users'
                    ? "Search dynamic users by Name, Email, or Address..."
                    : "Search dynamic businesses by Store Name, Business Email..."
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-2.5 bg-[#0f0f0f] border border-slate-800 rounded-xl focus:outline-none focus:border-slate-550 transition-all shadow-2xl text-xs text-slate-100 placeholder:text-slate-700"
              />
            </div>

            {/* --- SUBVIEW A: USER REGISTRANTS LISTING --- */}
            {dashboardSubTab === 'users' && (
              <div className="space-y-6">
                
                {/* Role quick filter tabs */}
                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
                  {(['All', 'admin', 'user', 'owner'] as const).map((r) => (
                    <button
                      key={r}
                      onClick={() => setRoleFilter(r)}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wide transition-all uppercase border cursor-pointer ${
                        roleFilter === r
                          ? 'bg-slate-100 text-[#0a0a0a] border-slate-200'
                          : 'bg-transparent text-slate-400 border-slate-800 hover:bg-[#121212]'
                      }`}
                    >
                      {r === 'All' ? 'All Roles' : r === 'user' ? 'Normal User' : r === 'owner' ? 'Store Owner' : r}
                    </button>
                  ))}
                </div>

                {loading ? (
                  <div className="flex flex-col items-center justify-center p-12">
                    <RefreshCw className="w-6 h-6 text-slate-400 animate-spin mb-2" />
                    <span className="text-xs text-slate-500">Fetching registrants listing...</span>
                  </div>
                ) : filteredUsers.length === 0 ? (
                  <div className="text-center py-12 bg-[#0f0f0f] rounded-xl border border-slate-800">
                    <p className="text-xs text-slate-505 text-slate-500 font-semibold">No registered actors match flags.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredUsers.map((u) => (
                      <div
                        key={u.id}
                        className="bg-[#0f0f0f] border border-slate-800/80 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl select-text hover:border-slate-700 transition-colors"
                      >
                        <div className="flex items-start gap-4 min-w-0">
                          <div className="w-12 h-12 rounded-full bg-slate-900 text-slate-350 border border-slate-800 flex items-center justify-center font-bold text-xs shrink-0 font-mono">
                            {u.name.substring(0, 2)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-baseline gap-2 flex-wrap">
                              <h4 className="text-sm font-bold text-slate-100 font-sans leading-tight">
                                {u.name}
                              </h4>
                              <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider border ${
                                u.role === 'admin'
                                  ? 'bg-[#1a0e2e] text-[#b380ff] border-purple-900/30'
                                  : u.role === 'owner'
                                  ? 'bg-[#2a1400] text-[#ff9933] border-orange-950/30'
                                  : 'bg-[#0e2a14] text-[#80ffaa] border-emerald-950/30'
                              }`}>
                                {u.role === 'user' ? 'Normal User' : u.role}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-1 mb-2 font-mono select-all truncate">{u.email}</p>
                            <p className="text-[11px] text-slate-400 font-sans leading-relaxed tracking-tight max-w-[500px]">
                              {u.address}
                            </p>

                            {/* Owner store link details */}
                            {u.role === 'owner' && u.rating !== null && (
                              <div className="mt-2 text-xs flex items-center gap-1.5 text-amber-400 font-bold font-serif italic">
                                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                                <span>Store Average: {u.rating}/5</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Admin Delete User Button */}
                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          className="px-3.5 py-2 text-xs font-semibold bg-red-950/30 border border-red-900/40 hover:border-red-650 hover:bg-red-900/40 text-red-400 rounded-xl transition-all cursor-pointer flex items-center gap-1 shrink-0 self-end sm:self-center"
                        >
                          <Trash2 className="w-4 h-4 shrink-0" />
                          <span>Remove User</span>
                        </button>

                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* --- SUBVIEW B: STORE ENTITIES LISTING --- */}
            {dashboardSubTab === 'stores' && (
              <div className="space-y-6">
                
                {/* Sorting controls */}
                <div className="flex gap-2 text-[10px] uppercase tracking-wider font-extrabold text-slate-400 items-baseline bg-[#0d0d0d] p-3 rounded-xl border border-slate-800/60">
                  <span className="text-[9px] uppercase tracking-widest text-slate-500 mr-2 border-r border-slate-800 pr-2 pb-0.5">Sort stores</span>
                  <button onClick={() => handleSort('name')} className={`hover:text-slate-200 cursor-pointer ${sortField === 'name' ? 'text-slate-100 font-bold' : 'text-slate-550'}`}>
                    Name {sortField === 'name' && (sortDirection === 'asc' ? '▲' : '▼')}
                  </button>
                  <span className="text-slate-800">|</span>
                  <button onClick={() => handleSort('overallRating')} className={`hover:text-slate-200 cursor-pointer ${sortField === 'overallRating' ? 'text-slate-100 font-bold' : 'text-slate-550'}`}>
                    Rating {sortField === 'overallRating' && (sortDirection === 'asc' ? '▲' : '▼')}
                  </button>
                </div>

                {loading ? (
                  <div className="flex flex-col items-center justify-center p-12">
                    <RefreshCw className="w-6 h-6 text-slate-400 animate-spin mb-2" />
                    <span className="text-xs text-slate-500">Loading store registries...</span>
                  </div>
                ) : filteredStoresList.length === 0 ? (
                  <div className="text-center py-12 bg-[#0f0f0f] rounded-xl border border-slate-800">
                    <p className="text-xs text-slate-500 font-semibold">No store registries matching criteria.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredStoresList.map((store) => (
                      <div
                        key={store.id}
                        className="bg-[#0f0f0f] border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl hover:border-slate-705 transition-colors"
                      >
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-slate-100 font-sans tracking-tight leading-tight">
                            {store.name}
                          </h4>
                          <p className="text-xs text-slate-500 mt-1 mb-2 font-mono">{store.email}</p>
                          <div className="flex items-start gap-1 text-[11px] text-slate-400 font-medium">
                            <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-500 mt-0.5" />
                            <span>{store.address}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 shrink-0 self-start sm:self-center">
                          <div className="flex items-center gap-2 bg-[#151515] px-4 py-2 border border-slate-850 rounded-xl">
                            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                            <div className="flex flex-col">
                              <span className="text-xs font-black text-slate-100 leading-none">
                                {store.overallRating > 0 ? store.overallRating : '0.0'}
                              </span>
                              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">
                                {store.ratingsCount} reviews
                              </span>
                            </div>
                          </div>

                          {/* Admin delete store button */}
                          <button
                            onClick={() => handleDeleteStore(store.id)}
                            className="p-2 bg-red-950/30 hover:bg-red-900/40 text-red-400 border border-red-900/40 hover:border-red-650 rounded-lg transition-colors cursor-pointer"
                            title="Delete Store"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}

        {/* 3. Add User Form View */}
        {activeTab === 'addUser' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-2xl mx-auto"
          >
            <h3 className="text-2xl font-serif italic text-slate-100 tracking-tight">Onboard New Actor</h3>
            <p className="text-xs text-slate-500 mt-1 mb-6">Create fully verified Administrators, Normal Users, or Store Owners.</p>

            <form onSubmit={handleCreateUserSubmit} className="bg-[#0f0f0f] border border-slate-800 p-6 rounded-2xl shadow-2xl space-y-6">
              {formError && (
                <div className="p-3 bg-red-950/20 border border-red-900/50 rounded-xl text-xs font-mono text-red-450 text-red-400">
                  {formError}
                </div>
              )}

              {formSuccess && (
                <div className="p-3 bg-emerald-950/20 border border-emerald-900/50 rounded-xl text-xs font-semibold text-emerald-400">
                  {formSuccess}
                </div>
              )}

              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-400">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Alexander Johnathan Mercer Jr."
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  maxLength={60}
                  className="w-full px-4 py-2.5 bg-[#151515] border border-slate-800 rounded-xl text-xs focus:outline-none focus:border-slate-550 transition-all font-sans text-slate-100 placeholder:text-slate-700"
                />
                <div className="flex justify-between items-center text-[10px] text-slate-500 px-1 pt-0.5 font-mono">
                  <span>Requirement: 3-60 characters.</span>
                  <span>{newUserName.length}/60</span>
                </div>
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-400">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="example@storerate.com"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#151515] border border-slate-800 rounded-xl text-xs focus:outline-none focus:border-slate-550 transition-all font-sans text-slate-100 placeholder:text-slate-700"
                />
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-400">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••••••"
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    className="w-full px-4 py-2.5 bg-[#151515] border border-slate-800 rounded-xl text-xs focus:outline-none focus:border-slate-555 transition-all font-sans text-slate-100 placeholder:text-slate-700"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-350 bg-transparent cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 italic">8-16 characters, 1 uppercase, 1 special character.</p>
              </div>

              {/* Address */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-400">Business Address</label>
                <textarea
                  required
                  placeholder="Enter physical store or office address"
                  maxLength={400}
                  rows={3}
                  value={newUserAddress}
                  onChange={(e) => setNewUserAddress(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#151515] border border-slate-800 rounded-xl text-xs focus:outline-none focus:border-slate-550 transition-all font-sans text-slate-100 placeholder:text-slate-700 resize-none"
                />
                <div className="flex justify-between items-center text-[10px] text-slate-500 px-1 pt-0.5 font-mono">
                  <span>Maximum 400 characters allowed.</span>
                  <span>{newUserAddress.length}/400</span>
                </div>
              </div>

              {/* Role selection */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-400">System Role</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {['admin', 'user', 'owner'].map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => {
                        setNewUserRole(role as any);
                        if (role !== 'owner') {
                          setNewUserStoreId('');
                        }
                      }}
                      className={`p-3 border rounded-xl text-left font-sans transition-all cursor-pointer flex flex-col justify-between ${
                        newUserRole === role
                          ? 'border-slate-400 bg-slate-100/5'
                          : 'border-slate-850 bg-transparent hover:bg-[#121212]'
                      }`}
                    >
                      <span className="text-xs font-bold capitalize text-slate-200">{role === 'user' ? 'Normal User' : role}</span>
                      <span className="text-[10px] text-slate-505 text-slate-500 mt-1 leading-normal">
                        {role === 'admin' ? 'Full Control console' : role === 'user' ? 'Browse store & submit rates' : 'Linked Store details metrics'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Link store if owner */}
              {newUserRole === 'owner' && (
                <div className="space-y-1.5 bg-[#121212] p-4 rounded-xl border border-slate-850">
                  <span className="block text-xs font-bold text-slate-300 mb-1">Link to Store Listing</span>
                  <select
                    required
                    value={newUserStoreId}
                    onChange={(e) => setNewUserStoreId(e.target.value)}
                    className="w-full p-2 bg-[#151515] border border-slate-800 text-slate-200 rounded-lg text-xs focus:outline-none"
                  >
                    <option value="">-- Choose Store Listing --</option>
                    {storesList.map((st) => (
                      <option key={st.id} value={st.id}>{st.name}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Submit Actions */}
              <div className="pt-4 border-t border-slate-800 flex gap-3">
                <button
                  type="submit"
                  disabled={!isAddUserValid}
                  className="px-6 py-2.5 bg-slate-100 hover:bg-white text-[#0a0a0a] font-bold rounded-xl text-xs hover:opacity-95 shadow-md cursor-pointer disabled:opacity-40 transition-all"
                >
                  Save Account user
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('home')}
                  className="px-6 py-2.5 border border-slate-800 hover:bg-[#121212] text-slate-400 font-bold rounded-xl text-xs cursor-pointer transition-all"
                >
                  Cancel
                </button>
              </div>

            </form>
          </motion.div>
        )}

        {/* 4. Add Store Form View */}
        {activeTab === 'addStore' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-2xl mx-auto"
          >
            <h3 className="text-2xl font-serif italic text-slate-100 tracking-tight">Register New Store</h3>
            <p className="text-xs text-slate-500 mt-1 mb-6">Onboard a brand new retail enterprise business into the database.</p>

            <form onSubmit={handleCreateStoreSubmit} className="bg-[#0f0f0f] border border-slate-800 p-6 rounded-2xl shadow-2xl space-y-6">
              {storeFormError && (
                <div className="p-3 bg-red-955/20 border border-red-900/50 rounded-xl text-xs font-semibold text-red-500">
                  {storeFormError}
                </div>
              )}

              {storeFormSuccess && (
                <div className="p-3 bg-emerald-950/20 border border-emerald-900/50 rounded-xl text-xs text-emerald-400 font-mono">
                  {storeFormSuccess}
                </div>
              )}

              {/* Store Name */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-400 font-sans">Store Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Premium Luxe Apparel Outfitters Ltd."
                  value={newStoreName}
                  onChange={(e) => setNewStoreName(e.target.value)}
                  maxLength={60}
                  className="w-full px-4 py-2.5 bg-[#151515] border border-slate-800 rounded-xl text-xs focus:outline-none focus:border-slate-550 transition-all font-sans"
                />
                <div className="flex justify-between items-center text-[10px] text-slate-500 px-1 pt-0.5 font-mono">
                  <span>Must be between 3-60 characters.</span>
                  <span>{newStoreName.length}/60</span>
                </div>
              </div>

              {/* Store Email */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-400 font-sans">Contact Email *</label>
                <input
                  type="email"
                  required
                  placeholder="manager@apparel.com"
                  value={newStoreEmail}
                  onChange={(e) => setNewStoreEmail(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#151515] border border-slate-800 rounded-xl text-xs focus:outline-none focus:border-slate-550 transition-all"
                />
              </div>

              {/* Store Address */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-400 font-sans">Store corporate Address *</label>
                <textarea
                  required
                  placeholder="Enter physical suites or locations..."
                  maxLength={400}
                  rows={3}
                  value={newStoreAddress}
                  onChange={(e) => setNewStoreAddress(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#151515] border border-slate-800 rounded-xl text-xs focus:outline-none transition-all resize-none"
                />
                <div className="flex justify-between items-center text-[10px] text-slate-500 px-1 pt-0.5 font-mono">
                  <span>Maximum 400 characters allowed.</span>
                  <span>{newStoreAddress.length}/400</span>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-slate-800 flex gap-3">
                <button
                  type="submit"
                  disabled={!isAddStoreValid}
                  className="px-6 py-2.5 bg-slate-100 hover:bg-white text-[#0a0a0a] font-bold rounded-xl text-xs shadow-md cursor-pointer transition-all disabled:opacity-40"
                >
                  Save Store Listing
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('home')}
                  className="px-6 py-2.5 border border-slate-800 hover:bg-[#121212] text-slate-400 font-bold rounded-xl text-xs cursor-pointer"
                >
                  Cancel
                </button>
              </div>

            </form>
          </motion.div>
        )}

        {/* 5. Profile & Update Password View */}
        {activeTab === 'profile' && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-5xl mx-auto"
          >
            {/* Left side Metadata card */}
            <div className="lg:col-span-5 space-y-6">
              <section className="bg-[#0f0f0f] border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                <div className="w-12 h-12 bg-slate-900 border border-slate-850 rounded-full flex items-center justify-center font-bold text-slate-200">
                  {currentUser.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Account Name</span>
                  <p className="text-base font-serif italic text-slate-200">{currentUser.name}</p>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Principal Email Address</span>
                  <p className="text-xs font-mono text-slate-400">{currentUser.email}</p>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Primary Administration Address</span>
                  <p className="text-xs text-slate-400 leading-normal">{currentUser.address || 'Administrative Address not listed'}</p>
                </div>

                <div className="pt-2 border-t border-slate-850 flex items-center justify-between text-xs text-slate-500">
                  <span>Account State:</span>
                  <span className="font-bold text-indigo-400 bg-indigo-950/20 px-2.5 py-0.5 rounded-full border border-indigo-900/40 uppercase text-[9px] tracking-wide">
                    System Administrator
                  </span>
                </div>
              </section>
            </div>

            {/* Right side Update Password */}
            <div className="lg:col-span-7">
              <UpdatePassword currentUser={currentUser} onCancel={() => setActiveTab('home')} />
            </div>
          </motion.div>
        )}

      </main>
    </div>
  );
}
