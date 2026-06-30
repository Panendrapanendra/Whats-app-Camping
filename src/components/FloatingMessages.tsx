import { motion } from 'framer-motion';

export default function FloatingMessages() {
  const messages = [
    { text: "Automate everything 🚀", top: "20%", left: "15%", delay: 0 },
    { text: "Campaign launched! ✅", top: "45%", right: "18%", delay: 1.5 },
    { text: "Hello! 👋", top: "65%", left: "22%", delay: 3 },
    { text: "Looking great! ✨", top: "75%", right: "25%", delay: 2 },
    { text: "Message delivered 📬", top: "30%", right: "28%", delay: 2.2 },
    { text: "Bulk messaging active 📈", top: "35%", left: "-2%", delay: 2.5 },
    { text: "Sending image payload 🖼️", top: "85%", left: "3%", delay: 4.2 },
    { text: "Connecting to grid... 🌐", top: "10%", left: "1%", delay: 1.2 },
    { text: "Cross-platform ready 📱", top: "50%", left: "-4%", delay: 4.8 },
    { text: "Session saved 💾", top: "72%", left: "5%", delay: 3.8 },
    { text: "No API keys required 🔑", top: "55%", right: "-3%", delay: 0.8 },
    { text: "100% Secure 🔒", top: "15%", right: "2%", delay: 0.5 },
    { text: "Auto-delay engaged ⏱️", top: "25%", right: "-5%", delay: 3.5 },
    { text: "Excel contacts loaded 📊", top: "82%", right: "4%", delay: 5 },
    { text: "Bypassing limits ⚡", top: "68%", right: "-1%", delay: 1.8 }
  ];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 bg-[#020604]">
      
      {/* Background radial glow to set the green atmosphere */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_#064e3b_0%,_transparent_70%)] opacity-30" />

      {messages.map((msg, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 0 }}
          animate={{ 
            opacity: [0, 0.15, 0.15, 0], // THE FIX: Opacity capped at 15% (0.15)
            y: -80, 
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            delay: msg.delay,
            ease: "linear",
          }}
          style={{ 
            top: msg.top, 
            left: msg.left, 
            right: msg.right, 
            willChange: 'transform, opacity' 
          }}
          // THE FIX: Added backdrop-blur-sm and reduced border/background visibility
          className="absolute px-5 py-2.5 rounded-2xl bg-emerald-500/5 backdrop-blur-[2px] border border-emerald-500/10 text-emerald-100/40 text-xs md:text-sm font-medium flex items-center gap-2 whitespace-nowrap"
        >
          {msg.text}
          {/* Subtle bubble tail */}
          <div className="absolute -bottom-1.5 left-6 w-3 h-3 bg-[#020604] border-b border-r border-emerald-500/10 transform rotate-45" />
        </motion.div>
      ))}

      {/* Subtle Star Particles */}
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={`p-${i}`}
          animate={{ opacity: [0.1, 0.4, 0.1] }}
          transition={{ duration: 4 + Math.random() * 4, repeat: Infinity }}
          className="absolute w-1 h-1 bg-emerald-500/20 rounded-full"
          style={{
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
          }}
        />
      ))}
    </div>
  );
}