import { useEffect, useMemo, useState } from 'react';
import TaskForm from './components/TaskForm.jsx';
import TaskItem from './components/TaskItem.jsx';
import './App.css';

const STORAGE_KEY = 'taskflow_tasks_v1';
const FILTERS = ['all', 'active', 'completed'];
const PRIORITIES = ['low', 'medium', 'high'];
const TASK_TITLE_MAX_LENGTH = 120;

function sanitizeTask(task) {
  if (!task || typeof task !== 'object') {
    return null;
  }

  const title =
    typeof task.title === 'string' ? task.title.trim().slice(0, TASK_TITLE_MAX_LENGTH) : '';
  if (!title) {
    return null;
  }

  return {
    id: typeof task.id === 'string' && task.id ? task.id : createTaskId(),
    title,
    priority: PRIORITIES.includes(task.priority) ? task.priority : 'medium',
    completed: task.completed === true,
    createdAt: typeof task.createdAt === 'string' ? task.createdAt : new Date().toISOString(),
  };
}

function loadInitialTasks() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    const seenIds = new Set();
    return parsed.reduce((validTasks, task) => {
      const sanitized = sanitizeTask(task);
      if (sanitized && !seenIds.has(sanitized.id)) {
        seenIds.add(sanitized.id);
        validTasks.push(sanitized);
      }
      return validTasks;
    }, []);
  } catch {
    return [];
  }
}

function createTaskId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function App() {
  const [tasks, setTasks] = useState(loadInitialTasks);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const build = import.meta.env.VITE_BUILD_SHA || 'local';

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [tasks]);

  function handleAddTask({ title, priority }) {
    const newTask = {
      id: createTaskId(),
      title,
      priority,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [newTask, ...prev]);
  }

  function handleToggleTask(id) {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task))
    );
  }

  function handleUpdateTask(id, updates) {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, ...updates } : task))
    );
  }

  function handleDeleteTask(id) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  function handleClearCompleted() {
    setTasks((prev) => prev.filter((task) => !task.completed));
  }

  const counts = useMemo(() => {
    const completed = tasks.filter((t) => t.completed).length;
    return {
      all: tasks.length,
      active: tasks.length - completed,
      completed,
    };
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (filter === 'active' && task.completed) {
        return false;
      }
      if (filter === 'completed' && !task.completed) {
        return false;
      }
      if (query && !task.title.toLowerCase().includes(query)) {
        return false;
      }
      return true;
    });
  }, [tasks, filter, searchQuery]);

  return (
    <div className="app-shell">
      <main className="task-card">
        <header className="app-header">
          <div>
            <h1>Task Manager</h1>
            <p className="app-subtitle">Organize your work with priorities and quick filters</p>
          </div>
          <span className="stats-pill" data-testid="active-count" aria-live="polite">
            {counts.active} {counts.active === 1 ? 'task' : 'tasks'} left
          </span>
        </header>

        <TaskForm onAddTask={handleAddTask} />

        <div className="toolbar">
          <div className="filter-tabs" role="tablist" aria-label="Filter tasks">
            {FILTERS.map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                id={`filter-${key}`}
                aria-controls="task-results"
                aria-selected={filter === key}
                className={`filter-tab ${filter === key ? 'active' : ''}`}
                onClick={() => setFilter(key)}
              >
                {key.charAt(0).toUpperCase() + key.slice(1)} ({counts[key]})
              </button>
            ))}
          </div>
          <div className="search-field">
            <input
              type="search"
              className="search-input"
              placeholder="Search tasks..."
              aria-label="Search tasks"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
              >
                ×
              </button>
            )}
          </div>
        </div>

        <div id="task-results" role="tabpanel" aria-labelledby={`filter-${filter}`}>
          {visibleTasks.length === 0 ? (
            <p className="empty-state" aria-live="polite">
              {tasks.length === 0
                ? 'No tasks yet. Add one above to get started.'
                : 'No tasks match your current filter.'}
            </p>
          ) : (
            <ul className="task-list">
              {visibleTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggle={handleToggleTask}
                  onUpdate={handleUpdateTask}
                  onDelete={handleDeleteTask}
                />
              ))}
            </ul>
          )}
        </div>

        <footer className="card-footer">
          <span data-testid="summary-text">
            {counts.active} active, {counts.completed} completed
          </span>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={handleClearCompleted}
            disabled={counts.completed === 0}
          >
            Clear Completed
          </button>
        </footer>
      </main>
      <p className="build-meta" data-testid="build">
        Build: {build}
      </p>
    </div>
  );
}
