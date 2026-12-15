import type { TechnicianRank, UserProfile } from '../types';

export const XP_LEVELS = [0, 100, 300, 600, 1100, 2000, 3500, 5500, 8500, 13000, 20000];

export const RANK_BY_LEVEL: Record<number, TechnicianRank> = {
  1: 'IT Trainee',
  2: 'Help Desk Associate',
  3: 'IT Support Technician',
  4: 'Desktop Support Technician',
  5: 'Network Technician',
  6: 'Junior Systems Administrator',
  7: 'Junior Network Administrator',
  8: 'Systems Administrator',
  9: 'Network Administrator',
  10: 'Infrastructure Specialist',
};

export function getLevelFromXP(xp: number): number {
  let level = 1;
  for (let i = 1; i < XP_LEVELS.length; i++) {
    if (xp >= XP_LEVELS[i]) level = i + 1;
    else break;
  }
  return Math.min(level, 10);
}

export function getXPForLevel(level: number): number {
  return XP_LEVELS[Math.min(level - 1, XP_LEVELS.length - 1)];
}

export function getXPProgress(xp: number): { current: number; needed: number; percent: number } {
  const level = getLevelFromXP(xp);
  const currentLevelXP = getXPForLevel(level);
  const nextLevelXP = level < 10 ? getXPForLevel(level + 1) : getXPForLevel(10);
  const current = xp - currentLevelXP;
  const needed = nextLevelXP - currentLevelXP;
  const percent = level >= 10 ? 100 : Math.min(100, Math.round((current / needed) * 100));
  return { current, needed, percent };
}

export function getRank(level: number): TechnicianRank {
  return RANK_BY_LEVEL[Math.min(level, 10)] || 'IT Trainee';
}

export function getDailyMission(profile: UserProfile) {
  const missions = [
    { id: 'dm-ticket', title: 'Resolve a Support Ticket', description: 'Complete any open support ticket in the simulator.', xpReward: 50, type: 'ticket' as const },
    { id: 'dm-terminal', title: 'Terminal Practice', description: 'Use 5 different commands in the terminal.', xpReward: 30, type: 'terminal' as const },
    { id: 'dm-training', title: 'Training Module', description: 'Complete at least one training module section.', xpReward: 40, type: 'training' as const },
    { id: 'dm-interview', title: 'Mock Interview', description: 'Answer 3 interview questions in the Interview Prep section.', xpReward: 60, type: 'interview' as const },
  ];
  const idx = new Date().getDate() % missions.length;
  void profile;
  return missions[idx];
}
