// /app/not-found.tsx

import React from 'react';

export default function NotFound() {
  return (
    <main style={{
      display: 'flex',
      height: '100vh',
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'column',
      fontFamily: 'Arial, sans-serif',
      backgroundColor: '#f8fafc',
      color: '#1f2937',
    }}>
      <h1 style={{ fontSize: '6rem', margin: 0 }}>404</h1>
      <p style={{ fontSize: '1.5rem', marginTop: '1rem' }}>
        Lo sentimos, la página que buscas no existe.
      </p>
    </main>
  );
}
