import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { socket } from '../socket';

export default function JoinGame() {
  const [roomCode, setRoomCode] = useState('');
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const navigate = useNavigate();

  const handleJoin = (e) => {
    e.preventDefault();
    if (!roomCode || !nickname) { setError('Please enter both room code and nickname.'); return; }
    if (roomCode.length !== 6) { setError('Room code must be exactly 6 characters.'); return; }
    setIsJoining(true);
    setError('');
    socket.emit('join-room', { roomCode: roomCode.toUpperCase(), nickname }, (response) => {
      setIsJoining(false);
      if (response.error) setError(response.error);
      else if (response.success) navigate(`/room/${response.roomCode}`, { state: { isHost: false, nickname } });
    });
  };

  return (
    <div style={{
      width: '100%',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      fontFamily: 'Outfit, sans-serif'
    }}>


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
        <div style={{
          width: '215.68px',
          height: '509px',
          background: '#56C8FF'
        }} />
        {/* Rectangle 862 */}
        <div style={{
          width: '215.68px',
          height: '509px',
          background: '#ED93FF'
        }} />
      </div>

      <div style={{
        position: 'relative',
        zIndex: 10,
        width: '532px',
        minHeight: '585px',
        background: '#FFFFFF',
        borderRadius: '24px',
        boxShadow: '0px 20px 60px -15px rgba(0, 0, 0, 0.08)',
        padding: '48px 36px',
        display: 'flex',
        flexDirection: 'column',
      }}>

        {/* Icon & Headers Frame */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '32px' }}>
          {/* Icon */}
          <div style={{
            width: '44px',
            height: '44px',
            background: '#56C8FF',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <img src="/mynaui_controller-solid.png" style={{ width: '24px', height: '24px', filter: 'brightness(0) invert(1)' }} alt="Controller" />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {/* Header Text */}
            <h2 style={{ fontFamily: 'Outfit', fontWeight: 500, fontSize: '36px', lineHeight: '150%', color: '#000000', margin: 0 }}>
              Join a Game
            </h2>
            <p style={{ fontFamily: 'Outfit', fontWeight: 400, fontSize: '16px', lineHeight: '150%', color: '#535862', margin: 0 }}>
              Enter the room Code From your host
            </p>
          </div>
        </div>

        <form onSubmit={handleJoin} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Room Code Section */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', height: '36px' }}>
              <span style={{ fontFamily: 'Outfit', fontWeight: 400, fontSize: '16px', lineHeight: '150%', color: '#000000' }}>
                Room Code
              </span>
              <div style={{
                width: '36px', height: '36px', background: '#FAFAFA', borderRadius: '100px',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <img src="/plus-circle.png" alt="Plus" style={{ width: '20px', height: '20px' }} onError={(e) => { e.target.style.display = 'none'; e.target.parentElement.innerHTML = '<span style="font-size: 20px; color: #535862">+</span>'; }} />
              </div>
            </div>
            <input
              type="text"
              maxLength={6}
              value={roomCode}
              onChange={e => setRoomCode(e.target.value.toUpperCase())}
              placeholder="e.g. A3F9K1"
              style={{
                width: '100%',
                height: '57px',
                padding: '0 20px',
                borderRadius: '12px',
                border: '1px solid #56C8FF',
                fontFamily: 'Outfit',
                fontSize: '24px',
                fontWeight: 500,
                color: '#000000',
                outline: 'none',
              }}
              required
            />
          </div>

          {/* Nickname Section */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <span style={{ fontFamily: 'Outfit', fontWeight: 400, fontSize: '16px', lineHeight: '150%', color: '#535862' }}>
              Add a Nickname
            </span>
            <input
              type="text"
              value={nickname}
              onChange={e => setNickname(e.target.value)}
              placeholder="Your display name"
              style={{
                width: '100%',
                height: '50px',
                padding: '0 16px',
                borderRadius: '12px',
                border: '1px solid #E9EAEB',
                fontFamily: 'Outfit',
                fontSize: '16px',
                fontWeight: 400,
                color: '#535862',
                outline: 'none',
              }}
              required
              maxLength={15}
            />
          </div>

          {error && (
            <div style={{ color: '#ef4444', fontSize: '14px', fontWeight: 500 }}>
              {error}
            </div>
          )}

          {/* Submit Button */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px', marginTop: '12px' }}>
            <button
              type="submit"
              disabled={isJoining}
              style={{
                width: '100%',
                height: '50px',
                borderRadius: '12px',
                background: '#E97CFF',
                color: '#FFFFFF',
                border: 'none',
                fontFamily: 'Outfit',
                fontSize: '16px',
                fontWeight: 500,
                cursor: isJoining ? 'wait' : 'pointer',
                opacity: isJoining ? 0.7 : 1,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
              }}
            >
              {isJoining ? 'Joining...' : 'Enter Room'}
            </button>

            <Link to="/" style={{ fontFamily: 'Outfit', fontSize: '16px', fontWeight: 400, color: '#535862', textDecoration: 'none' }}>
              Back to Home
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
