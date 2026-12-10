import type { CapacitorConfig } from '@capacitor/cli';

// האפליקציה טוענת את המשחק מהשרת החי (מולטיפלייר, שמירת עולמות ו-API צריכים שרת).
// כתובת השרת נקבעת במשתנה סביבה בזמן `cap sync`:
//   GOG_SERVER_URL=https://your-domain.example npm run android
// בלי המשתנה האפליקציה תציג את www/index.html עם הסבר.
const serverUrl = process.env.GOG_SERVER_URL;

const config: CapacitorConfig = {
  appId: 'il.gameofgods.app',
  appName: 'משחקי האלים',
  webDir: 'www',
  backgroundColor: '#2a2520',
  server: serverUrl
    ? { url: serverUrl, cleartext: serverUrl.startsWith('http://') }
    : undefined,
  android: {
    allowMixedContent: false,
  },
  ios: {
    contentInset: 'never',
  },
};

export default config;
