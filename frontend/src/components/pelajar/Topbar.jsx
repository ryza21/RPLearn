import { useEffect, useRef, useState } from 'react';
import logo from '../../assets/rplearn-logo.png';
import { api } from '../../services/api';
import './Topbar.css';

function toNotificationItem(notification) {
  const createdAt = notification.created_at ? new Date(notification.created_at) : null;
  const isValidDate = createdAt && !Number.isNaN(createdAt.getTime());
  const formattedTime = isValidDate
    ? createdAt.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    : '';
  const isToday = isValidDate
    && createdAt.toDateString() === new Date().toDateString();

  return {
    ...notification,
    unread: !notification.is_read,
    time: isToday
      ? `Hari ini, ${formattedTime}`
      : isValidDate
        ? `${createdAt.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}, ${formattedTime}`
        : '',
  };
}

export default function Topbar({
  user,
  userName,
  searchTerm,
  onSearch,
  onLogout,
  onNavigate,
  showBrand = false,
  searchPlaceholder = 'Cari materi, topik, atau fitur...',
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [isNotificationsLoading, setIsNotificationsLoading] = useState(true);
  const [isNotificationActionPending, setIsNotificationActionPending] = useState(false);
  const [notificationError, setNotificationError] = useState('');
  const topbarUserRef = useRef(null);

  useEffect(() => {
    let isCurrent = true;
    let loadSequence = 0;

    async function loadNotifications() {
      const requestSequence = ++loadSequence;
      try {
        const response = await api.getNotifications();
        if (!isCurrent || requestSequence !== loadSequence) return;
        if (!Array.isArray(response?.data)) {
          throw new Error('Format data notifikasi tidak sesuai.');
        }

        setNotifications(response.data.map(toNotificationItem));
        setNotificationError('');
      } catch (error) {
        if (isCurrent && requestSequence === loadSequence) {
          setNotificationError(error.message || 'Gagal memuat notifikasi.');
        }
      } finally {
        if (isCurrent && requestSequence === loadSequence) {
          setIsNotificationsLoading(false);
        }
      }
    }

    loadNotifications();
    const unsubscribe = api.subscribeToNotifications((eventName, payload) => {
      if (!isCurrent) return;

      if (eventName === 'connected') {
        setNotificationError('');
        loadNotifications();
        return;
      }
      if (eventName !== 'notification') return;

      if (payload.action === 'created' && payload.notification) {
        const newNotification = toNotificationItem(payload.notification);
        setNotifications((current) => [
          newNotification,
          ...current.filter((item) => item.id !== newNotification.id),
        ].slice(0, 100));
      } else if (payload.action === 'read') {
        setNotifications((current) =>
          current.map((item) =>
            item.id === payload.id ? { ...item, unread: false } : item
          )
        );
      } else if (payload.action === 'read-all') {
        setNotifications((current) =>
          current.map((item) => ({ ...item, unread: false }))
        );
      }
    }, (error) => {
      if (isCurrent) {
        setNotificationError(error.message || 'Sambungan notifikasi live terputus.');
      }
    });

    return () => {
      isCurrent = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    function closeMenus(event) {
      if (topbarUserRef.current?.contains(event.target)) return;
      setIsNotificationOpen(false);
      setIsMenuOpen(false);
      setIsProfileOpen(false);
    }

    document.addEventListener('mousedown', closeMenus);
    return () => document.removeEventListener('mousedown', closeMenus);
  }, []);

  const unreadCount = notifications.filter((notification) => notification.unread).length;
  const avatarUrl = api.resolveMediaUrl(user?.avatar_url);

  async function handleMarkAllNotificationsRead() {
    const previousNotifications = notifications;
    setNotifications((current) =>
      current.map((notification) => ({ ...notification, unread: false }))
    );
    setNotificationError('');
    setIsNotificationActionPending(true);

    try {
      await api.markAllNotificationsRead();
    } catch (error) {
      setNotifications(previousNotifications);
      setNotificationError(error.message || 'Gagal menandai notifikasi sebagai dibaca.');
    } finally {
      setIsNotificationActionPending(false);
    }
  }

  async function handleNotificationClick(notification) {
    if (!notification.unread) return;

    setNotifications((current) =>
      current.map((item) =>
        item.id === notification.id ? { ...item, unread: false } : item
      )
    );
    setNotificationError('');
    setIsNotificationActionPending(true);

    try {
      await api.markNotificationRead(notification.id);
    } catch (error) {
      setNotifications((current) =>
        current.map((item) =>
          item.id === notification.id ? { ...item, unread: true } : item
        )
      );
      setNotificationError(error.message || 'Gagal menandai notifikasi sebagai dibaca.');
    } finally {
      setIsNotificationActionPending(false);
    }
  }

  return (
    <header className={`dashboard-topbar${showBrand ? ' has-brand' : ''}`}>
      {showBrand && (
        <a className="dashboard-topbar-brand" href="/" aria-label="RPLearn">
          <img src={logo} alt="RPLearn" />
        </a>
      )}
      <label className="dashboard-search">
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="8.5" cy="8.5" r="5.5" />
          <path d="m13 13 4 4" />
        </svg>
        <input
          type="search"
          value={searchTerm}
          onChange={(event) => onSearch(event.target.value)}
          placeholder={searchPlaceholder}
          aria-label="Cari materi dan topik"
        />
      </label>

      <div className="dashboard-topbar-user" ref={topbarUserRef}>
        <div className="dashboard-notification-menu">
          <button
            className="dashboard-notification"
            type="button"
            aria-label={`Notifikasi${unreadCount ? `, ${unreadCount} belum dibaca` : ''}`}
            aria-haspopup="dialog"
            aria-expanded={isNotificationOpen}
            onClick={() => {
              setIsNotificationOpen((current) => !current);
              setIsMenuOpen(false);
              setIsProfileOpen(false);
            }}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M15.5 8a5.5 5.5 0 0 0-11 0c0 6-2 6-2 7.5h15C17.5 14 15.5 14 15.5 8ZM8 18h4" />
            </svg>
            {unreadCount > 0 && <i>{unreadCount > 9 ? '9+' : unreadCount}</i>}
          </button>

          {isNotificationOpen && (
            <section className="dashboard-notification-card" role="dialog" aria-label="Daftar notifikasi">
              <div className="dashboard-notification-header">
                <div className="dashboard-notification-header-copy">
                  <div className="dashboard-notification-heading">
                    <strong>Notifikasi</strong>
                    {unreadCount > 0 && (
                      <span className="dashboard-notification-count">{unreadCount} baru</span>
                    )}
                  </div>
                  <span className="dashboard-notification-hint">
                    Klik notifikasi untuk menandai sudah dibaca
                  </span>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    disabled={isNotificationActionPending}
                    onClick={handleMarkAllNotificationsRead}
                  >
                    Tandai dibaca
                  </button>
                )}
              </div>

              <div className="dashboard-notification-list">
                {notificationError && (
                  <div className="dashboard-notification-error" role="status">
                    {notificationError}
                  </div>
                )}
                {isNotificationsLoading ? (
                  <div className="dashboard-notification-empty">Memuat notifikasi...</div>
                ) : notifications.length > 0 ? notifications.map((notification) => (
                  <button
                    className={`dashboard-notification-item${notification.unread ? ' is-unread' : ''}`}
                    type="button"
                    key={notification.id}
                    disabled={isNotificationActionPending}
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <span className="dashboard-notification-item-icon" aria-hidden="true">
                      <svg viewBox="0 0 20 20">
                        <path d="M10 2.5a6.5 6.5 0 0 1 6.5 6.5v3l1.5 2.5H2L3.5 12V9A6.5 6.5 0 0 1 10 2.5ZM7.5 16.5h5" />
                      </svg>
                    </span>
                    <span className="dashboard-notification-item-copy">
                      <strong title={notification.title}>{notification.title}</strong>
                      <span title={notification.message}>{notification.message}</span>
                      <small>{notification.time}</small>
                    </span>
                    {notification.unread && <i aria-label="Belum dibaca" />}
                  </button>
                )) : notificationError ? null : (
                  <div className="dashboard-notification-empty">Belum ada notifikasi.</div>
                )}
              </div>
            </section>
          )}
        </div>
        <div className="dashboard-user-menu">
          <button
            className="dashboard-user-trigger"
            type="button"
            aria-haspopup="menu"
            aria-expanded={isMenuOpen}
            onClick={() => {
              setIsMenuOpen((current) => !current);
              setIsProfileOpen(false);
            }}
          >
            <span className={`dashboard-user-avatar${avatarUrl ? ' has-image' : ''}`} aria-hidden="true">
              {avatarUrl ? (
                <img src={avatarUrl} alt="" />
              ) : (
                <svg viewBox="0 0 20 20">
                  <circle cx="10" cy="7" r="3" />
                  <path d="M4.5 17a5.5 5.5 0 0 1 11 0" />
                </svg>
              )}
            </span>
            <span className="dashboard-user-name">Halo, {userName}</span>
            <span className="dashboard-user-chevron" aria-hidden="true">
              <svg viewBox="0 0 16 16">
                <path d="m4 6 4 4 4-4" />
              </svg>
            </span>
          </button>

          {isMenuOpen && (
            <div className="dashboard-user-dropdown" role="menu">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsMenuOpen(false);
                  if (onNavigate) {
                    onNavigate('profile');
                  } else {
                    setIsProfileOpen(true);
                  }
                }}
              >
                Lihat Profil
              </button>
              <button
                className="dashboard-user-logout"
                type="button"
                role="menuitem"
                onClick={onLogout}
              >
                Keluar
              </button>
            </div>
          )}

          {isProfileOpen && (
            <section className="dashboard-profile-card" aria-label="Profil pengguna">
              <button
                className="dashboard-profile-close"
                type="button"
                onClick={() => setIsProfileOpen(false)}
                aria-label="Tutup profil"
              >
                ×
              </button>
              <span className={`dashboard-profile-avatar${avatarUrl ? ' has-image' : ''}`} aria-hidden="true">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="" />
                ) : (
                  <svg viewBox="0 0 20 20">
                    <circle cx="10" cy="7" r="3" />
                    <path d="M4.5 17a5.5 5.5 0 0 1 11 0" />
                  </svg>
                )}
              </span>
              <strong>{user?.name || userName}</strong>
              <span>{user?.email || 'Email belum tersedia'}</span>
              <small>{user?.role || 'Pelajar'}</small>
            </section>
          )}
        </div>
      </div>
    </header>
  );
}
