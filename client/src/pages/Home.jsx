import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[85vh] relative px-4">
      {/* Background Gradient Shadow (Group 1686562686) */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '442px',
        height: '509px',
        filter: 'blur(89.15px)',
        //opacity: 0.35,
        display: 'flex',
        zIndex: 0,
        pointerEvents: 'none'
      }}>
        {/* Rectangle 861 */}
        <div style={{ width: '215.68px', height: '509px', background: '#56C8FF' }} />
        {/* Rectangle 862 */}
        <div style={{ width: '215.68px', height: '509px', background: '#ED93FF' }} />
      </div>

      {/* Main White Card - Figma: 570x639, radius 24px */}
      <div className="relative z-10 w-full bg-white p-10 sm:p-14"
        style={{
          maxWidth: '570px',
          minHeight: '639px',
          borderRadius: '24px',
          boxShadow: '0 20px 60px -15px rgba(0,0,0,0.06)'
        }}>

        {/* 3D Icon */}
        <div className="flex justify-center mb-6">
          <img
            src="/pic.png"
            alt="Trivia Box"
            className="w-56 md:w-64 object-contain drop-shadow-xl animate-scale-in"
            onError={(e) => {
              // Fallback if the user hasn't saved the image yet
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
          {/* Fallback placeholder if image is missing */}
          <div className="hidden w-56 h-56 rounded-3xl bg-slate-100 border-2 border-dashed border-slate-300 flex-col items-center justify-center text-slate-400">
            <span className="text-4xl mb-2">🖼️</span>
            <span className="text-xs font-semibold px-4 text-center">Save image as <br /> public/hero-icon.png</span>
          </div>
        </div>

        {/* Headings */}
        <h1 className="text-4xl md:text-5xl font-black text-center text-slate-900 mb-4 tracking-tight animate-slide-up delay-100">
          Ready to Play
        </h1>
        <p className="text-center text-slate-500 font-medium mb-10 max-w-sm mx-auto leading-relaxed animate-slide-up delay-150">
          Create a live trivia showdown, or join an active room to prove you're the smartest in the group.
        </p>

        {/* Feature Pills */}
        <div className="flex flex-col items-center gap-3 mb-10 animate-slide-up delay-200">
          <div className="flex flex-wrap justify-center gap-3">
            <div className="flex items-center gap-2 bg-[#fff1ec] px-4 py-2 rounded-full">
              <img src="/mdi_fire.png" alt="Fire" className="w-4 h-4 object-contain" />
              <span className="text-slate-800 font-bold text-sm tracking-tight">Streak Bonuses</span>
            </div>
            <div className="flex items-center gap-2 bg-[#fdf0ff] px-4 py-2 rounded-full">
              <img src="/bar-chart-10-pink.png" alt="Bar Chart" className="w-4 h-4 object-contain" />
              <span className="text-slate-800 font-bold text-sm tracking-tight">Live Leaderboards</span>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-[#f0f9ff] px-4 py-2 rounded-full">
            <img src="/ri_dice-fill.png" alt="Dice" className="w-4 h-4 object-contain" />
            <span className="text-slate-800 font-bold text-sm tracking-tight">Random trivia API</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up delay-300">
          <Link
            to="/host"
            className="flex-1 bg-[#45c4ff] hover:bg-[#3bb5ed] transition-transform hover:-translate-y-1 text-white rounded-2xl py-3.5 px-6 text-center shadow-lg shadow-[#45c4ff]/30"
          >
            <span className="block text-xl font-bold mb-0.5 tracking-tight">Host a Game</span>
            <span className="block text-[11px] font-semibold text-white/90">Create a room code</span>
          </Link>
          <Link
            to="/join"
            className="flex-1 bg-[#df6aff] hover:bg-[#d059f0] transition-transform hover:-translate-y-1 text-white rounded-2xl py-3.5 px-6 text-center shadow-lg shadow-[#df6aff]/30"
          >
            <span className="block text-xl font-bold mb-0.5 tracking-tight">Join a Game</span>
            <span className="block text-[11px] font-semibold text-white/90">Enter a room code</span>
          </Link>
        </div>

      </div>
    </div>
  );
}
