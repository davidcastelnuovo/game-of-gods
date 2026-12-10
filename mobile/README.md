# משחקי האלים במובייל

שתי שכבות:

1. **מגע** — בתוך המשחק עצמו, ב-`client/src/mobile/` (עובד בכל דפדפן נייד, וגם בתוך האפליקציה). manifest ואייקונים ב-`client/public/`.
2. **`app/`** — עטיפת [Capacitor](https://capacitorjs.com) שהופכת את המשחק לאפליקציה לאנדרואיד ו-iOS.

## 1. מגע ו-PWA

| קובץ | תפקיד |
|------|-------|
| `client/src/mobile/pointer-lock-shim.js` | מדמה Pointer Lock במכשירי מגע (iOS לא תומך בו), כך שכל הקוד שבודק `locked` עובד כרגיל. חוסם אירועי עכבר "תאימות" שהדפדפן שולח אחרי נגיעה. |
| `client/src/mobile/touch-controls.js` | שני ג'ויסטיקים ומחוות. שולח אירועי מקלדת/עכבר שהמשחק כבר מכיר, דרך הגשר `window.GOG` ב-`main.js`. |
| `client/src/styles/touch.css` | פריסת מובייל. |
| `client/public/manifest.webmanifest`, `icons/` | התקנה למסך הבית (PWA), מסך מלא לרוחב. |

**בקרים** (בלי כפתורים על המסך):

| מחווה | פעולה |
|---|---|
| ג'ויסטיק שמאלי | הליכה קדימה/אחורה/לצדדים. בטיסה: הליכה עם מבט למעלה/למטה = עלייה/ירידה |
| ג'ויסטיק ימני | סיבוב המבט. הקשה = קפיצה (⤒), הקשה כפולה = טיסה ונחיתה (🕊️). בטיסה: הבט למעלה/למטה וזוז קדימה כדי לעלות/לרדת |
| גרירה על המסך | גם סיבוב מבט |
| הקשה על המסך | שבירה / תקיפה (במרכז הכוונת) |
| לחיצה ארוכה על המסך | הנחת בלוק או פריט שנבחר |
| 📚 | תפריט: בלוקים, מבנים, דלתות, יצורים, תלבושות |

**בדיקה בדסקטופ:** פתח `http://localhost:3000/?touch=1` עם אמולציית מכשיר ב-DevTools.
`?touch=0` מכבה את מצב המגע גם בטלפון.

## 2. אפליקציה (`app/`)

האפליקציה טוענת את המשחק מהשרת החי (צריך שרת בשביל התחברות, שמירת עולמות ומולטיפלייר), לכן קודם צריך שהשרת יהיה פרוס בכתובת HTTPS.

```bash
cd mobile/app
npm install
npx cap add android        # פעם ראשונה
npx cap add ios            # פעם ראשונה, דורש Mac + Xcode

GOG_SERVER_URL=https://YOUR-SERVER npm run android   # פותח Android Studio
GOG_SERVER_URL=https://YOUR-SERVER npm run ios       # פותח Xcode
```

מ-Android Studio / Xcode בונים APK/AAB או IPA ומעלים ל-Google Play / App Store.

**דרישות:** Node 24+, Android Studio (אנדרואיד), Mac עם Xcode (iOS).
