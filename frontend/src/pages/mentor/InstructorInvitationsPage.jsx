import { useEffect, useState } from 'react';
import InstructorSidebar from '../../components/mentor/InstructorSidebar';
import InstructorTopbar from '../../components/mentor/InstructorTopbar';
import { api } from '../../services/api';
import './InstructorDashboardPage.css';
import './InstructorInvitationsPage.css';

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function getStatus(status) {
  const statuses = {
    pending: { label: 'Menunggu respons', className: 'is-pending' },
    used: { label: 'Diterima', className: 'is-accepted' },
    rejected: { label: 'Ditolak', className: 'is-rejected' },
    expired: { label: 'Kedaluwarsa', className: 'is-expired' },
    revoked: { label: 'Dibatalkan', className: 'is-revoked' },
  };
  return statuses[status] || { label: status || 'Tidak diketahui', className: '' };
}

export default function InstructorInvitationsPage({ initialUser, onLogout, onNavigate }) {
  const [user, setUser] = useState(initialUser || null);
  const [invitations, setInvitations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [studentEmail, setStudentEmail] = useState('');
  const [selectedInvitation, setSelectedInvitation] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let isCurrent = true;

    async function loadPage() {
      const [invitationsResult, userResult] = await Promise.allSettled([
        api.getMentorInvitations(),
        initialUser ? Promise.resolve({ data: { user: initialUser } }) : api.getMe(),
      ]);

      if (!isCurrent) return;

      if (invitationsResult.status === 'fulfilled') {
        setInvitations(invitationsResult.value?.data || []);
      } else {
        setErrorMessage(
          invitationsResult.reason?.message || 'Gagal memuat riwayat undangan.'
        );
      }

      if (userResult.status === 'fulfilled') {
        setUser(userResult.value?.data?.user || initialUser || null);
      } else if (!initialUser) {
        setErrorMessage(userResult.reason?.message || 'Gagal memuat profil pengajar.');
      }

      setIsLoading(false);
    }

    loadPage();
    return () => {
      isCurrent = false;
    };
  }, [initialUser]);

  async function refreshInvitations() {
    const response = await api.getMentorInvitations();
    setInvitations(response?.data || []);
  }

  async function handleCreateInvitation(event) {
    event.preventDefault();
    setErrorMessage('');
    setNotice(null);
    setIsSubmitting(true);

    try {
      await api.createMentorInvitation(studentEmail.trim());
      setStudentEmail('');
      await refreshInvitations();
    } catch (error) {
      setErrorMessage(error.message || 'Gagal membuat undangan.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function openInvitation(invitationId) {
    setErrorMessage('');
    setNotice(null);
    setIsDetailLoading(true);

    try {
      const response = await api.getMentorInvitation(invitationId);
      setSelectedInvitation(response?.data || null);
    } catch (error) {
      setErrorMessage(error.message || 'Gagal memuat detail undangan.');
    } finally {
      setIsDetailLoading(false);
    }
  }

  async function handleResendInvitation() {
    if (!selectedInvitation) return;
    setErrorMessage('');
    setNotice(null);
    setIsResending(true);

    try {
      const response = await api.resendMentorInvitation(selectedInvitation.id);
      setNotice({
        type: 'success',
        title: 'Undangan terkirim ulang',
        message: response.message || `Undangan telah dikirim ulang ke ${selectedInvitation.student_email}.`,
      });
    } catch (error) {
      setErrorMessage(error.message || 'Gagal mengirim ulang undangan.');
    } finally {
      setIsResending(false);
    }
  }

  async function handleCancelInvitation() {
    if (!selectedInvitation) return;
    setErrorMessage('');
    setIsCancelling(true);

    try {
      await api.revokeMentorInvitation(selectedInvitation.id);
      const updatedInvitation = {
        ...selectedInvitation,
        status: 'revoked',
        revoked_at: new Date().toISOString(),
      };
      setSelectedInvitation(updatedInvitation);
      setIsCancelDialogOpen(false);
      setNotice({
        type: 'success',
        title: 'Undangan dibatalkan',
        message: `Undangan untuk ${selectedInvitation.student_email} sudah dibatalkan.`,
      });
      await refreshInvitations();
    } catch (error) {
      setErrorMessage(error.message || 'Gagal membatalkan undangan.');
    } finally {
      setIsCancelling(false);
    }
  }

  async function copyInvitationLink() {
    if (!notice?.invitationLink) return;
    try {
      await navigator.clipboard.writeText(notice.invitationLink);
      setNotice((current) => ({ ...current, copied: true }));
    } catch {
      setErrorMessage('Tautan tidak dapat disalin otomatis. Salin tautan dari detail undangan.');
    }
  }

  const selectedStatus = selectedInvitation
    ? getStatus(selectedInvitation.status)
    : null;

  return (
    <div className="instructor-layout">
      <InstructorSidebar activeItem="invitations" onNavigate={onNavigate} />
      <div className="instructor-main">
        <InstructorTopbar
          user={user}
          onLogout={onLogout}
          onNavigate={onNavigate}
          pageTitle="Undang Pelajar"
        />
        <main className="instructor-content invitation-content">
          {selectedInvitation ? (
            <>
              <div className="invitation-detail-heading">
                <button
                  type="button"
                  className="invitation-back-button"
                  onClick={() => {
                    setSelectedInvitation(null);
                    setErrorMessage('');
                    setNotice(null);
                  }}
                >
                  ‹ Kembali ke Undang Pelajar
                </button>
                <h1>Detail undangan</h1>
                <p>{selectedInvitation.student_email}</p>
              </div>

              {errorMessage && <div className="invitation-alert is-error" role="alert">{errorMessage}</div>}
              {notice && (
                <div className={`invitation-alert is-${notice.type}`} role="status">
                  <strong>{notice.title}</strong>
                  <span>{notice.message}</span>
                </div>
              )}

              <div className="invitation-detail-grid">
                <section className="invitation-card invitation-details-card">
                  <div className="invitation-card-title">
                    <h2>Informasi undangan</h2>
                    <span className={`invitation-status ${selectedStatus.className}`}>
                      {selectedStatus.label}
                    </span>
                  </div>
                  <dl className="invitation-information">
                    <div>
                      <dt>Email pelajar</dt>
                      <dd>{selectedInvitation.student_email || 'Tidak ditentukan'}</dd>
                    </div>
                    <div>
                      <dt>Ruang belajar</dt>
                      <dd>Dasar Rekayasa Perangkat Lunak</dd>
                    </div>
                    <div>
                      <dt>Tanggal dikirim</dt>
                      <dd>{formatDate(selectedInvitation.created_at)}</dd>
                    </div>
                  </dl>
                  <div className="invitation-status-note">
                    <strong>
                      {selectedInvitation.status === 'pending'
                        ? 'Undangan belum diterima'
                        : selectedInvitation.status === 'used'
                          ? 'Undangan sudah diterima'
                          : selectedStatus.label}
                    </strong>
                    <span>
                      {selectedInvitation.status === 'pending'
                        ? 'Kamu dapat mengirim ulang undangan ke email yang sama atau membatalkannya.'
                        : selectedInvitation.status === 'used'
                          ? `Undangan digunakan oleh ${selectedInvitation.used_by_name || selectedInvitation.used_by_email || 'pelajar'}.`
                          : `Undangan ini sudah ${selectedStatus.label.toLowerCase()}.`}
                    </span>
                  </div>
                </section>

                <aside className="invitation-card invitation-manage-card">
                  <h2>Kelola undangan</h2>
                  {selectedInvitation.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        className="invitation-primary-button"
                        onClick={handleResendInvitation}
                        disabled={isResending}
                      >
                        {isResending ? 'Mengirim...' : 'Kirim ulang undangan'}
                      </button>
                      <button
                        type="button"
                        className="invitation-danger-button"
                        onClick={() => setIsCancelDialogOpen(true)}
                      >
                        Batalkan undangan
                      </button>
                    </>
                  )}
                  {selectedInvitation.status !== 'pending' && (
                    <p className="invitation-manage-hint">Tidak ada tindakan yang tersedia untuk status ini.</p>
                  )}
                </aside>
              </div>
            </>
          ) : (
            <>
              <div className="instructor-page-heading">
                <h1>Undang Pelajar</h1>
                <p>Undang mahasiswa untuk bergabung sebagai pelajar di RPLearn.</p>
              </div>

              {errorMessage && <div className="invitation-alert is-error" role="alert">{errorMessage}</div>}
              {notice && (
                <div className={`invitation-alert is-${notice.type}`} role="status">
                  <strong>{notice.title}</strong>
                  <span>{notice.message}</span>
                  {notice.invitationLink && (
                    <button type="button" onClick={copyInvitationLink}>
                      {notice.copied ? 'Tautan disalin' : 'Salin tautan undangan'}
                    </button>
                  )}
                </div>
              )}

              <div className="invitation-compose-grid">
                <form className="invitation-card invitation-compose-card" onSubmit={handleCreateInvitation}>
                  <h2>Kirim undangan</h2>
                  <p>Undangan akan dikirim ke alamat email pelajar.</p>
                  <label htmlFor="student-invitation-email">Email pelajar</label>
                  <input
                    id="student-invitation-email"
                    type="email"
                    autoComplete="email"
                    placeholder="nama@kampus.ac.id"
                    value={studentEmail}
                    onChange={(event) => setStudentEmail(event.target.value)}
                    required
                  />
                  <label htmlFor="student-invitation-room">Ruang belajar</label>
                  <input
                    id="student-invitation-room"
                    className="invitation-room-input"
                    value="Dasar Rekayasa Perangkat Lunak"
                    readOnly
                  />
                  <button
                    type="submit"
                    className="invitation-primary-button"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Mengirim...' : 'Kirim Undangan'}
                  </button>
                </form>

                <aside className="invitation-card invitation-guide-card">
                  <h2>Cara kerja undangan</h2>
                  <ol>
                    <li><span>1</span>Masukkan alamat email pelajar yang ingin diundang.</li>
                    <li><span>2</span>Kirim undangan ke ruang belajar RPL.</li>
                    <li><span>3</span>Pantau status di riwayat undangan setelah email dikirim.</li>
                  </ol>
                </aside>
              </div>

              <section className="invitation-card invitation-history-card">
                <h2>Riwayat undangan</h2>
                <p>Pantau undangan yang menunggu respons dan yang sudah diterima.</p>
                {isLoading ? (
                  <div className="invitation-empty" role="status">Memuat riwayat undangan...</div>
                ) : invitations.length === 0 ? (
                  <div className="invitation-empty">Belum ada riwayat undangan.</div>
                ) : (
                  <div className="invitation-table-wrap">
                    <table className="invitation-table">
                      <thead>
                        <tr>
                          <th>Email pelajar</th>
                          <th>Dikirim</th>
                          <th>Status</th>
                          <th>Tindakan</th>
                        </tr>
                      </thead>
                      <tbody>
                        {invitations.map((invitation) => {
                          const status = getStatus(invitation.status);
                          return (
                            <tr key={invitation.id}>
                              <td>{invitation.student_email || 'Email belum ditentukan'}</td>
                              <td>{formatDate(invitation.created_at)}</td>
                              <td>
                                <span className={`invitation-status ${status.className}`}>
                                  {status.label}
                                </span>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  className="invitation-detail-button"
                                  onClick={() => openInvitation(invitation.id)}
                                  disabled={isDetailLoading}
                                >
                                  {isDetailLoading ? 'Memuat...' : 'Lihat detail'}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}
        </main>
      </div>

      {isCancelDialogOpen && selectedInvitation && (
        <div
          className="invitation-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isCancelling) {
              setIsCancelDialogOpen(false);
            }
          }}
        >
          <section
            className="invitation-confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-invitation-title"
          >
            <h2 id="cancel-invitation-title">Batalkan undangan?</h2>
            <p>Undangan untuk {selectedInvitation.student_email} akan dibatalkan.</p>
            <div className="invitation-confirm-warning">
              <strong>Perlu diperhatikan</strong>
              <span>Tautan undangan lama tidak dapat digunakan setelah dibatalkan. Kamu tetap dapat membuat undangan baru.</span>
            </div>
            <div className="invitation-confirm-actions">
              <button
                type="button"
                className="invitation-secondary-button"
                onClick={() => setIsCancelDialogOpen(false)}
                disabled={isCancelling}
              >
                Kembali
              </button>
              <button
                type="button"
                className="invitation-danger-button"
                onClick={handleCancelInvitation}
                disabled={isCancelling}
              >
                {isCancelling ? 'Membatalkan...' : 'Batalkan undangan'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
