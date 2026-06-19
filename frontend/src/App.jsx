import React, { useState } from 'react';
import {
  LayoutDashboard, ListTodo, Users, Settings, Bell,
  ChevronDown, Circle, Clock, CheckCircle2, AlertCircle,
  CalendarDays, Tag, Search, ArrowUp, ArrowDown
} from 'lucide-react';

const INITIAL_TASKS = [
  { id: 1, title: 'Set up project repository', assignee: 'Alice', status: 'done', priority: 'high', date: '2025-06-01', labels: ['infra'] },
  { id: 2, title: 'Create database schema', assignee: 'Bob', status: 'done', priority: 'high', date: '2025-06-02', labels: ['backend'] },
  { id: 3, title: 'Build REST API endpoints', assignee: 'Alice', status: 'in-progress', priority: 'high', date: '2025-06-05', labels: ['backend', 'api'] },
  { id: 4, title: 'Write unit tests', assignee: 'Charlie', status: 'in-progress', priority: 'medium', date: '2025-06-06', labels: ['testing'] },
  { id: 5, title: 'Design login page', assignee: 'Bob', status: 'todo', priority: 'medium', date: '2025-06-09', labels: ['frontend', 'design'] },
  { id: 6, title: 'Set up deployment pipeline', assignee: 'Charlie', status: 'todo', priority: 'low', date: '2025-06-10', labels: ['infra', 'devops'] },
  { id: 7, title: 'Add error handling', assignee: 'Alice', status: 'todo', priority: 'medium', date: '2025-06-12', labels: ['backend'] },
  { id: 8, title: 'Implement auth middleware', assignee: 'Alice', status: 'in-progress', priority: 'high', date: '2025-06-07', labels: ['backend', 'security'] },
  { id: 9, title: 'Create user profile page', assignee: 'Bob', status: 'todo', priority: 'low', date: '2025-06-14', labels: ['frontend'] },
  { id: 10, title: 'Set up monitoring & alerts', assignee: 'Charlie', status: 'todo', priority: 'medium', date: '2025-06-15', labels: ['infra', 'devops'] }
];

const MEMBERS = [
  { name: 'Alice', color: 'bg-primary-800' },
  { name: 'Bob', color: 'bg-primary-500' },
  { name: 'Charlie', color: 'bg-accent-400' }
];

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'todo', label: 'Todo' },
  { key: 'in-progress', label: 'In Progress' },
  { key: 'done', label: 'Done' }
];

const STATUS_CONFIG = {
  'todo': { icon: Circle, color: 'text-sn-tertiary', bg: 'bg-neutral-100 text-neutral-700' },
  'in-progress': { icon: Clock, color: 'text-info', bg: 'bg-[rgba(14,78,105,0.10)] text-info' },
  'done': { icon: CheckCircle2, color: 'text-success', bg: 'bg-[rgba(0,131,79,0.10)] text-success' }
};

const PRIORITY_CONFIG = {
  'high': 'bg-[#fff7f6] text-error',
  'medium': 'bg-[#fffbc9] text-warning',
  'low': 'bg-neutral-100 text-neutral-500'
};

const LABEL_COLORS = {
  'frontend': 'bg-purple-100 text-purple-700',
  'backend': 'bg-sky-100 text-sky-700',
  'infra': 'bg-orange-100 text-orange-700',
  'design': 'bg-pink-100 text-pink-700',
  'testing': 'bg-teal-100 text-teal-700',
  'api': 'bg-primary-100 text-primary-700',
  'devops': 'bg-amber-100 text-amber-700',
  'security': 'bg-[#fff7f6] text-error'
};

export function filterTasks(tasks, filter) {
  if (filter === 'all') return tasks;
  return tasks.filter(task => task.status === filter);
}

export function searchTasks(tasks, query) {
  const q = query.trim().toLowerCase();
  if (!q) return tasks;
  return tasks.filter(task =>
    task.title.toLowerCase().includes(q) ||
    task.assignee.toLowerCase().includes(q)
  );
}

export function countTasks(tasks, filter) {
  return filterTasks(tasks, filter).length;
}

export function sortTasks(tasks, sortKey, sortDir = 'asc') {
  if (!sortKey) return tasks;
  const dir = sortDir === 'desc' ? -1 : 1;
  return [...tasks].sort((a, b) => {
    const av = String(a[sortKey]).toLowerCase();
    const bv = String(b[sortKey]).toLowerCase();
    if (av < bv) return -1 * dir;
    if (av > bv) return 1 * dir;
    return 0;
  });
}

export const SORTABLE_COLUMNS = [
  { key: 'title', label: 'Task' },
  { key: 'assignee', label: 'Assignee' },
  { key: 'status', label: 'Status' },
  { key: 'priority', label: 'Priority', sortable: false },
  { key: 'labels', label: 'Labels', sortable: false },
  { key: 'date', label: 'Date' }
];

function Avatar({ name, color }) {
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase();
  return (
    <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-white text-[10px] font-semibold ${color}`}>
      {initials}
    </span>
  );
}

function StatCard({ label, value, sub, icon: Icon, accent }) {
  return (
    <div className="bg-card border border-subtle rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-normal text-sn-secondary uppercase tracking-wide">{label}</span>
        <Icon size={15} className={accent} />
      </div>
      <p className="text-2xl font-normal text-sn-primary">{value}</p>
      {sub && <p className="text-xs text-sn-tertiary mt-1">{sub}</p>}
    </div>
  );
}

function Sidebar({ active, onNavigate }) {
  const NAV = [
    { key: 'board', label: 'Board', icon: LayoutDashboard },
    { key: 'tasks', label: 'Tasks', icon: ListTodo },
    { key: 'team', label: 'Team', icon: Users },
    { key: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <aside className="w-56 border-r border-subtle bg-page flex flex-col">
      <div className="px-5 py-5 border-b border-subtle">
        <h1 className="text-sm font-normal text-sn-primary tracking-tight">Sprint Board</h1>
        <p className="text-[11px] text-sn-tertiary mt-0.5">v1.2.0 — Q2 Sprint</p>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => onNavigate(key)}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-[8px] text-sm transition-colors ${
              active === key
                ? 'bg-neutral-800 text-white'
                : 'text-sn-secondary hover:bg-tertiary'
            }`}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </nav>
      <div className="px-5 py-4 border-t border-subtle">
        <div className="flex items-center gap-2">
          <Avatar name="Divy C" color="bg-primary" />
          <div>
            <p className="text-xs font-normal text-sn-primary">Divy C</p>
            <p className="text-[10px] text-sn-tertiary">Project Lead</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default function App() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState('board');
  const [sortKey, setSortKey] = useState('date');
  const [sortDir, setSortDir] = useState('asc');

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir(dir => (dir === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const visibleTasks = sortTasks(
    searchTasks(filterTasks(tasks, filter), search),
    sortKey,
    sortDir
  );
  const doneCount = countTasks(tasks, 'done');
  const progressPct = Math.round((doneCount / tasks.length) * 100);

  return (
    <div className="flex h-screen bg-page">
      <Sidebar active={page} onNavigate={setPage} />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center justify-between px-6 py-3 border-b border-subtle bg-page">
          <div>
            <h2 className="text-base font-normal text-sn-primary">
              {page === 'board' ? 'Board Overview' : page === 'tasks' ? 'All Tasks' : page === 'team' ? 'Team' : 'Settings'}
            </h2>
            <p className="text-xs text-sn-tertiary">June 2025 Sprint</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative p-2 text-sn-tertiary hover:text-sn-primary transition-colors">
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-accent rounded-full"></span>
            </button>
            <div className="flex -space-x-2">
              {MEMBERS.map(m => <Avatar key={m.name} name={m.name} color={m.color} />)}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-6 py-6 bg-page">
          {/* Stats row */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <StatCard label="Total Tasks" value={tasks.length} sub={`${doneCount} completed`} icon={ListTodo} accent="text-sn-tertiary" />
            <StatCard label="In Progress" value={countTasks(tasks, 'in-progress')} sub="active now" icon={Clock} accent="text-info" />
            <StatCard label="Completion" value={`${progressPct}%`} sub={`${doneCount}/${tasks.length} done`} icon={CheckCircle2} accent="text-success" />
            <StatCard label="Blocked" value={0} sub="no blockers" icon={AlertCircle} accent="text-warning" />
          </div>

          {/* Filters */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex flex-wrap gap-2">
              {FILTERS.map(({ key, label }) => {
                const isActive = filter === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFilter(key)}
                    aria-pressed={isActive}
                    className={`text-sm px-3 py-1.5 rounded-field border transition-colors ${
                      isActive
                        ? 'bg-primary text-white border-primary'
                        : 'bg-card text-sn-secondary border-subtle hover:bg-tertiary'
                    }`}
                  >
                    {label}
                    <span className={`ml-1.5 text-xs ${isActive ? 'text-primary-300' : 'text-sn-tertiary'}`}>
                      {countTasks(tasks, key)}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-sn-tertiary" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by title or assignee"
                  aria-label="Search tasks"
                  className="w-64 text-sm pl-8 pr-3 py-1.5 rounded-field border border-subtle bg-card text-sn-primary placeholder-sn-tertiary focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary-400"
                />
              </div>
              <span className="text-xs text-sn-tertiary">{visibleTasks.length} tasks</span>
            </div>
          </div>

          {/* Task table */}
          <div className="bg-card border border-subtle rounded-xl overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-subtle bg-page">
                  {SORTABLE_COLUMNS.map(({ key, label, sortable }) => {
                    const isSortable = sortable !== false;
                    const isActive = isSortable && sortKey === key;
                    return (
                      <th
                        key={key}
                        scope="col"
                        aria-sort={isActive ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                        className="px-4 py-3 font-normal text-sn-secondary text-xs uppercase tracking-wide"
                      >
                        {isSortable ? (
                          <button
                            type="button"
                            onClick={() => handleSort(key)}
                            className="inline-flex items-center gap-1 uppercase tracking-wide hover:text-sn-primary transition-colors"
                          >
                            {label}
                            {isActive && (
                              sortDir === 'asc'
                                ? <ArrowUp size={12} aria-hidden="true" />
                                : <ArrowDown size={12} aria-hidden="true" />
                            )}
                          </button>
                        ) : (
                          label
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {visibleTasks.map(task => {
                  const statusCfg = STATUS_CONFIG[task.status];
                  const StatusIcon = statusCfg.icon;
                  const memberColor = MEMBERS.find(m => m.name === task.assignee)?.color || 'bg-neutral-400';
                  return (
                    <tr key={task.id} className="border-b border-subtle/50 hover:bg-page transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <StatusIcon size={14} className={statusCfg.color} />
                          <span className="text-sn-primary font-normal">{task.title}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Avatar name={task.assignee} color={memberColor} />
                          <span className="text-sn-secondary">{task.assignee}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusCfg.bg}`}>
                          {task.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_CONFIG[task.priority]}`}>
                          {task.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1 flex-wrap">
                          {task.labels.map(label => (
                            <span key={label} className={`text-[10px] px-1.5 py-0.5 rounded font-normal ${LABEL_COLORS[label] || 'bg-neutral-100 text-neutral-500'}`}>
                              {label}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sn-tertiary text-xs">
                        <div className="flex items-center gap-1">
                          <CalendarDays size={12} />
                          {task.date}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Progress bar */}
          <div className="mt-6 bg-card border border-subtle rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-normal text-sn-secondary">Sprint Progress</span>
              <span className="text-xs text-sn-tertiary">{progressPct}%</span>
            </div>
            <div className="w-full bg-secondary rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
