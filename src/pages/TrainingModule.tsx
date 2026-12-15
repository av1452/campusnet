import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, ChevronRight, BookOpen, Zap, Award, Clock } from 'lucide-react';
import { trainingModules } from '../data/training';
import { useApp } from '../context/AppContext';
import type { QuizQuestion } from '../types';
import clsx from 'clsx';

export default function TrainingModule() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state, completeModule, unlockAchievement } = useApp();
  const { user } = state;

  const mod = trainingModules.find(m => m.id === id);
  if (!mod) return <div className="p-6 text-white">Module not found.</div>;

  const isCompleted = user?.completedModules.includes(mod.id) ?? false;
  const [sectionIdx, setSectionIdx] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const section = mod.sections[sectionIdx];
  const isLast = sectionIdx === mod.sections.length - 1;
  const isQuiz = section.type === 'quiz';

  const handleNext = () => {
    if (isLast) {
      if (!isCompleted) {
        completeModule(mod.id, mod.xpReward);
        if (!user?.achievements.includes('first-module')) {
          unlockAchievement('first-module', 'Student of the Network', '📚', 75);
        }
        const doneCount = (user?.completedModules.length ?? 0) + 1;
        if (doneCount >= 5 && !user?.achievements.includes('module-streak')) {
          unlockAchievement('module-streak', 'Learning Machine', '🧠', 200);
        }
      }
      navigate('/training');
    } else {
      setSectionIdx(i => i + 1);
      setQuizAnswers({});
      setQuizSubmitted(false);
    }
  };

  const handleQuizSubmit = () => {
    setQuizSubmitted(true);
    const qs = section.questions ?? [];
    const correctCount = qs.filter(q => quizAnswers[q.id] === q.correctIndex).length;
    if (correctCount === qs.length && !user?.achievements.includes('perfect-quiz')) {
      unlockAchievement('perfect-quiz', 'Perfect Score', '⭐', 150);
    }
  };

  const quizScore = () => {
    const qs = section.questions ?? [];
    return qs.filter(q => quizAnswers[q.id] === q.correctIndex).length;
  };

  const formatContent = (content: string) => {
    return content.split('\n').map((line, i) => {
      if (line.startsWith('**') && line.endsWith('**')) {
        return <p key={i} className="text-white font-semibold mt-4 mb-1">{line.slice(2, -2)}</p>;
      }
      if (line.startsWith('```')) return null;
      if (line.match(/^\| .+ \|/)) {
        const cells = line.split('|').filter(c => c.trim());
        const isHeader = i > 0 && content.split('\n')[i - 1] === '';
        return (
          <div key={i} className={clsx('grid gap-2 py-1 border-b border-navy-400 text-xs',
            cells.length === 2 ? 'grid-cols-2' : cells.length === 3 ? 'grid-cols-3' : 'grid-cols-4')}>
            {cells.map((c, j) => (
              <span key={j} className={clsx(isHeader ? 'text-slate-400 font-semibold' : 'text-slate-300')}>{c.trim()}</span>
            ))}
          </div>
        );
      }
      if (line.startsWith('- ')) {
        return <li key={i} className="text-slate-300 text-sm ml-4 leading-relaxed list-disc">{line.slice(2)}</li>;
      }
      if (line.startsWith('  - ')) {
        return <li key={i} className="text-slate-400 text-sm ml-8 leading-relaxed list-disc">{line.slice(4)}</li>;
      }
      if (line.match(/^`[^`]+`/) || line.includes('```')) {
        return <code key={i} className="block text-cyan-300 text-xs terminal-font bg-navy-900 px-3 py-1.5 rounded my-1">{line.replace(/`/g, '')}</code>;
      }
      if (line.trim() === '') return <div key={i} className="h-2" />;
      return <p key={i} className="text-slate-300 text-sm leading-relaxed">{line}</p>;
    }).filter(Boolean);
  };

  return (
    <div className="p-6 animate-fade-in max-w-3xl mx-auto">
      <button onClick={() => navigate('/training')} className="btn-ghost flex items-center gap-2 mb-4 text-sm">
        <ArrowLeft size={15} /> Back to Training
      </button>

      {/* Header */}
      <div className="card mb-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center flex-shrink-0">
            <BookOpen size={22} className="text-blue-400" />
          </div>
          <div className="flex-1">
            <h1 className="text-white text-xl font-bold">{mod.title}</h1>
            <p className="text-slate-400 text-sm mt-0.5">{mod.description}</p>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <span className="flex items-center gap-1 text-slate-500 text-xs"><Clock size={11} /> {mod.duration} min</span>
              <span className={clsx('badge capitalize text-xs',
                mod.difficulty === 'beginner' ? 'badge-green' : mod.difficulty === 'intermediate' ? 'badge-amber' : 'badge-red')}>
                {mod.difficulty}
              </span>
              <span className="flex items-center gap-1 text-amber-400 text-xs font-semibold"><Zap size={11} /> +{mod.xpReward} XP</span>
              {isCompleted && <span className="badge badge-green flex items-center gap-1"><CheckCircle size={11} /> Completed</span>}
            </div>
          </div>
        </div>
        {/* Section progress */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-slate-500 text-xs">Section {sectionIdx + 1} of {mod.sections.length}</span>
            <span className="text-slate-500 text-xs">{Math.round(((sectionIdx) / mod.sections.length) * 100)}% complete</span>
          </div>
          <div className="h-1.5 bg-navy-900 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-cyber-blue to-cyber-cyan rounded-full transition-all duration-500"
              style={{ width: `${(sectionIdx / mod.sections.length) * 100}%` }} />
          </div>
        </div>
      </div>

      {/* Section navigation */}
      <div className="flex gap-2 mb-5 overflow-x-auto pb-2">
        {mod.sections.map((s, i) => (
          <button key={s.id} onClick={() => { setSectionIdx(i); setQuizAnswers({}); setQuizSubmitted(false); }}
            className={clsx('flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
              i === sectionIdx ? 'bg-cyber-blue/20 border-cyber-blue text-cyber-blue' :
              i < sectionIdx ? 'bg-green-500/10 border-green-500/30 text-green-400' :
              'border-navy-400 text-slate-400 hover:text-white')}>
            {i < sectionIdx && <span className="mr-1">✓</span>}{s.title}
          </button>
        ))}
      </div>

      {/* Section content */}
      <div className="card mb-6">
        <div className="flex items-center gap-2 mb-4">
          <span className={clsx('badge text-xs capitalize',
            section.type === 'quiz' ? 'badge-amber' : section.type === 'exercise' ? 'badge-purple' : 'badge-blue')}>
            {section.type}
          </span>
          <h2 className="text-white font-bold">{section.title}</h2>
        </div>

        {/* Lesson content */}
        {section.type === 'lesson' && (
          <div className="space-y-1">
            {formatContent(section.content)}
          </div>
        )}

        {/* Quiz content */}
        {section.type === 'quiz' && (
          <div>
            <p className="text-slate-400 text-sm mb-6">{section.content}</p>
            <div className="space-y-6">
              {(section.questions ?? []).map((q: QuizQuestion, qi: number) => {
                const answered = quizAnswers[q.id] !== undefined;
                const isCorrect = quizAnswers[q.id] === q.correctIndex;
                return (
                  <div key={q.id} className={clsx('p-4 rounded-xl border',
                    quizSubmitted ? isCorrect ? 'border-green-500/30 bg-green-500/5' : 'border-red-500/30 bg-red-500/5' : 'border-navy-400')}>
                    <p className="text-white font-medium mb-3">{qi + 1}. {q.question}</p>
                    <div className="space-y-2">
                      {q.options.map((opt, oi) => {
                        const isSelected = quizAnswers[q.id] === oi;
                        const showCorrect = quizSubmitted && oi === q.correctIndex;
                        const showWrong = quizSubmitted && isSelected && !isCorrect;
                        return (
                          <button key={oi}
                            onClick={() => !quizSubmitted && setQuizAnswers(prev => ({ ...prev, [q.id]: oi }))}
                            className={clsx('w-full text-left px-4 py-2.5 rounded-xl border text-sm transition-all',
                              showCorrect ? 'border-green-500/50 bg-green-500/15 text-green-300' :
                              showWrong ? 'border-red-500/50 bg-red-500/15 text-red-300' :
                              isSelected ? 'border-cyber-blue bg-cyber-blue/15 text-white' :
                              'border-navy-400 text-slate-300 hover:border-slate-500 hover:text-white')}>
                            <span className="font-mono text-xs mr-2 opacity-50">{String.fromCharCode(65 + oi)}.</span>{opt}
                          </button>
                        );
                      })}
                    </div>
                    {quizSubmitted && (
                      <div className={clsx('mt-3 p-3 rounded-xl text-xs',
                        isCorrect ? 'bg-green-500/10 text-green-300' : 'bg-amber-500/10 text-amber-300')}>
                        <span className="font-semibold">{isCorrect ? '✓ Correct! ' : '✗ Incorrect. '}</span>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {!quizSubmitted ? (
              <button onClick={handleQuizSubmit}
                disabled={(section.questions ?? []).some(q => quizAnswers[q.id] === undefined)}
                className="mt-6 btn-primary w-full disabled:opacity-40">
                Submit Answers
              </button>
            ) : (
              <div className="mt-6 p-4 rounded-xl bg-navy-600 border border-navy-400 text-center">
                <p className="text-white font-bold text-lg">{quizScore()} / {section.questions?.length ?? 0}</p>
                <p className={clsx('text-sm mt-1', quizScore() === section.questions?.length ? 'text-green-400' : 'text-amber-400')}>
                  {quizScore() === section.questions?.length ? '🎉 Perfect Score!' : 'Review the explanations above and keep practicing.'}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between gap-3">
        <button onClick={() => { setSectionIdx(i => Math.max(0, i - 1)); setQuizAnswers({}); setQuizSubmitted(false); }}
          disabled={sectionIdx === 0} className="btn-secondary disabled:opacity-40 flex items-center gap-2">
          <ArrowLeft size={15} /> Previous
        </button>
        <button onClick={handleNext}
          disabled={isQuiz && !quizSubmitted}
          className="btn-primary flex items-center gap-2 disabled:opacity-40">
          {isLast ? (
            <><Award size={16} /> Complete Module</>
          ) : (
            <>Next Section <ChevronRight size={16} /></>
          )}
        </button>
      </div>
    </div>
  );
}
