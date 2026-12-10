// בונה את גרסת הארטיפקט: קובץ HTML אחד, בלי שרת.
//   node artifact/build.mjs   →   artifact/dist/index.html
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const inline = (code) => '<script>\n' + code.replace(/<\/script/gi, '<\\/script') + '\n</script>';

// generateTerrain והעזרים שלו — אותו קוד בדיוק כמו בשרת
const worlds = read('server/worlds.js');
const a = worlds.indexOf('// ── Terrain Generation');
const b = worlds.indexOf('// ── GET /api/worlds — list');
if (a < 0 || b < 0) throw new Error('could not find terrain generator in server/worlds.js');
const localApi = read('artifact/local-api.js').replace('/*__GENERATE_TERRAIN__*/', worlds.slice(a, b));

let html = read('minecraft-chaluton.html');
const swap = (from, to) => {
  if (!html.includes(from)) throw new Error('missing in monolith: ' + from);
  html = html.replace(from, () => to);
};

swap('<link rel="manifest" href="/mobile/web/manifest.webmanifest">\n', '');
swap('<link rel="apple-touch-icon" href="/mobile/web/icons/apple-touch-icon.png">\n', '');
swap('<script src="/mobile/web/pointer-lock-shim.js"></script>', inline(read('mobile/web/pointer-lock-shim.js')));
swap('<script src="/mobile/web/touch-controls.js"></script>', inline(read('mobile/web/touch-controls.js')));
// ה-API המקומי חייב להיות מוגדר לפני הסקריפט הראשי
swap('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>',
  '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>\n' + inline(localApi));
swap('<title>משחקי האלים ⚡ Game of GODS</title>',
  '<title>משחקי האלים ⚡ Game of GODS</title>\n' +
  '<meta name="claude:search" content="משחק ווקסלים תלת־ממדי בדפדפן בעולם של אלי יוון: בוחרים אל ונשק, בונים ושוברים בלוקים באיי הקיקלדים, נלחמים ביצורים מיתולוגיים ומשתמשים בכוחות האל. משחק בסגנון בנייה וארגז חול עם בקרי מקלדת ועכבר או מגע בטלפון. Game of Gods voxel sandbox.">\n' +
  '<style>#inviteBtn, #logoutBtn, .inviteRow, #worldSelectScreen .gpDivider { display:none !important; }</style>');

mkdirSync(join(root, 'artifact/dist'), { recursive: true });
writeFileSync(join(root, 'artifact/dist/index.html'), html);
console.log('artifact/dist/index.html', (html.length / 1e6).toFixed(2) + ' MB');
