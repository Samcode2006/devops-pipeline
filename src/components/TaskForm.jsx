import React, { useState } from 'react';

const PRIORITIES = ['low', 'medium', 'high'];

/**
 * Form for creating a new task with a title and priority.
 */
export default function TaskForm({ onAddTask }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      return;
    }
    onAddTask({ title: trimmed, priority });
    setTitle('');
    setPriority('medium');
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <input
        type="text"
        className="task-input"
        placeholder="Add a new task..."
        aria-label="New task title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <select
        className="priority-select"
        aria-label="New task priority"
        value={priority}
        onChange={(e) => setPriority(e.target.value)}
      >
        {PRIORITIES.map((level) => (
          <option key={level} value={level}>
            {level.charAt(0).toUpperCase() + level.slice(1)} Priority
          </option>
        ))}
      </select>
      <button type="submit" className="btn btn-primary" disabled={!title.trim()}>
        Add Task
      </button>
    </form>
  );
}
