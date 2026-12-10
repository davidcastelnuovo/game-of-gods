const express    = require('express');
const crypto     = require('crypto');
const fs         = require('fs');
const path       = require('path');
const { requireAuth } = require('./auth');

const router      = express.Router();
const WORLDS_DIR  = path.join(__dirname, 'data', 'worlds');

// Ensure directory exists
if (!fs.existsSync(WORLDS_DIR)) fs.mkdirSync(WORLDS_DIR, { recursive: true });

// ── Helpers ────────────────────────────────────────────────
function worldFile(id) { return path.join(WORLDS_DIR, `${id}.json`); }

function loadWorld(id) {
  const f = worldFile(id);
  if (!fs.existsSync(f)) return null;
  try { return JSON.parse(fs.readFileSync(f, 'utf8')); }
  catch { return null; }
}

function saveWorld(w) {
  w.updatedAt = new Date().toISOString();
  fs.writeFileSync(worldFile(w.id), JSON.stringify(w));
}

function randomCode(len = 6) {
  return crypto.randomBytes(len).toString('base64url').slice(0, len).toUpperCase();
}

// ── Terrain Generation ─────────────────────────────────────
// The generator lives in shared/terrain.mjs so the browser-only artifact build uses the same code.
let generateTerrain = () => { throw new Error('terrain generator still loading'); };
import('../shared/terrain.mjs').then(m => { generateTerrain = m.generateTerrain; });

// ── GET /api/worlds — list user's worlds ───────────────────
router.get('/', requireAuth, (req, res) => {
  const worlds = [];
  if (!fs.existsSync(WORLDS_DIR)) return res.json([]);
  fs.readdirSync(WORLDS_DIR).forEach(f => {
    if (!f.endsWith('.json')) return;
    try {
      const w = JSON.parse(fs.readFileSync(path.join(WORLDS_DIR, f), 'utf8'));
      if (w.ownerId === req.user.userId) {
        worlds.push({
          id:          w.id,
          name:        w.name,
          type:        w.type,
          size:        w.size,
          inviteCode:  w.inviteCode,
          createdAt:   w.createdAt,
          updatedAt:   w.updatedAt,
          blockCount:  w.blocks?.length ?? 0,
        });
      }
    } catch { /* skip corrupt file */ }
  });
  worlds.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  res.json(worlds);
});

// ── POST /api/worlds — create new world ────────────────────
router.post('/', requireAuth, (req, res) => {
  const { name, type = 'cyclades' } = req.body || {};
  if (!name) return res.status(400).json({ error: 'שם העולם נדרש' });

  const validTypes = ['cyclades', 'adventure', 'flat', 'block'];
  const wtype = validTypes.includes(type) ? type : 'cyclades';

  // Cyclades worlds have a fixed 128×128 size; legacy types keep their
  // request-provided sizes for backwards compatibility with old saves.
  let sz;
  if (wtype === 'cyclades') {
    sz = 128;
  } else {
    const validSizes = [26, 64, 100];
    sz = validSizes.includes(Number(req.body?.size)) ? Number(req.body.size) : 26;
  }

  console.log(`Generating ${wtype} world "${name}" (${sz}×${sz})…`);
  const blocks = generateTerrain(wtype, sz);
  console.log(`  → ${blocks.length} blocks generated`);

  const w = {
    id:         crypto.randomUUID(),
    ownerId:    req.user.userId,
    ownerName:  req.user.username,
    name,
    type:       wtype,
    size:       sz,
    blocks,
    inviteCode: randomCode(6),
    createdAt:  new Date().toISOString(),
    updatedAt:  new Date().toISOString(),
  };
  saveWorld(w);
  res.json(w);
});

// ── GET /api/worlds/invite/:code — resolve invite (public) ─
router.get('/invite/:code', (req, res) => {
  const code = req.params.code.toUpperCase();
  const files = fs.readdirSync(WORLDS_DIR).filter(f => f.endsWith('.json'));
  for (const f of files) {
    try {
      const w = JSON.parse(fs.readFileSync(path.join(WORLDS_DIR, f), 'utf8'));
      if (w.inviteCode === code) {
        return res.json({ worldId: w.id, worldName: w.name, ownerName: w.ownerName });
      }
    } catch { /* skip */ }
  }
  res.status(404).json({ error: 'קוד הזמנה לא תקין' });
});

// ── GET /api/worlds/:id — load world ───────────────────────
router.get('/:id', requireAuth, (req, res) => {
  const w = loadWorld(req.params.id);
  if (!w) return res.status(404).json({ error: 'עולם לא נמצא' });

  // Allow owner OR someone with valid invite code (via query param)
  const inviteParam = (req.query.invite || '').toUpperCase();
  const isOwner     = w.ownerId === req.user.userId;
  const hasInvite   = inviteParam && inviteParam === w.inviteCode;
  if (!isOwner && !hasInvite) {
    return res.status(403).json({ error: 'אין גישה לעולם זה' });
  }

  res.json(w);
});

// ── PUT /api/worlds/:id/save — save blocks ─────────────────
router.put('/:id/save', requireAuth, (req, res) => {
  const w = loadWorld(req.params.id);
  if (!w) return res.status(404).json({ error: 'עולם לא נמצא' });
  if (w.ownerId !== req.user.userId) return res.status(403).json({ error: 'רק הבעלים יכול לשמור' });

  const { blocks } = req.body || {};
  if (!Array.isArray(blocks)) return res.status(400).json({ error: 'blocks חסרים' });

  w.blocks = blocks;
  saveWorld(w);
  res.json({ ok: true, updatedAt: w.updatedAt });
});

// ── DELETE /api/worlds/:id ─────────────────────────────────
router.delete('/:id', requireAuth, (req, res) => {
  const w = loadWorld(req.params.id);
  if (!w) return res.status(404).json({ error: 'עולם לא נמצא' });
  if (w.ownerId !== req.user.userId) return res.status(403).json({ error: 'רק הבעלים יכול למחוק' });
  fs.unlinkSync(worldFile(req.params.id));
  res.json({ ok: true });
});

module.exports = router;
module.exports.loadWorld = loadWorld;
