import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Network, ChevronRight, ChevronLeft, Check, Wifi, Zap, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { careerPaths } from '../data/careerPaths';
import type { CareerPath, ExperienceLevel, UserRole } from '../types';
import clsx from 'clsx';
import * as LucideIcons from 'lucide-react';

type Step = 'welcome' | 'name' | 'background' | 'paths' | 'experience' | 'goals' | 'complete';

export default function Onboarding() {
  const { completeOnboarding, unlockAchievement } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>('welcome');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('graduate');
  const [experience, setExperience] = useState<ExperienceLevel>('beginner');
  const [selectedPaths, setSelectedPaths] = useState<CareerPath[]>([]);
  const [goals, setGoals] = useState('');
  const [dailyMinutes, setDailyMinutes] = useState(30);
  const [knownTech, setKnownTech] = useState<string[]>([]);

  const techOptions = ['Windows', 'macOS', 'Linux', 'Networking', 'Cisco Meraki', 'Active Directory',
    'Windows Server', 'Azure', 'AWS', 'Python', 'PowerShell', 'Bash', 'VoIP', 'Wireless'];

  const togglePath = (p: CareerPath) =>
    setSelectedPaths(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]);

  const toggleTech = (t: string) =>
    setKnownTech(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]);

  const handleComplete = () => {
    const finalPaths = selectedPaths.length > 0 ? selectedPaths : ['network-admin'] as CareerPath[];
    completeOnboarding({
      name: name || 'IT Trainee',
      role,
      experienceLevel: experience,
      selectedPaths: finalPaths,
      activePath: finalPaths[0],
      goals,
      dailyMinutes,
      knownTech,
    });
    setTimeout(() => unlockAchievement('first-login', 'Welcome to CampusNet', '🚀', 50), 500);
    setTimeout(() => navigate('/dashboard'), 1000);
  };

  const steps: Step[] = ['welcome', 'name', 'background', 'paths', 'experience', 'goals', 'complete'];
  const stepIndex = steps.indexOf(step);
  const progress = ((stepIndex) / (steps.length - 1)) * 100;

  const DynIcon = ({ name: iconName }: { name: string }) => {
    const Icon = (LucideIcons as unknown as Record<string, React.ComponentType<{ size?: number; className?: string }>>)[iconName];
    return Icon ? <Icon size={20} /> : null;
  };

  return (
    <div className="min-h-screen bg-navy-950 flex flex-col items-center justify-center px-4 py-8"
      style={{ backgroundImage: 'radial-gradient(ellipse at 20% 50%, rgba(59,130,246,0.08) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(6,182,212,0.06) 0%, transparent 60%)' }}>

      {/* Logo */}
      <div className="mb-8 flex items-center gap-3 animate-fade-in">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyber-blue to-cyber-cyan flex items-center justify-center glow-blue">
          <Wifi size={22} className="text-white" />
        </div>
        <div>
          <h1 className="text-white font-bold text-2xl">CampusNet</h1>
          <p className="text-slate-400 text-sm">Learn. Troubleshoot. Level Up.</p>
        </div>
      </div>

      {/* Progress bar */}
      {step !== 'welcome' && step !== 'complete' && (
        <div className="w-full max-w-lg mb-6">
          <div className="h-1.5 bg-navy-700 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-cyber-blue to-cyber-cyan rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }} />
          </div>
          <p className="text-slate-500 text-xs mt-2 text-center">Step {stepIndex} of {steps.length - 2}</p>
        </div>
      )}

      {/* Card */}
      <div className="w-full max-w-lg bg-navy-800 border border-navy-400 rounded-2xl p-7 shadow-2xl animate-fade-in">

        {/* Welcome */}
        {step === 'welcome' && (
          <div className="text-center">
            <div className="text-5xl mb-4">🌐</div>
            <h2 className="text-white text-2xl font-bold mb-3">Welcome to CampusNet</h2>
            <p className="text-slate-400 mb-6 leading-relaxed">
              A gamified IT training platform where you resolve real support tickets, build hands-on networking skills, and prepare for your IT career — all in a safe simulation environment.
            </p>
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { icon: '🎫', label: 'Realistic Tickets' },
                { icon: '⚡', label: 'XP & Leveling' },
                { icon: '🧪', label: 'Lab Simulations' },
              ].map(item => (
                <div key={item.label} className="bg-navy-700 rounded-xl p-3 text-center">
                  <div className="text-2xl mb-1">{item.icon}</div>
                  <p className="text-slate-300 text-xs font-medium">{item.label}</p>
                </div>
              ))}
            </div>
            <button onClick={() => setStep('name')} className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-base">
              Get Started <ChevronRight size={18} />
            </button>
          </div>
        )}

        {/* Name */}
        {step === 'name' && (
          <div>
            <h2 className="text-white text-xl font-bold mb-2">What should we call you?</h2>
            <p className="text-slate-400 text-sm mb-6">Your name will appear on your profile and achievements.</p>
            <input
              className="input-field w-full mb-6 py-3 text-lg"
              placeholder="Enter your name"
              value={name}
              onChange={e => setName(e.target.value)}
              autoFocus
              onKeyDown={e => e.key === 'Enter' && name.trim() && setStep('background')}
            />
            <div className="flex gap-3">
              <button onClick={() => setStep('welcome')} className="btn-secondary flex items-center gap-2">
                <ChevronLeft size={16} /> Back
              </button>
              <button onClick={() => setStep('background')} disabled={!name.trim()}
                className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-40">
                Continue <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Background */}
        {step === 'background' && (
          <div>
            <h2 className="text-white text-xl font-bold mb-2">What's your background?</h2>
            <p className="text-slate-400 text-sm mb-5">This helps us tailor your starting experience.</p>
            <div className="grid grid-cols-1 gap-2 mb-6">
              {([
                ['student', '🎓', 'Student', 'Currently studying — IT, CS, or related field'],
                ['graduate', '📄', 'Recent Graduate', 'Graduated within the past 2 years'],
                ['career-changer', '🔄', 'Career Changer', 'Transitioning into IT from another field'],
                ['professional', '💼', 'Working IT Professional', 'Already working in IT'],
                ['hobbyist', '🛠️', 'Hobbyist / Self-Taught', 'Learning IT on my own time'],
              ] as [UserRole, string, string, string][]).map(([val, emoji, label, desc]) => (
                <button key={val} onClick={() => setRole(val)}
                  className={clsx('flex items-center gap-3 p-3 rounded-xl border text-left transition-all',
                    role === val ? 'border-cyber-blue bg-cyber-blue/10 text-white' : 'border-navy-400 hover:border-slate-500 text-slate-300')}>
                  <span className="text-xl">{emoji}</span>
                  <div>
                    <p className="font-medium text-sm">{label}</p>
                    <p className="text-xs text-slate-500">{desc}</p>
                  </div>
                  {role === val && <Check size={16} className="ml-auto text-cyber-blue flex-shrink-0" />}
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep('name')} className="btn-secondary flex items-center gap-2">
                <ChevronLeft size={16} /> Back
              </button>
              <button onClick={() => setStep('paths')} className="btn-primary flex-1 flex items-center justify-center gap-2">
                Continue <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Career Paths */}
        {step === 'paths' && (
          <div>
            <h2 className="text-white text-xl font-bold mb-2">Choose your career path(s)</h2>
            <p className="text-slate-400 text-sm mb-5">Select one or more. You can change these later.</p>
            <div className="grid grid-cols-1 gap-2 max-h-80 overflow-y-auto pr-1 mb-5">
              {careerPaths.map(path => {
                const isSelected = selectedPaths.includes(path.id);
                return (
                  <button key={path.id} onClick={() => togglePath(path.id)}
                    className={clsx('flex items-center gap-3 p-3 rounded-xl border text-left transition-all',
                      isSelected ? `border-blue-500/50 bg-gradient-to-r ${path.gradient}` : 'border-navy-400 hover:border-slate-500',
                      path.featured && !isSelected && 'border-blue-500/30 bg-blue-500/5'
                    )}>
                    <div className={clsx('w-8 h-8 rounded-lg flex items-center justify-center bg-navy-700', path.color)}>
                      <DynIcon name={path.icon} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-white text-sm font-medium">{path.title}</p>
                        {path.featured && <span className="badge badge-blue text-xs">Featured</span>}
                      </div>
                      <p className="text-slate-500 text-xs mt-0.5 line-clamp-1">{path.description}</p>
                    </div>
                    {isSelected && <Check size={16} className="text-cyber-blue flex-shrink-0" />}
                  </button>
                );
              })}
            </div>
            {selectedPaths.length === 0 && (
              <p className="text-slate-500 text-xs mb-4">No path selected — we'll recommend Network Administrator to start.</p>
            )}
            <div className="flex gap-3">
              <button onClick={() => setStep('background')} className="btn-secondary flex items-center gap-2">
                <ChevronLeft size={16} /> Back
              </button>
              <button onClick={() => setStep('experience')} className="btn-primary flex-1 flex items-center justify-center gap-2">
                Continue <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Experience */}
        {step === 'experience' && (
          <div>
            <h2 className="text-white text-xl font-bold mb-2">What's your experience level?</h2>
            <p className="text-slate-400 text-sm mb-5">We'll adjust content difficulty accordingly.</p>
            <div className="grid grid-cols-1 gap-3 mb-5">
              {([
                ['beginner', '🌱', 'Beginner', 'New to IT or just starting out', 'Foundational concepts, guided scenarios'],
                ['intermediate', '⚡', 'Intermediate', 'Some IT experience or coursework', 'Mix of theory and practical challenges'],
                ['advanced', '🔥', 'Advanced', 'Working in IT or significant experience', 'Complex scenarios, less hand-holding'],
              ] as [ExperienceLevel, string, string, string, string][]).map(([val, emoji, label, desc, hint]) => (
                <button key={val} onClick={() => setExperience(val)}
                  className={clsx('p-4 rounded-xl border text-left transition-all',
                    experience === val ? 'border-cyber-blue bg-cyber-blue/10' : 'border-navy-400 hover:border-slate-500')}>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-xl">{emoji}</span>
                    <span className="text-white font-semibold">{label}</span>
                    {experience === val && <Check size={16} className="ml-auto text-cyber-blue" />}
                  </div>
                  <p className="text-slate-400 text-sm">{desc}</p>
                  <p className="text-slate-500 text-xs mt-1">{hint}</p>
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep('paths')} className="btn-secondary flex items-center gap-2">
                <ChevronLeft size={16} /> Back
              </button>
              <button onClick={() => setStep('goals')} className="btn-primary flex-1 flex items-center justify-center gap-2">
                Continue <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Goals */}
        {step === 'goals' && (
          <div>
            <h2 className="text-white text-xl font-bold mb-2">Goals & time commitment</h2>
            <p className="text-slate-400 text-sm mb-5">Help us build your personalized learning plan.</p>
            <div className="mb-5">
              <label className="text-slate-300 text-sm font-medium block mb-2">What do you want to achieve? (optional)</label>
              <textarea className="input-field w-full h-24 resize-none"
                placeholder="e.g. Preparing for a Network Admin I interview at a university..."
                value={goals} onChange={e => setGoals(e.target.value)} />
            </div>
            <div className="mb-5">
              <label className="text-slate-300 text-sm font-medium block mb-3">Daily study time goal</label>
              <div className="grid grid-cols-4 gap-2">
                {[15, 30, 60, 120].map(min => (
                  <button key={min} onClick={() => setDailyMinutes(min)}
                    className={clsx('py-2 rounded-lg text-sm font-medium border transition-all',
                      dailyMinutes === min ? 'bg-cyber-blue/20 border-cyber-blue text-cyber-blue' : 'border-navy-400 text-slate-400 hover:border-slate-500 hover:text-white')}>
                    {min < 60 ? `${min}m` : `${min / 60}h`}
                  </button>
                ))}
              </div>
            </div>
            <div className="mb-6">
              <label className="text-slate-300 text-sm font-medium block mb-3">Technologies you already know (optional)</label>
              <div className="flex flex-wrap gap-2">
                {techOptions.map(tech => (
                  <button key={tech} onClick={() => toggleTech(tech)}
                    className={clsx('px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
                      knownTech.includes(tech) ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-400' : 'border-navy-400 text-slate-400 hover:border-slate-500 hover:text-white')}>
                    {tech}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep('experience')} className="btn-secondary flex items-center gap-2">
                <ChevronLeft size={16} /> Back
              </button>
              <button onClick={() => setStep('complete')} className="btn-primary flex-1 flex items-center justify-center gap-2">
                Build My Plan <Zap size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Complete */}
        {step === 'complete' && (
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-cyber-blue to-cyber-cyan mx-auto mb-4 flex items-center justify-center glow-blue">
              <Trophy size={28} className="text-white" />
            </div>
            <h2 className="text-white text-2xl font-bold mb-3">You're all set, {name || 'Technician'}!</h2>
            <div className="bg-navy-700 border border-navy-400 rounded-xl p-4 mb-6 text-left">
              <p className="text-slate-400 text-sm mb-3 font-medium">Your personalized profile:</p>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500 text-sm">Career Path</span>
                  <span className="text-white text-sm font-medium">
                    {selectedPaths.length > 0 ? careerPaths.find(p => p.id === selectedPaths[0])?.shortTitle : 'Network Admin'}
                    {selectedPaths.length > 1 && ` +${selectedPaths.length - 1} more`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 text-sm">Experience</span>
                  <span className="text-white text-sm font-medium capitalize">{experience}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 text-sm">Starting Rank</span>
                  <span className="text-cyan-400 text-sm font-medium">IT Trainee</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 text-sm">Starting XP</span>
                  <span className="text-amber-400 text-sm font-medium">50 XP</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 mb-6">
              {[['4', 'Open Tickets'], ['8', 'Modules'], ['150+', 'Interview Qs']].map(([n, l]) => (
                <div key={l} className="bg-navy-700 rounded-xl p-3">
                  <p className="text-cyber-blue text-xl font-bold">{n}</p>
                  <p className="text-slate-400 text-xs">{l}</p>
                </div>
              ))}
            </div>
            <button onClick={handleComplete}
              className="btn-primary w-full py-3 text-base flex items-center justify-center gap-2">
              Enter CampusNet <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
