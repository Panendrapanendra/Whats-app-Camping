import { motion } from 'framer-motion';
import FloatingMessages from './FloatingMessages'; 

export default function Hero() {
  return (
    // THE FIX: Changed background to a very dark, near-black green void
    <section className="relative pt-10 pb-5 w-full flex flex-col items-center text-center min-h-[80vh] justify-center overflow-hidden bg-[#020604]">
      
      <FloatingMessages />

      <div className="relative z-10 max-w-7xl mx-auto px-6 flex flex-col items-center w-full">
        
        <div 
          className="relative mb-2 md:mb-4 flex items-center justify-center w-32 h-32 md:w-[280px] md:h-[280px] z-10"
          style={{ perspective: '1000px' }} 
        >
          {/* THE FIX: Updated Radial Gradient Glow to intense Neon/Emerald Greens */}
          <motion.div
            animate={{ opacity: [0.4, 0.8, 0.4], scale: [1, 1.15, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#4ade80_0%,_#16a34a_40%,_#064e3b_100%)] rounded-full blur-[60px]"
            style={{ willChange: 'transform, opacity' }}
          />

          {/* THE FIX: Updated drop shadow to match the green glow */}
          <motion.img
            src="/whatsapp.png" 
            alt="WhatsApp Logo"
            initial={{ rotateY: 0 }}
            animate={{ rotateY: 360 }}
            transition={{ rotateY: { duration: 8, repeat: Infinity, ease: "linear" } }}
            style={{ 
              transformStyle: 'preserve-3d', 
              willChange: 'transform',
              filter: 'drop-shadow(0 0 15px rgba(34,197,94,0.6))' 
            }}
            className="relative z-10 w-full h-full object-contain"
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative z-10"
          style={{ willChange: 'transform, opacity' }}
        >
          {/* THE FIX: Text gradient updated to Neon Green -> Emerald -> Deep Green */}
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight text-white drop-shadow-xl">
            Automate WhatsApp <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#4ade80] via-[#22c55e] to-[#10b981]">
              Without Limits.
            </span>
          </h1>
          <p className="text-lg md:text-xl text-emerald-100/70 max-w-2xl mx-auto mb-5 drop-shadow-md">
            Connect seamlessly. Upload your payload, attach media, and let the automated engine securely handle the distribution.
          </p>
        </motion.div>
      </div>
    </section>
  );
}