import * as THREE from 'three';
import { state } from '../core/state.js';

// ── API helper ─────────────────────────────────────────
export async function api(method, urlPath, body) {
  // גרסת ארטיפקט (בלי שרת): artifact/local-api.js מממש את אותם נתיבים מקומית
  if (window.GOG_LOCAL_API) return window.GOG_LOCAL_API(method, urlPath, body);
  const headers = { 'Content-Type': 'application/json' };
  if (state.currentUser?.token) headers['Authorization'] = 'Bearer ' + state.currentUser.token;
  const res = await fetch(urlPath, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { error: text }; }
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}
