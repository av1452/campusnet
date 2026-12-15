import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import type { UserProfile, InterviewSession } from '../types';
import { getLevelFromXP, getRank } from '../utils/xp';

const STORAGE_KEY = 'campusnet_v1';

interface AppState {
  user: UserProfile | null;
  activeTicketId: string | null;
  ticketProgress: Record<string, TicketProgress>;
  terminalCommandsUsed: string[];
  achievementToast: { title: string; icon: string; xp: number } | null;
}

export interface TicketProgress {
  ticketId: string;
  startedAt: string;
  hintsUsed: number;
  commandsRun: string[];
  cluesRevealed: string[];
  selectedResolution: string | null;
  notes: string;
  completed: boolean;
  score: number;
  xpEarned: number;
}

type Action =
  | { type: 'SET_USER'; payload: UserProfile }
  | { type: 'COMPLETE_ONBOARDING'; payload: Partial<UserProfile> }
  | { type: 'ADD_XP'; payload: number }
  | { type: 'COMPLETE_TICKET'; payload: { ticketId: string; xp: number; score: number } }
  | { type: 'COMPLETE_MODULE'; payload: { moduleId: string; xp: number } }
  | { type: 'UNLOCK_ACHIEVEMENT'; payload: string }
  | { type: 'START_TICKET'; payload: string }
  | { type: 'UPDATE_TICKET_PROGRESS'; payload: Partial<TicketProgress> & { ticketId: string } }
  | { type: 'RUN_TERMINAL_COMMAND'; payload: string }
  | { type: 'ADD_INTERVIEW_SESSION'; payload: InterviewSession }
  | { type: 'MARK_DAILY_MISSION' }
  | { type: 'SHOW_ACHIEVEMENT_TOAST'; payload: { title: string; icon: string; xp: number } }
  | { type: 'HIDE_ACHIEVEMENT_TOAST' }
  | { type: 'UPDATE_STREAK' };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload };

    case 'COMPLETE_ONBOARDING': {
      const now = new Date().toISOString();
      const user: UserProfile = {
        id: crypto.randomUUID(),
        name: 'User',
        role: 'graduate',
        experienceLevel: 'beginner',
        selectedPaths: ['network-admin'],
        activePath: 'network-admin',
        xp: 50,
        level: 1,
        rank: 'IT Trainee',
        streak: 1,
        lastActive: now,
        completedTickets: [],
        completedModules: [],
        achievements: ['first-login'],
        skills: {},
        dailyMissionCompleted: false,
        dailyMissionDate: '',
        weeklyMissionProgress: 0,
        interviewSessions: [],
        onboardingComplete: true,
        createdAt: now,
        knownTech: [],
        goals: '',
        dailyMinutes: 30,
        ...action.payload,
      };
      return { ...state, user };
    }

    case 'ADD_XP': {
      if (!state.user) return state;
      const newXP = state.user.xp + action.payload;
      const newLevel = getLevelFromXP(newXP);
      const newRank = getRank(newLevel);
      return {
        ...state,
        user: { ...state.user, xp: newXP, level: newLevel, rank: newRank },
      };
    }

    case 'COMPLETE_TICKET': {
      if (!state.user) return state;
      const { ticketId, xp } = action.payload;
      if (state.user.completedTickets.includes(ticketId)) return state;
      const newXP = state.user.xp + xp;
      const newLevel = getLevelFromXP(newXP);
      return {
        ...state,
        user: {
          ...state.user,
          xp: newXP,
          level: newLevel,
          rank: getRank(newLevel),
          completedTickets: [...state.user.completedTickets, ticketId],
        },
        ticketProgress: {
          ...state.ticketProgress,
          [ticketId]: { ...state.ticketProgress[ticketId], completed: true, xpEarned: xp },
        },
      };
    }

    case 'COMPLETE_MODULE': {
      if (!state.user) return state;
      const { moduleId, xp } = action.payload;
      if (state.user.completedModules.includes(moduleId)) return state;
      const newXP = state.user.xp + xp;
      const newLevel = getLevelFromXP(newXP);
      return {
        ...state,
        user: {
          ...state.user,
          xp: newXP,
          level: newLevel,
          rank: getRank(newLevel),
          completedModules: [...state.user.completedModules, moduleId],
        },
      };
    }

    case 'UNLOCK_ACHIEVEMENT': {
      if (!state.user) return state;
      if (state.user.achievements.includes(action.payload)) return state;
      return {
        ...state,
        user: {
          ...state.user,
          achievements: [...state.user.achievements, action.payload],
        },
      };
    }

    case 'START_TICKET': {
      const ticketId = action.payload;
      return {
        ...state,
        activeTicketId: ticketId,
        ticketProgress: {
          ...state.ticketProgress,
          [ticketId]: state.ticketProgress[ticketId] || {
            ticketId,
            startedAt: new Date().toISOString(),
            hintsUsed: 0,
            commandsRun: [],
            cluesRevealed: [],
            selectedResolution: null,
            notes: '',
            completed: false,
            score: 0,
            xpEarned: 0,
          },
        },
      };
    }

    case 'UPDATE_TICKET_PROGRESS': {
      const { ticketId, ...updates } = action.payload;
      return {
        ...state,
        ticketProgress: {
          ...state.ticketProgress,
          [ticketId]: { ...state.ticketProgress[ticketId], ...updates },
        },
      };
    }

    case 'RUN_TERMINAL_COMMAND': {
      const cmd = action.payload;
      if (state.terminalCommandsUsed.includes(cmd)) return state;
      return { ...state, terminalCommandsUsed: [...state.terminalCommandsUsed, cmd] };
    }

    case 'ADD_INTERVIEW_SESSION': {
      if (!state.user) return state;
      return {
        ...state,
        user: {
          ...state.user,
          interviewSessions: [...state.user.interviewSessions, action.payload],
        },
      };
    }

    case 'MARK_DAILY_MISSION': {
      if (!state.user) return state;
      return {
        ...state,
        user: {
          ...state.user,
          dailyMissionCompleted: true,
          dailyMissionDate: new Date().toDateString(),
        },
      };
    }

    case 'UPDATE_STREAK': {
      if (!state.user) return state;
      const today = new Date().toDateString();
      const lastActive = new Date(state.user.lastActive).toDateString();
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      let newStreak = state.user.streak;
      if (lastActive === today) return state;
      if (lastActive === yesterday) newStreak += 1;
      else if (lastActive !== today) newStreak = 1;
      return {
        ...state,
        user: { ...state.user, streak: newStreak, lastActive: new Date().toISOString() },
      };
    }

    case 'SHOW_ACHIEVEMENT_TOAST':
      return { ...state, achievementToast: action.payload };

    case 'HIDE_ACHIEVEMENT_TOAST':
      return { ...state, achievementToast: null };

    default:
      return state;
  }
}

const defaultState: AppState = {
  user: null,
  activeTicketId: null,
  ticketProgress: {},
  terminalCommandsUsed: [],
  achievementToast: null,
};

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  completeOnboarding: (data: Partial<UserProfile>) => void;
  addXP: (amount: number) => void;
  completeTicket: (ticketId: string, xp: number, score: number) => void;
  completeModule: (moduleId: string, xp: number) => void;
  unlockAchievement: (id: string, title: string, icon: string, xp: number) => void;
  startTicket: (ticketId: string) => void;
  updateTicketProgress: (progress: Partial<TicketProgress> & { ticketId: string }) => void;
  runTerminalCommand: (cmd: string) => void;
  addInterviewSession: (session: InterviewSession) => void;
  markDailyMission: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...defaultState, ...JSON.parse(raw) };
  } catch {}
  return defaultState;
}

function saveState(state: AppState) {
  try {
    const { achievementToast: _, ...toSave } = state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch {}
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    if (state.user) dispatch({ type: 'UPDATE_STREAK' });
  }, []);

  const completeOnboarding = useCallback((data: Partial<UserProfile>) => {
    dispatch({ type: 'COMPLETE_ONBOARDING', payload: data });
  }, []);

  const addXP = useCallback((amount: number) => {
    dispatch({ type: 'ADD_XP', payload: amount });
  }, []);

  const completeTicket = useCallback((ticketId: string, xp: number, score: number) => {
    dispatch({ type: 'COMPLETE_TICKET', payload: { ticketId, xp, score } });
  }, []);

  const completeModule = useCallback((moduleId: string, xp: number) => {
    dispatch({ type: 'COMPLETE_MODULE', payload: { moduleId, xp } });
  }, []);

  const unlockAchievement = useCallback((id: string, title: string, icon: string, xp: number) => {
    dispatch({ type: 'UNLOCK_ACHIEVEMENT', payload: id });
    dispatch({ type: 'SHOW_ACHIEVEMENT_TOAST', payload: { title, icon, xp } });
    if (xp > 0) dispatch({ type: 'ADD_XP', payload: xp });
    setTimeout(() => dispatch({ type: 'HIDE_ACHIEVEMENT_TOAST' }), 3500);
  }, []);

  const startTicket = useCallback((ticketId: string) => {
    dispatch({ type: 'START_TICKET', payload: ticketId });
  }, []);

  const updateTicketProgress = useCallback((progress: Partial<TicketProgress> & { ticketId: string }) => {
    dispatch({ type: 'UPDATE_TICKET_PROGRESS', payload: progress });
  }, []);

  const runTerminalCommand = useCallback((cmd: string) => {
    dispatch({ type: 'RUN_TERMINAL_COMMAND', payload: cmd });
  }, []);

  const addInterviewSession = useCallback((session: InterviewSession) => {
    dispatch({ type: 'ADD_INTERVIEW_SESSION', payload: session });
  }, []);

  const markDailyMission = useCallback(() => {
    dispatch({ type: 'MARK_DAILY_MISSION' });
  }, []);

  return (
    <AppContext.Provider value={{
      state,
      dispatch,
      completeOnboarding,
      addXP,
      completeTicket,
      completeModule,
      unlockAchievement,
      startTicket,
      updateTicketProgress,
      runTerminalCommand,
      addInterviewSession,
      markDailyMission,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export type { AppState, Action };
