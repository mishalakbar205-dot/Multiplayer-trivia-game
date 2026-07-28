import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const EMPTY_QUESTION = () => ({
  questionText: '',
  options: ['', '', '', ''],
  correctOptionIndex: 0,
  timeLimit: 20,
});

const OPTION_STYLES = [
  { label: 'A', bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.35)',   ring: 'rgba(239,68,68,0.5)',   labelBg: 'rgba(239,68,68,0.3)'   },
  { label: 'B', bg: 'rgba(59,130,246,0.1)',   border: 'rgba(59,130,246,0.35)',  ring: 'rgba(59,130,246,0.5)',  labelBg: 'rgba(59,130,246,0.3)'  },
  { label: 'C', bg: 'rgba(234,179,8,0.1)',    border: 'rgba(234,179,8,0.35)',   ring: 'rgba(234,179,8,0.5)',   labelBg: 'rgba(234,179,8,0.3)'   },
  { label: 'D', bg: 'rgba(16,185,129,0.1)',   border: 'rgba(16,185,129,0.35)',  ring: 'rgba(16,185,129,0.5)',  labelBg: 'rgba(16,185,129,0.3)'  },
];

export default function CreateQuiz() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState([EMPTY_QUESTION()]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const updateQuestion = (qIdx, field, value) =>
    setQuestions(prev => prev.map((q, i) => i === qIdx ? { ...q, [field]: value } : q));

  const updateOption = (qIdx, oIdx, value) =>
    setQuestions(prev => prev.map((q, i) => {
      if (i !== qIdx) return q;
      const newOptions = [...q.options];
      newOptions[oIdx] = value;
      return { ...q, options: newOptions };
    }));

  const addQuestion = () => setQuestions(prev => [...prev, EMPTY_QUESTION()]);
  const removeQuestion = (qIdx) => {
    if (questions.length === 1) return;
    setQuestions(prev => prev.filter((_, i) => i !== qIdx));
  };

  const handleSave = async () => {
    setError(''); setSuccess('');
    if (!title.trim()) { setError('Please enter a quiz title.'); return; }
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.questionText.trim()) { setError(`Question ${i + 1} is missing its question text.`); return; }
      for (let j = 0; j < 4; j++) {
        if (!q.options[j].trim()) { setError(`Question ${i + 1}, Option ${OPTION_STYLES[j].label} is empty.`); return; }
      }
    }
    setIsSaving(true);
    try {
      const res = await fetch('http://localhost:5000/api/quizzes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, questions }),
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error || 'Failed to save.'); }
      setSuccess('Quiz saved! 🎉 Redirecting...');
      setTimeout(() => navigate('/host'), 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto pb-32 animate-slide-up">

      {/* Page header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-black text-slate-900">
            Quiz Builder
          </h1>
          <p className="text-slate-500 text-sm mt-1">Create your custom quiz — add as many questions as you like</p>
        </div>
        <span className="badge bg-[#f0fbff] text-[#45c4ff]">
          {questions.length} question{questions.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Quiz Title */}
      <div className="glass-panel rounded-2xl p-6 mb-6">
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Quiz Title</label>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="e.g. General Knowledge Showdown"
          className="input-field text-xl font-bold"
        />
      </div>

      {/* Questions */}
      <div className="space-y-5">
        {questions.map((q, qIdx) => (
          <div key={qIdx} className="glass-panel rounded-2xl p-6 animate-slide-up" style={{ animationDelay: '0ms' }}>
            <div className="flex justify-between items-center mb-5">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center text-xs font-black text-blue-700">
                  {qIdx + 1}
                </span>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Question {qIdx + 1}</span>
              </div>
              {questions.length > 1 && (
                <button
                  onClick={() => removeQuestion(qIdx)}
                  className="text-xs text-slate-500 hover:text-red-600 transition-colors font-medium border border-slate-200 hover:border-red-200 hover:bg-red-50 px-3 py-1 rounded-lg"
                >
                  ✕ Remove
                </button>
              )}
            </div>

            <textarea
              value={q.questionText}
              onChange={e => updateQuestion(qIdx, 'questionText', e.target.value)}
              placeholder="Type your question here..."
              rows={2}
              className="input-field text-base mb-5 resize-none"
            />

            <div className="flex items-center gap-3 mb-5">
              <label className="text-xs text-slate-500 flex items-center gap-1.5">⏱ Time Limit</label>
              <select
                value={q.timeLimit}
                onChange={e => updateQuestion(qIdx, 'timeLimit', Number(e.target.value))}
                className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-blue-400"
              >
                {[10, 15, 20, 30, 45, 60].map(t => (
                  <option key={t} value={t}>{t} seconds</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {q.options.map((opt, oIdx) => {
                const s = OPTION_STYLES[oIdx];
                const isCorrect = q.correctOptionIndex === oIdx;
                return (
                  <div
                    key={oIdx}
                    onClick={() => updateQuestion(qIdx, 'correctOptionIndex', oIdx)}
                    className="relative flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all duration-200"
                    style={{
                      background: s.bg,
                      borderColor: isCorrect ? s.ring : s.border,
                      boxShadow: isCorrect ? `0 0 0 2px ${s.ring}` : 'none',
                      transform: isCorrect ? 'scale(1.02)' : 'scale(1)',
                    }}
                  >
                    <span className="w-7 h-7 flex-shrink-0 flex items-center justify-center rounded-lg text-white font-black text-xs"
                          style={{ background: s.labelBg }}>
                      {s.label}
                    </span>
                    <input
                      type="text"
                      value={opt}
                      onClick={e => e.stopPropagation()}
                      onChange={e => updateOption(qIdx, oIdx, e.target.value)}
                      placeholder={`Option ${s.label}`}
                      className="bg-transparent text-white placeholder-white/70 flex-1 focus:outline-none text-sm font-semibold"
                    />
                    {isCorrect && <span className="text-white text-base flex-shrink-0">✓</span>}
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-slate-500 mt-3 text-center">Click a card to mark it as the correct answer</p>
          </div>
        ))}
      </div>

      <button
        onClick={addQuestion}
        className="w-full mt-5 py-4 rounded-2xl border-2 border-dashed text-sm font-bold transition-all duration-200"
        style={{ borderColor: '#b3e8ff', color: '#45c4ff', background: '#f0fbff' }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = '#45c4ff'; e.currentTarget.style.background = '#e0f6ff'; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = '#b3e8ff'; e.currentTarget.style.background = '#f0fbff'; }}
      >
        + Add Question
      </button>

      {/* Feedback */}
      {error   && <div className="mt-5 bg-red-500/15 border border-red-500/40 text-red-300 px-4 py-3 rounded-xl text-sm text-center animate-scale-in">⚠️ {error}</div>}
      {success && <div className="mt-5 bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 px-4 py-3 rounded-xl text-sm text-center animate-scale-in">✅ {success}</div>}

      {/* ── Sticky Save Bar ── */}
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 p-4"
           style={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(16px)' }}>
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
          <span className="text-sm font-medium text-slate-600">{questions.length} question{questions.length !== 1 ? 's' : ''} · {title || 'Untitled Quiz'}</span>
          <div className="flex gap-3">
            <button onClick={() => navigate('/host')} className="button-ghost text-sm py-2.5 px-5">Cancel</button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className={`button-primary text-sm py-2.5 px-8 ${isSaving ? 'opacity-60 cursor-wait' : ''}`}
            >
              {isSaving ? (
                <span className="flex items-center gap-2">
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Saving...
                </span>
              ) : '💾 Save Quiz'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
