import { useState, useEffect, useRef } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { socket } from '../socket';
import QuestionCard from '../components/QuestionCard';
import Timer from '../components/Timer';
import Leaderboard from '../components/Leaderboard';

export default function GameRoom() {
  const { roomCode } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const isHost = location.state?.isHost || false;
  const nickname = location.state?.nickname || 'Host';

  const [players, setPlayers] = useState([]);
  const [gameState, setGameState] = useState('waiting');
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [answerResult, setAnswerResult] = useState(null);
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [disconnectModal, setDisconnectModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [questionEnded, setQuestionEnded] = useState(false);

  useEffect(() => {
    function onPlayerJoined(updatedPlayers) { setPlayers(updatedPlayers); }
    function onGameStarted() { setGameState('question'); }
    function onNewQuestion(questionData) {
      setCurrentQuestion(questionData);
      setHasAnswered(false);
      setAnswerResult(null);
      setQuestionEnded(false);
      setGameState('question');
    }
    function onQuestionEnded() {
      setQuestionEnded(true);
    }
    function onAnswerResult(result) {
      setAnswerResult(result);
      const audio = new Audio(result.isCorrect ? '/sounds/correct.mp3' : '/sounds/incorrect.mp3');
      audio.play().catch(() => { });
    }
    function onLeaderboardUpdate(data) {
      setLeaderboardData(data);
      setGameState('leaderboard');
      const audio = new Audio('/sounds/leaderboard.mp3');
      audio.play().catch(() => { });
    }
    function onGameOver(finalData) {
      setLeaderboardData(finalData);
      setGameState('finished');
    }
    function onHostDisconnected() { setDisconnectModal(true); }

    socket.on('player-joined', onPlayerJoined);
    socket.on('game-started', onGameStarted);
    socket.on('new-question', onNewQuestion);
    socket.on('question-ended', onQuestionEnded);
    socket.on('answer-result', onAnswerResult);
    socket.on('leaderboard-update', onLeaderboardUpdate);
    socket.on('game-over', onGameOver);
    socket.on('host-disconnected', onHostDisconnected);

    return () => {
      socket.off('player-joined', onPlayerJoined);
      socket.off('game-started', onGameStarted);
      socket.off('new-question', onNewQuestion);
      socket.off('question-ended', onQuestionEnded);
      socket.off('answer-result', onAnswerResult);
      socket.off('leaderboard-update', onLeaderboardUpdate);
      socket.off('game-over', onGameOver);
      socket.off('host-disconnected', onHostDisconnected);
    };
  }, []);

  const handleStartGame = () => socket.emit('start-game', roomCode);
  const handleNextQuestion = () => socket.emit('next-question', roomCode);
  const handleAnswerSubmit = (optionIndex) => {
    setHasAnswered(true);
    socket.emit('submit-answer', { roomCode, questionIndex: currentQuestion.questionIndex, selectedOption: optionIndex });
  };
  const handleTimeUp = () => { if (!isHost && !hasAnswered) handleAnswerSubmit(-1); };

  const copyCode = () => {
    navigator.clipboard.writeText(roomCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className={`min-h-screen flex flex-col ${gameState === 'waiting' ? 'bg-[#FFFFFF]' : ''}`}>

      {/* ── DISCONNECT MODAL ── */}
      {disconnectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-fade-in">
          <div className="glass-panel-strong rounded-2xl p-8 max-w-sm w-full text-center animate-scale-in">
            <div className="text-5xl mb-4">🔌</div>
            <h3 className="text-xl font-black text-slate-900 mb-2">Host Disconnected</h3>
            <p className="text-slate-500 text-sm mb-6">The game has ended. Thanks for playing!</p>
            <button onClick={() => navigate('/')} className="button-secondary w-full">Return to Home</button>
          </div>
        </div>
      )}

      {gameState === 'waiting' ? (
        <div style={{
          position: 'relative',
          width: '100%',
          minHeight: '100vh',
          background: '#FFFFFF',
          fontFamily: 'Outfit',
          overflowX: 'auto', // Allow scrolling on small screens to prevent clipping
          overflowY: 'auto'
        }}>
          {/* Background Glow Effects */}
          <div className="hidden absolute inset-0 z-0 items-center justify-center pointer-events-none overflow-hidden">
            {/* Top/Right Pink Glow */}
            <div className="absolute top-[10%] right-[20%] w-[500px] h-[500px] bg-[#ffb3f6] opacity-30 rounded-full blur-[120px]" />
            {/* Bottom Left Cyan Glow */}
            <div className="absolute bottom-[10%] left-[20%] w-[500px] h-[500px] bg-[#9cf1ff] opacity-40 rounded-full blur-[120px]" />
            {/* Top Left Yellow/Orange Glow */}
            <div className="absolute top-[20%] left-[30%] w-[400px] h-[400px] bg-[#ffe4b3] opacity-30 rounded-full blur-[100px]" />
          </div>

          {/* Header / Logo */}
          <div style={{
            position: 'absolute',
            width: 'auto',
            height: '32px',
            left: '50px',
            top: '36px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            zIndex: 10
          }}>
            <img src="/logo.png.png" alt="Logo" style={{ width: '40px', height: '32px', objectFit: 'contain' }} />
            <div style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              padding: '0px',
              gap: '8px',
            }}>
              <img src="/mynaui_controller-solid.png" alt="Controller" style={{ width: '20px', height: '20px' }} />
              <span style={{
                fontFamily: 'Outfit',
                fontWeight: 400,
                fontSize: '16px',
                lineHeight: '150%',
                color: '#56C8FF'
              }}>
                {isHost ? 'Host' : nickname}
              </span>
            </div>
          </div>

          {/* Centered Column Layout to ensure perfectly locked alignment on all screens */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            paddingTop: '109px',
            paddingBottom: '50px',
            position: 'relative',
            zIndex: 1,
            width: '100%',
            minWidth: '1067px' // Prevents layout from crushing below the Figma canvas width
          }}>

            {/* Group 1686562698 (Images) */}
            <div style={{
              position: 'relative',
              width: '350px',
              height: '248.71px',
            }}>
              <img
                src="/hostroom-code-logo.png"
                alt="Puzzle"
                style={{
                  position: 'absolute',
                  width: '230.57px',
                  height: '202.83px',
                  left: '0px',
                  top: '0px',
                  transform: 'rotate(-12.75deg)',
                  objectFit: 'contain'
                }}
              />
              <img
                src="/QuestionMark.png"
                alt="Question Mark"
                style={{
                  position: 'absolute',
                  width: '154.48px',
                  height: '130.74px',
                  left: '167.97px',
                  top: '35.28px',
                  transform: 'rotate(14.33deg)',
                  objectFit: 'contain'
                }}
              />
            </div>

            {/* Gap: 377.71px (Room Code Top) - 357.71px (Images Bottom) = 20px */}
            <div style={{ height: '20px', flexShrink: 0 }} />

            {/* Frame 1686562702 (Room Code) */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '0px',
              gap: '12px',
              width: '178px',
              height: '51px',
            }}>
              {/* Frame 1686562701 */}
              <div style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                padding: '0px',
                gap: '20px',
                width: '178px',
                height: '28px',
                flex: 'none',
                order: 0,
                alignSelf: 'stretch',
                flexGrow: 0,
              }}>
                <span style={{
                  width: '134px',
                  height: '28px',
                  fontFamily: 'Outfit',
                  fontStyle: 'normal',
                  fontWeight: 500,
                  fontSize: '40px',
                  lineHeight: '28px',
                  color: '#000000',
                  flex: 'none',
                  order: 0,
                  flexGrow: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  {roomCode}
                </span>
                <button
                  onClick={copyCode}
                  style={{
                    width: '24px',
                    height: '24px',
                    flex: 'none',
                    order: 1,
                    flexGrow: 0,
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {copied ? (
                    <span style={{ fontSize: '20px', color: '#56C8FF' }}>✓</span>
                  ) : (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="8.33333" y="8.33333" width="13.3333" height="13.3333" rx="2" stroke="#000000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M4 15.6667V4C4 3.55797 4.17559 3.13405 4.48816 2.82149C4.80072 2.50893 5.22464 2.33334 5.66667 2.33334H17.3333" stroke="#000000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
              </div>
              <span style={{
                width: '178px',
                height: '11px',
                fontFamily: 'Outfit',
                fontStyle: 'normal',
                fontWeight: 400,
                fontSize: '16px',
                lineHeight: '11px',
                textAlign: 'center',
                color: '#535862',
                flex: 'none',
                order: 1,
                alignSelf: 'stretch',
                flexGrow: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                Room Code
              </span>
            </div>

            {/* Gap: 580px (Main Card Top) - 428.71px (Room Code Bottom) = 151.29px */}
            <div style={{ height: '151.29px', flexShrink: 0 }} />

            {/* Main Card */}
            <div style={{
              position: 'relative',
              width: '1067px',
              height: '268px',
              background: '#FFFFFF',
              borderRadius: '24px',
              boxShadow: '0px 20px 60px -15px rgba(0, 0, 0, 0.05)'
            }}>
              {/* Background Gradient Shadow (Group 1686562686) */}
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '85%',
                height: '85%',
                filter: 'blur(89.15px)',
                opacity: 0.35,
                display: 'flex',
                zIndex: -1,
                pointerEvents: 'none'
              }}>
                <div style={{ width: '50%', height: '100%', background: '#56C8FF' }} />
                <div style={{ width: '50%', height: '100%', background: '#ED93FF' }} />
              </div>
              {/* Frame 1686562700 */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                padding: '0px',
                gap: '12px',
                position: 'absolute',
                width: '272px',
                height: '40px',
                left: '36px',
                top: '30px',
              }}>
                {/* Waiting Room */}
                <span style={{
                  width: '272px',
                  height: '17px',
                  fontFamily: 'Outfit',
                  fontStyle: 'normal',
                  fontWeight: 500,
                  fontSize: '24px',
                  lineHeight: '17px',
                  color: '#000000',
                  flex: 'none',
                  order: 0,
                  alignSelf: 'stretch',
                  flexGrow: 0,
                  display: 'flex',
                  alignItems: 'center',
                }}>
                  Waiting Room
                </span>
                {/* Share the room code with your players */}
                <span style={{
                  width: '272px',
                  height: '11px',
                  fontFamily: 'Outfit',
                  fontStyle: 'normal',
                  fontWeight: 400,
                  fontSize: '16px',
                  lineHeight: '11px',
                  color: '#535862',
                  flex: 'none',
                  order: 1,
                  alignSelf: 'stretch',
                  flexGrow: 0,
                  display: 'flex',
                  alignItems: 'center',
                }}>
                  Share the room code with your players
                </span>
              </div>

              {/* Rectangle 863 */}
              <div style={{
                position: 'absolute',
                width: '984px',
                height: '136px',
                left: '36px',
                top: '100px',
                background: '#F8F8F8',
                borderRadius: '16px',
              }} />

              {/* Players Joined so far */}
              <span style={{
                position: 'absolute',
                width: '147px',
                height: '11px',
                left: '52px',
                top: '116px',
                fontFamily: 'Outfit',
                fontStyle: 'normal',
                fontWeight: 400,
                fontSize: '16px',
                lineHeight: '11px',
                color: '#000000',
                display: 'flex',
                alignItems: 'center',
              }}>
                Players Joined so far
              </span>

              {/* Players mapping OR Empty State */}
              {players.length === 0 ? (
                <div style={{
                  position: 'absolute',
                  width: '102px',
                  height: '36px',
                  left: '483px',
                  top: '168px',
                }}>
                  {/* Frame 1686562703 */}
                  <div style={{
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    padding: '0px',
                    gap: '10px',
                    position: 'absolute',
                    width: '44px',
                    height: '8px',
                    left: '29px',
                    top: '0px',
                  }}>
                    <div style={{ width: '8px', height: '8px', background: '#D9D9D9', borderRadius: '50%', flex: 'none', order: 0, flexGrow: 0 }} />
                    <div style={{ width: '8px', height: '8px', background: '#D9D9D9', borderRadius: '50%', flex: 'none', order: 1, flexGrow: 0 }} />
                    <div style={{ width: '8px', height: '8px', background: '#D9D9D9', borderRadius: '50%', flex: 'none', order: 2, flexGrow: 0 }} />
                  </div>
                  {/* Waiting for players */}
                  <span style={{
                    position: 'absolute',
                    width: '102px',
                    height: '8px',
                    left: '0.5px',
                    top: '28px',
                    fontFamily: 'Outfit',
                    fontStyle: 'normal',
                    fontWeight: 400,
                    fontSize: '12px',
                    lineHeight: '8px',
                    color: '#535862',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                  }}>
                    Waiting for players
                  </span>
                </div>
              ) : (
                <div style={{
                  position: 'absolute',
                  width: '952px',
                  height: '80px',
                  left: '52px',
                  top: '140px',
                  display: 'flex',
                  flexDirection: 'row',
                  gap: '10px',
                  flexWrap: 'wrap',
                  overflowY: 'auto'
                }}>
                  {players.map((p, idx) => (
                    <div key={idx} style={{
                      padding: '8px 16px',
                      background: '#FFFFFF',
                      borderRadius: '8px',
                      fontFamily: 'Outfit',
                      fontSize: '14px',
                      fontWeight: 500,
                      boxShadow: '0px 2px 4px rgba(0,0,0,0.05)'
                    }}>
                      {p.nickname}
                    </div>
                  ))}
                </div>
              )}

              {/* Frame 1686562705 (Online Indicator) */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                padding: '10px',
                gap: '10px',
                position: 'absolute',
                width: '86px',
                height: '34px',
                left: '934px',
                top: '30px',
                background: 'rgba(86, 200, 255, 0.1)',
                borderRadius: '100px',
              }}>
                {/* Frame 1686562704 */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: '0px',
                  gap: '9px',
                  width: '66px',
                  height: '11px',
                  flex: 'none',
                  order: 0,
                  alignSelf: 'stretch',
                  flexGrow: 0,
                }}>
                  {/* Ellipse 21875 */}
                  <div style={{
                    width: '6px',
                    height: '6px',
                    background: '#56C8FF',
                    borderRadius: '50%',
                    flex: 'none',
                    order: 0,
                    flexGrow: 0,
                  }} />
                  {/* Online text */}
                  <span style={{
                    width: '46px',
                    height: '11px',
                    fontFamily: 'Outfit',
                    fontStyle: 'normal',
                    fontWeight: 400,
                    fontSize: '16px',
                    lineHeight: '11px',
                    color: '#000000',
                    flex: 'none',
                    order: 1,
                    flexGrow: 0,
                    display: 'flex',
                    alignItems: 'center',
                  }}>
                    Online
                  </span>
                </div>
              </div>
            </div>
            {/* Start Game Button / Status */}
            <div style={{ marginTop: '40px', display: 'flex', justifyContent: 'center' }}>
              {isHost ? (
                <button
                  onClick={handleStartGame}
                  disabled={players.length === 0}
                  style={{
                    borderRadius: '12px',
                    background: players.length === 0 ? '#A0E4FF' : '#56C8FF',
                    border: 'none',
                    color: '#fff',
                    cursor: players.length === 0 ? 'not-allowed' : 'pointer',
                    padding: '16px 40px',
                    fontFamily: 'Outfit',
                    fontSize: '18px',
                    fontWeight: 600,
                    boxShadow: '0 4px 12px rgba(86, 200, 255, 0.3)',
                    transition: 'all 0.2s'
                  }}
                >
                  Start Game
                </button>
              ) : (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: '#64748B',
                  fontFamily: 'Outfit',
                  fontSize: '16px'
                }}>
                  <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: '#45c4ff', animation: 'ping 1s cubic-bezier(0, 0, 0.2, 1) infinite' }} />
                  Waiting for the host to start...
                </div>
              )}
            </div>
          </div> {/* End of Flex Column Layout */}
        </div>
      ) : (
        <div style={{
          position: 'relative',
          width: '100%',
          minHeight: '100vh',
          background: '#FFFFFF',
          fontFamily: 'Outfit',
          overflowX: 'auto',
          overflowY: 'auto'
        }}>
          {/* Background Glow Effects */}
          <div className="hidden absolute inset-0 z-0 items-center justify-center pointer-events-none overflow-hidden">
            {/* Top/Right Pink Glow */}
            <div className="absolute top-[10%] right-[20%] w-[500px] h-[500px] bg-[#ffb3f6] opacity-30 rounded-full blur-[120px]" />
            {/* Bottom Left Cyan Glow */}
            <div className="absolute bottom-[10%] left-[20%] w-[500px] h-[500px] bg-[#9cf1ff] opacity-40 rounded-full blur-[120px]" />
            {/* Top Left Yellow/Orange Glow */}
            <div className="absolute top-[20%] left-[30%] w-[400px] h-[400px] bg-[#ffe4b3] opacity-30 rounded-full blur-[100px]" />
          </div>

          {/* Header / Logo — same as waiting room */}
          <div style={{
            position: 'absolute',
            width: 'auto',
            height: '32px',
            left: '50px',
            top: '36px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            zIndex: 10
          }}>
            <img src="/logo.png.png" alt="Logo" style={{ width: '40px', height: '32px', objectFit: 'contain' }} />
            <div style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              padding: '0px',
              gap: '8px',
            }}>
              <img src="/mynaui_controller-solid.png" alt="Controller" style={{ width: '20px', height: '20px' }} />
              <span style={{
                fontFamily: 'Outfit',
                fontWeight: 400,
                fontSize: '16px',
                lineHeight: '150%',
                color: '#56C8FF'
              }}>
                {isHost ? 'Host' : nickname}
              </span>
            </div>
          </div>

          {/* Centered Column Layout */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            paddingTop: '80px',
            paddingBottom: '50px',
            position: 'relative',
            zIndex: 1,
            width: '100%',
            minWidth: '700px'
          }}>

            {/* ── QUESTION VIEW ── */}
            {gameState === 'question' && currentQuestion && (() => {
              const opts = currentQuestion.options || [];
              const getOptText = (o) => typeof o === 'object' ? o.text : o;
              const labels = ['A', 'B', 'C', 'D'];
              const labelColors = ['#56C8FF', '#ED93FF', '#FFBA56', '#56DC96'];

              return (
                <div key={`question-${currentQuestion.questionIndex}`}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>

                  {/* Group 1686562698 - Puzzle + Question Mark Images */}
                  <div style={{
                    position: 'relative',
                    width: '350px',
                    height: '248.71px',
                  }}>
                    {/* ChatGPT Image - Puzzle piece */}
                    <img
                      src="/hostroom-code-logo.png"
                      alt="Puzzle"
                      style={{
                        position: 'absolute',
                        width: '230.57px',
                        height: '202.83px',
                        left: 'calc(50% - 230.57px/2 - 59.71px)',
                        top: '0px',
                        transform: 'rotate(-12.75deg)',
                        objectFit: 'contain'
                      }}
                    />
                    {/* image 1 - Question mark */}
                    <img
                      src="/QuestionMark.png"
                      alt="Question Mark"
                      style={{
                        position: 'absolute',
                        width: '154.48px',
                        height: '130.74px',
                        right: '0px',
                        top: '35.28px',
                        transform: 'rotate(14.33deg)',
                        objectFit: 'contain'
                      }}
                    />
                  </div>

                  {/* Host Question Complete Card */}
                  {isHost && questionEnded ? (
                    <div style={{
                      position: 'relative',
                      width: '588px',
                      background: '#FFFFFF',
                      borderRadius: '24px',
                      boxShadow: '0px 20px 60px -15px rgba(0, 0, 0, 0.08)',
                      padding: '40px 36px',
                      marginTop: '10px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      textAlign: 'center',
                      boxSizing: 'border-box',
                    }}>
                      {/* Background Gradient Shadow */}
                      <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: '85%',
                        height: '85%',
                        filter: 'blur(89.15px)',
                        display: 'flex',
                        zIndex: -1,
                        pointerEvents: 'none'
                      }}>
                        <div style={{ width: '50%', height: '100%', background: '#56C8FF' }} />
                        <div style={{ width: '50%', height: '100%', background: '#ED93FF' }} />
                      </div>

                      {/* Status Badge */}
                      <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '6px 16px',
                        background: 'rgba(86, 200, 255, 0.12)',
                        borderRadius: '100px',
                        marginBottom: '16px'
                      }}>
                        <span style={{ fontSize: '14px' }}>✨</span>
                        <span style={{
                          fontFamily: 'Outfit',
                          fontWeight: 600,
                          fontSize: '14px',
                          color: '#0091FF',
                          letterSpacing: '0.2px'
                        }}>
                          Question {currentQuestion.questionIndex + 1} Complete
                        </span>
                      </div>

                      {/* Title */}
                      <h3 style={{
                        fontFamily: 'Outfit',
                        fontWeight: 700,
                        fontSize: '26px',
                        color: '#000000',
                        margin: '0 0 8px',
                        lineHeight: '1.2'
                      }}>
                        Ready for the Next Challenge?
                      </h3>

                      {/* Subtitle */}
                      <p style={{
                        fontFamily: 'Outfit',
                        fontWeight: 400,
                        fontSize: '15px',
                        color: '#535862',
                        margin: '0 0 28px',
                      }}>
                        All responses are in. You have full control to proceed whenever you're ready.
                      </p>

                      {/* Next Question Button */}
                      <button
                        onClick={handleNextQuestion}
                        style={{
                          width: '100%',
                          maxWidth: '280px',
                          padding: '16px 32px',
                          borderRadius: '16px',
                          background: '#56C8FF',
                          border: 'none',
                          color: '#FFFFFF',
                          fontSize: '17px',
                          fontWeight: 700,
                          fontFamily: 'Outfit',
                          cursor: 'pointer',
                          boxShadow: '0 8px 24px rgba(86, 200, 255, 0.35)',
                          transition: 'all 0.2s ease',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px'
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)';
                          e.currentTarget.style.boxShadow = '0 12px 28px rgba(86, 200, 255, 0.45)';
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.transform = 'translateY(0) scale(1)';
                          e.currentTarget.style.boxShadow = '0 8px 24px rgba(86, 200, 255, 0.35)';
                        }}
                      >
                        <span>Next Question</span>
                        <span style={{ fontSize: '18px' }}>➔</span>
                      </button>
                    </div>
                  ) : (
                    /* Question Card */
                    <div style={{
                      position: 'relative',
                      width: '588px',
                      height: '492px',
                      background: '#FFFFFF',
                      borderRadius: '24px',
                      boxShadow: '0px 20px 60px -15px rgba(0, 0, 0, 0.08)',
                      padding: '32px 36px',
                      marginTop: '10px',
                      opacity: 1,
                      boxSizing: 'border-box',
                    }}>
                      {/* Background Gradient Shadow (Group 1686562686) */}
                      <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: '85%',
                        height: '85%',
                        filter: 'blur(89.15px)',
                        display: 'flex',
                        zIndex: -1,
                        pointerEvents: 'none'
                      }}>
                        <div style={{ width: '50%', height: '100%', background: '#56C8FF' }} />
                        <div style={{ width: '50%', height: '100%', background: '#ED93FF' }} />
                      </div>
                      {/* Question No + subtitle */}
                      <div style={{ marginBottom: '16px' }}>
                        <h2 style={{
                          fontFamily: 'Outfit',
                          fontWeight: 600,
                          fontSize: '24px',
                          lineHeight: '1.3',
                          color: '#000000',
                          margin: '0 0 4px',
                        }}>
                          Question No {currentQuestion.questionIndex + 1}
                        </h2>
                        <span style={{
                          fontFamily: 'Outfit',
                          fontWeight: 400,
                          fontSize: '14px',
                          color: '#535862',
                        }}>
                          Let's see you play
                        </span>
                      </div>

                      {/* Question text */}
                      <p style={{
                        fontFamily: 'Outfit',
                        fontWeight: 400,
                        fontSize: '16px',
                        lineHeight: '1.6',
                        color: '#000000',
                        margin: '0 0 24px',
                      }}>
                        {currentQuestion.questionText}
                      </p>

                      {/* Player Options Grid */}
                      {!isHost ? (
                        <div style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '16px',
                        }}>
                          {opts.map((opt, idx) => {
                            const text = getOptText(opt);
                            const isCorrect = answerResult?.correctIndex === idx;
                            const isWrong = hasAnswered && answerResult?.selectedOption === idx && !isCorrect;

                            let bg = '#F8F8F8';
                            let borderColor = 'transparent';
                            let opacity = 1;
                            let badgeColor = labelColors[idx] || labelColors[0];

                            if (hasAnswered) {
                              if (isCorrect) { bg = 'rgba(86,200,255,0.12)'; borderColor = '#56C8FF'; badgeColor = '#56C8FF'; }
                              else if (isWrong) { bg = 'rgba(239,68,68,0.08)'; borderColor = '#ef4444'; badgeColor = '#ef4444'; opacity = 0.8; }
                              else { opacity = 0.5; }
                            }

                            return (
                              <div
                                key={idx}
                                onClick={() => !hasAnswered && handleAnswerSubmit(idx)}
                                style={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  padding: '20px 16px 16px',
                                  background: bg,
                                  borderRadius: '16px',
                                  border: `2px solid ${borderColor}`,
                                  cursor: hasAnswered ? 'default' : 'pointer',
                                  transition: 'all 0.25s ease',
                                  opacity,
                                  userSelect: 'none',
                                  minHeight: '120px',
                                }}
                                onMouseEnter={e => {
                                  if (!hasAnswered) {
                                    e.currentTarget.style.transform = 'translateY(-3px)';
                                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.08)';
                                  }
                                }}
                                onMouseLeave={e => {
                                  e.currentTarget.style.transform = 'translateY(0)';
                                  e.currentTarget.style.boxShadow = 'none';
                                }}
                              >
                                {/* Letter Badge */}
                                <div style={{
                                  width: '52px',
                                  height: '52px',
                                  borderRadius: '14px',
                                  background: badgeColor,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  marginBottom: '12px',
                                  transition: 'background 0.2s',
                                }}>
                                  <span style={{
                                    color: '#FFFFFF',
                                    fontSize: '22px',
                                    fontWeight: 800,
                                    fontFamily: 'Outfit',
                                    lineHeight: 1,
                                  }}>
                                    {isCorrect ? '✓' : isWrong ? '✗' : labels[idx]}
                                  </span>
                                </div>
                                <span style={{
                                  fontFamily: 'Outfit',
                                  fontWeight: 500,
                                  fontSize: '15px',
                                  lineHeight: '1.3',
                                  color: isCorrect ? '#0369a1' : isWrong ? '#ef4444' : '#000000',
                                  textAlign: 'center',
                                }}>
                                  {text}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          minHeight: '200px',
                          padding: '40px 0',
                        }}>
                          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                            {[0, 1, 2].map(i => (
                              <div key={i} style={{
                                width: '8px',
                                height: '8px',
                                borderRadius: '50%',
                                background: '#CBD5E1', // grey dots like the image
                                animation: `bounce 1.1s ease-in-out ${i * 0.18}s infinite`
                              }} />
                            ))}
                          </div>
                          <span style={{
                            fontSize: '14px',
                            color: '#64748B',
                            fontFamily: 'Outfit',
                            fontWeight: 500
                          }}>
                            Players are answering
                          </span>
                        </div>
                      )}

                      {/* Player answer confirmation */}
                      {!isHost && hasAnswered && (
                        <div style={{
                          marginTop: '24px',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                          padding: '16px 0',
                          borderTop: '1px solid rgba(0,0,0,0.05)',
                          background: answerResult?.isCorrect ? 'rgba(86,200,255,0.04)' : 'rgba(239,68,68,0.04)',
                          borderRadius: '12px',
                        }}>
                          <span style={{ fontSize: '20px' }}>{answerResult?.isCorrect ? '🎉' : '😔'}</span>
                          <span style={{
                            fontSize: '15px', fontWeight: 600, fontFamily: 'Outfit',
                            color: answerResult?.isCorrect ? '#0369a1' : '#dc2626',
                          }}>
                            {answerResult?.isCorrect ? `Correct! +${answerResult.points} pts` : 'Wrong answer'}
                          </span>
                        </div>
                      )}

                      {/* Player waiting for result */}
                      {!isHost && !hasAnswered && (
                        <div style={{
                          marginTop: '20px',
                          textAlign: 'center',
                          padding: '12px 0',
                          borderTop: '1px solid rgba(0,0,0,0.05)',
                        }}>
                          <span style={{ fontSize: '13px', color: '#94a3b8', fontFamily: 'Outfit' }}>
                            Tap an option to lock in your answer
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}


            {/* ── LEADERBOARD VIEW ── */}
            {gameState === 'leaderboard' && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
                {/* Puzzle + Question Mark Images */}
                <div style={{
                  position: 'relative',
                  width: '350px',
                  height: '200px',
                }}>
                  <img
                    src="/hostroom-code-logo.png"
                    alt="Puzzle"
                    style={{
                      position: 'absolute',
                      width: '180px',
                      height: '160px',
                      left: '50%',
                      top: '0px',
                      transform: 'translateX(-70%) rotate(-12.75deg)',
                      objectFit: 'contain'
                    }}
                  />
                  <img
                    src="/QuestionMark.png"
                    alt="Question Mark"
                    style={{
                      position: 'absolute',
                      width: '120px',
                      height: '100px',
                      left: '50%',
                      top: '20px',
                      transform: 'translateX(10%) rotate(14.33deg)',
                      objectFit: 'contain'
                    }}
                  />
                </div>

                <div style={{
                  width: '588px',
                  background: '#FFFFFF',
                  borderRadius: '24px',
                  boxShadow: '0px 20px 60px -15px rgba(0, 0, 0, 0.08)',
                  padding: '32px 36px',
                  marginTop: '10px',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '24px',
                }}>
                  {/* Background Gradient Shadow */}
                  <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '85%',
                    height: '85%',
                    filter: 'blur(89.15px)',
                    opacity: 0.35,
                    display: 'flex',
                    zIndex: -1,
                    pointerEvents: 'none'
                  }}>
                    <div style={{ width: '50%', height: '100%', background: '#56C8FF' }} />
                    <div style={{ width: '50%', height: '100%', background: '#ED93FF' }} />
                  </div>
                  <Leaderboard leaderboardData={leaderboardData} isFinal={false} />
                  {isHost ? (
                    <button
                      onClick={handleNextQuestion}
                      style={{
                        padding: '15px 48px',
                        borderRadius: '14px',
                        background: '#56C8FF',
                        border: 'none', color: '#fff',
                        fontSize: '16px', fontWeight: 700,
                        fontFamily: 'Outfit',
                        cursor: 'pointer',
                        boxShadow: '0 4px 20px rgba(86,200,255,0.35)',
                        transition: 'all 0.2s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.04)'}
                      onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                    >
                      Next Question
                    </button>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#535862', fontFamily: 'Outfit', fontSize: '15px' }}>
                      <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: '2px solid #56C8FF', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
                      Waiting for the host to continue...
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── GAME OVER VIEW ── */}
            {gameState === 'finished' && (
              <>
                {/* Top Right Return Button */}
                <button
                  onClick={() => navigate('/')}
                  style={{
                    position: 'absolute',
                    top: '36px',
                    right: '36px', // Adjusted to match the top spacing
                    width: '140px',
                    height: '36px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#56C8FF',
                    color: '#FFFFFF',
                    borderRadius: '10px',
                    border: 'none',
                    fontFamily: 'Outfit, sans-serif',
                    fontWeight: 500,
                    fontSize: '14px',
                    lineHeight: '150%',
                    cursor: 'pointer',
                    boxShadow: '0 4px 14px rgba(86,200,255,0.4)',
                    transition: 'all 0.2s',
                    zIndex: 20
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  Return to home
                </button>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', paddingTop: '40px' }}>

                  {/* Trophy & Header (Outside Card) */}
                  <div style={{
                    width: '372px',
                    height: '405px',
                    textAlign: 'center',
                    marginBottom: '64px', // Increased gap to match screenshot
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'flex-end'
                  }}>
                    <img
                      src="/image 2.png"
                      alt="Trophy"
                      style={{
                        height: '280px',
                        width: 'auto',
                        objectFit: 'contain',
                        marginBottom: '24px',
                      }}
                    />
                    {/* Text Container from Figma */}
                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      padding: '0px',
                      gap: '16px',
                      width: '194px',
                      height: '54px',
                    }}>
                      <h2 style={{
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 500,
                        fontStyle: 'normal',
                        fontSize: '36px',
                        lineHeight: '100%',
                        letterSpacing: '0%',
                        color: '#000000',
                        margin: 0
                      }}>
                        Game Over
                      </h2>
                      <p style={{
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 500,
                        fontSize: '16px',
                        lineHeight: '100%',
                        color: '#535862',
                        margin: 0,
                        whiteSpace: 'nowrap'
                      }}>
                        Here's your final standing
                      </p>
                    </div>
                  </div>

                  {/* Standings Card */}
                  <div style={{
                    position: 'relative',
                    width: '731px', // Increased card width to match screenshot
                    background: '#FFFFFF',
                    borderRadius: '24px',
                    boxShadow: '0px 20px 60px -15px rgba(0, 0, 0, 0.08)',
                    padding: '40px 48px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '24px',
                  }}>
                    {/* Background Gradient Shadow (Group 1686562686) */}
                    <div style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      width: '85%',
                      height: '85%',
                      filter: 'blur(89.15px)',
                      opacity: 0.35,
                      display: 'flex',
                      zIndex: -1,
                      pointerEvents: 'none'
                    }}>
                      <div style={{ width: '50%', height: '100%', background: '#56C8FF' }} />
                      <div style={{ width: '50%', height: '100%', background: '#ED93FF' }} />
                    </div>
                    <Leaderboard leaderboardData={leaderboardData} isFinal={true} />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
