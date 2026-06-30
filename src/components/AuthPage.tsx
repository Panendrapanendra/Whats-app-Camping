import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, MessageSquare, Zap, QrCode, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import axios from 'axios';

// THE FIX: Updated the interface to accept the 'role' string
interface AuthPageProps { onConnected: (role: string) => void; }

const Toast = ({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) => (
  <motion.div initial={{ opacity: 0, scale: 0.9, y: -20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: -20 }} className="fixed top-10 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-md">
    <div className={`relative overflow-hidden backdrop-blur-xl rounded-[2rem] p-8 border ${type === 'success' ? 'border-emerald-500/50 bg-emerald-950/80 shadow-[0_0_40px_rgba(16,185,129,0.3)]' : 'border-rose-500/50 bg-rose-950/80 shadow-[0_0_40px_rgba(244,63,94,0.3)]'}`}>
      <div className={`absolute -top-10 -right-10 w-32 h-32 blur-3xl rounded-full ${type === 'success' ? 'bg-emerald-500/20' : 'bg-rose-500/20'}`} />
      <div className="flex flex-col items-center text-center relative z-10">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-6 ${type === 'success' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
          {type === 'success' ? <CheckCircle2 className="w-10 h-10" /> : <AlertCircle className="w-10 h-10" />}
        </div>
        <h3 className="text-2xl font-bold text-white mb-2">{type === 'success' ? 'Registration Successful' : 'Action Failed'}</h3>
        <p className="text-slate-300 font-medium">{message}</p>
        <button onClick={onClose} className="mt-6 px-6 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors">Close</button>
      </div>
    </div>
  </motion.div>
);

export default function AuthPage({ onConnected }: AuthPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  const [isSyncing, setIsSyncing] = useState(false);
  const [qrCode, setQrCode] = useState<string | null>(null);
  
  const [notification, setNotification] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const showToast = (msg: string, type: 'success' | 'error') => {
    setNotification({ msg, type });
    if (type === 'success') setTimeout(() => setNotification(null), 4000);
  };

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isAuthenticated) {
      const checkStatus = async () => {
        try {
          const res = await axios.get('http://localhost:3000/api/wa-status');
          
          if (res.data.connected) {
            // THE FIX: Retrieve the saved role and pass it to App.tsx
            const role = localStorage.getItem('userRole') || 'user';
            onConnected(role); 
          } else if (res.data.authenticated) {
            setIsSyncing(true); 
            setQrCode(null); 
          } else if (res.data.qr) {
            setQrCode(res.data.qr); 
            setIsSyncing(false);
          }
        } catch (err) { console.error("Polling error", err); }
      };
      checkStatus();
      interval = setInterval(checkStatus, 3000);
    }
    return () => clearInterval(interval);
  }, [isAuthenticated, onConnected]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return showToast("Please fill all fields.", "error");
    setLoading(true);
    try {
      const endpoint = isLogin ? '/api/login' : '/api/register';
      const res = await axios.post(`http://localhost:3000${endpoint}`, { email, password });
      
      if (isLogin) {
        // THE FIX: Save the role in localStorage so we don't lose it while waiting for WhatsApp
        localStorage.setItem('userRole', res.data.role);
        setIsAuthenticated(true);
      } else { 
        showToast("Welcome aboard! Your account is ready.", "success"); 
        setIsLogin(true); 
      }
    } catch (err: any) { 
      showToast(err.response?.data?.error || "An error occurred", "error");
    } finally { 
      setLoading(false); 
    }
  };

  return (
    // THEME FIX: Changed background from #070b14 to #020604
    <div className="min-h-screen bg-[#020604] text-white flex overflow-hidden">
      <AnimatePresence>{notification && <Toast message={notification.msg} type={notification.type} onClose={() => setNotification(null)} />}</AnimatePresence>
      
      <div className="hidden lg:flex w-1/2 relative flex-col justify-center p-20 z-10 border-r border-emerald-900/30">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="relative z-10 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-semibold mb-8"><Zap className="w-4 h-4" /> Bulk Campaign Platform</div>
          <h1 className="text-5xl font-black mb-6 leading-tight tracking-tight">Scale Conversations. <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4ade80] to-[#10b981]">Grow Your Business.</span></h1>
          <p className="text-emerald-100/50 text-lg mb-12">Send personalized campaigns, automate workflows, and engage your audience seamlessly at scale.</p>
          <div className="relative h-64 w-full">
            <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 5, repeat: Infinity }} className="absolute top-0 left-0 bg-[#040d08]/90 backdrop-blur-md p-4 rounded-2xl border border-emerald-900/50 flex gap-4 w-72">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0"><MessageSquare className="w-5 h-5 text-emerald-400" /></div>
              <div><p className="text-sm font-semibold text-emerald-50">Hi there! 👋</p><p className="text-xs text-emerald-100/40 mt-1">Ready to scale your business?</p></div>
            </motion.div>
          </div>
        </div>
      </div>
      
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative z-10">
        {/* THEME FIX: Form box changed to #040d08 */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md bg-[#040d08]/80 backdrop-blur-xl p-10 rounded-3xl border border-emerald-900/40 shadow-2xl">
          {isAuthenticated ? (
            <div className="text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                {isSyncing ? <CheckCircle2 className="w-8 h-8 text-emerald-400" /> : <QrCode className="w-8 h-8 text-emerald-400" />}
              </div>
              
              <h2 className="text-2xl font-bold mb-2 text-emerald-50">Connect WhatsApp</h2>
              <p className="text-emerald-100/50 text-sm mb-8 px-4">Open WhatsApp on your phone, tap Settings &gt; Linked Devices, and scan this code.</p>
              
              <div className="bg-white p-4 rounded-2xl shadow-xl mb-8 flex items-center justify-center w-64 h-64 border-4 border-emerald-500/20 relative">
                {isSyncing ? (
                   <div className="flex flex-col items-center justify-center text-slate-800">
                     <Loader2 className="w-10 h-10 animate-spin text-emerald-500 mb-3" />
                     <span className="text-lg font-bold text-emerald-600">Device Linked!</span>
                     <span className="text-xs text-slate-500 text-center mt-2 px-4">Syncing your chats securely. This may take a minute for larger accounts...</span>
                   </div>
                ) : qrCode ? (
                  <img src={`https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(qrCode)}`} alt="WhatsApp QR" className="w-full h-full" />
                ) : (
                  <div className="flex flex-col items-center justify-center text-slate-800">
                     <Loader2 className="w-8 h-8 animate-spin text-emerald-500 mb-2" />
                     <span className="text-sm font-semibold">Generating Code...</span>
                  </div>
                )}
              </div>
              
              <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
                <Loader2 className="w-4 h-4 animate-spin" /> {isSyncing ? "Waiting for sync to complete..." : "Waiting for connection..."}
              </div>
            </div>
          ) : (
            <>
              <div className="text-center mb-10">
                <h2 className="text-3xl font-bold mb-2 text-emerald-50">Welcome {isLogin ? 'Back!' : 'Aboard!'}</h2>
                <p className="text-emerald-100/50 text-sm">{isLogin ? 'Sign in to your AutoReach account' : 'Create a new account'}</p>
              </div>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-emerald-100/70 mb-2">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-600" />
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-[#020604] border border-emerald-900/50 rounded-xl py-3 pl-12 pr-4 text-emerald-50 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none" placeholder="Enter your email" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-emerald-100/70 mb-2">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-600" />
                    <input type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-[#020604] border border-emerald-900/50 rounded-xl py-3 pl-12 pr-12 text-emerald-50 focus:border-emerald-500 outline-none" placeholder="Enter your password" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-600 hover:text-emerald-400 transition-colors">{showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}</button>
                  </div>
                </div>
                <button type="submit" disabled={loading} className="w-full bg-emerald-500 hover:bg-emerald-400 text-[#020604] font-bold py-3.5 rounded-xl transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] flex justify-center items-center gap-2">
                  {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                  {isLogin ? 'Sign in to Dashboard' : 'Create Account'}
                </button>
              </form>
              <div className="mt-8 text-center text-sm text-emerald-100/50">
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <button onClick={() => setIsLogin(!isLogin)} className="text-emerald-400 font-semibold hover:text-emerald-300"> 
                  {isLogin ? 'Sign up now' : 'Sign in instead'}
                </button>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}