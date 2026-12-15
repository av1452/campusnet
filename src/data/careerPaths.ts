import type { CareerPath } from '../types';

export interface CareerPathInfo {
  id: CareerPath;
  title: string;
  shortTitle: string;
  icon: string;
  description: string;
  skills: string[];
  color: string;
  gradient: string;
  borderColor: string;
  featured?: boolean;
}

export const careerPaths: CareerPathInfo[] = [
  {
    id: 'network-admin',
    title: 'Network Administrator',
    shortTitle: 'Network Admin',
    icon: 'Network',
    description: 'Configure and maintain network infrastructure including switches, routers, VLANs, DHCP, DNS, and wireless systems.',
    skills: ['IP Addressing', 'DHCP & DNS', 'VLANs', 'Switches & Routers', 'Firewalls', 'Wireless', 'VoIP', 'Network Monitoring'],
    color: 'text-blue-400',
    gradient: 'from-blue-500/20 to-cyan-500/10',
    borderColor: 'border-blue-500/40',
    featured: true,
  },
  {
    id: 'help-desk',
    title: 'IT Help Desk / Technical Support',
    shortTitle: 'Help Desk',
    icon: 'Headphones',
    description: 'Resolve user issues, manage support tickets, and provide technical assistance for Windows, macOS, printers, and applications.',
    skills: ['Windows Support', 'macOS Support', 'Ticket Management', 'Account Management', 'Printers', 'Customer Service'],
    color: 'text-green-400',
    gradient: 'from-green-500/20 to-emerald-500/10',
    borderColor: 'border-green-500/40',
  },
  {
    id: 'desktop-support',
    title: 'Desktop Support Technician',
    shortTitle: 'Desktop Support',
    icon: 'Monitor',
    description: 'Deploy, configure, and troubleshoot workstations. Work with imaging, Intune, Autopilot, and device management.',
    skills: ['Hardware Troubleshooting', 'OS Deployment', 'Microsoft Intune', 'Windows Autopilot', 'Imaging', 'Device Management'],
    color: 'text-purple-400',
    gradient: 'from-purple-500/20 to-violet-500/10',
    borderColor: 'border-purple-500/40',
  },
  {
    id: 'sys-admin',
    title: 'Systems Administrator',
    shortTitle: 'Sys Admin',
    icon: 'Server',
    description: 'Manage Windows Server, Linux, Active Directory, Group Policy, virtualization, and backup systems.',
    skills: ['Windows Server', 'Linux', 'Active Directory', 'Group Policy', 'Virtualization', 'Backups'],
    color: 'text-orange-400',
    gradient: 'from-orange-500/20 to-amber-500/10',
    borderColor: 'border-orange-500/40',
  },
  {
    id: 'cybersecurity',
    title: 'Cybersecurity Analyst',
    shortTitle: 'Cybersecurity',
    icon: 'Shield',
    description: 'Detect threats, analyze logs, respond to incidents, manage vulnerabilities, and enforce security policies.',
    skills: ['Threat Detection', 'Log Analysis', 'Incident Response', 'Vulnerability Management', 'Network Security', 'Access Control'],
    color: 'text-red-400',
    gradient: 'from-red-500/20 to-rose-500/10',
    borderColor: 'border-red-500/40',
  },
  {
    id: 'cloud-infra',
    title: 'Cloud / Infrastructure Engineer',
    shortTitle: 'Cloud Engineer',
    icon: 'Cloud',
    description: 'Build and manage cloud infrastructure, virtual machines, IAM, networking, and automation.',
    skills: ['Cloud Fundamentals', 'Virtual Machines', 'Cloud Networking', 'IAM', 'Infrastructure Monitoring', 'Automation'],
    color: 'text-cyan-400',
    gradient: 'from-cyan-500/20 to-sky-500/10',
    borderColor: 'border-cyan-500/40',
  },
  {
    id: 'education-it',
    title: 'IT Support in Education',
    shortTitle: 'Education IT',
    icon: 'GraduationCap',
    description: 'Support classroom technology, deploy student devices, manage school networks, and handle educational IT operations.',
    skills: ['Classroom Tech', 'iPad/Device Deployment', 'Educational Networks', 'Interactive Displays', 'School IT Ops'],
    color: 'text-yellow-400',
    gradient: 'from-yellow-500/20 to-amber-500/10',
    borderColor: 'border-yellow-500/40',
  },
  {
    id: 'manufacturing-it',
    title: 'IT Support in Manufacturing',
    shortTitle: 'Manufacturing IT',
    icon: 'Factory',
    description: 'Support industrial computers, MES systems, PLCs, HMIs, SQL-connected applications, and production networks.',
    skills: ['Industrial Computers', 'MES Systems', 'PLC/HMI/SCADA', 'Industrial Networking', 'SQL Applications'],
    color: 'text-slate-400',
    gradient: 'from-slate-500/20 to-gray-500/10',
    borderColor: 'border-slate-500/40',
  },
  {
    id: 'explorer',
    title: 'IT Career Explorer',
    shortTitle: 'Explorer',
    icon: 'Compass',
    description: 'Not sure where to start? Explore different IT roles through short missions and discover what interests you most.',
    skills: ['Self-Discovery', 'Role Sampling', 'IT Overview', 'Career Guidance'],
    color: 'text-pink-400',
    gradient: 'from-pink-500/20 to-rose-500/10',
    borderColor: 'border-pink-500/40',
  },
];

export const getCareerPathInfo = (id: CareerPath): CareerPathInfo | undefined =>
  careerPaths.find(p => p.id === id);
