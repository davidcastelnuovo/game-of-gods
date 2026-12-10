# גרסת ארטיפקט (ליחיד, בלי שרת)

המשחק כקובץ HTML אחד שמתארח כארטיפקט ב-claude.ai. אין מולטיפלייר, אין חשבונות.

```bash
node artifact/build.mjs     # → artifact/dist/index.html
```

- `local-api.js` מממש את `/api/worlds` בדפדפן. `generateTerrain` מוזרק בזמן build מ-`server/worlds.js`, כך שהעולמות זהים לשרת.
- נשמרים רק ההבדלים מהעולם שנוצר (העולם דטרמיניסטי): כמה מאות בייטים במקום 4.5MB.
- אחסון: מאגר הנתונים של הארטיפקט (`claude.use("db")`, פרטי לכל משתמש) ועותק ב-localStorage.
- המונוליט מזהה את המצב לפי `window.GOG_LOCAL_API`: `api()` עובר ל-API המקומי, `connectWS` לא מתחבר, ומסך הכניסה מדולג.
- לפרסום מחדש: לבנות ולפרסם את `artifact/dist/index.html` לאותו ארטיפקט (capabilities: `db`, `user`).
