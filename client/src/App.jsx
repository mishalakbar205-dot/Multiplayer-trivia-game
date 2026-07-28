import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { socket } from './socket';
import Home from './pages/Home';
import HostGame from './pages/HostGame';
import JoinGame from './pages/JoinGame';
import GameRoom from './pages/GameRoom';
import CreateQuiz from './pages/CreateQuiz';
import History from './pages/History';

function AppContent() {
  const [isConnected, setIsConnected] = useState(socket.connected);
  const location = useLocation();

  useEffect(() => {
    function onConnect() { setIsConnected(true); }
    function onDisconnect() { setIsConnected(false); }
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
    };
  }, []);

  // Show navbar only on Home and Host Dashboard
  const showNavbar = location.pathname === '/' || location.pathname === '/host';
  const inRoom = location.pathname.startsWith('/room/');

  if (!isConnected) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <div className="w-14 h-14 border-4 border-slate-200 border-t-[#45c4ff] rounded-full animate-spin"></div>
        <h2 className="mt-6 text-lg font-semibold text-slate-500 animate-pulse-fast">Connecting to server...</h2>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* ── NAVBAR (only on Home & Host Dashboard) ── */}
      {showNavbar && (
        <nav style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          height: '60px',
          position: 'relative',
          zIndex: 50,
          boxSizing: 'border-box',
          padding: '10px 46px'
        }}>
          {/* Logo - positioned left */}
          <NavLink to="/" style={{ position: 'absolute', left: '46px', top: '50%', transform: 'translateY(-50%)' }}>
            <img src="/logo.png.png" alt="Logo" style={{ width: '40px', height: '32px', objectFit: 'contain', display: 'block' }} />
          </NavLink>

          {/* Nav Links - centered on screen */}
          <div style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: '40px'
          }}>
            {/* Host */}
            <NavLink to="/host" className="nav-item" style={{ textDecoration: 'none', display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '12px', transition: 'all 0.2s' }}>
              <img src="/mynaui_controller-solid-black.png" alt="Controller" className="nav-icon" style={{ width: '20px', height: '20px', opacity: 1, display: 'block', transition: 'all 0.2s' }} />
              <span className="nav-text" style={{
                fontFamily: 'Outfit, sans-serif',
                fontWeight: 400,
                fontSize: '16px',
                lineHeight: '1',
                textAlign: 'center',
                color: '#000000',
                transition: 'all 0.2s'
              }}>
                Host
              </span>
            </NavLink>

            {/* Join */}
            <NavLink to="/join" className="nav-item" style={{ textDecoration: 'none', display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '12px', transition: 'all 0.2s' }}>
              <img src="/rocket-02.png" alt="Rocket" className="nav-icon" style={{ width: '20px', height: '20px', opacity: 1, display: 'block', transition: 'all 0.2s' }} />
              <span className="nav-text" style={{
                fontFamily: 'Outfit, sans-serif',
                fontWeight: 400,
                fontSize: '16px',
                lineHeight: '1',
                textAlign: 'center',
                color: '#000000',
                transition: 'all 0.2s'
              }}>
                Join
              </span>
            </NavLink>

            {/* History */}
            <NavLink to="/history" className="nav-item" style={{ textDecoration: 'none', display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '14px', transition: 'all 0.2s' }}>
              <img src="/bar-chart-10.png" alt="Bar Chart" className="nav-icon" style={{ width: '20px', height: '20px', opacity: 1, display: 'block', transition: 'all 0.2s' }} />
              <span className="nav-text" style={{
                fontFamily: 'Outfit, sans-serif',
                fontWeight: 400,
                fontSize: '16px',
                lineHeight: '1',
                textAlign: 'center',
                color: '#000000',
                transition: 'all 0.2s'
              }}>
                History
              </span>
            </NavLink>
          </div>
        </nav>
      )}

      {/* ── MAIN ── */}
      <main className={(inRoom || location.pathname === '/history') ? "flex-1 w-full" : "flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10"}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/host" element={<HostGame />} />
          <Route path="/join" element={<JoinGame />} />
          <Route path="/room/:roomCode" element={<GameRoom />} />
          <Route path="/quiz/create" element={<CreateQuiz />} />
          <Route path="/history" element={<History />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
