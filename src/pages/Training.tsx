import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, ChevronRight, Clock, Check, Zap, Filter } from 'lucide-react';
import { trainingModules } from '../data/training';
import { useApp } from '../context/AppContext';
import type { ExperienceLevel } from '../types';
import clsx from 'clsx';

export default function Training() {
  const { state } = useApp();
  const navigate = useNavigate();
  const { user } = state;
  const [diffFilter, setDiffFilter] = useState<ExperienceLevel | 'all'>('all');

  const filtered = trainingModules.filter(m => {
    if (diffFilter !== 'all' && m.difficulty !== diffFilter) return false;
    return true;
  });

  const completed = user?.completedModules ?? [];

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-white text-xl font-bold">Training Modules</h1>
          <p className="text-slate-400 text-sm mt-0.5">Build your IT knowledge with structured learning</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge badge-green">{completed.length} Completed</span>
          <span className="badge badge-blue">{trainingModules.length - completed.length} Remaining</span>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        <Filter size={15} className="text-slate-500 my-auto" />
        <div className="flex gap-1 bg-navy-700 border border-navy-400 rounded-lg p-1">
          {(['all', 'beginner', 'intermediate', 'advanced'] as const).map(d => (
            <button key={d} onClick={() => setDiffFilter(d)}
              className={clsx('px-3 py-1.5 rounded-md text-sm font-medium transition-all capitalize',
                diffFilter === d ? 'bg-cyber-blue text-white' : 'text-slate-400 hover:text-white')}>
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(mod => {
          const isDone = completed.includes(mod.id);
          const hasPrereqs = mod.prerequisites.every(p => completed.includes(p));
          return (
            <div key={mod.id}
              onClick={() => navigate(`/training/${mod.id}`)}
              className={clsx('card cursor-pointer transition-all hover:-translate-y-0.5 group',
                isDone ? 'opacity-80 hover:opacity-100 border-green-500/30' : !hasPrereqs ? 'opacity-50 cursor-not-allowed' : 'hover:border-slate-500')}>
              <div className="flex items-start gap-4">
                <div className={clsx('w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0',
                  isDone ? 'bg-green-500/20' : 'bg-navy-500')}>
                  {isDone ? <Check size={22} className="text-green-400" /> : <BookOpen size={22} className="text-blue-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className={clsx('text-white font-semibold text-sm group-hover:text-cyber-blue transition-colors', isDone && 'text-green-400 group-hover:text-green-300')}>
                      {mod.title}
                    </h3>
                    {isDone && <span className="badge badge-green text-xs">Completed</span>}
                    {!hasPrereqs && <span className="badge badge-amber text-xs">Locked</span>}
                  </div>
                  <p className="text-slate-400 text-xs line-clamp-2 mb-2">{mod.description}</p>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="flex items-center gap-1 text-slate-500 text-xs">
                      <Clock size={11} /> {mod.duration} min
                    </span>
                    <span className={clsx('badge capitalize text-xs',
                      mod.difficulty === 'beginner' ? 'badge-green' : mod.difficulty === 'intermediate' ? 'badge-amber' : 'badge-red')}>
                      {mod.difficulty}
                    </span>
                    <span className="flex items-center gap-1 text-amber-400 text-xs font-semibold">
                      <Zap size={11} /> +{mod.xpReward} XP
                    </span>
                  </div>
                  {mod.prerequisites.length > 0 && !hasPrereqs && (
                    <p className="text-slate-500 text-xs mt-1.5">
                      Requires: {mod.prerequisites.map(p => trainingModules.find(m => m.id === p)?.title).filter(Boolean).join(', ')}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-1 mt-2">
                    {mod.tags.slice(0, 4).map(tag => (
                      <span key={tag} className="badge badge-blue text-xs">{tag}</span>
                    ))}
                  </div>
                </div>
                <ChevronRight size={16} className="text-slate-500 group-hover:text-cyber-blue transition-colors flex-shrink-0" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
