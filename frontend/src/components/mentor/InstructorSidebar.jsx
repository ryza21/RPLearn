import logo from '../../assets/rplearn-logo.png';
import './InstructorSidebar.css';

const navigation = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', page: 'instructor' },
  { id: 'invitations', label: 'Undang Pelajar', icon: 'invite', page: 'invitations' },
  { id: 'materials', label: 'Materi RPL', icon: 'book', page: 'materials-admin' },
  { id: 'exam-check', label: 'Exam Check by Modul', icon: 'exam', page: 'exam-check' },
  { id: 'final-exam', label: 'Final Exam', icon: 'exam', page: 'final-exam' },
  { id: 'profile', label: 'Profil', icon: 'profile', page: 'profile' },
];

function NavigationIcon({ name }) {
  const paths = {
    dashboard: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>,
    invite: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
    book: <><path d="M4 5.5c2.8-.9 5.3-.4 8 1.4v12c-2.7-1.8-5.2-2.3-8-1.4z" /><path d="M20 5.5c-2.8-.9-5.3-.4-8 1.4v12c2.7-1.8 5.2-2.3 8-1.4z" /></>,
    exam: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 3V2h6v1m-8 8 2 2 4-4M8 16h8" /></>,
    profile: <><circle cx="12" cy="8" r="3.5" /><path d="M5 21a7 7 0 0 1 14 0" /></>,
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>;
}

export default function InstructorSidebar({ activeItem = 'dashboard', onNavigate }) {
  return (
    <aside className="instructor-sidebar">
      <a className="instructor-sidebar-brand" href="/" aria-label="RPLearn">
        <img src={logo} alt="RPLearn" />
      </a>

      <nav className="instructor-sidebar-nav" aria-label="Navigasi pengajar">
        {navigation.map((item) => (
          <button
            type="button"
            className={`instructor-nav-item${activeItem === item.id ? ' is-active' : ''}`}
            key={item.id}
            aria-current={activeItem === item.id ? 'page' : undefined}
            onClick={() => onNavigate?.(item.page)}
          >
            <NavigationIcon name={item.icon} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="instructor-sidebar-decoration" aria-hidden="true" />
    </aside>
  );
}
