import { useEffect, useRef, useState } from 'react';
import { api } from '../../services/api';
import './InstructorTopbar.css';

export default function InstructorTopbar({ user, onLogout, onNavigate, pageTitle }) {
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    function closeProfileMenu(event) {
      if (!profileMenuRef.current?.contains(event.target)) {
        setIsProfileMenuOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === 'Escape') setIsProfileMenuOpen(false);
    }

    document.addEventListener('mousedown', closeProfileMenu);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', closeProfileMenu);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const avatarUrl = api.resolveMediaUrl(user?.avatar_url);

  return (
    <header className="instructor-topbar">
      <div className="instructor-breadcrumb">
        <span>Mentor</span>
        <i aria-hidden="true">›</i>
        <strong>{pageTitle}</strong>
      </div>
      <div className="instructor-account" ref={profileMenuRef}>
        <button
          className="instructor-account-trigger"
          type="button"
          aria-haspopup="menu"
          aria-expanded={isProfileMenuOpen}
          onClick={() => setIsProfileMenuOpen((isOpen) => !isOpen)}
        >
          <span className={`instructor-account-avatar${avatarUrl ? ' has-image' : ''}`} aria-hidden="true">
            {avatarUrl ? (
              <img src={avatarUrl} alt="" />
            ) : (
              <svg viewBox="0 0 20 20">
                <circle cx="10" cy="7" r="3" />
                <path d="M4.5 17a5.5 5.5 0 0 1 11 0" />
              </svg>
            )}
          </span>
          <strong>{user?.name || 'Instructor'}</strong>
        </button>
        {isProfileMenuOpen && (
          <div className="instructor-account-menu" role="menu">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsProfileMenuOpen(false);
                onNavigate?.('profile');
              }}
            >
              Lihat Profil
            </button>
            <button
              className="is-logout"
              type="button"
              role="menuitem"
              onClick={() => {
                setIsProfileMenuOpen(false);
                onLogout?.();
              }}
            >
              Keluar
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
