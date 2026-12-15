export type CareerPath =
  | 'help-desk'
  | 'desktop-support'
  | 'network-admin'
  | 'sys-admin'
  | 'cybersecurity'
  | 'cloud-infra'
  | 'education-it'
  | 'manufacturing-it'
  | 'explorer';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';
export type UserRole = 'student' | 'graduate' | 'career-changer' | 'professional' | 'hobbyist';

export type TechnicianRank =
  | 'IT Trainee'
  | 'Help Desk Associate'
  | 'IT Support Technician'
  | 'Desktop Support Technician'
  | 'Network Technician'
  | 'Junior Systems Administrator'
  | 'Junior Network Administrator'
  | 'Systems Administrator'
  | 'Network Administrator'
  | 'Infrastructure Specialist';

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  experienceLevel: ExperienceLevel;
  selectedPaths: CareerPath[];
  activePath: CareerPath;
  xp: number;
  level: number;
  rank: TechnicianRank;
  streak: number;
  lastActive: string;
  completedTickets: string[];
  completedModules: string[];
  achievements: string[];
  skills: Record<string, number>;
  dailyMissionCompleted: boolean;
  dailyMissionDate: string;
  weeklyMissionProgress: number;
  interviewSessions: InterviewSession[];
  onboardingComplete: boolean;
  createdAt: string;
  knownTech: string[];
  goals: string;
  dailyMinutes: number;
}

export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';
export type TicketStatus = 'open' | 'in-progress' | 'resolved' | 'closed';

export interface Ticket {
  id: string;
  title: string;
  priority: TicketPriority;
  status: TicketStatus;
  category: string;
  location: string;
  reportedBy: string;
  description: string;
  createdAt: string;
  difficulty: ExperienceLevel;
  xpReward: number;
  scenario: TicketScenario;
  tags: string[];
  careerPaths: CareerPath[];
}

export interface TicketScenario {
  devices: DeviceState[];
  interviewQuestions: InterviewQuestion[];
  rootCause: string;
  resolutionSteps: ResolutionOption[];
  hints: string[];
  commandOutputs: Record<string, string>;
  successMessage: string;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  answer: string;
  follow?: string;
}

export interface DeviceState {
  id: string;
  name: string;
  type: 'computer' | 'printer' | 'switch' | 'router' | 'ap' | 'phone' | 'server';
  status: 'online' | 'offline' | 'degraded';
  ip?: string;
  mac?: string;
  details: Record<string, string>;
}

export interface ResolutionOption {
  id: string;
  label: string;
  isCorrect: boolean;
  explanation: string;
  xpModifier: number;
}

export interface TrainingModule {
  id: string;
  title: string;
  description: string;
  careerPaths: CareerPath[];
  difficulty: ExperienceLevel;
  duration: number;
  xpReward: number;
  sections: ModuleSection[];
  prerequisites: string[];
  tags: string[];
  icon: string;
}

export interface ModuleSection {
  id: string;
  title: string;
  type: 'lesson' | 'quiz' | 'exercise';
  content: string;
  questions?: QuizQuestion[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  category: string;
}

export interface InterviewSession {
  id: string;
  role: string;
  date: string;
  score: number;
  totalQuestions: number;
}

export interface InterviewQuestion2 {
  id: string;
  role: string[];
  category: 'technical' | 'behavioral' | 'scenario' | 'troubleshooting';
  question: string;
  keyPoints: string[];
  sampleAnswer: string;
}

export interface TerminalLine {
  id: string;
  type: 'prompt' | 'command' | 'output' | 'error' | 'success' | 'info' | 'warning';
  content: string;
}

export interface Command {
  name: string;
  syntax: string;
  description: string;
  os: 'windows' | 'linux' | 'both';
  examples: string[];
  category: string;
}

export interface NetworkNode {
  id: string;
  label: string;
  type: 'internet' | 'router' | 'firewall' | 'switch' | 'server' | 'ap' | 'computer' | 'printer' | 'phone';
  x: number;
  y: number;
  status: 'online' | 'offline' | 'degraded';
  ip?: string;
  details?: Record<string, string>;
  vlan?: number;
}

export interface NetworkLink {
  id: string;
  source: string;
  target: string;
  status: 'active' | 'down' | 'degraded';
  bandwidth?: string;
}

export interface DailyMission {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  type: 'ticket' | 'training' | 'terminal' | 'interview';
  target?: string;
}
