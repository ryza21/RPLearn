import { useEffect, useMemo, useRef, useState } from 'react';
import ChatbotLauncher from '../../components/pelajar/dashboard/ChatbotLauncher';
import Sidebar from '../../components/pelajar/Sidebar';
import Topbar from '../../components/pelajar/Topbar';
import dashboardMascot from '../../assets/dashboard-mascot.png';
import FinalExamPage from './FinalExamPage';
import { api } from '../../services/api';
import './DashboardPage.css';
import './ExamPage.css';

function ExamIcon({ kind = 'clipboard' }) {
  if (kind === 'book') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4.5 5.5c2.8-.9 5.3-.4 7.5 1.4v12c-2.2-1.8-4.7-2.3-7.5-1.4z" />
        <path d="M19.5 5.5c-2.8-.9-5.3-.4-7.5 1.4v12c2.2-1.8 4.7-2.3 7.5-1.4z" />
      </svg>
    );
  }

  if (kind === 'trophy') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v2a4 4 0 0 0 4 4M16 6h4v2a4 4 0 0 1-4 4M12 13v5m-4 2h8m-7-2h6" />
      </svg>
    );
  }

  if (kind === 'clock') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7v5l3 2" />
      </svg>
    );
  }

  if (kind === 'chart') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4.5 4.5v15h15" />
        <path d="M8 16v-4m4 4V7m4 9v-7" />
      </svg>
    );
  }

  if (kind === 'bulb') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 18h6m-5 3h4m-2-18a6 6 0 0 0-3.6 10.8c.8.6 1.1 1.3 1.1 2.2h5c0-.9.3-1.6 1.1-2.2A6 6 0 0 0 12 3Z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="3.5" width="14" height="17" rx="2" />
      <path d="M9 3.5v-1h6v1M8.5 10l2 2 5-5M8.5 16h7" />
    </svg>
  );
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

function getExamStatus(exam, historyByExam) {
  const latestAttempt = historyByExam.get(exam.id);
  if (!latestAttempt) return null;
  return latestAttempt;
}

function getAnsweredCount(answers) {
  return Object.values(answers).filter((optionId) => optionId != null).length;
}

const EXAMS_PER_PAGE = 4;

export default function ExamPage({
  onLogout,
  onNavigate,
  initialMeetingNumber,
  onInitialExamHandled,
}) {
  const [exams, setExams] = useState([]);
  const [history, setHistory] = useState([]);
  const [user, setUser] = useState(null);
  const [backendOnline, setBackendOnline] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [activeTab, setActiveTab] = useState('check');
  const [currentExamPage, setCurrentExamPage] = useState(1);
  const [pageMode, setPageMode] = useState('overview');
  const [selectedExam, setSelectedExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [attemptId, setAttemptId] = useState(null);
  const [deadline, setDeadline] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isStarting, setIsStarting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [actionError, setActionError] = useState('');
  const [meetingProgressByNumber, setMeetingProgressByNumber] = useState(() => new Map());
  const finalExamPanelRef = useRef(null);
  const initialMeetingNumberRef = useRef(initialMeetingNumber);
  const onInitialExamHandledRef = useRef(onInitialExamHandled);
  const initialExamStartHandledRef = useRef(false);
  const submittingRef = useRef(false);
  const timeoutHandledRef = useRef(false);
  const submitAttemptRef = useRef(null);

  useEffect(() => {
    let isCurrent = true;

    async function loadExams() {
      const [healthResult, examsResult, historyResult, dashboardResult, meetingsResult] =
        await Promise.allSettled([
          api.getHealth(),
          api.getExams(),
          api.getExamHistory(),
          api.getDashboardSummary(),
          api.getMeetings(),
        ]);

      if (!isCurrent) return;

      setBackendOnline(healthResult.status === 'fulfilled');
      if (examsResult.status === 'fulfilled' && Array.isArray(examsResult.value?.data)) {
        setExams(examsResult.value.data);
      } else {
        setPageError(
          examsResult.status === 'rejected'
            ? examsResult.reason?.message || 'Gagal memuat daftar ujian.'
            : 'Format data ujian tidak sesuai.'
        );
      }

      if (historyResult.status === 'fulfilled' && Array.isArray(historyResult.value?.data)) {
        setHistory(historyResult.value.data);
      }
      if (dashboardResult.status === 'fulfilled') {
        setUser(dashboardResult.value?.data?.user || null);
      }
      if (meetingsResult.status === 'fulfilled' && Array.isArray(meetingsResult.value?.data)) {
        setMeetingProgressByNumber(new Map(
          meetingsResult.value.data.map((meeting) => [
            Number(meeting.meeting_number),
            {
              hasMaterials: Number(meeting.submaterials_count) > 0,
              isCompleted: Boolean(meeting.is_completed),
            },
          ])
        ));
      } else {
        setPageError(
          meetingsResult.status === 'rejected'
            ? meetingsResult.reason?.message || 'Gagal memuat progres materi.'
            : 'Format progres materi tidak sesuai.'
        );
      }

      setIsLoading(false);

      const requestedMeetingNumber = initialMeetingNumberRef.current;
      if (requestedMeetingNumber != null && !initialExamStartHandledRef.current) {
        initialExamStartHandledRef.current = true;
        const availableExams = examsResult.status === 'fulfilled'
          ? examsResult.value?.data
          : null;
        const requestedExam = Array.isArray(availableExams)
          ? availableExams.find((exam) =>
            exam.type !== 'final_exam'
            && Number(exam.meeting_number) === Number(requestedMeetingNumber)
          )
          : null;

        if (requestedExam) {
          const previousAttempt = historyResult.status === 'fulfilled'
            ? historyResult.value?.data?.find((attempt) =>
              attempt.exam_id === requestedExam.id
              && attempt.status === 'completed'
            )
            : null;
          if (previousAttempt) {
            await showAttemptResult(requestedExam, previousAttempt);
          } else {
            await beginExam(requestedExam);
          }
        } else {
          setActionError(`Latihan untuk Modul ${requestedMeetingNumber} belum tersedia.`);
        }
        onInitialExamHandledRef.current?.();
      }
    }

    loadExams();

    return () => {
      isCurrent = false;
    };
  }, []);

  useEffect(() => {
    if (activeTab === 'final') {
      finalExamPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeTab]);

  const examsByType = useMemo(() => {
    const examChecks = exams.filter((exam) =>
      exam.type !== 'final_exam'
      && meetingProgressByNumber.get(Number(exam.meeting_number))?.hasMaterials
    );
    const finalExam = exams.find((exam) => exam.type === 'final_exam') || null;
    return { examChecks, finalExam };
  }, [exams, meetingProgressByNumber]);
  const historyByExam = useMemo(() => {
    const latest = new Map();
    history.forEach((attempt) => {
      if (!latest.has(attempt.exam_id)) latest.set(attempt.exam_id, attempt);
    });
    return latest;
  }, [history]);
  const examPageCount = Math.max(
    1,
    Math.ceil(examsByType.examChecks.length / EXAMS_PER_PAGE)
  );
  const visibleExamPage = Math.min(currentExamPage, examPageCount);
  const paginatedExamChecks = examsByType.examChecks.slice(
    (visibleExamPage - 1) * EXAMS_PER_PAGE,
    visibleExamPage * EXAMS_PER_PAGE
  );

  const completedCount = examsByType.examChecks.filter(
    (exam) => getExamStatus(exam, historyByExam)?.status === 'completed'
  ).length;
  const requiredExamChecks = examsByType.examChecks.filter(
    (exam) => Number(exam.total_questions) > 0
  );
  const completedExamCheckIds = new Set(
    history
      .filter((attempt) => attempt.status === 'completed' && attempt.exam_type !== 'final_exam')
      .map((attempt) => String(attempt.exam_id))
  );
  const allExamChecksCompleted = requiredExamChecks.length > 0
    && requiredExamChecks.every((exam) => completedExamCheckIds.has(String(exam.id)));
  const progress = examsByType.examChecks.length
    ? Math.round((completedCount / examsByType.examChecks.length) * 100)
    : 0;
  const userName = user?.name?.split(' ')[0] || 'Pelajar';
  const activeQuestion = questions[currentQuestionIndex] || null;
  const answeredCount = getAnsweredCount(answers);
  const progressWidth = questions.length
    ? `${((currentQuestionIndex + 1) / questions.length) * 100}%`
    : '0%';

  async function beginExam(exam) {
    setActionError('');
    setIsStarting(true);

    try {
      const questionResponse = await api.getExamQuestions(exam.id);
      const loadedQuestions = questionResponse?.data;
      if (!Array.isArray(loadedQuestions) || loadedQuestions.length === 0) {
        throw new Error('Soal untuk ujian ini belum tersedia.');
      }

      const durationSeconds = Number(exam.duration_minutes) * 60;
      if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
        throw new Error('Durasi ujian tidak valid.');
      }

      const startResponse = await api.startExam(exam.id);
      const newAttemptId = startResponse?.data?.attempt?.id;
      if (!newAttemptId) {
        throw new Error('Sesi ujian tidak berhasil dibuat.');
      }

      setSelectedExam(exam);
      setQuestions(loadedQuestions);
      setCurrentQuestionIndex(0);
      setAnswers({});
      setAttemptId(newAttemptId);
      setDeadline(Date.now() + durationSeconds * 1000);
      setTimeLeft(durationSeconds);
      setResult(null);
      setPageMode('quiz');
      timeoutHandledRef.current = false;
    } catch (error) {
      if (error?.status === 403) {
        try {
          const response = await api.getMeetings();
          if (!Array.isArray(response?.data)) {
            throw new Error('Format progres materi tidak sesuai.');
          }
          setMeetingProgressByNumber(new Map(
            response.data.map((meeting) => [
              Number(meeting.meeting_number),
              {
                hasMaterials: Number(meeting.submaterials_count) > 0,
                isCompleted: Boolean(meeting.is_completed),
              },
            ])
          ));
          setActionError(error?.message || 'Ujian belum dapat dimulai.');
        } catch (refreshError) {
          setActionError(refreshError?.message || 'Gagal memuat progres materi.');
        }
      } else {
        setActionError(error?.message || 'Gagal memulai ujian.');
      }
    } finally {
      setIsStarting(false);
    }
  }

  async function submitAttempt() {
    if (submittingRef.current || !selectedExam || !attemptId) return;
    const unansweredCount = questions.filter(
      (question) => answers[question.id] == null
    ).length;
    if (unansweredCount > 0) {
      setActionError(`Jawab semua soal terlebih dahulu. Masih ada ${unansweredCount} soal belum dijawab.`);
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setActionError('');

    const submittedAnswers = questions.map((question) => ({
      question_id: question.id,
      selected_option_id: answers[question.id] ?? null,
    }));

    try {
      const response = await api.submitExam(selectedExam.id, attemptId, submittedAnswers);
      const submissionResult = response?.data;
      if (!submissionResult?.attempt) {
        throw new Error('Respons hasil ujian tidak sesuai.');
      }

      setResult(submissionResult);
      setHistory((previous) => [
        {
          ...submissionResult.attempt,
          attempt_id: submissionResult.attempt.id,
          exam_id: selectedExam.id,
          exam_title: selectedExam.title,
          exam_type: selectedExam.type,
          passed: submissionResult.passed,
        },
        ...previous.filter((entry) => entry.attempt_id !== submissionResult.attempt.id),
      ]);
      setPageMode('result');
    } catch (error) {
      setActionError(error?.message || 'Gagal mengirim jawaban ujian.');
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  submitAttemptRef.current = submitAttempt;

  useEffect(() => {
    if (pageMode !== 'quiz' || !deadline) return undefined;

    const updateTime = () => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining === 0 && !timeoutHandledRef.current) {
        timeoutHandledRef.current = true;
        submitAttemptRef.current?.();
      }
    };

    updateTime();
    const intervalId = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(intervalId);
  }, [deadline, pageMode]);

  async function showAttemptResult(exam, attempt) {
    setActionError('');
    setIsStarting(true);
    try {
      const response = await api.getExamAttempt(attempt.attempt_id);
      if (!response?.data?.attempt) {
        throw new Error('Detail hasil ujian tidak tersedia.');
      }
      const attemptResult = response.data;
      const passingScore = Number(exam.passing_score) || 70;
      setSelectedExam(exam);
      setResult({
        ...attemptResult,
        score: Number(attemptResult.attempt.score) || 0,
        passed: Number(attemptResult.attempt.score) >= passingScore,
        passing_score: passingScore,
        total_questions: attemptResult.attempt.total_questions,
        correct_answers: attemptResult.attempt.correct_answers,
      });
      setPageMode('result');
    } catch (error) {
      setActionError(error?.message || 'Gagal memuat hasil ujian.');
    } finally {
      setIsStarting(false);
    }
  }

  function returnToOverview() {
    setPageMode('overview');
    setActionError('');
    setResult(null);
  }

  const finalExamAttempt = examsByType.finalExam
    ? history.find((attempt) =>
      attempt.exam_id === examsByType.finalExam.id && attempt.status === 'completed'
    ) || null
    : null;
  const finalExamScore = Number(finalExamAttempt?.score) || 0;
  const finalExamPassed = finalExamAttempt
    && finalExamScore >= (Number(examsByType.finalExam?.passing_score) || 70);
  const materialModules = [...meetingProgressByNumber.values()]
    .filter((meeting) => meeting.hasMaterials);
  const allMaterialsRead = materialModules.length > 0
    && materialModules.every((meeting) => meeting.isCompleted);

  if (pageMode === 'quiz' && selectedExam?.type === 'final_exam') {
    return (
      <FinalExamPage
        user={user}
        userName={userName}
        onLogout={onLogout}
        onNavigate={onNavigate}
        backendOnline={backendOnline}
        exam={selectedExam}
        questions={questions}
        currentQuestionIndex={currentQuestionIndex}
        onQuestionChange={setCurrentQuestionIndex}
        answers={answers}
        onAnswerSelect={(questionId, optionId) => {
          setAnswers((previous) => ({
            ...previous,
            [questionId]: optionId,
          }));
          setActionError('');
        }}
        timeLeft={timeLeft}
        answeredCount={answeredCount}
        progressWidth={progressWidth}
        actionError={actionError}
        isSubmitting={isSubmitting}
        onSubmit={submitAttempt}
        onBack={returnToOverview}
      />
    );
  }

  return (
    <div className="dashboard-shell exam-shell">
      <Sidebar
        activePage="exams"
        onNavigate={onNavigate}
      />

      <div className={`dashboard-main exam-main${pageMode === 'result' ? ' exam-result-main' : ''}`}>
        <Topbar
          user={user}
          userName={userName}
          searchTerm=""
          onSearch={() => {}}
          onLogout={onLogout}
          onNavigate={onNavigate}
        />

        {pageMode === 'quiz' && selectedExam ? (
          <main className="exam-content exam-quiz-content">
            <section className="exam-quiz-column">
              <nav className="exam-breadcrumbs" aria-label="Breadcrumb">
                <button type="button" onClick={returnToOverview} aria-label="Kembali ke ujian">
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <path d="m3 9 7-6 7 6M5 8v9h10V8M8 17v-5h4v5" />
                  </svg>
                </button>
                <span>›</span>
                <button type="button" onClick={returnToOverview}>Exam</button>
                <span>›</span>
                <strong>Exam Check</strong>
                <span>›</span>
                <strong>Modul {selectedExam.meeting_number}</strong>
              </nav>

              <section className="exam-quiz-title-card">
                <div className="exam-title-icon"><ExamIcon /></div>
                <div className="exam-quiz-title-copy">
                  <h1>Exam Check - Modul {selectedExam.meeting_number}</h1>
                  <p>{selectedExam.meeting_title || selectedExam.description}</p>
                </div>
                <span className="exam-mode-pill is-in-progress"><i /> Sedang Berlangsung</span>
                <div className="exam-quiz-metadata">
                  <span><ExamIcon kind="book" /> {questions.length} soal</span>
                  <span><ExamIcon kind="clock" /> {selectedExam.duration_minutes} menit</span>
                  <span><ExamIcon kind="chart" /> Nilai minimal {selectedExam.passing_score}%</span>
                </div>
              </section>

              {actionError && (
                <div className="dashboard-error exam-inline-error" role="alert">
                  <span aria-hidden="true">!</span>
                  <p>{actionError}</p>
                </div>
              )}

              {activeQuestion && (
                <section className="exam-question-panel">
                  <section className="exam-question-card">
                    <div className="exam-question-progress-heading">
                      <strong>Soal {currentQuestionIndex + 1} dari {questions.length}</strong>
                      <span><ExamIcon kind="clock" /> {formatTime(timeLeft)}</span>
                    </div>
                    <div
                      className="exam-question-progress-track"
                      role="progressbar"
                      aria-label="Progres pengerjaan ujian"
                      aria-valuemin="0"
                      aria-valuemax={questions.length}
                      aria-valuenow={currentQuestionIndex + 1}
                    >
                      <i style={{ width: progressWidth }} />
                    </div>

                    <span className="exam-question-type">◉ Pilihan Ganda</span>
                    <h2>{activeQuestion.question_text}</h2>
                    <div className="exam-answer-options">
                      {(activeQuestion.options || []).map((option) => {
                        const isSelected = answers[activeQuestion.id] === option.id;
                        return (
                          <button
                            className={`exam-answer-option${isSelected ? ' is-selected' : ''}`}
                            key={option.id}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => {
                              setAnswers((previous) => ({
                                ...previous,
                                [activeQuestion.id]: option.id,
                              }));
                              setActionError('');
                            }}
                          >
                            <span className="exam-answer-radio" />
                            <strong>{option.option_key}.</strong>
                            <span>{option.option_text}</span>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  <div className="exam-question-actions">
                    <button
                      className="exam-button exam-button-secondary"
                      type="button"
                      disabled={currentQuestionIndex === 0}
                      onClick={() => setCurrentQuestionIndex((index) => Math.max(0, index - 1))}
                    >
                      <span aria-hidden="true">←</span> Sebelumnya
                    </button>
                    {currentQuestionIndex < questions.length - 1 ? (
                      <button
                        className="exam-button exam-button-primary"
                        type="button"
                        onClick={() => setCurrentQuestionIndex((index) => Math.min(questions.length - 1, index + 1))}
                      >
                        Selanjutnya <span aria-hidden="true">→</span>
                      </button>
                    ) : (
                      <button
                        className="exam-button exam-button-primary"
                        type="button"
                        disabled={isSubmitting || answeredCount < questions.length}
                        onClick={submitAttempt}
                      >
                        {isSubmitting
                          ? 'Mengirim...'
                          : answeredCount < questions.length
                            ? `Jawab ${questions.length - answeredCount} soal lagi`
                            : 'Selesaikan Ujian'} <span aria-hidden="true">✓</span>
                      </button>
                    )}
                  </div>
                </section>
              )}
            </section>

            <aside className="exam-quiz-sidebar">
              <section className="exam-question-navigation">
                <h2>Daftar Soal</h2>
                <div className="exam-question-number-grid">
                  {questions.map((question, index) => {
                    const isAnswered = answers[question.id] != null;
                    return (
                      <button
                        className={[
                          index === currentQuestionIndex ? 'is-current' : '',
                          isAnswered ? 'is-answered' : '',
                        ].filter(Boolean).join(' ')}
                        key={question.id}
                        type="button"
                        aria-label={`Ke soal ${index + 1}${isAnswered ? ', sudah dijawab' : ', belum dijawab'}`}
                        aria-current={index === currentQuestionIndex ? 'step' : undefined}
                        onClick={() => setCurrentQuestionIndex(index)}
                      >
                        {index + 1}
                      </button>
                    );
                  })}
                </div>
                <div className="exam-question-legend">
                  <span><i className="is-answered" /> Sudah dijawab</span>
                  <span><i className="is-current" /> Sedang dikerjakan</span>
                  <span><i className="is-gray" /> Belum dijawab</span>
                </div>
                <p className="exam-finish-reminder"><b>i</b> Pastikan Anda menyelesaikan semua soal sebelum waktu habis.</p>
              </section>

              <section className="exam-info-card">
                <h2>Informasi Exam</h2>
                <div className="exam-info-simple">
                  <div>
                    <ExamIcon kind="book" />
                    <span><strong>Modul</strong><small>{selectedExam.meeting_number ? `${selectedExam.meeting_number}. ${selectedExam.meeting_title || selectedExam.description}` : 'Final Exam'}</small></span>
                  </div>
                  <div>
                    <ExamIcon kind="clipboard" />
                    <span><strong>Jumlah Soal</strong><small>{questions.length} soal</small></span>
                  </div>
                  <div>
                    <ExamIcon kind="clock" />
                    <span><strong>Durasi</strong><small>{selectedExam.duration_minutes} menit</small></span>
                  </div>
                  <div>
                    <ExamIcon kind="clipboard" />
                    <span><strong>Nilai Minimal</strong><small>{selectedExam.passing_score}%</small></span>
                  </div>
                </div>
                <p className="exam-finish-reminder"><b>i</b><span>Kerjakan semua soal dengan teliti.<br />Pastikan koneksi internet tetap stabil.</span></p>
              </section>
            </aside>
          </main>
        ) : pageMode === 'result' && result ? (
          <main className="exam-result-content">
            <section className={`exam-result-card${result.passed ? ' is-passed' : ''}`}>
              <div className="exam-result-mascot">
                <img src={dashboardMascot} alt="Maskot RPLearn memberi jempol" />
                <span>Usaha hebat!</span>
              </div>
              <div className="exam-result-summary">
                <span className="exam-result-eyebrow">HASIL LATIHAN</span>
                <div className={`exam-result-icon${result.passed ? ' is-passed' : ''}`}>
                  <ExamIcon kind={result.passed ? 'trophy' : 'clipboard'} />
                </div>
                <h1>
                  {result.passed
                    ? 'Selamat, kamu telah menyelesaikan latihan!'
                    : 'Latihan telah selesai!'}
                </h1>
                <p className="exam-result-exam-title">
                  {selectedExam?.title || result.attempt?.exam_title || 'Hasil ujian Anda'}
                </p>
                <p className="exam-result-encouragement">
                  {result.passed
                    ? `Kerja bagus, ${userName}! Terus pertahankan semangat belajarmu.`
                    : 'Kamu sudah berusaha dengan baik. Terus berlatih dan coba lagi, ya!'}
                </p>
                <div className="exam-result-score">
                  {Number(result.score) || 0}<span>/100</span>
                </div>
                <strong className={result.passed ? 'exam-result-status is-passed' : 'exam-result-status'}>
                  {result.passed ? 'Lulus' : 'Belum mencapai nilai minimal'}
                </strong>
                <p className="exam-result-detail">
                  Jawaban benar {result.correct_answers ?? result.attempt?.correct_answers ?? 0} dari {result.total_questions ?? result.attempt?.total_questions ?? 0} soal · Nilai minimal {result.passing_score || selectedExam?.passing_score || 70}%
                </p>
                <button className="exam-button exam-button-primary" type="button" onClick={returnToOverview}>
                  Kembali ke Exam
                </button>
              </div>
            </section>
            {Array.isArray(result.evaluations) && result.evaluations.length > 0 && (
              <section className="exam-review-card">
                <h2>Ringkasan Jawaban</h2>
                {result.evaluations.map((evaluation, index) => (
                  <article key={evaluation.question_id}>
                    <span className={evaluation.is_correct ? 'is-correct' : 'is-incorrect'}>
                      {evaluation.is_correct ? '✓' : '×'}
                    </span>
                    <div>
                      <strong>Soal {index + 1}: {evaluation.question_text}</strong>
                      <p>Jawaban benar: {evaluation.correct_key}. {evaluation.correct_text}</p>
                    </div>
                  </article>
                ))}
              </section>
            )}
          </main>
        ) : (
          <main className="exam-content">
            <section className="exam-overview-column">
              <header className="exam-page-heading">
                <span className="exam-page-heading-icon"><ExamIcon /></span>
                <div>
                  <h1>Exam</h1>
                  <p>Uji pemahaman kamu melalui Exam Check per modul dan Final Exam.</p>
                </div>
              </header>

              {pageError && (
                <div className="dashboard-error exam-inline-error" role="status">
                  <span aria-hidden="true">!</span>
                  <p>{pageError}</p>
                </div>
              )}
              {actionError && (
                <div className="dashboard-error exam-inline-error" role="alert">
                  <span aria-hidden="true">!</span>
                  <p>{actionError}</p>
                </div>
              )}

              <div className="exam-tabs" role="tablist" aria-label="Jenis ujian">
                <button
                  className={activeTab === 'check' ? 'is-active' : ''}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'check'}
                  onClick={() => setActiveTab('check')}
                >
                  <ExamIcon kind="book" /> Exam Check
                </button>
                <button
                  className={activeTab === 'final' ? 'is-active' : ''}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'final'}
                  aria-controls="exam-final-details"
                  onClick={() => setActiveTab('final')}
                >
                  <ExamIcon kind="trophy" /> Final Exam
                </button>
              </div>

              {activeTab === 'check' ? (
                <>
                <section className="exam-list-panel">
                  <header className="exam-list-heading">
                    <h2>Exam Check per Modul</h2>
                    <p>Kerjakan setiap modul untuk mengukur pemahamanmu.</p>
                  </header>
                  {isLoading ? (
                    <div className="exam-list-state" role="status">Memuat daftar ujian...</div>
                  ) : examsByType.examChecks.length ? (
                    <>
                      <div className="exam-check-list">
                        {paginatedExamChecks.map((exam) => {
                          const latestAttempt = getExamStatus(exam, historyByExam);
                          const isCompleted = latestAttempt?.status === 'completed';
                          const isInProgress = latestAttempt?.status === 'in_progress';
                          const meetingNumber = Number(exam.meeting_number);
                          const meetingProgress = meetingProgressByNumber.get(meetingNumber);
                          const hasMaterials = meetingProgress?.hasMaterials || false;
                          const isLocked = hasMaterials && !meetingProgress.isCompleted;
                          const isUnavailable = !hasMaterials || Number(exam.total_questions) <= 0;
                          return (
                            <article className="exam-check-row" key={exam.id}>
                              <span className="exam-module-number">{exam.meeting_number || '—'}</span>
                              <span className="exam-row-icon"><ExamIcon kind="book" /></span>
                              <div className="exam-row-copy">
                                <strong>Modul {exam.meeting_number || ''}</strong>
                                <span>{exam.description || exam.title}</span>
                                <small><ExamIcon kind="clipboard" /> {exam.total_questions} soal <i /> <ExamIcon kind="clock" /> {exam.duration_minutes} menit</small>
                              </div>
                              <div className="exam-row-score">
                                <span className={`exam-status-pill${isLocked ? ' is-locked' : isCompleted ? ' is-completed' : isInProgress ? ' is-progress' : isUnavailable ? ' is-unavailable' : ''}`}>
                                  <i /> {isLocked
                                    ? 'Materi belum selesai dibaca'
                                    : isCompleted
                                      ? 'Selesai'
                                      : isInProgress
                                        ? 'Belum selesai'
                                        : isUnavailable
                                          ? hasMaterials ? 'Soal belum tersedia' : 'Materi belum tersedia'
                                          : 'Tersedia'}
                                </span>
                                <small>Nilai Terbaik</small>
                                <strong>{isCompleted ? `${latestAttempt.score}%` : '—'}</strong>
                              </div>
                              {isLocked ? (
                                <button
                                  className="exam-row-button is-locked"
                                  type="button"
                                  disabled={isStarting}
                                  onClick={() => onNavigate?.('materials', { meetingNumber })}
                                >
                                  Selesaikan Materi
                                </button>
                              ) : isCompleted ? (
                                <button
                                  className="exam-row-button is-outline"
                                  type="button"
                                  disabled={isStarting}
                                  onClick={() => showAttemptResult(exam, latestAttempt)}
                                >
                                  Lihat Hasil
                                </button>
                              ) : (
                                <button
                                  className={`exam-row-button${isLocked ? ' is-locked' : isUnavailable ? ' is-unavailable' : ''}`}
                                  type="button"
                                  disabled={isStarting || isUnavailable}
                                  onClick={() => {
                                    beginExam(exam);
                                  }}
                                >
                                  {isLocked
                                    ? 'Selesaikan Materi'
                                    : isUnavailable
                                      ? hasMaterials ? 'Soal belum tersedia' : 'Materi belum tersedia'
                                      : isStarting ? 'Memuat...' : 'Mulai Exam'}
                                </button>
                              )}
                              <span className="exam-row-chevron" aria-hidden="true">›</span>
                            </article>
                          );
                        })}
                      </div>
                      {examsByType.examChecks.length > EXAMS_PER_PAGE && (
                        <nav className="exam-pagination" aria-label="Halaman Exam Check">
                          <button
                            type="button"
                            disabled={visibleExamPage === 1}
                            onClick={() => setCurrentExamPage((page) => Math.max(1, page - 1))}
                            aria-label="Halaman sebelumnya"
                          >
                            ‹
                          </button>
                          {Array.from({ length: examPageCount }, (_, index) => index + 1).map((page) => (
                            <button
                              type="button"
                              key={page}
                              className={page === visibleExamPage ? 'is-active' : ''}
                              onClick={() => setCurrentExamPage(page)}
                              aria-current={page === visibleExamPage ? 'page' : undefined}
                            >
                              {page}
                            </button>
                          ))}
                          <button
                            type="button"
                            disabled={visibleExamPage === examPageCount}
                            onClick={() =>
                              setCurrentExamPage((page) => Math.min(examPageCount, page + 1))
                            }
                            aria-label="Halaman berikutnya"
                          >
                            ›
                          </button>
                        </nav>
                      )}
                    </>
                  ) : (
                    <div className="exam-list-state">Belum ada Exam Check yang tersedia.</div>
                  )}
                </section>
                </>
              ) : (
                <section
                  className="exam-final-panel"
                  id="exam-final-details"
                  ref={finalExamPanelRef}
                  role="tabpanel"
                  aria-label="Detail Final Exam"
                  tabIndex={-1}
                >
                  {isLoading ? (
                    <div className="exam-list-state" role="status">Memuat Final Exam...</div>
                  ) : examsByType.finalExam ? (
                    <>
                      <span className="exam-final-icon"><ExamIcon kind="trophy" /></span>
                      <div className="exam-final-copy">
                        <h2>{examsByType.finalExam.title || 'Final Exam'}</h2>
                        <p>{examsByType.finalExam.description || 'Uji pemahaman menyeluruh dari seluruh materi Rekayasa Perangkat Lunak.'}</p>
                        <div className="exam-final-meta">
                          <span><ExamIcon kind="clipboard" /> {examsByType.finalExam.total_questions} soal</span>
                          <span><ExamIcon kind="clock" /> {examsByType.finalExam.duration_minutes} menit</span>
                          <span>Nilai minimal {examsByType.finalExam.passing_score}%</span>
                        </div>
                        {finalExamAttempt && (
                          <span className={`exam-status-pill ${finalExamPassed ? 'is-completed' : 'is-failed'}`}>
                            <i /> Nilai {finalExamScore}% · {finalExamPassed ? 'Lulus' : 'Belum lulus'}
                          </span>
                        )}
                        {finalExamAttempt ? (
                          <button
                            className="exam-button exam-button-primary"
                            type="button"
                            disabled={isStarting}
                            onClick={() => showAttemptResult(examsByType.finalExam, finalExamAttempt)}
                          >
                            {isStarting ? 'Memuat hasil...' : 'Lihat hasil'} <span aria-hidden="true">→</span>
                          </button>
                        ) : (
                          <button
                            className="exam-button exam-button-primary"
                            type="button"
                            disabled={isStarting || !allMaterialsRead || !allExamChecksCompleted}
                            onClick={() => beginExam(examsByType.finalExam)}
                          >
                            {isStarting
                              ? 'Memuat...'
                              : !allMaterialsRead
                                ? 'Selesaikan Seluruh Materi'
                                : allExamChecksCompleted
                                  ? 'Mulai Final Exam'
                                  : 'Selesaikan Semua Exam Check'} <span aria-hidden="true">→</span>
                          </button>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="exam-list-state">Final Exam belum tersedia.</div>
                  )}
                </section>
              )}
            </section>

            <aside className="exam-overview-aside" aria-label="Progres dan informasi ujian">
              <section className="exam-overview-progress-card">
                <h2>Progres Exam</h2>
                <div className="exam-overview-progress-main">
                  <div
                    className="exam-overview-ring"
                    style={{ '--exam-progress-degrees': `${progress * 3.6}deg` }}
                    role="img"
                    aria-label={`${completedCount} dari ${examsByType.examChecks.length} modul selesai`}
                  >
                    <div>
                      <strong>{completedCount}/{examsByType.examChecks.length}</strong>
                      <span>Modul Selesai</span>
                    </div>
                  </div>
                  <div className="exam-overview-stats">
                    <span><i className="is-green" /> Selesai <b>{completedCount}</b></span>
                    <span><i className="is-blue" /> Dalam Proses <b>{history.filter((attempt) => attempt.status === 'in_progress' && attempt.exam_type !== 'final_exam').length}</b></span>
                    <span><i className="is-gray" /> Belum Dimulai <b>{Math.max(0, examsByType.examChecks.length - completedCount)}</b></span>
                  </div>
                </div>
                <div className="exam-info-track"><i style={{ width: `${progress}%` }} /></div>
              </section>

              {examsByType.finalExam && (
                <section className="exam-final-summary-card">
                  <span className="exam-final-summary-icon"><ExamIcon kind="trophy" /></span>
                  <div>
                    <h2>Final Exam</h2>
                    <p>Setelah menyelesaikan semua modul, uji pemahaman keseluruhan materi RPL.</p>
                    <button
                      type="button"
                      aria-controls="exam-final-details"
                      onClick={() => setActiveTab('final')}
                    >
                      Lihat Detail
                    </button>
                  </div>
                  <span className="exam-row-chevron" aria-hidden="true">›</span>
                </section>
              )}

              <section className="exam-tips-card">
                <h2><ExamIcon kind="bulb" /> Tips Mengerjakan Exam</h2>
                <ul>
                  <li>Pelajari kembali materi modul sebelum mengerjakan exam.</li>
                  <li>Pastikan koneksi internet stabil.</li>
                  <li>Kerjakan dengan tenang dan teliti.</li>
                  <li>Manfaatkan waktu ujian dengan sebaik-baiknya.</li>
                </ul>
              </section>
            </aside>
          </main>
        )}
      </div>

      <ChatbotLauncher isDbConnected={backendOnline} />
    </div>
  );
}
