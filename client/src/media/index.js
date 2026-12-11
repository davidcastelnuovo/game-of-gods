/**
 * media/ — כל הגרפיקה של המשחק במקום אחד.
 *
 * images/<set>/<name>.jpg   תמונות כרטיסים (אלים, נשקים, תלבושות, יצורים)
 * textures/                  טקסטורות בלוקים (נוצרות מקוד, פיקסל-ארט)
 * sprites/                   ספרייטים SVG לכרטיסי מבנים ואלים
 *
 * להחלפת תמונה: מחליפים את הקובץ באותו שם. אין צורך לגעת בקוד.
 */

const files = import.meta.glob('./images/*/*.{jpg,png}', { eager: true, query: '?url', import: 'default' });

/** מחזיר { name: url } לכל הקבצים בתיקייה images/<set>/ */
export function imageSet(set) {
  const out = {};
  for (const [path, url] of Object.entries(files)) {
    const m = path.match(/^\.\/images\/([^/]+)\/([^/]+)\.(jpg|png)$/);
    if (m && m[1] === set) out[m[2]] = url;
  }
  return out;
}
