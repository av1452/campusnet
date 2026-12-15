import type { Achievement } from '../types';

export const achievements: Achievement[] = [
  // Onboarding
  { id: 'first-login', title: 'Welcome to CampusNet', description: 'Completed onboarding and started your IT career journey.', icon: '🚀', xpReward: 50, category: 'milestone' },
  { id: 'path-selected', title: 'Career Focused', description: 'Selected your first career path.', icon: '🎯', xpReward: 25, category: 'milestone' },

  // Tickets
  { id: 'first-ticket', title: 'First Responder', description: 'Resolved your first support ticket.', icon: '🎫', xpReward: 75, category: 'tickets' },
  { id: 'ticket-streak-3', title: 'On A Roll', description: 'Resolved 3 tickets in a row without hints.', icon: '🔥', xpReward: 100, category: 'tickets' },
  { id: 'ticket-master', title: 'Ticket Master', description: 'Resolved 10 support tickets total.', icon: '📋', xpReward: 200, category: 'tickets' },
  { id: 'root-cause', title: 'Root Cause Analyst', description: 'Identified the root cause without using any hints.', icon: '🔍', xpReward: 150, category: 'tickets' },
  { id: 'dhcp-expert', title: 'DHCP Doctor', description: 'Successfully resolved a DHCP-related issue.', icon: '📡', xpReward: 100, category: 'tickets' },
  { id: 'dns-expert', title: 'DNS Detective', description: 'Diagnosed and resolved a DNS failure.', icon: '🌐', xpReward: 100, category: 'tickets' },
  { id: 'vlan-expert', title: 'VLAN Virtuoso', description: 'Correctly identified a VLAN misconfiguration.', icon: '🔀', xpReward: 125, category: 'tickets' },

  // Terminal
  { id: 'first-command', title: 'Command Initiated', description: 'Ran your first terminal command.', icon: '💻', xpReward: 25, category: 'terminal' },
  { id: 'terminal-explorer', title: 'Terminal Explorer', description: 'Used 10 different commands in the terminal.', icon: '⌨️', xpReward: 100, category: 'terminal' },
  { id: 'linux-curious', title: 'Linux Curious', description: 'Ran your first Linux command.', icon: '🐧', xpReward: 50, category: 'terminal' },
  { id: 'ipconfig-master', title: 'IP Investigator', description: 'Used ipconfig /all to diagnose a problem.', icon: '🔎', xpReward: 50, category: 'terminal' },

  // Training
  { id: 'first-module', title: 'Student of the Network', description: 'Completed your first training module.', icon: '📚', xpReward: 75, category: 'training' },
  { id: 'module-streak', title: 'Learning Machine', description: 'Completed 5 training modules.', icon: '🧠', xpReward: 200, category: 'training' },
  { id: 'perfect-quiz', title: 'Perfect Score', description: 'Got 100% on a module quiz.', icon: '⭐', xpReward: 150, category: 'training' },
  { id: 'subnetting-basics', title: 'Subnet Surgeon', description: 'Completed the subnetting training module.', icon: '🔢', xpReward: 100, category: 'training' },

  // Interview
  { id: 'first-interview', title: 'Mock Interview Complete', description: 'Completed your first mock interview session.', icon: '🤝', xpReward: 100, category: 'interview' },
  { id: 'interview-ace', title: 'Interview Ace', description: 'Scored 90% or higher in a mock interview.', icon: '🏆', xpReward: 200, category: 'interview' },

  // Streaks
  { id: 'streak-3', title: '3-Day Streak', description: 'Logged in and trained for 3 consecutive days.', icon: '📅', xpReward: 75, category: 'streak' },
  { id: 'streak-7', title: 'Week Warrior', description: 'Maintained a 7-day learning streak.', icon: '🗓️', xpReward: 200, category: 'streak' },

  // Levels
  { id: 'level-3', title: 'IT Support Technician', description: 'Reached Level 3 and earned the IT Support Technician rank.', icon: '🎖️', xpReward: 0, category: 'rank' },
  { id: 'level-5', title: 'Network Technician', description: 'Reached Level 5 and earned the Network Technician rank.', icon: '🏅', xpReward: 0, category: 'rank' },
  { id: 'level-7', title: 'Junior Network Administrator', description: 'Reached Level 7 — your target rank!', icon: '🌟', xpReward: 500, category: 'rank' },
];

export const getAchievement = (id: string): Achievement | undefined =>
  achievements.find(a => a.id === id);
