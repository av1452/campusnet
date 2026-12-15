import React, { useState } from 'react';
import { Briefcase, ChevronRight, Send, ArrowLeft, Trophy, Star, CheckCircle } from 'lucide-react';
import { interviewQuestions, interviewRoles } from '../data/interview';
import { useApp } from '../context/AppContext';
import type { InterviewSession } from '../types';
import clsx from 'clsx';

type Phase = 'select' | 'interview' | 'review';

function scoreAnswer(answer: string, keyPoints: string[]): number {
  if (!answer.trim()) return 0;
  const lowerAnswer = answer.toLowerCase();
  const matched = keyPoints.filter(kp =>
    kp.toLowerCase().split(' ').some(word => word.length > 3 && lowerAnswer.includes(word))
  ).length;
  const lengthBonus = answer.length > 150 ? 10 : 0;
  return Math.min(100, Math.round((matched / keyPoints.length) * 80 + lengthBonus + (answer.length > 50 ? 10 : 0)));
}

function getFeedback(score: number, keyPoints: string[], answer: string): string {
  const lowerAnswer = answer.toLowerCase();
  const missed = keyPoints.filter(kp =>
    !kp.toLowerCase().split(' ').some(word => word.length > 3 && lowerAnswer.includes(word))
  );
  if (score >= 85) return `Excellent answer! You covered the key concepts well. ${missed.length > 0 ? `Consider also mentioning: ${missed.slice(0, 2).join(', ')}.` : ''}`;
  if (score >= 65) return `Good answer with solid coverage. To strengthen it, include: ${missed.slice(0, 3).join(', ')}.`;
  if (score >= 40) return `Partial answer. You have the right idea but should expand on: ${missed.slice(0, 3).join(', ')}.`;
  return `Needs improvement. Focus on explaining: ${keyPoints.slice(0, 4).join(', ')}. Review the sample answer below.`;
}

export default function InterviewPrep() {
  const { state, addInterviewSession, unlockAchievement } = useApp();
  const { user } = state;
  const [phase, setPhase] = useState<Phase>('select');
  const [selectedRole, setSelectedRole] = useState('');
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showAnswer, setShowAnswer] = useState(false);
  const [showSample, setShowSample] = useState(false);
  const [results, setResults] = useState<{ question: string; answer: string; score: number; feedback: string }[]>([]);

  const roleQuestions = interviewQuestions.filter(q => q.role.includes(selectedRole)).slice(0, 5);
  const currentQuestion = roleQuestions[currentQ];

  const handleStart = () => {
    if (!selectedRole) return;
    setCurrentQ(0);
    setAnswers({});
    setShowAnswer(false);
    setShowSample(false);
    setResults([]);
    setPhase('interview');
  };

  const handleSubmitAnswer = () => {
    setShowAnswer(true);
    setShowSample(false);
  };

  const handleNext = () => {
    const answer = answers[currentQuestion.id] ?? '';
    const score = scoreAnswer(answer, currentQuestion.keyPoints);
    const feedback = getFeedback(score, currentQuestion.keyPoints, answer);
    setResults(prev => [...prev, { question: currentQuestion.question, answer, score, feedback }]);

    if (currentQ + 1 >= roleQuestions.length) {
      // Finish interview
      const finalResults = [...results, { question: currentQuestion.question, answer, score, feedback }];
      const avgScore = Math.round(finalResults.reduce((s, r) => s + r.score, 0) / finalResults.length);
      const session: InterviewSession = {
        id: crypto.randomUUID(),
        role: selectedRole,
        date: new Date().toISOString(),
        score: avgScore,
        totalQuestions: roleQuestions.length,
      };
      addInterviewSession(session);
      if (!user?.achievements.includes('first-interview')) {
        unlockAchievement('first-interview', 'Mock Interview Complete', '🤝', 100);
      }
      if (avgScore >= 90 && !user?.achievements.includes('interview-ace')) {
        unlockAchievement('interview-ace', 'Interview Ace', '🏆', 200);
      }
      setPhase('review');
    } else {
      setCurrentQ(q => q + 1);
      setShowAnswer(false);
      setShowSample(false);
    }
  };

  const avgScore = results.length > 0 ? Math.round(results.reduce((s, r) => s + r.score, 0) / results.length) : 0;

  return (
    <div className="p-6 animate-fade-in max-w-3xl mx-auto">
      {/* Select phase */}
      {phase === 'select' && (
        <>
          <div className="mb-6">
            <h1 className="text-white text-xl font-bold">Interview Preparation</h1>
            <p className="text-slate-400 text-sm mt-0.5">Practice with realistic IT interview questions and get instant feedback.</p>
          </div>

          {user && user.interviewSessions.length > 0 && (
            <div className="card mb-6">
              <h3 className="text-white font-semibold mb-3 flex items-center gap-2"><Trophy size={16} className="text-amber-400" /> Past Sessions</h3>
              <div className="space-y-2">
                {user.interviewSessions.slice(-3).reverse().map((session, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-navy-600 rounded-xl border border-navy-400">
                    <div>
                      <p className="text-white text-sm font-medium capitalize">{session.role.replace('-', ' ')} Interview</p>
                      <p className="text-slate-500 text-xs">{new Date(session.date).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className={clsx('text-lg font-bold', session.score >= 80 ? 'text-green-400' : session.score >= 60 ? 'text-amber-400' : 'text-red-400')}>
                        {session.score}%
                      </p>
                      <p className="text-slate-500 text-xs">{session.totalQuestions} questions</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card">
            <h3 className="text-white font-semibold mb-4">Select Interview Type</h3>
            <div className="grid grid-cols-1 gap-3 mb-6">
              {interviewRoles.map(role => {
                const qCount = interviewQuestions.filter(q => q.role.includes(role.id)).length;
                return (
                  <button key={role.id} onClick={() => setSelectedRole(role.id)}
                    className={clsx('flex items-center gap-4 p-4 rounded-xl border text-left transition-all',
                      selectedRole === role.id ? 'border-cyber-blue bg-cyber-blue/10' : 'border-navy-400 bg-navy-600 hover:border-slate-500')}>
                    <div className="w-10 h-10 rounded-lg bg-navy-700 flex items-center justify-center text-blue-400">
                      <Briefcase size={18} />
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-medium">{role.title}</p>
                      <p className="text-slate-500 text-xs">{qCount} questions available</p>
                    </div>
                    {selectedRole === role.id && <CheckCircle size={18} className="text-cyber-blue flex-shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="bg-navy-700 border border-navy-400 rounded-xl p-4 mb-5">
              <p className="text-slate-300 text-sm font-medium mb-2">What to expect:</p>
              <ul className="space-y-1">
                {['5 questions per session (technical, behavioral, scenarios)', 'Type your answer in your own words', 'Instant feedback with key points you covered', 'Sample answers to learn from', 'Scored on accuracy, detail, and methodology'].map(item => (
                  <li key={item} className="text-slate-500 text-xs flex items-start gap-2">
                    <span className="text-green-400 mt-0.5">✓</span>{item}
                  </li>
                ))}
              </ul>
            </div>

            <button onClick={handleStart} disabled={!selectedRole}
              className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-40">
              Start Interview <ChevronRight size={16} />
            </button>
          </div>
        </>
      )}

      {/* Interview phase */}
      {phase === 'interview' && currentQuestion && (
        <>
          <div className="flex items-center gap-3 mb-6">
            <button onClick={() => setPhase('select')} className="btn-ghost p-2 rounded">
              <ArrowLeft size={16} />
            </button>
            <div className="flex-1">
              <h1 className="text-white font-bold">{interviewRoles.find(r => r.id === selectedRole)?.title} Interview</h1>
              <p className="text-slate-400 text-xs">Question {currentQ + 1} of {roleQuestions.length}</p>
            </div>
          </div>

          {/* Progress */}
          <div className="h-1.5 bg-navy-700 rounded-full overflow-hidden mb-6">
            <div className="h-full bg-gradient-to-r from-cyber-blue to-cyber-cyan rounded-full transition-all duration-500"
              style={{ width: `${((currentQ) / roleQuestions.length) * 100}%` }} />
          </div>

          <div className="space-y-4">
            {/* Category badge */}
            <div className="flex items-center gap-2">
              <span className={clsx('badge capitalize',
                currentQuestion.category === 'technical' ? 'badge-blue' :
                currentQuestion.category === 'behavioral' ? 'badge-green' :
                currentQuestion.category === 'scenario' ? 'badge-purple' : 'badge-amber')}>
                {currentQuestion.category}
              </span>
            </div>

            {/* Question */}
            <div className="card bg-gradient-to-r from-navy-700 to-navy-600">
              <p className="text-white text-lg font-semibold leading-relaxed">{currentQuestion.question}</p>
            </div>

            {/* Answer area */}
            {!showAnswer ? (
              <>
                <textarea
                  className="input-field w-full h-40 resize-none text-sm"
                  placeholder="Type your answer here. Try to be specific and use technical terminology where appropriate..."
                  value={answers[currentQuestion.id] ?? ''}
                  onChange={e => setAnswers(prev => ({ ...prev, [currentQuestion.id]: e.target.value }))}
                />
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 text-xs">{(answers[currentQuestion.id] ?? '').length} chars</span>
                  <button onClick={handleSubmitAnswer}
                    disabled={!(answers[currentQuestion.id] ?? '').trim()}
                    className="btn-primary flex items-center gap-2 disabled:opacity-40">
                    Submit Answer <Send size={15} />
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="card">
                  <p className="text-slate-400 text-xs font-semibold mb-2 uppercase tracking-wider">Your Answer</p>
                  <p className="text-slate-300 text-sm leading-relaxed">{answers[currentQuestion.id] || '(No answer given)'}</p>
                </div>

                {/* Score */}
                {(() => {
                  const answer = answers[currentQuestion.id] ?? '';
                  const score = scoreAnswer(answer, currentQuestion.keyPoints);
                  const feedback = getFeedback(score, currentQuestion.keyPoints, answer);
                  return (
                    <div className={clsx('card border', score >= 75 ? 'border-green-500/30 bg-green-500/5' : score >= 50 ? 'border-amber-500/30 bg-amber-500/5' : 'border-red-500/30 bg-red-500/5')}>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-slate-300 font-semibold">Feedback</span>
                        <div className="flex items-center gap-2">
                          <div className="flex">
                            {[1,2,3,4,5].map(s => (
                              <Star key={s} size={14} className={score >= s * 20 ? 'text-amber-400 fill-amber-400' : 'text-slate-600'} />
                            ))}
                          </div>
                          <span className={clsx('text-lg font-bold', score >= 75 ? 'text-green-400' : score >= 50 ? 'text-amber-400' : 'text-red-400')}>
                            {score}%
                          </span>
                        </div>
                      </div>
                      <p className="text-slate-300 text-sm leading-relaxed mb-3">{feedback}</p>
                      <p className="text-slate-500 text-xs font-semibold mb-2">KEY POINTS TO COVER:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {currentQuestion.keyPoints.map(kp => {
                          const covered = kp.toLowerCase().split(' ').some(w => w.length > 3 && answer.toLowerCase().includes(w));
                          return (
                            <span key={kp} className={clsx('badge text-xs', covered ? 'badge-green' : 'badge-red')}>
                              {covered ? '✓' : '✗'} {kp}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {/* Sample answer toggle */}
                <button onClick={() => setShowSample(!showSample)}
                  className="btn-secondary w-full text-sm flex items-center justify-center gap-2">
                  {showSample ? 'Hide' : 'Show'} Sample Answer
                </button>
                {showSample && (
                  <div className="card border border-blue-500/20 bg-blue-500/5">
                    <p className="text-slate-400 text-xs font-semibold mb-2 uppercase tracking-wider">Sample Answer</p>
                    <p className="text-slate-300 text-sm leading-relaxed">{currentQuestion.sampleAnswer}</p>
                  </div>
                )}

                <button onClick={handleNext} className="btn-primary w-full flex items-center justify-center gap-2">
                  {currentQ + 1 >= roleQuestions.length ? 'Finish Interview' : 'Next Question'}
                  <ChevronRight size={16} />
                </button>
              </>
            )}
          </div>
        </>
      )}

      {/* Review phase */}
      {phase === 'review' && (
        <>
          <div className="flex items-center gap-3 mb-6">
            <button onClick={() => setPhase('select')} className="btn-ghost p-2 rounded">
              <ArrowLeft size={16} />
            </button>
            <h1 className="text-white font-bold">Interview Complete</h1>
          </div>

          <div className="bg-gradient-to-r from-navy-700 to-navy-600 border border-navy-400 rounded-2xl p-6 text-center mb-6">
            <div className={clsx('text-5xl font-bold mb-2', avgScore >= 80 ? 'text-green-400' : avgScore >= 60 ? 'text-amber-400' : 'text-red-400')}>
              {avgScore}%
            </div>
            <p className="text-white font-semibold text-lg mb-1">
              {avgScore >= 80 ? '🎉 Excellent Performance!' : avgScore >= 60 ? '👍 Good Job!' : '📚 Keep Practicing!'}
            </p>
            <p className="text-slate-400 text-sm">
              {avgScore >= 80 ? "You're interview-ready. Consider practicing more advanced scenarios." :
               avgScore >= 60 ? "Solid foundation. Review the missed key points and try again." :
               "Review the sample answers and study the highlighted topics before your next session."}
            </p>
          </div>

          <div className="space-y-4">
            {results.map((r, i) => (
              <div key={i} className="card">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <p className="text-white font-medium text-sm">{i + 1}. {r.question}</p>
                  <span className={clsx('text-sm font-bold flex-shrink-0', r.score >= 75 ? 'text-green-400' : r.score >= 50 ? 'text-amber-400' : 'text-red-400')}>
                    {r.score}%
                  </span>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed">{r.feedback}</p>
              </div>
            ))}
          </div>

          <div className="flex gap-3 mt-6">
            <button onClick={handleStart} className="btn-secondary flex-1 flex items-center justify-center gap-2">
              Retry Same Role
            </button>
            <button onClick={() => setPhase('select')} className="btn-primary flex-1 flex items-center justify-center gap-2">
              New Interview <ChevronRight size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
