import { motion } from 'framer-motion';
import { Upload, Shield, Smartphone } from 'lucide-react';
import FloatingMessages from './FloatingMessages';

export default function Features() {
  const featuresList = [
    { icon: <Upload />, title: "Bulk Upload", desc: "Easily process thousands of contacts via standard Excel files.", color: "text-emerald-400", bgColor: "bg-emerald-500/10" },
    { icon: <Shield />, title: "Safe Sending", desc: "Built-in randomized delays to protect your account integrity.", color: "text-emerald-400", bgColor: "bg-emerald-500/10" },
    { icon: <Smartphone />, title: "Cross-Platform", desc: "Looks and works perfectly on Windows and Mobile.", color: "text-emerald-400", bgColor: "bg-emerald-500/10" }
  ];

  const getEntranceAnimation = (index: number) => {
    if (index === 0) return { x: -100, opacity: 0 }; 
    if (index === 1) return { y: -100, opacity: 0 }; 
    return { x: 100, opacity: 0 };                  
  };

  return (
    // THE FIX: Added bg-[#020604] to match the Hero background exactly
    <section className="relative pt-4 pb-20 w-full overflow-hidden bg-[#020604]">
      
      <FloatingMessages />

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
        {featuresList.map((feature, i) => (
          
          <motion.div
            key={i}
            initial={getEntranceAnimation(i)}
            whileInView={{ x: 0, y: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ 
                duration: 4, 
                repeat: Infinity, 
                ease: "easeInOut", 
                delay: i * 0.4 
              }}
              whileHover={{ scale: 1.02 }}
              className="p-8 rounded-3xl bg-[#040d08]/60 backdrop-blur-md border border-emerald-900/40 hover:border-emerald-500/50 transition-colors h-full hover:shadow-[0_0_30px_rgba(16,185,129,0.15)]"
            >
              <div className={`w-14 h-14 rounded-2xl ${feature.bgColor} flex items-center justify-center ${feature.color} mb-6 drop-shadow-[0_0_10px_rgba(16,185,129,0.4)]`}>
                {feature.icon}
              </div>
              
              <h3 className="text-xl font-bold mb-3 text-white">
                <span className={`bg-clip-text text-transparent bg-gradient-to-r from-[#4ade80] to-[#10b981] drop-shadow-md`}>
                    {feature.title}
                </span>
              </h3>
              <p className="text-emerald-100/60 leading-relaxed">{feature.desc}</p>
            </motion.div>

          </motion.div>

        ))}
      </div>
    </section>
  );
}