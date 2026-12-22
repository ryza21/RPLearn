const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

function getAuthHeader() {
  const token = sessionStorage.getItem('rplearn_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function dispatchNotificationFrame(frame, onEvent, onError) {
  let eventName = 'message';
  const dataLines = [];

  frame.split('\n').forEach((line) => {
    if (!line || line.startsWith(':')) return;
    const separator = line.indexOf(':');
    const field = separator < 0 ? line : line.slice(0, separator);
    const value = separator < 0 ? '' : line.slice(separator + 1).replace(/^ /, '');

    if (field === 'event') eventName = value;
    if (field === 'data') dataLines.push(value);
  });

  if (dataLines.length === 0) return;

  let payload;
  try {
    payload = JSON.parse(dataLines.join('\n'));
  } catch {
    onError(new Error('Format event notifikasi live tidak valid.'));
    return;
  }
  onEvent(eventName, payload);
}

function subscribeToNotificationEvents(onEvent, onError) {
  const controller = new AbortController();
  let isStopped = false;
  let retryTimeout = null;

  async function connect() {
    try {
      const response = await fetch(`${API_BASE}/notifications/stream`, {
        headers: { Accept: 'text/event-stream', ...getAuthHeader() },
        signal: controller.signal,
      });
      if (!response.ok) {
        const error = new Error(`Sambungan notifikasi live gagal (${response.status}).`);
        if (response.status === 401 || response.status === 403) {
          onError(error);
          return;
        }
        throw error;
      }
      if (!response.body) {
        throw new Error('Browser tidak mendukung stream notifikasi live.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      while (!isStopped) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');
        let frameBoundary = buffer.indexOf('\n\n');
        while (frameBoundary !== -1) {
          const frame = buffer.slice(0, frameBoundary);
          buffer = buffer.slice(frameBoundary + 2);
          dispatchNotificationFrame(frame, onEvent, onError);
          frameBoundary = buffer.indexOf('\n\n');
        }
      }

      if (!isStopped) throw new Error('Sambungan notifikasi live terputus.');
    } catch (error) {
      if (isStopped || error.name === 'AbortError') return;
      onError(error);
      retryTimeout = setTimeout(connect, 3000);
    }
  }

  connect();
  return () => {
    isStopped = true;
    controller.abort();
    if (retryTimeout) clearTimeout(retryTimeout);
  };
}

async function updateNotificationReadStatus(path) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'PATCH',
    headers: { ...getAuthHeader() },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Gagal memperbarui status notifikasi.');
  return data;
}

export const api = {
  resolveMediaUrl(url) {
    if (!url) return '';
    try {
      const resolvedUrl = new URL(url, API_BASE);
      return ['http:', 'https:'].includes(resolvedUrl.protocol) ? resolvedUrl.href : '';
    } catch {
      return '';
    }
  },

  // 1. Health
  async getHealth() {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error('Health check server gagal');
    return res.json();
  },

  async getNotifications() {
    const res = await fetch(`${API_BASE}/notifications?limit=100`, {
      headers: { ...getAuthHeader() },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal memuat notifikasi.');
    return data;
  },

  markNotificationRead(notificationId) {
    return updateNotificationReadStatus(`/notifications/${notificationId}/read`);
  },

  markAllNotificationsRead() {
    return updateNotificationReadStatus('/notifications/read-all');
  },

  subscribeToNotifications(onEvent, onError) {
    return subscribeToNotificationEvents(onEvent, onError);
  },

  // 2. Auth (Task 1 & 2)
  async registerByRole(registrationType, payload, identityDocument) {
    const routes = {
      'student/school': '/auth/register/student/school',
      'student/university': '/auth/register/student/university',
      'mentor/teacher': '/auth/register/mentor/teacher',
      'mentor/lecturer': '/auth/register/mentor/lecturer',
    };
    const route = routes[registrationType];
    if (!route) throw new Error('Jenis pendaftaran tidak valid.');

    const isMentor = registrationType.startsWith('mentor/');
    let body;
    const headers = {};
    if (isMentor) {
      if (!identityDocument) throw new Error('Dokumen identitas profesi wajib diunggah.');
      body = new FormData();
      Object.entries(payload).forEach(([key, value]) => body.append(key, value));
      body.append('identity_document', identityDocument);
    } else {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(payload);
    }

    const res = await fetch(`${API_BASE}${route}`, { method: 'POST', headers, body });
    const data = await res.json();
    if (!res.ok) {
      const fieldError = Object.values(data.errors || {}).flat()[0];
      throw new Error(fieldError || data.message || 'Registrasi gagal');
    }
    return data;
  },

  async login(email, password) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Login gagal');
    if (data.data?.token) sessionStorage.setItem('rplearn_token', data.data.token);
    return data;
  },

  async getGoogleIdentity(authorizationCode) {
    const res = await fetch(`${API_BASE}/auth/google/identity`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XmlHttpRequest',
      },
      body: JSON.stringify({ code: authorizationCode }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Verifikasi identitas Google gagal');
    return data;
  },

  async googleLogin(authorizationCode, invitationCode = '') {
    const res = await fetch(`${API_BASE}/auth/google`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XmlHttpRequest',
      },
      body: JSON.stringify({
        code: authorizationCode,
        invitation_code: invitationCode || undefined,
        terms_accepted: true,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Login Google gagal');
    if (data.data?.token) sessionStorage.setItem('rplearn_token', data.data.token);
    return data;
  },

  async getMe() {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Sesi autentikasi telah berakhir');
    return res.json();
  },

  async updateProfile(profile) {
    const res = await fetch(`${API_BASE}/auth/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(profile),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal memperbarui profil');
    return data;
  },

  async uploadProfileAvatar(file) {
    const formData = new FormData();
    formData.append('avatar', file);
    const res = await fetch(`${API_BASE}/auth/profile/avatar`, {
      method: 'POST',
      headers: { ...getAuthHeader() },
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal mengunggah foto profil');
    return data;
  },

  async getDashboardSummary() {
    const res = await fetch(`${API_BASE}/dashboard`, {
      headers: { ...getAuthHeader() },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal memuat ringkasan dashboard');
    return data;
  },

  async getInstructorDashboard() {
    const res = await fetch(`${API_BASE}/mentor/dashboard`, {
      headers: { ...getAuthHeader() },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal memuat dashboard instructor');
    return data;
  },

  async getMentorProfile() {
    const res = await fetch(`${API_BASE}/mentor/profile`, {
      headers: { ...getAuthHeader() },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal memuat profil mentor');
    return data;
  },

  async updateMentorProfile(profile) {
    const res = await fetch(`${API_BASE}/mentor/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(profile),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal memperbarui profil mentor');
    return data;
  },

  async getStudentInvitations() {
    const res = await fetch(`${API_BASE}/student/invitations`, {
      headers: { ...getAuthHeader() },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal memuat undangan masuk.');
    return data;
  },

  async respondToStudentInvitation(invitationId, action, studentType) {
    if (!['accept', 'reject'].includes(action)) {
      throw new Error('Tindakan undangan tidak valid.');
    }

    const res = await fetch(`${API_BASE}/student/invitations/${invitationId}/${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(action === 'accept' && studentType
        ? { student_type: studentType }
        : {}),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal memperbarui undangan.');
    return data;
  },

  async getMentorInvitations() {
    const res = await fetch(`${API_BASE}/mentor/invitations`, {
      headers: { ...getAuthHeader() },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal memuat riwayat undangan');
    return data;
  },

  async createMentorInvitation(studentEmail) {
    const res = await fetch(`${API_BASE}/mentor/invitations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ student_email: studentEmail }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal membuat undangan');
    return data;
  },

  async getMentorInvitation(invitationId) {
    const res = await fetch(`${API_BASE}/mentor/invitations/${invitationId}`, {
      headers: { ...getAuthHeader() },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal memuat detail undangan');
    return data;
  },

  async resendMentorInvitation(invitationId) {
    const res = await fetch(`${API_BASE}/mentor/invitations/${invitationId}/resend`, {
      method: 'POST',
      headers: { ...getAuthHeader() },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal mengirim ulang undangan');
    return data;
  },

  async revokeMentorInvitation(invitationId) {
    const res = await fetch(`${API_BASE}/mentor/invitations/${invitationId}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal membatalkan undangan');
    return data;
  },

  // 3. Materi RPL (Task 3: 12 Modul)
  async getMeetings() {
    const res = await fetch(`${API_BASE}/meetings`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Gagal memuat daftar modul RPL');
    return res.json();
  },

  async getMeetingDetail(meetingNumber) {
    const res = await fetch(`${API_BASE}/meetings/${meetingNumber}`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Gagal memuat detail modul');
    return res.json();
  },

  async createMeeting(payload) {
    const res = await fetch(`${API_BASE}/mentor/meetings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal menambahkan modul');
    return data;
  },

  async updateMeeting(meetingNumber, payload) {
    const res = await fetch(`${API_BASE}/mentor/meetings/${meetingNumber}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal memperbarui modul');
    return data;
  },

  async deleteMeeting(meetingNumber) {
    const res = await fetch(`${API_BASE}/mentor/meetings/${meetingNumber}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal menghapus modul');
    return data;
  },

  async getSubmaterialDetail(submaterialId) {
    const res = await fetch(`${API_BASE}/submaterials/${submaterialId}`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Gagal memuat detail submateri');
    return res.json();
  },

  async markProgress(submaterialId) {
    const res = await fetch(`${API_BASE}/progress`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ submaterial_id: submaterialId }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal menyimpan progres');
    return data;
  },

  // 4. Latihan dan Evaluasi (Task 4: Exam Check & Final Exam)
  async getExams() {
    const res = await fetch(`${API_BASE}/exams`);
    if (!res.ok) throw new Error('Gagal memuat daftar ujian');
    return res.json();
  },

  async getExamHistory() {
    const res = await fetch(`${API_BASE}/exams/history/my`, {
      headers: { ...getAuthHeader() },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal memuat riwayat ujian');
    return data;
  },

  async getGradeReportPDFData() {
    const res = await fetch(`${API_BASE}/results/export/pdf-data`, {
      headers: { ...getAuthHeader() },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal memuat transkrip nilai');
    return data;
  },

  async getExamAttempt(attemptId) {
    const res = await fetch(`${API_BASE}/exams/attempts/${attemptId}`, {
      headers: { ...getAuthHeader() },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal memuat hasil ujian');
    return data;
  },

  async getExamQuestions(examId) {
    const res = await fetch(`${API_BASE}/exams/${examId}/questions`, {
      headers: { ...getAuthHeader() },
    });
    const data = await res.json();
    if (!res.ok) {
      const error = new Error(data.message || 'Gagal memuat soal ujian');
      error.status = res.status;
      throw error;
    }
    return data;
  },

  async startExam(examId) {
    const res = await fetch(`${API_BASE}/exams/${examId}/start`, {
      method: 'POST',
      headers: { ...getAuthHeader() },
    });
    const data = await res.json();
    if (!res.ok) {
      const error = new Error(data.message || 'Gagal memulai ujian');
      error.status = res.status;
      throw error;
    }
    return data;
  },

  async submitExam(examId, attemptId, answers) {
    const res = await fetch(`${API_BASE}/exams/${examId}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ attempt_id: attemptId, answers }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal mengirim jawaban');
    return data;
  },

  // 5. AI Chatbot (Task 5)
  async sendChatMessage(message, conversationId = null) {
    const res = await fetch(`${API_BASE}/chat/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ message, conversation_id: conversationId }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal mengirim pesan ke AI');
    return data;
  },

  async getChatConversations() {
    const res = await fetch(`${API_BASE}/chat/conversations`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Gagal memuat riwayat percakapan');
    return res.json();
  },
};

export default api;
