import React from 'react';
import PDFMerger from './PDFMerger';
import './App.css';

function App() {
  return (
    <div className="app-shell">
      <nav className="navbar">
        <div className="navbar-content">
          <div className="logo">
            <div className="logo-icon-wrapper">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="12" y1="18" x2="12" y2="12" />
                <line x1="9" y1="15" x2="15" y2="15" />
              </svg>
            </div>
            <span>PDF Merger</span>
          </div>
          <div className="nav-links">
            <a href="#" className="nav-link">Explore More Tools</a>
            <a 
              href="https://muzamilhussain.netlify.app" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="nav-btn"
              style={{ textDecoration: 'none' }}
            >
              Contact Me
            </a>
          </div>
        </div>
      </nav>

      <main className="main-content">
        <PDFMerger />
      </main>

      <div className="bg-pattern"></div>
    </div>
  );
}

export default App;
