import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import AdminDashboard from './components/AdminDashboard';
import UserDashboard from './components/UserDashboard';
import OwnerDashboard from './components/OwnerDashboard';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [view, setView] = useState<'login' | 'register'>('login');
  const [isLoading, setIsLoading] = useState(true);

  // Persistence of auth session in localStorage for optimal UX
  useEffect(() => {
    const cachedUser = localStorage.getItem('storerate_session');
    if (cachedUser) {
      try {
        setCurrentUser(JSON.parse(cachedUser));
      } catch (e) {
        localStorage.removeItem('storerate_session');
      }
    }
    setIsLoading(false);
  }, []);

  const handleLoginSuccess = (user: any) => {
    setCurrentUser(user);
    localStorage.setItem('storerate_session', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('storerate_session');
    setView('login');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center font-sans text-slate-300">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-4 border-slate-800 border-t-slate-200 animate-spin" />
          <span className="text-xs text-slate-500 font-serif italic uppercase tracking-[0.2em]">Loading StoreRate...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col w-full text-slate-300">
      <AnimatePresence mode="wait">
        {!currentUser ? (
          <div className="min-h-screen flex items-center justify-center p-4 w-full">
            {view === 'login' ? (
              <motion.div key="login-container" className="w-full flex justify-center">
                <Login
                  onLoginSuccess={handleLoginSuccess}
                  onNavigateToSignup={() => setView('register')}
                />
              </motion.div>
            ) : (
              <motion.div key="register-container" className="w-full flex justify-center">
                <Register
                  onRegisterSuccess={() => setView('login')}
                  onNavigateToLogin={() => setView('login')}
                />
              </motion.div>
            )}
          </div>
        ) : (
          <div key="authed-dashboard" className="w-full min-h-screen flex flex-col">
            {currentUser.role === 'admin' && (
              <AdminDashboard currentUser={currentUser} onLogout={handleLogout} />
            )}
            {currentUser.role === 'user' && (
              <UserDashboard currentUser={currentUser} onLogout={handleLogout} />
            )}
            {currentUser.role === 'owner' && (
              <OwnerDashboard
                currentUser={currentUser}
                onLogout={handleLogout}
                onUpdateCurrentUser={(updated) => {
                  setCurrentUser(updated);
                  localStorage.setItem('storerate_session', JSON.stringify(updated));
                }}
              />
            )}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
