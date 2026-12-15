import React from 'react';
import { Bell, Settings, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLocation } from 'react-router-dom';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/tickets': 'Support Tickets',
  '/terminal': 'Terminal Simulator',
  '/training': 'Training Modules',
  '/lab': 'Network Lab',
  '/interview': 'Interview Prep',
  '/profile': 'My Profile',
};

export default function Header() {
  const { state } = useApp();
  const { user } = state;
  const location = useLocation();

  const title = PAGE_TITLES[location.pathname] ||
    Object.entries(PAGE_TITLES).find(([k]) => location.pathname.startsWith(k))?.[1] || 'CampusNet';

  return (
    <header className="fixed top-0 left-60 right-0 h-14 bg-navy-800/90 backdrop-blur-sm border-b border-navy-400 flex items-center px-6 z-20">
      <div className="flex-1">
        <h2 className="text-white font-semibold">{title}</h2>
      </div>

      <div className="flex items-center gap-3">
        {user && (
          <div className="flex items-center gap-2 bg-navy-600 border border-navy-400 rounded-lg px-3 py-1.5">
            <Zap size={14} className="text-amber-400" />
            <span className="text-amber-300 text-sm font-semibold">{user.xp.toLocaleString()} XP</span>
          </div>
        )}
        <button className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-navy-500 text-slate-400 hover:text-white transition-colors relative">
          <Bell size={17} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-cyber-blue" />
        </button>
        <button className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-navy-500 text-slate-400 hover:text-white transition-colors">
          <Settings size={17} />
        </button>
        {user && (
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyber-blue to-cyber-purple flex items-center justify-center text-white text-sm font-bold cursor-pointer hover:scale-105 transition-transform">
            {user.name.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
    </header>
  );
}
