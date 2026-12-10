import * as THREE from 'three';
import { state } from '../core/state.js';

// ═══════════════════════════════════════════════════════
// ── MULTIPLAYER + AUTH + WORLD MANAGEMENT ──────────────
// ═══════════════════════════════════════════════════════

// ── State ──────────────────────────────────────────────
state.currentUser = null;  // { id, username, token }
state.currentWorld = null;  // { id, name, type, size, ownerId, inviteCode }
state.gameWs = null;
export const remotePlayers = new Map(); // playerId → { group, targetPos, targetYaw, color, username }
state.isOwner = false;
state.autoSaveTimer = null;
state.dirtySaveTimer = null;   // debounced save after block changes
state.lastMoveBroadcast = 0;
state.wsFromRemote = false; // flag to avoid echo on WS-received block events

// Capture invite code from URL before login
const _urlParams     = new URLSearchParams(location.search);
export const _inviteFromURL = _urlParams.get('invite');
