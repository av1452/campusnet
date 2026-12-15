import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Ticket, Terminal, BookOpen, Network,
  Briefcase, User, ChevronRight, Wifi, Shield, Zap
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getXPProgress } from '../../utils/xp';
import clsx from 'clsx';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/tickets', icon: Ticket, label: 'Tickets' },
  { to: '/terminal', icon: Terminal, label: 'Terminal' },
  { to: '/training', icon: BookOpen, label: 'Training' },
  { to: '/lab', icon: Network, label: 'Network Lab' },
  { to: '/interview', icon: Briefcase, label: 'Interview Prep' },
  { to: '/profile', icon: User, label: 'Profile' },
];

export default function Sidebar() {
  const { state } = useApp();
  const { user } = state;
  const location = useLocation();

  const xpProgress = user ? getXPProgress(user.xp) : null;

  return (
    <aside className="fixed left-0 top-0 h-screen w-60 bg-navy-800 border-r border-navy-400 flex flex-col z-30">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-navy-400">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyber-blue to-cyber-cyan flex items-center justify-center glow-blue">
            <Wifi size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-lg leading-none">CampusNet</h1>
            <p className="text-slate-500 text-xs">Learn. Troubleshoot. Level Up.</p>
          </div>
        </div>
      </div>

      {/* User mini card */}
      {user && (
        <div className="mx-3 mt-4 p-3 rounded-xl bg-navy-600 border border-navy-400">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyber-blue to-cyber-purple flex items-center justify-center text-white text-sm font-bold">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-semibold truncate">{user.name}</p>
              <p className="text-cyan-400 text-xs truncate">{user.rank}</p>
            </div>
            <div className="text-right">
              <p className="text-white text-xs font-bold">Lv.{user.level}</p>
            </div>
          </div>
          {xpProgress && (
            <div className="mt-2.5">
              <div className="flex justify-between items-center mb-1">
                <span className="text-slate-500 text-xs">{user.xp} XP</span>
                <div className="flex items-center gap-1">
                  <Zap size={10} className="text-amber-400" />
                  <span className="text-amber-400 text-xs">{xpProgress.percent}%</span>
                </div>
              </div>
              <div className="h-1.5 bg-navy-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyber-blue to-cyber-cyan rounded-full xp-bar-fill transition-all duration-700"
                  style={{ width: `${xpProgress.percent}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="section-header px-2 mb-2">Navigation</p>
        {navItems.map(({ to, icon: Icon, label }) => {
          const isActive = location.pathname.startsWith(to);
          return (
            <NavLink
              key={to}
              to={to}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group',
                isActive
                  ? 'bg-cyber-blue/20 text-cyber-blue border border-cyber-blue/30'
                  : 'text-slate-400 hover:bg-navy-500 hover:text-white'
              )}
            >
              <Icon size={17} className={clsx(isActive ? 'text-cyber-blue' : 'text-slate-500 group-hover:text-slate-300')} />
              <span className="flex-1">{label}</span>
              {isActive && <ChevronRight size={14} className="text-cyber-blue/60" />}
            </NavLink>
          );
        })}
      </nav>

      {/* Status bar */}
      <div className="px-3 py-4 border-t border-navy-400">
        {user && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-navy-600">
            <div className="w-2 h-2 rounded-full bg-cyber-green status-dot-pulse" />
            <span className="text-xs text-slate-400">Session Active</span>
            {user.streak > 0 && (
              <span className="ml-auto text-xs text-amber-400 font-semibold">🔥 {user.streak}d</span>
            )}
          </div>
        )}
        <div className="mt-2 flex items-center gap-2 px-3 py-2 rounded-lg bg-navy-600">
          <Shield size={12} className="text-green-400" />
          <span className="text-xs text-slate-500">Sandbox Environment</span>
        </div>
      </div>
    </aside>
  );
}
