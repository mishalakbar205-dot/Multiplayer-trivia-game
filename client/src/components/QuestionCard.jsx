const OPTION_CONFIG = [
  { label: 'A', baseClass: 'option-red' },
  { label: 'B', baseClass: 'option-blue' },
  { label: 'C', baseClass: 'option-yellow' },
  { label: 'D', baseClass: 'option-green' },
];

export default function QuestionCard({ question, hasAnswered, onAnswerSubmit, answerResult }) {
  if (!question) return null;

  return (
    <div className="glass-panel w-full rounded-3xl p-6 md:p-10 animate-slide-up">
      {/* Question label */}
      <div className="flex justify-center mb-4">
        <span className="badge bg-blue-100 text-blue-700">
          Question {question.questionIndex + 1}
        </span>
      </div>

      {/* Question text */}
      <h3 className="text-2xl md:text-3xl font-extrabold text-slate-900 text-center mb-8 leading-snug">
        {question.questionText}
      </h3>

      {/* Options grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
        {question.options.map((option, index) => {
          const cfg = OPTION_CONFIG[index];
          return (
            <button
              key={index}
              onClick={() => onAnswerSubmit(index)}
              disabled={hasAnswered}
              className={`option-btn ${cfg.baseClass} ${hasAnswered ? 'opacity-60' : ''}`}
            >
              <span className={`option-label`}>{cfg.label}</span>
              <span className="flex-1 leading-snug">{option}</span>
            </button>
          );
        })}
      </div>

      {/* Waiting state */}
      {hasAnswered && !answerResult && (
        <div className="mt-8 flex items-center justify-center gap-2 text-slate-500 animate-fade-in">
          <div className="w-4 h-4 border-2 border-slate-300 border-t-blue-600 rounded-full animate-spin"></div>
          <p>Waiting for other players...</p>
        </div>
      )}

      {/* Result */}
      {answerResult && (
        <div className={`mt-8 p-6 rounded-2xl text-center animate-scale-in border-2 ${
          answerResult.isCorrect
            ? 'bg-green-50 border-green-200'
            : 'bg-red-50 border-red-200'
        }`}>
          <h4 className={`text-3xl font-black mb-2 ${answerResult.isCorrect ? 'text-green-600' : 'text-red-600'}`}>
            {answerResult.isCorrect ? '🎉 Correct!' : '😢 Incorrect!'}
          </h4>
          <p className="text-xl text-slate-800 mb-3">
            +<span className="font-black">{answerResult.pointsEarned}</span> pts
          </p>

          {answerResult.streakBonusApplied && (
            <div className="inline-flex items-center gap-2 mt-1 px-4 py-2 rounded-full border border-orange-200 bg-orange-50 animate-scale-in">
              <span className="text-orange-600 font-bold">🔥 Hot Streak! 1.5× Multiplier Applied!</span>
            </div>
          )}
          {answerResult.isCorrect && answerResult.currentStreak > 0 && !answerResult.streakBonusApplied && (
            <p className="text-sm text-green-600 font-medium mt-2">
              Streak: {answerResult.currentStreak} 🔥 — Get to 3 for a bonus!
            </p>
          )}
        </div>
      )}
    </div>
  );
}
