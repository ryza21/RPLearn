import { useEffect, useState } from 'react';
import InstructorSidebar from '../../components/mentor/InstructorSidebar';
import InstructorTopbar from '../../components/mentor/InstructorTopbar';
import { api } from '../../services/api';
import './InstructorDashboardPage.css';
import './InstructorExamPage.css';

function formatNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

export default function InstructorExamPage({ initialUser, onLogout, onNavigate, kind = 'exam-check' }) {
  const [user, setUser] = useState(initialUser || null);
  const [dashboard, setDashboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedModule, setSelectedModule] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [examPage, setExamPage] = useState(1);

  useEffect(() => {
    let isCurrent = true;
    async function loadData() {
      const [dashboardResult, userResult] = await Promise.allSettled([
        api.getInstructorDashboard(),
        initialUser ? Promise.resolve({ data: { user: initialUser } }) : api.getMe(),
      ]);
      if (!isCurrent) return;
      if (dashboardResult.status === 'fulfilled') {
        setDashboard(dashboardResult.value?.data || null);
      } else {
        setErrorMessage(dashboardResult.reason?.message || 'Gagal memuat data ujian.');
      }
      if (userResult.status === 'fulfilled') {
        setUser(userResult.value?.data?.user || initialUser || null);
      }
      setIsLoading(false);
    }
    loadData();
    return () => {
      isCurrent = false;
    };
  }, [initialUser]);

  const moduleExams = dashboard?.module_exam_progress || [];
  const pageSize = 6;
  const pageCount = Math.max(1, Math.ceil(moduleExams.length / pageSize));
  const visiblePage = Math.min(examPage, pageCount);
  const visibleModules = moduleExams.slice(
    (visiblePage - 1) * pageSize,
    visiblePage * pageSize
  );

  const finalExam = dashboard?.final_exam_summary || {};
  const finalExamStudents = finalExam.students || [];
  const finalExamInfo = finalExam.exam || {};
  const finalExamData = (() => {
    const total = formatNumber(finalExam.total_students);
    const completed = formatNumber(finalExam.completed_students);
    const notCompleted = Math.max(0, total - completed);
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    const averageScore = completed > 0
      ? Math.round(formatNumber(finalExam.average_score))
      : null;
    return { total, completed, notCompleted, percentage, averageScore };
  })();

  const isFinalExam = kind === 'final-exam';
  const pageTitle = isFinalExam ? 'Final Exam' : 'Exam Check by Modul';
  const activeItem = isFinalExam ? 'final-exam' : 'exam-check';

  return (
    <div className="instructor-layout">
      <InstructorSidebar activeItem={activeItem} onNavigate={onNavigate} />
      <div className="instructor-main">
        <InstructorTopbar
          user={user}
          onLogout={onLogout}
          onNavigate={onNavigate}
          pageTitle={pageTitle}
        />

        <main className="instructor-content instructor-exam-content">
          {errorMessage && (
            <div className="instructor-exam-alert" role="alert">{errorMessage}</div>
          )}

          {isFinalExam ? selectedStudent ? (
            <>
              <div className="instructor-exam-detail-heading instructor-final-detail-heading">
                <button
                  type="button"
                  className="instructor-exam-back"
                  onClick={() => setSelectedStudent(null)}
                >
                  ‹ Final Exam
                </button>
                <div>
                  <h1>Hasil Final Exam</h1>
                  <p>{selectedStudent.full_name}</p>
                </div>
              </div>
              <div className="instructor-exam-result-grid instructor-final-detail-grid">
                <section className="instructor-exam-card instructor-final-result-card">
                  <div className="instructor-final-student-heading">
                    <h2>{selectedStudent.full_name}</h2>
                    <span className="instructor-final-status is-completed">Selesai</span>
                  </div>
                  <div className="instructor-final-score-panel">
                    <span>Nilai akhir</span>
                    <strong>
                      {selectedStudent.score == null ? '—' : Math.round(selectedStudent.score)} / 100
                    </strong>
                  </div>
                  <div className={`instructor-final-result-note${selectedStudent.passed ? ' is-passed' : ' is-not-passed'}`}>
                    <strong>Ujian sudah dikumpulkan</strong>
                    <p>
                      {selectedStudent.passed
                        ? 'Nilai di atas adalah hasil Final Exam pelajar ini.'
                        : `Nilai minimal kelulusan ${formatNumber(finalExamInfo.passing_score) || 70}.`}
                    </p>
                  </div>
                </section>
                <aside className="instructor-exam-card instructor-exam-info-card">
                  <h2>Informasi ujian</h2>
                  <dl>
                    <div><dt>Cakupan</dt><dd>Seluruh materi RPL</dd></div>
                    <div><dt>Jumlah soal</dt><dd>{formatNumber(finalExamInfo.total_questions)} soal</dd></div>
                    <div><dt>Durasi</dt><dd>{formatNumber(finalExamInfo.duration_minutes)} menit</dd></div>
                  </dl>
                </aside>
              </div>
            </>
          ) : (
            <>
              <div className="instructor-exam-heading instructor-final-heading">
                <div>
                  <nav className="instructor-exam-breadcrumbs" aria-label="Breadcrumb">
                    <span>Mentor</span><span aria-hidden="true">›</span><strong>Final Exam</strong>
                  </nav>
                  <h1>Final Exam</h1>
                  <p>Pantau hasil ujian akhir seluruh pelajar.</p>
                </div>
              </div>
              <section className="instructor-exam-stats">
                <article>
                  <span>Ujian selesai</span>
                  <strong>{isLoading ? '—' : `${finalExamData.completed} / ${finalExamData.total}`}</strong>
                  <small>Pelajar telah mengerjakan</small>
                </article>
                <article>
                  <span>Belum selesai</span>
                  <strong>{isLoading ? '—' : finalExamData.notCompleted}</strong>
                  <small>Pelajar belum mengerjakan</small>
                </article>
                <article>
                  <span>Rata-rata nilai</span>
                  <strong>
                    {isLoading || finalExamData.averageScore === null
                      ? '—'
                      : `${finalExamData.averageScore} / 100`}
                  </strong>
                  <small>Dari pelajar yang sudah mengerjakan</small>
                </article>
              </section>
              <div className="instructor-exam-result-grid instructor-final-overview-grid">
                <section className="instructor-exam-card instructor-final-students-card">
                  <div className="instructor-exam-card-heading">
                    <h2>Hasil pelajar</h2>
                    <p>Nilai dan status pengerjaan Final Exam.</p>
                  </div>
                  {isLoading ? (
                    <div className="instructor-exam-empty" role="status">Memuat hasil pelajar...</div>
                  ) : finalExamStudents.length ? (
                    <div className="instructor-exam-table-wrap">
                      <table className="instructor-exam-table instructor-final-results-table">
                        <thead>
                          <tr>
                            <th>Nama pelajar</th>
                            <th>Nilai</th>
                            <th>Status</th>
                            <th>Tindakan</th>
                          </tr>
                        </thead>
                        <tbody>
                          {finalExamStudents.map((student) => (
                            <tr key={student.student_id}>
                              <td><strong>{student.full_name}</strong></td>
                              <td>{student.score == null ? '—' : `${Math.round(student.score)} / 100`}</td>
                              <td>
                                <span className={`instructor-final-status${student.status === 'completed' ? ' is-completed' : ' is-pending'}`}>
                                  {student.status === 'completed' ? 'Selesai' : 'Belum selesai'}
                                </span>
                              </td>
                              <td>
                                {student.status === 'completed' ? (
                                  <button
                                    type="button"
                                    className="instructor-exam-link"
                                    onClick={() => setSelectedStudent(student)}
                                  >
                                    Lihat hasil
                                  </button>
                                ) : (
                                  <span className="instructor-final-unavailable">Belum tersedia</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="instructor-exam-empty">
                      {finalExamInfo.id
                        ? 'Belum ada pelajar yang terhubung.'
                        : 'Final Exam belum tersedia.'}
                    </div>
                  )}
                </section>
                <aside className="instructor-exam-card instructor-exam-info-card">
                  <h2>Informasi ujian</h2>
                  <dl>
                    <div><dt>Cakupan</dt><dd>Seluruh materi RPL</dd></div>
                    <div><dt>Jumlah soal</dt><dd>{formatNumber(finalExamInfo.total_questions)} soal</dd></div>
                    <div><dt>Durasi</dt><dd>{formatNumber(finalExamInfo.duration_minutes)} menit</dd></div>
                  </dl>
                </aside>
              </div>
            </>
          ) : selectedModule ? (
            <>
              <div className="instructor-exam-detail-heading">
                <button
                  type="button"
                  className="instructor-exam-back"
                  onClick={() => setSelectedModule(null)}
                >
                  ‹ Exam Check by Modul
                </button>
                <div>
                  <h1>Hasil ujian · Modul {selectedModule.meeting_number}</h1>
                  <p>{selectedModule.meeting_title}</p>
                </div>
              </div>
              {(() => {
                const total = formatNumber(selectedModule.assigned_students);
                const completed = formatNumber(selectedModule.completed_students);
                const notCompleted = Math.max(0, total - completed);
                const percentage = total > 0
                  ? Math.round((completed / total) * 100)
                  : 0;
                const passingPercentage = total > 0
                  ? Math.round((formatNumber(selectedModule.passed_students) / total) * 100)
                  : 0;
                return (
                  <>
                    <section className="instructor-exam-stats">
                      <article>
                        <span>Selesai</span>
                        <strong>{completed}/{total}</strong>
                        <small>Pelajar telah mengerjakan</small>
                      </article>
                      <article>
                        <span>Belum selesai</span>
                        <strong>{notCompleted}</strong>
                        <small>Pelajar belum mengerjakan</small>
                      </article>
                      <article>
                        <span>Tingkat penyelesaian</span>
                        <strong>{percentage}%</strong>
                        <small>Rata-rata penyelesaian</small>
                      </article>
                    </section>
                    <div className="instructor-exam-result-grid">
                      <section className="instructor-exam-card instructor-exam-progress-card">
                        <h2>Penyelesaian ujian</h2>
                        <p>Jumlah pelajar yang sudah menyelesaikan ujian Modul {selectedModule.meeting_number}.</p>
                        <div className="instructor-exam-progress-summary">
                          <span>Selesai</span>
                          <span>{completed} pelajar</span>
                        </div>
                        <div
                          className="instructor-exam-progress-track"
                          role="progressbar"
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={percentage}
                        >
                          <span style={{ width: `${percentage}%` }} />
                        </div>
                        <div className="instructor-exam-pass-summary">
                          <span>Nilai lulus</span>
                          <strong>{passingPercentage}% pelajar lulus</strong>
                        </div>
                      </section>
                      <aside className="instructor-exam-card instructor-exam-info-card">
                        <h2>Informasi ujian</h2>
                        <dl>
                          <div>
                            <dt>Format</dt>
                            <dd>{formatNumber(selectedModule.total_questions)} soal</dd>
                          </div>
                          <div><dt>Durasi</dt><dd>{formatNumber(selectedModule.duration_minutes)} menit</dd></div>
                        </dl>
                        <button
                          type="button"
                          className="instructor-exam-detail-button"
                          onClick={() => setSelectedModule(null)}
                        >
                          Lihat detail modul
                        </button>
                      </aside>
                    </div>
                  </>
                );
              })()}
            </>
          ) : (
            <>
              <div className="instructor-exam-heading">
                <div>
                  <h1>Exam Check by Modul</h1>
                  <p>Pantau penyelesaian ujian dan hasil pelajar di setiap modul.</p>
                </div>
              </div>
              <section className="instructor-exam-card instructor-exam-list-card">
                <div className="instructor-exam-card-heading">
                  <h2>Ringkasan per modul</h2>
                  <p>Pelajari hasil ujian untuk setiap tahap pembelajaran.</p>
                </div>
                {isLoading ? (
                  <div className="instructor-exam-empty" role="status">Memuat ringkasan ujian...</div>
                ) : moduleExams.length ? (
                  <>
                    <div className="instructor-exam-table-wrap">
                      <table className="instructor-exam-table">
                        <thead>
                          <tr>
                            <th>Modul dan materi</th>
                            <th>Jumlah soal</th>
                            <th>Selesai</th>
                            <th>Belum selesai</th>
                            <th>Tindakan</th>
                          </tr>
                        </thead>
                        <tbody>
                          {visibleModules.map((module) => {
                            const total = formatNumber(module.assigned_students);
                            const completed = formatNumber(module.completed_students);
                            return (
                              <tr key={module.meeting_number}>
                                <td>
                                  <strong>Modul {module.meeting_number} · {module.meeting_title}</strong>
                                  <small>{module.duration_minutes} menit · Nilai lulus {module.passing_score}</small>
                                </td>
                                <td>{formatNumber(module.total_questions)} soal</td>
                                <td>{completed}/{total}</td>
                                <td>{Math.max(0, total - completed)}</td>
                                <td>
                                  <button
                                    type="button"
                                    className="instructor-exam-link"
                                    onClick={() => setSelectedModule(module)}
                                  >
                                    Lihat detail
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    {moduleExams.length > pageSize && (
                      <nav className="instructor-exam-pagination" aria-label="Halaman ringkasan ujian">
                        <button
                          type="button"
                          aria-label="Halaman sebelumnya"
                          onClick={() => setExamPage((page) => Math.max(1, page - 1))}
                          disabled={visiblePage === 1}
                        >
                          ‹
                        </button>
                        {Array.from({ length: pageCount }, (_, index) => index + 1).map((page) => (
                          <button
                            type="button"
                            key={page}
                            aria-current={page === visiblePage ? 'page' : undefined}
                            onClick={() => setExamPage(page)}
                          >
                            {page}
                          </button>
                        ))}
                        <button
                          type="button"
                          aria-label="Halaman berikutnya"
                          onClick={() => setExamPage((page) => Math.min(pageCount, page + 1))}
                          disabled={visiblePage === pageCount}
                        >
                          ›
                        </button>
                      </nav>
                    )}
                  </>
                ) : (
                  <div className="instructor-exam-empty">Belum ada data ujian modul.</div>
                )}
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
