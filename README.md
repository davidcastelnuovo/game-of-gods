# משחקי האלים (Game of GODS)

משחק ווקסלים בדפדפן (Three.js) עם שרת Express, שמירת עולמות ומולטיפלייר WebSocket.
עובד במחשב ובטלפון, וגם כארטיפקט ב-claude.ai (ליחיד, בלי שרת).

## הרצה

```bash
cd client && npm install && npm run build   # בונה את המשחק ל-client/dist
cd ../server && npm install && node server.js
```

פתח **http://localhost:3000/** (כולל `?invite=` לקישורי הצטרפות).

פיתוח עם רענון חי: `node server.js` בטרמינל אחד ו-`cd client && npm run dev` בשני → http://localhost:5173/

## מבנה

| תיקייה | מה יש בה |
|--------|----------|
| `client/` | המשחק עצמו: מודולי ES לפי נושא, `media/` לכל הגרפיקה, `config/` לנתונים. פירוט ב-[client/README.md](./client/README.md) |
| `server/` | Express: חשבונות, שמירת עולמות, WebSocket למולטיפלייר. מגיש את `client/dist` |
| `shared/` | קוד משותף לשרת ולדפדפן (מחולל העולמות) |
| `mobile/` | עטיפת Capacitor לאנדרואיד ו-iOS. פירוט ב-[mobile/README.md](./mobile/README.md) |
| `docs/` | מסמכים (צינור נכסים תלת־ממד) |

## גרסת ארטיפקט

```bash
cd client && npm run build:artifact   # → client/dist-artifact/index.html, קובץ אחד
```

אותו קוד בדיוק, בלי חשבונות ומולטיפלייר. העולמות נוצרים בדפדפן ונשמרים כהבדלים בלבד (`client/src/net/local-api.js`).
