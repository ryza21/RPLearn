import { useEffect, useState } from 'react';
import DashboardPage from './pages/pelajar/DashboardPage';
import ExamPage from './pages/pelajar/ExamPage';
import LoginPage from './pages/login/LoginPage';
import InstructorDashboardPage from './pages/mentor/InstructorDashboardPage';
import InstructorInvitationsPage from './pages/mentor/InstructorInvitationsPage';
import InstructorMaterialsPage from './pages/mentor/InstructorMaterialsPage';
import InstructorExamPage from './pages/mentor/InstructorExamPage';
import InstructorProfilePage from './pages/mentor/InstructorProfilePage';
import MaterialsPage from './pages/pelajar/MaterialsPage';
import ProfilePage from './pages/pelajar/ProfilePage';
import StudentInvitationsPage from './pages/pelajar/StudentInvitationsPage';
import RegistrationPage from './pages/regis/RegistrationPage';

const CURRENT_PAGE_KEY = 'rplearn_current_page';
const AUTHENTICATED_PAGES = new Set([
  'dashboard',
  'instructor',
  'invitations',
  'materials-admin',
  'exam-check',
  'final-exam',
  'materials',
  'exams',
  'profile',
  'student-invitations',
]);
const INSTRUCTOR_ROLES = new Set(['instructor', 'mentor']);

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => Boolean(sessionStorage.getItem('rplearn_token'))
  );
  const [currentPage, setCurrentPage] = useState(() => {
    if (!sessionStorage.getItem('rplearn_token')) {
      const currentPath = window.location.pathname.replace(/\/+$/, '');
      return currentPath.endsWith('/register/student') ? 'register' : 'login';
    }

    if (INSTRUCTOR_ROLES.has(sessionStorage.getItem('rplearn_role'))) return 'instructor';
    const savedPage = sessionStorage.getItem(CURRENT_PAGE_KEY);
    return AUTHENTICATED_PAGES.has(savedPage) ? savedPage : 'dashboard';
  });
  const [authenticatedUser, setAuthenticatedUser] = useState(null);
  const [previousPage, setPreviousPage] = useState(null);
  const [pendingMeetingNumber, setPendingMeetingNumber] = useState(null);
  const [pendingExamMeetingNumber, setPendingExamMeetingNumber] = useState(null);

  useEffect(() => {
    localStorage.removeItem('rplearn_token');
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      sessionStorage.setItem(CURRENT_PAGE_KEY, currentPage);
    } else {
      sessionStorage.removeItem(CURRENT_PAGE_KEY);
    }
  }, [isAuthenticated, currentPage]);

  const handleLogout = () => {
    localStorage.removeItem('rplearn_token');
    sessionStorage.removeItem('rplearn_token');
    sessionStorage.removeItem('rplearn_role');
    setPendingMeetingNumber(null);
    setPendingExamMeetingNumber(null);
    setAuthenticatedUser(null);
    setIsAuthenticated(false);
    setCurrentPage('login');
  };

  const handleAuthenticated = (user) => {
    const role = user?.role || '';
    if (role) sessionStorage.setItem('rplearn_role', role);
    else sessionStorage.removeItem('rplearn_role');
    setAuthenticatedUser(user || null);
    setIsAuthenticated(true);
    setCurrentPage(INSTRUCTOR_ROLES.has(role) ? 'instructor' : 'dashboard');
  };

  const handleNavigate = (page, context) => {
    if (page === 'materials' && context?.meetingNumber != null) {
      setPendingMeetingNumber(context.meetingNumber);
    } else if (page !== 'materials') {
      setPendingMeetingNumber(null);
    }

    if (page === 'exams' && context?.meetingNumber != null) {
      setPendingExamMeetingNumber(context.meetingNumber);
    } else if (page !== 'exams') {
      setPendingExamMeetingNumber(null);
    }

    if (page !== currentPage) {
      setPreviousPage(currentPage);
      setCurrentPage(page);
    }
  };

  const handleBackFromProfile = () => {
    const page = AUTHENTICATED_PAGES.has(previousPage) && previousPage !== 'profile'
      ? previousPage
      : 'dashboard';
    setCurrentPage(page);
  };

  const handleOpenRecentModule = (meetingNumber) => {
    setPendingMeetingNumber(meetingNumber);
    handleNavigate('materials');
  };

  const handleInitialMeetingHandled = () => {
    setPendingMeetingNumber(null);
  };

  const handleInitialExamHandled = () => {
    setPendingExamMeetingNumber(null);
  };

  if (!isAuthenticated) {
    if (currentPage === 'register') {
      return (
        <RegistrationPage
          onAuthenticated={handleAuthenticated}
          onLoginClick={() => setCurrentPage('login')}
          invitationCode={new URLSearchParams(window.location.search).get('code') || ''}
        />
      );
    }

    return (
      <LoginPage
        onAuthenticated={handleAuthenticated}
        onRegisterClick={() => setCurrentPage('register')}
      />
    );
  }

  if (currentPage === 'materials') {
    return (
      <MaterialsPage
        onLogout={handleLogout}
        onNavigate={handleNavigate}
        initialMeetingNumber={pendingMeetingNumber}
        onInitialMeetingHandled={handleInitialMeetingHandled}
      />
    );
  }

  if (currentPage === 'exams') {
    return (
      <ExamPage
        onLogout={handleLogout}
        onNavigate={handleNavigate}
        initialMeetingNumber={pendingExamMeetingNumber}
        onInitialExamHandled={handleInitialExamHandled}
      />
    );
  }

  if (currentPage === 'student-invitations') {
    return (
      <StudentInvitationsPage
        onLogout={handleLogout}
        onNavigate={handleNavigate}
      />
    );
  }

  if (currentPage === 'instructor') {
    return (
      <InstructorDashboardPage
        initialUser={authenticatedUser}
        onLogout={handleLogout}
        onNavigate={handleNavigate}
      />
    );
  }

  if (currentPage === 'invitations') {
    return (
      <InstructorInvitationsPage
        initialUser={authenticatedUser}
        onLogout={handleLogout}
        onNavigate={handleNavigate}
      />
    );
  }

  if (currentPage === 'materials-admin') {
    return (
      <InstructorMaterialsPage
        initialUser={authenticatedUser}
        onLogout={handleLogout}
        onNavigate={handleNavigate}
      />
    );
  }

  if (currentPage === 'exam-check' || currentPage === 'final-exam') {
    return (
      <InstructorExamPage
        initialUser={authenticatedUser}
        onLogout={handleLogout}
        onNavigate={handleNavigate}
        kind={currentPage}
      />
    );
  }

  if (currentPage === 'profile') {
    if (INSTRUCTOR_ROLES.has(authenticatedUser?.role || sessionStorage.getItem('rplearn_role'))) {
      return (
        <InstructorProfilePage
          initialUser={authenticatedUser}
          onLogout={handleLogout}
          onNavigate={handleNavigate}
        />
      );
    }

    return (
      <ProfilePage
        onLogout={handleLogout}
        onNavigate={handleNavigate}
        onBack={handleBackFromProfile}
      />
    );
  }

  return (
    <DashboardPage
      onLogout={handleLogout}
      onNavigate={handleNavigate}
      onOpenRecentModule={handleOpenRecentModule}
    />
  );
}
