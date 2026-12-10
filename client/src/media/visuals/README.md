# media/visuals: מראה של איים יווניים

כל העיצוב הגרפי החדש במקום אחד: טקסטורות, ים, שמיים, שמש, עננים, סירה ואנימציות.
אין כאן שום import מקוד המשחק. כל קובץ מייצא factory פשוט, ו-`render/` ו-`config/` מחברים אותו.

## איפה משנים מה

| רוצים לשנות | קובץ |
|---|---|
| צבע כלשהו (טיח, כחול, ים, שמיים, סירה) | `palette.js` |
| כמה מפוקסל (רזולוציית טקסטורה, פיקסל מסך, פסי צבע בים) | `style.js` |
| איך נראה בלוק מסוים | `textures/blocks/<שם>.js` |
| צעדי ציור משותפים (אבנים, סדקים, לכלוך תחתון) | `textures/painters.js` |
| גלים (גובה, אורך, מהירות) | `sea/waves.js`: אותה הגדרה משמשת את ה-shader ואת הציפה של הסירה |

## מבנה

```
palette.js            כל הצבעים
style.js              כל ה"כמה פיקסלים"
index.js              ייצוא מרוכז
textures/
  noise.js            רעש דטרמיניסטי שחוזר על עצמו (טקסטורות בלי תפרים)
  color.js            mix / shade / ramp
  surface.js          באפר פיקסלים → CanvasTexture חד
  painters.js         צעדי ציור לשימוש חוזר
  block-textures.js   רישום: id של בלוק → טקסטורות וחומרים (עם cache)
  blocks/*.js         בלוק או משפחת בלוקים לכל קובץ
sky/                  כיפת שמיים, שמש, עננים, מחזור יום-לילה
sea/                  ים פתוח מונפש + הגדרת הגלים
models/boat.js        קאיקי יווני
animations/           דמות (idle, walk, run, swim, row, sit, wave), סירה, שובל קצף
post/pixelate.js      פיקסול מסך עדין (רינדור ברזולוציה נמוכה + הגדלה חדה)
preview/              עמוד תצוגה (לא נכנס למשחק)
```

## תצוגה

```
cd client && npm install && npm run dev
# http://localhost:5173/src/media/visuals/preview/
```

## חיבור למשחק (לביצוע ב-render/ ו-world/)

```js
import { createSky, createSea, createBlockMaterials, hasBlockLook,
         setScreenPixelation, createBoat, animateBoat, animateCharacter, poseFor } from '../media/visuals/index.js';

// render/renderer.js, אחרי יצירת ה-renderer
setScreenPixelation(renderer);

// render/sky.js: מחליף את setupSky/updateSky
const sky = createSky(scene, { sun, hemi: hemiLight, ambient });
const sea = createSea(scene);
// בכל פריים:
sky.update(dt, camera);
sea.update(dt, camera, sky);

// media/textures/block-textures.js → getPixelMats(id)
if (hasBlockLook(id)) return createBlockMaterials(id);   // אותו סדר פאות [+x,-x,+y,-y,+z,-z]

// player/player.js: במקום חישובי הזרועות והרגליים הידניים
animateCharacter(playerBody, poseFor({ speed, inWater, inBoat, rowing }), t, dt);

// סירה
const boat = createBoat(); scene.add(boat);
animateBoat(boat, sea.time, dt, { speed });
```

הערות:
- `createSky` מקבל את האורות הקיימים ומעדכן צבע ועוצמה. אם יש fog הוא צובע אותו בצבע האופק.
- גובה פני הים הוא `SEA_LEVEL` (5.45) כדי לשבת מעל בלוקי המים בגובה 5. כשהים החי מחובר אפשר להפסיק לייצר בלוקי מים בים הפתוח.
- `animateCharacter` קורא את `userData.{rArm,lArm,rLeg,lLeg,torso,headMesh}`, אותם שמות כמו `player/body.js`.
