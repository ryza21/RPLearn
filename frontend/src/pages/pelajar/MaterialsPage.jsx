import { useEffect, useMemo, useRef, useState } from 'react';
import ChatbotLauncher from '../../components/pelajar/dashboard/ChatbotLauncher';
import Sidebar from '../../components/pelajar/Sidebar';
import Topbar from '../../components/pelajar/Topbar';
import learningMascot from '../../assets/graduate-ant-mascot.png';
import { api } from '../../services/api';
import ModuleContent from '../../components/pelajar/materials/ModuleContent.jsx';
import './DashboardPage.css';
import './MaterialsPage.css';

function getMeetingProgress(meeting) {
  const total = Number(meeting.submaterials_count) || 0;
  const completed = Number(meeting.completed_submaterials_count) || 0;

  if (total === 0) return meeting.is_completed ? 100 : 0;
  return Math.min(100, Math.round((completed / total) * 100));
}

function MaterialsPageIcon({ name }) {
  if (name === 'book') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4.5 5.5c2.8-.9 5.3-.4 7.5 1.4v12c-2.2-1.8-4.7-2.3-7.5-1.4z" />
        <path d="M19.5 5.5c-2.8-.9-5.3-.4-7.5 1.4v12c2.2-1.8 4.7-2.3 7.5-1.4z" />
      </svg>
    );
  }

  if (name === 'check') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m5 12.5 4.3 4.2L19 7" />
      </svg>
    );
  }

  if (name === 'task' || name === 'status') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="5" y="4.5" width="14" height="16" rx="2.5" />
        <path d="M9 4.5v-2h6v2M8.5 12l2.2 2.2 4.8-5M8.5 17h7" />
      </svg>
    );
  }

  if (name === 'document') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 3.5h7l4 4v13H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z" />
        <path d="M14 3.5v4h4M9 12h6M9 15h6" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.5v2M12 18.5v2M4.5 11.5h2M17.5 11.5h2M6.7 6.2l1.4 1.4M15.9 15.4l1.4 1.4" />
      <path d="M12 7.5a4 4 0 0 0-2.5 7.1c.7.5.9 1.1.9 1.9h3.2c0-.8.2-1.4.9-1.9A4 4 0 0 0 12 7.5Z" />
      <path d="M10.5 19h3" />
    </svg>
  );
}

export default function MaterialsPage({
  onLogout,
  onNavigate,
  initialMeetingNumber,
  onInitialMeetingHandled,
}) {
  const initialMeetingNumberRef = useRef(initialMeetingNumber);
  const onInitialMeetingHandledRef = useRef(onInitialMeetingHandled);
  const [meetings, setMeetings] = useState([]);
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [backendOnline, setBackendOnline] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [meetingDetail, setMeetingDetail] = useState(null);
  const [activeSubmaterialId, setActiveSubmaterialId] = useState(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [isCompletingSubmaterial, setIsCompletingSubmaterial] = useState(false);
  const [currentModulePage, setCurrentModulePage] = useState(1);

  const MODULES_PER_PAGE = 4;

  useEffect(() => {
    let isCurrent = true;

    async function loadMaterials() {
      const [healthResult, meetingsResult, dashboardResult] = await Promise.allSettled([
        api.getHealth(),
        api.getMeetings(),
        api.getDashboardSummary(),
      ]);

      if (!isCurrent) return;

      setBackendOnline(healthResult.status === 'fulfilled');
      if (meetingsResult.status === 'fulfilled') {
        const response = meetingsResult.value;
        if (Array.isArray(response?.data)) {
          setMeetings(response.data);
          setErrorMessage('');
          if (initialMeetingNumberRef.current != null) {
            const initialMeeting = response.data.find(
              (meeting) =>
                Number(meeting.meeting_number) === Number(initialMeetingNumberRef.current)
            );
            if (initialMeeting) {
              openMeeting(initialMeeting);
            } else {
              setErrorMessage(`Modul ${initialMeetingNumberRef.current} tidak ditemukan.`);
            }
          }
        } else {
          setMeetings([]);
          setErrorMessage('Format data materi tidak sesuai.');
        }
      } else {
        setMeetings([]);
        setErrorMessage(meetingsResult.reason?.message || 'Gagal memuat daftar materi.');
      }

      if (dashboardResult.status === 'fulfilled') {
        setUser(dashboardResult.value?.data?.user || null);
      }

      if (initialMeetingNumberRef.current != null) {
        onInitialMeetingHandledRef.current?.();
      }
      setIsLoading(false);
    }

    loadMaterials();

    return () => {
      isCurrent = false;
    };
  }, []);

  const filteredMeetings = useMemo(() => {
    const query = searchTerm.trim().toLocaleLowerCase('id');
    if (!query) return meetings;

    return meetings.filter((meeting) =>
      `${meeting.meeting_number} ${meeting.title || ''} ${meeting.description || ''}`
        .toLocaleLowerCase('id')
        .includes(query)
    );
  }, [meetings, searchTerm]);

  const modulePageCount = Math.max(1, Math.ceil(filteredMeetings.length / MODULES_PER_PAGE));
  const displayedModulePage = Math.min(currentModulePage, modulePageCount);
  const paginatedMeetings = filteredMeetings.slice(
    (displayedModulePage - 1) * MODULES_PER_PAGE,
    displayedModulePage * MODULES_PER_PAGE
  );

  const completedMeetings = meetings.filter(
    (meeting) => meeting.is_completed || getMeetingProgress(meeting) === 100
  ).length;
  const inProgressMeetings = meetings.filter((meeting) => {
    const meetingProgress = getMeetingProgress(meeting);
    return !meeting.is_completed && meetingProgress > 0 && meetingProgress < 100;
  }).length;
  const notStartedMeetings = meetings.length - completedMeetings - inProgressMeetings;
  const progress = meetings.length
    ? Math.round((completedMeetings / meetings.length) * 100)
    : 0;
  const userName = user?.name?.split(' ')[0] || 'Pelajar';
  async function openMeeting(meeting) {
    setSelectedMeeting(meeting);
    setMeetingDetail(null);
    setActiveSubmaterialId(null);
    setIsDetailLoading(true);

    try {
      const response = await api.getMeetingDetail(meeting.meeting_number);
      const detail = response?.data || null;
      setMeetingDetail(detail);
      setActiveSubmaterialId(detail?.submaterials?.[0]?.id || null);
    } catch (error) {
      setErrorMessage(error.message || 'Gagal memuat detail materi.');
    } finally {
      setIsDetailLoading(false);
    }
  }

  function closeDetail() {
    setSelectedMeeting(null);
    setMeetingDetail(null);
    setActiveSubmaterialId(null);
  }

  async function selectSubmaterial(submaterial) {
    setActiveSubmaterialId(submaterial.id);
  }

  function goToPreviousSubmaterial() {
    const activeIndex = submaterials.findIndex((item) => item.id === activeSubmaterialId);
    if (activeIndex > 0) setActiveSubmaterialId(submaterials[activeIndex - 1].id);
  }

  function goToNextSubmaterial() {
    const activeIndex = submaterials.findIndex((item) => item.id === activeSubmaterialId);
    if (activeIndex >= 0 && activeIndex < submaterials.length - 1) {
      setActiveSubmaterialId(submaterials[activeIndex + 1].id);
    }
  }

  async function completeActiveSubmaterial() {
    if (!activeSubmaterialId) return false;
    const alreadyCompleted = activeSubmaterial?.is_completed;
    setIsCompletingSubmaterial(true);

    try {
      await api.markProgress(activeSubmaterialId);
      setMeetingDetail((current) => {
        if (!current) return current;
        return {
          ...current,
          submaterials: current.submaterials.map((item) =>
            item.id === activeSubmaterialId ? { ...item, is_completed: true } : item
          ),
        };
      });
      setMeetings((current) =>
        current.map((meeting) => {
          if (meeting.meeting_number !== selectedMeeting?.meeting_number) return meeting;
          const nextCompleted = Number(meeting.completed_submaterials_count || 0) + 1;
          const total = Number(meeting.submaterials_count || 0);
          if (alreadyCompleted) return meeting;
          return {
            ...meeting,
            completed_submaterials_count: Math.min(nextCompleted, total),
            is_completed: total > 0 && nextCompleted >= total,
          };
        })
      );
      return true;
    } catch (error) {
      setErrorMessage(error.message || 'Gagal menyimpan progres.');
      return false;
    } finally {
      setIsCompletingSubmaterial(false);
    }
  }

  async function handleContinueSubmaterial() {
    const isLastSubmaterial = activeSubmaterialIndex >= submaterials.length - 1;
    if (!await completeActiveSubmaterial()) return;

    if (!isLastSubmaterial) {
      goToNextSubmaterial();
    } else if (meetingDetail?.exam_check) {
      onNavigate?.('exams', { meetingNumber: selectedMeeting.meeting_number });
    }
  }

  const activeSubmaterial = meetingDetail?.submaterials?.find(
    (item) => item.id === activeSubmaterialId
  ) || meetingDetail?.submaterials?.[0];
  const submaterials = meetingDetail?.submaterials || [];
  const hasSubmaterials = submaterials.length > 0;
  const activeSubmaterialIndex = submaterials.findIndex(
    (item) => item.id === activeSubmaterialId
  );
  const activeSubmaterialPosition = Math.max(activeSubmaterialIndex, 0);
  const completedSubmaterials = submaterials.filter((item) => item.is_completed).length;
  const allSubmaterialsCompleted =
    submaterials.length > 0 && completedSubmaterials === submaterials.length;
  const isExerciseAvailable =
    Boolean(meetingDetail?.exam_check) && allSubmaterialsCompleted;
  const detailProgress = submaterials.length
    ? Math.round((completedSubmaterials / submaterials.length) * 100)
    : 0;

  if (selectedMeeting) {
    return (
      <div className="dashboard-shell materials-shell materials-detail-shell">
        <Sidebar
          activePage="materials"
          onNavigate={(page) => {
            closeDetail();
            onNavigate?.(page);
          }}
        />

        <div className="dashboard-main materials-main">
          <Topbar
            user={user}
            userName={userName}
            searchTerm={searchTerm}
            onSearch={setSearchTerm}
            onLogout={onLogout}
            onNavigate={onNavigate}
            searchPlaceholder="Cari materi, modul, atau topik..."
          />

          <main className="materials-detail-content">
            <nav className="materials-breadcrumb" aria-label="Breadcrumb">
              <button type="button" onClick={() => onNavigate?.('dashboard')}>⌂</button>
              <span>›</span>
              <button type="button" onClick={closeDetail}>Materi RPL</button>
              <span>›</span>
              <strong>
                {selectedMeeting.meeting_number}.{activeSubmaterial?.order_index || 1}{' '}
                {activeSubmaterial?.title || meetingDetail?.title}
              </strong>
            </nav>

            {errorMessage && (
              <div className="dashboard-error materials-error" role="status">
                <span aria-hidden="true">!</span>
                <p>{errorMessage}</p>
              </div>
            )}

            {isDetailLoading ? (
              <div className="materials-detail-loading">Memuat detail materi...</div>
            ) : meetingDetail ? (
              <div className="materials-detail-grid">
                <section className="materials-detail-main">
                  <header className="materials-detail-heading">
                    <span className="materials-detail-number">
                      {selectedMeeting.meeting_number}
                      {hasSubmaterials && `.${activeSubmaterial?.order_index || 1}`}
                    </span>
                    <div className="materials-detail-heading-copy">
                      <h1>{meetingDetail.title}</h1>
                      <p>
                        Modul {selectedMeeting.meeting_number} · {submaterials.length} topik ·{' '}
                        {meetingDetail.exam_check ? 1 : 0} aktivitas
                      </p>
                    </div>
                    {activeSubmaterial?.is_completed && (
                      <span className="materials-detail-complete">✓ Selesai</span>
                    )}
                  </header>

                  <article className="materials-detail-card">
                    <header className="materials-content-tabs">
                      <span className="materials-content-tab">
                        <MaterialsPageIcon name="book" />
                        Materi
                      </span>
                      {hasSubmaterials && (
                        <div className="materials-content-pagination">
                          <span className="materials-detail-sublist-label">
                            {activeSubmaterial?.order_index || 1} / {submaterials.length}
                          </span>
                          <button
                            type="button"
                            aria-label="Submateri sebelumnya"
                            disabled={activeSubmaterialPosition === 0}
                            onClick={goToPreviousSubmaterial}
                          >
                            ‹
                          </button>
                          <button
                            type="button"
                            aria-label="Submateri berikutnya"
                            disabled={activeSubmaterialPosition >= submaterials.length - 1}
                            onClick={goToNextSubmaterial}
                          >
                            ›
                          </button>
                        </div>
                      )}
                    </header>

                    <div className="materials-detail-copy">
                      {activeSubmaterial ? (
                        <>
                          <h2>{activeSubmaterial.title}</h2>
                          <ModuleContent
                            meetingNumber={selectedMeeting.meeting_number}
                            submaterialOrderIndex={activeSubmaterial.order_index}
                            submaterialTitle={activeSubmaterial.title}
                            content={activeSubmaterial.content}
                          />
                        </>
                      ) : (
                        <>
                          <h2>Belum ada materi</h2>
                          <p>Tambahkan judul dan isi materi melalui database.</p>
                        </>
                      )}
                    </div>

                    <footer className="materials-detail-actions">
                      {hasSubmaterials ? (
                        <>
                          <button type="button" onClick={goToPreviousSubmaterial} className="materials-detail-back"
                            disabled={activeSubmaterialIndex <= 0}>
                            ← Sebelumnya
                          </button>
                          <button
                            type="button"
                            onClick={handleContinueSubmaterial}
                            className="materials-detail-next"
                            disabled={isCompletingSubmaterial}
                          >
                            {activeSubmaterialIndex >= submaterials.length - 1
                              ? meetingDetail.exam_check ? 'Lanjutkan latihan' : 'Selesai'
                              : 'Selanjutnya'} →
                          </button>
                        </>
                      ) : (
                        <p>Progres akan tersedia setelah materi ditambahkan.</p>
                      )}
                    </footer>
                  </article>
                </section>

                <aside className="materials-detail-aside">
                  <section className="materials-detail-module-card">
                    <h2>Modul {selectedMeeting.meeting_number}</h2>
                    <p>{meetingDetail.title}</p>
                    <div className="materials-detail-module-progress">
                      <span style={{ width: `${detailProgress}%` }} />
                    </div>
                    <b>{detailProgress}%</b>
                  </section>

                  <section className="materials-detail-sublist">
                    {hasSubmaterials ? submaterials.map((submaterial) => (
                      <button
                        type="button"
                        key={submaterial.id}
                        className={submaterial.id === activeSubmaterialId ? 'is-active' : ''}
                        onClick={() => selectSubmaterial(submaterial)}
                      >
                        <span className="materials-sublist-icon">
                          <MaterialsPageIcon
                            name={submaterial.id === activeSubmaterialId ? 'book' : 'document'}
                          />
                        </span>
                        <span className="materials-detail-sublist-label">
                          <strong>
                            {selectedMeeting.meeting_number}.{submaterial.order_index}{' '}
                            {submaterial.title}
                          </strong>
                        </span>
                        <i
                          className={submaterial.is_completed ? 'is-completed' : ''}
                          aria-hidden="true"
                        >
                          {submaterial.is_completed ? '✓' : ''}
                        </i>
                      </button>
                    )) : (
                      <p className="materials-detail-sublist-label">
                        Belum ada topik materi.
                      </p>
                    )}
                  </section>

                  <section className="materials-detail-activity">
                    <h2><MaterialsPageIcon name="tip" />Aktivitas</h2>
                    <button
                      type="button"
                      onClick={() => onNavigate?.('exams', {
                        meetingNumber: selectedMeeting.meeting_number,
                      })}
                      disabled={!isExerciseAvailable}
                    >
                      <span className="materials-activity-icon">
                        <MaterialsPageIcon name="task" />
                      </span>
                      <span className="materials-activity-copy">
                        <strong>Latihan</strong>
                        <small>
                          {isExerciseAvailable
                            ? 'Kerjakan soal latihan untuk menguji pemahamanmu.'
                            : 'Selesaikan dan tandai semua topik materi terlebih dahulu.'}
                        </small>
                        <em className={isExerciseAvailable ? 'is-available' : ''}>
                          {!meetingDetail.exam_check
                            ? 'Belum tersedia'
                            : allSubmaterialsCompleted
                              ? 'Tersedia'
                              : `Materi selesai ${completedSubmaterials}/${submaterials.length}`}
                        </em>
                      </span>
                      <i>›</i>
                    </button>

                    <div className="materials-detail-status-card">
                      <h2 className="materials-status-heading">
                        <MaterialsPageIcon name="status" />
                        Status Modul
                      </h2>
                      <div className="materials-detail-status">
                        {hasSubmaterials ? (
                          <>
                            <span
                              className="materials-status-ring"
                              style={{ '--status-progress': `${detailProgress * 3.6}deg` }}
                              role="img"
                              aria-label={`${detailProgress}% progres modul`}
                            />
                            <b>
                              {completedSubmaterials} dari {submaterials.length} topik selesai
                            </b>
                            <div><i style={{ width: `${detailProgress}%` }} /></div>
                          </>
                        ) : (
                          <b>Belum ada materi untuk dihitung progresnya.</b>
                        )}
                      </div>
                    </div>
                  </section>
                </aside>
              </div>
            ) : (
              <div className="materials-detail-loading">Detail materi tidak tersedia.</div>
            )}
          </main>
        </div>
        <ChatbotLauncher isDbConnected={backendOnline} />
      </div>
    );
  }

  return (
    <div className="dashboard-shell materials-shell">
      <Sidebar
        activePage="materials"
        onNavigate={onNavigate}
      />

      <div className="dashboard-main materials-main">
        <Topbar
          user={user}
          userName={userName}
          searchTerm={searchTerm}
          onSearch={setSearchTerm}
          onLogout={onLogout}
          onNavigate={onNavigate}
          searchPlaceholder="Cari materi..."
        />

        <main className="materials-content">
          <section className="materials-list-column">
            <header className="materials-heading">
              <span className="materials-heading-icon"><MaterialsPageIcon name="book" /></span>
              <div>
                <h1>Materi RPL</h1>
                <p>Pelajari materi Rekayasa Perangkat Lunak secara bertahap.</p>
              </div>
            </header>

            {errorMessage && (
              <div className="dashboard-error materials-error" role="status">
                <span aria-hidden="true">!</span>
                <p>{errorMessage}</p>
              </div>
            )}

            <section className="materials-list-panel" aria-label="Daftar modul materi">
              {isLoading ? (
                <div className="materials-list-state" role="status">Memuat materi...</div>
              ) : filteredMeetings.length ? (
                <div className="materials-meeting-list">
                  {paginatedMeetings.map((meeting) => {
                    const meetingProgress = getMeetingProgress(meeting);
                    const isCompleted = meeting.is_completed || meetingProgress === 100;
                    const number = String(meeting.meeting_number).padStart(2, '0');

                    return (
                      <article
                        className="materials-meeting-row"
                        key={meeting.id}
                        role="button"
                        tabIndex="0"
                        onClick={() => openMeeting(meeting)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') openMeeting(meeting);
                        }}
                      >
                        <span className="materials-meeting-number">{number}</span>
                        <div className="materials-meeting-copy">
                          <strong>Modul {meeting.meeting_number}</strong>
                          <span>{meeting.title || meeting.description || 'Materi RPL'}</span>
                          {meeting.description && meeting.description !== meeting.title && (
                            <small>{meeting.description}</small>
                          )}
                          <em className="materials-meeting-meta">
                            <span aria-hidden="true">
                              <svg viewBox="0 0 24 24">
                                <path d="M4.5 5.5c2.8-.9 5.3-.4 7.5 1.4v12c-2.2-1.8-4.7-2.3-7.5-1.4z" />
                                <path d="M19.5 5.5c-2.8-.9-5.3-.4-7.5 1.4v12c2.2-1.8 4.7-2.3 7.5-1.4z" />
                              </svg>
                            </span>
                            {Number(meeting.submaterials_count) || 0} topik
                            <i aria-hidden="true">•</i>
                            {meeting.exam_check_id ? '1' : '0'} aktivitas
                          </em>
                        </div>
                        <div className="materials-meeting-progress">
                          <span className={isCompleted ? 'is-completed' : ''}>
                            {isCompleted ? 'Selesai' : 'Belum selesai'}
                          </span>
                          <div
                            className="materials-progress-track"
                            role="progressbar"
                            aria-label={`Progres Modul ${meeting.meeting_number}`}
                            aria-valuemin="0"
                            aria-valuemax="100"
                            aria-valuenow={meetingProgress}
                          >
                            <i style={{ width: `${meetingProgress}%` }} />
                          </div>
                        </div>
                        <span className="materials-row-chevron" aria-hidden="true">›</span>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="materials-list-state">
                  {searchTerm ? 'Materi yang dicari tidak ditemukan.' : 'Belum ada materi tersedia.'}
                </div>
              )}
            </section>

            {filteredMeetings.length > MODULES_PER_PAGE && (
              <nav className="materials-pagination" aria-label="Paginasi modul">
                <button
                  type="button"
                  disabled={displayedModulePage === 1}
                  onClick={() => setCurrentModulePage(Math.max(1, displayedModulePage - 1))}
                  aria-label="Halaman sebelumnya"
                >
                  ‹
                </button>
                {Array.from({ length: modulePageCount }, (_, index) => index + 1).map((page) => (
                  <button
                    type="button"
                    key={page}
                    className={page === displayedModulePage ? 'is-active' : ''}
                    onClick={() => setCurrentModulePage(page)}
                    aria-current={page === displayedModulePage ? 'page' : undefined}
                  >
                    {page}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={displayedModulePage === modulePageCount}
                  onClick={() =>
                    setCurrentModulePage(Math.min(modulePageCount, displayedModulePage + 1))
                  }
                  aria-label="Halaman berikutnya"
                >
                  ›
                </button>
              </nav>
            )}
          </section>

          <aside className="materials-aside" aria-label="Ringkasan dan tips belajar">
            <section className="materials-summary-card">
              <div className="materials-aside-heading">
                <h2>Progres Belajar</h2>
              </div>
              <div className="materials-summary-main">
                <div
                  className="materials-progress-ring"
                  style={{ '--progress-degrees': `${progress * 3.6}deg` }}
                  role="img"
                  aria-label={`Progres belajar ${progress}%, total ${meetings.length} materi`}
                >
                  <span>{progress}%</span>
                  <small>Total Materi</small>
                </div>
                <div className="materials-summary-stats" aria-label="Status modul">
                  <div className="materials-progress-status is-completed">
                    <i aria-hidden="true">✓</i>
                    <strong>{completedMeetings}</strong>
                    <span>Selesai</span>
                  </div>
                  <div className="materials-progress-status is-in-progress">
                    <i aria-hidden="true" />
                    <strong>{inProgressMeetings}</strong>
                    <span>Dalam Proses</span>
                  </div>
                  <div className="materials-progress-status is-not-started">
                    <i aria-hidden="true" />
                    <strong>{notStartedMeetings}</strong>
                    <span>Belum Dimulai</span>
                  </div>
                </div>
              </div>
              <div
                className="materials-progress-track"
                role="progressbar"
                aria-label="Progres modul selesai"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <i style={{ width: `${progress}%` }} />
              </div>
            </section>

            <section className="materials-tip-card">
              <span className="materials-tip-icon"><MaterialsPageIcon name="tip" /></span>
              <div>
                <h2>Tips Belajar</h2>
                <p>Pelajari materi secara bertahap dan kerjakan setiap aktivitas untuk memaksimalkan pemahaman kamu tentang RPL.</p>
              </div>
            </section>

            <div className="materials-mascot">
              <img src={learningMascot} alt="Maskot RPLearn sedang belajar di atas buku" />
            </div>
          </aside>
        </main>
      </div>

      <ChatbotLauncher isDbConnected={backendOnline} />
    </div>
  );
}
