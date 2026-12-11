/* משחקי האלים — "שרת" מקומי לגרסת הארטיפקט
 * מממש את נתיבי /api/worlds של server/worlds.js בתוך הדפדפן,
 * עם אותו מחולל עולמות (shared/terrain.mjs), כך שהעולמות זהים.
 *
 * שמירה: עולם ציקלדי שלם שוקל ~4.5MB, אבל הוא דטרמיניסטי. לכן שומרים רק את ההבדלים
 * מהעולם שנוצר (בלוקים שנוספו/שונו/נמחקו), ומשחזרים בטעינה: יצירה מחדש + החלת ההבדלים.
 * אחסון: מאגר הנתונים של הארטיפקט (claude.use("db"), פרטי לכל משתמש, נשמר בין מכשירים)
 * ובנוסף עותק ב-localStorage. בלי db (לא מחובר / תצוגה מקומית) עובדים רק עם localStorage.
 */
import { generateTerrain, worldSize } from '../../../shared/terrain.mjs';


var LS_KEY = 'gog.worlds.v1';
var baseCache = {};   // worldId → Map(key → entry) של העולם שנוצר

// ── אחסון ──
var store = null;
function lsRead() { try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch (e) { return {}; } }
function lsWrite(all) { try { localStorage.setItem(LS_KEY, JSON.stringify(all)); } catch (e) {} }

function initStore() {
  if (store) return store;
  store = (async function () {
    var db = null, uid = null;
    try {
      if (window.claude && window.claude.use) {
        db = await Promise.race([
          window.claude.use('db'),
          new Promise(function (r) { setTimeout(function () { r(null); }, 8000); })
        ]);
        if (db) {
          var user = await window.claude.use('user');
          uid = user && await user.id();
          if (!uid) db = null;
        }
      }
    } catch (e) { db = null; }
    var col = db ? db.collection('data/users/' + uid) : null;
    return {
      remote: !!col,
      list: async function () {
        var all = lsRead();
        if (col) {
          try {
            var snap = await col.get();
            snap.docs.forEach(function (d) { var w = d.data(); if (w && w.id) all[w.id] = Object.assign({}, w); });
            lsWrite(all);
          } catch (e) {}
        }
        return Object.keys(all).map(function (k) { return all[k]; });
      },
      get: async function (id) {
        if (col) {
          try { var s = await col.doc(id).get(); if (s.exists) return Object.assign({}, s.data()); } catch (e) {}
        }
        return lsRead()[id] || null;
      },
      put: async function (w) {
        var all = lsRead(); all[w.id] = w; lsWrite(all);
        if (col) await col.doc(w.id).set(w);
      },
      del: async function (id) {
        var all = lsRead(); delete all[id]; lsWrite(all);
        if (col) { try { await col.doc(id).delete(); } catch (e) {} }
      }
    };
  })();
  return store;
}

// ── הבדלים ──
function key(b) { return b.x + ',' + b.y + ',' + b.z; }
function sig(b) { return b.id + (b.orientX ? '|x' : ''); }
function base(w) {
  if (!baseCache[w.id]) {
    var m = new Map();
    generateTerrain(w.type, sizeOf(w)).forEach(function (b) { m.set(key(b), b); });
    baseCache[w.id] = m;
  }
  return baseCache[w.id];
}
// דחיסה: "x,y,z,id[,x]" מופרדים ב-;
function encode(list) { return list.map(function (b) { return key(b) + ',' + b.id + (b.orientX ? ',x' : ''); }).join(';'); }
function decode(str) {
  if (!str) return [];
  return str.split(';').map(function (t) {
    var p = t.split(','); var b = { x: +p[0], y: +p[1], z: +p[2], id: p[3] };
    if (p[4] === 'x') b.orientX = true;
    return b;
  });
}
function diff(w, blocks) {
  var m = base(w), seen = new Set(), set = [], del = [];
  blocks.forEach(function (b) {
    var k = key(b); seen.add(k);
    var o = m.get(k);
    if (!o || sig(o) !== sig(b)) set.push(b);
  });
  m.forEach(function (o, k) { if (!seen.has(k)) del.push(k); });
  return { set: encode(set), del: del.join(';') };
}
function materialize(w) {
  var m = new Map(base(w));
  if (w.del) w.del.split(';').forEach(function (k) { if (k) m.delete(k); });
  decode(w.set).forEach(function (b) { m.set(key(b), b); });
  return Array.from(m.values());
}

function uuid() {
  return (crypto.randomUUID ? crypto.randomUUID() : 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2));
}
function err(msg) { return Promise.reject(new Error(msg)); }
// The terrain is regenerated from type + size on every load, so the size must be
// the one the generator uses now, not the one stored when the world was made
// (old Cyclades worlds were saved as 128 while the archipelago is 320; the
// stale size made the world wrap mid-island and throw the player back).
function sizeOf(w) { return worldSize(w.type, w.size); }
function withBlocks(w) {
  return Object.assign({}, w, { size: sizeOf(w), inviteCode: '', blocks: materialize(w) });
}
function meta(w) {
  return { id: w.id, name: w.name, type: w.type, size: sizeOf(w), inviteCode: '', createdAt: w.createdAt,
           updatedAt: w.updatedAt, blockCount: base(w).size };
}

// ── נתיבים ──
export async function localApi(method, path, body) {
  var url = new URL(path, 'http://local'), p = url.pathname, m;
  var s = await initStore();

  if (p.indexOf('/api/auth/') === 0) return { ok: true, token: 'local', userId: 'local', username: 'שחקן' };

  if (p === '/api/worlds' && method === 'GET') {
    var list = (await s.list()).map(meta);
    list.sort(function (a, b) { return new Date(b.updatedAt) - new Date(a.updatedAt); });
    return list;
  }
  if (p === '/api/worlds' && method === 'POST') {
    var name = body && body.name;
    if (!name) return err('שם העולם נדרש');
    var type = ['cyclades', 'adventure', 'flat', 'block'].indexOf(body.type) >= 0 ? body.type : 'cyclades';
    var size = worldSize(type, body.size);
    var now = new Date().toISOString();
    var w = { id: uuid(), ownerId: 'local', ownerName: 'שחקן', name: String(name).slice(0, 60), type: type, size: size,
              set: '', del: '', createdAt: now, updatedAt: now };
    await s.put(w);
    return withBlocks(w);
  }
  if ((m = p.match(/^\/api\/worlds\/invite\//))) return err('הזמנות זמינות רק בגרסת השרת');
  if ((m = p.match(/^\/api\/worlds\/([^/]+)\/save$/)) && method === 'PUT') {
    var w2 = await s.get(m[1]);
    if (!w2) return err('עולם לא נמצא');
    if (!body || !Array.isArray(body.blocks)) return err('blocks חסרים');
    var d = diff(w2, body.blocks);
    if (d.set === w2.set && d.del === w2.del) return { ok: true, updatedAt: w2.updatedAt };
    w2.set = d.set; w2.del = d.del; w2.updatedAt = new Date().toISOString();
    await s.put(w2);
    return { ok: true, updatedAt: w2.updatedAt };
  }
  if ((m = p.match(/^\/api\/worlds\/([^/]+)$/))) {
    var w3 = await s.get(m[1]);
    if (!w3) return err('עולם לא נמצא');
    if (method === 'DELETE') { await s.del(w3.id); delete baseCache[w3.id]; return { ok: true }; }
    return withBlocks(w3);
  }
  return err('לא נתמך בגרסת ארטיפקט: ' + method + ' ' + p);
}
