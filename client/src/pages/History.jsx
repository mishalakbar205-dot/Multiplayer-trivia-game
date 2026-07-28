import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function History() {
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    fetch('http://localhost:5000/api/history')
      .then(res => res.json())
      .then(data => setSessions(data))
      .catch(err => console.error(err))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      backgroundColor: '#FFFFFF',
      fontFamily: 'Inter, sans-serif',
      zIndex: 100,
      overflow: 'hidden'
    }}>

      {/* ── Background Gradient Blur (Group 1686562686) ── */}
      <div style={{
        position: 'absolute',
        width: '584px',
        height: '307px',
        left: 'calc(50% - 584px/2)',
        top: 'calc(50% - 307px/2 - 27.5px)',
        filter: 'blur(89.15px)',
        display: 'flex',
        pointerEvents: 'none',
        zIndex: 0
      }}>
        <div style={{ width: '284.97px', height: '307px', background: '#56C8FF' }} />
        <div style={{ width: '284.97px', height: '307px', background: '#ED93FF' }} />
      </div>

      {/* ── Top Left: Logo + Host (Group 1686562700) ── */}
      <div style={{
        position: 'absolute',
        width: '126px',
        height: '32px',
        left: '50px',
        top: '36px',
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        zIndex: 20
      }}>
        {/* Logo (Group 1686562696) - 40×32 */}
        <Link to="/" style={{ display: 'flex', flexShrink: 0 }}>
          <img src="/logo.png.png" alt="Logo" style={{ width: '40px', height: '32px', objectFit: 'contain' }} />
        </Link>

        {/* Host Link (Frame 1686562676) - 66×20 */}
        <Link to="/host" style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          gap: '12px',
          textDecoration: 'none',
          width: '66px',
          height: '20px'
        }}>
          <img src="/mynaui_controller-solid.png" alt="Controller" style={{
            width: '20px',
            height: '20px',
            flexShrink: 0
          }} />
          <span style={{
            fontFamily: 'Outfit, sans-serif',
            fontWeight: 400,
            fontSize: '16px',
            lineHeight: '150%',
            textAlign: 'center',
            color: '#56C8FF',
            whiteSpace: 'nowrap'
          }}>
            Host
          </span>
        </Link>
      </div>

      {/* ── Top Right: Return to home button (Frame 1686562710) ── */}
      <div style={{
        position: 'absolute',
        width: '140px',
        height: '36px',
        right: '70px',
        top: '36px',
        background: '#56C8FF',
        borderRadius: '6px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 20
      }}>
        <Link to="/" style={{
          textDecoration: 'none',
          width: '96px',
          height: '10px',
          fontFamily: 'Outfit, sans-serif',
          fontWeight: 500,
          fontStyle: 'normal',
          fontSize: '14px',
          lineHeight: '150%',
          letterSpacing: '0%',
          textAlign: 'center',
          color: '#FFFFFF',
          opacity: 1,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          Return to home
        </Link>
      </div>

      {/* ── Main Card (Frame 1686562666) ── */}
      <div style={{
        position: 'absolute',
        width: '711px',
        height: '398px',
        left: 'calc(50% - 711px/2 + 0.5px)',
        top: '278px',
        // top: 'calc(50% - 398px/2 - 35px)',
        background: '#FFFFFF',
        borderRadius: '24px',
        opacity: 1,
        zIndex: 10,
        overflow: 'hidden'
      }}>

        {/* ── Card Header (Group 1686562738) ── */}
        {/* Gaming History title at left:36, top:30 inside card */}
        <div style={{
          position: 'absolute',
          left: '36px',
          top: '30px',
          width: '639px',
          height: '40px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start'
        }}>
          {/* Left: Title + Subtitle (Group 1686562724) */}
          <div>
            <div style={{
              fontFamily: 'Inter',
              fontWeight: 500,
              fontSize: '20px',
              lineHeight: '100%',
              color: '#000000',
              marginBottom: '8px'
            }}>
              Gaming History
            </div>
            <div style={{
              fontFamily: 'Inter',
              fontWeight: 400,
              fontStyle: 'normal',
              fontSize: '12px',
              lineHeight: '100%',
              letterSpacing: '0%',
              color: '#535862'
            }}>
              Your past trivia showdowns
            </div>
          </div>

          {/* Right: view all button (Frame 1686562733) */}
          <button 
            onClick={() => setShowAll(!showAll)}
            style={{
            boxSizing: 'border-box',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '10px',
            width: '80px',
            height: '40px',
            background: 'transparent',
            border: '1px solid #EBEBEB',
            borderRadius: '10px',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 500,
            fontSize: '14px',
            lineHeight: '17px',
            color: '#000000',
            cursor: 'pointer'
          }}>
            {showAll ? 'view less' : 'view all'}
          </button>
        </div>

        {/* ── Session List Area ── */}
        {/* Starts at top: 90px inside the card, scrollable */}
        <div style={{
          position: 'absolute',
          left: '36px',
          top: '85px',
          width: '639px',
          bottom: '16px',
          overflowY: 'hidden',
          overflowX: 'hidden'
        }}>
          {isLoading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#535862', fontFamily: 'Inter, sans-serif' }}>Loading...</div>
          ) : sessions.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#535862', fontFamily: 'Inter, sans-serif' }}>No games played yet.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {sessions.slice(0, 4).map((session, idx) => (
                <div key={session._id}>
                  {/* Session Row */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    height: '56px',
                    padding: '8px 0'
                  }}>
                    {/* Left: Trophy Icon + Text */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      {/* Trophy Icon Box (Rectangle 866 + trophy-01) */}
                      <div style={{
                        width: '40px',
                        height: '40px',
                        background: 'rgba(86, 200, 255, 0.1)',
                        borderRadius: '8px',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        flexShrink: 0
                      }}>
                        <img src="/Solid.png" alt="Trophy" style={{ width: '24px', height: '24px' }} />
                      </div>

                      {/* Text: Title + Date */}
                      <div>
                        <div style={{
                          fontFamily: 'Inter, sans-serif',
                          fontWeight: 500,
                          fontSize: '16px',
                          lineHeight: '19px',
                          color: '#000000',
                          marginBottom: '4px'
                        }}>
                          {session.quizTitle || 'Science & Tech Trivia'}
                        </div>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontFamily: 'Inter, sans-serif',
                          fontWeight: 400,
                          fontSize: '12px',
                          lineHeight: '15px',
                          color: '#535862'
                        }}>
                          <span>{new Date(session.playedAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                          <div style={{ width: '3px', height: '3px', background: '#535862', borderRadius: '50%', flexShrink: 0 }} />
                          <span>{new Date(session.playedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Points Badge (Frame 1686562708) */}
                    <div style={{
                      width: '80px',
                      height: '30px',
                      background: 'linear-gradient(270deg, #E97CFF 0%, #7DD3FC 96.88%)',
                      borderRadius: '8px',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      flexShrink: 0
                    }}>
                      <span style={{
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 500,
                        fontSize: '12px',
                        lineHeight: '15px',
                        color: '#FFFFFF'
                      }}>
                        {session.leaderboard.length > 0 ? session.leaderboard[0].score : '0'} pts
                      </span>
                    </div>
                  </div>

                  {/* Divider (Vector 8) - 639px wide, 1px solid #F1F1F1 */}
                  {idx !== Math.min(sessions.length, 4) - 1 && (
                    <div style={{
                      width: '639px',
                      height: '0px',
                      borderTop: '1px solid #F1F1F1'
                    }} />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── View All Modal Popup ── */}
      {showAll && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundColor: 'rgba(0, 0, 0, 0.4)',
          backdropFilter: 'blur(4px)',
          zIndex: 300,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <div style={{
            width: '711px',
            maxHeight: '80vh',
            background: '#FFFFFF',
            borderRadius: '24px',
            padding: '36px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500, fontSize: '24px', color: '#000000' }}>
                All Gaming History
              </div>
              <button 
                onClick={() => setShowAll(false)}
                style={{
                  background: '#F1F1F1',
                  border: 'none',
                  borderRadius: '50%',
                  width: '36px',
                  height: '36px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  cursor: 'pointer',
                  fontSize: '18px',
                  color: '#535862'
                }}
              >
                ✕
              </button>
            </div>
            
            <div style={{ flex: 1, overflowY: 'auto', paddingRight: '8px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {sessions.map((session, idx) => (
                <div key={session._id}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '56px', padding: '8px 0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div style={{ width: '40px', height: '40px', background: 'rgba(86, 200, 255, 0.1)', borderRadius: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center', flexShrink: 0 }}>
                        <img src="/Solid.png" alt="Trophy" style={{ width: '24px', height: '24px' }} />
                      </div>
                      <div>
                        <div style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500, fontSize: '16px', lineHeight: '19px', color: '#000000', marginBottom: '4px' }}>
                          {session.quizTitle || 'Science & Tech Trivia'}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'Inter, sans-serif', fontWeight: 400, fontSize: '12px', lineHeight: '15px', color: '#535862' }}>
                          <span>{new Date(session.playedAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                          <div style={{ width: '3px', height: '3px', background: '#535862', borderRadius: '50%', flexShrink: 0 }} />
                          <span>{new Date(session.playedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                    </div>
                    <div style={{ width: '80px', height: '30px', background: 'linear-gradient(270deg, #E97CFF 0%, #7DD3FC 96.88%)', borderRadius: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center', flexShrink: 0 }}>
                      <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500, fontSize: '12px', lineHeight: '15px', color: '#FFFFFF' }}>
                        {session.leaderboard.length > 0 ? session.leaderboard[0].score : '0'} pts
                      </span>
                    </div>
                  </div>
                  {idx !== sessions.length - 1 && (
                    <div style={{ width: '100%', height: '0px', borderTop: '1px solid #F1F1F1' }} />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
