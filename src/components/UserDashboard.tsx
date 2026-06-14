import React, { useState, useEffect } from 'react';
import { Search, MapPin, Star, LogOut, Key, CheckCircle, RefreshCw, Layers, Store, User, History } from 'lucide-react';
import { motion } from 'motion/react';
import UpdatePassword from './UpdatePassword';

interface UserDashboardProps {
  currentUser: any;
  onLogout: () => void;
}

export default function UserDashboard({ currentUser, onLogout }: UserDashboardProps) {
  const [stores, setStores] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Stores');
  const [activeTab, setActiveTab] = useState<'home' | 'dashboard' | 'profile'>('home');

  const [loading, setLoading] = useState(false);
  const [ratingTarget, setRatingTarget] = useState<any | null>(null);
  const [selectedRatingValue, setSelectedRatingValue] = useState<number>(5);
  const [ratingError, setRatingError] = useState('');
  const [ratingSuccess, setRatingSuccess] = useState('');

  const [isSubmittingRating, setIsSubmittingRating] = useState(false);

  // Hotlinked images matching Figure 4 mockups
  const storeImages: { [key: string]: string } = {
    'store-1': 'https://lh3.googleusercontent.com/aida-public/AB6AXuACmfl6i7T_ybbKO9KGfAvYcv9JM-N1RhiNb9woBDwNubI3EMEOaU0zYlbj8Y1ROaAAEuiwNOrQOjs3EuzFd2pUx4GdezwlXVff2FNAlQ3keQDdHDPt1ZYGM4Z8W33jythzJgeWdgZxu-iZmbEH8bhOusQoT7BMw_9Jz30j2y8PAaxOzZINHh_GTvp879Cj1d9EnXO8Q8NqXwXf4hqCZ_krCShlw5ly2pbIyKz7jR-Gi5UuJ8Oz-yMXEl7nmK7xWPr4_JWvDBAwzyI',
    'store-2': 'https://lh3.googleusercontent.com/aida-public/AB6AXuDVXtkiDkydK9XJemX0_URkTXYArHEEB2b_2ZkV8_tBT152f-7dgfyfv967-609bIIbHWZkMNRp7roUGWpKouXtkv3lk_Yq5W57DGgWVsIGW9_KpX3RHIhNzKwExEw2M4WD02YTUuKeGMrpzYvshj11EjuvG2RLhc3zCvfAoeR_E0V-U7LMz0A-VUhTsLsMdFK5CSXNNIkIB3JQr3smLiKlRyeu1fMzDnPYZmYs595axPYUSwzaDadfkpXHdF9Qhxh8tzAiiBh-ggY',
    'store-3': 'https://lh3.googleusercontent.com/aida-public/AB6AXuDmQtWdZPDmu0euVZ3LYqo0VQviKCfipr6D8CRkeK1ZtxJBguFfTKc0Ji49oW4cp5BL4WtbImwy8IdUOrUWWzNJZYe15MMBvu7a7y2KY_SX4BEHYHSEgZloC6Yo88FkYIc28cqMmIW1DWtDhvmEc7ImVNvyr0i2fNe3U8Cw7KQroVA_FGUq59l12KaZX2dsN8ytiJeVIB8UoJrxKrwnaNN6nUJyyJ5AMcBhqtzD70XHfKXhAj3uNtgzbuRGjU-dtHeEafjQq7e_2Zc',
    'store-4': 'https://lh3.googleusercontent.com/aida-public/AB6AXuCW6YHPX7KQrUJBNegN1DS6lenCQOqDO3iEUuEhuPegJx6zJYT6eCNgIDQI0191FZRK2xVNpF1Gs5YzrnfY2MVLXdrQv9tfR_aUzMnQDCZtWLyqR_WakmMspoTLpKMMnpxtueqwXDTfyEquw-IYg-lI6zBXTZnBLqYHpe5iRsuZuDzuP56rPno0BGL1vBuZgtm9PDDuQAACiqNbjSzi45jcTMKzvilJOBohSFuZpnkxCqzRGQK4iOb3TLA6sZ-BjR89Xxr_Fvj8nvs'
  };

  const defaultImage = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=400&q=80';

  const fetchStores = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/stores?userId=${currentUser.id}`);
      if (response.ok) {
        const data = await response.json();
        setStores(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, [currentUser.id]);

  const handleRatingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ratingTarget) return;

    setIsSubmittingRating(true);
    setRatingError('');
    setRatingSuccess('');

    try {
      const response = await fetch('/api/ratings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          storeId: ratingTarget.id,
          userId: currentUser.id,
          rating: selectedRatingValue,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit rating');
      }

      setRatingSuccess('Rating saved successfully!');

      // Update local state instantly
      setStores(prev =>
        prev.map(s => {
          if (s.id === ratingTarget.id) {
            return { ...s, userRating: selectedRatingValue };
          }
          return s;
        })
      );

      setTimeout(() => {
        setRatingTarget(null);
        fetchStores(); // Refetch averages
      }, 1000);
    } catch (err: any) {
      setRatingError(err.message);
    } finally {
      setIsSubmittingRating(false);
    }
  };

  // Search by Name and Address
  const filteredStores = stores.filter((store) => {
    const matchesSearch =
      store.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      store.address.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All Stores' ||
      (selectedCategory === 'Retail' && (store.name.includes('Luxe') || store.name.includes('Goods'))) ||
      (selectedCategory === 'Grocery' && store.name.includes('Green')) ||
      (selectedCategory === 'Electronics' && store.name.includes('Nexus')) ||
      (selectedCategory === 'Boutique' && store.name.includes('Threads'));

    return matchesSearch && matchesCategory;
  });

  // Filter stores rated by current user
  const ratedStores = stores.filter(store => store.userRating !== undefined && store.userRating !== null);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-slate-300 flex flex-col font-sans">
      
      {/* Top Header Navigation Bar (Top-placed per requirements) */}
      <header className="sticky top-0 z-40 bg-[#0f0f0f]/95 backdrop-blur-md border-b border-slate-800">
        <div className="flex flex-col sm:flex-row justify-between items-center px-6 py-4 max-w-7xl mx-auto w-full gap-4">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 bg-slate-200 rounded flex items-center justify-center">
              <div className="w-3 h-3 bg-[#0a0a0a] rotate-45"></div>
            </div>
            <span className="font-serif italic text-base text-slate-100 tracking-tight">StoreRate</span>
          </div>

          {/* Unified Top Navigation Tabs */}
          <nav className="flex items-center gap-1.5 bg-[#070707] border border-slate-800/80 p-1 rounded-full">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'home'
                  ? 'bg-slate-100 text-[#0a0a0a] font-bold'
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
                  ? 'bg-slate-100 text-[#0a0a0a] font-bold'
                  : 'text-slate-400 hover:text-slate-250'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'profile'
                  ? 'bg-slate-100 text-[#0a0a0a] font-bold'
                  : 'text-slate-400 hover:text-slate-250'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              Profile
            </button>
          </nav>

          {/* User Signout */}
          <div className="flex items-center gap-3">
            <span className="hidden lg:inline text-xs font-semibold text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-full">
              Hello, {currentUser.name.split(' ')[0]}
            </span>
            <button
              onClick={onLogout}
              className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-950/20 rounded-lg transition-colors cursor-pointer flex items-center gap-1 text-xs font-semibold border border-transparent hover:border-red-900/30"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>

        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-8">
        
        {/* VIEW 1: HOME (STORES BROWSER) */}
        {activeTab === 'home' && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Header Content */}
            <section>
              <h2 className="text-3xl font-serif italic tracking-tight text-slate-100 mb-2">
                Find your favorite stores
              </h2>
              <p className="text-slate-500 text-sm">
                Discover local businesses, read real reviews, and submit rate records cleanly.
              </p>

              {/* Real-time search tools */}
              <div className="mt-6 relative max-w-2xl">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search store name or street address..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-[#121212] border border-slate-800 text-slate-200 placeholder:text-slate-700 focus:outline-none focus:border-slate-600 transition-all rounded-xl shadow-inner text-sm"
                />
              </div>
            </section>

            {/* Filter tags */}
            <div className="flex gap-2 pb-2 overflow-x-auto no-scrollbar">
              {['All Stores', 'Retail', 'Grocery', 'Electronics', 'Boutique'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all border cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-slate-100 text-[#0a0a0a] border-slate-200 shadow-sm'
                      : 'bg-[#0f0f0f] text-slate-400 border-slate-800 hover:bg-slate-900/60'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Live Store Grid */}
            {loading ? (
              <div className="flex flex-col items-center justify-center p-12">
                <RefreshCw className="w-8 h-8 text-slate-400 animate-spin mb-2" />
                <span className="text-xs text-slate-500 font-semibold">Fetching store registers...</span>
              </div>
            ) : filteredStores.length === 0 ? (
              <div className="text-center py-16 bg-[#0f0f0f] border border-slate-800 rounded-xl">
                <p className="text-sm font-semibold text-slate-505 text-slate-500">No stores found matching your criteria.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredStores.map((store) => (
                  <motion.div
                     key={store.id}
                     layoutId={`store-${store.id}`}
                     className="bg-[#0f0f0f] border border-slate-800 rounded-2xl overflow-hidden shadow-xl hover:border-slate-750 transition-all duration-300 flex flex-col"
                  >
                    {/* Store Image Cover */}
                    <div className="h-44 w-full relative overflow-hidden bg-[#151515]">
                      <img
                        src={storeImages[store.id] || defaultImage}
                        alt={store.name}
                        className="w-full h-full object-cover opacity-85 hover:opacity-100 transition-opacity duration-300"
                        referrerPolicy="no-referrer"
                      />
                      {/* Overall Average Rating floating bubble */}
                      <div className="absolute top-3 right-3 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm border border-slate-800">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        <span className="text-xs font-bold text-slate-200">
                          {store.overallRating > 0 ? store.overallRating : 'No ratings'}
                        </span>
                      </div>
                    </div>

                    {/* Store Details Body */}
                    <div className="p-5 flex flex-col flex-grow text-slate-300">
                      <h3 className="text-lg font-serif italic text-slate-100 leading-snug mb-1">
                        {store.name}
                      </h3>
                      <div className="flex items-start gap-1 text-slate-500 text-xs mb-4">
                        <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-slate-600" />
                        <span>{store.address}</span>
                      </div>

                      {/* Your Rating Status Frame */}
                      <div className="mt-auto pt-4 border-t border-slate-800/80 flex flex-col gap-3">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">
                            Your Rating
                          </span>
                          {store.userRating ? (
                            <div className="flex gap-0.5">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  className={`w-4 h-4 ${
                                    s <= store.userRating
                                      ? 'text-amber-500 fill-amber-500'
                                      : 'text-slate-800 stroke-slate-700'
                                  }`}
                                />
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs text-slate-600 italic">Not rated yet</span>
                          )}
                        </div>

                        {/* Interactive trigger Button */}
                        <button
                          onClick={() => {
                            setRatingTarget(store);
                            setSelectedRatingValue(store.userRating || 5);
                            setRatingError('');
                            setRatingSuccess('');
                          }}
                          className={`w-full py-2.5 rounded-lg text-xs font-bold tracking-wider transition-all cursor-pointer ${
                            store.userRating
                              ? 'bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:bg-slate-850'
                              : 'bg-slate-100 text-[#0a0a0a] hover:bg-white shadow-md'
                          }`}
                        >
                          {store.userRating ? 'Edit Rating' : 'Rate Now'}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* VIEW 2: DASHBOARD (USER RATED HISTORY) */}
        {activeTab === 'dashboard' && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <section className="mb-6">
              <h2 className="text-3xl font-serif italic tracking-tight text-slate-100 mb-2">
                My Submitted Ratings
              </h2>
              <p className="text-slate-500 text-sm">
                Review and track log statements of ratings you have registered across the platform.
              </p>
            </section>

            {ratedStores.length === 0 ? (
              <div className="text-center py-16 bg-[#0f0f0f] border border-slate-800 rounded-xl max-w-3xl mx-auto">
                <p className="text-sm font-semibold text-slate-500 mb-3">You have not submitted any ratings yet.</p>
                <button
                  onClick={() => setActiveTab('home')}
                  className="px-4 py-2 bg-slate-100 hover:bg-white text-[#0a0a0a] rounded-lg text-xs font-bold transition-all cursor-pointer"
                >
                  Browse Stores Now
                </button>
              </div>
            ) : (
              <div className="bg-[#0f0f0f] border border-slate-800 rounded-2xl overflow-hidden shadow-xl max-w-4xl mx-auto">
                <div className="px-6 py-4 border-b border-slate-800/80 bg-[#0d0d0d] flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Store Rating Log</span>
                  <span className="text-xs font-bold text-slate-400 bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-full">
                    {ratedStores.length} rated stores
                  </span>
                </div>

                <div className="divide-y divide-slate-850">
                  {ratedStores.map((store) => (
                    <div key={store.id} className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-[#121212]/30 transition-all">
                      <div>
                        <h4 className="font-serif italic text-base text-slate-100 mb-1">{store.name}</h4>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-600" />
                          {store.address}
                        </p>
                      </div>

                      <div className="flex items-center gap-6">
                        <div className="flex flex-col items-end gap-1">
                          <span className="text-[9px] font-bold tracking-widest text-slate-500 uppercase">Your Rating Score</span>
                          <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={`w-3.5 h-3.5 ${
                                  s <= store.userRating
                                    ? 'text-amber-500 fill-amber-500'
                                    : 'text-slate-800'
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setRatingTarget(store);
                            setSelectedRatingValue(store.userRating);
                            setRatingError('');
                            setRatingSuccess('');
                          }}
                          className="px-3 py-1.5 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs rounded-lg transition-colors cursor-pointer"
                        >
                          Modify
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* VIEW 3: PROFILE & PASSWORD UPDATE */}
        {activeTab === 'profile' && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-8 max-w-5xl mx-auto"
          >
            {/* Left side Profile Detail Cards */}
            <div className="md:col-span-12 lg:col-span-5 space-y-6">
              <section className="bg-[#0f0f0f] border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
                <div className="w-14 h-14 rounded-full bg-slate-900 border border-slate-850 flex items-center justify-center font-bold text-slate-200 text-lg uppercase mb-4 shadow-inner">
                  {currentUser.name.substring(0, 2)}
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block mb-0.5">Account Full Name</span>
                    <p className="text-base font-serif italic text-slate-100">{currentUser.name}</p>
                  </div>
                  
                  <div>
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block mb-0.5">Primary Email Address</span>
                    <p className="text-xs font-mono text-slate-300 select-all">{currentUser.email}</p>
                  </div>

                  <div>
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block mb-0.5">Physical / Business Address</span>
                    <p className="text-xs text-slate-400 leading-relaxed">{currentUser.address || 'Not Provided'}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Role Selection:</span>
                    <span className="font-bold text-slate-300 bg-slate-900/60 border border-slate-800 px-2 py-0.5 rounded-full capitalize">
                      {currentUser.role}
                    </span>
                  </div>
                </div>
              </section>

              <div className="p-4 bg-[#0c0c0c] border border-slate-850 rounded-xl text-xs text-slate-500 leading-relaxed">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Account Protection</h4>
                <p>Verify that your registration credentials are kept fully secure as rating submissions are mapped directly with audit trails.</p>
              </div>
            </div>

            {/* Right side Password change element */}
            <div className="md:col-span-12 lg:col-span-7">
              <UpdatePassword currentUser={currentUser} onCancel={() => setActiveTab('home')} />
            </div>
          </motion.div>
        )}

      </main>

      {/* Interactive Modal Backdrop for Rating Submission */}
      {ratingTarget && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md flex items-center justify-center p-4" id="rating-modal">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-sm bg-[#0f0f0f] rounded-2xl overflow-hidden shadow-2xl p-6 border border-slate-800"
          >
            <h3 className="text-lg font-serif italic text-slate-100 mb-1">
              {ratingTarget.userRating ? 'Modify Rating' : 'Rate Store'}
            </h3>
            <p className="text-xs text-slate-500 mb-4 truncate">{ratingTarget.name}</p>

            {ratingError && (
              <div className="mb-4 p-3.5 bg-red-950/20 border border-red-900/50 rounded-xl text-xs font-mono text-red-400">
                {ratingError}
              </div>
            )}

            {ratingSuccess && (
              <div className="mb-4 p-3.5 bg-emerald-950/20 border border-emerald-900/50 rounded-xl text-xs text-emerald-400">
                {ratingSuccess}
              </div>
            )}

            <form onSubmit={handleRatingSubmit} className="space-y-6">
              {/* Star selector */}
              <div className="flex flex-col items-center justify-center py-4 bg-[#0a0a0a] border border-slate-850 rounded-xl">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-3">
                  Select Rating Score
                </span>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setSelectedRatingValue(star)}
                      className="p-1 hover:scale-110 transition-transform cursor-pointer bg-transparent border-none"
                    >
                      <Star
                        className={`w-8 h-8 ${
                          star <= selectedRatingValue
                            ? 'text-amber-500 fill-amber-500'
                            : 'text-slate-800'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <span className="text-sm font-serif italic font-extrabold text-[#cbd5e1] mt-4">
                  {selectedRatingValue} out of 5
                </span>
              </div>

              {/* Dialog Actions */}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setRatingTarget(null)}
                  className="flex-1 py-2.5 text-xs font-semibold text-slate-400 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingRating}
                  className="flex-1 py-2.5 text-xs font-semibold text-[#0a0a0a] bg-slate-100 hover:bg-white rounded-lg cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingRating ? 'Saving...' : 'Submit Rating'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
