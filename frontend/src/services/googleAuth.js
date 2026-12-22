const GOOGLE_GSI_URL = 'https://accounts.google.com/gsi/client';

let googleScriptPromise = null;

function loadGoogleIdentityServices() {
  if (window.google?.accounts?.oauth2) return Promise.resolve(window.google);
  if (googleScriptPromise) return googleScriptPromise;

  googleScriptPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector(`script[src="${GOOGLE_GSI_URL}"]`);
    const script = existingScript || document.createElement('script');

    const handleLoad = () => {
      if (window.google?.accounts?.oauth2) resolve(window.google);
      else {
        googleScriptPromise = null;
        reject(new Error('Google Identity Services tidak dapat dimuat.'));
      }
    };

    const handleError = () => {
      googleScriptPromise = null;
      reject(new Error('Gagal memuat Google Sign-In.'));
    };

    script.addEventListener('load', handleLoad, { once: true });
    script.addEventListener('error', handleError, { once: true });

    if (!existingScript) {
      script.src = GOOGLE_GSI_URL;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  });

  return googleScriptPromise;
}

export async function signInWithGoogle() {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  if (!clientId) {
    throw new Error(
      'Google OAuth belum dikonfigurasi. Isi VITE_GOOGLE_CLIENT_ID di frontend/.env.'
    );
  }

  const google = await loadGoogleIdentityServices();

  return new Promise((resolve, reject) => {
    const codeClient = google.accounts.oauth2.initCodeClient({
      client_id: clientId,
      scope: 'openid email profile',
      ux_mode: 'popup',
      select_account: false,
      callback: (response) => {
        if (response.error) {
          reject(new Error(response.error_description || 'Login Google dibatalkan.'));
          return;
        }
        if (!response.code) {
          reject(new Error('Google tidak mengembalikan kode otorisasi.'));
          return;
        }
        resolve(response.code);
      },
      error_callback: (error) => {
        reject(new Error(error.message || 'Login Google dibatalkan.'));
      },
    });

    codeClient.requestCode();
  });
}
