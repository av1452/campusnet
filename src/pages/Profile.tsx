import React, { useState } from 'react';
import { User, Trophy, BookOpen, Ticket, Zap, Download, Star, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { tickets } from '../data/tickets';
import { trainingModules } from '../data/training';
import { achievements as allAchievements } from '../data/achievements';
import { getXPProgress, RANK_BY_LEVEL } from '../utils/xp';
import { getCareerPathInfo } from '../data/careerPaths';
import clsx from 'clsx';

type Tab = 'overview' | 'achievements' | 'progress';

export default function Profile() {
  const { state } = useApp();
  const { user } = state;
  const [tab, setTab] = useState<Tab>('overview');

  if (!user) return null;

  const xp = getXPProgress(user.xp);
  const activePath = getCareerPathInfo(user.activePath);
  const earnedAchievements = allAchievements.filter(a => user.achievements.includes(a.id));
  const lockedAchievements = allAchievements.filter(a => !user.achievements.includes(a.id));
  const resolvedTickets = tickets.filter(t => user.completedTickets.includes(t.id));
  const doneModules = trainingModules.filter(m => user.completedModules.includes(m.id));

  const handleExport = () => {
    const report = {
      name: user.name,
      rank: user.rank,
      level: user.level,
      xp: user.xp,
      careerPaths: user.selectedPaths,
      completedModules: doneModules.map(m => m.title),
      resolvedTickets: resolvedTickets.map(t => ({ id: t.id, title: t.title })),
      achievements: earnedAchievements.map(a => a.title),
      interviewSessions: user.interviewSessions.length,
      disclaimer: 'This report reflects simulated training exercises in CampusNet. It does not represent professional work experience.',
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campusnet-report-${user.name.replace(/\s/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const rankLevels = Object.entries(RANK_BY_LEVEL).map(([level, rank]) => ({
    level: Number(level),
    rank,
    achieved: user.level >= Number(level),
  }));

  return (
    <div className="p-6 animate-fade-in max-w-4xl mx-auto">
      {/* Profile header */}
      <div className="card mb-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-30" style={{ backgroundSize: '30px 30px' }} />
        <div className="absolute top-0 right-0 w-64 h-full bg-glow-blue opacity-40" />
        <div className="relative z-10 flex items-start gap-5 flex-wrap">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyber-blue to-cyber-purple flex items-center justify-center text-white text-2xl font-bold shadow-lg glow-blue">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <h1 className="text-white text-2xl font-bold">{user.name}</h1>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="badge badge-purple">{user.rank}</span>
              <span className="badge badge-blue">Level {user.level}</span>
              {activePath && <span className="badge badge-cyan">{activePath.shortTitle}</span>}
              {user.streak > 0 && <span className="badge badge-amber">🔥 {user.streak}-Day Streak</span>}
            </div>
            <div className="mt-3">
              <div className="flex justify-between mb-1">
                <span className="text-slate-400 text-xs">Level {user.level} → Level {Math.min(user.level + 1, 10)}</span>
                <span className="text-cyber-blue text-xs font-semibold">{user.xp.toLocaleString()} XP total</span>
              </div>
              <div className="h-2 bg-navy-900 rounded-full overflow-hidden w-full max-w-xs">
                <div className="h-full bg-gradient-to-r from-cyber-blue to-cyber-cyan rounded-full xp-bar-fill"
                  style={{ width: `${xp.percent}%` }} />
              </div>
            </div>
          </div>
          <div className="text-right flex flex-col items-end gap-2">
            <button onClick={handleExport} className="btn-secondary text-sm flex items-center gap-2">
              <Download size={14} /> Export Report
            </button>
            <p className="text-slate-500 text-xs max-w-40 text-right">Training simulation only — not equivalent to professional experience</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { icon: Ticket, label: 'Tickets Resolved', value: user.completedTickets.length, color: 'text-blue-400', sub: `of ${tickets.length}` },
          { icon: BookOpen, label: 'Modules Done', value: user.completedModules.length, color: 'text-green-400', sub: `of ${trainingModules.length}` },
          { icon: Trophy, label: 'Achievements', value: earnedAchievements.length, color: 'text-amber-400', sub: `of ${allAchievements.length}` },
          { icon: Star, label: 'Interview Sessions', value: user.interviewSessions.length, color: 'text-purple-400', sub: 'completed' },
        ].map(({ icon: Icon, label, value, color, sub }) => (
          <div key={label} className="card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-500 text-xs">{label}</p>
                <p className={clsx('text-2xl font-bold mt-0.5', color)}>{value}</p>
                <p className="text-slate-500 text-xs">{sub}</p>
              </div>
              <div className={clsx('w-9 h-9 rounded-lg bg-navy-500 flex items-center justify-center', color)}>
                <Icon size={17} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-navy-700 border border-navy-400 rounded-xl p-1 mb-6">
        {(['overview', 'achievements', 'progress'] as Tab[]).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={clsx('flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all capitalize',
              tab === t ? 'bg-cyber-blue text-white' : 'text-slate-400 hover:text-white hover:bg-navy-500')}>
            {t}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
          <div className="card">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><User size={15} className="text-blue-400" /> Profile Details</h3>
            <div className="space-y-3">
              {[
                ['Background', user.role.replace('-', ' ')],
                ['Experience', user.experienceLevel],
                ['Daily Goal', `${user.dailyMinutes} minutes`],
                ['Member Since', new Date(user.createdAt).toLocaleDateString()],
                ['Active Path', activePath?.title ?? 'Network Admin'],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between items-center py-1.5 border-b border-navy-400 last:border-0">
                  <span className="text-slate-400 text-sm capitalize">{label}</span>
                  <span className="text-white text-sm font-medium capitalize">{value}</span>
                </div>
              ))}
            </div>
            {user.knownTech.length > 0 && (
              <div className="mt-4">
                <p className="text-slate-400 text-xs mb-2 uppercase tracking-wider">Known Technologies</p>
                <div className="flex flex-wrap gap-1.5">
                  {user.knownTech.map(t => (
                    <span key={t} className="badge badge-cyan text-xs">{t}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="card">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><TrendingUp size={15} className="text-green-400" /> Skills</h3>
            {[
              { label: 'IP Addressing', value: user.completedModules.includes('ip-addressing-basics') ? 85 : 20 },
              { label: 'DHCP', value: user.completedModules.includes('dhcp-explained') ? 80 : 15 },
              { label: 'DNS', value: user.completedModules.includes('dns-explained') ? 75 : 10 },
              { label: 'VLANs', value: user.completedModules.includes('vlan-fundamentals') ? 70 : 5 },
              { label: 'Troubleshooting', value: Math.min(100, user.completedTickets.length * 25) },
              { label: 'Interview Prep', value: Math.min(100, user.interviewSessions.length * 20) },
            ].map(skill => (
              <div key={skill.label} className="mb-2.5">
                <div className="flex justify-between mb-1">
                  <span className="text-slate-300 text-xs">{skill.label}</span>
                  <span className="text-slate-400 text-xs">{Math.min(100, skill.value)}%</span>
                </div>
                <div className="h-1.5 bg-navy-900 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-cyber-blue to-cyber-cyan rounded-full"
                    style={{ width: `${Math.min(100, skill.value)}%` }} />
                </div>
              </div>
            ))}
          </div>

          {resolvedTickets.length > 0 && (
            <div className="card md:col-span-2">
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><Ticket size={15} className="text-blue-400" /> Resolved Tickets</h3>
              <div className="space-y-2">
                {resolvedTickets.map(t => (
                  <div key={t.id} className="flex items-center gap-3 p-2.5 bg-navy-600 rounded-xl border border-green-500/20">
                    <span className="text-green-400">✓</span>
                    <span className="text-slate-300 text-sm flex-1">{t.title}</span>
                    <span className="text-amber-400 text-xs font-semibold">+{t.xpReward} XP</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Achievements */}
      {tab === 'achievements' && (
        <div className="animate-fade-in">
          <div className="mb-5">
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2"><Trophy size={15} className="text-amber-400" /> Earned ({earnedAchievements.length})</h3>
            {earnedAchievements.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {earnedAchievements.map(a => (
                  <div key={a.id} className="flex items-center gap-3 p-3 bg-navy-700 border border-amber-500/20 rounded-xl">
                    <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center text-xl">{a.icon}</div>
                    <div>
                      <p className="text-white text-sm font-semibold">{a.title}</p>
                      <p className="text-slate-500 text-xs">{a.description}</p>
                      {a.xpReward > 0 && <p className="text-amber-400 text-xs">+{a.xpReward} XP</p>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-500 text-sm">Complete tickets, modules, and interview sessions to earn achievements.</p>
            )}
          </div>
          <div>
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2 opacity-60">Locked ({lockedAchievements.length})</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {lockedAchievements.slice(0, 8).map(a => (
                <div key={a.id} className="flex items-center gap-3 p-3 bg-navy-700 border border-navy-400 rounded-xl opacity-50">
                  <div className="w-10 h-10 rounded-full bg-navy-600 flex items-center justify-center text-xl grayscale">{a.icon}</div>
                  <div>
                    <p className="text-slate-400 text-sm font-semibold">{a.title}</p>
                    <p className="text-slate-500 text-xs">{a.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Progress / Rank tree */}
      {tab === 'progress' && (
        <div className="animate-fade-in">
          <h3 className="text-white font-semibold mb-5 flex items-center gap-2"><Zap size={15} className="text-amber-400" /> Career Progression</h3>
          <div className="relative">
            <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-navy-400" />
            <div className="space-y-3">
              {rankLevels.map(({ level, rank, achieved }) => (
                <div key={level} className={clsx('flex items-center gap-4 relative', !achieved && 'opacity-50')}>
                  <div className={clsx('w-12 h-12 rounded-full border-2 flex items-center justify-center z-10 text-sm font-bold flex-shrink-0',
                    user.level === level ? 'border-cyber-blue bg-cyber-blue text-white' :
                    achieved ? 'border-green-500 bg-green-500/20 text-green-400' :
                    'border-navy-400 bg-navy-700 text-slate-500')}>
                    {achieved && user.level !== level ? '✓' : level}
                  </div>
                  <div className={clsx('flex-1 p-3 rounded-xl border',
                    user.level === level ? 'border-cyber-blue bg-cyber-blue/10' :
                    achieved ? 'border-green-500/30 bg-green-500/5' : 'border-navy-400 bg-navy-700')}>
                    <p className={clsx('font-semibold text-sm', user.level === level ? 'text-white' : achieved ? 'text-green-300' : 'text-slate-400')}>{rank}</p>
                    <p className="text-slate-500 text-xs">Level {level}</p>
                  </div>
                  {user.level === level && (
                    <span className="badge badge-blue text-xs flex-shrink-0">Current</span>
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
