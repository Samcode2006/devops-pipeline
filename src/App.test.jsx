import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App.jsx';

describe('Task Manager App', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  function addTask(title, priority = 'medium') {
    const input = screen.getByLabelText('New task title');
    const select = screen.getByLabelText('New task priority');
    fireEvent.change(input, { target: { value: title } });
    fireEvent.change(select, { target: { value: priority } });
    fireEvent.click(screen.getByRole('button', { name: 'Add Task' }));
  }

  it('renders heading and empty state initially', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Task Manager App' })).toBeTruthy();
    expect(screen.getByText('No tasks yet. Add one above to get started.')).toBeTruthy();
    expect(screen.getByTestId('active-count').textContent).toBe('0 tasks left');
  });

  it('adds a task with priority and clears the input', () => {
    render(<App />);
    addTask('Write unit tests', 'high');

    expect(screen.getByText('Write unit tests')).toBeTruthy();
    expect(screen.getByText('high')).toBeTruthy();
    expect(screen.getByLabelText('New task title').value).toBe('');
    expect(screen.getByTestId('active-count').textContent).toBe('1 task left');
  });

  it('toggles task completion and clears completed tasks', () => {
    render(<App />);
    addTask('Deploy to staging');
    addTask('Review pull request');

    const checkbox = screen.getByLabelText('Mark "Deploy to staging" as completed');
    fireEvent.click(checkbox);

    expect(screen.getByTestId('summary-text').textContent).toBe('1 active, 1 completed');

    fireEvent.click(screen.getByRole('button', { name: 'Clear Completed' }));
    expect(screen.queryByText('Deploy to staging')).toBeNull();
    expect(screen.getByText('Review pull request')).toBeTruthy();
    expect(screen.getByTestId('summary-text').textContent).toBe('1 active, 0 completed');
  });

  it('edits an existing task title and priority', () => {
    render(<App />);
    addTask('Initial task', 'low');

    fireEvent.click(screen.getByLabelText('Edit "Initial task"'));
    fireEvent.change(screen.getByLabelText('Edit task title'), {
      target: { value: 'Updated task' },
    });
    fireEvent.change(screen.getByLabelText('Edit task priority'), {
      target: { value: 'high' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.queryByText('Initial task')).toBeNull();
    expect(screen.getByText('Updated task')).toBeTruthy();
    expect(screen.getByText('high')).toBeTruthy();
  });

  it('filters by status tab and search query', () => {
    render(<App />);
    addTask('Build Docker image');
    addTask('Update README');

    fireEvent.click(screen.getByLabelText('Mark "Update README" as completed'));

    fireEvent.click(screen.getByRole('tab', { name: /Active/i }));
    expect(screen.getByText('Build Docker image')).toBeTruthy();
    expect(screen.queryByText('Update README')).toBeNull();

    fireEvent.click(screen.getByRole('tab', { name: /Completed/i }));
    expect(screen.getByText('Update README')).toBeTruthy();
    expect(screen.queryByText('Build Docker image')).toBeNull();

    fireEvent.click(screen.getByRole('tab', { name: /All/i }));
    fireEvent.change(screen.getByLabelText('Search tasks'), {
      target: { value: 'docker' },
    });
    expect(screen.getByText('Build Docker image')).toBeTruthy();
    expect(screen.queryByText('Update README')).toBeNull();
  });

  it('deletes a task and persists changes in localStorage', () => {
    const { unmount } = render(<App />);
    addTask('Keep me');
    addTask('Delete me');

    fireEvent.click(screen.getByLabelText('Delete "Delete me"'));
    expect(screen.queryByText('Delete me')).toBeNull();
    expect(screen.getByText('Keep me')).toBeTruthy();

    unmount();
    render(<App />);
    expect(screen.getByText('Keep me')).toBeTruthy();
  });

  it('clears an active search query', () => {
    render(<App />);
    addTask('Build Docker image');
    addTask('Update README');

    fireEvent.change(screen.getByLabelText('Search tasks'), {
      target: { value: 'docker' },
    });
    expect(screen.queryByText('Update README')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(screen.getByText('Update README')).toBeTruthy();
    expect(screen.getByLabelText('Search tasks').value).toBe('');
  });

  it('ignores malformed localStorage tasks and normalizes valid ones', () => {
    window.localStorage.setItem(
      'taskflow_tasks_v1',
      JSON.stringify([
        null,
        { id: 'invalid-title' },
        { id: 'valid', title: '  Valid task  ', priority: 'unknown', completed: false },
      ])
    );

    render(<App />);

    expect(screen.getByText('Valid task')).toBeTruthy();
    expect(screen.getByText('medium')).toBeTruthy();
    expect(screen.getByTestId('active-count').textContent).toBe('1 task left');
  });
});
