import { useEffect, useState } from 'react';
import ChatbotLauncher from '../../components/pelajar/dashboard/ChatbotLauncher';
import Sidebar from '../../components/pelajar/Sidebar';
import Topbar from '../../components/pelajar/Topbar';
import { api } from '../../services/api';
import './DashboardPage.css';
import './StudentInvitationsPage.css';

function InvitationIcon({ name = 'mail' }) {
  if (name === 'info') {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="7" />
        <path d="M10 9v4m0-7h.01" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <rect x="2.5" y="4" width="15" height="12" rx="2" />
      <path d="m3.5 5.5 6.5 5 6.5-5" />
    </svg>
  );
}

export default function StudentInvitationsPage({ onLogout, onNavigate }) {
  const [user, setUser] = useState(null);
  const [invitations, setInvitations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeInvitationId, setActiveInvitationId] = useState(null);
  const [studentType, setStudentType] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');
  const [backendOnline, setBackendOnline] = useState(false);

  useEffect(() => {
    let isCurrent = true;

    async function loadPage() {
      const [invitationsResult, userResult, healthResult] = await Promise.allSettled([
        api.getStudentInvitations(),
        api.getMe(),
        api.getHealth(),
      ]);

      if (!isCurrent) return;

      let loadError = '';
      if (invitationsResult.status === 'fulfilled') {
        const data = invitationsResult.value?.data;
        if (Array.isArray(data)) {
          setInvitations(data);
        } else {
          loadError = 'Format data undangan tidak sesuai.';
        }
      } else {
        loadError = invitationsResult.reason?.message || 'Gagal memuat undangan masuk.';
      }

      if (userResult.status === 'fulfilled') {
        setUser(userResult.value?.data?.user || null);
      } else if (!loadError) {
        loadError = userResult.reason?.message || 'Gagal memuat profil Pelajar.';
      }

      setErrorMessage(loadError);
      setBackendOnline(healthResult.status === 'fulfilled');
      setIsLoading(false);
    }

    loadPage();
    return () => {
      isCurrent = false;
    };
  }, []);

  async function respondToInvitation(invitation, action) {
    setActiveInvitationId(invitation.id);
    setErrorMessage('');
    setNotice('');

    try {
      const response = await api.respondToStudentInvitation(
        invitation.id,
        action,
        studentType
      );
      setInvitations((current) => current
        .filter((item) => item.id !== invitation.id)
        .map((item) => (action === 'accept'
          ? {
            ...item,
            has_student_profile: true,
            student_type: studentType || item.student_type,
          }
          : item)));
      setNotice(response.message || (
        action === 'accept' ? 'Undangan berhasil diterima.' : 'Undangan berhasil ditolak.'
      ));
    } catch (error) {
      setErrorMessage(error.message || 'Gagal memperbarui undangan.');
    } finally {
      setActiveInvitationId(null);
    }
  }

  const pendingCount = invitations.length;
  const needsStudentProfile = invitations.some((invitation) => !invitation.has_student_profile);
  const userName = user?.name || user?.full_name || 'Pelajar';

  return (
    <div className="dashboard-shell student-invitations-shell">
      <Sidebar activePage="student-invitations" onNavigate={onNavigate} />

      <div className="dashboard-main student-invitations-main">
        <Topbar
          user={user}
          userName={userName}
          searchTerm=""
          onSearch={() => {}}
          onLogout={onLogout}
          onNavigate={onNavigate}
        />

        <main className="student-invitations-content">
          <header className="student-invitations-heading">
            <h1>Undangan</h1>
            <p>Tinjau dan konfirmasi undangan yang dikirim oleh mentor.</p>
          </header>

          {errorMessage && (
            <div className="dashboard-error student-invitations-error" role="alert">
              <span aria-hidden="true">!</span>
              <p>{errorMessage}</p>
            </div>
          )}

          {notice && (
            <div className="student-invitations-notice" role="status">
              {notice}
            </div>
          )}

          <div className="student-invitations-layout">
            <section className="student-invitation-inbox">
              <header className="student-invitation-inbox-heading">
                <h2>Undangan Masuk</h2>
                <p>{pendingCount} undangan menunggu konfirmasi.</p>
              </header>

              {needsStudentProfile && !isLoading && (
                <div className="student-invitation-profile-setup">
                  <label htmlFor="student-invitation-type">Lengkapi profil Pelajar</label>
                  <p>Pilih jenis Pelajar agar profil Anda dapat dibuat sebelum menerima undangan.</p>
                  <select
                    id="student-invitation-type"
                    value={studentType}
                    disabled={activeInvitationId !== null}
                    onChange={(event) => setStudentType(event.target.value)}
                  >
                    <option value="">Pilih jenis Pelajar</option>
                    <option value="school">Siswa SMA/SMK</option>
                    <option value="university">Mahasiswa</option>
                  </select>
                </div>
              )}

              {isLoading ? (
                <div className="student-invitation-state" role="status">
                  Memuat undangan...
                </div>
              ) : pendingCount ? (
                <div className="student-invitation-list">
                  {invitations.map((invitation) => (
                    <article className="student-invitation-item" key={invitation.id}>
                      <span className="student-invitation-icon">
                        <InvitationIcon />
                      </span>
                      <h3>Undangan bergabung ke ruang belajar</h3>
                      <p>
                        Dari <strong>{invitation.mentor_name || 'Mentor RPLearn'}</strong>
                      </p>
                      {invitation.institution_name && (
                        <span className="student-invitation-institution">
                          {invitation.institution_name}
                        </span>
                      )}
                      <div className="student-invitation-actions">
                        <button
                          className="student-invitation-button is-secondary"
                          type="button"
                          disabled={activeInvitationId !== null}
                          onClick={() => respondToInvitation(invitation, 'reject')}
                        >
                          {activeInvitationId === invitation.id ? 'Memproses...' : 'Tolak'}
                        </button>
                        <button
                          className="student-invitation-button is-primary"
                          type="button"
                          disabled={activeInvitationId !== null || (
                            !invitation.has_student_profile && !studentType
                          )}
                          onClick={() => respondToInvitation(invitation, 'accept')}
                        >
                          {activeInvitationId === invitation.id ? 'Memproses...' : 'Terima Undangan'}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="student-invitation-empty">
                  <span className="student-invitation-empty-icon">
                    <InvitationIcon />
                  </span>
                  <h3>Belum ada undangan</h3>
                  <p>Undangan dari mentor akan muncul di sini.</p>
                </div>
              )}
            </section>

            <aside className="student-invitation-guide">
              <h2><InvitationIcon name="info" /> Cara konfirmasi</h2>
              <ol>
                <li><span>1</span><p>Periksa siapa yang mengirim undangan.</p></li>
                <li><span>2</span><p>Pilih Terima Undangan untuk bergabung ke ruang belajar.</p></li>
                <li><span>3</span><p>Jika tidak ingin bergabung, pilih Tolak.</p></li>
              </ol>
            </aside>
          </div>
        </main>
      </div>

      <ChatbotLauncher isDbConnected={backendOnline} />
    </div>
  );
}
