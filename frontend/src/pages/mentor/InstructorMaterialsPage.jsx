import { useEffect, useState } from 'react';
import InstructorSidebar from '../../components/mentor/InstructorSidebar';
import InstructorTopbar from '../../components/mentor/InstructorTopbar';
import { api } from '../../services/api';
import './InstructorDashboardPage.css';
import './InstructorMaterialsPage.css';

export default function InstructorMaterialsPage({ initialUser, onLogout, onNavigate }) {
  const [user, setUser] = useState(initialUser || null);
  const [meetings, setMeetings] = useState([]);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [view, setView] = useState('list');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [currentMaterialsPage, setCurrentMaterialsPage] = useState(1);

  useEffect(() => {
    let isCurrent = true;

    async function loadPage() {
      const [meetingsResult, userResult] = await Promise.allSettled([
        api.getMeetings(),
        initialUser ? Promise.resolve({ data: { user: initialUser } }) : api.getMe(),
      ]);

      if (!isCurrent) return;
      if (meetingsResult.status === 'fulfilled') {
        setMeetings(meetingsResult.value?.data || []);
      } else {
        setErrorMessage(meetingsResult.reason?.message || 'Gagal memuat daftar modul.');
      }
      if (userResult.status === 'fulfilled') {
        setUser(userResult.value?.data?.user || initialUser || null);
      }
      setIsLoading(false);
    }

    loadPage();
    return () => {
      isCurrent = false;
    };
  }, [initialUser]);

  async function openDetail(meeting) {
    setErrorMessage('');
    setIsLoading(true);
    try {
      const response = await api.getMeetingDetail(meeting.meeting_number);
      const detail = response?.data;
      setSelectedMeeting(detail?.meeting
        ? {
            ...detail.meeting,
            submaterials: detail.submaterials || [],
            exam_check_id: detail.exam_check?.id || null,
            exam_check: detail.exam_check || null,
          }
        : meeting);
      setView('detail');
    } catch (error) {
      setErrorMessage(error.message || 'Gagal memuat detail modul.');
    } finally {
      setIsLoading(false);
    }
  }

  const materialsPageSize = 6;
  const materialsPageCount = Math.max(
    1,
    Math.ceil(meetings.length / materialsPageSize)
  );
  const visibleMaterialsPage = Math.min(currentMaterialsPage, materialsPageCount);
  const visibleMeetings = meetings.slice(
    (visibleMaterialsPage - 1) * materialsPageSize,
    visibleMaterialsPage * materialsPageSize
  );

  return (
    <div className="instructor-layout">
      <InstructorSidebar activeItem="materials" onNavigate={onNavigate} />
      <div className="instructor-main">
        <InstructorTopbar
          user={user}
          onLogout={onLogout}
          onNavigate={onNavigate}
          pageTitle="Daftar Modul"
        />

        <main className="instructor-content material-admin-content">
          {errorMessage && <div className="material-admin-alert" role="alert">{errorMessage}</div>}

          {view === 'list' && (
            <>
              <div className="material-admin-heading">
                <div>
                  <h1>Daftar Modul</h1>
                  <p>Tinjau materi dan aktivitas belajar yang tersedia untuk pelajar.</p>
                </div>
              </div>

              <section className="material-admin-card material-admin-list-card">
                <div className="material-admin-card-heading">
                  <h2>Modul RPL</h2>
                  <p>Materi disusun sesuai tahapan pengembangan perangkat lunak.</p>
                </div>
                {isLoading ? (
                  <div className="material-admin-empty" role="status">Memuat modul...</div>
                ) : meetings.length ? (
                  <div className="material-admin-table-wrap">
                    <table className="material-admin-table">
                      <thead>
                        <tr>
                          <th>Modul dan materi</th>
                          <th>Topik</th>
                          <th>Aktivitas</th>
                          <th>Tindakan</th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleMeetings.map((meeting) => (
                          <tr key={meeting.id || meeting.meeting_number}>
                            <td>
                              <span className="material-admin-module-link">
                                Modul {meeting.meeting_number} · {meeting.title}
                              </span>
                            </td>
                            <td>{Number(meeting.submaterials_count) || 0} topik</td>
                            <td>{meeting.exam_check_id ? '1 aktivitas' : 'Belum ada'}</td>
                            <td>
                              <button
                                type="button"
                                className="material-admin-link"
                                onClick={() => openDetail(meeting)}
                              >
                                Lihat modul
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="material-admin-empty">Belum ada modul materi.</div>
                )}
                {meetings.length > materialsPageSize && (
                  <nav className="material-admin-pagination" aria-label="Halaman daftar modul">
                    <button
                      type="button"
                      aria-label="Halaman sebelumnya"
                      onClick={() => setCurrentMaterialsPage((page) => Math.max(1, page - 1))}
                      disabled={visibleMaterialsPage === 1}
                    >
                      ‹
                    </button>
                    {Array.from({ length: materialsPageCount }, (_, index) => index + 1).map((page) => (
                      <button
                        type="button"
                        key={page}
                        aria-label={`Halaman ${page}`}
                        aria-current={page === visibleMaterialsPage ? 'page' : undefined}
                        onClick={() => setCurrentMaterialsPage(page)}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      type="button"
                      aria-label="Halaman berikutnya"
                      onClick={() =>
                        setCurrentMaterialsPage((page) =>
                          Math.min(materialsPageCount, page + 1)
                        )
                      }
                      disabled={visibleMaterialsPage === materialsPageCount}
                    >
                      ›
                    </button>
                  </nav>
                )}
              </section>
            </>
          )}

          {view === 'detail' && selectedMeeting && (
            <>
              <div className="material-admin-detail-heading">
                <button type="button" className="material-admin-back" onClick={() => setView('list')}>
                  ‹ Daftar Modul
                </button>
                <div>
                  <h1>{selectedMeeting.title}</h1>
                  <p>Modul {selectedMeeting.meeting_number} · Dasar Rekayasa Perangkat Lunak</p>
                </div>
              </div>

              <div className="material-admin-detail-grid">
                <section className="material-admin-card material-admin-detail-card">
                  <h2>Tentang modul</h2>
                  <p>{selectedMeeting.description || 'Belum ada deskripsi modul.'}</p>

                  <h3>Topik pembelajaran</h3>
                  {selectedMeeting.submaterials?.length ? (
                    <div className="material-admin-detail-topics">
                      {selectedMeeting.submaterials.map((topic) => (
                        <div
                          className="material-admin-detail-topic"
                          key={topic.id || topic.order_index}
                        >
                          <div className="material-admin-detail-topic-copy">
                            <span>{String(topic.order_index).padStart(2, '0')}</span>
                            <strong>{topic.title}</strong>
                            <small>Topik {topic.order_index}</small>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="material-admin-empty">Belum ada topik pembelajaran.</div>
                  )}

                  <div className="material-admin-exam-summary">
                    <h3>Ujian modul</h3>
                    {selectedMeeting.exam_check_id ? (
                      <div className="material-admin-exam-row">
                        <p>
                          {selectedMeeting.exam_check?.total_questions
                            ? `${selectedMeeting.exam_check.total_questions} soal · `
                            : ''}
                          {selectedMeeting.exam_check?.duration_minutes
                            ? `${selectedMeeting.exam_check.duration_minutes} menit`
                            : 'Ujian tersedia'}
                        </p>
                        <button
                          type="button"
                          className="material-admin-secondary"
                          onClick={() => onNavigate?.('exam-check')}
                        >
                          Lihat hasil ujian
                        </button>
                      </div>
                    ) : (
                      <p>Belum ada ujian untuk modul ini.</p>
                    )}
                  </div>
                </section>

                <aside className="material-admin-card material-admin-summary-card">
                  <h2>Ringkasan modul</h2>
                  <dl>
                    <div><dt>Nomor urut</dt><dd>Modul {selectedMeeting.meeting_number}</dd></div>
                    <div><dt>Materi</dt><dd>{selectedMeeting.submaterials?.length || 0} topik</dd></div>
                    <div>
                      <dt>Aktivitas</dt>
                      <dd>{selectedMeeting.exam_check_id ? '1 aktivitas' : 'Belum ada'}</dd>
                    </div>
                  </dl>
                </aside>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
