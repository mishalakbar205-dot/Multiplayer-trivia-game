import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { socket } from '../socket';

const API_CATEGORIES = [
  { value: '', label: ' Any Category (Random)' },
  { value: '9', label: ' General Knowledge' },
  { value: '17', label: ' Science & Nature' },
  { value: '18', label: ' Science: Computers' },
  { value: '11', label: ' Entertainment: Film' },
  { value: '12', label: ' Entertainment: Music' },
  { value: '15', label: ' Entertainment: Video Games' },
  { value: '21', label: ' Sports' },
  { value: '31', label: ' Anime & Manga' },
];

export default function HostGame() {
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuizId, setSelectedQuizId] = useState(null);
  const [apiCategory, setApiCategory] = useState('');
  const [isLoadingQuizzes, setIsLoadingQuizzes] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('http://localhost:5000/api/quizzes')
      .then(res => res.json())
      .then(data => {
        setQuizzes(data);
        if (data.length > 0) setSelectedQuizId(data[data.length - 1]._id);
      })
      .catch(() => { })
      .finally(() => setIsLoadingQuizzes(false));
  }, []);

  useEffect(() => {
    function onRoomCreated(code) {
      navigate(`/room/${code}`, { state: { isHost: true, quizId: selectedQuizId } });
    }
    socket.on('room-created', onRoomCreated);
    return () => socket.off('room-created', onRoomCreated);
  }, [navigate, selectedQuizId]);

  const handleCreateRoom = () => {
    if (!selectedQuizId) return;
    setIsCreating(true);
    socket.emit('create-room', { quizId: selectedQuizId });
  };

  const handleApiGame = () => {
    setIsCreating(true);
    socket.emit('create-room', { isApiGame: true, apiCategory });
  };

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
        // opacity: 0.35,
        display: 'flex',
        zIndex: 0,
        pointerEvents: 'none'
      }}>
        {/* Rectangle 861 */}
        <div style={{ width: '215.68px', height: '509px', background: '#56C8FF' }} />
        {/* Rectangle 862 */}
        <div style={{ width: '215.68px', height: '509px', background: '#ED93FF' }} />
      </div>

      {/* Card */}
      <div
        className="relative z-10 w-full bg-white animate-slide-up"
        style={{
          width: '532px',
          minHeight: '726px',
          borderRadius: '24px',
          boxShadow: '0 20px 60px -15px rgba(0,0,0,0.06)'
        }}
      >
        {/* Header - Exact Figma CSS */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          padding: '0px',
          gap: '20px',
          position: 'absolute',
          width: '263px',
          height: '120px',
          left: '36px',
          top: '48px'
        }}>
          <img
            src="/game%20icon.png"
            alt="Game Icon"
            style={{ width: '44px', height: '44px', flex: 'none', order: 0 }}
          />
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            padding: '0px',
            gap: '20px',
            width: '263px',
            height: '56px',
            flex: 'none',
            order: 1,
            alignSelf: 'stretch',
            flexGrow: 0
          }}>
            <h2 style={{
              width: '263px',
              height: '25px',
              fontFamily: 'Outfit',
              fontStyle: 'normal',
              fontWeight: 500,
              fontSize: '36px',
              lineHeight: '150%',
              textAlign: 'left',
              whiteSpace: 'nowrap',
              color: '#000000',
              flex: 'none',
              order: 0,
              alignSelf: 'stretch',
              flexGrow: 0,
              margin: 0
            }}>
              Host Dashboard
            </h2>
            <p style={{
              width: '263px',
              height: '11px',
              fontFamily: 'Outfit',
              fontStyle: 'normal',
              fontWeight: 400,
              fontSize: '16px',
              lineHeight: '150%',
              leadingTrim: 'CAP_HEIGHT',
              letterSpacing: '0%',
              textAlign: 'left',
              whiteSpace: 'nowrap',
              color: '#535862',
              flex: 'none',
              order: 1,
              alignSelf: 'stretch',
              flexGrow: 0,
              margin: 0
            }}>
              Pick a quiz and create your own room
            </p>
          </div>
        </div>

        {/* ── SECTION 1: Custom Quiz (Exact Figma CSS) ── */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          padding: '0px',
          gap: '16px',
          position: 'absolute',
          width: '460px',
          height: '226px',
          left: '36px',
          top: '181px'
        }}>
          {/* Header: Your Quizzes + Plus Icon */}
          <div style={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0px',
            width: '460px',
            height: '36px'
          }}>
            <span style={{
              width: '92px',
              height: '11px',
              fontFamily: 'Outfit',
              fontStyle: 'normal',
              fontWeight: 400,
              fontSize: '16px',
              lineHeight: '150%',
              color: '#000000'
            }}>
              Your Quizzes
            </span>
            <div style={{
              width: '36px',
              height: '36px',
              background: '#FAFAFA',
              borderRadius: '100px',
              position: 'relative',
              cursor: 'pointer'
            }}>
              <img src="/plus-circle.png" alt="Add" style={{
                position: 'absolute',
                width: '20px',
                height: '20px',
                left: 'calc(50% - 10px)',
                top: 'calc(50% - 10px)'
              }} />
            </div>
          </div>

          {/* Quizzes List */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            padding: '0px',
            gap: '12px',
            width: '460px',
            height: '174px',
            overflowY: 'auto'
          }}>
            {isLoadingQuizzes ? (
              <div className="flex items-center justify-center w-full h-full text-slate-400 gap-2">
                <div className="w-5 h-5 border-2 border-slate-200 border-t-[#45c4ff] rounded-full animate-spin" />
                Loading quizzes...
              </div>
            ) : quizzes.length === 0 ? (
              <div className="w-full rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-5 text-center">
                <p className="text-slate-600 font-bold text-sm">No quizzes saved yet</p>
              </div>
            ) : (
              quizzes.map((quiz, i) => {
                const isSelected = selectedQuizId === quiz._id;
                return (
                  <div
                    key={quiz._id}
                    onClick={() => setSelectedQuizId(quiz._id)}
                    style={{
                      boxSizing: 'border-box',
                      width: '460px',
                      height: '50px',
                      border: isSelected ? '1px solid #56C8FF' : '1px solid #E9EAEB',
                      borderRadius: '12px',
                      position: 'relative',
                      cursor: 'pointer',
                      flexShrink: 0
                    }}
                  >
                    <span style={{
                      position: 'absolute',
                      height: '11px',
                      left: '20px',
                      top: '20px',
                      fontFamily: 'Outfit',
                      fontStyle: 'normal',
                      fontWeight: 400,
                      fontSize: '16px',
                      lineHeight: '150%',
                      textAlign: 'center',
                      color: '#535862'
                    }}>
                      {quiz.title}
                    </span>
                    {isSelected && (
                      <div style={{
                        position: 'absolute',
                        width: '20px',
                        height: '20px',
                        left: '410px',
                        top: 'calc(50% - 10px)',
                        background: '#56C8FF',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ── BUTTON: Generate Room Code (Exact Figma CSS) ── */}
        <button
          onClick={handleCreateRoom}
          disabled={isCreating || !selectedQuizId}
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '10px',
            gap: '10px',
            position: 'absolute',
            width: '460px',
            height: '50px',
            left: 'calc(50% - 460px/2)',
            top: '427px',
            background: '#56C8FF',
            borderRadius: '12px',
            border: 'none',
            color: '#FFFFFF',
            fontFamily: 'Outfit',
            fontWeight: 500,
            fontSize: '16px',
            cursor: 'pointer'
          }}
        >
          {isCreating ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '16px', height: '16px', border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
              Creating Room...
            </span>
          ) : (
            'Generate Room Code'
          )}
        </button>

        {/* ── DIVIDER ── */}
        <div style={{ position: 'absolute', width: '460px', left: '36px', top: '492px', textAlign: 'center', color: '#94a3b8', fontSize: '14px', fontFamily: 'Outfit' }}>
          or
        </div>

        {/* ── SECTION 2: API Game (Select Category - Exact Figma CSS) ── */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          padding: '0px',
          gap: '20px',
          position: 'absolute',
          width: '460px',
          height: '81px',
          left: '36px',
          top: '527px'
        }}>
          <h3 style={{
            width: '460px',
            height: '11px',
            fontFamily: 'Outfit',
            fontStyle: 'normal',
            fontWeight: 400,
            fontSize: '16px',
            lineHeight: '150%',
            leadingTrim: 'both',
            textEdge: 'cap',
            color: '#000000',
            flex: 'none',
            order: 0,
            alignSelf: 'stretch',
            flexGrow: 0,
            margin: 0,
            textAlign: 'left'
          }}>
            Select Category
          </h3>
          <div style={{
            boxSizing: 'border-box',
            width: '460px',
            height: '50px',
            border: '1px solid #E9EAEB',
            borderRadius: '12px',
            flex: 'none',
            order: 1,
            alignSelf: 'stretch',
            flexGrow: 0,
            position: 'relative'
          }}>
            <select
              value={apiCategory}
              onChange={e => setApiCategory(e.target.value)}
              style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                left: 0,
                top: 0,
                appearance: 'none',
                WebkitAppearance: 'none',
                MozAppearance: 'none',
                background: 'transparent',
                border: 'none',
                outline: 'none',
                fontFamily: 'Outfit',
                fontStyle: 'normal',
                fontWeight: 400,
                fontSize: '16px',
                color: '#535862',
                paddingLeft: '20px',
                zIndex: 2,
                cursor: 'pointer'
              }}
            >
              {API_CATEGORIES.map(cat => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
            {/* chevron-down icon */}
            <svg
              style={{
                position: 'absolute',
                width: '20px',
                height: '20px',
                left: '420px',
                top: 'calc(50% - 10px)',
                zIndex: 1
              }}
              viewBox="0 0 24 24" fill="none" stroke="#535862" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
            >
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </div>
        </div>

        {/* ── BUTTON: Play Random API Game (Exact Figma CSS) ── */}
        <button
          onClick={handleApiGame}
          disabled={isCreating}
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '10px',
            gap: '10px',
            position: 'absolute',
            width: '460px',
            height: '50px',
            left: 'calc(50% - 460px/2)',
            top: '628px',
            background: '#E97CFF',
            borderRadius: '12px',
            border: 'none',
            cursor: 'pointer'
          }}
        >
          <div style={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '10px',
            gap: '10px',
            width: '440px',
            height: '30px',
            flex: 'none',
            order: 0,
            alignSelf: 'stretch',
            flexGrow: 0
          }}>
            <span style={{
              fontFamily: 'Outfit',
              fontStyle: 'normal',
              fontWeight: 500,
              fontSize: '16px',
              lineHeight: '150%',
              leadingTrim: 'both',
              textEdge: 'cap',
              textAlign: 'center',
              color: '#FFFFFF',
              flex: 'none',
              order: 0,
              flexGrow: 0
            }}>
              Play Random API Game
            </span>
          </div>
        </button>
      </div>
    </div>
  );
}
