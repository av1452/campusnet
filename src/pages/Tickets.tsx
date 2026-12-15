import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ticket as TicketIcon, Filter, Search, ChevronRight, Clock, Zap, CheckCircle } from 'lucide-react';
import { tickets } from '../data/tickets';
import { useApp } from '../context/AppContext';
import type { TicketPriority } from '../types';
import clsx from 'clsx';

const priorityOrder: Record<TicketPriority, number> = { critical: 0, high: 1, medium: 2, low: 3 };

export default function Tickets() {
  const { state } = useApp();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'open' | 'completed'>('all');

  const { user, ticketProgress } = state;

  const filtered = tickets
    .filter(t => {
      const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.location.toLowerCase().includes(search.toLowerCase()) ||
        t.category.toLowerCase().includes(search.toLowerCase());
      const isCompleted = user?.completedTickets.includes(t.id) ?? false;
      if (filter === 'open') return matchesSearch && !isCompleted;
      if (filter === 'completed') return matchesSearch && isCompleted;
      return matchesSearch;
    })
    .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-white text-xl font-bold">Support Tickets</h1>
          <p className="text-slate-400 text-sm mt-0.5">Resolve real-world IT scenarios and earn XP</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge badge-blue">{tickets.filter(t => !user?.completedTickets.includes(t.id)).length} Open</span>
          <span className="badge badge-green">{user?.completedTickets.length ?? 0} Resolved</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            className="input-field w-full pl-9"
            placeholder="Search tickets..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-1 bg-navy-700 border border-navy-400 rounded-lg p-1">
          {(['all', 'open', 'completed'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={clsx('px-3 py-1.5 rounded-md text-sm font-medium transition-all capitalize',
                filter === f ? 'bg-cyber-blue text-white' : 'text-slate-400 hover:text-white')}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Ticket list */}
      <div className="space-y-3">
        {filtered.map(ticket => {
          const isCompleted = user?.completedTickets.includes(ticket.id) ?? false;
          const inProgress = ticketProgress[ticket.id] && !ticketProgress[ticket.id].completed;

          return (
            <div key={ticket.id}
              onClick={() => navigate(`/tickets/${ticket.id}`)}
              className={clsx(
                'card hover:border-slate-500 cursor-pointer transition-all group hover:-translate-y-0.5',
                isCompleted && 'opacity-70 hover:opacity-100',
                inProgress && 'border-purple-500/40'
              )}>
              <div className="flex items-start gap-4">
                {/* Priority indicator */}
                <div className="flex-shrink-0 mt-0.5">
                  <div className={clsx('w-3 h-3 rounded-full',
                    isCompleted ? 'bg-green-400' :
                    ticket.priority === 'critical' ? 'bg-red-400 status-dot-pulse' :
                    ticket.priority === 'high' ? 'bg-orange-400' :
                    ticket.priority === 'medium' ? 'bg-amber-400' : 'bg-blue-400')} />
                </div>

                {/* Main content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2 flex-wrap">
                    <span className="text-slate-500 text-xs font-mono">{ticket.id}</span>
                    <h3 className={clsx('text-white font-semibold text-sm group-hover:text-cyber-blue transition-colors', isCompleted && 'line-through text-slate-400')}>
                      {ticket.title}
                    </h3>
                  </div>
                  <p className="text-slate-400 text-sm mt-1 line-clamp-2">{ticket.description}</p>
                  <div className="flex items-center gap-3 mt-2 flex-wrap">
                    <span className="text-slate-500 text-xs flex items-center gap-1">
                      <TicketIcon size={11} /> {ticket.location}
                    </span>
                    <span className="text-slate-500 text-xs flex items-center gap-1">
                      <Clock size={11} /> {new Date(ticket.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="text-slate-500 text-xs">{ticket.category}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    {ticket.tags.map(tag => (
                      <span key={tag} className="badge badge-blue text-xs">{tag}</span>
                    ))}
                  </div>
                </div>

                {/* Right side */}
                <div className="flex-shrink-0 text-right">
                  <div className="flex flex-col items-end gap-2">
                    <span className={clsx('badge capitalize',
                      ticket.priority === 'critical' ? 'badge-red' :
                      ticket.priority === 'high' ? 'badge badge-red' :
                      ticket.priority === 'medium' ? 'badge-amber' : 'badge-blue')}>
                      {ticket.priority}
                    </span>
                    <span className={clsx('badge capitalize',
                      ticket.difficulty === 'beginner' ? 'badge-green' :
                      ticket.difficulty === 'intermediate' ? 'badge-amber' : 'badge-red')}>
                      {ticket.difficulty}
                    </span>
                    <div className="flex items-center gap-1 mt-1">
                      <Zap size={12} className="text-amber-400" />
                      <span className="text-amber-400 text-xs font-semibold">+{ticket.xpReward} XP</span>
                    </div>
                    {isCompleted && (
                      <div className="flex items-center gap-1 text-green-400">
                        <CheckCircle size={14} />
                        <span className="text-xs font-medium">Done</span>
                      </div>
                    )}
                    {inProgress && <span className="badge badge-purple">In Progress</span>}
                    <ChevronRight size={16} className="text-slate-500 group-hover:text-cyber-blue transition-colors mt-1" />
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">🔍</p>
            <p className="text-white font-medium">No tickets found</p>
            <p className="text-slate-500 text-sm mt-1">Try adjusting your search or filter.</p>
          </div>
        )}
      </div>
    </div>
  );
}
