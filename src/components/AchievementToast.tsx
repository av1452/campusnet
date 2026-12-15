import React from 'react';
import { Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function AchievementToast() {
  const { state } = useApp();
  const { achievementToast } = state;

  if (!achievementToast) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 achievement-toast">
      <div className="bg-navy-700 border border-amber-500/40 rounded-xl p-4 shadow-2xl glow-cyan flex items-center gap-4 min-w-72">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-2xl shadow-lg">
          {achievementToast.icon}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-0.5">
            <Trophy size={12} className="text-amber-400" />
            <span className="text-amber-400 text-xs font-semibold uppercase tracking-wider">Achievement Unlocked</span>
          </div>
          <p className="text-white font-semibold">{achievementToast.title}</p>
          {achievementToast.xp > 0 && (
            <p className="text-green-400 text-sm font-medium">+{achievementToast.xp} XP</p>
          )}
        </div>
      </div>
    </div>
  );
}
