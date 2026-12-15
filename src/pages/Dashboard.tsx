import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Zap, Flame, Ticket, Trophy, BookOpen, Target, ChevronRight,
  TrendingUp, Clock, Star, Award, Play, Network
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { tickets } from '../data/tickets';
import { trainingModules } from '../data/training';
import { achievements } from '../data/achievements';
import { getXPProgress, getDailyMission } from '../utils/xp';
import { getCareerPathInfo } from '../data/careerPaths';
import clsx from 'clsx';

function StatCard({ icon: Icon, label, value, color, sub }: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string; value: string | number; color: string; sub?: string;
}) {
  return (
    <div className="card">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-500 text-xs font-medium mb-1">{label}</p>
          <p className={clsx('text-2xl font-bold', color)}>{value}</p>
          {sub && <p className="text-slate-500 text-xs mt-0.5">{sub}</p>}
        </div>
        <div className={clsx('w-9 h-9 rounded-lg flex items-center justify-center bg-navy-500', color)}>
          <Icon size={18} />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { state } = useApp();
  const { user, ticketProgress } = state;
  const navigate = useNavigate();

  if (!user) return null;

  const xp = getXPProgress(user.xp);
  const dailyMission = getDailyMission(user);
  const openTickets = tickets.filter(t => !user.completedTickets.includes(t.id));
  const activePath = getCareerPathInfo(user.activePath);
  const recentAchievements = user.achievements.slice(-3).reverse()
    .map(id => achievements.find(a => a.id === id)).filter(Boolean);

  const recommendedModules = trainingModules
    .filter(m => !user.completedModules.includes(m.id) && m.careerPaths.includes(user.activePath))
    .slice(0, 3);

  const skillData = [
    { label: 'IP Addressing', value: user.completedModules.includes('ip-addressing-basics') ? 85 : 20, color: 'bg-cyber-blue' },
    { label: 'DHCP', value: user.completedModules.includes('dhcp-explained') ? 80 : 15, color: 'bg-cyber-cyan' },
    { label: 'DNS', value: user.completedModules.includes('dns-explained') ? 75 : 10, color: 'bg-purple-500' },
    { label: 'VLANs', value: user.completedModules.includes('vlan-fundamentals') ? 70 : 5, color: 'bg-green-500' },
    { label: 'Switching', value: user.completedTickets.length * 15, color: 'bg-amber-500' },
  ].map(s => ({ ...s, value: Math.min(100, s.value) }));

  const today = new Date().toDateString();
  const dailyDone = user.dailyMissionCompleted && user.dailyMissionDate === today;

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Welcome banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-navy-700 via-navy-600 to-navy-700 border border-navy-400 rounded-2xl p-6">
        <div className="absolute inset-0 bg-grid-pattern opacity-30" style={{ backgroundSize: '30px 30px' }} />
        <div className="absolute top-0 right-0 w-64 h-full bg-glow-blue opacity-50" />
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <p className="text-slate-400 text-sm mb-1">Welcome back,</p>
            <h1 className="text-white text-2xl font-bold mb-1">{user.name}</h1>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={clsx('badge', activePath ? 'badge-blue' : 'badge-blue')}>
                {activePath?.shortTitle || 'Network Admin'}
              </span>
              <span className="badge badge-purple">{user.rank}</span>
              {user.streak > 0 && (
                <span className="badge badge-amber flex items-center gap-1">
                  <Flame size={10} /> {user.streak}-Day Streak
                </span>
              )}
            </div>
          </div>
          <div className="text-right">
            <p className="text-slate-400 text-xs mb-1">Level {user.level}</p>
            <p className="text-white text-3xl font-bold">{user.xp.toLocaleString()}</p>
            <p className="text-amber-400 text-xs">XP Total</p>
          </div>
        </div>
        <div className="relative z-10 mt-4">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-slate-400 text-xs">Level {user.level} → Level {Math.min(user.level + 1, 10)}</span>
            <span className="text-cyber-blue text-xs font-semibold">{xp.current} / {xp.needed} XP</span>
          </div>
          <div className="h-2.5 bg-navy-900 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-cyber-blue to-cyber-cyan rounded-full xp-bar-fill transition-all duration-700"
              style={{ width: `${xp.percent}%` }} />
          </div>
        </div>
        <button onClick={() => navigate('/tickets')}
          className="relative z-10 mt-4 btn-primary flex items-center gap-2">
          <Play size={16} /> Resume Training
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Ticket} label="Tickets Resolved" value={user.completedTickets.length} color="text-blue-400" sub={`${openTickets.length} open`} />
        <StatCard icon={BookOpen} label="Modules Done" value={user.completedModules.length} color="text-green-400" sub={`${trainingModules.length - user.completedModules.length} remaining`} />
        <StatCard icon={Trophy} label="Achievements" value={user.achievements.length} color="text-amber-400" sub="Total earned" />
        <StatCard icon={Flame} label="Day Streak" value={user.streak} color="text-orange-400" sub="Keep it up!" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Daily Mission */}
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <Target size={16} className="text-amber-400" />
              <h3 className="text-white font-semibold">Daily Mission</h3>
              {dailyDone && <span className="badge badge-green ml-auto">Completed ✓</span>}
            </div>
            <div className={clsx('p-4 rounded-xl border transition-all',
              dailyDone ? 'border-green-500/30 bg-green-500/5' : 'border-amber-500/30 bg-amber-500/5')}>
              <div className="flex items-start gap-3">
                <div className="text-2xl">{dailyDone ? '✅' : '🎯'}</div>
                <div className="flex-1">
                  <h4 className="text-white font-semibold">{dailyMission.title}</h4>
                  <p className="text-slate-400 text-sm mt-0.5">{dailyMission.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Zap size={13} className="text-amber-400" />
                    <span className="text-amber-400 text-sm font-semibold">+{dailyMission.xpReward} XP</span>
                  </div>
                </div>
                {!dailyDone && (
                  <button onClick={() => navigate(`/${dailyMission.type === 'ticket' ? 'tickets' : dailyMission.type}`)}
                    className="btn-primary text-sm py-1.5 flex items-center gap-1">
                    Start <ChevronRight size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Open Tickets */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Ticket size={16} className="text-blue-400" />
                <h3 className="text-white font-semibold">Open Tickets</h3>
              </div>
              <button onClick={() => navigate('/tickets')} className="text-cyber-blue text-sm hover:underline flex items-center gap-1">
                View All <ChevronRight size={14} />
              </button>
            </div>
            <div className="space-y-3">
              {openTickets.slice(0, 3).map(ticket => {
                const progress = ticketProgress[ticket.id];
                return (
                  <div key={ticket.id}
                    onClick={() => navigate(`/tickets/${ticket.id}`)}
                    className="flex items-center gap-4 p-3 rounded-xl bg-navy-600 hover:bg-navy-500 border border-navy-400 hover:border-slate-500 cursor-pointer transition-all group">
                    <div className={clsx('w-2 h-2 rounded-full flex-shrink-0',
                      ticket.priority === 'critical' ? 'bg-red-400 status-dot-pulse' :
                      ticket.priority === 'high' ? 'bg-orange-400' :
                      ticket.priority === 'medium' ? 'bg-amber-400' : 'bg-blue-400')} />
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate group-hover:text-cyber-blue transition-colors">{ticket.title}</p>
                      <p className="text-slate-500 text-xs">{ticket.location}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={clsx('badge text-xs capitalize',
                        ticket.priority === 'high' || ticket.priority === 'critical' ? 'badge-red' :
                        ticket.priority === 'medium' ? 'badge-amber' : 'badge-blue')}>
                        {ticket.priority}
                      </span>
                      <span className="text-amber-400 text-xs font-semibold">+{ticket.xpReward} XP</span>
                      {progress && !progress.completed && (
                        <span className="badge badge-purple">In Progress</span>
                      )}
                    </div>
                  </div>
                );
              })}
              {openTickets.length === 0 && (
                <div className="text-center py-6">
                  <p className="text-green-400 text-2xl mb-2">🎉</p>
                  <p className="text-white font-medium">All caught up!</p>
                  <p className="text-slate-500 text-sm">No open tickets right now.</p>
                </div>
              )}
            </div>
          </div>

          {/* Recommended Training */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BookOpen size={16} className="text-green-400" />
                <h3 className="text-white font-semibold">Recommended Training</h3>
              </div>
              <button onClick={() => navigate('/training')} className="text-cyber-blue text-sm hover:underline flex items-center gap-1">
                All Modules <ChevronRight size={14} />
              </button>
            </div>
            <div className="space-y-3">
              {recommendedModules.map((mod, i) => (
                <div key={mod.id} onClick={() => navigate(`/training/${mod.id}`)}
                  className="flex items-center gap-4 p-3 rounded-xl bg-navy-600 hover:bg-navy-500 border border-navy-400 hover:border-slate-500 cursor-pointer transition-all group">
                  <div className="w-9 h-9 rounded-lg bg-navy-700 flex items-center justify-center text-green-400 flex-shrink-0">
                    {i === 0 ? <Star size={18} /> : <BookOpen size={18} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate group-hover:text-cyber-blue transition-colors">{mod.title}</p>
                    <p className="text-slate-500 text-xs">{mod.duration} min · {mod.difficulty}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-amber-400 text-xs font-semibold">+{mod.xpReward} XP</p>
                    <span className={clsx('badge text-xs capitalize mt-1',
                      mod.difficulty === 'beginner' ? 'badge-green' : mod.difficulty === 'intermediate' ? 'badge-amber' : 'badge-red')}>
                      {mod.difficulty}
                    </span>
                  </div>
                </div>
              ))}
              {recommendedModules.length === 0 && (
                <div className="text-center py-4">
                  <p className="text-slate-500 text-sm">Great job! You've completed all recommended modules for this path.</p>
                  <button onClick={() => navigate('/training')} className="btn-primary mt-3 text-sm">
                    Browse All Modules
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Skill Progress */}
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp size={16} className="text-cyan-400" />
              <h3 className="text-white font-semibold">Skill Progress</h3>
            </div>
            <div className="space-y-3">
              {skillData.map(skill => (
                <div key={skill.label}>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-300 text-xs">{skill.label}</span>
                    <span className="text-slate-400 text-xs">{skill.value}%</span>
                  </div>
                  <div className="h-1.5 bg-navy-900 rounded-full overflow-hidden">
                    <div className={clsx('h-full rounded-full transition-all duration-700', skill.color)}
                      style={{ width: `${skill.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Career Readiness */}
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <Award size={16} className="text-amber-400" />
              <h3 className="text-white font-semibold">Career Readiness</h3>
            </div>
            <div className="text-center py-2">
              <div className="relative w-24 h-24 mx-auto mb-3">
                <svg viewBox="0 0 36 36" className="w-24 h-24 -rotate-90">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#1a2235" strokeWidth="3" />
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="url(#grad)" strokeWidth="3"
                    strokeDasharray={`${Math.min(100, (user.completedTickets.length * 15 + user.completedModules.length * 10 + user.achievements.length * 5))} 100`}
                    strokeLinecap="round" />
                  <defs>
                    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#06b6d4" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-white text-xl font-bold">
                    {Math.min(100, user.completedTickets.length * 15 + user.completedModules.length * 10 + user.achievements.length * 5)}%
                  </span>
                </div>
              </div>
              <p className="text-slate-300 text-sm font-medium">Network Admin I</p>
              <p className="text-slate-500 text-xs">University IT Track</p>
            </div>
            <div className="mt-3 space-y-2">
              {[
                { label: 'Tickets Resolved', current: user.completedTickets.length, target: 10 },
                { label: 'Modules Done', current: user.completedModules.length, target: trainingModules.length },
                { label: 'Interview Prep', current: user.interviewSessions.length, target: 5 },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-2">
                  <span className="text-slate-500 text-xs flex-1">{item.label}</span>
                  <span className="text-white text-xs font-medium">{item.current}/{item.target}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Achievements */}
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <Trophy size={16} className="text-amber-400" />
              <h3 className="text-white font-semibold">Recent Achievements</h3>
            </div>
            {recentAchievements.length > 0 ? (
              <div className="space-y-2">
                {recentAchievements.map(achievement => achievement && (
                  <div key={achievement.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-navy-600 border border-navy-400">
                    <span className="text-xl">{achievement.icon}</span>
                    <div>
                      <p className="text-white text-sm font-medium">{achievement.title}</p>
                      <p className="text-slate-500 text-xs line-clamp-1">{achievement.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-slate-500 text-sm">Complete tickets and modules to earn achievements.</p>
              </div>
            )}
            <button onClick={() => navigate('/profile')} className="w-full mt-3 btn-secondary text-sm flex items-center justify-center gap-1">
              View All <ChevronRight size={14} />
            </button>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h3 className="text-white font-semibold mb-3">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Open Terminal', icon: '⌨️', path: '/terminal' },
                { label: 'Network Lab', icon: '🌐', path: '/lab' },
                { label: 'Mock Interview', icon: '🤝', path: '/interview' },
                { label: 'View Profile', icon: '👤', path: '/profile' },
              ].map(item => (
                <button key={item.label} onClick={() => navigate(item.path)}
                  className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-navy-600 hover:bg-navy-500 border border-navy-400 hover:border-slate-500 transition-all">
                  <span className="text-xl">{item.icon}</span>
                  <span className="text-slate-300 text-xs text-center">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
