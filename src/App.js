import React, { useEffect, useState } from 'react';
import Game from './components/Game';
import './App.css';

function App() {
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') {
      setTheme(saved);
      document.documentElement.setAttribute('data-bs-theme', saved);
    } else {
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const fallback = prefersDark ? 'dark' : 'light';
      setTheme(fallback);
      document.documentElement.setAttribute('data-bs-theme', fallback);
    }
  }, []);

  function toggleTheme() {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    localStorage.setItem('theme', next);
    document.documentElement.setAttribute('data-bs-theme', next);
  }

  return (
    <div className="container py-3">
      <div className="row justify-content-center">
        <div className="col-12 col-lg-10">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <div className="text-center flex-grow-1">
              <h1 className="display-6 mb-0">Chess M</h1>
              <small className="text-muted">Two-player local chess </small>
            </div>
            <button
              className={`btn ${theme === 'light' ? 'btn-outline-dark' : 'btn-outline-light'} ms-3 theme-toggle d-flex align-items-center justify-content-center`}
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              title="Toggle color theme"
              aria-pressed={theme === 'dark'}
              style={{ width: 56, height: 40, borderRadius: '999px', gap: 6, padding: 0 }}
            >
              {/* Sun (light mode) */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill={theme === 'light' ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="2"
                style={{ opacity: theme === 'light' ? 1 : 0.5 }}
              >
                <path d="M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12z" />
                <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" strokeLinecap="round" />
              </svg>
              {/* Moon (dark mode) */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill={theme === 'dark' ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="2"
                style={{ opacity: theme === 'dark' ? 1 : 0.5 }}
              >
                <path d="M21.752 15.002A9 9 0 0 1 9.002 2.252 9.002 9.002 0 1 0 21.752 15.002z" />
              </svg>
              <span className="visually-hidden">Toggle color theme</span>
            </button>
          </div>
          <Game />
        </div>
      </div>
    </div>
  );
}

export default App;
