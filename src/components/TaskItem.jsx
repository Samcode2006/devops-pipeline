import { useState } from 'react';

const PRIORITIES = ['low', 'medium', 'high'];
const TASK_TITLE_MAX_LENGTH = 120;

/**
 * Single task row supporting completion toggle, inline editing, and deletion.
 */
export default function TaskItem({ task, onToggle, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [draftPriority, setDraftPriority] = useState(task.priority);

  function startEdit() {
    setDraftTitle(task.title);
    setDraftPriority(task.priority);
    setIsEditing(true);
  }

  function cancelEdit() {
    setIsEditing(false);
    setDraftTitle(task.title);
    setDraftPriority(task.priority);
  }

  function handleSave(event) {
    event.preventDefault();
    const trimmed = draftTitle.trim();
    if (!trimmed) {
      return;
    }
    onUpdate(task.id, { title: trimmed, priority: draftPriority });
    setIsEditing(false);
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      cancelEdit();
    }
  }

  if (isEditing) {
    return (
      <li className={`task-item ${task.completed ? 'completed' : ''}`}>
        <form className="task-edit-form" onSubmit={handleSave} onKeyDown={handleKeyDown}>
          <input
            type="text"
            className="task-input"
            aria-label="Edit task title"
            maxLength={TASK_TITLE_MAX_LENGTH}
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            autoFocus
          />
          <select
            className="priority-select"
            aria-label="Edit task priority"
            value={draftPriority}
            onChange={(e) => setDraftPriority(e.target.value)}
          >
            {PRIORITIES.map((level) => (
              <option key={level} value={level}>
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </option>
            ))}
          </select>
          <button type="submit" className="btn btn-primary" disabled={!draftTitle.trim()}>
            Save
          </button>
          <button type="button" className="btn btn-ghost" onClick={cancelEdit}>
            Cancel
          </button>
        </form>
      </li>
    );
  }

  return (
    <li className={`task-item ${task.completed ? 'completed' : ''}`}>
      <div className="task-main">
        <input
          type="checkbox"
          className="task-checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
          aria-label={`Mark "${task.title}" as ${task.completed ? 'active' : 'completed'}`}
        />
        <span className="task-title">{task.title}</span>
        <span className={`priority-badge priority-${task.priority}`}>{task.priority}</span>
      </div>
      <div className="task-actions">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={startEdit}
          aria-label={`Edit "${task.title}"`}
        >
          Edit
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => onDelete(task.id)}
          aria-label={`Delete "${task.title}"`}
        >
          Delete
        </button>
      </div>
    </li>
  );
}
