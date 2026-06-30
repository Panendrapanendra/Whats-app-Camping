import { useState, useEffect } from 'react';
import { Zap, History, ArrowLeft, LogOut, User, X, Mail, Phone, Loader2, ShieldAlert, Users, UserMinus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

// THE FIX: Ensure Header API calls also pass the secure cookie
axios.defaults.withCredentials = true;

interface HeaderProps {
  showHistory: boolean;
  setShowHistory: (val: boolean) => void;
  onLogout: () => void;
  userRole: string; 
}

export default function Header({ showHistory, setShowHistory, onLogout, userRole }: HeaderProps) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(false);
  
  const [usersList, setUsersList] = useState<{email: string}[]>([]); 
  const [profile, setProfile] = useState<{ email: string | null, phone: string | null, picture: string | null }>({
    email: null, phone: null, picture: null
  });

  useEffect(() => {
    if (isProfileOpen) {
      setLoadingProfile(true);
      
      axios.get('http://localhost:3000/api/profile')
        .then(res => setProfile(res.data))
        .catch(err => console.error("Failed to fetch profile", err))
        .finally(() => setLoadingProfile(false));

      if (userRole === 'admin') {
        axios.get('http://localhost:3000/api/admin/users')
          .then(res => setUsersList(res.data))
          .catch(err => console.error("Failed to fetch users", err));
      }
    }
  }, [isProfileOpen, userRole]);

  const deleteUser = async (email: string) => {
    if (!window.confirm(`Are you sure you want to completely delete ${email}?`)) return;
    try {
      await axios.delete(`http://localhost:3000/api/admin/users/${email}`);
      setUsersList(usersList.filter(u => u.email !== email));
    } catch (err) {
      alert("Failed to delete user");
    }
  };

  return (
    <>
      <header className="fixed top-0 w-full p-6 backdrop-blur-md bg-[#020604]/80 border-b border-emerald-900/50 z-40">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          
          <div className="text-2xl font-black tracking-tighter flex items-center gap-2">
            <Zap className="text-emerald-400" />
            AutoReach <span className="text-emerald-400">AI</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-2 px-5 py-2.5 bg-emerald-900/20 border border-emerald-500/30 hover:bg-emerald-800/40 transition-colors rounded-xl text-emerald-50 font-semibold shadow-[0_0_15px_rgba(16,185,129,0.15)] backdrop-blur-md text-sm"
            >
              {showHistory ? (
                <><ArrowLeft className="w-4 h-4" /> Back to Campaign</>
              ) : (
                <><History className="w-4 h-4" /> View History</>
              )}
            </button>

            <button
              onClick={() => setIsProfileOpen(true)}
              className="w-11 h-11 rounded-full border-2 border-emerald-500/40 hover:border-emerald-400 transition-colors shadow-[0_0_15px_rgba(16,185,129,0.2)] overflow-hidden flex items-center justify-center bg-[#040d08]"
            >
              {profile.picture ? (
                 <img src={profile.picture} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                 <User className="w-5 h-5 text-emerald-400" />
              )}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {isProfileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsProfileOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            />

            <motion.div
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full sm:w-96 bg-[#020604] border-l border-emerald-900/50 shadow-2xl z-50 flex flex-col overflow-hidden"
            >
              <div className="flex justify-between items-center p-6 border-b border-emerald-900/30">
                <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                  {userRole === 'admin' ? <ShieldAlert className="text-emerald-400 w-5 h-5" /> : <User className="text-emerald-400 w-5 h-5" />}
                  {userRole === 'admin' ? 'Admin Control' : 'Account Profile'}
                </h2>
                <button onClick={() => setIsProfileOpen(false)} className="p-2 text-emerald-100/40 hover:text-white transition-colors rounded-full hover:bg-white/10">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-emerald-900 scrollbar-track-transparent">
                <div className="flex flex-col items-center">
                  <div className="relative w-28 h-28 mb-4">
                    <div className="absolute inset-0 rounded-full bg-emerald-500/20 blur-xl pointer-events-none" />
                    <div className="relative w-full h-full rounded-full border-4 border-emerald-500/30 overflow-hidden bg-[#040d08] flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                      {loadingProfile ? (
                         <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
                      ) : profile.picture ? (
                         <img src={profile.picture} alt="WhatsApp Avatar" className="w-full h-full object-cover" />
                      ) : (
                         <User className="w-12 h-12 text-emerald-500/50" />
                      )}
                    </div>
                  </div>
                  
                  <p className="text-emerald-400 font-bold text-xs tracking-widest uppercase mb-1">{userRole} Account</p>
                  
                  <div className="w-full space-y-3 mt-4">
                    <div className="bg-[#040d08]/80 border border-emerald-900/30 p-4 rounded-xl w-full">
                      <div className="flex items-center gap-3 text-emerald-100/40 mb-1">
                        <Mail className="w-4 h-4" /> <span className="text-xs uppercase tracking-wider font-semibold">Registered Email</span>
                      </div>
                      <p className="text-emerald-50 font-medium break-all">{profile.email || "Loading..."}</p>
                    </div>

                    <div className="bg-[#040d08]/80 border border-emerald-900/30 p-4 rounded-xl w-full">
                      <div className="flex items-center gap-3 text-emerald-100/40 mb-1">
                        <Phone className="w-4 h-4" /> <span className="text-xs uppercase tracking-wider font-semibold">WhatsApp Number</span>
                      </div>
                      <p className="text-emerald-50 font-medium tracking-wide">
                        {profile.phone 
                          ? (profile.phone.match(/^\d+$/) ? `+${profile.phone}` : profile.phone) 
                          : (loadingProfile ? "Loading..." : "Not Connected")}
                      </p>
                    </div>
                  </div>
                </div>

                {userRole === 'admin' && (
                  <div className="pt-6 border-t border-emerald-900/30">
                    <h3 className="text-xs font-bold text-emerald-500/60 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <Users className="w-4 h-4" /> Manage Users ({usersList.length})
                    </h3>
                    <div className="space-y-2">
                      {usersList.map((u) => (
                        <div key={u.email} className="flex items-center justify-between p-3 bg-emerald-950/20 border border-emerald-900/30 rounded-xl group">
                          <div className="flex items-center gap-3 overflow-hidden">
                            <Mail className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span className="text-sm text-emerald-100 truncate">{u.email}</span>
                          </div>
                          {u.email !== 'admin@1234.com' && (
                            <button 
                              onClick={() => deleteUser(u.email)} 
                              className="p-2 text-rose-500/40 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition-all"
                              title="Delete User"
                            >
                              <UserMinus className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

              <div className="p-6 border-t border-rose-900/30 bg-rose-950/10 mt-auto">
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-3.5 bg-rose-500/10 border border-rose-500/30 hover:bg-rose-600 hover:text-white hover:border-rose-500 transition-all rounded-xl text-rose-500 font-bold shadow-[0_0_15px_rgba(244,63,94,0.1)] hover:shadow-[0_0_20px_rgba(244,63,94,0.4)]"
                >
                  <LogOut className="w-5 h-5" /> Disconnect & Logout
                </button>
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}