export const firebaseConfig = {
  apiKey: 'AIzaSyBSruMEsu_LS9p2rTSXLzFf9tEP1lc11Co',
  authDomain: 'draftline-fb539.firebaseapp.com',
  projectId: 'draftline-fb539',
  storageBucket: 'draftline-fb539.firebasestorage.app',
  messagingSenderId: '85991483704',
  appId: '1:85991483704:web:826f5ae318a6b13e2e79cd',
  recaptchaSiteKey: '6LcDizMuAAAAAAKgmL49rVdOcaVQMq3SixFovhRT'
};

const configured = Object.values(firebaseConfig).every(value => value.trim());
// The empty-config editor can start even when the CDN is unreachable.
const [appSdk, appCheckSdk] = configured ? await Promise.all([
  import('https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js'),
  import('https://www.gstatic.com/firebasejs/12.6.0/firebase-app-check.js')
]) : [];

export function initFirebase() {
  if (!configured) return null;
  const { initializeAppCheck, ReCaptchaEnterpriseProvider } = appCheckSdk;
  const { recaptchaSiteKey, ...appConfig } = firebaseConfig;
  const app = appSdk.initializeApp(appConfig);
  initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(recaptchaSiteKey),
    isTokenAutoRefreshEnabled: true
  });
  return app;
}
