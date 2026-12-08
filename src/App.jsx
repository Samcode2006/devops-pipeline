import React, { useState } from 'react';

export default function App() {
  const [count, setCount] = useState(0);
  const build = import.meta.env.VITE_BUILD_SHA || 'local';

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', textAlign: 'center', marginTop: '4rem' }}>
      <h1>DevOps Pipeline Demo</h1>
      <p data-testid="build">Build: {build}</p>
      <p data-testid="count">Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>{' '}
      <button onClick={() => setCount(0)}>Reset</button>
    </main>
  );
}
