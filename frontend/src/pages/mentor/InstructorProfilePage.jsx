import { useEffect, useRef, useState } from 'react';
import InstructorSidebar from '../../components/mentor/InstructorSidebar';
import InstructorTopbar from '../../components/mentor/InstructorTopbar';
import { api } from '../../services/api';
import './InstructorDashboardPage.css';
import '../pelajar/ProfilePage.css';
import './InstructorProfilePage.css';

const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_AVATAR_SIZE = 5 * 1024 * 1024;

export default function InstructorProfilePage({ initialUser, onLogout, onNavigate }) {
  const [profile, setProfile] = useState(initialUser || null);
  const [draftName, setDraftName] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const fileInputRef = useRef(null);
  const avatarPreviewUrlRef = useRef('');

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      const [profileResult, userResult] = await Promise.allSettled([
        api.getMentorProfile(),
        initialUser
          ? Promise.resolve({ data: { user: initialUser } })
          : api.getMe(),
      ]);
      if (!active) return;

      const mentorProfile = profileResult.status === 'fulfilled'
        ? profileResult.value?.data
        : null;
      const fallbackUser = userResult.status === 'fulfilled'
        ? userResult.value?.data?.user
        : null;
      if (mentorProfile?.id) {
        setProfile(mentorProfile);
      } else if (fallbackUser?.id) {
        setProfile(fallbackUser);
      } else {
        const error = profileResult.status === 'rejected'
          ? profileResult.reason
          : userResult.status === 'rejected'
            ? userResult.reason
            : null;
        setErrorMessage(error?.message || 'Data profil mentor tidak tersedia.');
      }
      setIsLoading(false);
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [initialUser]);

  useEffect(() => () => {
    if (avatarPreviewUrlRef.current) URL.revokeObjectURL(avatarPreviewUrlRef.current);
  }, []);

  function updateAvatarPreview(file) {
    if (avatarPreviewUrlRef.current) URL.revokeObjectURL(avatarPreviewUrlRef.current);
    const previewUrl = file ? URL.createObjectURL(file) : '';
    avatarPreviewUrlRef.current = previewUrl;
    setAvatarPreviewUrl(previewUrl);
  }

  function startEditing() {
    setDraftName(profile?.full_name || profile?.name || '');
    updateAvatarPreview(null);
    setAvatarFile(null);
    setRemoveAvatar(false);
    setErrorMessage('');
    setSuccessMessage('');
    setIsEditing(true);
  }

  function selectAvatar(file) {
    if (!file) return;
    if (!AVATAR_TYPES.includes(file.type)) {
      updateAvatarPreview(null);
      setAvatarFile(null);
      setRemoveAvatar(false);
      setErrorMessage('Pilih foto berformat JPG, PNG, atau WebP.');
      return;
    }
    if (file.size > MAX_AVATAR_SIZE) {
      updateAvatarPreview(null);
      setAvatarFile(null);
      setRemoveAvatar(false);
      setErrorMessage('Ukuran foto profil maksimal 5 MB.');
      return;
    }
    updateAvatarPreview(file);
    setAvatarFile(file);
    setRemoveAvatar(false);
    setErrorMessage('');
  }

  async function saveProfile(event) {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setIsSaving(true);

    try {
      let avatarUrl = profile?.avatar_url || null;
      if (avatarFile) {
        const uploadResponse = await api.uploadProfileAvatar(avatarFile);
        avatarUrl = uploadResponse.data?.avatar_url;
        if (!avatarUrl) throw new Error('Foto profil berhasil diunggah tetapi URL tidak tersedia.');
      }

      const response = await api.updateMentorProfile({
        full_name: draftName,
        avatar_url: avatarUrl,
        remove_avatar: !avatarFile && removeAvatar,
      });
      if (!response?.data?.id) throw new Error('Data profil dari server tidak sesuai.');
      setProfile(response.data);
      setIsEditing(false);
      updateAvatarPreview(null);
      setAvatarFile(null);
      setRemoveAvatar(false);
      setSuccessMessage('Profil berhasil diperbarui.');
    } catch (error) {
      setErrorMessage(error.message || 'Gagal memperbarui profil mentor.');
    } finally {
      setIsSaving(false);
    }
  }

  const avatarUrl = removeAvatar
    ? ''
    : avatarPreviewUrl || api.resolveMediaUrl(profile?.avatar_url);
  const displayName = profile?.full_name || profile?.name || 'Mentor';
  const profileDetails = [
    ['Jenis mentor', profile?.mentor_type || 'Belum diisi'],
    ['Institusi', profile?.school_name || profile?.university_name || 'Belum diisi'],
    ['Tingkat pendidikan', profile?.education_level || 'Belum diisi'],
    ['Program studi', profile?.study_program || 'Belum diisi'],
    ['Identitas pengajar', profile?.nuptk || profile?.nip || profile?.lecturer_identity_number || 'Belum diisi'],
  ];
  const accountDetails = [
    ['Email', profile?.email || 'Belum tersedia'],
    ['Telepon', profile?.phone || 'Belum diisi'],
    ['Status akun', profile?.account_status || 'Aktif'],
    ['Persetujuan', profile?.approval_status || 'Belum diketahui'],
  ];

  return (
    <div className="instructor-layout">
      <InstructorSidebar activeItem="profile" onNavigate={onNavigate} />
      <div className="instructor-main">
        <InstructorTopbar
          user={profile}
          onLogout={onLogout}
          onNavigate={onNavigate}
          pageTitle="Profil"
        />
        <main className="instructor-content instructor-profile-content">
          <div className="instructor-page-heading">
            <h1>Profil Saya</h1>
            <p>Informasi akun dan identitas profesional Mentor.</p>
          </div>

          {errorMessage && !isEditing && <div className="instructor-error" role="alert">{errorMessage}</div>}
          {successMessage && <div className="instructor-profile-success" role="status">{successMessage}</div>}

          {isLoading ? (
            <div className="profile-loading" role="status">Memuat profil...</div>
          ) : profile ? (
            <div className="profile-grid instructor-profile-grid">
              <div className="profile-main-column">
                <section className="profile-identity-card">
                  <div className="profile-avatar">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="" />
                    ) : (
                      <span>{displayName.slice(0, 1).toUpperCase()}</span>
                    )}
                  </div>
                  <div className="profile-identity-copy">
                    <h1>{displayName}</h1>
                    <span className="profile-role">
                      {profile.mentor_type || 'Mentor'}
                    </span>
                    <p>{profile.email || 'Email belum tersedia'}</p>
                  </div>
                  <button className="profile-edit-button" type="button" onClick={startEditing}>
                    Ubah Profil
                  </button>
                </section>

                <section className="profile-learning-card instructor-profile-information">
                  <h2>Informasi Profesional Mentor</h2>
                  <dl className="instructor-profile-details">
                    {profileDetails.map(([label, value]) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              </div>

              <aside className="profile-activity-card instructor-profile-account-card">
                <h2>Informasi Akun</h2>
                {accountDetails.map(([label, value]) => (
                  <div className="instructor-profile-account-item" key={label}>
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
              </aside>
            </div>
          ) : null}
        </main>
      </div>

      {isEditing && (
        <div
          className="profile-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSaving) {
              setIsEditing(false);
              updateAvatarPreview(null);
              setAvatarFile(null);
              setRemoveAvatar(false);
              setErrorMessage('');
            }
          }}
        >
          <section className="profile-edit-modal" role="dialog" aria-modal="true" aria-labelledby="mentor-profile-edit-title">
            <header>
              <div>
                <h2 id="mentor-profile-edit-title">Ubah Profil Mentor</h2>
                <p>Perbarui nama dan foto profil akun Anda.</p>
              </div>
              <button
                type="button"
                aria-label="Tutup"
                disabled={isSaving}
                onClick={() => {
                  setIsEditing(false);
                  updateAvatarPreview(null);
                  setAvatarFile(null);
                  setRemoveAvatar(false);
                  setErrorMessage('');
                }}
              >
                ×
              </button>
            </header>
            <form onSubmit={saveProfile}>
              <label>
                Nama lengkap
                <input
                  required
                  minLength={2}
                  maxLength={100}
                  value={draftName}
                  onChange={(event) => setDraftName(event.target.value)}
                />
              </label>
              <div className="profile-avatar-editor">
                <div className="profile-avatar-editor-preview">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Pratinjau foto profil" />
                  ) : (
                    <span>{displayName.slice(0, 1).toUpperCase()}</span>
                  )}
                </div>
                <div className="profile-avatar-editor-actions">
                  <strong>Foto profil</strong>
                  <div>
                    <button type="button" disabled={isSaving} onClick={() => fileInputRef.current?.click()}>
                      Unggah foto
                    </button>
                    <button
                      type="button"
                      disabled={isSaving || removeAvatar || (!avatarFile && !profile.avatar_url)}
                      onClick={() => {
                        updateAvatarPreview(null);
                        setAvatarFile(null);
                        setRemoveAvatar(true);
                        setErrorMessage('');
                      }}
                    >
                      Hapus foto
                    </button>
                  </div>
                  <small>JPG, PNG, atau WebP · Maksimal 5 MB</small>
                  {removeAvatar && <small>Foto akan dihapus setelah perubahan disimpan.</small>}
                  <input
                    ref={fileInputRef}
                    className="profile-avatar-file-input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event) => {
                      selectAvatar(event.target.files?.[0]);
                      event.target.value = '';
                    }}
                  />
                </div>
              </div>
              {errorMessage && <p className="profile-modal-error" role="alert">{errorMessage}</p>}
              <footer>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => {
                    setIsEditing(false);
                    updateAvatarPreview(null);
                    setAvatarFile(null);
                    setRemoveAvatar(false);
                    setErrorMessage('');
                  }}
                >
                  Batal
                </button>
                <button type="submit" disabled={isSaving}>
                  {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
