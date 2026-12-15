import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Terminal as TerminalIcon, Search, Info, ChevronDown, X, Monitor } from 'lucide-react';
import { commands, defaultCommandOutputs } from '../data/commands';
import { useApp } from '../context/AppContext';
import type { TerminalLine } from '../types';
import clsx from 'clsx';

type OS = 'windows' | 'linux';

function generateId() {
  return Math.random().toString(36).substring(2, 9);
}

export default function Terminal() {
  const { state, runTerminalCommand, unlockAchievement } = useApp();
  const { user } = state;
  const [os, setOs] = useState<OS>('windows');
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [lines, setLines] = useState<TerminalLine[]>([
    { id: generateId(), type: 'info', content: '┌─────────────────────────────────────────┐' },
    { id: generateId(), type: 'info', content: '│      CampusNet Diagnostic Terminal       │' },
    { id: generateId(), type: 'info', content: '│    Sandbox Environment — Safe to Use    │' },
    { id: generateId(), type: 'info', content: '└─────────────────────────────────────────┘' },
    { id: generateId(), type: 'output', content: '' },
    { id: generateId(), type: 'output', content: 'Type a command or press Tab for suggestions.' },
    { id: generateId(), type: 'output', content: 'Use the Command Reference panel on the right to learn.' },
    { id: generateId(), type: 'output', content: '' },
  ]);
  const [cmdSearch, setCmdSearch] = useState('');
  const [selectedCmd, setSelectedCmd] = useState<typeof commands[0] | null>(null);
  const [cmdCount, setCmdCount] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  const prompt = os === 'windows' ? 'C:\\Users\\ITAdmin>' : 'itadmin@campusnet-01:~$';

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const addLines = useCallback((newLines: TerminalLine[]) => {
    setLines(prev => [...prev, ...newLines]);
  }, []);

  const processCommand = useCallback((cmd: string) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;

    addLines([{ id: generateId(), type: 'prompt', content: `${prompt} ${trimmed}` }]);

    const lower = trimmed.toLowerCase();

    // Special commands
    if (lower === 'clear' || lower === 'cls') {
      setLines([{ id: generateId(), type: 'output', content: 'Screen cleared.' }]);
      return;
    }
    if (lower === 'help') {
      addLines([
        { id: generateId(), type: 'info', content: 'Available commands:' },
        ...commands.filter(c => c.os === os || c.os === 'both').map(c => ({
          id: generateId(), type: 'output' as const, content: `  ${c.name.padEnd(20)} ${c.description.substring(0, 60)}...`
        })),
        { id: generateId(), type: 'output', content: '' },
        { id: generateId(), type: 'output', content: 'Type any command to run it. Use the reference panel to learn more.' },
      ]);
      return;
    }
    if (lower === 'os windows' || lower === 'switch windows') {
      setOs('windows');
      addLines([{ id: generateId(), type: 'success', content: 'Switched to Windows environment.' }]);
      return;
    }
    if (lower === 'os linux' || lower === 'switch linux') {
      setOs('linux');
      addLines([{ id: generateId(), type: 'success', content: 'Switched to Linux environment.' }]);
      return;
    }

    // Look up output
    const output = defaultCommandOutputs[lower] || defaultCommandOutputs[lower.split(' ')[0]];

    if (output) {
      addLines([
        { id: generateId(), type: 'output', content: output },
        { id: generateId(), type: 'output', content: '' },
      ]);
    } else {
      const cmdName = lower.split(' ')[0];
      const knownCmd = commands.find(c => c.name === cmdName || cmdName.startsWith(c.name));
      if (knownCmd) {
        addLines([
          { id: generateId(), type: 'warning', content: `Command '${trimmed}' recognized but no output defined for this context.` },
          { id: generateId(), type: 'output', content: `Description: ${knownCmd.description}` },
          { id: generateId(), type: 'output', content: `Syntax: ${knownCmd.syntax}` },
          { id: generateId(), type: 'output', content: '' },
        ]);
      } else {
        addLines([
          { id: generateId(), type: 'error', content: `'${trimmed}' is not recognized as a command in this environment.` },
          { id: generateId(), type: 'output', content: "Type 'help' for a list of available commands." },
          { id: generateId(), type: 'output', content: '' },
        ]);
      }
    }

    runTerminalCommand(lower);
    const newCount = cmdCount + 1;
    setCmdCount(newCount);
    if (newCount === 1 && !user?.achievements.includes('first-command')) {
      unlockAchievement('first-command', 'Command Initiated', '💻', 25);
    }
    if (newCount >= 10 && !user?.achievements.includes('terminal-explorer')) {
      unlockAchievement('terminal-explorer', 'Terminal Explorer', '⌨️', 100);
    }
  }, [os, prompt, addLines, cmdCount, user, runTerminalCommand, unlockAchievement]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const val = input.trim();
      if (val) {
        setHistory(prev => [val, ...prev.slice(0, 49)]);
        setHistoryIdx(-1);
        processCommand(val);
      }
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const newIdx = Math.min(historyIdx + 1, history.length - 1);
      setHistoryIdx(newIdx);
      setInput(history[newIdx] ?? '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const newIdx = Math.max(historyIdx - 1, -1);
      setHistoryIdx(newIdx);
      setInput(newIdx === -1 ? '' : history[newIdx]);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const matches = commands
        .filter(c => (c.os === os || c.os === 'both') && c.name.startsWith(input.toLowerCase()))
        .map(c => c.name);
      if (matches.length === 1) setInput(matches[0]);
      else if (matches.length > 1) {
        addLines([
          { id: generateId(), type: 'output', content: `Suggestions: ${matches.join('  ')}` },
        ]);
      }
    }
  };

  const lineColor: Record<TerminalLine['type'], string> = {
    prompt: 'text-green-400',
    command: 'text-white',
    output: 'text-slate-300',
    error: 'text-red-400',
    success: 'text-green-400',
    info: 'text-cyan-400',
    warning: 'text-amber-400',
  };

  const filteredCmds = commands.filter(c =>
    (c.os === os || c.os === 'both') &&
    (c.name.includes(cmdSearch.toLowerCase()) || c.description.toLowerCase().includes(cmdSearch.toLowerCase()))
  );

  return (
    <div className="p-6 h-[calc(100vh-56px)] flex gap-5 animate-fade-in">
      {/* Terminal panel */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TerminalIcon size={16} className="text-green-400" />
            <span className="text-white font-semibold">Terminal</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-500 text-xs">Environment:</span>
            <div className="flex gap-1 bg-navy-700 border border-navy-400 rounded-lg p-1">
              {(['windows', 'linux'] as OS[]).map(o => (
                <button key={o} onClick={() => { setOs(o); addLines([{ id: generateId(), type: 'info', content: `Switched to ${o.toUpperCase()} environment.` }]); }}
                  className={clsx('px-3 py-1 rounded-md text-xs font-medium transition-all capitalize',
                    os === o ? 'bg-cyber-blue text-white' : 'text-slate-400 hover:text-white')}>
                  {o === 'windows' ? '⊞ Windows' : '🐧 Linux'}
                </button>
              ))}
            </div>
            <button onClick={() => setLines([{ id: generateId(), type: 'output', content: 'Screen cleared. Type help for available commands.' }])}
              className="btn-ghost p-1.5 rounded">
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Terminal window */}
        <div className="flex-1 bg-black rounded-xl border border-navy-400 flex flex-col overflow-hidden min-h-0">
          <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-navy-800 bg-navy-900">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-amber-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="ml-3 text-slate-500 text-xs terminal-font">
              {os === 'windows' ? 'Command Prompt — CampusNet Sandbox' : 'bash — itadmin@campusnet-01'}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 terminal-font text-sm"
            onClick={() => inputRef.current?.focus()}>
            {lines.map(line => (
              <div key={line.id} className={clsx('leading-relaxed', lineColor[line.type])}>
                <pre className="whitespace-pre-wrap break-all">{line.content}</pre>
              </div>
            ))}
            <div className="flex items-center gap-2 mt-1">
              <span className="text-green-400">{prompt}</span>
              <input ref={inputRef} value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="bg-transparent outline-none text-white flex-1 caret-green-400"
                spellCheck={false} autoCapitalize="off" autoCorrect="off" />
            </div>
            <div ref={terminalEndRef} />
          </div>
        </div>

        {/* Quick commands */}
        <div className="mt-3">
          <p className="text-slate-500 text-xs mb-2">Quick Commands:</p>
          <div className="flex flex-wrap gap-2">
            {(os === 'windows'
              ? ['ipconfig', 'ipconfig /all', 'ping 8.8.8.8', 'ping google.com', 'nslookup', 'tracert 8.8.8.8', 'arp -a', 'netstat', 'hostname', 'whoami', 'systeminfo']
              : ['ip addr', 'ip route', 'ping 8.8.8.8', 'ls', 'pwd', 'cat /etc/hosts', 'cat /etc/resolv.conf', 'systemctl status networking', 'journalctl -n 20']
            ).map(cmd => (
              <button key={cmd} onClick={() => { setInput(cmd); inputRef.current?.focus(); }}
                className="px-2.5 py-1 rounded-lg text-xs bg-navy-700 border border-navy-400 text-slate-400 hover:text-white hover:border-slate-500 transition-all terminal-font">
                {cmd}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Command Reference */}
      <div className="w-72 flex flex-col flex-shrink-0">
        <div className="flex items-center gap-2 mb-3">
          <Info size={15} className="text-cyan-400" />
          <span className="text-white font-semibold text-sm">Command Reference</span>
        </div>
        <div className="relative mb-3">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input className="input-field w-full pl-8 text-xs py-2"
            placeholder="Search commands..."
            value={cmdSearch} onChange={e => setCmdSearch(e.target.value)} />
        </div>

        {selectedCmd ? (
          <div className="card flex-1 overflow-y-auto">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-cyan-400 font-mono text-base font-bold">{selectedCmd.name}</p>
                <span className={clsx('badge text-xs mt-1',
                  selectedCmd.os === 'windows' ? 'badge-blue' : selectedCmd.os === 'linux' ? 'badge-green' : 'badge-purple')}>
                  {selectedCmd.os}
                </span>
              </div>
              <button onClick={() => setSelectedCmd(null)} className="text-slate-500 hover:text-white">
                <X size={14} />
              </button>
            </div>
            <p className="text-slate-300 text-xs mb-3 leading-relaxed">{selectedCmd.description}</p>
            <p className="text-slate-500 text-xs font-semibold mb-1 uppercase tracking-wider">Syntax</p>
            <code className="text-cyan-300 text-xs terminal-font block bg-navy-900 p-2 rounded mb-3 leading-relaxed">{selectedCmd.syntax}</code>
            <p className="text-slate-500 text-xs font-semibold mb-1 uppercase tracking-wider">Examples</p>
            <div className="space-y-1">
              {selectedCmd.examples.map(ex => (
                <button key={ex} onClick={() => { setInput(ex); inputRef.current?.focus(); }}
                  className="w-full text-left px-2 py-1.5 rounded bg-navy-900 hover:bg-navy-700 text-green-400 text-xs terminal-font transition-all">
                  {ex}
                </button>
              ))}
            </div>
            <p className="text-slate-500 text-xs font-semibold mt-3 mb-1 uppercase tracking-wider">Category</p>
            <span className="badge badge-purple text-xs">{selectedCmd.category}</span>
          </div>
        ) : (
          <div className="card flex-1 overflow-y-auto space-y-1">
            {filteredCmds.map(cmd => (
              <button key={cmd.name} onClick={() => setSelectedCmd(cmd)}
                className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-navy-500 transition-all group text-left">
                <div>
                  <span className="text-cyan-300 text-xs terminal-font font-bold">{cmd.name}</span>
                  <p className="text-slate-500 text-xs mt-0.5 line-clamp-1">{cmd.description.substring(0, 45)}...</p>
                </div>
                <ChevronDown size={12} className="text-slate-500 group-hover:text-white -rotate-90 flex-shrink-0 ml-2" />
              </button>
            ))}
            {filteredCmds.length === 0 && (
              <p className="text-slate-500 text-xs text-center py-4">No commands match your search.</p>
            )}
          </div>
        )}

        <div className="mt-3 p-3 bg-navy-700 border border-navy-400 rounded-xl">
          <div className="flex items-center gap-2 mb-1">
            <Monitor size={13} className="text-slate-500" />
            <span className="text-slate-500 text-xs">Keyboard Tips</span>
          </div>
          <div className="space-y-1 text-xs text-slate-500">
            <p>↑ / ↓ — Command history</p>
            <p>Tab — Autocomplete</p>
            <p>cls / clear — Clear screen</p>
            <p>help — List all commands</p>
          </div>
        </div>
      </div>
    </div>
  );
}
