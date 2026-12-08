import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App.jsx';

describe('App', () => {
  it('renders the heading', () => {
    render(<App />);
    expect(screen.getByText('DevOps Pipeline Demo')).toBeTruthy();
  });

  it('starts the counter at 0', () => {
    render(<App />);
    expect(screen.getByTestId('count').textContent).toBe('Count: 0');
  });

  it('increments and resets the counter', () => {
    render(<App />);
    fireEvent.click(screen.getByText('Increment'));
    fireEvent.click(screen.getByText('Increment'));
    expect(screen.getByTestId('count').textContent).toBe('Count: 2');
    fireEvent.click(screen.getByText('Reset'));
    expect(screen.getByTestId('count').textContent).toBe('Count: 0');
  });
});
