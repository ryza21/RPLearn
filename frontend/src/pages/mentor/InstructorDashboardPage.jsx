import { useEffect, useState } from 'react';
import InstructorSidebar from '../../components/mentor/InstructorSidebar';
import InstructorTopbar from '../../components/mentor/InstructorTopbar';
import { api } from '../../services/api';
import './InstructorDashboardPage.css';

function formatProgress(value) {
  const progress = Number(value);
  return Number.isFinite(progress) ? Math.min(100, Math.max(0, progress)) : 0;
}

export default function InstructorDashboardPage({ initialUser, onLogout, onNavigate }) {
  const [user, setUser] = useState(initialUser || null);
  const [dashboard, setDashboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [currentModulePage, setCurrentModulePage] = useState(1);

  useEffect(() => {
    let isCurrent = true;

    async function loadDashboard() {
      const [dashboardResult, userResult] = await Promise.allSettled([
        api.getInstructorDashboard(),
        initialUser ? Promise.resolve({ data: { user: initialUser } }) : api.getMe(),
      ]);

      if (!isCurrent) return;

      if (dashboardResult.status === 'fulfilled') {
        setDashboard(dashboardResult.value?.data || null);
      } else {
        setErrorMessage(
          dashboardResult.reason?.message || 'Gagal memuat ringkasan instructor.'
        );
      }

      if (userResult.status === 'fulfilled') {
        setUser(userResult.value?.data?.user || initialUser || null);
      } else if (!initialUser) {
        setErrorMessage(
          userResult.reason?.message || 'Gagal memuat profil instructor.'
        );
      }

      setIsLoading(false);
    }

    loadDashboard();

    return () => {
      isCurrent = false;
    };
  }, [initialUser]);

  const students = dashboard?.students_summary || {};
  const invitations = dashboard?.invitations_summary || {};
  const finalExam = dashboard?.final_exam_summary || {};
  const moduleProgress = dashboard?.module_progress || [];
  const modulePageCount = Math.max(1, Math.ceil(moduleProgress.length / 6));
  const visibleModulePage = Math.min(currentModulePage, modulePageCount);
  const visibleModules = moduleProgress.slice(
    (visibleModulePage - 1) * 6,
    visibleModulePage * 6
  );

  return (
    <div className="instructor-layout">
      <InstructorSidebar activeItem="dashboard" onNavigate={onNavigate} />

      <div className="instructor-main">
        <InstructorTopbar
          user={user}
          onLogout={onLogout}
          onNavigate={onNavigate}
          pageTitle="Dashboard"
        />

        <main className="instructor-content">
          <div className="instructor-page-heading">
            <h1>Dashboard</h1>
            <p>Pantau perkembangan belajar dan hasil ujian pelajar bimbingan Anda.</p>
          </div>

          {errorMessage && (
            <div className="instructor-error" role="status">{errorMessage}</div>
          )}

          <section className="instructor-stats" aria-label="Ringkasan pengajar">
            <article className="instructor-stat-card">
              <span>Pelajar aktif</span>
              <strong>{isLoading ? '—' : Number(students.active_students) || 0}</strong>
              <small>Terdaftar di ruang belajar RPL</small>
            </article>
            <article className="instructor-stat-card">
              <span>Undangan tertunda</span>
              <strong>{isLoading ? '—' : Number(invitations.active_invitations) || 0}</strong>
              <small>Menunggu respons pelajar</small>
            </article>
            <article className="instructor-stat-card">
              <span>Final Exam selesai</span>
              <strong>
                {isLoading
                  ? '—'
                  : `${Number(finalExam.completed_students) || 0} / ${Number(finalExam.total_students) || 0}`}
              </strong>
              <small>Pelajar sudah mengerjakan</small>
            </article>
          </section>

          <div className="instructor-dashboard-grid">
            <section className="instructor-module-panel">
              <header className="instructor-section-heading">
                <h2>Progres Modul</h2>
                <p>Jumlah pelajar yang sudah menyelesaikan tiap modul.</p>
              </header>

              {isLoading ? (
                <p className="instructor-empty" role="status">Memuat progres modul...</p>
              ) : moduleProgress.length ? (
                <div className="instructor-module-list">
                  {visibleModules.map((module) => {
                    const progress = formatProgress(module.average_progress_percentage);
                    return (
                      <article key={module.meeting_number}>
                        <div className="instructor-module-label">
                          <strong>
                            Modul {module.meeting_number} - {module.title}
                          </strong>
                          <span>
                            {Number(module.completed_students) || 0} / {Number(module.assigned_students) || 0}
                          </span>
                        </div>
                        <div
                          className="instructor-progress-track"
                          role="progressbar"
                          aria-label={`Rata-rata progres Modul ${module.meeting_number}`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={progress}
                        >
                          <span style={{ width: `${progress}%` }} />
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <p className="instructor-empty">
                  Belum ada pelajar terhubung untuk menampilkan progres modul.
                </p>
              )}
              {moduleProgress.length > 6 && (
                <nav className="instructor-module-pagination" aria-label="Halaman progres modul">
                  <button
                    type="button"
                    aria-label="Halaman sebelumnya"
                    onClick={() => setCurrentModulePage((page) => Math.max(1, page - 1))}
                    disabled={visibleModulePage === 1}
                  >
                    ‹
                  </button>
                  {Array.from({ length: modulePageCount }, (_, index) => index + 1).map((page) => (
                    <button
                      type="button"
                      key={page}
                      aria-label={`Halaman ${page}`}
                      aria-current={page === visibleModulePage ? 'page' : undefined}
                      onClick={() => setCurrentModulePage(page)}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    type="button"
                    aria-label="Halaman berikutnya"
                    onClick={() => setCurrentModulePage((page) =>
                      Math.min(modulePageCount, page + 1)
                    )}
                    disabled={visibleModulePage === modulePageCount}
                  >
                    ›
                  </button>
                </nav>
              )}
            </section>

            <aside className="instructor-quick-panel">
              <h2>Akses Cepat</h2>
              <p>Buka halaman yang sering digunakan.</p>
              <button type="button" onClick={() => onNavigate?.('invitations')}>
                <span className="instructor-quick-icon" aria-hidden="true">＋</span>
                <span><strong>Undang Pelajar</strong><small>Buat undangan belajar baru</small></span>
                <i aria-hidden="true">›</i>
              </button>
              <button type="button" disabled title="Halaman daftar materi belum tersedia">
                <span className="instructor-quick-icon" aria-hidden="true">▤</span>
                <span><strong>Daftar Modul</strong><small>Lihat seluruh materi RPL</small></span>
                <i aria-hidden="true">›</i>
              </button>
              <button type="button" onClick={() => onNavigate?.('exam-check')}>
                <span className="instructor-quick-icon" aria-hidden="true">✓</span>
                <span><strong>Exam Check</strong><small>Pantau hasil latihan modul</small></span>
                <i aria-hidden="true">›</i>
              </button>
              <button type="button" onClick={() => onNavigate?.('final-exam')}>
                <span className="instructor-quick-icon" aria-hidden="true">★</span>
                <span><strong>Final Exam</strong><small>Lihat ringkasan hasil akhir</small></span>
                <i aria-hidden="true">›</i>
              </button>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}
