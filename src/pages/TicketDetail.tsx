import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Ticket, MapPin, User, AlertTriangle, MessageSquare,
  Monitor, Terminal as TerminalIcon, CheckCircle, Zap, ChevronRight,
  Lightbulb, FileText, Award, Info, Send
} from 'lucide-react';
import { tickets } from '../data/tickets';
import { useApp } from '../context/AppContext';
import { defaultCommandOutputs } from '../data/commands';
import clsx from 'clsx';

type Tab = 'overview' | 'investigate' | 'diagnose' | 'resolve' | 'complete';

export default function TicketDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state, startTicket, updateTicketProgress, completeTicket, unlockAchievement } = useApp();
  const { user, ticketProgress } = state;

  const ticket = tickets.find(t => t.id === id);
  if (!ticket) return <div className="p-6 text-white">Ticket not found.</div>;

  const isCompleted = user?.completedTickets.includes(ticket.id) ?? false;
  const progress = ticketProgress[ticket.id];

  const [tab, setTab] = useState<Tab>('overview');
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'system'; text: string }[]>([
    { role: 'system', text: `Ticket opened: ${ticket.title}. Ticket assigned to you. ${ticket.description}` }
  ]);
  const [revealedClues, setRevealedClues] = useState<number[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);
  const [cmdInput, setCmdInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<{ cmd: string; output: string }[]>([]);
  const [selectedResolution, setSelectedResolution] = useState<string | null>(progress?.selectedResolution ?? null);
  const [notes, setNotes] = useState(progress?.notes ?? '');
  const [hintsUsed, setHintsUsed] = useState(progress?.hintsUsed ?? 0);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const cmdEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!progress) startTicket(ticket.id);
  }, [ticket.id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  useEffect(() => {
    cmdEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [cmdHistory]);

  const handleChatSend = () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    const lowerMsg = userMsg.toLowerCase();
    const matchedQ = ticket.scenario.interviewQuestions.find(q =>
      q.question.toLowerCase().split(' ').filter(w => w.length > 4)
        .some(word => lowerMsg.includes(word))
    );
    setTimeout(() => {
      if (matchedQ) {
        setChatHistory(prev => [...prev, { role: 'system', text: matchedQ.answer }]);
        const idx = ticket.scenario.interviewQuestions.indexOf(matchedQ);
        if (!revealedClues.includes(idx)) setRevealedClues(prev => [...prev, idx]);
      } else {
        setChatHistory(prev => [...prev, { role: 'system', text: "I'm not sure about that specific question. Try asking about when the problem started, what symptoms they're seeing, or what changed recently." }]);
      }
    }, 400);
    updateTicketProgress({ ticketId: ticket.id, cluesRevealed: revealedClues.map(String) });
  };

  const handleCmd = () => {
    if (!cmdInput.trim()) return;
    const cmd = cmdInput.trim().toLowerCase();
    setCmdInput('');
    const outputs = { ...defaultCommandOutputs, ...ticket.scenario.commandOutputs };
    const output = outputs[cmd] || outputs[cmd.split(' ')[0]] ||
      `'${cmd}' is not recognized or no output defined for this scenario.\nTry: ipconfig, ipconfig /all, ping 8.8.8.8, nslookup, tracert, arp -a`;
    setCmdHistory(prev => [...prev, { cmd: cmdInput.trim(), output }]);
    updateTicketProgress({ ticketId: ticket.id, commandsRun: [...(progress?.commandsRun ?? []), cmd] });
  };

  const handleRevealHint = () => {
    const nextHint = ticket.scenario.hints[hintsUsed];
    if (!nextHint) return;
    setHintsUsed(h => h + 1);
    updateTicketProgress({ ticketId: ticket.id, hintsUsed: hintsUsed + 1 });
  };

  const handleSubmitResolution = () => {
    if (!selectedResolution) return;
    const resolution = ticket.scenario.resolutionSteps.find(r => r.id === selectedResolution);
    if (!resolution) return;
    const baseXP = ticket.xpReward;
    const modifier = resolution.xpModifier;
    const hintPenalty = hintsUsed * 0.1;
    const investigationBonus = revealedClues.length >= 2 ? 0.1 : 0;
    const finalXP = Math.round(baseXP * modifier * (1 - hintPenalty) * (1 + investigationBonus));
    completeTicket(ticket.id, finalXP, Math.round(modifier * 100));
    updateTicketProgress({ ticketId: ticket.id, selectedResolution, notes, completed: true, xpEarned: finalXP });
    if (!user?.achievements.includes('first-ticket')) {
      unlockAchievement('first-ticket', 'First Responder', '🎫', 75);
    }
    if (!user?.achievements.includes('root-cause') && modifier >= 1.2) {
      unlockAchievement('root-cause', 'Root Cause Analyst', '🔍', 150);
    }
    setTab('complete');
  };

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <Info size={14} /> },
    { id: 'investigate', label: 'Investigate', icon: <MessageSquare size={14} /> },
    { id: 'diagnose', label: 'Diagnose', icon: <TerminalIcon size={14} /> },
    { id: 'resolve', label: 'Resolve', icon: <CheckCircle size={14} /> },
  ];

  if (isCompleted && tab !== 'complete') {
    // allow viewing but show completed banner
  }

  const priorityColors: Record<string, string> = {
    critical: 'text-red-400 bg-red-500/10 border-red-500/30',
    high: 'text-orange-400 bg-orange-500/10 border-orange-500/30',
    medium: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    low: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
  };

  return (
    <div className="p-6 animate-fade-in max-w-5xl mx-auto">
      {/* Back button */}
      <button onClick={() => navigate('/tickets')} className="btn-ghost flex items-center gap-2 mb-4 text-sm">
        <ArrowLeft size={15} /> Back to Tickets
      </button>

      {/* Ticket header */}
      <div className="card mb-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-slate-500 text-xs font-mono">{ticket.id}</span>
              <span className={clsx('badge capitalize border', priorityColors[ticket.priority])}>{ticket.priority}</span>
              <span className={clsx('badge capitalize',
                ticket.difficulty === 'beginner' ? 'badge-green' : ticket.difficulty === 'intermediate' ? 'badge-amber' : 'badge-red')}>
                {ticket.difficulty}
              </span>
              {isCompleted && <span className="badge badge-green flex items-center gap-1"><CheckCircle size={11} /> Resolved</span>}
            </div>
            <h2 className="text-white text-xl font-bold">{ticket.title}</h2>
            <div className="flex items-center gap-4 mt-2 text-sm text-slate-400 flex-wrap">
              <span className="flex items-center gap-1.5"><MapPin size={13} /> {ticket.location}</span>
              <span className="flex items-center gap-1.5"><User size={13} /> Reported by {ticket.reportedBy}</span>
              <span className="flex items-center gap-1.5"><Ticket size={13} /> {ticket.category}</span>
            </div>
          </div>
          <div className="text-right flex-shrink-0">
            <div className="flex items-center gap-2 justify-end">
              <Zap size={16} className="text-amber-400" />
              <span className="text-amber-400 text-lg font-bold">{ticket.xpReward} XP</span>
            </div>
            <p className="text-slate-500 text-xs">base reward</p>
          </div>
        </div>
      </div>

      {/* Completed state */}
      {isCompleted && tab !== 'complete' && (
        <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 mb-4 flex items-center gap-3">
          <CheckCircle size={18} className="text-green-400 flex-shrink-0" />
          <div>
            <p className="text-green-400 font-semibold">Ticket Resolved</p>
            <p className="text-slate-400 text-sm">You've already resolved this ticket. +{progress?.xpEarned ?? ticket.xpReward} XP earned.</p>
          </div>
          <button onClick={() => setTab('complete')} className="ml-auto btn-secondary text-sm">View Result</button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-navy-700 border border-navy-400 rounded-xl p-1 mb-6">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={clsx('flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-sm font-medium transition-all',
              tab === t.id ? 'bg-cyber-blue text-white' : 'text-slate-400 hover:text-white hover:bg-navy-500')}>
            {t.icon}{t.label}
          </button>
        ))}
      </div>

      {/* Overview tab */}
      {tab === 'overview' && (
        <div className="space-y-4 animate-fade-in">
          <div className="card">
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2"><FileText size={16} /> Ticket Description</h3>
            <p className="text-slate-300 leading-relaxed">{ticket.description}</p>
          </div>
          <div className="card">
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2"><Monitor size={16} /> Devices in Scope</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ticket.scenario.devices.map(device => (
                <div key={device.id} className={clsx('p-3 rounded-xl border cursor-pointer transition-all',
                  selectedDevice === device.id ? 'border-cyber-blue bg-cyber-blue/10' : 'border-navy-400 bg-navy-600 hover:border-slate-500')}
                  onClick={() => setSelectedDevice(device.id === selectedDevice ? null : device.id)}>
                  <div className="flex items-center gap-2 mb-1">
                    <div className={clsx('w-2 h-2 rounded-full',
                      device.status === 'online' ? 'bg-green-400' : device.status === 'degraded' ? 'bg-amber-400' : 'bg-red-400')} />
                    <span className="text-white text-sm font-medium">{device.name}</span>
                  </div>
                  <p className="text-slate-500 text-xs capitalize">{device.type} · {device.status}</p>
                  {device.ip && <p className="text-cyan-400 text-xs mt-1 font-mono">{device.ip}</p>}
                  {selectedDevice === device.id && (
                    <div className="mt-2 pt-2 border-t border-navy-400 space-y-1">
                      {Object.entries(device.details).map(([k, v]) => (
                        <div key={k} className="flex flex-col">
                          <span className="text-slate-500 text-xs">{k}</span>
                          <span className="text-slate-300 text-xs font-mono break-all">{v}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-end">
            <button onClick={() => setTab('investigate')} className="btn-primary flex items-center gap-2">
              Start Investigation <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Investigate tab */}
      {tab === 'investigate' && (
        <div className="space-y-4 animate-fade-in">
          <div className="card">
            <h3 className="text-white font-semibold mb-1 flex items-center gap-2">
              <MessageSquare size={16} className="text-green-400" /> Interview the Reporter
            </h3>
            <p className="text-slate-400 text-sm mb-4">Ask questions to gather more information about the issue.</p>
            <div className="bg-navy-900 rounded-xl p-4 h-72 overflow-y-auto space-y-3 mb-3">
              {chatHistory.map((msg, i) => (
                <div key={i} className={clsx('flex gap-2', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
                  {msg.role === 'system' && (
                    <div className="w-7 h-7 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center flex-shrink-0">
                      <User size={13} className="text-blue-400" />
                    </div>
                  )}
                  <div className={clsx('max-w-sm px-3 py-2 rounded-xl text-sm',
                    msg.role === 'user' ? 'bg-cyber-blue text-white' : 'bg-navy-600 border border-navy-400 text-slate-300')}>
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <div className="flex gap-2">
              <input className="input-field flex-1" placeholder="Ask a question..."
                value={chatInput} onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleChatSend()} />
              <button onClick={handleChatSend} className="btn-primary px-3">
                <Send size={16} />
              </button>
            </div>
            <p className="text-slate-500 text-xs mt-2">Try asking: "When did this start?", "What do you see on screen?", "Did anything change recently?"</p>
          </div>
          <div className="card">
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
              <Lightbulb size={16} className="text-amber-400" /> Hints
              <span className="ml-auto text-slate-500 text-xs">{hintsUsed}/{ticket.scenario.hints.length} used (-10% XP each)</span>
            </h3>
            <div className="space-y-2">
              {ticket.scenario.hints.map((hint, i) => (
                <div key={i} className={clsx('p-3 rounded-xl border',
                  i < hintsUsed ? 'border-amber-500/30 bg-amber-500/5' : 'border-navy-400 bg-navy-600')}>
                  {i < hintsUsed ? (
                    <p className="text-amber-200 text-sm">💡 {hint}</p>
                  ) : (
                    <p className="text-slate-500 text-sm">Hint {i + 1} — hidden</p>
                  )}
                </div>
              ))}
              {hintsUsed < ticket.scenario.hints.length && (
                <button onClick={handleRevealHint} className="btn-secondary w-full text-sm mt-2">
                  Reveal Hint (-10% XP)
                </button>
              )}
            </div>
          </div>
          <div className="flex justify-between">
            <button onClick={() => setTab('overview')} className="btn-secondary">Back</button>
            <button onClick={() => setTab('diagnose')} className="btn-primary flex items-center gap-2">
              Diagnose <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Diagnose tab */}
      {tab === 'diagnose' && (
        <div className="space-y-4 animate-fade-in">
          <div className="card">
            <h3 className="text-white font-semibold mb-1 flex items-center gap-2">
              <TerminalIcon size={16} className="text-green-400" /> Diagnostic Terminal
            </h3>
            <p className="text-slate-400 text-sm mb-4">Run commands on the affected workstation. Output reflects the ticket scenario.</p>
            <div className="bg-black rounded-xl border border-navy-400 p-4 h-72 overflow-y-auto terminal-font text-sm mb-3">
              <p className="text-green-400">Windows Diagnostic Terminal — Ticket: {ticket.id}</p>
              <p className="text-slate-500 text-xs mb-3">Connected to: {ticket.scenario.devices.find(d => d.type === 'computer')?.name ?? 'Remote Host'}</p>
              {cmdHistory.map((item, i) => (
                <div key={i} className="mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-green-400">C:\Users\ITAdmin&gt;</span>
                    <span className="text-white">{item.cmd}</span>
                  </div>
                  <pre className="text-slate-300 mt-1 whitespace-pre-wrap text-xs leading-relaxed">{item.output}</pre>
                </div>
              ))}
              {cmdHistory.length === 0 && (
                <p className="text-slate-500 text-xs">Type a command and press Enter...</p>
              )}
              <div ref={cmdEndRef} />
            </div>
            <div className="flex gap-2">
              <span className="text-green-400 terminal-font text-sm py-2">C:\&gt;</span>
              <input className="input-field flex-1 terminal-font"
                placeholder="ipconfig, ping, nslookup, tracert..."
                value={cmdInput} onChange={e => setCmdInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleCmd()} />
              <button onClick={handleCmd} className="btn-primary px-3">Run</button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {['ipconfig', 'ipconfig /all', 'ping 8.8.8.8', 'nslookup', 'tracert 8.8.8.8', 'ipconfig /renew'].map(cmd => (
                <button key={cmd} onClick={() => { setCmdInput(cmd); }}
                  className="px-2 py-1 rounded text-xs bg-navy-600 border border-navy-400 text-slate-400 hover:text-white hover:border-slate-500 transition-all terminal-font">
                  {cmd}
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-between">
            <button onClick={() => setTab('investigate')} className="btn-secondary">Back</button>
            <button onClick={() => setTab('resolve')} className="btn-primary flex items-center gap-2">
              Select Resolution <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Resolve tab */}
      {tab === 'resolve' && !isCompleted && (
        <div className="space-y-4 animate-fade-in">
          <div className="card">
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
              <CheckCircle size={16} className="text-green-400" /> Select Resolution
            </h3>
            <p className="text-slate-400 text-sm mb-4">Choose the best resolution for this ticket. Your selection affects your XP reward.</p>
            <div className="space-y-3">
              {ticket.scenario.resolutionSteps.map(step => (
                <button key={step.id} onClick={() => setSelectedResolution(step.id)}
                  className={clsx('w-full p-4 rounded-xl border text-left transition-all',
                    selectedResolution === step.id ? 'border-cyber-blue bg-cyber-blue/10' : 'border-navy-400 bg-navy-600 hover:border-slate-500')}>
                  <div className="flex items-start gap-3">
                    <div className={clsx('w-5 h-5 rounded-full border-2 flex-shrink-0 mt-0.5',
                      selectedResolution === step.id ? 'border-cyber-blue bg-cyber-blue' : 'border-slate-500')}>
                      {selectedResolution === step.id && <CheckCircle size={16} className="text-white" />}
                    </div>
                    <p className="text-slate-200 text-sm">{step.label}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
          <div className="card">
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
              <FileText size={16} /> Ticket Notes (optional)
            </h3>
            <textarea className="input-field w-full h-24 resize-none"
              placeholder="Document your findings, steps taken, and resolution..."
              value={notes} onChange={e => setNotes(e.target.value)} />
          </div>
          <div className="bg-navy-700 border border-navy-400 rounded-xl p-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <p className="text-slate-300 text-sm font-medium">XP Preview</p>
                <p className="text-slate-500 text-xs">Based on your resolution choice, hints used ({hintsUsed}), and investigation thoroughness</p>
              </div>
              <div className="text-right">
                <p className="text-amber-400 text-2xl font-bold">{ticket.xpReward} XP</p>
                <p className="text-slate-500 text-xs">base · may vary</p>
              </div>
            </div>
          </div>
          <div className="flex justify-between">
            <button onClick={() => setTab('diagnose')} className="btn-secondary">Back</button>
            <button onClick={handleSubmitResolution} disabled={!selectedResolution}
              className="btn-primary flex items-center gap-2 disabled:opacity-40">
              Submit Resolution <Zap size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Complete tab */}
      {(tab === 'complete' || (isCompleted && tab === 'resolve')) && (
        <div className="space-y-4 animate-fade-in">
          <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-6 text-center">
            <div className="text-5xl mb-3">🎉</div>
            <h3 className="text-white text-xl font-bold mb-2">Ticket Resolved!</h3>
            <p className="text-green-400 text-2xl font-bold mb-1">+{progress?.xpEarned ?? ticket.xpReward} XP</p>
            <p className="text-slate-400 text-sm">Great work, Technician.</p>
          </div>
          <div className="card">
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2"><Award size={16} className="text-amber-400" /> Resolution Summary</h3>
            <div className="bg-navy-900 rounded-xl p-4">
              <p className="text-slate-300 leading-relaxed text-sm">{ticket.scenario.successMessage}</p>
            </div>
          </div>
          <div className="card">
            <h3 className="text-white font-semibold mb-3">What Was the Root Cause?</h3>
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4">
              <p className="text-amber-200 text-sm leading-relaxed">{ticket.scenario.rootCause}</p>
            </div>
          </div>
          {progress?.selectedResolution && (
            <div className="card">
              <h3 className="text-white font-semibold mb-3">Feedback on Your Choice</h3>
              {ticket.scenario.resolutionSteps.filter(r => r.id === progress.selectedResolution).map(r => (
                <div key={r.id} className={clsx('p-4 rounded-xl border',
                  r.isCorrect ? 'border-green-500/30 bg-green-500/10' : 'border-amber-500/30 bg-amber-500/10')}>
                  <p className={clsx('font-semibold mb-2', r.isCorrect ? 'text-green-400' : 'text-amber-400')}>
                    {r.isCorrect ? '✓ Good choice!' : '⚠ Not the best approach'}
                  </p>
                  <p className="text-slate-300 text-sm">{r.explanation}</p>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-3">
            <button onClick={() => navigate('/tickets')} className="btn-secondary flex-1">Back to Tickets</button>
            <button onClick={() => navigate('/dashboard')} className="btn-primary flex-1 flex items-center justify-center gap-2">
              Dashboard <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
