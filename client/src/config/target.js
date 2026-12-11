/**
 * לאן נבנה המשחק:
 *   server   — npm run build           → client/dist, מוגש מ-server/ (חשבונות, מולטיפלייר)
 *   artifact — npm run build:artifact  → client/dist-artifact/index.html, קובץ אחד בלי שרת
 */
export const IS_ARTIFACT = import.meta.env.MODE === 'artifact';
