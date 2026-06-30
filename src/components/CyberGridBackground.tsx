export default function CyberGridBackground() {
  return (
    <div className="cyber-grid-container pointer-events-none">
      {/* THE FIX: Dark base layer updated to deep green-black */}
      <div className="absolute inset-0 bg-[#020604] z-0"></div>
      
      {/* THE FIX: Center glowing vignette effect updated to an emerald glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-900/30 via-[#020604]/80 to-[#020604] z-10"></div>
      
      {/* The animated moving floor */}
      <div className="cyber-grid z-20"></div>
    </div>
  );
}