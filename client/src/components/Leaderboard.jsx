export default function Leaderboard({ leaderboardData, isFinal }) {
  if (!leaderboardData || leaderboardData.length === 0) return null;

  return (
    <div style={{ width: '100%', fontFamily: 'Outfit' }}>
      <h3 style={{
        fontFamily: 'Inter, sans-serif',
        fontSize: '20px',
        fontWeight: 500,
        lineHeight: '100%',
        color: '#000000',
        marginBottom: '16px',
        textAlign: 'left'
      }}>
        Standings
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {leaderboardData.map((player, index) => {
          const isFirst = index === 0;

          // Styles based on rank
          const rowBg = isFirst ? '#E0F2FE' : '#F8F8F8';
          const rowBorder = isFirst ? '1px solid #7DD3FC' : '1px solid transparent';
          
          const rankCircleBg = isFirst ? '#38BDF8' : '#1F2937';
          
          const scorePillBg = isFirst ? 'linear-gradient(90deg, #56C8FF, #ED93FF)' : '#E2E8F0';
          const scorePillColor = isFirst ? '#FFFFFF' : '#000000';

          return (
            <div
              key={index}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                borderRadius: '12px',
                background: rowBg,
                border: rowBorder,
                animation: 'rowReveal 0.3s ease-out both',
                animationDelay: `${index * 70}ms`,
              }}
            >
              {/* Rank and Name */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: rankCircleBg,
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  fontWeight: 700,
                }}>
                  {index + 1}
                </div>
                <span style={{
                  fontSize: '16px',
                  fontWeight: 500,
                  color: '#000000',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  {player.nickname}
                  {player.streak >= 3 && (
                    <span title={`${player.streak} in a row!`} style={{ fontSize: '14px', animation: 'pulseFast 1.5s infinite' }}>🔥</span>
                  )}
                </span>
              </div>

              {/* Score Pill */}
              <div style={{
                background: scorePillBg,
                color: scorePillColor,
                padding: '6px 16px',
                borderRadius: '20px',
                fontSize: '13px',
                fontWeight: 600,
              }}>
                {player.score} pts
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
