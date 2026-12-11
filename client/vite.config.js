import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const SEARCH_META =
  'משחק ווקסלים תלת־ממדי בדפדפן בעולם של אלי יוון: בוחרים אל ונשק, בונים ושוברים בלוקים באיי הקיקלדים, ' +
  'נלחמים ביצורים מיתולוגיים ומשתמשים בכוחות האל. משחק בסגנון בנייה וארגז חול עם בקרי מקלדת ועכבר או מגע בטלפון. ' +
  'Game of Gods voxel sandbox.';

/** גרסת ארטיפקט: בלי manifest/אייקונים (אין שרת שיגיש אותם), עם תיאור לחיפוש ב-claude.ai */
function artifactHtml() {
  return {
    name: 'gog-artifact-html',
    transformIndexHtml(html) {
      return html
        .replace(/\s*<link rel="(manifest|apple-touch-icon)"[^>]*>/g, '')
        .replace('</title>', `</title>\n<meta name="claude:search" content="${SEARCH_META}">`);
    },
  };
}

export default defineConfig(({ mode }) => {
  const artifact = mode === 'artifact';
  return {
    root: '.',
    plugins: artifact ? [artifactHtml(), viteSingleFile()] : [],
    server: {
      port: 5173,
      strictPort: true,
      fs: { allow: ['..'] }, // shared/terrain.mjs
      proxy: {
        '/api': { target: 'http://localhost:3000', changeOrigin: true },
        '/ws': { target: 'ws://localhost:3000', ws: true },
      },
    },
    build: {
      outDir: artifact ? 'dist-artifact' : 'dist',
      emptyOutDir: true,
      sourcemap: !artifact,
      chunkSizeWarningLimit: 1500,
      ...(artifact ? { copyPublicDir: false } : {}),
    },
  };
});
