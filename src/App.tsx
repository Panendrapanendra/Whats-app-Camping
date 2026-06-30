import { useState } from 'react';
import axios from 'axios';
import Header from './components/Header';
import CampaignForm from './components/CampaignForm';
import FloatingMessages from './components/FloatingMessages';
import AuthPage from './components/AuthPage';

function App() {
  const [showHistory, setShowHistory] = useState(false);
  
  // THE FIX: Replaced simple boolean with an auth object to track both connection and role
  const [auth, setAuth] = useState<{connected: boolean, role: string}>({ 
    connected: false, 
    role: 'user' 
  });

  const handleLogout = async () => {
    try {
      await axios.post('http://localhost:3000/api/logout'); 
    } catch (err) {
      console.error("Logout failed", err);
    } finally {
      // THE FIX: Reset both connection and role on logout
      setAuth({ connected: false, role: 'user' });
      setShowHistory(false);
    }
  };

  if (!auth.connected) {
    // THE FIX: AuthPage now passes the role it receives from the backend
    return <AuthPage onConnected={(role: string) => setAuth({ connected: true, role })} />;
  }

  return (
    <div className="relative min-h-screen bg-[#020604] text-slate-50 font-sans selection:bg-emerald-500/30 overflow-hidden">
      
      <div className="fixed inset-0 z-0 bg-[conic-gradient(from_90deg_at_50%_50%,#064e3b,#10b981,#064e3b)] opacity-10 blur-[100px] pointer-events-none" />
      
      <FloatingMessages />
      
      <div className="relative z-10">
        {/* THE FIX: Passed the userRole down to the Header so it knows when to show the Admin Panel */}
        <Header 
          showHistory={showHistory} 
          setShowHistory={setShowHistory} 
          onLogout={handleLogout} 
          userRole={auth.role} 
        />
        <CampaignForm showHistory={showHistory} />
      </div>
    </div>
  );
}

export default App;