import { useState, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useSessionStore } from '../store/sessionStore';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const email = useSessionStore((s) => s.email);
  const clearEmail = useSessionStore((s) => s.clearEmail);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Backdrop blur triggers once the user has scrolled down a bit
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors duration-150 ${
      isActive
        ? 'text-indigo-400'
        : 'hover:opacity-80'
    }`;

  return (
    <nav
      className={`sticky top-0 z-40 transition-all duration-150 ${
        isScrolled ? 'backdrop-blur-sm shadow-sm' : ''
      }`}
      style={{
        backgroundColor: isScrolled ? 'var(--bg-card)' : 'var(--bg)',
        borderBottom: `1px solid ${isScrolled ? 'var(--border)' : 'transparent'}`,
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">

          {/* Wordmark */}
          <Link
            to="/"
            className="flex items-center gap-2 font-semibold text-base transition-opacity duration-150 hover:opacity-80"
            style={{ color: 'var(--text)' }}
          >
            <span>📚</span>
            <span>Library</span>
          </Link>

          {/* Desktop navigation — inline links */}
          <div className="hidden sm:flex items-center gap-6" style={{ color: 'var(--text)' }}>
            <NavLink to="/" end className={navLinkClass}>Browse</NavLink>
            <NavLink to="/return" className={navLinkClass}>Return a Book</NavLink>
          </div>

          {/* Right section */}
          <div className="flex items-center gap-2">
            <ThemeToggle />

            {/* Email session chip */}
            {email && (
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs"
                style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
                <span className="truncate max-w-[120px]">{email}</span>
                <button
                  onClick={clearEmail}
                  className="hover:opacity-70 transition-opacity"
                  title="Change email"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              className="sm:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg transition-colors duration-150 hover:opacity-75"
              style={{ color: 'var(--text-muted)' }}
              onClick={() => setIsMenuOpen((o) => !o)}
              aria-label="Toggle menu"
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 12h18M3 6h18M3 18h18" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile slide-out menu */}
        {isMenuOpen && (
          <div
            className="sm:hidden py-4 border-t space-y-4 animate-fadeIn"
            style={{ borderColor: 'var(--border)' }}
          >
            <NavLink
              to="/"
              end
              className={navLinkClass}
              style={{ color: 'var(--text)', display: 'block' }}
              onClick={() => setIsMenuOpen(false)}
            >
              Browse
            </NavLink>
            <NavLink
              to="/return"
              className={navLinkClass}
              style={{ color: 'var(--text)', display: 'block' }}
              onClick={() => setIsMenuOpen(false)}
            >
              Return a Book
            </NavLink>

            {email && (
              <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-muted)' }}>
                <span>Signed in as <span className="font-medium">{email}</span></span>
                <button
                  onClick={() => { clearEmail(); setIsMenuOpen(false); }}
                  className="underline text-xs hover:opacity-70"
                >
                  Change
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
