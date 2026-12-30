/* ============================================================
   JavaScript.html — SPA Sistem Surveilans Samarinda
   Prinsip gas-instant-ux: navigasi 0 ms (tanpa google.script.run), data dimuat
   sekali (boot) lalu disaring lokal, UI optimistik + sinkron latar belakang,
   snapshot sessionStorage (stale-while-revalidate), debounce, batch.
   gas-spa-iframe: URL tidak pernah berubah; token sesi di memori/localStorage.
   ============================================================ */
'use strict';
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MEM = {};
const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return MEM[k] || null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { MEM[k] = v; } }, del(k) { try { localStorage.removeItem(k); } catch (e) { delete MEM[k]; } } };
const SSN = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return MEM['s_' + k] || null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { MEM['s_' + k] = v; } }, del(k) { try { sessionStorage.removeItem(k); } catch (e) { delete MEM['s_' + k]; } } };
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const nf = n => Number(n || 0).toLocaleString('id-ID');
const p2 = n => ('0' + n).slice(-2);
const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const fD = s => { if (!s || !/^\d{4}-\d{2}-\d{2}/.test(s)) return s || '-'; return s.slice(8, 10) + ' ' + BLN[+s.slice(5, 7) - 1] + ' ' + s.slice(0, 4); };
const fDT = s => s ? fD(s.slice(0, 10)) + (s.length > 10 ? ', ' + s.slice(11, 16) : '') : '-';
const fDs = s => s ? s.slice(8, 10) + ' ' + BLN[+s.slice(5, 7) - 1] : '';
const initials = n => String(n || '?').replace(/^(dr|ns|drs|ir)\.?\s+/i, '').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();

/* ── Ikon (gaya Lucide, garis 1.5px) ── */
const ICON = {
  'layout-dashboard': '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  'clipboard-plus': '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 14h6"/><path d="M12 17v-6"/>',
  list: '<line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/>',
  table: '<path d="M12 3v18"/><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/>',
  map: '<polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" x2="9" y1="3" y2="18"/><line x1="15" x2="15" y1="6" y2="21"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  'file-text': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  'external-link': '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 3v4M17 5h4"/>',
  'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
  'log-in': '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" x2="3" y1="12" y2="12"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
  menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>', 'chevron-right': '<path d="m9 18 6-6-6-6"/>', 'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>', minus: '<path d="M5 12h14"/>',
  'check-circle': '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>', check: '<path d="M20 6 9 17l-5-5"/>',
  'alert-triangle': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  flask: '<path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/>',
  'map-pin': '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
  printer: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>',
  'arrow-left': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>', 'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  'trending-up': '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>', 'trending-down': '<polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  'eye-off': '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>',
  'shield-plus': '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="M9 12h6"/><path d="M12 9v6"/>',
  megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  clipboard: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
  save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  locate: '<line x1="2" x2="5" y1="12" y2="12"/><line x1="19" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="5"/><line x1="12" x2="12" y1="19" y2="22"/><circle cx="12" cy="12" r="7"/>',
  building: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  'message-circle': '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  grip: '<circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/>',
  type: '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" x2="15" y1="20" y2="20"/><line x1="12" x2="12" y1="4" y2="20"/>',
  hash: '<line x1="4" x2="20" y1="9" y2="9"/><line x1="4" x2="20" y1="15" y2="15"/><line x1="10" x2="8" y1="3" y2="21"/><line x1="16" x2="14" y1="3" y2="21"/>',
  'circle-dot': '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="1"/>',
  'check-square': '<polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  'align-left': '<line x1="21" x2="3" y1="6" y2="6"/><line x1="15" x2="3" y1="12" y2="12"/><line x1="17" x2="3" y1="18" y2="18"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  'cloud-upload': '<path d="M12 13v8"/><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="m8 17 4-4 4 4"/>',
  'book-open': '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  filter: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
  'bar-chart': '<line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="16"/>'
};
const ic = (n, c) => '<svg class="ic ' + (c || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICON[n] || '') + '</svg>';

/* ── State ── */
const S = { token: null, me: null, cfg: { appName: 'Sistem Surveilans', c1: '#1F5FBF', c2: '#0F2A52', c3: '#F1F4F8', logo: '' }, M: { faskes: [], wilayah: [], penyakit: [], templates: [] }, kasus: [], spes: [], info: [], minggu: null, today: '', pub: null, route: '', pn: {}, fk: {}, det: {}, rk: {}, pending: 0, themePref: LS.get('thm') === 'gelap' ? 'gelap' : 'terang', notifBaru: 0, ai: false };
const PCOL = { l: ['#1F5FBF', '#1E8E4E', '#E5533D', '#8B5CF6', '#E09B00', '#0E9AA7', '#D946A6', '#64748B'], d: ['#5B9BFF', '#5FD08D', '#FF7A66', '#B79CFF', '#FFC24D', '#4FD1D0', '#F08AD0', '#9AA8BD'] };
const isDark = () => document.documentElement.dataset.theme === 'dark';
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const pal = () => isDark() ? PCOL.d : PCOL.l;

/* ── Tanggal & minggu epidemiologi (MMWR, Minggu–Sabtu — sama dengan server) ── */
const _ec = {};
const utc = s => { const p = s.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); };
const ymd = ms => { const d = new Date(ms); return d.getUTCFullYear() + '-' + p2(d.getUTCMonth() + 1) + '-' + p2(d.getUTCDate()); };
function epi(s) {
  if (_ec[s]) return _ec[s];
  const t = utc(s), st = t - new Date(t).getUTCDay() * 864e5, y = new Date(st + 3 * 864e5).getUTCFullYear(), j4 = Date.UTC(y, 0, 4), w1 = j4 - new Date(j4).getUTCDay() * 864e5, w = Math.round((st - w1) / 6048e5) + 1;
  return (_ec[s] = { y, w, k: y * 100 + w, s: ymd(st), e: ymd(st + 6 * 864e5) });
}
const wkShift = (e, n) => epi(ymd(utc(e.s) + n * 7 * 864e5));
const wkLabel = e => 'Minggu ke-' + e.w + ' (' + fDs(e.s) + '–' + fD(e.e) + ')';
const todayS = () => { const d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
const curWk = () => epi(S.today || todayS());
const weeksBack = n => { const c = curWk(), a = []; for (let i = n - 1; i >= 0; i--) a.push(wkShift(c, -i)); return a; };

/* ── Library CDN lazy ── */
const _lib = {};
function loadScript(url) { return _lib[url] || (_lib[url] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = url; s.async = true; s.onload = res; s.onerror = () => { delete _lib[url]; rej(new Error('Gagal memuat pustaka dari CDN.')); }; document.head.appendChild(s); })); }
const needChart = () => window.Chart ? Promise.resolve() : loadScript('https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js');
const needLeaflet = () => window.L ? Promise.resolve() : loadScript('https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js');
const needXlsx = () => window.XLSX ? Promise.resolve() : loadScript('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js');

/* ── API (satu pintu) ── */
async function call(action, data) {
  if (action === 'auth.login') {
    if (!S.gid) throw { message: 'Klik tombol "Masuk dengan Google" terlebih dahulu, lalu isi kata sandi.' };
    data = Object.assign({}, data, { idToken: S.gid });
  }
  S.pending++;
  let r;
  try {
    // text/plain menghindari preflight CORS yang ditolak Apps Script
    const res = await fetch(window.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, token: S.token, data: data || {} }) });
    r = await res.json();
  } catch (e) { throw { message: 'Gagal menghubungi server. Periksa koneksi internet.' }; }
  finally { S.pending--; }
  if (r && r.success) return r;
  if (r && r.code === 'SESI' && S.token) sessionEnd();
  if (r && r.code === 'WAJIB_GANTI' && S.me) { S.me.wajib = true; ACT.profil(); }
  throw r || { message: 'Balasan server tidak valid.' };
}
const errMsg = e => (e && e.message) || 'Terjadi kesalahan.';

/* ── Toast ── */
function toast(msg, type, title, ms) {
  const box = $('#toasts'), el = document.createElement('div');
  el.className = 'toast ' + (type || ''); el.setAttribute('role', type === 'er' ? 'alert' : 'status');
  el.innerHTML = ic(type === 'er' ? 'alert-triangle' : type === 'wn' ? 'alert-triangle' : 'check-circle') + '<div><b>' + esc(title || (type === 'er' ? 'Gagal' : type === 'wn' ? 'Perhatian' : 'Berhasil')) + '</b><span>' + esc(msg) + '</span></div>';
  box.appendChild(el); while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => el.remove(), ms || (type === 'er' ? 6500 : 3200));
}

/* ── Modal (pratinjau/konfirmasi tidak pernah membuka tab baru) ── */
let _mdlRet = null, _mdlClose = null, _mdlLock = false;
function modal(o) {
  const m = $('#mdl'), d = $('#dlg');
  d.className = 'dlg ' + (o.size || ''); d.setAttribute('aria-label', o.title || '');
  _mdlLock = !!o.locked;
  d.innerHTML = '<div class="dh"><h3>' + esc(o.title) + '</h3>' + (o.locked ? '' : '<button class="icb" data-act="mclose" aria-label="Tutup">' + ic('x') + '</button>') + '</div><div class="db" id="dbody">' + (o.body || '') + '</div>' + (o.foot ? '<div class="df" id="dfoot">' + o.foot + '</div>' : '');
  _mdlRet = document.activeElement; _mdlClose = o.onClose || null; m.classList.add('on');
  setTimeout(() => { const f = $('input,select,textarea,.btn.p', $('#dbody')); if (f && !o.nofocus) f.focus(); }, 30);
}
function closeModal(silent, force) {
  const m = $('#mdl'); if (!m.classList.contains('on')) return; if (_mdlLock && !force) return; _mdlLock = false;
  m.classList.remove('on'); if (!silent && _mdlClose) _mdlClose(); _mdlClose = null;
  const u = $('#dbody .pdfv'); if (u && u.dataset.url) URL.revokeObjectURL(u.dataset.url);
  if (_mdlRet && _mdlRet.focus) try { _mdlRet.focus(); } catch (e) {}
}
function confirmBox(msg, okLabel, danger, title) {
  return new Promise(res => {
    modal({ title: title || 'Konfirmasi', size: 'sm', body: '<p>' + esc(msg) + '</p>', foot: '<button class="btn" data-act="mclose">Batal</button><button class="btn ' + (danger ? 'al' : 'p') + '" id="cfOk">' + esc(okLabel || 'Ya, lanjutkan') + '</button>', onClose: () => res(false), nofocus: true });
    $('#cfOk').onclick = () => { _mdlClose = null; closeModal(true, true); res(true); };
    setTimeout(() => $('#cfOk') && $('#cfOk').focus(), 30);
  });
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); closeSide(); } });
$('#mdl').addEventListener('mousedown', e => { if (e.target.id === 'mdl') closeModal(); });

/* ── Event delegasi ── */
const ACT = {}, INP = {};
document.addEventListener('click', e => { const t = e.target.closest('[data-act]'); if (!t) return; const f = ACT[t.dataset.act]; if (f) { f(t, e); } });
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const t = e.target.closest('[data-in]'); if (!t) return; const f = INP[t.dataset.in]; if (f) f(t, e, ev); }));
ACT.mclose = () => closeModal();
ACT.go = t => go(t.dataset.go, t.dataset.arg);

/* ── Tema & merek ── */
const hex2 = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
const rgb2 = a => '#' + a.map(v => ('0' + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2)).join('');
const mix = (a, b, t) => { const x = hex2(a), y = hex2(b); return rgb2(x.map((v, i) => v + (y[i] - v) * t)); };
function resolveTheme() { return S.themePref === 'gelap' ? 'dark' : 'light'; }
function applyTheme(pref, persist) {
  if (pref) S.themePref = pref === 'gelap' ? 'gelap' : 'terang'; LS.set('thm', S.themePref);
  document.documentElement.dataset.theme = resolveTheme(); applyBrand();
  const b = $('#btnTheme'); if (b) b.innerHTML = ic(S.themePref === 'gelap' ? 'moon' : 'sun');
  if (persist && S.me) call('auth.tema', { tema: S.themePref }).catch(() => {});
  $$('[data-themeopt]').forEach(x => x.classList.toggle('on', x.dataset.themeopt === S.themePref));
  $$('.seg [data-th]').forEach(x => x.classList.toggle('on', x.dataset.th === S.themePref));
  refreshView(true);
}
function applyBrand(c) {
  const cfg = c || S.cfg, r = document.documentElement.style, def = cfg.c1.toUpperCase() === '#1F5FBF', dk = isDark();
  if (def) { r.removeProperty('--primary'); r.removeProperty('--primary-h'); r.removeProperty('--primary-p'); r.removeProperty('--tint'); r.removeProperty('--tint-h'); r.removeProperty('--ink'); }
  else if (dk) { r.setProperty('--primary', mix(cfg.c1, '#ffffff', .1)); r.setProperty('--primary-h', mix(cfg.c1, '#ffffff', .22)); r.setProperty('--primary-p', cfg.c1); r.setProperty('--tint', mix(cfg.c1, '#0E1622', .78)); r.setProperty('--tint-h', mix(cfg.c1, '#0E1622', .66)); r.setProperty('--ink', mix(cfg.c1, '#ffffff', .55)); }
  else { r.setProperty('--primary', cfg.c1); r.setProperty('--primary-h', mix(cfg.c1, '#000000', .15)); r.setProperty('--primary-p', mix(cfg.c1, '#000000', .3)); r.setProperty('--tint', mix(cfg.c1, '#ffffff', .9)); r.setProperty('--tint-h', mix(cfg.c1, '#ffffff', .8)); r.setProperty('--ink', cfg.c1); }
  if (!dk && cfg.c3 && cfg.c3.toUpperCase() !== '#F1F4F8') r.setProperty('--canvas', cfg.c3); else r.removeProperty('--canvas');
  document.title = cfg.appName;
  $$('.logo').forEach(l => l.innerHTML = cfg.logo ? '<img alt="" src="' + esc(cfg.logo) + '">' : ic('shield-plus'));
  $$('[data-appname]').forEach(x => x.textContent = cfg.appName);
}
/* tema: hanya Terang (bawaan) dan Gelap */
ACT.theme = () => { applyTheme(S.themePref === 'gelap' ? 'terang' : 'gelap', true); toast('Mode tampilan: ' + S.themePref, '', 'Tema', 1400); };
ACT.themeSet = t => { applyTheme(t.dataset.th, true); };

/* ── Data helper ── */
function unpack(p) { return p.r.map(r => { const o = {}; p.c.forEach((k, i) => o[k] = r[i]); return o; }); }
function prepKasus(k) { k.Umur = Number(k.Umur); k._d = k.Onset || k.Lapor; k._e = epi(k._d); k._w = k._e.k; k.Lat = k.Lat === '' ? null : Number(k.Lat); k.Lng = k.Lng === '' ? null : Number(k.Lng); k._out = k.LuarKota === '1'; return k; }
function indexMaster() { S.pn = {}; S.M.penyakit.forEach(p => S.pn[p.Kode] = p); S.fk = {}; S.M.faskes.forEach(f => S.fk[f.Kode] = f); }
const pName = c => (S.pn[c] || {}).Nama || c;
const pShort = c => pName(c).replace(/\s*\(.*?\)\s*/g, '').replace(/^Suspek /, '').replace(/^Demam Berdarah Dengue$/, 'DBD') || c;
const fName = c => (S.fk[c] || {}).Nama || c || '-';
const can = (...r) => S.me && r.indexOf(S.me.peran) >= 0;
const isDK = () => can('Dinkes');

function ingest(d, silent) {
  S.me = d.me; S.cfg = Object.assign(S.cfg, d.cfg); S.M = d.master; S.today = d.today; S.minggu = d.minggu;
  indexMaster(); S._kcc = null; S._kll = null; S.notifBaru = S.route === 'notif' ? 0 : (d.notifBaru | 0); S.ai = !!d.ai; S.kop = d.kop || S.kop || {}; S.geoSt = d.geo || {}; { const gk = JSON.stringify(d.geo || {}); if (gk !== S._gk) { S._gk = gk; S.geo = {}; } } paintDot(); S.kasus = unpack(d.kasus).map(prepKasus); S.spes = unpack(d.spesimen); S.info = d.info; S.spIdx = null;
  S.tpl = {}; S.M.templates.forEach(t => S.tpl[t.ID] = t);
}
function paintDot() { const d = document.getElementById('dotNotif'); if (d) d.hidden = !(S.notifBaru > 0); }
function markRead() { S.notifBaru = 0; paintDot(); call('notif.baca').catch(() => {}); try { const sn = JSON.parse(SSN.get('snap') || 'null'); if (sn) { sn.notifBaru = 0; SSN.set('snap', JSON.stringify(sn)); } } catch (e) {} }
function spOf(kode) { if (!S.spIdx) { S.spIdx = {}; S.spes.forEach(s => (S.spIdx[s.Kode] = S.spIdx[s.Kode] || []).push(s)); } return S.spIdx[kode] || []; }
function saveSnap(d) { try { SSN.set('snap', JSON.stringify(d)); } catch (e) {} }

/* ── Navigasi SPA (URL tidak pernah berubah) ── */
const PAGES = {};
const MENU = [
  ['dash', 'Dashboard & Analisis', 'layout-dashboard', null], ['input', 'Input Kasus & Formulir', 'clipboard-plus', ['Dinkes', 'Puskesmas', 'RS']],
  ['ll', 'Linelist Kasus', 'list', null], ['skdr', 'Rekap SKDR Mingguan', 'table', ['Dinkes', 'Puskesmas', 'RS']],
  ['monev', 'Monitoring & Evaluasi', 'activity', ['Dinkes']],
  ['info', 'Pusat Informasi', 'info', null], ['form', 'Manajemen Formulir', 'file-text', ['Dinkes']],
  ['admin', 'Pengguna & Data Master', 'users', ['Dinkes']], ['set', 'Pengaturan Aplikasi', 'settings', null], ['notif', 'Notifikasi', 'bell', null]
];
function buildNav() {
  $('#nav').innerHTML = MENU.filter(m => !m[3] || m[3].indexOf(S.me.peran) >= 0).map(m => '<button data-act="go" data-go="' + m[0] + '" id="nv-' + m[0] + '" title="' + esc(m[1]) + '">' + ic(m[2]) + '<span>' + esc(m[0] === 'set' && !isDK() ? 'Tampilan & Tema' : m[1]) + '</span></button>').join('');
}
function go(id, arg) {
  const m = MENU.find(x => x[0] === id) || (id === 'detail' ? ['detail'] : null), pg = PAGES[id];
  if (!pg) return;
  if (m && m[3] && S.me && m[3].indexOf(S.me.peran) < 0) { toast('Menu ini tidak tersedia untuk peran Anda.', 'wn', 'Akses ditolak'); return; }
  S.hist.push(S.route); if (S.hist.length > 30) S.hist.shift();
  S.route = id;
  $$('.page').forEach(p => p.classList.toggle('on', p.id === 'pg-' + id));
  $$('#nav button').forEach(b => b.classList.toggle('on', b.id === 'nv-' + (id === 'detail' ? 'll' : id)));
  const title = (MENU.find(x => x[0] === (id === 'detail' ? 'll' : id)) || [0, 'Detail Kasus'])[1];
  $('#topTitle').textContent = title;
  closeSide(); pg(arg); window.scrollTo(0, 0);
}
function goBack(def) { let r = S.hist.pop(); while (r === 'detail' || r === S.route) r = S.hist.pop(); S.hist.pop(); go(r || def || 'dash'); }
ACT.back = t => goBack(t.dataset.def);
function openSide() { $('#side').classList.add('open'); $('#scrim').classList.add('open'); }
function closeSide() { const s = $('#side'); if (s) { s.classList.remove('open'); $('#scrim').classList.remove('open'); } }
ACT.menu = () => $('#side').classList.contains('open') ? closeSide() : openSide();
const _rv = {};
function refreshView(themeOnly) { const f = _rv[S.route]; if (f) f(themeOnly); if (S.view === 'pub' && _rv.pub) _rv.pub(themeOnly); }

/* ── Sesi ── */
function sessionEnd(msg) {
  S.token = null; S.me = null; LS.del('tok'); SSN.del('snap'); S.det = {}; S.rk = {}; S.admin = null; S.notif = null;
  showView('login');
  if (msg !== false) toast(msg || 'Sesi berakhir. Silakan masuk kembali.', 'wn', 'Sesi');
}
function showView(v) {
  S.view = v; ['pub', 'login', 'app', 'fatal'].forEach(x => { const el = $('#v-' + x); if (el) el.hidden = x !== v; });
  $('#boot').classList.add('off'); window.scrollTo(0, 0);
  if (v === 'pub' && PAGES.pub) PAGES.pub(); if (v === 'login' && PAGES.login) PAGES.login();
}
/* ── Agregasi lokal (filter → grafik/peta/tabel ikut berubah serentak) ── */
function filt(list, f) {
  return list.filter(k => (!f.p || k.Penyakit === f.p) && (!f.kc || k.Kecamatan === f.kc) && (!f.kl || k.Kelurahan === f.kl) && (!f.from || k._w >= f.from) && (!f.to || k._w <= f.to) && (!f.d1 || (k._d || '').slice(0, 10) >= f.d1) && (!f.d2 || (k._d || '').slice(0, 10) <= f.d2) && (!f.fk || k.Faskes === f.fk));
}
function agg(list) {
  const a = { total: list.length, w: {}, p: {}, kc: {}, kl: {}, age: [0, 0, 0, 0, 0, 0], jk: { L: 0, P: 0 }, pe: { Selesai: 0, Proses: 0, Belum: 0 } };
  list.forEach(k => {
    a.w[k._w] = (a.w[k._w] || 0) + 1; a.p[k.Penyakit] = (a.p[k.Penyakit] || 0) + 1; a.kc[k.Kecamatan] = (a.kc[k.Kecamatan] || 0) + 1; if (k.Kelurahan) a.kl[k.Kelurahan] = (a.kl[k.Kelurahan] || 0) + 1;
    const u = k.Umur; a.age[u < 1 ? 0 : u < 5 ? 1 : u < 15 ? 2 : u < 45 ? 3 : u < 60 ? 4 : 5]++; if (a.jk[k.JK] != null) a.jk[k.JK]++; a.pe[k.PE] = (a.pe[k.PE] || 0) + 1;
  });
  return a;
}
const topN = (o, n) => Object.entries(o).sort((x, y) => y[1] - x[1]).slice(0, n);
const kcCentroid = () => { if (S._kcc) return S._kcc; const m = {}; S.M.wilayah.forEach(w => { (m[w.Kecamatan] = m[w.Kecamatan] || []).push([+w.Lat, +w.Lng]); }); const o = {}; Object.keys(m).forEach(k => o[k] = [m[k].reduce((s, x) => s + x[0], 0) / m[k].length, m[k].reduce((s, x) => s + x[1], 0) / m[k].length]); return (S._kcc = o); };
const kecList = () => [...new Set(S.M.wilayah.map(w => w.Kecamatan))].sort();
const kelList = kc => S.M.wilayah.filter(w => !kc || w.Kecamatan === kc).map(w => w.Kelurahan).sort();
const opts = (arr, sel, ph) => (ph != null ? '<option value="">' + esc(ph) + '</option>' : '') + arr.map(x => { const v = Array.isArray(x) ? x[0] : x, l = Array.isArray(x) ? x[1] : x; return '<option value="' + esc(v) + '"' + (String(v) === String(sel) ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('');
const pOpts = (sel, ph) => opts(S.M.penyakit.filter(p => p.Aktif === '1').map(p => [p.Kode, p.Nama]), sel, ph);
const wkOpts = (n, sel, ph) => opts(weeksBack(n).reverse().map(e => [e.k, wkLabel(e)]), sel, ph);

/* ── Badge status ── */
const bd = (t, c, i) => '<span class="bd ' + (c || '') + '">' + (i ? ic(i, 's') : '') + esc(t) + '</span>';
function peBadge(k) { return k.PE === 'Selesai' ? bd('PE Selesai', 'ok') : k.PE === 'Proses' ? bd('PE Proses') : k.Prioritas === '1' ? bd('Prioritas KLB', 'al', 'alert-triangle') : bd('Belum Ada PE', 'al'); }
function labBadge(k) { return k.Lab === 'Menunggu' ? bd('Menunggu Lab', '') : k.Lab === 'Positif' ? bd('Positif', 'al') : k.Lab === 'Negatif' ? bd('Negatif', 'ok') : k.Lab === '-' ? '<span class="mut">—</span>' : bd(k.Lab, 'mu'); }
const trendBadge = (cur, prev) => { if (!prev && !cur) return bd('Stabil', 'mu', 'minus'); if (!prev) return bd('Baru', 'al', 'trending-up'); const p = Math.round((cur - prev) / prev * 100); return p > 5 ? bd('+' + p + '%', 'al', 'trending-up') : p < -5 ? bd(p + '%', 'ok', 'trending-down') : bd('Stabil', 'mu', 'minus'); };
const emptyBox = (t, i) => '<div class="empty">' + ic(i || 'clipboard') + '<div>' + esc(t) + '</div></div>';

/* ── Grafik (Chart.js, mengikuti tema) ── */
const CH = {};
function chart(id, cfg) {
  const cv = document.getElementById(id); if (!cv) return;
  return needChart().then(() => {
    const c2 = document.getElementById(id); if (!c2) return;
    if (CH[id]) CH[id].destroy();
    const tx = css('--tx2'), grid = css('--chart-grid');
    Chart.defaults.font.family = 'Inter, system-ui, sans-serif'; Chart.defaults.color = tx;
    cfg.options = Object.assign({ responsive: true, maintainAspectRatio: false, animation: { duration: 250 }, plugins: { legend: { display: false } } }, cfg.options || {});
    if (cfg.type !== 'doughnut') { const sc = cfg.options.scales = cfg.options.scales || {}; sc.x = Object.assign({ grid: { display: false }, border: { display: false } }, sc.x || {}); sc.y = Object.assign({ beginAtZero: true, grid: { color: grid }, border: { display: false }, ticks: { precision: 0 } }, sc.y || {}); }
    CH[id] = new Chart(c2, cfg);
  }).catch(() => { const p = cv.parentElement; if (p) p.innerHTML = emptyBox('Grafik tidak dapat dimuat (periksa koneksi internet).', 'alert-triangle'); });
}
function barChart(id, labels, data, hiLast, color) {
  const c = color || css('--primary');
  return chart(id, { type: 'bar', data: { labels, datasets: [{ data, backgroundColor: data.map((_, i) => hiLast && i === data.length - 1 ? mix(c, '#ffffff', .35) : c), borderRadius: 6, maxBarThickness: 28 }] }, options: { plugins: { legend: { display: false }, tooltip: { callbacks: { label: x => ' ' + nf(x.parsed.y) + ' kasus' } } } } });
}
function lineChart(id, labels, series) {
  const P = pal();
  return chart(id, { type: 'line', data: { labels, datasets: series.map((s, i) => ({ label: s.name, data: s.data, borderColor: P[i % P.length], backgroundColor: P[i % P.length] + '22', tension: .35, pointRadius: 2.5, borderWidth: 2, fill: series.length === 1 })) }, options: { interaction: { mode: 'index', intersect: false }, plugins: { legend: { display: false } } } });
}
const legendHtml = names => '<div class="legend">' + names.map((n, i) => '<span><i style="background:' + pal()[i % 8] + '"></i>' + esc(n) + '</span>').join('') + '</div>';
function donut(id, labels, data) { const P = pal(); return chart(id, { type: 'doughnut', data: { labels, datasets: [{ data, backgroundColor: P.slice(0, data.length), borderWidth: 0 }] }, options: { cutout: '68%', plugins: { legend: { display: true, position: 'bottom', labels: { boxWidth: 10, usePointStyle: true } } } } }); }
function dotMatrix(vals, labels, hotLast) {
  const mx = Math.max(1, ...vals), rows = 5;
  return '<div class="dm">' + vals.map((v, i) => { const n = Math.round(v / mx * rows); let d = ''; for (let r = 0; r < rows; r++) d += '<i class="' + (r < n ? (hotLast && i === vals.length - 1 ? 'h' : 'f') : '') + '"></i>'; return '<div title="' + nf(v) + ' kasus"><b class="' + (i === vals.length - 1 ? 'cur' : '') + '" style="font-weight:500">' + labels[i] + '</b>' + d + '</div>'; }).join('') + '</div>';
}
function miniBars(vals) { const mx = Math.max(1, ...vals); return '<div style="display:flex;gap:4px;align-items:flex-end;height:40px" aria-hidden="true">' + vals.map((v, i) => '<i style="width:8px;border-radius:3px;background:var(--primary);opacity:' + (.35 + .65 * (i + 1) / vals.length) + ';height:' + Math.max(4, v / mx * 40) + 'px"></i>').join('') + '</div>'; }
function hBars(entries, max) { const m = max || Math.max(1, ...entries.map(e => e[1])); return entries.length ? '<div class="bars">' + entries.map(e => '<div class="bar"><span>' + esc(e[0]) + '</span><b class="num">' + (e[2] != null ? e[2] : nf(e[1])) + '</b><div class="trk"><i style="width:' + Math.max(2, e[1] / m * 100) + '%"></i></div></div>').join('') + '</div>' : emptyBox('Belum ada data untuk filter ini.'); }

/* ── Peta (Leaflet + OSM). Gelembung per kecamatan; titik kasus untuk internal ── */
const MAPS = {};
function ensureMap(id) {
  return needLeaflet().then(() => {
    const el = document.getElementById(id); if (!el) return null;
    if (MAPS[id] && MAPS[id].el !== el) { try { MAPS[id].ro.disconnect(); MAPS[id].m.remove(); } catch (e) {} delete MAPS[id]; }
    if (!MAPS[id]) {
      const m = L.map(el, { zoomControl: true, scrollWheelZoom: false, attributionControl: true }).setView([-0.4948, 117.1436], 11);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(m);
      const ro = window.ResizeObserver ? new ResizeObserver(() => { try { if (MAPS[id] && MAPS[id].m === m && el.isConnected) m.invalidateSize(); } catch (e) {} }) : { observe() {}, disconnect() {} }; ro.observe(el);
      MAPS[id] = { m, el, layer: L.layerGroup().addTo(m), ro };
    }
    return MAPS[id];
  }).catch(() => { const el = document.getElementById(id); if (el) el.innerHTML = emptyBox('Peta tidak dapat dimuat (periksa koneksi).', 'map-pin'); return null; });
}
function scaleColor(n, mx) { if (!n) return '#c9d3e3'; const t = Math.min(1, n / Math.max(1, mx)); return mix('#9DBBEA', css('--primary') || '#1F5FBF', t); }
function mapBubbles(id, byKc, o) {
  o = o || {};
  return ensureMap(id).then(M => {
    if (!M) return;
    if (!M.el.clientWidth) { o._try = (o._try || 0) + 1; if (o._try < 12) setTimeout(() => mapBubbles(id, byKc, o), 250); return; }
    M.m.invalidateSize(); M.layer.clearLayers();
    const cc = o.cc || kcCentroid(), mx = Math.max(1, ...Object.values(byKc).map(v => typeof v === 'object' ? (v.n || 0) : v)), pts = [];
    Object.keys(cc).forEach(kc => {
      const v = byKc[kc], n = v == null ? 0 : (v.n != null ? v.n : v), masked = v && v.masked;
      if (!n && !masked) return;
      const r = masked ? 14 : 10 + 26 * Math.sqrt(n / mx);
      const c = L.circleMarker(cc[kc], { radius: r, color: masked ? '#8d99ab' : css('--primary'), weight: 2, fillColor: masked ? '#c9d3e3' : scaleColor(n, mx), fillOpacity: masked ? .6 : .65, dashArray: masked ? '4' : null }).addTo(M.layer);
      c.bindTooltip('<b>' + esc(kc) + '</b><br>' + nf(n) + ' kasus', { direction: 'top' });
      pts.push(cc[kc]);
    });
    if (o.points) o.points.slice(0, 600).forEach(k => { if (k.Lat == null) return; L.circleMarker([k.Lat, k.Lng], { radius: 4, color: '#fff', weight: 1, fillColor: pal()[Math.max(0, S.M.penyakit.findIndex(p => p.Kode === k.Penyakit)) % 8], fillOpacity: .95 }).addTo(M.layer).bindTooltip(esc(pShort(k.Penyakit)) + ' · ' + esc(k.Kode)); });
    if (pts.length && o.fit !== false) M.m.fitBounds(pts, { padding: [30, 30], maxZoom: 13 });
    setTimeout(() => M.m.invalidateSize(), 60);
  });
}

/* ── Tabel dengan urut & paging (render cepat: hanya satu halaman) ── */
function pagerHtml(total, pg, per, act) {
  const pages = Math.max(1, Math.ceil(total / per));
  return '<div class="pager"><span>Menampilkan ' + (total ? (pg - 1) * per + 1 : 0) + '–' + Math.min(total, pg * per) + ' dari ' + nf(total) + '</span><div class="row"><button class="btn sm" data-act="' + act + '" data-d="-1" ' + (pg <= 1 ? 'disabled' : '') + ' aria-label="Sebelumnya">' + ic('chevron-left', 's') + '</button><span class="num">' + pg + ' / ' + pages + '</span><button class="btn sm" data-act="' + act + '" data-d="1" ' + (pg >= pages ? 'disabled' : '') + ' aria-label="Berikutnya">' + ic('chevron-right', 's') + '</button></div></div>';
}

/* ── Penyaji formulir dinamis (PE baku Kemenkes/kustom) ── */
function fieldHtml(f, v, pre) {
  const id = pre + f.id, req = f.wajib ? ' <span class="req" aria-hidden="true">*</span>' : '', lb = '<label for="' + id + '">' + esc(f.label) + req + '</label>';
  v = v == null ? '' : v; let c = '';
  if (f.tipe === 'teks') c = '<input class="inp" id="' + id + '" data-f="' + f.id + '" value="' + esc(v) + '">';
  else if (f.tipe === 'paragraf') c = '<textarea class="txa" id="' + id + '" data-f="' + f.id + '">' + esc(v) + '</textarea>';
  else if (f.tipe === 'angka') c = '<input class="inp" type="number" inputmode="decimal" step="any" id="' + id + '" data-f="' + f.id + '" value="' + esc(v) + '">';
  else if (f.tipe === 'tanggal') c = '<input class="inp" type="date" max="' + todayS() + '" id="' + id + '" data-f="' + f.id + '" value="' + esc(v) + '">';
  else if (f.tipe === 'koordinat') c = '<div class="row"><input class="inp" style="flex:1" id="' + id + '" data-f="' + f.id + '" placeholder="-0.4948, 117.1436" value="' + esc(v) + '"><button type="button" class="btn" data-act="gpsField" data-t="' + id + '">' + ic('locate', 's') + 'GPS</button></div>';
  else if (f.tipe === 'pilihan') return '<div class="fld" data-fw="' + f.id + '"><span class="lbl">' + esc(f.label) + req + '</span><div class="opts" role="radiogroup">' + (f.opsi || []).map(o => '<label class="opt"><input type="radio" name="' + id + '" data-f="' + f.id + '" value="' + esc(o) + '"' + (v === o ? ' checked' : '') + '>' + esc(o) + '</label>').join('') + '</div><div class="err" data-e="' + f.id + '"></div></div>';
  else if (f.tipe === 'ganda') { const a = Array.isArray(v) ? v : []; return '<div class="fld" data-fw="' + f.id + '"><span class="lbl">' + esc(f.label) + req + '</span><div class="opts">' + (f.opsi || []).map(o => '<label class="opt"><input type="checkbox" data-f="' + f.id + '" value="' + esc(o) + '"' + (a.indexOf(o) >= 0 ? ' checked' : '') + '>' + esc(o) + '</label>').join('') + '</div><div class="err" data-e="' + f.id + '"></div></div>'; }
  return '<div class="fld" data-fw="' + f.id + '">' + lb + c + '<div class="err" data-e="' + f.id + '"></div></div>';
}
function formHtml(def, ans, pre) {
  ans = ans || {}; pre = pre || 'ff_';
  return (def.sections || []).map(s => '<div class="stack" style="gap:12px"><h4 class="fw6" style="font-size:15px">' + esc(s.judul) + '</h4><div class="frow c2">' + s.fields.map(f => fieldHtml(f, ans[f.id], pre)).join('') + '</div></div>').join('<hr style="border:0;border-top:1px solid var(--bd);margin:20px 0">');
}
function collectForm(def, root) {
  const out = {}, errs = {}; let first = null;
  (def.sections || []).forEach(s => s.fields.forEach(f => {
    const els = $$('[data-f="' + f.id + '"]', root); let v = '';
    if (f.tipe === 'ganda') v = els.filter(e => e.checked).map(e => e.value); else if (f.tipe === 'pilihan') { const c = els.find(e => e.checked); v = c ? c.value : ''; } else v = els[0] ? els[0].value.trim() : '';
    if (f.tipe === 'angka' && v !== '') { if (isNaN(Number(v))) errs[f.id] = 'Harus berupa angka.'; else v = Number(v); }
    if (f.tipe === 'koordinat' && v && !/^-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?$/.test(v)) errs[f.id] = 'Format: lintang, bujur.';
    if (f.wajib && (v === '' || (Array.isArray(v) && !v.length))) errs[f.id] = 'Wajib diisi.';
    out[f.id] = v;
  }));
  $$('[data-e]', root).forEach(e => e.textContent = errs[e.dataset.e] || '');
  $$('.inp,.txa', root).forEach(e => e.classList.toggle('bad', !!errs[e.dataset.f]));
  const fe = Object.keys(errs)[0]; if (fe) { const w = $('[data-fw="' + fe + '"]', root) || $('[data-f="' + fe + '"]', root); if (w && w.scrollIntoView) w.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  return { ans: out, errs };
}
function tplFor(pk) {
  const act = S.M.templates.filter(t => t.Status === 'Aktif'), best = (arr) => arr.sort((a, b) => b.Versi - a.Versi)[0];
  return best(act.filter(t => t.PenyakitKode === pk)) || best(act.filter(t => t.PenyakitKode === '*')) || null;
}
const tplDef = t => { try { return JSON.parse(t.Definisi); } catch (e) { return { sections: [] }; } };
ACT.gpsField = t => gps(pos => { const el = document.getElementById(t.dataset.t); if (el) el.value = pos.lat.toFixed(6) + ', ' + pos.lng.toFixed(6); });
function gps(cb) {
  if (!navigator.geolocation) return toast('Peramban tidak mendukung GPS. Pilih titik pada peta.', 'wn', 'GPS');
  toast('Mencari lokasi…', '', 'GPS', 1500);
  navigator.geolocation.getCurrentPosition(p => cb({ lat: p.coords.latitude, lng: p.coords.longitude }), e => toast(e.code === 1 ? 'Izin lokasi ditolak. Pilih titik pada peta.' : 'Lokasi tidak ditemukan. Pilih titik pada peta.', 'wn', 'GPS'), { enableHighAccuracy: true, timeout: 12000 });
}
function downloadBlob(blob, name) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
function toXlsx(rows, sheet, name) { return needXlsx().then(() => { const ws = XLSX.utils.json_to_sheet(rows), wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, sheet.slice(0, 30)); XLSX.writeFile(wb, name); }).catch(e => toast(errMsg(e), 'er')); }
function pageHead(crumb, title, sub, acts) { return '<div class="ph"><div><div class="crumb">Beranda ' + ic('chevron-right', 's') + ' <b>' + esc(crumb) + '</b></div><h1 class="t">' + esc(title) + '</h1>' + (sub ? '<p class="sub">' + esc(sub) + '</p>' : '') + '</div>' + (acts ? '<div class="acts">' + acts + '</div>' : '') + '</div>'; }

const pinIcon = () => L.divIcon({ className: '', iconSize: [30, 38], iconAnchor: [15, 36], html: '<svg width="30" height="38" viewBox="0 0 24 30"><path d="M12 29C12 29 3 18.5 3 11a9 9 0 0 1 18 0c0 7.5-9 18-9 18z" fill="#E5533D" stroke="#fff" stroke-width="1.5"/><circle cx="12" cy="11" r="3.5" fill="#fff"/></svg>' });
/* ============ LOGIN ============ */
PAGES.login = () => {
  $('#v-login').innerHTML = '<div class="auth"><div class="card"><div class="brand" style="padding:0 0 20px"><div class="logo"></div><div><b data-appname></b><small>Dinas Kesehatan Kota Samarinda</small></div></div><h1 class="t" style="font-size:22px;margin-bottom:20px">Masuk ke <span data-appname></span></h1>' +
    '<form id="lgForm" class="stack" style="gap:14px" novalidate><div class="fld"><label for="lgE">Email</label><input class="inp" id="lgE" type="email" autocomplete="username" inputmode="email" placeholder="nama@dinkes.samarindakota.go.id" required></div>' +
    '<div class="fld"><label for="lgP">Kata Sandi</label><div style="position:relative"><input class="inp" id="lgP" type="password" autocomplete="current-password" placeholder="Masukkan kata sandi" style="padding-right:48px" required><button type="button" class="icb" data-act="eye" aria-label="Tampilkan kata sandi" style="position:absolute;right:0;top:0">' + ic('eye') + '</button></div></div>' +
    '<div class="err" id="lgErr" role="alert"></div><div class="tr"><button type="button" class="btn gh sm" data-act="lupa">Lupa kata sandi?</button></div><button class="btn p blk" id="lgBtn" type="submit">Masuk</button></form>' +
    '<hr style="border:0;border-top:1px solid var(--bd);margin:20px 0 8px"><div style="text-align:center"><button class="btn gh" data-act="toPub">Lihat Dashboard Publik</button></div></div></div>';
  applyBrand(); $('#lgForm').onsubmit = doLogin;
};
ACT.eye = t => { const i = t.previousElementSibling; const s = i.type === 'password'; i.type = s ? 'text' : 'password'; t.innerHTML = ic(s ? 'eye-off' : 'eye'); t.setAttribute('aria-label', s ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'); };
ACT.lupa = () => modal({ title: 'Lupa kata sandi', size: 'sm', body: '<p>Kata sandi direset oleh petugas Dinkes. Hubungi admin sistem di Dinas Kesehatan Kota Samarinda agar kata sandi baru diterbitkan untuk akun Anda.</p>', foot: '<button class="btn p" data-act="mclose">Mengerti</button>' });
ACT.toPub = () => showView('pub'); ACT.toLogin = () => showView('login');
async function doLogin(e) {
  e.preventDefault(); const b = $('#lgBtn'), er = $('#lgErr'); er.textContent = '';
  const email = $('#lgE').value.trim(), pw = $('#lgP').value;
  if (!email || !pw) { er.textContent = 'Isi email dan kata sandi.'; return; }
  b.disabled = true; b.innerHTML = '<span class="spin s"></span> Memproses…';
  try { const r = await call('auth.login', { email, password: pw }); S.token = r.data.token; LS.set('tok', S.token); await loadBoot(); enterApp(); $('#lgP').value = ''; }
  catch (x) { er.textContent = errMsg(x); b.disabled = false; b.textContent = 'Masuk'; return; }
  b.disabled = false; b.textContent = 'Masuk';
}

/* ============ DASHBOARD PUBLIK (data agregat) ============ */
S.P = { p: '', w: '', kc: '', kl: '' };
PAGES.pub = () => {
  const c = S.pub; if (!c) return;
  if (!$('#v-pub').dataset.b) {
    $('#v-pub').dataset.b = 1;
    $('#v-pub').innerHTML = '<header class="ptop"><div class="brand"><div class="logo"></div><div><b data-appname></b><small>Sistem Informasi Surveilans Kota Samarinda</small></div></div><div class="seg" role="group" aria-label="Mode tampilan"><button data-act="themeSet" data-th="terang">Terang</button><button data-act="themeSet" data-th="gelap">Gelap</button></div><button class="btn p" data-act="toLogin">' + ic('log-in', 's') + 'Masuk</button></header>' +
      '<div class="page on" style="display:block"><div class="ph"><div><h1 class="t">Situasi Epidemiologi Kota Samarinda</h1><p class="sub" id="pbUp"></p></div><div class="filters">' +
      '<select class="sel" data-in="pf" data-k="p" aria-label="Penyakit" id="pfP"></select><select class="sel" data-in="pf" data-k="w" aria-label="Minggu" id="pfW"></select><select class="sel" data-in="pf" data-k="kc" aria-label="Kecamatan" id="pfKc"></select><select class="sel" data-in="pf" data-k="kl" aria-label="Kelurahan" id="pfKl"></select></div></div>' +
      '<div class="g"><div class="card c4"><div class="ch"><h3>Total Kasus</h3><span class="bd" id="pbWk"></span></div><div class="kpi num" id="pbTot"></div><p class="kpi-sub" id="pbTotS"></p></div><div class="card c4"><div class="ch"><h3>Penyakit Dipantau</h3><span class="bd ok">Aktif</span></div><div class="kpi num" id="pbPn"></div><p class="kpi-sub">Penyakit potensial KLB dalam sistem SKDR</p></div><div class="card c4"><div class="ch"><h3>Pembaruan Terakhir</h3>' + ic('clock') + '</div><div class="kpi num" style="font-size:28px" id="pbUp2"></div><p class="kpi-sub" id="pbFk"></p></div>' +
      '<div class="card c4"><div class="ch"><h3>Tren Kasus per Minggu</h3><small id="pbRng"></small></div><div class="chart"><canvas id="pbTren" role="img" aria-label="Grafik tren kasus per minggu"></canvas></div></div><div class="card c4"><div class="ch"><h3>Kasus per Kecamatan</h3><small>Mengikuti filter waktu</small></div><div id="pbKc"></div></div><div class="card c4"><div class="ch"><h3>Kasus per Kelurahan</h3><small>5 teratas · mengikuti filter waktu</small></div><div id="pbKl"></div></div>' +
      '<div class="card c12"><div class="ch"><div><h3>Peta Persebaran Kota Samarinda</h3><small id="pbMapT">Jumlah kasus per kecamatan</small></div><div class="seg"><button data-act="pbLv" data-m="kec" class="on">Kecamatan</button><button data-act="pbLv" data-m="kel">Kelurahan</button></div></div><div class="map tall" id="pbMap" role="img" aria-label="Peta persebaran kasus per kecamatan"></div><div class="lgd"><span><i style="background:#9DBBEA"></i>Rendah</span><span><i style="background:var(--primary)"></i>Tinggi</span></div></div>' +
      (c.ai ? '<div class="card c12"><div class="ch" style="flex-wrap:wrap"><div><h3>Penjelasan Sederhana dengan AI</h3><small>Membantu memahami grafik dan angka di atas dengan bahasa sehari-hari</small></div><button class="btn p" data-act="pbAi">' + ic('sparkles', 's') + 'Jelaskan dengan AI</button></div><div id="pbAiOut" class="mt16" aria-live="polite"></div></div>' : '') +
      '<div class="card c12 flush"><div class="ch"><div><h3>Ringkasan per Penyakit</h3><small>Perbandingan jumlah kasus dan tren terhadap minggu sebelumnya</small></div></div><div class="tw"><table class="t"><thead><tr><th>Penyakit</th><th class="tr">Jumlah Kasus</th><th class="tr">Tren</th></tr></thead><tbody id="pbTb"></tbody></table></div></div></div><div class="foot">© ' + new Date().getFullYear() + ' Dinas Kesehatan Kota Samarinda. Data agregat.</div></div>';
    $('#pfP').innerHTML = opts((c.penyakit || []).map(p => [p.Kode, p.Nama]), S.P.p, 'Penyakit: Semua');
    pbWaktu();
    $('#pfKc').innerHTML = opts(kecList(), '', 'Kecamatan'); $('#pfKl').innerHTML = opts([], '', 'Kelurahan');
  }
  applyBrand(); applyTheme(); pubUpdate();
};
const pbSig = () => JSON.stringify([S.P.p, S.P.kc, S.P.kl]);
function pbAiPaint() { const b = $('#pbAiOut'); if (!b) return; const x = S.pbAi; b.innerHTML = x && x.sig === pbSig() ? '<div class="ai-box"><div class="ai-tx">' + mdLite(x.teks) + '</div><p class="hint mt8">Penjelasan dibuat oleh AI dari data agregat di atas; bukan pengganti saran tenaga kesehatan.</p></div>' : ''; }
ACT.pbAi = async t => { const old = t.innerHTML; t.disabled = true; t.innerHTML = '<span class="spin s"></span> Menyusun penjelasan…'; try { const r = await call('pub.ai', { p: S.P.p, kc: S.P.kc, kl: S.P.kl }); S.pbAi = { sig: pbSig(), teks: r.data.teks }; pbAiPaint(); } catch (e) { $('#pbAiOut').innerHTML = '<div class="banner er">' + ic('alert-triangle', 's') + esc(errMsg(e)) + '</div>'; } t.disabled = false; t.innerHTML = old; };
INP.pf = t => { S.P[t.dataset.k] = t.value; if (t.dataset.k === 'kc') { S.P.kl = ''; $('#pfKl').innerHTML = opts(kelList(S.P.kc), '', 'Kelurahan'); } pubUpdate(); };
/* Filter waktu publik: tanggal dibulatkan ke minggu epidemiologi agar data tetap agregat */
function pbRentang(cube) {
  const A = cube.weeks, P = S.P, pilih = !!(P.d1 || P.d2);
  const d1 = P.d1 || A[Math.max(0, A.length - 12)].mulai, d2 = P.d2 || A[A.length - 1].akhir;
  let weeks = A.filter(w => w.akhir >= d1 && w.mulai <= d2); if (!weeks.length) weeks = [A[A.length - 1]];
  const a = $('#pfD1'), b = $('#pfD2'); if (a) { a.value = d1; b.value = P.d2 || todayS(); }
  $$('[data-act=pbRange]').forEach(x => x.classList.toggle('on', x.dataset.r === (P.r || '')));
  if (!pilih) return Object.assign({}, cube, { weeks });
  const ada = new Set(weeks.map(w => w.tahun * 100 + w.minggu)), key = d1 + '|' + d2;
  S.pbW = S.pbW || {};
  if (!S.pbW[key]) {
    S.pbW[key] = { kc: [], kel: [] };
    call('pub.wilayah', { d1, d2 }).then(r => { S.pbW[key] = r.data; pubUpdate(); }).catch(e => { delete S.pbW[key]; toast(errMsg(e), 'er', 'Data wilayah gagal dimuat'); });
  }
  return Object.assign({}, cube, { weeks, pilih, total: cube.wt.filter(x => ada.has(x[0])).reduce((s, x) => s + x[1], 0), kc: S.pbW[key].kc, kel: S.pbW[key].kel });
}
function pbWaktu() {
  const el = $('#pfW'); if (!el) return;
  const tgl = (id, k, label, teks) => '<label class="dtf"><span>' + teks + '</span><input class="inp" type="date" id="' + id + '" data-in="pbTgl" data-k="' + k + '" max="' + todayS() + '" aria-label="' + label + '"></label>';
  el.outerHTML = tgl('pfD1', 'd1', 'Dari tanggal', 'Dari') + tgl('pfD2', 'd2', 'Sampai tanggal', 'Sampai') +
    '<div class="chips">' + [['', '12 minggu'], ['7', '7 hari'], ['30', '30 hari'], ['90', '90 hari'], ['thn', 'Tahun ini']].map(r => '<button class="chip" data-act="pbRange" data-r="' + r[0] + '">' + r[1] + '</button>').join('') + '</div>';
}
INP.pbTgl = t => {
  if (!t.value) return;
  const P = S.P, d1 = $('#pfD1').value, d2 = $('#pfD2').value; P.d1 = d1; P.d2 = d2; P.r = 'x';
  if (d1 > d2) P.d1 = P.d2 = t.value;
  pubUpdate();
};
ACT.pbRange = t => {
  const r = t.dataset.r, td = todayS(), P = S.P; P.r = r;
  P.d2 = r ? td : ''; P.d1 = !r ? '' : r === 'thn' ? td.slice(0, 4) + '-01-01' : ymd(utc(td) - (+r - 1) * DAY);
  pubUpdate();
};
/* Peta publik: kecamatan / kelurahan (tanpa titik kasus) */
function pbPeta(kc, kl) {
  const c = S.pub, lv = S.P.lv === 'kel' ? 'kel' : 'kec', data = {};
  if (lv === 'kec') kecList().forEach(k => { data[k] = kc[k] || 0; });
  else {
    Object.assign(data, kl);
    c.cube.weeks && pbRentang(c.cube).kel.filter(x => x[0] === S.P.p && (!S.P.kc || x[1] === S.P.kc) && (!S.P.kl || x[2] === S.P.kl)).forEach(x => { data[x[1] + '|' + x[2]] = x[3]; });
  }
  $$('[data-act=pbLv]').forEach(b => b.classList.toggle('on', b.dataset.m === lv));
  $('#pbMapT').textContent = 'Jumlah kasus per ' + (lv === 'kel' ? 'kelurahan' : 'kecamatan');
  const bulat = () => mapBubbles('pbMap', lv === 'kel' ? kl : data, { cc: lv === 'kel' ? kelCentroid() : null });
  if (c.geo && c.geo[lv]) geoLoad(lv, true).then(gj => { if ((S.P.lv || 'kec') !== lv) return; gj ? mapChoro('pbMap', gj, lv, data) : bulat(); });
  else bulat();
}
ACT.pbLv = t => { S.P.lv = t.dataset.m; pubUpdate(); };
function pubUpdate() {
  const c = S.pub; if (!c || !$('#pbTot')) return;
  const P = S.P, cb = pbRentang(c.cube), W = cb.weeks, wk = k => k.tahun * 100 + k.minggu, last = W[W.length - 1], MN = cb.min || 5, selW = P.w ? +P.w : null;
  const series = W.map(w => P.p ? (cb.ts.find(x => x[0] === P.p && x[1] === wk(w)) || [0, 0, 0])[2] : (cb.wt.find(x => x[0] === wk(w)) || [0, 0])[1]);
  const idx = selW ? W.findIndex(w => wk(w) === selW) : -1;
  const tot = idx >= 0 ? series[idx] : (P.p || cb.pilih ? series.reduce((s, x) => s + x, 0) : cb.total);
  $('#pbTot').textContent = tot === 0 && (idx >= 0 || !P.p || cb.pilih) ? '0' : nf(tot);
  $('#pbWk').textContent = idx >= 0 ? 'Minggu ke-' + W[idx].minggu : W.length + ' minggu';
  $('#pbTotS').textContent = 'Akumulasi kasus terlaporkan di seluruh faskes';
  $('#pbPn').textContent = (c.penyakit || []).length; $('#pbUp2').textContent = fD(cb.updated.slice(0, 10)); $('#pbFk').textContent = 'Sinkronisasi otomatis dari ' + cb.faskes + ' puskesmas & rumah sakit';
  $('#pbUp').textContent = 'Data agregat. Diperbarui: ' + fD(cb.updated.slice(0, 10)); $('#pbRng').textContent = 'M' + W[0].minggu + ' – M' + last.minggu + ' · seluruh kota';
  barChart('pbTren', W.map(w => 'M' + w.minggu), series, true);
  const kc = {}; cb.kc.filter(x => x[0] === P.p && (!P.kc || x[1] === P.kc)).forEach(x => kc[x[1]] = (kc[x[1]] || 0) + x[2]);
  $('#pbKc').innerHTML = hBars(topN(kc, 6));
  const kl = {}; cb.kel.filter(x => x[0] === P.p && (!P.kc || x[1] === P.kc) && (!P.kl || x[2] === P.kl)).forEach(x => kl[x[2]] = (kl[x[2]] || 0) + x[3]);
  $('#pbKl').innerHTML = hBars(topN(kl, 5));
  const mm = {}; pbPeta(kc, kl); pbAiPaint();
  let ci = idx >= 0 ? idx : W.length - 1;
  // pakai minggu terakhir yang ada kasusnya: minggu berjalan sering masih kosong
  if (idx < 0) while (ci > 0 && !cb.ts.some(x => x[1] === wk(W[ci]) && (!P.p || x[0] === P.p))) ci--;
  const ket = $('#pbTb').closest('.card').querySelector('small'); if (ket) ket.textContent = 'Kasus minggu ke-' + W[ci].minggu + ' dan tren terhadap minggu sebelumnya';
  const cw = wk(W[ci]), ai = c.cube.weeks.findIndex(w => wk(w) === cw), pw = ai > 0 ? wk(c.cube.weeks[ai - 1]) : 0, pr = {};
  cb.ts.forEach(x => { const o = pr[x[0]] = pr[x[0]] || { c: 0, p: 0 }; if (x[1] === cw) o.c += x[2]; if (x[1] === pw) o.p += x[2]; });
  const rows = (c.penyakit || []).filter(p => (!P.p || p.Kode === P.p) && pr[p.Kode] && pr[p.Kode].c).sort((a, b) => pr[b.Kode].c - pr[a.Kode].c);
  $('#pbTb').innerHTML = rows.length ? rows.map(p => '<tr><td>' + esc(p.Nama) + '</td><td class="tr num">' + nf(pr[p.Kode].c) + '</td><td class="tr">' + trendBadge(pr[p.Kode].c, pr[p.Kode].p) + '</td></tr>').join('') : '<tr><td colspan="3">' + emptyBox('Tidak ada kasus pada filter ini.') + '</td></tr>';
}
_rv.pub = pubUpdate;

/* ============ PETA BATAS WILAYAH (GeoJSON) ============ */
S.geo = {}; S.geoSt = S.geoSt || {};
const normN = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').replace(/^(kecamatan|kec\.?|kelurahan|kel\.?)\s+/, '').trim();
function geoLoad(level, pub) {
  if (S.geo[level] !== undefined) return S.geo[level];
  return (S.geo[level] = call(pub ? 'pub.geo' : 'geo.get', { level }).then(r => { if (!r.data || !r.data.teks) return null; try { return JSON.parse(r.data.teks); } catch (e) { return null; } }).catch(() => null));
}
function wkNames(kc, kl) { // faskes yang wilayah kerjanya mencakup wilayah ini
  const wk = {}; (S.M.wilkerja || []).forEach(r => { (wk[r.Faskes] = wk[r.Faskes] || []).push(r); });
  return S.M.faskes.filter(f => f.Jenis === 'Puskesmas' || f.Jenis === 'RS').filter(f => { const r = wk[f.Kode]; return r ? r.some(x => x.Kecamatan === kc && (!kl || x.Kelurahan === '*' || x.Kelurahan === kl)) : (f.Jenis === 'Puskesmas' && f.Kecamatan === kc && (!kl || !f.Kelurahan || f.Kelurahan === kl)); }).map(f => f.Nama);
}
function mapChoro(id, gj, level, counts, o) {
  o = o || {};
  return ensureMap(id).then(M => {
    if (!M) return;
    if (!M.el.clientWidth) { o._try = (o._try || 0) + 1; if (o._try < 12) setTimeout(() => mapChoro(id, gj, level, counts, o), 250); return; }
    M.m.invalidateSize(); M.layer.clearLayers();
    const cn = {}; Object.keys(counts).forEach(k => { cn[k.split('|').map(normN).join('|')] = counts[k]; });
    const val = f => { const p = f.properties || {}; if (level === 'kel') { const v = cn[normN(p.k) + '|' + normN(p.l)]; return v != null ? v : cn[normN(p.l)]; } return cn[normN(p.k)]; };
    const num = v => v == null ? 0 : (typeof v === 'object' ? (v.n || 0) : v), mx = Math.max(1, ...Object.values(counts).map(v => typeof v === 'object' ? (v.n || 0) : v));
    const lyr = L.geoJSON(gj, {
      style: f => { const v = val(f), m = v && v.masked, n = num(v); return { color: '#5b6b82', weight: 1, fillColor: m ? '#c9d3e3' : n ? scaleColor(n, mx) : '#eef2f8', fillOpacity: m ? .55 : n ? .72 : .35, dashArray: m ? '4' : null }; },
      onEachFeature: (f, l) => { const v = val(f), p = f.properties || {}, m = v && v.masked, nm = level === 'kel' ? p.l : p.k; const wn = o.info ? wkNames(level === 'kel' ? p.k : p.k, level === 'kel' ? p.l : '') : []; l.bindTooltip('<b>' + esc(nm) + '</b>' + (level === 'kel' && p.k ? '<br>Kec. ' + esc(p.k) : '') + '<br>' + nf(num(v)) + ' kasus' + (wn.length ? '<br><span style="opacity:.8">Wilayah kerja: ' + esc(wn.slice(0, 4).join(', ')) + (wn.length > 4 ? ' +' + (wn.length - 4) : '') + '</span>' : ''), { sticky: true }); }
    }).addTo(M.layer);
    if (o.points) o.points.slice(0, 600).forEach(k => { if (k.Lat == null) return; L.circleMarker([k.Lat, k.Lng], { radius: 4, color: '#fff', weight: 1, fillColor: pal()[Math.max(0, S.M.penyakit.findIndex(p => p.Kode === k.Penyakit)) % 8], fillOpacity: .95 }).addTo(M.layer).bindTooltip(esc(pShort(k.Penyakit)) + ' · ' + esc(k.Kode)); });
    try { M.m.fitBounds(lyr.getBounds(), { padding: [20, 20] }); } catch (e) {}
    setTimeout(() => M.m.invalidateSize(), 60);
  });
}

/* ============ DASHBOARD & ANALISIS EPIDEMIOLOGI (gabungan Dashboard + Analisis & Peta) ============ */
S.D = { p: '', kc: '', kl: '', d1: '', d2: '', mode: 'kec', ai: null };
const DAY = 864e5, UMUR_L = ['<1', '1–4', '5–14', '15–44', '45–59', '≥60'];
const dSpan = () => Math.round((utc(S.D.d2) - utc(S.D.d1)) / DAY) + 1;
const dFilter = () => ({ p: S.D.p, kc: S.D.kc, kl: S.D.kl, d1: S.D.d1, d2: S.D.d2 });
const kelCentroid = () => { if (S._kll) return S._kll; const o = {}; S.M.wilayah.forEach(w => { o[w.Kelurahan] = [+w.Lat, +w.Lng]; }); return (S._kll = o); };
function dData() {
  const D = S.D, f = dFilter(), span = dSpan(), base = S.kasus.filter(k => !k._out), list = filt(base, f), a = agg(list);
  const pf = Object.assign({}, f, { d1: ymd(utc(D.d1) - span * DAY), d2: ymd(utc(D.d1) - DAY) }), pl = filt(base, pf), pa = agg(pl);
  const labels = [], data = [];
  if (span <= 31) { const c = {}; list.forEach(k => { const d = (k._d || '').slice(0, 10); c[d] = (c[d] || 0) + 1; }); for (let i = 0; i < span; i++) { const d = ymd(utc(D.d1) + i * DAY); labels.push(fDs(d)); data.push(c[d] || 0); } }
  else { let e = epi(D.d1); const last = epi(D.d2).k; for (let i = 0; i < 60 && e.k <= last; i++) { labels.push('M' + e.w); data.push(a.w[e.k] || 0); e = wkShift(e, 1); } }
  return { f, span, list, a, pl, pa, labels, data, satuan: span <= 31 ? 'hari' : 'minggu epidemiologi' };
}
PAGES.dash = () => {
  const pg = $('#pg-dash'), td = S.today || todayS();
  if (!S.D.d2) { S.D.d2 = td; S.D.d1 = ymd(utc(td) - 29 * DAY); }
  if (!pg.dataset.b) {
    pg.dataset.b = 1;
    pg.innerHTML = pageHead('Dashboard', 'Dashboard & Analisis Epidemiologi', 'Orang, tempat, dan waktu — grafik, peta, dan tabel mengikuti filter yang sama.', '<button class="btn" data-act="dPdf">' + ic('printer', 's') + 'Ekspor PDF Laporan</button><button class="btn" data-act="dXls">' + ic('download', 's') + 'Ekspor Excel</button>') +
      '<div class="card mb16"><div class="filters"><select class="sel" data-in="df" data-k="p" aria-label="Penyakit">' + pOpts(S.D.p, 'Semua Penyakit') + '</select>' +
      '<label class="dtf"><span>Dari</span><input class="inp" type="date" id="dD1" data-in="df" data-k="d1" max="' + td + '" value="' + S.D.d1 + '" aria-label="Dari tanggal"></label>' +
      '<label class="dtf"><span>Sampai</span><input class="inp" type="date" id="dD2" data-in="df" data-k="d2" max="' + td + '" value="' + S.D.d2 + '" aria-label="Sampai tanggal"></label>' +
      '<select class="sel" data-in="df" data-k="kc" id="dKc" aria-label="Kecamatan">' + opts(kecList(), S.D.kc, 'Semua Kecamatan') + '</select><select class="sel" data-in="df" data-k="kl" id="dKl" aria-label="Kelurahan">' + opts(kelList(S.D.kc), S.D.kl, 'Semua Kelurahan') + '</select></div>' +
      '<div class="chips mt8"><button class="chip" data-act="dRange" data-r="7">7 hari</button><button class="chip" data-act="dRange" data-r="30">30 hari</button><button class="chip" data-act="dRange" data-r="90">90 hari</button><button class="chip" data-act="dRange" data-r="thn">Tahun ini</button><button class="chip" data-act="dReset">' + ic('refresh', 's') + 'Atur ulang</button></div><div class="hint mt8" id="dOut"></div></div>' +
      '<div class="g"><div class="card c3"><div class="ch"><h3>Total Kasus</h3><span class="bd" id="dkW"></span></div><div class="kpi-row"><div class="kpi num" id="dk1"></div><div id="dk1s"></div></div><div class="kpi-sub" id="dk1t"></div></div>' +
      '<div class="card c3"><div class="ch"><h3>PE Selesai</h3><span class="bd ok">Target ≥ 90%</span></div><div class="kpi-row"><div class="kpi num" id="dk2"></div><div class="ringic ok">' + ic('check') + '</div></div><div class="kpi-sub" id="dk2t"></div></div>' +
      '<div class="card c3"><div class="ch"><h3>Lab Positif</h3><span id="dk3b"></span></div><div class="kpi-row"><div class="kpi num" id="dk3"></div><div class="ringic al">' + ic('flask') + '</div></div><div class="kpi-sub" id="dk3t"></div></div>' +
      '<div class="card c3"><div class="ch"><h3>Median Umur</h3></div><div class="kpi num" id="dk4"></div><div class="kpi-sub" id="dk4t"></div></div>' +
      '<div class="card c8"><div class="ch"><div><h3>Waktu — Kurva Epidemik</h3><small id="dWs"></small></div></div><div class="chart"><canvas id="dBar" role="img" aria-label="Kurva epidemik"></canvas></div></div>' +
      '<div class="card c4"><div class="ch"><h3>Orang — Jenis Kelamin</h3></div><div class="chart"><canvas id="dJk" role="img" aria-label="Distribusi jenis kelamin"></canvas></div></div>' +
      '<div class="card c4"><div class="ch"><h3>Orang — Kelompok Umur</h3></div><div class="chart sm"><canvas id="dAge" role="img" aria-label="Distribusi umur"></canvas></div></div>' +
      '<div class="card c4"><div class="ch"><h3>Tempat — Kecamatan</h3></div><div id="dKcB"></div></div><div class="card c4"><div class="ch"><h3>Tempat — Kelurahan</h3></div><div id="dKlB"></div></div>' +
      '<div class="card c12"><div class="ch"><div><h3>Peta Persebaran</h3><small>Gelembung = jumlah kasus; titik = lokasi kasus (GPS)</small></div><div class="seg"><button data-act="dMode" data-m="kec" class="on">Kecamatan</button><button data-act="dMode" data-m="kel">Kelurahan</button><button data-act="dMode" data-m="pt">+ Titik kasus</button></div></div><div class="map tall" id="dMap" role="img" aria-label="Peta persebaran kasus"></div><div class="kpi-sub" id="dMapT"></div></div>' +
      '<div class="card c12"><div class="ch" style="flex-wrap:wrap"><div><h3>Analisis Epidemiologi — Orang, Tempat, Waktu</h3><small>Ringkasan otomatis dari data pada filter di atas; AI dapat menyusun interpretasi dan rekomendasi.</small></div><button class="btn p" id="aiBtn" data-act="aiRun">' + ic('sparkles', 's') + 'Analisis dengan AI</button></div><div class="nar" id="dNar"></div><div id="aiOut" class="mt16" aria-live="polite"></div></div>' +
      '<div class="card c12 flush"><div class="ch"><div><h3>Ringkasan per Penyakit</h3><small>Dibanding periode sebelumnya dengan panjang yang sama</small></div></div><div class="tw"><table class="t"><thead><tr><th>Penyakit</th><th class="tr">Jumlah</th><th class="tr">Periode lalu</th><th class="tr">Tren</th></tr></thead><tbody id="dTbP"></tbody></table></div></div>' +
      '<div class="card c6 flush"><div class="ch"><div><h3>Kasus Terbaru</h3><small>Pada rentang tanggal terpilih</small></div><button class="btn gh sm" data-act="go" data-go="ll">Lihat Linelist</button></div><div class="tw"><table class="t stk1"><thead><tr><th>Kode Kasus</th><th>Penyakit</th><th>Fasilitas</th><th>Status</th></tr></thead><tbody id="dTb"></tbody></table></div></div>' +
      '<div class="card c3"><div class="ch"><h3>Alur PE</h3><small>SLA ≤ 24 Jam</small></div><ul class="tl"><li><i></i><div><b>1. Notifikasi Kasus</b><span>Laporan faskes diteruskan ke Dinkes.</span></div></li><li><i></i><div><b>2. Kunjungan Lapangan</b><span>Wawancara kontak erat & pengisian Form PE.</span></div></li><li><i class="g"></i><div><b>3. Spesimen & Finalisasi</b><span>Kirim sampel ke laboratorium & lapor Dinkes.</span></div></li></ul></div>' +
      '<div class="card c3"><div class="ch"><h3>Pusat Informasi</h3>' + ic('megaphone') + '</div><p class="mut" style="margin-bottom:12px;font-size:13px">Pedoman teknis & pengumuman resmi</p><div class="stack" style="gap:8px" id="dInfo"></div><button class="btn p blk mt16" data-act="go" data-go="info">Buka Pusat Informasi ' + ic('arrow-right', 's') + '</button></div></div>';
  }
  dashUpdate();
};
const dSync = () => { const a = $('#dD1'), b = $('#dD2'); if (a) a.value = S.D.d1; if (b) b.value = S.D.d2; };
INP.df = debounce(t => {
  const k = t.dataset.k, D = S.D;
  if (k === 'd1' || k === 'd2') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(t.value)) return;
    D[k] = t.value;
    if (D.d1 > D.d2) { toast('Tanggal awal tidak boleh setelah tanggal akhir; tanggal lainnya disesuaikan.', 'wn', 'Filter'); D[k === 'd1' ? 'd2' : 'd1'] = t.value; }
    if (dSpan() > 366) { toast('Rentang maksimal 366 hari.', 'wn', 'Filter'); D.d1 = ymd(utc(D.d2) - 365 * DAY); }
    dSync();
  } else { D[k] = t.value; if (k === 'kc') { D.kl = ''; $('#dKl').innerHTML = opts(kelList(D.kc), '', 'Semua Kelurahan'); } }
  dashUpdate();
}, 80);
ACT.dRange = t => { const td = S.today || todayS(), r = t.dataset.r; S.D.d2 = td; S.D.d1 = r === 'thn' ? td.slice(0, 4) + '-01-01' : ymd(utc(td) - (+r - 1) * DAY); dSync(); dashUpdate(); };
ACT.dReset = () => { S.D = { p: '', kc: '', kl: '', d1: '', d2: '', mode: 'kec', ai: null }; $('#pg-dash').dataset.b = ''; PAGES.dash(); };
ACT.dMode = t => { S.D.mode = t.dataset.m; $$('[data-act=dMode]').forEach(b => b.classList.toggle('on', b === t)); dashUpdate(); };
ACT.dXls = () => toXlsx(filt(S.kasus.filter(k => !k._out), dFilter()).map(k => ({ Kode: k.Kode, Penyakit: pName(k.Penyakit), Nama: k.Nama, Umur: k.Umur, JK: k.JK, Kecamatan: k.Kecamatan, Kelurahan: k.Kelurahan, Onset: k.Onset, Faskes: fName(k.Faskes), PE: k.PE, Lab: k.Lab })), 'Kasus', 'dashboard_surveilans_' + todayS() + '.xlsx');

ACT.dPdf = async t => {
  const R = dData(); if (!R.a.total) return toast('Tidak ada kasus pada filter ini.', 'wn', 'Laporan');
  const old = t.innerHTML; t.disabled = true; t.innerHTML = '<span class="spin s"></span> Menyusun laporan…';
  const pay = { ringkas: Object.assign(aiPayload(R), { mati: R.list.filter(k => k.Kondisi === 'Meninggal').length }), narasi: epiNarasi(R), ai: S.D.ai && S.D.ai.sig === JSON.stringify(dFilter()) ? S.D.ai.teks : '' };
  try { const r = await call('lap.pdf', pay); docModal(r.data, 'Laporan Situasi Epidemiologi', () => call('lap.pdf', Object.assign({ email: 1 }, pay))); } catch (e) { toast(errMsg(e), 'er', 'Laporan gagal dibuat'); }
  t.disabled = false; t.innerHTML = old;
};
/* Narasi otomatis (aturan sederhana, selalu tersedia tanpa AI) */
function epiNarasi(R) {
  const { a, pa, span, labels, data } = R, D = S.D, o = { Waktu: [], Orang: [], Tempat: [], Catatan: [] }, pct = (x, t) => t ? Math.round(x / t * 100) : 0;
  if (!a.total) { o.Waktu.push('Tidak ada kasus pada ' + fD(D.d1) + ' – ' + fD(D.d2) + ' dengan filter ini.'); return o; }
  const chg = pa.total ? Math.round((a.total - pa.total) / pa.total * 100) : null;
  o.Waktu.push(nf(a.total) + ' kasus pada ' + fD(D.d1) + ' – ' + fD(D.d2) + ' (' + span + ' hari); ' + (chg == null ? 'periode sebelumnya tidak ada kasus sebagai pembanding.' : chg === 0 ? 'sama dengan periode sebelumnya (' + nf(pa.total) + ').' : (chg > 0 ? 'naik ' : 'turun ') + Math.abs(chg) + '% dari periode sebelumnya (' + nf(pa.total) + ' kasus).'));
  const mx = Math.max(...data), pi = data.indexOf(mx); if (mx > 0) o.Waktu.push('Puncak pada ' + labels[pi] + ' (' + nf(mx) + ' kasus).');
  if (data.length >= 4) { const h = Math.floor(data.length / 2), s1 = data.slice(0, h).reduce((s, x) => s + x, 0), s2 = data.slice(-h).reduce((s, x) => s + x, 0); if (s2 >= s1 * 1.3 && s2 - s1 >= 3) o.Waktu.push('Kasus cenderung meningkat pada paruh akhir periode (' + s1 + ' → ' + s2 + ').'); else if (s2 <= s1 * .7 && s1 - s2 >= 3) o.Waktu.push('Kasus cenderung menurun pada paruh akhir periode (' + s1 + ' → ' + s2 + ').'); }
  const jt = a.jk.L + a.jk.P; if (jt) o.Orang.push('Laki-laki ' + pct(a.jk.L, jt) + '% (' + nf(a.jk.L) + '), perempuan ' + pct(a.jk.P, jt) + '% (' + nf(a.jk.P) + ').');
  const ai = a.age.indexOf(Math.max(...a.age)); o.Orang.push('Kelompok umur terbanyak: ' + UMUR_L[ai] + ' tahun (' + nf(a.age[ai]) + ' kasus, ' + pct(a.age[ai], a.total) + '%).');
  const ages = R.list.map(k => k.Umur).filter(u => !isNaN(u)).sort((x, y) => x - y); if (ages.length) o.Orang.push('Median umur ' + ages[Math.floor(ages.length / 2)] + ' tahun; anak < 15 tahun ' + pct(a.age[0] + a.age[1] + a.age[2], a.total) + '%.');
  const kt = topN(a.kc, 3); o.Tempat.push('Kecamatan terbanyak: ' + kt.map(x => x[0] + ' (' + nf(x[1]) + ', ' + pct(x[1], a.total) + '%)').join(', ') + '.');
  o.Tempat.push('Tersebar di ' + Object.keys(a.kc).length + ' kecamatan dan ' + Object.keys(a.kl).length + ' kelurahan.');
  const kl1 = topN(a.kl, 1)[0]; if (kl1 && kl1[1] >= 3 && pct(kl1[1], a.total) >= 30) o.Catatan.push('Pengelompokan di Kel. ' + kl1[0] + ': ' + nf(kl1[1]) + ' kasus (' + pct(kl1[1], a.total) + '% dari total) — pertimbangkan penyelidikan klaster.');
  const lon = Object.keys(a.kc).filter(c => a.kc[c] >= 3 && a.kc[c] >= 1.5 * Math.max(1, pa.kc[c] || 0)).sort((x, y) => a.kc[y] - a.kc[x]).slice(0, 2);
  lon.forEach(c => o.Catatan.push('Kenaikan menonjol di Kec. ' + c + ': ' + nf(a.kc[c]) + ' kasus vs ' + nf(pa.kc[c] || 0) + ' pada periode sebelumnya — verifikasi lapangan.'));
  const pri = S.M.penyakit.filter(p => p.Prioritas === '1' && a.p[p.Kode]); if (pri.length) o.Catatan.push('Penyakit prioritas KLB terdeteksi: ' + pri.map(p => pShort(p.Kode) + ' (' + a.p[p.Kode] + ')').join(', ') + '.');
  const pp = a.total ? a.pe.Selesai / a.total * 100 : 0; if (pp < 90) o.Catatan.push('PE selesai ' + Math.round(pp) + '% (target ≥ 90%).');
  const mn = R.list.filter(k => k.Lab === 'Menunggu').length; if (mn) o.Catatan.push(nf(mn) + ' kasus masih menunggu hasil laboratorium.');
  if (!D.p) { const tp = topN(a.p, 1)[0]; if (tp) o.Catatan.push('Penyakit terbanyak: ' + pName(tp[0]) + ' (' + nf(tp[1]) + ' kasus, ' + pct(tp[1], a.total) + '%).'); }
  return o;
}
function narHtml(o) {
  const blk = (t, i, arr) => arr.length ? '<div><b class="row" style="gap:8px;margin-bottom:4px">' + ic(i, 's') + t + '</b><ul>' + arr.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>' : '';
  return blk('Waktu', 'calendar', o.Waktu) + blk('Orang', 'user', o.Orang) + blk('Tempat', 'map-pin', o.Tempat) + (o.Catatan.length ? '<div style="grid-column:1/-1;border-color:var(--al-bd)"><b class="row" style="gap:8px;margin-bottom:4px">' + ic('alert-triangle', 's') + 'Catatan & Kewaspadaan</b><ul>' + o.Catatan.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>' : '') + '<p class="hint" style="grid-column:1/-1">Ringkasan otomatis berbasis aturan sederhana; bukan pengganti penilaian epidemiolog. Data pelaporan dapat tertunda.</p>';
}
function dashUpdate() {
  if (!$('#dk1')) return;
  const D = S.D, R = dData(), { a, pa, span, list } = R;
  $('#dkW').textContent = span + ' hari'; $('#dk1').textContent = nf(a.total); $('#dk1s').innerHTML = miniBars(R.data.slice(-8));
  $('#dk1t').innerHTML = trendBadge(a.total, pa.total) + '<span>vs periode sebelumnya (' + nf(pa.total) + ')</span>';
  const sel = a.pe.Selesai || 0, pc = a.total ? sel / a.total * 100 : 0;
  $('#dk2').innerHTML = nf(sel) + ' <small>/ ' + nf(a.total) + '</small>'; $('#dk2t').innerHTML = bd((a.total ? pc.toFixed(1).replace('.', ',') : '0') + '%', pc >= 90 || !a.total ? 'ok' : 'wn') + '<span>kasus dengan PE selesai</span>';
  const lp = list.filter(k => k.Lab === 'Positif').length, ld = list.filter(k => k.Lab !== '-').length, mn = list.filter(k => k.Lab === 'Menunggu').length;
  $('#dk3').textContent = nf(lp); $('#dk3b').innerHTML = mn ? bd(mn + ' menunggu', 'al', 'alert-triangle') : bd('Tidak ada tunggakan', 'ok'); $('#dk3t').innerHTML = '<span>dari ' + nf(ld) + ' kasus diperiksa lab</span>';
  const ages = list.map(k => k.Umur).filter(u => !isNaN(u)).sort((x, y) => x - y); $('#dk4').textContent = ages.length ? ages[Math.floor(ages.length / 2)] : '–'; $('#dk4t').innerHTML = '<span>tahun</span>';
  $('#dWs').textContent = 'Kasus per ' + R.satuan + (span > 31 ? ' · minggu di tepi rentang dapat parsial' : '');
  barChart('dBar', R.labels, R.data, false);
  donut('dJk', ['Laki-laki', 'Perempuan'], [a.jk.L, a.jk.P]); barChart('dAge', UMUR_L, a.age, false);
  $('#dKcB').innerHTML = hBars(topN(a.kc, 8)); $('#dKlB').innerHTML = hBars(topN(a.kl, 8));
  const km = D.mode === 'kel', lv = km ? 'kel' : 'kec', mode = D.mode, klc = {}; list.forEach(k => { const kk = k.Kecamatan + '|' + k.Kelurahan; klc[kk] = (klc[kk] || 0) + 1; });
  const plain = () => mapBubbles('dMap', km ? a.kl : a.kc, { cc: km ? kelCentroid() : null, points: mode === 'pt' ? list : null });
  if (S.geoSt && S.geoSt[lv]) geoLoad(lv).then(gj => { if (S.D.mode !== mode || !$('#dMap')) return; gj ? mapChoro('dMap', gj, lv, km ? Object.assign({}, a.kl, klc) : a.kc, { points: mode === 'pt' ? list : null, info: true }) : plain(); }); else plain();
  const tp = topN(a.kc, 1)[0]; $('#dMapT').innerHTML = tp ? '<span>Tertinggi: <b>' + esc(tp[0]) + '</b> (' + nf(tp[1]) + ' kasus)</span>' : '<span class="mut">Tidak ada kasus pada filter ini.</span>';
  $('#dNar').innerHTML = narHtml(epiNarasi(R));
  const rows = Object.keys(a.p).sort((x, y) => a.p[y] - a.p[x]);
  $('#dTbP').innerHTML = rows.length ? rows.map(c => '<tr><td>' + esc(pName(c)) + '</td><td class="tr num">' + nf(a.p[c]) + '</td><td class="tr num mut">' + nf(pa.p[c] || 0) + '</td><td class="tr">' + trendBadge(a.p[c], pa.p[c] || 0) + '</td></tr>').join('') : '<tr><td colspan="4">' + emptyBox('Tidak ada kasus pada filter ini.') + '</td></tr>';
  const rec = list.slice().sort((x, y) => x.Lapor < y.Lapor ? 1 : x.Lapor > y.Lapor ? -1 : x.Kode < y.Kode ? 1 : -1).slice(0, 6);
  $('#dTb').innerHTML = rec.length ? rec.map(k => '<tr class="clk" data-act="open" data-k="' + k.Kode + '"><td class="nw fw6">' + esc(k.Kode) + '</td><td>' + esc(pShort(k.Penyakit)) + '</td><td class="w">' + esc(fName(k.Faskes).replace('Puskesmas ', 'PKM ')) + '</td><td>' + (k.Lab === 'Menunggu' && k.PE === 'Selesai' ? labBadge(k) : peBadge(k)) + '</td></tr>').join('') : '<tr><td colspan="4">' + emptyBox('Belum ada kasus pada rentang ini.') + '</td></tr>';
  $('#dInfo').innerHTML = S.info.slice(0, 2).map(i => '<button class="list-btn" data-act="infoOpen" data-i="' + i.ID + '"><div><b class="ell" style="max-width:150px">' + esc(i.Judul) + '</b><small>' + esc(i.Kategori) + '</small></div>' + ic('chevron-right', 's') + '</button>').join('') || '<p class="mut">Belum ada konten.</p>';
  const td = S.today || todayS();
  $$('[data-act=dRange]').forEach(c => { const r = c.dataset.r; c.classList.toggle('on', D.d2 === td && (r === 'thn' ? D.d1 === td.slice(0, 4) + '-01-01' : span === +r)); });
  { const o = S.kasus.filter(k => k._out).length, el = $('#dOut'); if (el) el.textContent = o ? o + ' kasus di luar Kota Samarinda tidak dihitung pada dashboard dan analisis.' : ''; }
  aiPaint();
}
_rv.dash = dashUpdate;
ACT.open = t => go('detail', t.dataset.k);

/* Analisis AI — hanya angka agregat yang dikirim; kunci API ada di server */
function mdLite(t) {
  const L = String(t || '').split(/\r?\n/); let h = '', ul = false;
  L.forEach(l => { let s = esc(l.trim()); if (!s) { if (ul) { h += '</ul>'; ul = false; } return; } s = s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    const m = /^(?:[-*•]\s+)(.*)$/.exec(s); if (m) { if (!ul) { h += '<ul class="ai-ul">'; ul = true; } h += '<li>' + m[1] + '</li>'; }
    else { if (ul) { h += '</ul>'; ul = false; } const hh = /^#{1,4}\s+(.*)$/.exec(s); h += hh ? '<h4 class="ai-h">' + hh[1] + '</h4>' : '<p>' + s + '</p>'; } });
  if (ul) h += '</ul>'; return h;
}
function aiPayload(R) {
  const { a, pa, list } = R, D = S.D, ages = list.map(k => k.Umur).filter(u => !isNaN(u)).sort((x, y) => x - y);
  return { dari: D.d1, sampai: D.d2, hari: R.span, cakupan: isDK() ? 'seluruh Kota Samarinda' : (S.me.faskesNama || 'fasilitas pengguna'),
    filter: { penyakit: D.p ? pName(D.p) : 'Semua penyakit', kecamatan: D.kc || 'Semua', kelurahan: D.kl || 'Semua' },
    total: a.total, sebelumnya: pa.total, satuanWaktu: R.satuan, waktu: R.labels.map((l, i) => [l, R.data[i]]), jk: a.jk, medianUmur: ages.length ? ages[Math.floor(ages.length / 2)] : null,
    umur: UMUR_L.map((l, i) => [l, a.age[i]]), kecamatan: topN(a.kc, 10).map(x => [x[0], x[1], pa.kc[x[0]] || 0]), kelurahan: topN(a.kl, 10).map(x => [x[0], x[1], pa.kl[x[0]] || 0]),
    penyakit: topN(a.p, 12).map(x => [pName(x[0]), x[1], pa.p[x[0]] || 0]), pe: { selesai: a.pe.Selesai || 0, total: a.total },
    lab: { positif: list.filter(k => k.Lab === 'Positif').length, diperiksa: list.filter(k => k.Lab !== '-').length, menunggu: list.filter(k => k.Lab === 'Menunggu').length } };
}
function aiPaint() {
  const b = $('#aiOut'); if (!b) return; const x = S.D.ai;
  if (!x || x.sig !== JSON.stringify(dFilter())) { b.innerHTML = S.ai ? '' : '<div class="banner">' + ic('info', 's') + '<span style="flex:1">Analisis AI belum aktif. ' + (isDK() ? 'Masukkan kunci API di Pengaturan Aplikasi → Analisis AI.' : 'Hubungi admin Dinkes untuk mengaktifkannya.') + '</span>' + (isDK() ? '<button class="btn sm p" data-act="go" data-go="set">Atur kunci API</button>' : '') + '</div>'; return; }
  b.innerHTML = '<div class="ai-box"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b class="row" style="gap:8px">' + ic('sparkles', 's') + 'Hasil analisis AI</b><button class="btn gh sm" data-act="aiCopy">' + ic('copy', 's') + 'Salin</button></div><div class="ai-tx">' + mdLite(x.teks) + '</div><p class="hint mt8">Disusun AI (' + esc(x.model) + ') dari angka agregat tanpa identitas pasien. Verifikasi oleh epidemiolog diperlukan sebelum dijadikan dasar keputusan.</p></div>';
}
ACT.aiRun = async t => {
  if (!S.ai) return toast(isDK() ? 'Isi kunci API di Pengaturan Aplikasi → Analisis AI.' : 'Analisis AI belum diaktifkan oleh admin Dinkes.', 'wn', 'Analisis AI', 4500);
  const R = dData(); if (!R.a.total) return toast('Tidak ada kasus pada filter ini untuk dianalisis.', 'wn', 'Analisis AI');
  const sig = JSON.stringify(R.f), box = $('#aiOut'); t.disabled = true; t.innerHTML = '<span class="spin s"></span> Menganalisis…';
  box.innerHTML = '<div class="skel" style="height:120px"></div>';
  try { const r = await call('ai.analisis', { ringkas: aiPayload(R) }); S.D.ai = { sig, teks: r.data.teks, model: r.data.model }; aiPaint(); }
  catch (e) { box.innerHTML = '<div class="banner er">' + ic('alert-triangle', 's') + esc(errMsg(e)) + '</div>'; }
  t.disabled = false; t.innerHTML = ic('sparkles', 's') + 'Analisis dengan AI';
};
ACT.aiCopy = () => { const x = S.D.ai; if (!x) return; navigator.clipboard && navigator.clipboard.writeText(x.teks).then(() => toast('Hasil analisis disalin.', '', 'Salin', 1400)).catch(() => toast('Salin manual dari layar.', 'wn')); };
function epiOfKey(k) { const y = Math.floor(k / 100), w = k % 100, j4 = Date.UTC(y, 0, 4), w1 = j4 - new Date(j4).getUTCDay() * 864e5; return epi(ymd(w1 + (w - 1) * 7 * 864e5)); }
/* ============ INPUT KASUS & FORMULIR PE ============ */
S.IN = { p: '', pe: false };
const val = id => { const e = document.getElementById(id); return e ? e.value.trim() : ''; };
PAGES.input = () => {
  const pg = $('#pg-input');
  if (!pg.dataset.b) {
    pg.dataset.b = 1; const d = JSON.parse(LS.get('draft_kasus') || (!S.menyimpan && LS.get('draft_kirim')) || 'null');
    pg.innerHTML = pageHead('Input Kasus & Formulir', 'Input Kasus & Formulir PE', 'Pilih penyakit, isi data pasien dan formulir penyelidikan epidemiologi. Draf tersimpan otomatis di perangkat ini.') +
      '<div class="stack"><div class="card"><div class="ch"><h3>1. Pilih Penyakit</h3></div><div class="chips wrap" role="group" aria-label="Pilih penyakit" id="inChips"></div><p class="hint mt8" id="inTplInfo"></p></div>' +
      '<div class="card"><div class="ch"><h3>2. Data Pasien</h3><span class="bd mu">' + ic('lock', 's') + 'Terbatas</span></div><div class="frow c2">' +
      '<div class="fld"><label for="inNama">Nama pasien <span class="req">*</span></label><input class="inp" id="inNama" data-in="draft" autocomplete="off" maxlength="100"><div class="err" data-e="Nama"></div></div>' +
      '<div class="fld"><label for="inUmur">Umur (tahun) <span class="req">*</span></label><input class="inp" id="inUmur" type="number" inputmode="numeric" min="0" max="120" data-in="draft"><div class="err" data-e="Umur"></div></div><div class="fld"><span class="lbl">Jenis kelamin <span class="req">*</span></span><div class="opts"><label class="opt"><input type="radio" name="inJK" value="L" data-in="draft">Laki-laki</label><label class="opt"><input type="radio" name="inJK" value="P" data-in="draft">Perempuan</label></div><div class="err" data-e="JK"></div></div>' +
      '<div class="fld"><label for="inOnset">Tanggal onset (mulai sakit) <span class="req">*</span></label><input class="inp" id="inOnset" type="date" max="' + todayS() + '" data-in="draft"><div class="err" data-e="Onset"></div></div>' +
      '<div class="fld" style="grid-column:1/-1"><label for="inFaskes">Faskes pelapor</label>' + (isDK() ? '<select class="sel" id="inFaskes" data-in="draft">' + opts(S.M.faskes.filter(f => f.Jenis === 'Puskesmas' || f.Jenis === 'RS' || f.Jenis === 'Dinkes').map(f => [f.Kode, f.Nama]), S.me.faskes) + '</select>' : '<input class="inp" id="inFaskes" value="' + esc(S.me.faskesNama) + '" disabled>') + '</div>' +
      '<div class="fld"><label for="inNIK">NIK <span class="req">*</span></label><input class="inp" id="inNIK" inputmode="numeric" maxlength="16" data-in="draft"><div class="err" data-e="NIK"></div></div>' +
      '<div class="fld"><label class="row"><input type="checkbox" id="inLuar" data-in="inluar"> Kasus di luar Kota Samarinda</label></div>' +
      '<div class="fld" id="inMan" style="grid-column:1/-1" hidden><input class="inp" id="inProv" placeholder="Provinsi" data-in="draft"><input class="inp mt8" id="inDrh" placeholder="Kabupaten/Kota" data-in="draft"><input class="inp mt8" id="inKcM" placeholder="Kecamatan *" data-in="draft"><input class="inp mt8" id="inKlM" placeholder="Kelurahan *" data-in="draft"></div>' +
      '<div class="fld" style="grid-column:1/-1"><label for="inAlamat">Alamat lengkap <span class="req">*</span></label><textarea class="txa" id="inAlamat" data-in="draft" maxlength="200" style="min-height:64px"></textarea><div class="err" data-e="Alamat"></div></div>' +
      '<div class="fld"><label for="inKc">Kecamatan <span class="req">*</span></label><select class="sel" id="inKc" data-in="inkc">' + opts(kecList(), '', 'Pilih kecamatan') + '</select><div class="err" data-e="Kecamatan"></div></div><div class="fld"><label for="inKl">Kelurahan</label><select class="sel" id="inKl" data-in="draft">' + opts([], '', 'Pilih kelurahan') + '</select></div></div></div>' +
      '<div class="card"><div class="ch"><div><h3>3. Titik Lokasi Kasus</h3><small>Ambil dari GPS perangkat atau ketuk peta untuk memilih titik.</small></div><button class="btn" data-act="inGps">' + ic('locate', 's') + 'Gunakan GPS</button></div><div class="map" id="inMap"></div><div class="frow c2 mt8"><div class="fld"><label for="inLat">Lintang</label><input class="inp" id="inLat" inputmode="decimal" data-in="inll" placeholder="-0.494800"></div><div class="fld"><label for="inLng">Bujur</label><input class="inp" id="inLng" inputmode="decimal" data-in="inll" placeholder="117.143600"></div></div><div class="err" data-e="Koord"></div></div>' +
      '<div class="card"><div class="ch"><div><h3>4. Formulir Penyelidikan Epidemiologi</h3><small id="inTplName"></small></div></div><div id="inForm"></div></div>' +
      '<div class="card" style="position:sticky;bottom:8px;z-index:20;box-shadow:var(--sh-lg)"><div class="row" style="justify-content:space-between"><label class="row" style="cursor:pointer"><span class="sw"><input type="checkbox" id="inSel" data-in="draft"><i></i></span><span>Tandai PE selesai</span></label><div class="row"><button class="btn" data-act="inReset">Kosongkan</button><button class="btn p" id="inSave" data-act="inSave">' + ic('save', 's') + 'Simpan Kasus</button></div></div></div></div>';
    $('#inChips').innerHTML = S.M.penyakit.filter(p => p.Aktif === '1').map(p => '<button class="chip" data-act="inPick" data-p="' + p.Kode + '">' + esc(pShort(p.Kode)) + '</button>').join('');
    if (d) restoreDraft(d); else pickDisease(S.M.penyakit[0] && S.M.penyakit[0].Kode);
  }
  ensureMap('inMap').then(M => { if (M && !M._b) { M._b = 1; M.m.on('click', e => { setLL(e.latlng.lat, e.latlng.lng); }); } M && setTimeout(() => M.m.invalidateSize(), 80); });
};
function pickDisease(p, keep) {
  S.IN.p = p; $$('#inChips .chip').forEach(c => c.classList.toggle('on', c.dataset.p === p));
  const t = tplFor(p), old = keep || {};
  $('#inTplName').textContent = t ? t.Nama + ' · v' + t.Versi + ' (' + t.Jenis + ')' : 'Tidak ada formulir aktif.';
  $('#inTplInfo').textContent = t ? (t.PenyakitKode === '*' ? 'Format baku belum tersedia untuk penyakit ini — memakai formulir umum kustom.' : '') : 'Belum ada formulir untuk penyakit ini. Hubungi Dinkes untuk membuatnya.';
  $('#inForm').innerHTML = t ? formHtml(tplDef(t), old, 'in_') : emptyBox('Belum ada formulir PE untuk penyakit ini. Kasus tetap dapat disimpan tanpa PE.', 'file-text');
  S.IN.tpl = t;
}
ACT.inPick = t => { pickDisease(t.dataset.p); saveDraft(); };
INP.inkc = t => { $('#inKl').innerHTML = opts(kelList(t.value), '', 'Pilih kelurahan'); const w = S.M.wilayah.find(x => x.Kecamatan === t.value); const M = MAPS.inMap; if (M && w && !$('#inLat').value) M.m.setView([+w.Lat, +w.Lng], 13); saveDraft(); };
INP.inll = () => { const a = parseFloat(val('inLat')), b = parseFloat(val('inLng')); if (!isNaN(a) && !isNaN(b)) setLL(a, b, true); saveDraft(); };
function setLL(a, b, noFill) {
  if (!noFill) { $('#inLat').value = a.toFixed(6); $('#inLng').value = b.toFixed(6); }
  const M = MAPS.inMap; if (!M) return; M.layer.clearLayers(); L.marker([a, b], { icon: pinIcon() }).addTo(M.layer); M.m.setView([a, b], Math.max(M.m.getZoom(), 15)); saveDraft();
}
INP.inluar = () => { const on = $('#inLuar').checked; $('#inMan').hidden = !on; ['#inKc', '#inKl'].forEach(i => $(i).closest('.fld').hidden = on); saveDraft(); };
ACT.inGps = () => gps(p => setLL(p.lat, p.lng));
const inFields = () => ({ p: S.IN.p, Nama: val('inNama'), Umur: val('inUmur'), JK: ($('input[name=inJK]:checked') || {}).value || '', Onset: val('inOnset'), Faskes: isDK() ? val('inFaskes') : S.me.faskes, Alamat: val('inAlamat'), NIK: val('inNIK').trim(), LuarKota: $('#inLuar').checked ? '1' : '', Daerah: $('#inLuar').checked ? val('inDrh') : '', Provinsi: $('#inLuar').checked ? val('inProv') : '', Kecamatan: val($('#inLuar').checked ? 'inKcM' : 'inKc'), Kelurahan: val($('#inLuar').checked ? 'inKlM' : 'inKl'), Lat: val('inLat'), Lng: val('inLng'), sel: $('#inSel').checked });
const saveDraft = debounce(() => { if (!$('#inSel') || !$('#inForm')) return; const f = inFields(); if (!f.Nama && !f.Alamat) return; const t = S.IN.tpl; f.pe = t ? collectRaw(tplDef(t)) : {}; LS.set('draft_kasus', JSON.stringify(f)); }, 600);
function collectRaw(def) { const o = {}, root = $('#inForm'); (def.sections || []).forEach(s => s.fields.forEach(f => { const els = $$('[data-f="' + f.id + '"]', root); o[f.id] = f.tipe === 'ganda' ? els.filter(e => e.checked).map(e => e.value) : f.tipe === 'pilihan' ? ((els.find(e => e.checked) || {}).value || '') : (els[0] ? els[0].value : ''); })); return o; }
INP.draft = () => saveDraft();
document.addEventListener('input', e => { if (e.target.closest('#inForm')) saveDraft(); });
function restoreDraft(d) {
  pickDisease(d.p || S.M.penyakit[0].Kode, d.pe);
  $('#inNama').value = d.Nama || ''; $('#inUmur').value = d.Umur || ''; const r = $('input[name=inJK][value="' + d.JK + '"]'); if (r) r.checked = true;
  $('#inOnset').value = d.Onset || ''; $('#inAlamat').value = d.Alamat || ''; $('#inKc').value = d.Kecamatan || ''; $('#inKl').innerHTML = opts(kelList(d.Kecamatan), d.Kelurahan, 'Pilih kelurahan'); $('#inLat').value = d.Lat || ''; $('#inLng').value = d.Lng || ''; $('#inSel').checked = !!d.sel;
  $('#inNIK').value = d.NIK || ''; $('#inLuar').checked = d.LuarKota === '1'; if (d.LuarKota === '1') { $('#inKcM').value = d.Kecamatan; $('#inKlM').value = d.Kelurahan; $('#inDrh').value = d.Daerah || ''; $('#inProv').value = d.Provinsi || ''; } INP.inluar();
  if (isDK() && d.Faskes) $('#inFaskes').value = d.Faskes;
  toast('Draf terakhir dipulihkan.', '', 'Draf', 2200);
}
ACT.inReset = async () => { if (await confirmBox('Kosongkan semua isian pada formulir ini?', 'Kosongkan', true)) clearInput(); };
function clearInput() { LS.del('draft_kasus'); if (!S.menyimpan) LS.del('draft_kirim'); const p = S.IN.p; $('#pg-input').dataset.b = ''; $('#pg-input').innerHTML = ''; S.IN.keep = p; PAGES.input(); pickDisease(p); if (MAPS.inMap) MAPS.inMap.layer.clearLayers(); }
function showErr(k, m) { const e = $('[data-e="' + k + '"]'); if (e) e.textContent = m || ''; }
ACT.inSave = async () => {
  const f = inFields(); let ok = true, first = null;
  const chk = (k, c, m, id) => { showErr(k, c ? '' : m); if (!c) { ok = false; first = first || id; } };
  chk('Nama', f.Nama.length > 1, 'Nama pasien wajib diisi.', 'inNama'); chk('Umur', f.Umur !== '' && +f.Umur >= 0 && +f.Umur <= 120, 'Umur harus 0–120.', 'inUmur'); chk('JK', !!f.JK, 'Pilih jenis kelamin.', 'inNama');
  chk('Onset', /^\d{4}-\d{2}-\d{2}$/.test(f.Onset) && f.Onset <= todayS(), 'Tanggal onset wajib & tidak boleh di masa depan.', 'inOnset'); chk('NIK', /^\d{16}$/.test(f.NIK), 'NIK wajib 16 digit angka.', 'inNIK'); chk('Kecamatan', !f.LuarKota || !!f.Kelurahan, 'Isi kelurahan.', 'inKlM'); chk('Alamat', f.Alamat.length > 3, 'Alamat wajib diisi.', 'inAlamat'); chk('Kecamatan', !!f.Kecamatan, 'Pilih kecamatan.', 'inKc');
  chk('Koord', (f.Lat === '' && f.Lng === '') || (Math.abs(+f.Lat) <= 90 && Math.abs(+f.Lng) <= 180 && f.Lat !== '' && f.Lng !== ''), 'Koordinat tidak valid.', 'inLat');
  let ans = null; const t = S.IN.tpl;
  if (t) { const r = collectForm(tplDef(t), $('#inForm')); if (f.sel && Object.keys(r.errs).length) ok = false; else if (!f.sel) { $$('#inForm .err').forEach(e => e.textContent = ''); $$('#inForm .bad').forEach(e => e.classList.remove('bad')); } ans = r.ans; }
  if (!ok) { const el = document.getElementById(first); if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.focus({ preventScroll: true }); } return toast('Lengkapi isian yang ditandai.', 'wn', 'Belum lengkap'); }
  const dup = S.kasus.find(k => !k._tmp && k.Penyakit === f.p && k.Nama.toLowerCase() === f.Nama.toLowerCase() && Math.abs(utc(k.Onset) - utc(f.Onset)) <= 14 * 864e5);
  let paksa = false; if (dup) { if (!await confirmBox('Kemungkinan kasus ganda: ' + dup.Nama + ' (' + dup.Kode + ') dengan penyakit yang sama dalam 14 hari. Tetap simpan sebagai kasus baru?', 'Tetap simpan', false, 'Peringatan kasus ganda')) return; paksa = true; }
  submitKasus(f, ans, paksa);
};
function submitKasus(f, ans, paksa) {
  const tid = 'tmp' + Date.now(), t = S.IN.tpl;
  const lamaKode = new Set(S.kasus.map(k => k.Kode));
  const draf = JSON.stringify(Object.assign({}, f, { pe: t ? collectRaw(tplDef(t)) : {} }));
  const tmp = prepKasus({ NIK: f.NIK, LuarKota: f.LuarKota, Daerah: f.Daerah, Provinsi: f.Provinsi, Kode: 'Menyimpan…', _tmp: tid, Penyakit: f.p, Nama: f.Nama, Umur: f.Umur, JK: f.JK, Alamat: f.Alamat, Kecamatan: f.Kecamatan, Kelurahan: f.Kelurahan, Onset: f.Onset, Faskes: f.Faskes, Lat: f.Lat, Lng: f.Lng, PE: ans ? (f.sel ? 'Selesai' : 'Proses') : 'Belum', Lab: '-', Prioritas: '0', Lapor: S.today || todayS() });
  S.kasus.unshift(tmp);
  /* Form langsung dikosongkan; salinan disimpan sampai server memastikan kasus tersimpan */
  S.menyimpan = (S.menyimpan || 0) + 1;
  LS.set('draft_kirim', draf); LS.del('draft_kasus'); $('#pg-input').dataset.b = ''; $('#pg-input').innerHTML = '';
  go('ll');
  toast('Menyimpan kasus di latar belakang…', '', 'Disimpan lokal', 1800);
  let beres = false, jeda, batas;
  const tutup = () => { beres = true; clearTimeout(jeda); clearTimeout(batas); S.menyimpan--; };
  const sukses = (baris, pesan) => {
    if (beres) return; tutup();
    const row = prepKasus(baris);
    S.kasus = S.kasus.filter(k => k.Kode !== row.Kode);
    const i = S.kasus.findIndex(k => k._tmp === tid); if (i >= 0) S.kasus[i] = row; else S.kasus.unshift(row);
    if (LS.get('draft_kirim') === draf) LS.del('draft_kirim');
    toast(pesan, '', 'Kasus tersimpan'); refreshView(); S.det = {};
  };
  const gagal = async e => {
    if (beres) return; tutup();
    S.kasus = S.kasus.filter(k => k._tmp !== tid); refreshView();
    toast(e.code === 'DUP' ? e.message : errMsg(e), e.code === 'DUP' ? 'wn' : 'er', e.code === 'DUP' ? 'Kasus ganda' : 'Kasus belum tersimpan — draf dipertahankan');
    if (LS.get('draft_kasus') && !await confirmBox('Kasus ' + f.Nama + ' gagal disimpan. Pulihkan isiannya? Isian baru yang belum disimpan akan diganti.', 'Pulihkan')) return;
    LS.set('draft_kasus', draf); $('#pg-input').dataset.b = ''; $('#pg-input').innerHTML = ''; go('input');
  };
  /* Bila balasan simpan lambat atau hilang, periksa apakah kasus sudah masuk di server */
  const sama = x => String(x || '').trim().toLowerCase();
  const cek = async () => {
    try {
      const r = await call('boot');
      const ada = unpack(r.data.kasus).find(k => !lamaKode.has(k.Kode) && String(k.NIK) === f.NIK && k.Penyakit === f.p && k.Onset === f.Onset && sama(k.Nama) === sama(f.Nama));
      if (ada) return sukses(ada, 'Kasus ' + ada.Kode + ' tersimpan.');
    } catch (e) {}
    if (!beres) jeda = setTimeout(cek, 15000);
  };
  jeda = setTimeout(cek, 15000);
  batas = setTimeout(() => gagal({ message: 'Server tidak menjawab dalam 7 menit. Muat ulang dan periksa Linelist sebelum menyimpan lagi.' }), 7 * 60000);
  call('kasus.simpan', { kasus: { NIK: f.NIK, LuarKota: f.LuarKota, Daerah: f.Daerah, Provinsi: f.Provinsi, Penyakit: f.p, Nama: f.Nama, Umur: +f.Umur, JK: f.JK, Alamat: f.Alamat, Kecamatan: f.Kecamatan, Kelurahan: f.Kelurahan, Onset: f.Onset, Faskes: f.Faskes, Lat: f.Lat, Lng: f.Lng }, jawaban: ans, templateId: t ? t.ID : '', versi: t ? t.Versi : '', selesai: f.sel, paksa })
    .then(r => sukses(unpack(r.data)[0], r.message)).catch(gagal);
}

/* ============ LINELIST ============ */
S.LL = { q: '', p: '', kc: '', kl: '', fk: '', pe: '', from: '', to: '', sort: 'Lapor', dir: -1, pg: 1, cf: {} };
const LLC = [['Kode', 'Kode Kasus'], ['Penyakit', 'Penyakit'], ['Nama', 'Nama'], ['NIK', 'NIK'], ['Umur', 'Umur/JK'], ['Kecamatan', 'Wilayah'], ['Faskes', 'Unit Pelapor'], ['_d', 'Onset'], ['Lapor', 'Tgl Lapor'], ['PE', 'PE'], ['Lab', 'Lab'], ['Kondisi', 'Kondisi Akhir']];
PAGES.ll = () => {
  const pg = $('#pg-ll');
  if (!pg.dataset.b) {
    pg.dataset.b = 1;
    pg.innerHTML = pageHead('Linelist Kasus', 'Linelist Kasus', 'Cari, saring, dan perbarui kasus. Klik baris untuk melihat detail.', '<button class="btn" data-act="llXls">' + ic('download', 's') + 'Ekspor Excel</button>' + (can('Dinkes', 'Puskesmas', 'RS') ? '<button class="btn p" data-act="go" data-go="input">' + ic('plus', 's') + 'Kasus Baru</button>' : '')) +
      '<div class="card flush"><div style="padding:16px" class="stack" ><div class="filters"><div class="search" style="display:block;flex:1;min-width:220px;max-width:340px"><input class="inp" id="llQ" data-in="llq" placeholder="Cari nama atau kode kasus…" aria-label="Cari kasus" style="padding-left:44px;border-radius:9999px">' + ic('search') + '</div>' +
      '<select class="sel" data-in="llf" data-k="p" aria-label="Penyakit">' + pOpts('', 'Semua penyakit') + '</select><select class="sel" data-in="llf" data-k="kc" aria-label="Kecamatan">' + opts(kecList(), '', 'Semua kecamatan') + '</select><select class="sel" data-in="llf" data-k="kl" id="llKl" aria-label="Kelurahan">' + opts([], '', 'Semua kelurahan') + '</select>' + (isDK() ? '<select class="sel" data-in="llf" data-k="fk" aria-label="Fasilitas">' + opts(S.M.faskes.filter(f => f.Jenis === 'Puskesmas' || f.Jenis === 'RS').map(f => [f.Kode, f.Nama]), '', 'Semua fasilitas') + '</select>' : '') +
      '<select class="sel" data-in="llf" data-k="pe" aria-label="Status PE">' + opts([['Selesai', 'PE Selesai'], ['Proses', 'PE Proses'], ['Belum', 'Belum Ada PE']], '', 'Semua status PE') + '</select><input class="inp" type="date" data-in="llf" data-k="from" aria-label="Dari tanggal" style="width:auto;border-radius:9999px;min-height:40px"><input class="inp" type="date" data-in="llf" data-k="to" aria-label="Sampai tanggal" style="width:auto;border-radius:9999px;min-height:40px"><button class="btn gh sm" data-act="llClear">Reset filter</button></div></div><div class="tw"><table class="t stk1" data-noflt><thead><tr id="llHead"></tr></thead><tbody id="llBody"></tbody></table></div><div id="llPager"></div></div>';
    $('#llHead').innerHTML = LLC.map(c => '<th class="so" data-act="llSort" data-k="' + c[0] + '" tabindex="0" aria-sort="none">' + c[1] + ' <span class="ar"></span></th>').join('');
    $('#llHead').insertAdjacentHTML('afterend', '<tr class="flt" id="llFlt">' + LLC.map(c => '<th><input class="fi" data-in="llcf" data-k="' + c[0] + '" placeholder="Filter" aria-label="Filter ' + esc(c[1]) + '"></th>').join('') + '</tr>');
  }
  $('#llQ').value = S.LL.q; llRender();
};
INP.llq = debounce(t => { S.LL.q = t.value; S.LL.pg = 1; llRender(); }, 200);
INP.llf = t => { const k = t.dataset.k; S.LL[k] = t.value; S.LL.pg = 1; if (k === 'kc') { S.LL.kl = ''; $('#llKl').innerHTML = opts(kelList(t.value), '', 'Semua kelurahan'); } llRender(); };
ACT.llClear = () => { Object.assign(S.LL, { q: '', p: '', kc: '', kl: '', fk: '', pe: '', from: '', to: '', pg: 1, cf: {} }); $('#pg-ll').dataset.b = ''; PAGES.ll(); };
ACT.llSort = t => { const k = t.dataset.k; if (S.LL.sort === k) S.LL.dir *= -1; else { S.LL.sort = k; S.LL.dir = 1; } llRender(); };
ACT.llPg = t => { S.LL.pg += +t.dataset.d; llRender(); };
function llList() {
  const L2 = S.LL, q = L2.q.toLowerCase();
  let l = S.kasus.filter(k => (!L2.p || k.Penyakit === L2.p) && (!L2.kc || k.Kecamatan === L2.kc) && (!L2.kl || k.Kelurahan === L2.kl) && (!L2.fk || k.Faskes === L2.fk) && (!L2.pe || k.PE === L2.pe) && (!L2.from || k._d >= L2.from) && (!L2.to || k._d <= L2.to) && (!q || k.Nama.toLowerCase().includes(q) || k.Kode.toLowerCase().includes(q)) && Object.keys(L2.cf || {}).every(c => !L2.cf[c] || (LLT[c] ? LLT[c](k) : '').toLowerCase().includes(L2.cf[c])));
  const s = L2.sort, d = L2.dir; l.sort((a, b) => { const x = a[s], y = b[s]; return (x < y ? -1 : x > y ? 1 : a.Kode < b.Kode ? -1 : 1) * d; }); return l;
}
function llRender() {
  if (!$('#llBody')) return; const l = llList(), per = 25, pages = Math.max(1, Math.ceil(l.length / per)); S.LL.pg = Math.min(S.LL.pg, pages) || 1;
  $$('#llHead th').forEach(th => { const on = th.dataset.k === S.LL.sort; th.setAttribute('aria-sort', on ? (S.LL.dir > 0 ? 'ascending' : 'descending') : 'none'); const ar = th.querySelector('.ar'); if (ar) ar.textContent = on ? (S.LL.dir > 0 ? '▲' : '▼') : ''; }); // kolom Aksi tidak punya penanda urutan
  const rows = l.slice((S.LL.pg - 1) * per, S.LL.pg * per);
  $('#llBody').innerHTML = rows.length ? rows.map(k => '<tr class="clk" data-act="open" data-k="' + esc(k.Kode) + '"><td class="nw fw6">' + esc(k.Kode) + '</td><td>' + esc(pShort(k.Penyakit)) + '</td><td class="w">' + esc(k.Nama) + '</td><td class="nw">' + esc(k.NIK || '-') + '</td><td class="nw">' + k.Umur + ' th / ' + k.JK + '</td><td class="w">' + esc(k.Kelurahan ? k.Kelurahan + ', ' : '') + esc(k.Kecamatan) + (k._out ? ' <span class="bd mu">Luar kota</span>' : '') + '</td><td class="w">' + esc(fName(k.Faskes).replace('Puskesmas ', 'PKM ')) + (k.Faskes !== S.me.faskes && !isDK() && S.me.peran !== 'Lab' ? '<div><span class="bd wn" title="Dilaporkan oleh fasilitas lain di wilayah kerja Anda">Pelapor lain</span></div>' : '') + '</td><td class="nw">' + fD(k._d) + '</td><td class="nw">' + fD(k.Lapor) + '</td><td>' + peBadge(k) + '</td><td>' + labBadge(k) + '</td><td class="nw">' + (k.Kondisi === 'Meninggal' ? '<span class="bd al">Meninggal</span>' : esc(k.Kondisi || '-')) + '</td></tr>').join('') : '<tr><td colspan="12">' + emptyBox(S.kasus.length ? 'Tidak ada kasus yang cocok dengan filter.' : 'Belum ada kasus tercatat.') + '</td></tr>';
  $('#llPager').innerHTML = pagerHtml(l.length, S.LL.pg, per, 'llPg');
}
ACT.llXls = () => toXlsx(llList().map(k => ({ 'Kode Kasus': k.Kode, 'Unit Pelapor': fName(k.Faskes), Penyakit: pName(k.Penyakit), Nama: k.Nama, NIK: k.NIK || '', Umur: k.Umur, JK: k.JK, Alamat: k.Alamat, Kecamatan: k.Kecamatan, Kelurahan: k.Kelurahan, Onset: k.Onset, Faskes: fName(k.Faskes), 'Status PE': k.PE, 'Status Lab': k.Lab, 'Kondisi Akhir': k.Kondisi || '-', Lapor: k.Lapor })), 'Linelist', 'linelist_' + todayS() + '.xlsx');
_rv.ll = llRender;
let _pf; document.addEventListener('mouseover', e => { const r = e.target.closest('tr[data-act=open]'); if (!r) return; clearTimeout(_pf); _pf = setTimeout(() => prefetch(r.dataset.k), 180); });
document.addEventListener('touchstart', e => { const r = e.target.closest('tr[data-act=open]'); if (r) prefetch(r.dataset.k); }, { passive: true });
function prefetch(k) { if (!S.det[k] && k && k.startsWith('SMD')) call('kasus.detail', { kode: k }).then(r => { S.det[k] = r.data; }).catch(() => {}); }

/* ============ DETAIL KASUS ============ */
S.dtab = 'ring';
PAGES.detail = kode => {
  if (kode) S.cur = kode; const k = S.kasus.find(x => x.Kode === S.cur), pg = $('#pg-detail');
  if (!k) { pg.innerHTML = emptyBox('Kasus tidak ditemukan.'); return; }
  const edit = can('Dinkes', 'Puskesmas', 'RS'), f = S.fk[k.Faskes] || {};
  pg.innerHTML = '<div class="card mb16"><div class="row" style="justify-content:space-between;align-items:flex-start;gap:16px"><div class="row" style="align-items:flex-start;gap:16px;flex:1;min-width:260px"><button class="btn sm" data-act="back" data-def="ll">' + ic('arrow-left', 's') + 'Kembali</button><div><h1 class="t" style="font-size:20px;line-height:28px">Kode Kasus: ' + esc(k.Kode) + ' · ' + esc(pName(k.Penyakit)) + '</h1><div class="row mt8">' + peBadge(k) + (k.Lab !== '-' ? labBadge(k) : '') + (k._out ? bd('Luar Kota Samarinda', 'mu', 'map-pin') : '') + (k.Faskes !== S.me.faskes && !isDK() && S.me.peran !== 'Lab' ? bd('Dilaporkan oleh ' + fName(k.Faskes), 'wn', 'info') : '') + '</div></div></div><div class="acts">' + (edit ? '<button class="btn" data-act="pdf" data-m="view">' + ic('printer', 's') + 'Cetak PDF</button><button class="btn" data-act="pdf" data-m="dl">' + ic('download', 's') + 'Unduh PDF</button><button class="btn p" data-act="dEdit">' + ic('pencil', 's') + 'Edit</button>' : '') + '</div></div></div>' +
    '<div class="g detail" style="grid-template-columns:none"><div class="stack" style="grid-column:1/-1"></div></div>' +
    '<div class="detail g" style="display:grid;gap:16px"><div class="stack"><div class="card"><div class="ch"><h3>Identitas Pasien</h3><span class="bd mu">' + ic('lock', 's') + 'Terbatas</span></div><div class="kv"><div>Nama</div><div>' + esc(k.Nama) + '</div><div>Umur</div><div>' + k.Umur + ' Tahun</div><div>Jenis Kelamin</div><div>' + (k.JK === 'L' ? 'Laki-laki' : 'Perempuan') + '</div><div>Alamat</div><div>' + esc(k.Alamat) + '</div><div>Kecamatan</div><div>' + esc(k.Kecamatan) + '</div><div>Kelurahan</div><div>' + esc(k.Kelurahan || '-') + '</div><div>Faskes Pelapor</div><div style="color:var(--ink)">' + esc(f.Nama || k.Faskes) + '</div></div></div>' +
    '<div class="card"><div class="ch"><h3>Lokasi Kasus</h3><span class="mut">' + esc(k.Kecamatan) + '</span></div><div class="map sm" id="dtMap"></div><div class="kv mt8" style="background:var(--sub);border-radius:10px;padding:0 12px"><div>Lintang / Bujur</div><div class="num">' + (k.Lat != null ? k.Lat.toFixed(6) + ', ' + k.Lng.toFixed(6) : 'Belum diisi') + '</div></div></div></div>' +
    '<div class="card" style="min-width:0"><div class="tabs" role="tablist" id="dtTabs"><button data-act="dtab" data-t="ring" role="tab">Ringkasan</button><button data-act="dtab" data-t="pe" role="tab">Formulir PE</button><button data-act="dtab" data-t="lab" role="tab">Laboratorium</button>' + (isDK() ? '<button data-act="dtab" data-t="riw" role="tab">Riwayat</button>' : '') + '</div><div id="dtBody"></div></div></div>';
  pg.querySelector('.g.detail').remove();
  $$('#dtTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === S.dtab));
  if (k.Lat != null) ensureMap('dtMap').then(M => { if (!M) return; M.layer.clearLayers(); L.marker([k.Lat, k.Lng], { icon: pinIcon() }).addTo(M.layer); M.m.setView([k.Lat, k.Lng], 15); }); else $('#dtMap').innerHTML = emptyBox('Titik lokasi belum diisi.', 'map-pin');
  if (!S.det[k.Kode]) { $('#dtBody').innerHTML = '<div class="stack"><div class="skel" style="height:24px;width:60%"></div><div class="skel" style="height:120px"></div></div>'; call('kasus.detail', { kode: k.Kode }).then(r => { S.det[k.Kode] = r.data; if (S.cur === k.Kode && S.route === 'detail') dtRender(); }).catch(e => { $('#dtBody').innerHTML = emptyBox(errMsg(e), 'alert-triangle'); }); } else dtRender();
};
ACT.dtab = t => { S.dtab = t.dataset.t; $$('#dtTabs button').forEach(b => b.classList.toggle('on', b === t)); dtRender(); };
const spSteps = s => { const st = [['Diambil', s.TglAmbil, s.Jenis || 'Spesimen'], ['Dikirim', s.TglKirim, s.NamaLab || fName(s.Lab)], ['Diterima', s.TglTerima, s.NamaLab || fName(s.Lab)], ['Hasil', s.TglHasil, s.Hasil ? [s.TempatPeriksa, s.Metode].filter(Boolean).join(' · ') : '']]; const cur = st.map(x => !!x[1]).lastIndexOf(true); return '<div class="steps">' + st.map((x, i) => '<div class="step ' + (x[1] ? '' : 'no') + (i === cur ? ' cur' : '') + '"><h4><span>' + (i + 1) + '. ' + x[0] + '</span>' + (x[1] ? ic('check-circle', 's') : '') + '</h4>' + (i === 3 && s.Hasil ? bd(s.Hasil, s.Hasil === 'Positif' ? 'al' : 'ok') : '') + '<p>' + (x[1] ? fD(x[1]) + '<br><span class="mut">' + esc(x[2]) + '</span>' : 'Belum') + '</p></div>').join('') + '</div>'; };
function dtRender() {
  const k = S.kasus.find(x => x.Kode === S.cur), d = S.det[S.cur], el = $('#dtBody'); if (!k || !d || !el) return; const edit = can('Dinkes', 'Puskesmas', 'RS'), t = S.dtab;
  if (t === 'ring') {
    const sp = spOf(k.Kode), jw = d.jawaban; let h = '<div class="kv"><div>Tanggal onset</div><div>' + fD(k.Onset) + '</div><div>Tanggal lapor</div><div>' + fD(k.Lapor) + '</div><div>Minggu epidemiologi</div><div>Minggu ke-' + k._e.w + ' / ' + k._e.y + '</div><div>Status PE</div><div>' + peBadge(k) + '</div><div>Status laboratorium</div><div>' + (k.Lab === '-' ? 'Tidak ada spesimen' : labBadge(k)) + '</div><div>Diinput oleh</div><div>' + esc((jw && jw.Pengisi) || '-') + '</div></div>';
    if (!jw && edit) h += '<div class="banner mt16">' + ic('alert-triangle', 's') + 'Formulir PE belum diisi. <button class="btn sm" data-act="dtab" data-t="pe">Isi sekarang</button></div>';
    el.innerHTML = h;
  } else if (t === 'pe') {
    const tp = d.template || tplFor(k.Penyakit); if (!tp) { el.innerHTML = emptyBox('Tidak ada formulir PE aktif untuk penyakit ini.', 'file-text'); return; }
    let ans = {}; try { ans = d.jawaban ? JSON.parse(d.jawaban.Jawaban) : {}; } catch (e) {}
    const locBlk = edit ? '<div class="card" style="background:var(--sub);margin-bottom:16px;padding:12px 16px"><label class="row" style="cursor:pointer;flex-wrap:nowrap;align-items:flex-start"><span class="sw"><input type="checkbox" id="lkOut" data-in="lkOut" ' + (k._out ? 'checked' : '') + '><i></i></span><span><b>Kasus di luar Kota Samarinda</b><span class="hint"> — isi kecamatan dan kelurahan secara manual. Formulir tetap dapat diisi, tetapi kasus tidak dihitung pada dashboard dan analisis.</span></span></label><div id="lkMan" class="frow c2 mt16" ' + (k._out ? '' : 'hidden') + '><div class="fld"><label for="lkP">Provinsi</label><input class="inp" id="lkP" value="' + esc(k._out ? k.Provinsi || '' : '') + '"></div><div class="fld"><label for="lkD">Kabupaten / Kota</label><input class="inp" id="lkD" value="' + esc(k._out ? k.Daerah || '' : '') + '"></div><div class="fld"><label for="lkK">Kecamatan</label><input class="inp" id="lkK" value="' + esc(k._out ? k.Kecamatan : '') + '"></div><div class="fld"><label for="lkL">Kelurahan / Desa</label><input class="inp" id="lkL" value="' + esc(k._out ? k.Kelurahan : '') + '"></div><div class="fld" style="grid-column:1/-1"><label for="lkA">Alamat lengkap</label><textarea class="inp" id="lkA" rows="3">' + esc(k.Alamat || '') + '</textarea></div></div><div id="lkMas" class="frow c2 mt16" ' + (k._out ? 'hidden' : 'hidden') + '><div class="fld"><label for="lkKs">Kecamatan (Samarinda)</label><select class="sel" id="lkKs" data-in="edkc2">' + opts(kecList(), k._out ? '' : k.Kecamatan, 'Pilih') + '</select></div><div class="fld"><label for="lkLs">Kelurahan</label><select class="sel" id="lkLs">' + opts(kelList(k._out ? '' : k.Kecamatan), k._out ? '' : k.Kelurahan, '—') + '</select></div></div><div class="row mt8" style="justify-content:flex-end"><button class="btn sm p" data-act="lkSave">Simpan lokasi</button></div><div class="err mt8" id="lkE" role="alert"></div></div>' : (k._out ? '<div class="banner mb16">' + ic('map-pin', 's') + 'Kasus di luar Kota Samarinda: ' + esc(k.Kelurahan + ', ' + k.Kecamatan + (k.Daerah ? ', ' + k.Daerah : '')) + '</div>' : '');
    el.innerHTML = locBlk + '<div class="ch"><div><h3>' + esc(tp.Nama) + '</h3><small>Versi v' + tp.Versi + (d.jawaban ? ' · terakhir diisi ' + fDT(d.jawaban.Waktu) + ' oleh ' + esc(d.jawaban.Pengisi) : ' · belum diisi') + '</small></div></div><fieldset id="dtPE" style="border:0;padding:0;margin:0" ' + (edit ? '' : 'disabled') + '>' + formHtml(tplDef(tp), ans, 'dt_') + '</fieldset>' + (edit ? '<div class="row mt16" style="justify-content:space-between"><label class="row" style="cursor:pointer"><span class="sw"><input type="checkbox" id="dtSel" ' + (k.PE === 'Selesai' ? 'checked' : '') + '><i></i></span><span>PE selesai</span></label><button class="btn p" data-act="dtSavePE">' + ic('save', 's') + 'Simpan Data PE</button></div>' : '');
    S._dtp = tp;
  } else if (t === 'lab') {
    const sp = spOf(k.Kode); el.innerHTML = '<div class="ch"><div><h3>Alur & Hasil Pemeriksaan Spesimen</h3><small>' + (sp.length ? sp.length + ' spesimen tercatat' : 'Belum ada spesimen') + '</small></div><button class="btn p" data-act="labEdit" data-id="">' + ic('plus', 's') + 'Spesimen / Hasil Lab</button></div>' + (sp.length ? sp.map(s => '<div class="mb16"><div class="row" style="justify-content:space-between;margin-bottom:8px"><b>' + esc(s.Jenis || 'Spesimen') + '</b>' + (s.TempatPeriksa ? bd(s.TempatPeriksa + (s.NamaLab ? ': ' + s.NamaLab : ''), 'mu') : '') + '<button class="btn sm" data-act="labEdit" data-id="' + s.ID + '">' + ic('flask', 's') + 'Perbarui Hasil Lab</button></div>' + spSteps(s) + (s.Catatan ? '<p class="hint mt8">Catatan: ' + esc(s.Catatan) + '</p>' : '') + '</div>').join('') : emptyBox('Belum ada spesimen. Tambahkan spesimen yang diambil.', 'flask'));
  } else if (t === 'riw') {
    el.innerHTML = '<div class="ch"><h3>Riwayat Perubahan</h3></div><div class="tw"><table class="t"><thead><tr><th>Waktu</th><th>Pengguna</th><th>Perubahan</th><th>Nilai lama → baru</th></tr></thead><tbody>' + (d.riwayat.length ? d.riwayat.map(r => '<tr><td class="nw">' + fDT(r.Waktu) + '</td><td>' + esc(r.Pengguna) + '</td><td class="w">' + esc(r.Bidang) + '</td><td class="w">' + esc(r.Lama) + ' → <b>' + esc(r.Baru) + '</b></td></tr>').join('') : '<tr><td colspan="4">' + emptyBox('Belum ada riwayat.') + '</td></tr>') + '</tbody></table></div>';
  }
}
ACT.dtSavePE = () => {
  const k = S.kasus.find(x => x.Kode === S.cur), tp = S._dtp, sel = $('#dtSel').checked, r = collectForm(tplDef(tp), $('#dtPE'));
  if (sel && Object.keys(r.errs).length) return toast('Lengkapi isian wajib sebelum menandai PE selesai.', 'wn', 'Belum lengkap');
  const oldPE = k.PE, old = S.det[k.Kode].jawaban; k.PE = sel ? 'Selesai' : 'Proses'; S.det[k.Kode].jawaban = { Kode: k.Kode, TemplateID: tp.ID, Versi: tp.Versi, Jawaban: JSON.stringify(r.ans), Pengisi: S.me.nama, Waktu: S.today + ' ' + new Date().toTimeString().slice(0, 5) }; PAGES.detail(); toast('Menyimpan data PE…', '', 'PE', 1500);
  call('kasus.pe', { kode: k.Kode, templateId: tp.ID, versi: tp.Versi, jawaban: r.ans, selesai: sel }).then(x => toast(x.message, '', 'PE')).catch(e => { k.PE = oldPE; S.det[k.Kode].jawaban = old; PAGES.detail(); toast(errMsg(e), 'er', 'Data PE gagal disimpan'); });
};
ACT.labEdit = t => {
  const k = S.kasus.find(x => x.Kode === S.cur), s = spOf(k.Kode).find(x => x.ID === t.dataset.id) || {}, labs = S.M.faskes.filter(f => f.Jenis === 'Lab').map(f => [f.Kode, f.Nama]);
  const dt = (id, l, v) => '<div class="fld"><label for="' + id + '">' + l + '</label><input class="inp" type="date" id="' + id + '" value="' + esc(v || '') + '"></div>';
  modal({ title: 'Spesimen & Hasil Laboratorium', body: '<div class="frow c2"><div class="fld"><label for="lbJ">Jenis spesimen</label><input class="inp" id="lbJ" value="' + esc(s.Jenis || '') + '" placeholder="Serum, swab tenggorok…"></div><div class="fld"><label for="lbM">Metode pemeriksaan</label><input class="inp" id="lbM" value="' + esc(s.Metode || '') + '"></div><div class="fld"><label for="lbP">Pemeriksaan dilakukan oleh</label><select class="sel" id="lbP">' + opts(['Fasilitas Pelayanan Kesehatan', 'Mandiri', 'Laboratorium Rujukan', 'Lainnya'], s.TempatPeriksa || '', 'Pilih') + '</select></div><div class="fld"><label for="lbN">Nama laboratorium (tulis sendiri)</label><input class="inp" id="lbN" value="' + esc(s.NamaLab || '') + '" placeholder="mis. Labkesda, Lab Klinik …"></div><div class="fld"><label for="lbL">Laboratorium tujuan (terdaftar, opsional)</label><select class="sel" id="lbL">' + opts(labs, s.Lab || (can('Lab') ? S.me.faskes : ''), 'Pilih laboratorium') + '</select></div><div class="fld"><label for="lbH">Hasil</label><select class="sel" id="lbH">' + opts(['Positif', 'Negatif', 'Indeterminate', 'Tidak Memadai'], s.Hasil || '', 'Belum ada hasil') + '</select></div>' + dt('lbA', 'Tanggal diambil', s.TglAmbil) + dt('lbK', 'Tanggal dikirim', s.TglKirim) + dt('lbT', 'Tanggal diterima lab', s.TglTerima) + dt('lbR', 'Tanggal hasil', s.TglHasil) + '<div class="fld" style="grid-column:1/-1"><label for="lbC">Catatan</label><textarea class="txa" id="lbC" style="min-height:64px">' + esc(s.Catatan || '') + '</textarea></div></div><div class="err mt8" id="lbE" role="alert"></div>', foot: '<button class="btn" data-act="mclose">Batal</button><button class="btn p" id="lbS">' + ic('save', 's') + 'Simpan</button>' });
  $('#lbS').onclick = () => {
    const sp = { ID: s.ID || '', Jenis: val('lbJ'), Metode: val('lbM'), Lab: val('lbL'), TempatPeriksa: val('lbP'), NamaLab: val('lbN'), Hasil: val('lbH'), TglAmbil: val('lbA'), TglKirim: val('lbK'), TglTerima: val('lbT'), TglHasil: val('lbR'), Catatan: val('lbC') }, er = $('#lbE');
    const T = ['TglAmbil', 'TglKirim', 'TglTerima', 'TglHasil']; for (let i = 1; i < 4; i++) if (sp[T[i]] && sp[T[i - 1]] && sp[T[i]] < sp[T[i - 1]]) return er.textContent = 'Urutan tanggal tidak logis: ' + T[i] + ' sebelum ' + T[i - 1] + '.';
    if (sp.Hasil && !sp.TglHasil) return er.textContent = 'Isi tanggal hasil.'; if (sp.Hasil && !sp.TempatPeriksa) return er.textContent = 'Pilih pemeriksaan dilakukan oleh (Fasilitas Pelayanan Kesehatan, Mandiri, Laboratorium Rujukan, atau Lainnya).'; if (!sp.Jenis && !sp.Hasil) return er.textContent = 'Isi jenis spesimen.';
    closeModal(true); labSave(k, sp);
  };
};
function labSave(k, sp) {
  const snapS = S.spes.slice(), lab0 = k.Lab, id = sp.ID || 'tmp' + Date.now(), ex = S.spes.findIndex(x => x.ID === sp.ID), row = Object.assign({ Kode: k.Kode }, sp, { ID: id });
  if (ex >= 0) S.spes[ex] = Object.assign(S.spes[ex], row); else S.spes.push(row); S.spIdx = null;
  const list = spOf(k.Kode); k.Lab = !list.length ? '-' : list.some(x => !x.Hasil) ? 'Menunggu' : list.some(x => x.Hasil === 'Positif') ? 'Positif' : list[list.length - 1].Hasil; delete S.det[k.Kode + '_x']; PAGES.detail(); toast('Menyimpan hasil lab…', '', 'Lab', 1500);
  call('kasus.lab', { kode: k.Kode, spesimen: sp }).then(r => { S.spes = S.spes.filter(x => x.Kode !== k.Kode).concat(r.data.spesimen); S.spIdx = null; k.Lab = r.data.lab; S.det[k.Kode] = null; call('kasus.detail', { kode: k.Kode }).then(x => { S.det[k.Kode] = x.data; if (S.route === 'detail') dtRender(); }); if (S.route === 'detail') PAGES.detail(); toast(r.message, '', 'Lab'); })
    .catch(e => { S.spes = snapS; S.spIdx = null; k.Lab = lab0; if (S.route === 'detail') PAGES.detail(); toast(errMsg(e), 'er', 'Hasil lab gagal disimpan'); });
}
INP.lkOut = t => { const on = t.checked; $('#lkMan').hidden = !on; $('#lkMas').hidden = on; };
INP.edkc2 = t => { $('#lkLs').innerHTML = opts(kelList(t.value), '', '—'); };
ACT.lkSave = () => {
  const k = S.kasus.find(x => x.Kode === S.cur), on = $('#lkOut').checked, er = $('#lkE'); er.textContent = '';
  const p = on ? { LuarKota: '1', Kecamatan: val('lkK'), Kelurahan: val('lkL'), Daerah: val('lkD'), Provinsi: val('lkP'), Alamat: val('lkA').trim() } : { LuarKota: '', Kecamatan: val('lkKs'), Kelurahan: val('lkLs'), Daerah: '', Provinsi: '' };
  if (on && p.Alamat.length < 4) return er.textContent = 'Alamat lengkap wajib diisi.';
  if (on && (!p.Kecamatan || !p.Kelurahan)) return er.textContent = 'Isi kelurahan dan kecamatan secara manual.'; if (!on && !p.Kecamatan) return er.textContent = 'Pilih kecamatan Kota Samarinda.';
  const diff = {}; Object.keys(p).forEach(f => { const o = k[f] == null ? '' : String(k[f]); if (String(p[f]) !== o) diff[f] = p[f]; }); if (!Object.keys(diff).length) return toast('Tidak ada perubahan lokasi.', '', 'Lokasi');
  const snap = Object.assign({}, k); Object.assign(k, diff); prepKasus(k); S._kc = null; toast('Menyimpan lokasi…', '', 'Lokasi', 1200);
  call('kasus.ubah', { kode: k.Kode, perubahan: diff }).then(r => { toast(r.message, '', 'Lokasi'); S.det[k.Kode] = null; if (S.route === 'detail') PAGES.detail(); }).catch(e => { Object.assign(k, snap); prepKasus(k); er.textContent = errMsg(e); });
};
ACT.dEdit = () => {
  const k = S.kasus.find(x => x.Kode === S.cur);
  modal({ title: 'Edit Data Kasus', body: '<div class="frow c2"><div class="fld"><label for="edNik">NIK *</label><input class="inp" id="edNik" inputmode="numeric" maxlength="16" value="' + esc(k.NIK || '') + '"></div><div class="fld"><label for="edN">Nama</label><input class="inp" id="edN" value="' + esc(k.Nama) + '"></div><div class="fld"><label for="edU">Umur</label><input class="inp" id="edU" type="number" min="0" max="120" value="' + k.Umur + '"></div><div class="fld"><label for="edJ">Jenis kelamin</label><select class="sel" id="edJ">' + opts([['L', 'Laki-laki'], ['P', 'Perempuan']], k.JK) + '</select></div><div class="fld"><label for="edO">Tanggal onset</label><input class="inp" type="date" id="edO" max="' + todayS() + '" value="' + k.Onset + '"></div><div class="fld"><label for="edP">Penyakit</label><select class="sel" id="edP">' + pOpts(k.Penyakit) + '</select></div><div class="fld"><label for="edS">Status PE</label><select class="sel" id="edS">' + opts(['Belum', 'Proses', 'Selesai'], k.PE) + '</select></div><div class="fld"><label for="edK">Kecamatan</label><select class="sel" id="edK" data-in="edkc">' + opts(kecList(), k.Kecamatan) + '</select></div><div class="fld"><label for="edL">Kelurahan</label><select class="sel" id="edL">' + opts(kelList(k.Kecamatan), k.Kelurahan, '—') + '</select></div><div class="fld" style="grid-column:1/-1"><label for="edA">Alamat</label><textarea class="txa" id="edA" style="min-height:64px">' + esc(k.Alamat) + '</textarea></div><div class="fld"><label for="edLa">Lintang</label><input class="inp" id="edLa" value="' + (k.Lat != null ? k.Lat : '') + '"></div><div class="fld"><label for="edLn">Bujur</label><input class="inp" id="edLn" value="' + (k.Lng != null ? k.Lng : '') + '"></div></div><div class="err mt8" id="edE" role="alert"></div>', foot: '<button class="btn" data-act="mclose">Batal</button><button class="btn p" id="edSv">Simpan Perubahan</button>' });
  petaEdit();
  $('#edSv').onclick = () => {
    const p = { NIK: val('edNik').trim(), Nama: val('edN'), Umur: val('edU'), JK: val('edJ'), Onset: val('edO'), Penyakit: val('edP'), PE: val('edS'), Kecamatan: val('edK'), Kelurahan: val('edL'), Alamat: val('edA'), Lat: val('edLa'), Lng: val('edLn') }; if (k._out) { delete p.Kecamatan; delete p.Kelurahan; }
    if (!/^\d{16}$/.test(p.NIK)) return $('#edE').textContent = 'NIK wajib 16 digit angka.'; if (!p.Nama || !p.Alamat) return $('#edE').textContent = 'Nama dan alamat wajib diisi.'; if (p.Umur === '' || +p.Umur < 0 || +p.Umur > 120) return $('#edE').textContent = 'Umur harus 0–120.'; if (p.Onset > todayS()) return $('#edE').textContent = 'Onset tidak boleh di masa depan.';
    const diff = {}; Object.keys(p).forEach(f => { const o = k[f] == null ? '' : String(k[f]); if (String(p[f]) !== o) diff[f] = p[f]; }); if (!Object.keys(diff).length) { closeModal(); return toast('Tidak ada perubahan.', '', 'Edit'); }
    closeModal(true); const snap = Object.assign({}, k); Object.assign(k, diff); if (diff.Umur != null) k.Umur = +k.Umur; ['Lat', 'Lng'].forEach(f => { if (diff[f] !== undefined) k[f] = diff[f] === '' ? null : +diff[f]; }); prepKasus(k); S.det[k.Kode] = null; PAGES.detail(); toast('Menyimpan perubahan…', '', 'Edit', 1400);
    call('kasus.ubah', { kode: k.Kode, perubahan: diff }).then(r => { toast(r.message, '', 'Edit'); S.det[k.Kode] = null; if (S.route === 'detail') PAGES.detail(); }).catch(e => { Object.assign(k, snap); prepKasus(k); if (S.route === 'detail') PAGES.detail(); toast(errMsg(e), 'er', 'Perubahan dibatalkan'); });
  };
};
function petaEdit() {
  const la = $('#edLa'), ln = $('#edLn'); if (!la || !ln) return;
  la.closest('.frow').insertAdjacentHTML('afterend', '<p class="hint" style="margin:8px 0">Ketuk peta atau geser penanda untuk memilih titik lokasi.</p><div class="map sm" id="edMap"></div>');
  ensureMap('edMap').then(M => {
    if (!M) return;
    let pin;
    const taruh = (a, b, pusat) => {
      if (!pin) { pin = L.marker([a, b], { icon: pinIcon(), draggable: true }).addTo(M.layer); pin.on('dragend', () => { const p = pin.getLatLng(); isi(p.lat, p.lng); }); } else pin.setLatLng([a, b]);
      if (pusat) M.m.setView([a, b], 15);
    };
    const isi = (a, b) => { la.value = a.toFixed(6); ln.value = b.toFixed(6); taruh(a, b); };
    const dariKotak = () => { const a = parseFloat(la.value), b = parseFloat(ln.value); if (isFinite(a) && isFinite(b) && Math.abs(a) <= 90 && Math.abs(b) <= 180) taruh(a, b, true); };
    M.m.on('click', e => isi(e.latlng.lat, e.latlng.lng));
    la.addEventListener('change', dariKotak); ln.addEventListener('change', dariKotak); dariKotak();
    setTimeout(() => M.m.invalidateSize(), 150);
  });
}
INP.edkc = t => { $('#edL').innerHTML = opts(kelList(t.value), '', '—'); };
const b64blob = (b64, type) => { const bin = atob(b64), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new Blob([a], { type }); };
/* ============ DOKUMEN: pratinjau, cetak, unduh, email (V4.2) ============ */
function printHtml(inner) {
  let a = document.getElementById('printArea'); if (!a) { a = document.createElement('div'); a.id = 'printArea'; document.body.appendChild(a); }
  a.innerHTML = inner; document.body.classList.add('printing'); let fired = false;
  const bp = () => { fired = true; }, ap = () => { document.body.classList.remove('printing'); a.innerHTML = ''; window.removeEventListener('afterprint', ap); window.removeEventListener('beforeprint', bp); };
  window.addEventListener('beforeprint', bp); window.addEventListener('afterprint', ap);
  setTimeout(() => {
    try { window.print(); } catch (e) { ap(); return toast('Cetak diblokir peramban. Gunakan Unduh PDF, Buka di tab baru, atau Kirim ke email.', 'wn', 'Cetak', 7000); }
    setTimeout(() => { if (!fired) { ap(); toast('Peramban memblokir dialog cetak di halaman ini. Gunakan Unduh PDF, Buka di tab baru, atau Kirim ke email.', 'wn', 'Cetak diblokir', 8000); } }, 900);
  }, 80);
}
function docModal(r, title, mailFn) {
  const blob = r.b64 ? b64blob(r.b64, 'application/pdf') : null;
  modal({ title, size: 'lg', body: '<div class="docv">' + r.html + '</div><p class="hint mt8">Cetak langsung dari halaman ini, atau pilih Unduh/Buka di tab baru. Bila peramban memblokir, gunakan Kirim ke email (PDF dikirim ke alamat akun Anda).</p>',
    foot: '<button class="btn" data-act="mclose">Tutup</button><button class="btn" id="dcMail">' + ic('mail', 's') + 'Kirim ke email</button><button class="btn" id="dcTab">' + ic('external-link', 's') + 'Buka di tab baru</button><button class="btn" id="dcDl">' + ic('download', 's') + 'Unduh PDF</button><button class="btn p" id="dcPr">' + ic('printer', 's') + 'Cetak</button>' });
  $('#dcPr').onclick = () => printHtml(r.html);
  $('#dcDl').onclick = () => { try { downloadBlob(blob, r.nama); toast(r.nama, '', 'Unduhan dimulai', 2500); } catch (e) { toast('Unduhan diblokir peramban. Coba Buka di tab baru atau Kirim ke email.', 'wn'); } };
  $('#dcTab').onclick = () => { const w = window.open(URL.createObjectURL(blob), '_blank'); if (!w) toast('Pop-up diblokir peramban. Izinkan pop-up untuk situs ini atau gunakan Kirim ke email.', 'wn', 'Tab baru', 6000); };
  $('#dcMail').onclick = async e => { const b = e.currentTarget, old = b.innerHTML; b.disabled = true; b.innerHTML = '<span class="spin s"></span> Mengirim…'; try { const x = await mailFn(); toast((x.data && x.data.info) || 'Terkirim.', '', 'Email', 4500); } catch (er) { toast(errMsg(er), 'er', 'Email gagal'); } b.disabled = false; b.innerHTML = old; };
}
ACT.pdf = async t => {
  const old = t.innerHTML, kode = S.cur; t.disabled = true; t.innerHTML = '<span class="spin s"></span> Membuat PDF…';
  try { const r = await call('kasus.pdf', { kode }); docModal(r.data, 'Dokumen PE — ' + kode, () => call('kasus.pdf', { kode, email: 1 })); if (t.dataset.m === 'dl' && r.data.b64) { try { downloadBlob(b64blob(r.data.b64, 'application/pdf'), r.data.nama); } catch (e) {} } }
  catch (e) { toast(errMsg(e), 'er', 'PDF gagal dibuat'); }
  t.disabled = false; t.innerHTML = old;
};
_rv.detail = () => { if (S.det[S.cur]) PAGES.detail(); };
/* ============ REKAP SKDR MINGGUAN ============ */
/* ============ FORMAT EXCEL SKDR (Template_SKDR_RS_Puskesmas.xlsx) ============ */
const SKX_HEAD = ["No.", "Tanggal Kunjungan\n(DD-MM-YYYY)", "Nama Pasien", "No. Epid", "NIK", "No. KK", "No. RM", "(kosong)", "Jenis Kelamin\n(L/P)", "(kosong)", "Alamat", "(kosong)", "(kosong)", "(kosong)", "(kosong)", "Kelurahan", "(kosong)", "Tgl Lahir\n(DD-MM-YYYY)", "Umur\n(Tahun)", "Umur\n(Bulan)", "Umur\n(Hari)", "(kosong)", "(kosong)", "Jenis Kunjungan", "Poli / Unit", "Asuransi", "(kosong)", "(kosong)", "Dokter", "(kosong)", "SOAP Assessment (A)", "SOAP Subjective (S)", "SOAP Objective (O)", "SOAP Planning (P)", "Keluhan Utama", "Keluhan Tambahan", "Lama Sakit\n(hari)", "(kosong)", "(kosong)", "(kosong)", "(kosong)", "(kosong)", "(kosong)", "(kosong)", "(kosong)", "(kosong)", "(kosong)", "(kosong)", "(kosong)", "(kosong)", "Tinggi\n(cm)", "Berat Badan\n(kg)", "(kosong)", "IMT", "(kosong)", "Sistole\n(mmHg)", "Diastole\n(mmHg)", "Suhu\n(°C)", "(kosong)", "(kosong)", "(kosong)", "(kosong)", "(kosong)", "ICD-X 1", "Diagnosa 1", "(kosong)", "ICD-X 2", "Diagnosa 2", "(kosong)", "ICD-X 3", "Diagnosa 3", "(kosong)", "ICD-X 4", "Diagnosa 4", "(kosong)", "ICD-X 5", "Diagnosa 5"];
const SKX_W = [5.0, 15.0, 25.0, 10.0, 18.0, 8.0, 10.0, 5.0, 8.0, 5.0, 25.0, 5.0, 5.0, 5.0, 5.0, 14.0, 5.0, 13.0, 7.0, 7.0, 7.0, 5.0, 5.0, 12.0, 14.0, 12.0, 5.0, 5.0, 20.0, 5.0, 14.0, 14.0, 14.0, 14.0, 25.0, 20.0, 8.0, 5.0, 5.0, 5.0, 5.0, 5.0, 5.0, 5.0, 5.0, 5.0, 5.0, 5.0, 5.0, 5.0, 8.0, 8.0, 5.0, 8.0, 5.0, 8.0, 8.0, 5.0, 5.0, 5.0, 5.0, 5.0, 5.0, 8.4, 25.0, 5.0, 8.4, 25.0, 5.0, 8.4, 25.0, 5.0, 8.4, 25.0, 5.0, 8.4, 25.0];
const SKP = [["A", "Diare Akut", "A02, A04, A08, A09"], ["B", "Malaria Konfirmasi", "B50, B51, B52, B53, B54"], ["C", "Suspek Dengue", "A90, A91"], ["D", "Pneumonia", "J12, J13, J14, J15, J16, J17, J18"], ["E", "Diare Berdarah", "A03, A06"], ["F", "Suspek Demam Tifoid", "A01"], ["G", "Sindrom Jaundis Akut", "R17, A95, B15, B17"], ["H", "Suspek Chikungunya", "A92.0"], ["J", "Suspek Flu Burung", "J09"], ["K", "Suspek Campak", "B05, B06, B00, B08.2, B16, B20, A02.9, A32, A38, A39, A77, R50.2, M30.3 dll"], ["L", "Kasus Observasi Difteri", "A36"], ["M", "Suspek Pertussis", "A37"], ["N", "AFP (Lumpuh Layu < 15 thn)", "A80, G54, G56, G57, G61.0, G61.8, G62, G70.0, G71.0, G81.0, G82.0, G82.3, G83.0, G83.1, G83.2 dll"], ["P", "GHPR", "A82, W54, W55, Z20.3"], ["Q", "Suspek Antraks", "A22"], ["R", "Suspek Leptospirosis", "A27"], ["S", "Suspek Kolera", "A00"], ["U", "Suspek Meningitis/Ensefalitis", "A20.3, A83-A89, G00-G07"], ["V", "Suspek Tetanus Neonatorum", "A33"], ["W", "Suspek Tetanus", "A35"], ["Y", "ILI (Influenza Like Illness)", "J09, J10, J11"], ["Z", "Suspek HFMD", "B08.4"], ["AA", "ISPA", "J00-J06, J20, J21, J22"], ["AC", "COVID-19 Konfirmasi", "U07.1"]];
/* [kunci, indeks kolom Excel (0 = A), jenis]; kunci inti: Nama, JK, Alamat, Umur(Tahun), RTL=SOAP P, Gejala=Keluhan Utama, Riwayat=Keluhan Tambahan */
const SKX_MAP = [['tgl', 1, 'd'], ['Nama', 2, 't'], ['epid', 3, 't'], ['nik', 4, 't'], ['kk', 5, 't'], ['rm', 6, 't'], ['JK', 8, 's'], ['Alamat', 10, 'l'], ['kel', 15, 't'], ['tglLahir', 17, 'd'], ['Umur', 18, 'n'], ['umurBln', 19, 'n'], ['umurHr', 20, 'n'], ['jenisKunj', 23, 't'], ['poli', 24, 't'], ['asuransi', 25, 't'], ['dokter', 28, 'l'], ['soapA', 30, 'l'], ['soapS', 31, 'l'], ['soapO', 32, 'l'], ['RTL', 33, 'l'], ['Gejala', 34, 'l'], ['Riwayat', 35, 'l'], ['lama', 36, 'n'], ['tinggi', 50, 'n'], ['bb', 51, 'n'], ['imt', 53, 'n'], ['sis', 55, 'n'], ['dia', 56, 'n'], ['suhu', 57, 'n'], ['icd1', 63, 't'], ['dx1', 64, 'l'], ['icd2', 66, 't'], ['dx2', 67, 'l'], ['icd3', 69, 't'], ['dx3', 70, 'l'], ['icd4', 72, 't'], ['dx4', 73, 'l'], ['icd5', 75, 't'], ['dx5', 76, 'l']];
const SKC = SKX_MAP.map(m => [m[0], SKX_HEAD[m[1]].replace(/\s*\n\s*/g, ' '), Math.max(m[2] === 'l' ? 170 : 72, Math.round(SKX_W[m[1]] * 7.5)), m[2], m[1]]);
const SKEXT = ['tgl', 'epid', 'nik', 'kk', 'rm', 'kel', 'tglLahir', 'umurBln', 'umurHr', 'jenisKunj', 'poli', 'asuransi', 'dokter', 'soapA', 'soapS', 'soapO', 'lama', 'tinggi', 'bb', 'imt', 'sis', 'dia', 'suhu', 'icd1', 'dx1', 'icd2', 'dx2', 'icd3', 'dx3', 'icd4', 'dx4', 'icd5', 'dx5'];
const normH = s => String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ' ').trim();
/* ICD-X → penyakit SKDR (Petunjuk template): kode paling spesifik menang */
const ICDX = []; SKP.forEach(p => String(p[2]).replace(/\s*dll\s*$/i, '').split(',').forEach(t => { t = t.trim().toUpperCase().replace(/\s+/g, ''); if (!t) return; const m = /^([A-Z])(\d\d)-([A-Z])(\d\d)$/.exec(t); ICDX.push(m ? { n: p[1], r: [m[1], +m[2], +m[4]] } : { n: p[1], c: t }); }));
function icdSkdr(icd) {
  const c = String(icd || '').toUpperCase().replace(/\s+/g, ''); if (c.length < 3) return ''; let best = '', sc = 0;
  ICDX.forEach(x => { let s = 0; if (x.c) { if (c === x.c) s = 1000 + x.c.length; else if (c.indexOf(x.c) === 0) s = x.c.length; } else if (c[0] === x.r[0]) { const n = +c.slice(1, 3); if (n >= x.r[1] && n <= x.r[2]) s = 1; } if (s > sc) { sc = s; best = x.n; } });
  return best;
}
function normDate(v) {
  if (v instanceof Date && !isNaN(v)) return ('0' + v.getDate()).slice(-2) + '-' + ('0' + (v.getMonth() + 1)).slice(-2) + '-' + v.getFullYear();
  if (typeof v === 'number' && v > 20000 && v < 80000) { const d = new Date(Date.UTC(1899, 11, 30) + Math.round(v) * 864e5); return ('0' + d.getUTCDate()).slice(-2) + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + d.getUTCFullYear(); }
  let s = String(v == null ? '' : v).trim(), m;
  if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s))) return ('0' + m[3]).slice(-2) + '-' + ('0' + m[2]).slice(-2) + '-' + m[1];
  if ((m = /^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})$/.exec(s))) { let y = m[3]; if (y.length === 2) y = (+y > 50 ? '19' : '20') + y; return ('0' + m[1]).slice(-2) + '-' + ('0' + m[2]).slice(-2) + '-' + y; }
  return s;
}
const dmyIso = s => { const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(s || ''); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; };
const isoDmy = s => /^\d{4}-\d{2}-\d{2}/.test(s || '') ? s.slice(8, 10) + '-' + s.slice(5, 7) + '-' + s.slice(0, 4) : '';
function skFinal(r) { // turunkan penyakit SKDR dari ICD-X / diagnosa; hitung umur & IMT bila kosong
  if (r.Diagnosis === 'NIHIL' || /^nihil$/i.test(r.dx1 || '')) { r.Diagnosis = 'NIHIL'; r.dx1 = r.dx1 || 'NIHIL'; return r; }
  let dx = ''; for (let i = 1; i <= 5 && !dx; i++) dx = icdSkdr(r['icd' + i]);
  if (!dx) for (let i = 1; i <= 5 && !dx; i++) dx = String(r['dx' + i] || '').trim();
  r.Diagnosis = dx || '';
  const a = dmyIso(r.tglLahir), b = dmyIso(r.tgl) || (S.today || todayS());
  if (a && b && String(r.Umur) === '') { const d1 = new Date(a), d2 = new Date(b); let y = d2.getUTCFullYear() - d1.getUTCFullYear(), mo = d2.getUTCMonth() - d1.getUTCMonth(), dd = d2.getUTCDate() - d1.getUTCDate(); if (dd < 0) { mo--; dd += 30; } if (mo < 0) { y--; mo += 12; } if (y >= 0) { r.Umur = String(y); if (String(r.umurBln) === '') r.umurBln = String(mo); if (String(r.umurHr) === '') r.umurHr = String(dd); } }
  if (String(r.imt) === '' && +r.tinggi > 0 && +r.bb > 0) r.imt = (+r.bb / Math.pow(+r.tinggi / 100, 2)).toFixed(1);
  return r;
}
function skHydrate(r) { const o = Object.assign({}, r); let x = {}; try { x = JSON.parse(o.Ext || '{}') || {}; } catch (e) {} SKEXT.forEach(k => { o[k] = x[k] != null ? x[k] : (o[k] != null ? o[k] : ''); }); if (!o.dx1 && o.Diagnosis) o.dx1 = o.Diagnosis; return o; }
const skPayload = x => { const e = {}; SKEXT.forEach(k => { if (String(x[k] == null ? '' : x[k]).trim() !== '') e[k] = String(x[k]).trim(); }); return { ID: x.ID, _t: x._t, Diagnosis: x.Diagnosis, Nama: x.Nama, Umur: x.Umur, JK: x.JK, Alamat: x.Alamat, Gejala: x.Gejala, Riwayat: x.Riwayat, Tindakan: x.Tindakan || '', RTL: x.RTL, Ext: JSON.stringify(e) }; };

S.SK = { k: 0, fk: '', tab: 'in', rows: [], del: [], total: '', kel: [], batas: '', loaded: false, loading: false };
const skKey = () => S.SK.k + '|' + S.SK.fk;
const skEdit = () => can('Dinkes', 'Puskesmas', 'RS') && (!isDK() || !!S.SK.fk);
PAGES.skdr = () => {
  const pg = $('#pg-skdr'); if (!S.SK.k) S.SK.k = curWk().k;
  if (!pg.dataset.b) {
    pg.dataset.b = 1;
    pg.innerHTML = '<div class="ph"><div><div class="crumb">Beranda ' + ic('chevron-right', 's') + ' <b>Rekap SKDR</b></div><div class="row"><h1 class="t">Rekap SKDR Mingguan</h1><div class="row" style="background:var(--card);border:1px solid var(--bd2);border-radius:9999px;padding:2px"><button class="icb" style="width:40px;height:40px" data-act="skWk" data-d="-1" aria-label="Minggu sebelumnya">' + ic('chevron-left') + '</button><b id="skWkL" style="min-width:100px;text-align:center"></b><button class="icb" style="width:40px;height:40px" data-act="skWk" data-d="1" aria-label="Minggu berikutnya">' + ic('chevron-right') + '</button></div></div><p class="sub" id="skRange"></p></div><div class="acts"><button class="btn" data-act="skPaste">' + ic('clipboard', 's') + 'Tempel dari Excel</button><button class="btn" data-act="skImp">' + ic('upload', 's') + 'Impor Excel</button><button class="btn" data-act="skExp">' + ic('download', 's') + 'Ekspor Excel</button><button class="btn gh" data-act="skTpl">' + ic('file-text', 's') + 'Template Kosong</button><input type="file" id="skFile" accept=".xlsx,.xls,.csv" hidden></div></div>' +
      (isDK() ? '<div class="card mb16"><div class="filters"><select class="sel" data-in="skfk" aria-label="Fasilitas">' + opts(S.M.faskes.filter(f => f.Jenis === 'Puskesmas' || f.Jenis === 'RS').map(f => [f.Kode, f.Nama]), '', 'Faskes: Semua (hanya lihat)') + '</select></div></div>' : '') +
      '<div class="tabs"><button data-act="skTab" data-t="in" class="on">Input Rekap</button><button data-act="skTab" data-t="kel">Kelengkapan Pelaporan</button></div><div id="skIn"></div><div id="skKel" hidden></div>';
    $('#skFile').onchange = skFile;
  }
  skLoad();
};
INP.skfk = t => { skSnapDraft(); S.SK.fk = t.value; skLoad(); };
ACT.skTab = t => { S.SK.tab = t.dataset.t; $$('#pg-skdr .tabs button').forEach(b => b.classList.toggle('on', b === t)); $('#skIn').hidden = t.dataset.t !== 'in'; $('#skKel').hidden = t.dataset.t !== 'kel'; };
ACT.skWk = t => { skSnapDraft(); const e = wkShift(epiOfKey(S.SK.k), +t.dataset.d); if (e.k > curWk().k) return toast('Belum bisa mengisi minggu yang akan datang.', 'wn', 'Minggu'); S.SK.k = e.k; skLoad(); };
function skLoad() {
  if (!isDK()) S.SK.fk = S.me.faskes;
  const E = epiOfKey(S.SK.k), key = skKey(), fk = isDK() ? S.SK.fk : S.me.faskes;
  $('#skWkL').textContent = 'Minggu ke-' + E.w; $('#skRange').textContent = fD(E.s) + ' – ' + fD(E.e) + ' · batas input Selasa 12.00 WITA';
  const apply = d => { const draft = JSON.parse(LS.get('draft_skdr_' + key) || 'null'); S.SK.rows = d.rows.map(r => skHydrate(r)); S.SK.del = []; S.SK.kel = d.kel; S.SK.batas = d.batas; S.SK.total = (d.rows[0] && d.rows[0].Total) || ''; S.SK.loaded = true;
    if (draft && skEdit()) { draft.rows.forEach(r => { const i = S.SK.rows.findIndex(x => x.ID && x.ID === r.ID); if (i >= 0) S.SK.rows[i] = skHydrate(r); else S.SK.rows.push(skHydrate(r)); }); S.SK.del = draft.del || []; if (draft.total) S.SK.total = draft.total; if (draft.rows.length || S.SK.del.length) toast('Perubahan yang belum disimpan dipulihkan.', '', 'Draf', 2400); }
    skRender(); };
  if (S.rk[key]) { apply(S.rk[key]); }
  else { $('#skIn').innerHTML = '<div class="card"><div class="skel" style="height:200px"></div></div>'; call('skdr.get', { tahun: Math.floor(S.SK.k / 100), minggu: S.SK.k % 100, faskes: fk }).then(r => { S.rk[key] = { rows: unpack(r.data.rows), kel: r.data.kelengkapan, batas: r.data.batas }; if (skKey() === key) apply(S.rk[key]); }).catch(e => { $('#skIn').innerHTML = '<div class="card">' + emptyBox(errMsg(e), 'alert-triangle') + '</div>'; }); }
}
const skDirtyCount = () => S.SK.rows.filter(r => r._dirty).length + S.SK.del.length;
function skRender() {
  const ed = skEdit(), R = S.SK.rows, dk = isDK();
  $('#skIn').innerHTML = (dk && !S.SK.fk ? '<div class="banner">' + ic('info', 's') + 'Pilih fasilitas pada filter untuk menginput atau mengubah rekap. Tampilan "Semua" hanya untuk dilihat.</div>' : '') +
    '<div class="card flush"><div class="ch" style="align-items:center"><div class="row" style="gap:16px">' + (ed ? '<div class="fld" style="flex-direction:row;align-items:center;gap:10px"><label for="skTot" style="white-space:nowrap">Total kunjungan minggu ini</label><input class="inp" style="width:110px" id="skTot" type="number" min="0" data-in="sktot" value="' + esc(S.SK.total) + '"></div>' : '<small>Klik sel untuk melihat data</small>') + '</div><span class="hint" id="skDirty"></span></div><div class="tw" style="max-height:62vh"><table class="t gridt stk1"><thead><tr><th>#</th>' + (dk && !S.SK.fk ? '<th>Faskes</th>' : '') + '<th style="min-width:150px">Penyakit SKDR (otomatis)</th>' + SKC.map(c => '<th style="min-width:' + c[2] + 'px">' + esc(c[1]) + '</th>').join('') + (ed ? '<th></th>' : '') + '</tr></thead><tbody id="skBody"></tbody></table></div><div class="row" style="padding:12px 16px;justify-content:space-between;border-top:1px solid var(--bd)"><div class="row">' + (ed ? '<button class="btn gh" data-act="skAdd">' + ic('plus', 's') + 'Tambah Baris</button><button class="btn" data-act="skNihil">Lapor Nihil</button>' : '') + '</div>' + (ed ? '<button class="btn p" id="skSave" data-act="skSave">' + ic('save', 's') + 'Simpan</button>' : '') + '</div></div>' + '<div id="skSum"></div><div class="card mt16"><div class="row" style="gap:16px"><div class="logo">' + ic('clipboard') + '</div><div style="flex:1;min-width:200px"><b id="skStT"></b><div class="mut" id="skStS"></div></div><div id="skStB"></div></div></div>';
  skRows(); skKelRender();
}
function skSum() {
  const el = $('#skSum'); if (!el) return; const R = S.SK.rows.filter(r => r.Diagnosis && r.Diagnosis !== 'NIHIL'), g = {}, E = epiOfKey(S.SK.k);
  R.forEach(r => { const k = r.Diagnosis.trim(), o = g[k] = g[k] || { n: 0, L: 0, P: 0, t: 0 }; o.n++; if (r.JK === 'L') o.L++; else if (r.JK === 'P') o.P++; if (r.KodeKasus) o.t++; });
  const ks = Object.keys(g).sort((a, b) => g[b].n - g[a].n), nih = S.SK.rows.some(r => r.Diagnosis === 'NIHIL');
  el.innerHTML = '<div class="card flush mt16"><div class="ch"><div><h3>Ringkasan Jumlah Kasus per Penyakit</h3><small>Minggu ke-' + E.w + ' · diperbarui otomatis dari tabel di atas</small></div>' + bd(R.length + ' kasus', R.length ? 'wn' : 'ok') + '</div><div class="tw"><table class="t"><thead><tr><th>Penyakit / Diagnosis</th><th class="tr">Jumlah</th><th class="tr">Laki-laki</th><th class="tr">Perempuan</th><th class="tr">Masuk linelist</th></tr></thead><tbody>' + (ks.length ? ks.map(k => '<tr><td>' + esc(k) + '</td><td class="tr num fw6">' + g[k].n + '</td><td class="tr num">' + g[k].L + '</td><td class="tr num">' + g[k].P + '</td><td class="tr num">' + g[k].t + ' / ' + g[k].n + '</td></tr>').join('') + '<tr><td class="fw6">Total</td><td class="tr num fw6">' + R.length + '</td><td class="tr num">' + ks.reduce((s2, k) => s2 + g[k].L, 0) + '</td><td class="tr num">' + ks.reduce((s2, k) => s2 + g[k].P, 0) + '</td><td class="tr num">' + ks.reduce((s2, k) => s2 + g[k].t, 0) + ' / ' + R.length + '</td></tr>' : '<tr><td colspan="5">' + emptyBox(nih ? 'Rekap NIHIL — tidak ada kasus pada minggu ini.' : 'Belum ada kasus pada rekap minggu ini.', 'table') + '</td></tr>') + '</tbody></table></div></div>';
}
function skDirtyUi() { const n = skDirtyCount(), e = $('#skDirty'); if (e) e.innerHTML = n ? bd(n + ' perubahan belum disimpan', 'wn') : (S.SK.rows.length ? bd('Semua tersimpan', 'ok', 'check') : ''); }
const skDraft = debounce(() => skSnapDraft(), 500);
function skSnapDraft() { if (!S.SK.loaded || !skEdit()) return; const rows = S.SK.rows.filter(r => r._dirty); if (rows.length || S.SK.del.length) LS.set('draft_skdr_' + skKey(), JSON.stringify({ rows, del: S.SK.del, total: S.SK.total })); else LS.del('draft_skdr_' + skKey()); }
INP.sktot = t => { S.SK.total = t.value; S.SK.totDirty = true; skDraft(); };
INP.skg = (t, e, ev) => { if (ev !== 'input' || !t.value) return; const r = skNew(); r[t.dataset.c] = t.value; S.SK.rows.push(r); skRows(); const el = $('[data-r="' + (S.SK.rows.length - 1) + '"][data-c="' + t.dataset.c + '"]'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } skDraft(); };
ACT.skAdd = () => { S.SK.rows.push(skNew()); skRows(); const el = $('[data-r="' + (S.SK.rows.length - 1) + '"][data-c="Nama"]'); if (el) el.focus(); };
ACT.skDel = t => { const i = +t.dataset.r, r = S.SK.rows[i]; if (r.ID) S.SK.del.push(r.ID); S.SK.rows.splice(i, 1); skRows(); skDraft(); };
document.addEventListener('paste', e => {
  const c = e.target.closest && e.target.closest('.cell[data-in=skc]'); if (!c) return; const tx = (e.clipboardData || window.clipboardData).getData('text');
  if (!/[\t\n]/.test(tx.trim())) return; e.preventDefault(); const m = tx.replace(/\r/g, '').replace(/\n+$/, '').split('\n').map(l => l.split('\t')), r0 = +c.dataset.r, c0 = SKC.findIndex(x => x[0] === c.dataset.c);
  m.forEach((line, i) => { let r = S.SK.rows[r0 + i]; if (!r) { r = skNew(); S.SK.rows.push(r); } line.forEach((v, j) => { const col = SKC[c0 + j]; if (col) r[col[0]] = skNormCell(col[0], v.trim()); }); r._dirty = true; });
  skRows(); skDraft(); toast(m.length + ' baris ditempel. Periksa lalu tekan Simpan.', '', 'Tempel');
});
ACT.skSave = async () => {
  const dirty = S.SK.rows.filter(r => r._dirty), del = S.SK.del.slice(); if (!dirty.length && !del.length && !S.SK.totDirty) return toast('Tidak ada perubahan untuk disimpan.', '', 'Rekap');
  let bad = 0; dirty.forEach(r => { r._bad = !!skValidate(r); if (r._bad) bad++; }); if (bad) { skRows(); const f = S.SK.rows.find(r => r._bad); return toast(skValidate(f) + ' (' + bad + ' baris bermasalah, ditandai merah)', 'er', 'Rekap belum lengkap'); }
  const key = skKey(), fk = isDK() ? S.SK.fk : S.me.faskes, snap = JSON.stringify([S.SK.rows, S.SK.del]), th = Math.floor(S.SK.k / 100), mg = S.SK.k % 100;
  dirty.forEach(r => { r._dirty = false; r._sent = true; }); S.SK.del = []; S.SK.totDirty = false; LS.del('draft_skdr_' + key); skRows(); toast('Menyimpan ' + dirty.length + ' baris…', '', 'Rekap', 1500);
  try {
    let infoSk = '';
    for (let i = 0; i < Math.max(1, Math.ceil(dirty.length / 150)); i++) {
      const part = dirty.slice(i * 150, (i + 1) * 150), r = await call('skdr.simpan', { tahun: th, minggu: mg, faskes: fk, total: S.SK.total, rows: part.map(skPayload) });
      part.forEach(x => { if (!x.ID && r.data.idmap[x._t]) x.ID = r.data.idmap[x._t]; }); if (r.data.info) infoSk = r.data.info;
    }
    if (del.length) await call('skdr.hapus', { ids: del });
    delete S.rk[key]; S.rk[key] = { rows: S.SK.rows.map(x => Object.assign({}, x, { _sent: undefined })), kel: S.SK.kel, batas: S.SK.batas }; toast(infoSk || 'Rekap tersimpan.', '', 'Rekap', infoSk.length > 40 ? 7000 : 2500); if (/linelist/.test(infoSk)) { delete S.rk[key]; skLoad(); loadBoot().catch(() => {}); } call('skdr.get', { tahun: th, minggu: mg, faskes: isDK() ? S.SK.fk : '' }).then(r => { S.SK.kel = r.data.kelengkapan; if (S.route === 'skdr') skKelRender(); }).catch(() => {});
  } catch (e) { const [rows, d2] = JSON.parse(snap); S.SK.rows = rows; S.SK.del = d2; S.SK.rows.forEach(x => { if (dirty.some(y => y._t && y._t === x._t) || (x.ID && dirty.some(y => y.ID === x.ID))) x._dirty = true; }); skRows(); skSnapDraft(); toast(errMsg(e), 'er', 'Rekap gagal disimpan — perubahan dipertahankan'); }
};
ACT.skNihil = async () => { if (S.SK.rows.some(r => r.Diagnosis !== 'NIHIL' && r.Diagnosis)) return toast('Sudah ada kasus pada rekap minggu ini.', 'wn', 'Nihil'); if (S.SK.rows.some(r => r.Diagnosis === 'NIHIL')) return toast('Rekap nihil sudah diinput.', '', 'Nihil'); const r = skNew(); r.Diagnosis = 'NIHIL'; r.dx1 = 'NIHIL'; S.SK.rows.push(r); skRows(); ACT.skSave(); };
function skKelRender() {
  const kel = S.SK.kel || [], me = !isDK(), E = epiOfKey(S.SK.k), el = $('#skKel'); if (!el) return;
  const st = kel.filter(x => x.status !== 'Belum').length, tp = kel.filter(x => x.status === 'Tepat waktu').length, tl = kel.filter(x => x.status === 'Terlambat').length, bl = kel.length - st;
  const bdg = x => x.status === 'Tepat waktu' ? bd('Tepat waktu', 'ok', 'check') : x.status === 'Terlambat' ? bd('Terlambat', 'wn', 'clock') : bd('Belum melapor', 'al', 'alert-triangle');
  if ($('#skStT')) { $('#skStT').textContent = 'Status Kelengkapan Pelaporan M' + E.w; $('#skStS').textContent = me ? (kel[0] && kel[0].status !== 'Belum' ? 'Rekap fasilitas Anda sudah dikirim.' : 'Rekap fasilitas Anda belum dikirim.') : st + ' dari ' + kel.length + ' fasilitas telah mengirimkan rekap SKDR minggu ke-' + E.w + '.'; $('#skStB').innerHTML = me ? (kel[0] ? bdg(kel[0]) : '') : (bl ? bd(bl + ' Faskes Belum Lapor M' + E.w, 'al', 'alert-triangle') : bd('Semua faskes sudah lapor', 'ok', 'check')); }
  el.innerHTML = me ? '<div class="card">' + (kel[0] ? '<div class="row" style="justify-content:space-between"><div><b>' + esc(kel[0].nama) + '</b><div class="mut">' + (kel[0].waktu ? 'Dikirim ' + fDT(kel[0].waktu) : 'Belum ada rekap minggu ini') + '</div></div>' + bdg(kel[0]) + '</div>' : emptyBox('Tidak ada data.')) + '</div>' : '<div class="g mb16"><div class="card c3"><div class="ch"><h3>Sudah lapor</h3></div><div class="kpi num">' + st + '<small> / ' + kel.length + '</small></div></div><div class="card c3"><div class="ch"><h3>Tepat waktu</h3></div><div class="kpi num">' + tp + '</div></div><div class="card c3"><div class="ch"><h3>Terlambat</h3></div><div class="kpi num">' + tl + '</div></div><div class="card c3"><div class="ch"><h3>Belum lapor</h3></div><div class="kpi num" style="color:var(--al-ink)">' + bl + '</div></div></div><div class="card flush"><div class="tw" style="max-height:60vh"><table class="t"><thead><tr><th>Fasilitas</th><th>Jenis</th><th>Status</th><th class="tr">Kasus</th><th>Dikirim</th></tr></thead><tbody>' + kel.slice().sort((a, b) => (a.status === 'Belum' ? 0 : 1) - (b.status === 'Belum' ? 0 : 1) || a.nama.localeCompare(b.nama)).map(x => '<tr><td>' + esc(x.nama) + '</td><td>' + esc(x.jenis) + '</td><td>' + bdg(x) + '</td><td class="tr num">' + x.kasus + '</td><td class="nw">' + (x.waktu ? fDT(x.waktu) : '—') + '</td></tr>').join('') + '</tbody></table></div></div>';
}
const skNew = () => { const r = { ID: '', _t: 't' + Date.now() + Math.random().toString(36).slice(2, 6), _dirty: true, Diagnosis: '', Tindakan: '' }; SKC.forEach(c => { r[c[0]] = ''; }); return r; };
const skNormCell = (k, v) => { const c = SKC.find(x => x[0] === k); if (!c) return typeof v === 'string' ? v.trim() : String(v == null ? '' : v); if (k === 'JK') return normJK(v); if (c[3] === 'd') return normDate(v); if (c[3] === 'n') return String(v == null ? '' : v).replace(',', '.').trim(); return String(v == null ? '' : v).trim(); };
const normJK = v => { v = String(v || '').toLowerCase().trim(); return /^(l|laki|laki-laki|pria|male|m)$/.test(v) ? 'L' : /^(p|perempuan|wanita|female|f)$/.test(v) ? 'P' : ''; };
function skValidate(r) {
  skFinal(r); if (r.Diagnosis === 'NIHIL') return '';
  if (!String(r.Nama || '').trim()) return 'Nama pasien wajib diisi.'; if (!r.Diagnosis) return 'ICD-X atau Diagnosa wajib diisi.';
  if (r.Umur !== '' && !(+r.Umur >= 0 && +r.Umur <= 120)) return 'Umur (tahun) harus 0–120.'; if (r.JK && !/^[LP]$/.test(r.JK)) return 'Jenis kelamin harus L atau P.'; if (r.tgl && !dmyIso(r.tgl)) return 'Tanggal kunjungan harus DD-MM-YYYY.'; return '';
}
function skRows() {
  const ed = skEdit(), dk = isDK() && !S.SK.fk, R = S.SK.rows, body = $('#skBody'); if (!body) return;
  const cell = (r, i, c) => c[0] === 'JK' ? '<select class="cell sel" style="border:0;padding-left:8px" data-in="skc" data-r="' + i + '" data-c="JK" ' + (ed ? '' : 'disabled') + '>' + opts([['', '—'], ['L', 'L'], ['P', 'P']], r.JK) + '</select>' : '<input class="cell" data-in="skc" data-r="' + i + '" data-c="' + c[0] + '" value="' + esc(r[c[0]]) + '" ' + (ed ? '' : 'readonly') + (c[3] === 'n' ? ' inputmode="decimal"' : '') + (c[3] === 'd' ? ' placeholder="DD-MM-YYYY"' : '') + (c[0] === 'dx1' ? ' list="skDx"' : '') + ' aria-label="' + esc(c[1]) + ' baris ' + (i + 1) + '">';
  const dx = r => { const c0 = Object.assign({}, r); skFinal(c0); return c0.Diagnosis || '—'; };
  body.innerHTML = R.map((r, i) => '<tr class="' + (r._bad ? 'bad' : r._dirty ? 'dirty' : '') + '"><td class="rn">' + (i + 1) + (r.KodeKasus ? ' <span class="lnk" data-act="open" data-k="' + esc(r.KodeKasus) + '" title="Terhubung ke linelist ' + esc(r.KodeKasus) + '">' + ic('check', 's') + '</span>' : '') + '</td>' + (dk ? '<td class="nw" style="padding:0 12px">' + esc(fName(r.Faskes)) + '</td>' : '') + '<td class="nw" style="padding:0 12px"><b data-dx>' + esc(dx(r)) + '</b></td>' + SKC.map(c => '<td>' + cell(r, i, c) + '</td>').join('') + (ed ? '<td style="width:48px"><button class="icb" data-act="skDel" data-r="' + i + '" aria-label="Hapus baris ' + (i + 1) + '">' + ic('trash', 's') + '</button></td>' : '') + '</tr>').join('') +
    (ed ? '<tr class="ghost"><td class="rn">+</td><td></td>' + SKC.map(c => '<td>' + (c[0] === 'JK' ? '<span class="mut" style="padding:0 12px">L / P</span>' : '<input class="cell" data-in="skg" data-c="' + c[0] + '" placeholder="' + (c[0] === 'Nama' ? 'Nama pasien…' : c[3] === 'd' ? 'DD-MM-YYYY' : '') + '" aria-label="Baris baru: ' + esc(c[1]) + '">') + '</td>').join('') + '<td></td></tr>' : '') + (!R.length && !ed ? '<tr><td colspan="12">' + emptyBox('Belum ada rekap untuk minggu ini.', 'table') + '</td></tr>' : '');
  if (!$('#skDx')) { const dl = document.createElement('datalist'); dl.id = 'skDx'; dl.innerHTML = '<option value="NIHIL">' + SKP.map(p => '<option value="' + esc(p[1]) + '">').join('') + S.M.penyakit.map(p => '<option value="' + esc(p.Nama) + '">').join(''); document.body.appendChild(dl); }
  skDirtyUi(); skSum();
}
INP.skc = (t, e, ev) => {
  const i = +t.dataset.r, r = S.SK.rows[i]; if (!r) return; const k = t.dataset.c; let v = t.value;
  if (ev === 'change' && SKC.some(c => c[0] === k && c[3] === 'd') && v.trim()) { v = normDate(v); t.value = v; }
  r[k] = v; r._dirty = true; r._bad = false; const tr = t.closest('tr'); tr.className = 'dirty';
  if (ev === 'change' || /^(icd\d|dx\d|tglLahir|tgl|tinggi|bb)$/.test(k)) {
    const c0 = Object.assign({}, r); skFinal(c0);
    ['Umur', 'umurBln', 'umurHr', 'imt'].forEach(f => { if (String(r[f]) === '' && String(c0[f]) !== '') { r[f] = c0[f]; const el = tr.querySelector('[data-c="' + f + '"]'); if (el) el.value = r[f]; } });
    const dxEl = tr.querySelector('[data-dx]'); if (dxEl) dxEl.textContent = c0.Diagnosis || '—';
  }
  skDirtyUi(); skDraft();
};
/* Tempel / impor Excel (format template SKDR Kemenkes) dengan pratinjau & galat per baris */
const SKH_LEGACY = { diagnosis: 'dx1', nama: 'Nama', umur: 'Umur', 'jenis kelamin': 'JK', jk: 'JK', alamat: 'Alamat', 'gejala yang muncul': 'Gejala', gejala: 'Gejala', 'riwayat/kronologis penyakit': 'Riwayat', riwayat: 'Riwayat', 'tindakan yang sudah dilakukan': 'Tindakan', tindakan: 'Tindakan', rtl: 'RTL' };
function parseMatrix(m) {
  m = m.map(r => r.map(c => c == null ? '' : c)); let hi = -1;
  for (let i = 0; i < Math.min(m.length, 60); i++) if (m[i].some(c => normH(c) === 'nama pasien') || (m[i].some(c => normH(c) === 'diagnosis') && m[i].some(c => normH(c) === 'nama'))) { hi = i; break; }
  const hd = {}; SKC.forEach(c => { hd[normH(c[1])] = c[0]; }); Object.assign(hd, SKH_LEGACY);
  let map, start, meta = {};
  if (hi >= 0) { map = m[hi].map(c => { const h = normH(c); return h === '(kosong)' ? null : (hd[h] || null); }); start = hi + 1; const mm = /puskesmas\s*\/\s*rs\s*:\s*(.+)$/i.exec(String(m[0][0] || '')); if (mm && !/\[isi/i.test(mm[1])) meta.unit = mm[1].trim(); }
  else { map = SKC.map(c => c[0]); start = 0; }
  const ok = [], err = []; let skip = 0;
  m.slice(start).forEach((row, i) => {
    const n = start + i + 1; if (!row.some(c => String(c).trim() !== '')) return;
    const r = skNew(); map.forEach((k, j) => { if (k && j < row.length) r[k] = skNormCell(k, row[j]); });
    if (/^nama pasien$/i.test(r.Nama) && r.nik === '3201234567890001') { skip++; return; }
    if (!String(r.Nama).trim() && !r.icd1 && !r.dx1) return;
    if (/^nihil$/i.test(r.dx1) || /^nihil$/i.test(r.Diagnosis)) r.Diagnosis = 'NIHIL';
    const e = skValidate(r); if (e) err.push({ n, msg: e, r }); else ok.push(r);
  });
  return { ok, err, meta, skip };
}
function skPreview(res, src) {
  const tot = res.ok.length + res.err.length, E = epiOfKey(S.SK.k), luar = res.ok.filter(r => { const t = dmyIso(r.tgl); return t && (t < E.s || t > E.e); }).length;
  const fk = isDK() ? S.SK.fk : S.me.faskes, beda = res.meta.unit && fk && normH(res.meta.unit) !== normH(fName(fk));
  modal({ title: 'Pratinjau ' + src, size: 'lg', body: '<div class="row mb16">' + bd(res.ok.length + ' baris valid', 'ok', 'check') + (res.err.length ? bd(res.err.length + ' baris bermasalah (tidak ditambahkan)', 'al', 'alert-triangle') : '') + (luar ? bd(luar + ' baris bertanggal di luar minggu ke-' + E.w + ' (tetap masuk minggu ini)', 'wn', 'info') : '') + (beda ? bd('Unit pada berkas: ' + res.meta.unit, 'wn', 'info') : '') + '</div><div class="tw" style="max-height:50vh"><table class="t"><thead><tr><th>#</th><th>Status</th><th>Tanggal</th><th>Nama Pasien</th><th>JK</th><th>Umur</th><th>Penyakit SKDR</th><th>ICD-X 1</th><th>Diagnosa 1</th></tr></thead><tbody>' +
      res.ok.slice(0, 60).map((r, i) => '<tr><td>' + (i + 1) + '</td><td>' + bd('Valid', 'ok') + '</td><td class="nw">' + esc(r.tgl) + '</td><td>' + esc(r.Nama) + '</td><td>' + esc(r.JK) + '</td><td>' + esc(r.Umur) + '</td><td>' + esc(r.Diagnosis) + '</td><td>' + esc(r.icd1) + '</td><td class="w">' + esc(r.dx1) + '</td></tr>').join('') +
      res.err.slice(0, 60).map(x => '<tr><td>' + x.n + '</td><td colspan="8">' + bd('Galat', 'al') + ' <span style="color:var(--al-ink)">' + esc(x.msg) + '</span> <span class="mut">(' + esc((x.r.Nama || '') + ' ' + (x.r.icd1 || x.r.dx1 || '')) + ')</span></td></tr>').join('') + '</tbody></table></div>' + (tot > 120 ? '<p class="hint mt8">Menampilkan sebagian baris saja.</p>' : '') + (res.skip ? '<p class="hint mt8">Baris contoh bawaan template dilewati.</p>' : ''),
    foot: '<button class="btn" data-act="mclose">Batal</button><button class="btn p" id="pvOk" ' + (res.ok.length ? '' : 'disabled') + '>Tambahkan ' + res.ok.length + ' baris</button>' });
  $('#pvOk').onclick = () => { S.SK.rows.push(...res.ok); closeModal(true); skRows(); skDraft(); toast(res.ok.length + ' baris ditambahkan. Tekan Simpan untuk menyimpan.', '', 'Rekap'); };
}
ACT.skPaste = () => { if (!skEdit()) return toast('Pilih fasilitas terlebih dahulu.', 'wn', 'Rekap'); modal({ title: 'Tempel dari Excel', body: '<p class="mut mb16">Salin sel dari berkas template SKDR (sertakan baris judul kolom agar kolom dikenali otomatis) lalu tempel di bawah. Tanpa baris judul, urutan kolom mengikuti tabel: ' + SKC.slice(0, 8).map(c => esc(c[1])).join(', ') + ', …</p><textarea class="txa" id="pasteTx" style="min-height:180px" placeholder="Tempel data di sini…"></textarea>', foot: '<button class="btn" data-act="mclose">Batal</button><button class="btn p" id="pasteGo">Periksa Data</button>' }); $('#pasteGo').onclick = () => { const t = $('#pasteTx').value; if (!t.trim()) return; closeModal(true); skPreview(parseMatrix(t.replace(/\r/g, '').split('\n').map(l => l.split('\t'))), 'Tempel'); }; };
ACT.skImp = () => { if (!skEdit()) return toast('Pilih fasilitas terlebih dahulu.', 'wn', 'Rekap'); $('#skFile').value = ''; $('#skFile').click(); };
async function skFile() {
  const f = $('#skFile').files[0]; if (!f) return; if (f.size > 8 * 1024 * 1024) return toast('Ukuran file maksimal 8 MB.', 'er', 'Impor');
  if (!/\.(xlsx|xls|csv)$/i.test(f.name)) return toast('Format harus .xlsx, .xls, atau .csv.', 'er', 'Impor');
  try { await needXlsx(); const buf = await f.arrayBuffer(), wb = XLSX.read(buf, { type: 'array' }), nm = wb.SheetNames.find(n => /data pasien/i.test(n)) || wb.SheetNames[0], m = XLSX.utils.sheet_to_json(wb.Sheets[nm], { header: 1, defval: '', raw: true }); skPreview(parseMatrix(m), 'Impor ' + f.name); } catch (e) { toast('File tidak dapat dibaca: ' + errMsg(e), 'er', 'Impor'); }
}
/* Ekspor & template: tata letak identik dengan Template_SKDR_RS_Puskesmas.xlsx (77 kolom, judul di baris 27, data mulai baris 28) */
const needXlsxStyle = () => (window.XLSX && window.XLSX.__sty) ? Promise.resolve() : loadScript('https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js').then(() => { if (window.XLSX) window.XLSX.__sty = 1; }).catch(() => needXlsx());
async function skxFile(rows, unit, rng, name, contoh) {
  await needXlsxStyle(); const NC = 77, aoa = [['Puskesmas / RS : ' + unit], ['Tanggal : ' + rng]]; for (let i = 3; i <= 26; i++) aoa.push([]);
  aoa.push(SKX_HEAD.slice());
  const put = (r, i) => { const a = new Array(NC).fill(''); a[0] = i + 1; SKC.forEach(c => { let v = r[c[0]]; if (v == null || v === '') return; if (c[3] === 'n' && !isNaN(+v)) v = +v; a[c[4]] = v; }); return a; };
  const data = rows.slice(); if (contoh) { data.push(contoh); } const tot = Math.max(data.length, contoh ? 100 : 0); for (let i = 0; i < tot; i++) aoa.push(data[i] ? put(data[i], i) : (() => { const a = new Array(NC).fill(''); a[0] = i + 1; return a; })());
  const ws = XLSX.utils.aoa_to_sheet(aoa); ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: NC - 1 } }, { s: { r: 1, c: 0 }, e: { r: 1, c: NC - 1 } }];
  ws['!cols'] = SKX_W.map(w => ({ wch: w })); ws['!rows'] = aoa.slice(0, 27).map((_, i) => i === 0 ? { hpt: 22 } : i === 1 ? { hpt: 18 } : i < 26 ? { hpt: 3 } : { hpt: 45 });
  const bor = { top: { style: 'thin', color: { rgb: 'FFFFFF' } }, bottom: { style: 'thin', color: { rgb: 'FFFFFF' } }, left: { style: 'thin', color: { rgb: 'FFFFFF' } }, right: { style: 'thin', color: { rgb: 'FFFFFF' } } };
  for (let c = 0; c < NC; c++) { const cell = ws[XLSX.utils.encode_cell({ r: 26, c })]; if (!cell) continue; const gr = SKX_HEAD[c] === '(kosong)'; cell.s = { fill: { patternType: 'solid', fgColor: { rgb: gr ? 'D9D9D9' : '2E75B6' } }, font: { bold: true, color: { rgb: gr ? '808080' : 'FFFFFF' } }, alignment: { wrapText: true, horizontal: 'center', vertical: 'center' }, border: bor }; }
  ['A1', 'A2'].forEach(a => { if (ws[a]) ws[a].s = { font: { bold: true } }; });
  const pet = [['PETUNJUK - 24 PENYAKIT SKDR'], ['Kode', 'Penyakit SKDR', 'Kode ICD-X']].concat(SKP, [[], ['CATATAN'], [1, 'URL Upload', 'https://skdr.kemkes.go.id/form-individu-agregat/upload_epusk (Wajib Login)'], [2, 'Kolom Biru', 'Kolom yang dibaca sistem, isi data di sini'], [3, 'Kolom Abu-abu', 'Tidak dibaca sistem, biarkan kosong'], [4, 'Duplikat', 'NIK+Tgl+Penyakit sama otomatis di-skip saat upload'], [5, 'Minggu Laporan', 'Otomatis dari tanggal baris 2, atau dari tgl kunjungan pasien pertama'], [6, 'Alert', 'Terbentuk otomatis jika kasus >= ambang batas puskesmas'], [7, 'EBS', 'Penyakit alert + diverifikasi Alert Benar masuk laporan EBS otomatis']]);
  const wp = XLSX.utils.aoa_to_sheet(pet); wp['!cols'] = [{ wch: 8 }, { wch: 35 }, { wch: 55 }]; wp['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 2 } }];
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Data Pasien'); XLSX.utils.book_append_sheet(wb, wp, 'Petunjuk'); XLSX.writeFile(wb, name);
}
ACT.skExp = () => { const E = epiOfKey(S.SK.k), fk = isDK() ? S.SK.fk : S.me.faskes, rows = S.SK.rows.filter(r => r.Diagnosis !== 'NIHIL').map(r => skFinal(Object.assign({}, r))); skxFile(rows, fk ? fName(fk) : 'Semua fasilitas', isoDmy(E.s) + ' s/d ' + isoDmy(E.e), 'SKDR_M' + E.w + '_' + E.y + '.xlsx').catch(e => toast(errMsg(e), 'er', 'Ekspor')); };
ACT.skTpl = () => skxFile([], '[ISI NAMA UNIT PELAPOR]', '(opsional, contoh: 28-06-2026 s/d 04-07-2026)', 'Template_SKDR_RS_Puskesmas.xlsx', { tgl: '28-06-2026', Nama: 'NAMA PASIEN', nik: '3201234567890001', rm: 'RM001', JK: 'L', Alamat: 'Jl. Contoh', tglLahir: '01-01-1980', Umur: 44, umurBln: 0, umurHr: 0, jenisKunj: 'Baru', poli: 'Poli Umum', asuransi: 'BPJS', dokter: 'dr. Contoh', Gejala: 'Demam, batuk', lama: 3, suhu: 36.5, icd1: 'A09', dx1: 'Diare Akut' }).catch(e => toast(errMsg(e), 'er', 'Template'));
_rv.skdr = () => {};

/* ============ FILTER & URUTKAN PADA HEADER SEMUA TABEL DATA ============ */
const TBL_MON = { jan: 0, feb: 1, mar: 2, apr: 3, mei: 4, jun: 5, jul: 6, agu: 7, ags: 7, sep: 8, okt: 9, nov: 10, des: 11 };
const tblSt = new WeakMap();
function tblKey(t) {
  t = String(t || '').trim(); if (!t || t === '—') return { n: 1, v: '' }; let m;
  if ((m = /^(\d{1,2}) ([A-Za-z]{3})[a-z]* (\d{4})/.exec(t)) && TBL_MON[m[2].toLowerCase()] != null) return { n: 0, v: +m[3] * 1e4 + TBL_MON[m[2].toLowerCase()] * 100 + +m[1] };
  if ((m = /^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/.exec(t))) return { n: 0, v: +m[3] * 1e4 + +m[2] * 100 + +m[1] };
  if ((m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t))) return { n: 0, v: +m[1] * 1e4 + +m[2] * 100 + +m[3] };
  const c = t.replace(/\s*(th|tahun|%|kasus|baris)\b.*$/i, '').trim(); if (/^-?\d{1,3}(\.\d{3})*(,\d+)?$/.test(c) || /^-?\d+([.,]\d+)?$/.test(c)) return { n: 0, v: parseFloat(/,\d+$/.test(c) || /^\d{1,3}(\.\d{3})+$/.test(c) ? c.replace(/\./g, '').replace(',', '.') : c.replace(',', '.')) };
  return { n: 2, v: t.toLowerCase() };
}
function tblApply(tb) {
  const st = tblSt.get(tb), body = tb.tBodies[0]; if (!st || !body) return; st.obs.disconnect();
  const rows = Array.from(body.rows).filter(r => !r.classList.contains('ghost') && !(r.cells.length === 1 && r.cells[0].colSpan > 1));
  let vis = 0; rows.forEach(r => { let ok = true; for (let i = 0; i < st.f.length; i++) { const q = st.f[i]; if (!q) continue; const c = r.cells[i]; if (!c || !c.textContent.toLowerCase().includes(q)) { ok = false; break; } } r.classList.toggle('flt-h', !ok); if (ok) vis++; });
  if (st.col >= 0) { const arr = rows.map((r, i) => ({ r, i, k: tblKey(r.cells[st.col] ? r.cells[st.col].textContent : '') })); arr.sort((a, b) => { let x = a.k, y = b.k, d; if (x.n !== y.n) d = x.n - y.n; else d = x.v < y.v ? -1 : x.v > y.v ? 1 : 0; return d ? d * st.dir : a.i - b.i; }); arr.forEach(x => body.appendChild(x.r)); }
  st.ths.forEach((th, i) => { const a = th.querySelector('.ar'); if (a) a.textContent = i === st.col ? (st.dir > 0 ? '▲' : '▼') : ''; th.setAttribute('aria-sort', i === st.col ? (st.dir > 0 ? 'ascending' : 'descending') : 'none'); });
  const act = st.f.some(Boolean); if (st.n) { st.n.hidden = !act; st.n.textContent = 'Menampilkan ' + vis + ' dari ' + rows.length + ' baris'; }
  st.obs.observe(body, { childList: true });
}
function tblEnhance(tb) {
  const th = tb.tHead && tb.tHead.rows.length === 1 ? Array.from(tb.tHead.rows[0].cells) : null; if (!th || !th.length) return;
  const st = { f: th.map(() => ''), col: -1, dir: 1, ths: th, n: null, obs: new MutationObserver(() => tblApply(tb)) }; tblSt.set(tb, st);
  const skip = th.map(c => { const t = c.textContent.trim(); return !t || /^aksi$/i.test(t) || /^#$/.test(t); });
  th.forEach((c, i) => { if (skip[i]) return; c.classList.add('so'); c.insertAdjacentHTML('beforeend', ' <span class="ar"></span>'); c.tabIndex = 0; c.onclick = e => { if (e.target.closest('input')) return; if (st.col === i) { if (st.dir > 0) st.dir = -1; else { st.col = -1; st.dir = 1; } } else { st.col = i; st.dir = 1; } tblApply(tb); }; c.onkeydown = e => { if (e.key === 'Enter') c.onclick(e); }; });
  const tr = document.createElement('tr'); tr.className = 'flt'; th.forEach((c, i) => { const h = document.createElement('th'); if (!skip[i]) { const inp = document.createElement('input'); inp.className = 'fi'; inp.placeholder = 'Filter'; inp.setAttribute('aria-label', 'Filter ' + c.textContent.trim()); inp.oninput = () => { st.f[i] = inp.value.trim().toLowerCase(); tblApply(tb); }; inp.onclick = e => e.stopPropagation(); h.appendChild(inp); } tr.appendChild(h); });
  tb.tHead.appendChild(tr); const h0 = tb.tHead.rows[0].offsetHeight; if (h0) Array.from(tr.cells).forEach(c => { c.style.top = h0 + 'px'; });
  const w = tb.closest('.tw'); if (w) { const n = document.createElement('div'); n.className = 'hint flt-n'; n.hidden = true; n.style.padding = '6px 16px'; w.after(n); st.n = n; }
  tblApply(tb);
}
function tblScan() {
  document.querySelectorAll('table.t:not(.gridt)').forEach(tb => {
    if (tblSt.has(tb) || tb.hasAttribute('data-noflt') || tb.closest('[data-noflt],.docv,#printArea') || !tb.tBodies[0]) return;
    const n = Array.from(tb.tBodies[0].rows).filter(r => !(r.cells.length === 1 && r.cells[0].colSpan > 1) && !r.classList.contains('ghost')).length; if (n >= 3) tblEnhance(tb);
  });
}
new MutationObserver(debounce(tblScan, 160)).observe(document.body, { childList: true, subtree: true });
INP.llcf = debounce(t => { (S.LL.cf = S.LL.cf || {})[t.dataset.k] = t.value.trim().toLowerCase(); S.LL.pg = 1; llRender(); }, 200);
const LLT = { NIK: k => k.NIK || '', Lapor: k => fD(k.Lapor), Kode: k => k.Kode, Penyakit: k => pShort(k.Penyakit), Nama: k => k.Nama, Umur: k => k.Umur + ' th / ' + k.JK, Kecamatan: k => (k.Kelurahan ? k.Kelurahan + ', ' : '') + k.Kecamatan + (k._out ? ' luar kota' : ''), Faskes: k => fName(k.Faskes), _d: k => fD(k._d), PE: k => ({ Belum: 'Belum ada PE', Proses: 'Proses', Selesai: 'Selesai' })[k.PE] || k.PE, Lab: k => k.Lab, Kondisi: k => k.Kondisi || '-' };

/* ============ MONITORING & EVALUASI (Dinkes) ============ */
PAGES.monev = () => {
  const pg = $('#pg-monev'), K = S.kasus.filter(k => !k._tmp), td = S.today || todayS(), pe = K.filter(k => k.PE === 'Selesai').length, tunda = K.filter(k => k.PE !== 'Selesai' && utc(td) - utc(k.Lapor) > 864e5), full = K.filter(k => k.PE !== 'Belum').length;
  const labT = S.spes.filter(s => !s.Hasil && s.TglAmbil && utc(td) - utc(s.TglAmbil) > 7 * 864e5);
  pg.innerHTML = pageHead('Monitoring & Evaluasi', 'Monitoring & Evaluasi', 'Status PE tiap kasus, kelengkapan formulir, dan kelengkapan rekap SKDR per fasilitas.', '<button class="btn" data-act="mvRef">' + ic('refresh', 's') + 'Muat ulang</button>') +
    '<div class="g"><div class="card c3"><div class="ch"><h3>PE Selesai</h3></div><div class="kpi num">' + (K.length ? Math.round(pe / K.length * 100) : 0) + '%</div><div class="prog mt8"><i style="width:' + (K.length ? pe / K.length * 100 : 0) + '%"></i></div><div class="kpi-sub">' + pe + ' dari ' + K.length + ' kasus</div></div>' +
    '<div class="card c3"><div class="ch"><h3>Kelengkapan Formulir</h3></div><div class="kpi num">' + (K.length ? Math.round(full / K.length * 100) : 0) + '%</div><div class="kpi-sub">kasus dengan formulir PE terisi</div></div><div class="card c3"><div class="ch"><h3>PE Tertunda &gt; 24 jam</h3></div><div class="kpi num" style="color:' + (tunda.length ? 'var(--al-ink)' : 'inherit') + '">' + tunda.length + '</div><div class="kpi-sub">' + tunda.filter(k => k.Prioritas === '1').length + ' di antaranya prioritas KLB</div></div><div class="card c3"><div class="ch"><h3>Lab &gt; 7 hari</h3></div><div class="kpi num">' + labT.length + '</div><div class="kpi-sub">spesimen belum ada hasil</div></div>' +
    '<div class="card c12 flush"><div class="ch"><div><h3>Kelengkapan Rekap SKDR — 8 Minggu Terakhir</h3><small>✓ tepat waktu · ◷ terlambat · ✕ belum melapor</small></div></div><div class="tw" style="max-height:60vh" id="mvMat"><div style="padding:16px"><div class="skel" style="height:160px"></div></div></div></div>' +
    '<div class="card c12 flush"><div class="ch"><div><h3>PE Tertunda</h3><small>Kasus belum selesai PE lebih dari 24 jam sejak dilaporkan</small></div></div><div class="tw" style="max-height:50vh"><table class="t"><thead><tr><th>Kode</th><th>Penyakit</th><th>Faskes</th><th>Dilaporkan</th><th>Status</th></tr></thead><tbody>' + (tunda.length ? tunda.sort((a, b) => (b.Prioritas === '1') - (a.Prioritas === '1') || (a.Lapor < b.Lapor ? -1 : 1)).slice(0, 30).map(k => '<tr class="clk" data-act="open" data-k="' + k.Kode + '"><td class="fw6">' + k.Kode + '</td><td>' + esc(pShort(k.Penyakit)) + '</td><td class="w">' + esc(fName(k.Faskes)) + '</td><td class="nw">' + fD(k.Lapor) + '</td><td>' + peBadge(k) + '</td></tr>').join('') : '<tr><td colspan="5">' + emptyBox('Tidak ada PE tertunda. Kerja bagus!', 'check-circle') + '</td></tr>') + '</tbody></table></div></div></div>';
  if (S._mv && Date.now() - S._mv.t < 60000) mvMat(S._mv.d); else mvLoad();
};
function mvLoad() { call('monev.get').then(r => { S._mv = { t: Date.now(), d: r.data }; mvMat(r.data); }).catch(e => { const m = $('#mvMat'); if (m) m.innerHTML = emptyBox(errMsg(e), 'alert-triangle'); }); }
ACT.mvRef = () => { S._mv = null; mvLoad(); };
function mvMat(d) {
  const m = $('#mvMat'); if (!m) return;
  m.innerHTML = '<table class="t stk1"><thead><tr><th>Fasilitas</th>' + d.minggu.map(w => '<th class="tr" style="text-align:center">M' + w.minggu + '</th>').join('') + '<th class="tr">Kelengkapan</th></tr></thead><tbody>' + d.rows.sort((a, b) => a.sel.filter(x => x).length - b.sel.filter(x => x).length || a.nama.localeCompare(b.nama)).map(r => { const n = r.sel.filter(x => x).length; return '<tr><td class="nw">' + esc(r.nama) + '</td>' + r.sel.map(c => '<td><span class="mcell c' + c + '" title="' + (c === 1 ? 'Tepat waktu' : c === 2 ? 'Terlambat' : 'Belum melapor') + '">' + ic(c === 1 ? 'check' : c === 2 ? 'clock' : 'x', 's') + '</span></td>').join('') + '<td class="tr num">' + Math.round(n / r.sel.length * 100) + '%</td></tr>'; }).join('') + '</tbody></table>';
}

/* ============ PUSAT INFORMASI ============ */
S.INF = { cat: '', q: '', sel: '' };
PAGES.info = () => {
  const pg = $('#pg-info'); if (!pg.dataset.b) {
    pg.dataset.b = 1; pg.innerHTML = pageHead('Pusat Informasi', 'Pusat Informasi', 'Pedoman teknis surveilans, buletin epidemiologi, dan pembaruan kebijakan Dinas Kesehatan Kota Samarinda.', isDK() ? '<button class="btn p" data-act="infoEdit" data-id="">' + ic('plus', 's') + 'Tambah Konten</button>' : '') +
      '<div class="card mb16"><div class="row" style="justify-content:space-between"><div class="search" style="display:block;flex:1;min-width:220px;max-width:420px"><input class="inp" data-in="infq" placeholder="Cari judul pedoman atau informasi…" aria-label="Cari" style="padding-left:44px;border-radius:9999px">' + ic('search') + '</div><div class="chips" id="infChips">' + ['', 'Pedoman', 'Informasi Terbaru', 'Lainnya'].map(c => '<button class="chip' + (c === '' ? ' on' : '') + '" data-act="infCat" data-c="' + c + '">' + (c || 'Semua') + '</button>').join('') + '</div></div></div><div class="g" id="infGrid"></div><div class="card mt16" id="infRead" hidden></div>';
  }
  infRender();
};
INP.infq = debounce(t => { S.INF.q = t.value.toLowerCase(); infRender(); }, 200);
ACT.infCat = t => { S.INF.cat = t.dataset.c; $$('#infChips .chip').forEach(c => c.classList.toggle('on', c === t)); infRender(); };
function infRender() {
  const l = S.info.filter(i => (!S.INF.cat || i.Kategori === S.INF.cat) && (!S.INF.q || (i.Judul + ' ' + i.Isi).toLowerCase().includes(S.INF.q)));
  $('#infGrid').innerHTML = l.length ? l.map(i => '<div class="c4"><div class="infocard ' + (S.INF.sel === i.ID ? 'sel' : '') + '" style="height:100%"><button style="all:unset;cursor:pointer;display:flex;flex-direction:column;flex:1" data-act="infoOpen" data-i="' + i.ID + '"><div class="ph2">' + ic('file-text') + '</div><div class="bd2"><div class="row" style="justify-content:space-between"><span class="bd">' + esc(i.Kategori) + '</span><small class="mut">Diperbarui: ' + fD(i.Diperbarui) + '</small></div><h4>' + esc(i.Judul) + '</h4></div></button>' + (isDK() ? '<div class="row" style="padding:0 16px 12px;justify-content:space-between;border-top:1px solid var(--bd);padding-top:8px"><span class="hint">Klik untuk pratinjau</span><button class="btn gh sm" data-act="infoEdit" data-id="' + i.ID + '">' + ic('pencil', 's') + 'Edit</button></div>' : '') + '</div></div>').join('') : '<div class="c12 card">' + emptyBox('Tidak ada konten yang cocok.', 'info') + '</div>';
  const s = S.info.find(i => i.ID === S.INF.sel), r = $('#infRead'); r.hidden = !s; if (s) r.innerHTML = '<div class="ch"><h3 class="row">' + ic('book-open') + 'Pratinjau Tampilan Baca</h3></div><div class="row mb16"><span class="bd">' + esc(s.Kategori) + '</span><span class="mut">Diperbarui: ' + fD(s.Diperbarui) + ' · ' + esc(s.Oleh) + '</span></div><h2 style="font-size:22px;line-height:30px;margin-bottom:12px">' + esc(s.Judul) + '</h2><div class="prose">' + esc(s.Isi) + '</div>' + (s.Tautan ? '<p class="mt16"><a href="' + esc(s.Tautan) + '" target="_blank" rel="noopener">Buka tautan terkait ' + ic('arrow-right', 's') + '</a></p>' : '');
}
ACT.infoOpen = t => { S.INF.sel = t.dataset.i; if (S.route !== 'info') go('info'); else infRender(); setTimeout(() => { const r = $('#infRead'); if (r && !r.hidden) r.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50); };
ACT.infoEdit = t => {
  const i = S.info.find(x => x.ID === t.dataset.id) || {};
  modal({ title: i.ID ? 'Edit Konten' : 'Tambah Konten', body: '<div class="stack" style="gap:12px"><div class="fld"><label for="ifT">Judul <span class="req">*</span></label><input class="inp" id="ifT" maxlength="150" value="' + esc(i.Judul || '') + '"></div><div class="fld"><label for="ifK">Kategori</label><select class="sel" id="ifK">' + opts(['Pedoman', 'Informasi Terbaru', 'Lainnya'], i.Kategori || 'Pedoman') + '</select></div><div class="fld"><label for="ifI">Isi</label><textarea class="txa" id="ifI" style="min-height:200px">' + esc(i.Isi || '') + '</textarea></div><div class="fld"><label for="ifL">Tautan (opsional, https://)</label><input class="inp" id="ifL" value="' + esc(i.Tautan || '') + '"></div><div class="err" id="ifE" role="alert"></div></div>', size: 'lg', foot: (i.ID ? '<button class="btn al" id="ifD" style="margin-right:auto">' + ic('trash', 's') + 'Hapus</button>' : '') + '<button class="btn" data-act="mclose">Batal</button><button class="btn p" id="ifS">Simpan</button>' });
  $('#ifS').onclick = () => {
    const o = { ID: i.ID || '', Judul: val('ifT'), Kategori: val('ifK'), Isi: $('#ifI').value, Tautan: val('ifL') }; if (!o.Judul) return $('#ifE').textContent = 'Judul wajib diisi.'; if (o.Tautan && !/^https?:\/\//.test(o.Tautan)) return $('#ifE').textContent = 'Tautan harus diawali http:// atau https://.';
    closeModal(true); const snap = S.info.slice(), tmp = Object.assign({}, o, { ID: o.ID || 'tmp' + Date.now(), Diperbarui: S.today, Oleh: S.me.nama }); const ix = S.info.findIndex(x => x.ID === o.ID); if (ix >= 0) S.info[ix] = tmp; else S.info.unshift(tmp); infRender(); toast('Menyimpan…', '', 'Konten', 1200);
    call('info.simpan', o).then(r => { const j = S.info.findIndex(x => x.ID === tmp.ID); if (j >= 0) S.info[j] = r.data; if (S.INF.sel === tmp.ID) S.INF.sel = r.data.ID; if (S.route === 'info') infRender(); toast(r.message, '', 'Konten'); }).catch(e => { S.info = snap; infRender(); toast(errMsg(e), 'er', 'Konten gagal disimpan'); });
  };
  const dl = $('#ifD'); if (dl) dl.onclick = async () => { if (!await confirmBox('Hapus konten "' + i.Judul + '"?', 'Hapus', true)) return; const snap = S.info.slice(); S.info = S.info.filter(x => x.ID !== i.ID); if (S.INF.sel === i.ID) S.INF.sel = ''; infRender(); call('info.hapus', { ID: i.ID }).then(r => toast(r.message, '', 'Konten')).catch(e => { S.info = snap; infRender(); toast(errMsg(e), 'er', 'Gagal menghapus'); }); };
};
_rv.info = infRender;
/* ============ MANAJEMEN FORMULIR (Dinkes) ============ */
const FTYPES = [['teks', 'Teks', 'type'], ['angka', 'Angka', 'hash'], ['tanggal', 'Tanggal', 'calendar'], ['pilihan', 'Pilihan Tunggal', 'circle-dot'], ['ganda', 'Pilihan Ganda', 'check-square'], ['koordinat', 'Koordinat', 'map-pin'], ['paragraf', 'Paragraf', 'align-left']];
const FT = {}; FTYPES.forEach(t => { FT[t[0]] = t[1]; });
S.FB = null;
const newFB = () => ({ seri: '', nama: 'Formulir Baru', penyakit: '*', jenis: 'Kustom', versi: 0, status: 'Draf', sections: [{ judul: 'Bagian 1', fields: [] }], sel: null });
const rid = () => 'f_' + Math.random().toString(36).slice(2, 7);
PAGES.form = () => {
  const pg = $('#pg-form'), series = {}; S.M.templates.forEach(t => { (series[t.Seri] = series[t.Seri] || []).push(t); });
  const rows = Object.keys(series).map(s => { const v = series[s].sort((a, b) => b.Versi - a.Versi), cur = v.find(x => x.Status === 'Aktif') || v[0], dr = v.find(x => x.Status === 'Draf'); return { s, cur, dr, v }; });
  pg.innerHTML = pageHead('Manajemen Formulir', 'Manajemen Formulir', 'Kelola templat PE baku Kemenkes dan formulir kustom daerah. Setiap penerbitan membuat versi baru; formulir yang tidak dipakai dapat dinonaktifkan atau dihapus.', '<button class="btn p" data-act="fbNew">' + ic('plus', 's') + 'Formulir Kustom</button>') +
    '<div class="card flush mb16"><div class="ch"><h3>Daftar Formulir Surveilans</h3><small>' + rows.length + ' formulir</small></div><div class="tw"><table class="t"><thead><tr><th>Nama Formulir</th><th>Penyakit</th><th>Jenis</th><th>Versi</th><th>Status</th><th class="tr">Aksi</th></tr></thead><tbody>' + rows.map(r => '<tr><td class="w fw6">' + esc(r.cur.Nama) + '</td><td>' + esc(r.cur.PenyakitKode === '*' ? 'Umum' : pShort(r.cur.PenyakitKode)) + '</td><td>' + bd(r.cur.Jenis === 'Baku' ? 'Baku Kemenkes' : 'Kustom', r.cur.Jenis === 'Baku' ? '' : 'mu') + '</td><td class="num">v' + r.cur.Versi + (r.dr && r.dr !== r.cur ? ' <span class="hint">(draf v' + r.dr.Versi + ')</span>' : '') + '</td><td>' + bd(r.cur.Status, r.cur.Status === 'Aktif' ? 'ok' : 'mu') + '</td><td class="tr nw"><button class="btn gh sm" data-act="fbEdit" data-s="' + esc(r.s) + '">Edit</button><button class="btn gh sm" data-act="fbDup" data-s="' + esc(r.s) + '">Duplikat</button><button class="btn gh sm" data-act="fbHist" data-s="' + esc(r.s) + '">Riwayat Versi</button>' + (r.cur.Status === 'Draf' ? '' : '<button class="btn gh sm" data-act="fbStatus" data-s="' + esc(r.s) + '" data-a="' + (r.cur.Status === 'Aktif' ? 0 : 1) + '">' + (r.cur.Status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan') + '</button>') + '<button class="icb" data-act="fbDel" data-s="' + esc(r.s) + '" aria-label="Hapus formulir" style="display:inline-grid;vertical-align:middle">' + ic('trash', 's') + '</button></td></tr>').join('') + '</tbody></table></div></div><div id="fbArea"></div>';
  if (S.FB) fbRender();
};
function fbApply(r) { S.M.templates = r.data.templates; S.tpl = {}; S.M.templates.forEach(x => S.tpl[x.ID] = x); PAGES.form(); }
ACT.fbStatus = async t => {
  const on = t.dataset.a === '1';
  if (!on && !await confirmBox('Nonaktifkan formulir ini? Formulir tidak akan muncul bagi petugas, tetapi arsip kasus lama tetap utuh. Dapat diaktifkan kembali.', 'Nonaktifkan', true)) return;
  try { const r = await call('form.status', { seri: t.dataset.s, aktif: on ? 1 : 0 }); fbApply(r); toast(r.message, '', 'Formulir'); } catch (e) { toast(errMsg(e), 'er', 'Formulir'); }
};
ACT.fbDel = async t => {
  const l = S.M.templates.filter(x => x.Seri === t.dataset.s), um = l.some(x => x.PenyakitKode === '*') ? ' Ini formulir umum (cadangan bagi penyakit tanpa format baku).' : '';
  if (!await confirmBox('Hapus permanen formulir "' + (l[0] ? l[0].Nama : '') + '" beserta seluruh versinya?' + um + ' Tindakan ini tidak dapat dibatalkan.', 'Hapus', true)) return;
  try { const r = await call('form.hapus', { seri: t.dataset.s }); if (S.FB && S.FB.seri === t.dataset.s) S.FB = null; fbApply(r); toast(r.message, '', 'Formulir'); } catch (e) { toast(errMsg(e), 'er', 'Formulir tidak dapat dihapus', 7000); }
};
ACT.fbNew = () => { S.FB = newFB(); fbRender(); $('#fbArea').scrollIntoView({ behavior: 'smooth' }); };
ACT.fbEdit = t => {
  const l = S.M.templates.filter(x => x.Seri === t.dataset.s).sort((a, b) => b.Versi - a.Versi), p = l.find(x => x.Status === 'Draf') || l.find(x => x.Status === 'Aktif') || l[0], d = tplDef(p);
  S.FB = { seri: p.Seri, nama: p.Nama, penyakit: p.PenyakitKode, jenis: p.Jenis, versi: p.Versi, status: p.Status, sections: JSON.parse(JSON.stringify(d.sections)), sel: null }; fbRender(); $('#fbArea').scrollIntoView({ behavior: 'smooth' });
};
ACT.fbDup = t => { ACT.fbEdit(t); S.FB.seri = ''; S.FB.nama += ' (Salinan)'; S.FB.jenis = 'Kustom'; S.FB.versi = 0; S.FB.status = 'Draf'; S.FB.sections.forEach(s => s.fields.forEach(f => f.id = rid())); fbRender(); };
ACT.fbHist = t => { const l = S.M.templates.filter(x => x.Seri === t.dataset.s).sort((a, b) => b.Versi - a.Versi); modal({ title: 'Riwayat Versi — ' + l[0].Nama, size: 'sm', body: '<div class="stack" style="gap:8px">' + l.map(x => '<div class="list-btn" style="cursor:default"><div><b>Versi ' + x.Versi + '</b><small>Diubah ' + fDT(x.Diubah) + '</small></div>' + bd(x.Status, x.Status === 'Aktif' ? 'ok' : 'mu') + '</div>').join('') + '</div>', foot: '<button class="btn p" data-act="mclose">Tutup</button>' }); };
function fbRender() {
  const F = S.FB, a = $('#fbArea'); if (!a) return; if (!F) { a.innerHTML = ''; return; }
  const sel = F.sel ? F.sections[F.sel.s] && F.sections[F.sel.s].fields[F.sel.f] : null;
  a.innerHTML = '<div class="fb"><div class="card"><div class="ch"><div><h3>Jenis Isian</h3><small>Klik untuk menambah ke bagian terpilih</small></div></div><div class="types">' + FTYPES.map(t => '<button data-act="fbAdd" data-t="' + t[0] + '">' + ic(t[2]) + t[1] + '</button>').join('') + '</div></div>' +
    '<div class="card" style="min-width:0"><div class="ch" style="flex-wrap:wrap"><div class="stack" style="gap:8px;flex:1;min-width:220px"><input class="inp" style="font-weight:600;font-size:16px" data-in="fbMeta" data-k="nama" value="' + esc(F.nama) + '" aria-label="Nama formulir"><div class="row"><select class="sel" style="width:auto" data-in="fbMeta" data-k="penyakit" aria-label="Penyakit">' + opts([['*', 'Umum (semua penyakit tanpa format baku)']].concat(S.M.penyakit.map(p => [p.Kode, p.Nama])), F.penyakit) + '</select>' + bd(F.versi ? 'v' + F.versi + ' (' + F.status + ')' : 'Baru', 'mu') + '</div></div></div><div class="row mb16"><button class="btn" data-act="fbPrev">Pratinjau</button><button class="btn" data-act="fbSave" data-p="0">Simpan Draf</button><button class="btn p" data-act="fbSave" data-p="1">Terbitkan Versi Baru</button><button class="btn gh" data-act="fbClose">Tutup</button></div>' +
    F.sections.map((s, si) => '<div class="card mb16" style="background:var(--sub)"><div class="ch"><input class="inp" style="font-weight:600;background:var(--card)" data-in="fbSec" data-s="' + si + '" value="' + esc(s.judul) + '" aria-label="Judul bagian"><span class="hint nw">' + s.fields.length + ' isian</span>' + (F.sections.length > 1 ? '<button class="icb" data-act="fbDelSec" data-s="' + si + '" aria-label="Hapus bagian">' + ic('trash', 's') + '</button>' : '') + '</div><div class="stack" style="gap:10px" data-sec="' + si + '">' + s.fields.map((f, fi) => '<div class="fcard' + (F.sel && F.sel.s === si && F.sel.f === fi ? ' sel' : '') + '" draggable="true" data-act="fbSel" data-s="' + si + '" data-f="' + fi + '"><span class="gr">' + ic('grip', 's') + '</span><div style="flex:1;min-width:0"><div class="row" style="justify-content:space-between"><b class="ell">' + esc(f.label) + (f.wajib ? ' <span class="req" style="color:var(--al-ink)">*</span>' : '') + '</b><span class="bd">' + FT[f.tipe] + '</span></div>' + (f.opsi ? '<div class="hint">' + esc(f.opsi.join(' · ')) + '</div>' : '') + '</div><div><button class="icb" style="width:32px;height:32px" data-act="fbMove" data-s="' + si + '" data-f="' + fi + '" data-d="-1" aria-label="Naik">' + ic('chevron-down', 's').replace('<svg', '<svg style="transform:rotate(180deg)"') + '</button><button class="icb" style="width:32px;height:32px" data-act="fbMove" data-s="' + si + '" data-f="' + fi + '" data-d="1" aria-label="Turun">' + ic('chevron-down', 's') + '</button></div></div>').join('') + '<button class="dash-add" data-act="fbAddTo" data-s="' + si + '">+ Tambah Isian</button></div></div>').join('') + '<button class="btn" data-act="fbAddSec">' + ic('plus', 's') + 'Tambah Bagian</button></div>' +
    '<div class="card"><div class="ch"><div><h3>Properti</h3><small>Pengaturan isian terpilih</small></div></div>' + (sel ? '<div class="stack" style="gap:14px"><div class="fld"><label for="fpL">Label</label><input class="inp" id="fpL" data-in="fbProp" data-k="label" value="' + esc(sel.label) + '"></div><div class="row" style="justify-content:space-between"><label for="fpW">Wajib diisi</label><span class="sw"><input type="checkbox" id="fpW" data-in="fbProp" data-k="wajib" ' + (sel.wajib ? 'checked' : '') + '><i></i></span></div><div><span class="bd">' + FT[sel.tipe] + '</span></div>' + ((sel.tipe === 'pilihan' || sel.tipe === 'ganda') ? '<div class="stack" style="gap:8px"><div class="row" style="justify-content:space-between"><b>Opsi jawaban</b><button class="btn gh sm" data-act="fbOptAdd">+ Tambah Opsi</button></div>' + (sel.opsi || []).map((o, i) => '<div class="row" style="flex-wrap:nowrap"><input class="inp" data-in="fbOpt" data-i="' + i + '" value="' + esc(o) + '" aria-label="Opsi ' + (i + 1) + '"><button class="icb" data-act="fbOptDel" data-i="' + i + '" aria-label="Hapus opsi">' + ic('x', 's') + '</button></div>').join('') + '</div>' : '') + '<button class="btn al sm" data-act="fbDelField">' + ic('trash', 's') + 'Hapus isian</button></div>' : emptyBox('Pilih satu isian pada kanvas untuk mengubah propertinya.', 'pencil')) + '</div></div>';
  a.querySelectorAll('.fcard').forEach(c => { c.ondragstart = e => { e.dataTransfer.setData('text/plain', c.dataset.s + ',' + c.dataset.f); }; c.ondragover = e => e.preventDefault(); c.ondrop = e => { e.preventDefault(); const [s, f] = e.dataTransfer.getData('text/plain').split(',').map(Number), ts = +c.dataset.s, tf = +c.dataset.f; if (s !== ts) return; const arr = F.sections[s].fields, [m] = arr.splice(f, 1); arr.splice(tf, 0, m); F.sel = { s, f: tf }; fbRender(); }; });
}
INP.fbMeta = t => { S.FB[t.dataset.k] = t.value; };
INP.fbSec = t => { S.FB.sections[+t.dataset.s].judul = t.value; };
INP.fbProp = t => { const f = S.FB.sections[S.FB.sel.s].fields[S.FB.sel.f]; f[t.dataset.k] = t.type === 'checkbox' ? t.checked : t.value; const c = $('.fcard.sel b.ell'); if (c) c.innerHTML = esc(f.label) + (f.wajib ? ' <span style="color:var(--al-ink)">*</span>' : ''); };
INP.fbOpt = t => { const f = S.FB.sections[S.FB.sel.s].fields[S.FB.sel.f]; f.opsi[+t.dataset.i] = t.value; };
ACT.fbOptAdd = () => { const f = S.FB.sections[S.FB.sel.s].fields[S.FB.sel.f]; f.opsi.push('Opsi ' + (f.opsi.length + 1)); fbRender(); };
ACT.fbOptDel = t => { const f = S.FB.sections[S.FB.sel.s].fields[S.FB.sel.f]; if (f.opsi.length <= 2) return toast('Minimal 2 opsi.', 'wn'); f.opsi.splice(+t.dataset.i, 1); fbRender(); };
ACT.fbSel = (t, e) => { if (e.target.closest('[data-act=fbMove]')) return; S.FB.sel = { s: +t.dataset.s, f: +t.dataset.f }; fbRender(); };
function fbPush(type, si) { const F = S.FB; si = si == null ? (F.sel ? F.sel.s : F.sections.length - 1) : si; const f = { id: rid(), label: 'Isian ' + FT[type], tipe: type, wajib: false }; if (type === 'pilihan' || type === 'ganda') f.opsi = ['Opsi 1', 'Opsi 2']; F.sections[si].fields.push(f); F.sel = { s: si, f: F.sections[si].fields.length - 1 }; fbRender(); }
ACT.fbAdd = t => fbPush(t.dataset.t); ACT.fbAddTo = t => fbPush('teks', +t.dataset.s);
ACT.fbAddSec = () => { S.FB.sections.push({ judul: 'Bagian ' + (S.FB.sections.length + 1), fields: [] }); fbRender(); };
ACT.fbDelSec = async t => { if (await confirmBox('Hapus bagian ini beserta seluruh isiannya?', 'Hapus', true)) { S.FB.sections.splice(+t.dataset.s, 1); S.FB.sel = null; fbRender(); } };
ACT.fbDelField = () => { const F = S.FB; F.sections[F.sel.s].fields.splice(F.sel.f, 1); F.sel = null; fbRender(); };
ACT.fbMove = t => { const s = +t.dataset.s, f = +t.dataset.f, d = +t.dataset.d, a = S.FB.sections[s].fields; if (f + d < 0 || f + d >= a.length) return; [a[f], a[f + d]] = [a[f + d], a[f]]; S.FB.sel = { s, f: f + d }; fbRender(); };
ACT.fbClose = () => { S.FB = null; fbRender(); };
ACT.fbPrev = () => modal({ title: 'Pratinjau — ' + S.FB.nama, size: 'lg', body: formHtml({ sections: S.FB.sections }, {}, 'pv_'), foot: '<button class="btn p" data-act="mclose">Tutup</button>' });
ACT.fbSave = async t => {
  const F = S.FB, pub = t.dataset.p === '1'; if (!F.nama.trim()) return toast('Nama formulir wajib diisi.', 'wn');
  if (pub && !await confirmBox('Terbitkan sebagai versi baru? Versi aktif sebelumnya diarsipkan; kasus lama tetap terhubung ke versi saat diisi.', 'Terbitkan')) return;
  const old = t.innerHTML; t.disabled = true; t.innerHTML = '<span class="spin s"></span>';
  try { const r = await call('form.simpan', { seri: F.seri, nama: F.nama, penyakit: F.penyakit, jenis: F.jenis, definisi: { sections: F.sections }, terbitkan: pub }); S.M.templates = r.data.templates; S.tpl = {}; S.M.templates.forEach(x => S.tpl[x.ID] = x); toast(r.message, '', 'Formulir'); const l = S.M.templates.filter(x => x.Seri === r.data.seri).sort((a, b) => b.Versi - a.Versi); F.seri = r.data.seri; F.versi = l[0].Versi; F.status = l[0].Status; PAGES.form(); }
  catch (e) { toast(errMsg(e), 'er', 'Formulir gagal disimpan'); t.disabled = false; t.innerHTML = old; }
};

/* ============ PENGGUNA & FASILITAS (Dinkes) ============ */
S.AD = { tab: 'u', q: '' };
PAGES.admin = () => {
  const pg = $('#pg-admin'); pg.innerHTML = pageHead('Pengguna & Data Master', 'Pengguna & Data Master', 'Kelola akun petugas, fasilitas, kecamatan/kelurahan, dan daftar penyakit yang dipantau di Kota Samarinda.', '<button class="btn p" data-act="adAdd">' + ic('plus', 's') + '<span id="adAddL"></span></button>') + '<div class="row mb16" style="justify-content:space-between"><div class="seg" style="max-width:100%;overflow-x:auto"><button data-act="adTab" data-t="u">Pengguna</button><button data-act="adTab" data-t="f">Fasilitas</button><button data-act="adTab" data-t="w">Wilayah</button><button data-act="adTab" data-t="p">Penyakit</button></div><div class="search" style="display:block;flex:1;min-width:200px;max-width:340px"><input class="inp" data-in="adq" placeholder="Cari…" aria-label="Cari" style="padding-left:44px;border-radius:9999px">' + ic('search') + '</div></div><div id="adStat" class="g mb16"></div><div id="adBody"></div>';
  if (S.admin) adRender(); else { $('#adBody').innerHTML = '<div class="card"><div class="skel" style="height:200px"></div></div>'; adLoad(); }
};
function adLoad() { return call('admin.get').then(r => { S.admin = r.data; if (S.route === 'admin') adRender(); }).catch(e => { $('#adBody') && ($('#adBody').innerHTML = '<div class="card">' + emptyBox(errMsg(e), 'alert-triangle') + '</div>'); }); }
INP.adq = debounce(t => { S.AD.q = t.value.toLowerCase(); adRender(); }, 200);
ACT.adTab = t => { S.AD.tab = t.dataset.t; adRender(); };
const peranBd = p => bd(p === 'Lab' ? 'Laboratorium' : p === 'RS' ? 'Rumah Sakit' : p === 'Dinkes' ? 'Petugas Dinkes' : p, p === 'Puskesmas' ? 'ok' : p === 'Lab' ? 'wn' : '');
function adRender() {
  const A = S.admin; if (!A || !$('#adBody')) return; const q = S.AD.q, F = A.faskes, cnt = j => F.filter(f => f.Jenis === j).length;
  $$('.seg [data-act=adTab]').forEach(b => b.classList.toggle('on', b.dataset.t === S.AD.tab)); $('#adAddL').textContent = { u: 'Tambah Pengguna', f: 'Tambah Fasilitas', w: 'Tambah Kelurahan', p: 'Tambah Penyakit' }[S.AD.tab];
  const tile = (i, l, n) => '<div class="card c3 row" style="flex-wrap:nowrap;padding:14px"><div class="logo">' + ic(i) + '</div><div><div class="mut" style="font-size:13px">' + l + '</div><div class="kpi num" style="font-size:24px;line-height:30px">' + n + '</div></div></div>';
  $('#adStat').innerHTML = adTiles(tile, A, cnt);
  if (S.AD.tab === 'u') { const l = A.users.filter(u => !q || (u.Nama + u.Email).toLowerCase().includes(q)); $('#adBody').innerHTML = '<div class="card flush"><div class="ch"><div><h3>Daftar Pengguna</h3><small>Menampilkan ' + l.length + ' dari ' + A.users.length + ' pengguna</small></div></div><div class="tw"><table class="t"><thead><tr><th>Nama</th><th>Email</th><th>WhatsApp</th><th>Peran</th><th>Fasilitas</th><th>Status</th><th class="tr">Aksi</th></tr></thead><tbody>' + l.map(u => '<tr><td class="w fw6">' + esc(u.Nama) + '</td><td>' + esc(u.Email) + '</td><td class="nw num">' + esc(u.WA || '—') + '</td><td>' + peranBd(u.Peran) + '</td><td class="w">' + esc(fName(u.FaskesKode)) + '</td><td>' + (u.Aktif === '1' ? bd('Aktif', 'ok') : bd('Nonaktif', 'mu')) + '</td><td class="tr nw"><button class="icb" data-act="adEdit" data-id="' + u.ID + '" aria-label="Edit ' + esc(u.Nama) + '" style="display:inline-grid">' + ic('pencil', 's') + '</button><button class="icb" data-act="adReset" data-id="' + u.ID + '" aria-label="Reset kata sandi ' + esc(u.Nama) + '" style="display:inline-grid">' + ic('key', 's') + '</button><button class="icb" data-act="adDelU" data-id="' + u.ID + '" aria-label="Hapus akun ' + esc(u.Nama) + '" title="Hapus akun" style="display:inline-grid">' + ic('trash', 's') + '</button></td></tr>').join('') + '</tbody></table></div></div>'; }
  else if (S.AD.tab === 'f') { const l = F.filter(f => !q || (f.Nama + f.Kode).toLowerCase().includes(q)); $('#adBody').innerHTML = '<div class="card flush"><div class="ch"><div><h3>Daftar Fasilitas</h3><small>' + F.length + ' fasilitas terdaftar</small></div></div><div class="tw" style="max-height:65vh"><table class="t"><thead><tr><th>Kode</th><th>Nama</th><th>Jenis</th><th>Kecamatan</th><th>Kelurahan</th><th class="tr">Aksi</th></tr></thead><tbody>' + l.map(f => '<tr><td class="nw num mut">' + esc(f.Kode) + '</td><td class="w fw6">' + esc(f.Nama) + '</td><td>' + bd(f.Jenis, f.Jenis === 'Puskesmas' ? 'ok' : f.Jenis === 'Lab' ? 'wn' : '') + '</td><td>' + esc(f.Kecamatan) + '</td><td>' + esc(f.Kelurahan) + '</td><td class="tr"><button class="icb" data-act="fkEdit" data-id="' + esc(f.Kode) + '" aria-label="Edit ' + esc(f.Nama) + '" style="display:inline-grid">' + ic('pencil', 's') + '</button>' + (f.Jenis === 'Puskesmas' || f.Jenis === 'RS' ? '<button class="icb" data-act="fkWil" data-id="' + esc(f.Kode) + '" aria-label="Wilayah kerja ' + esc(f.Nama) + '" title="Wilayah kerja" style="display:inline-grid">' + ic('map-pin', 's') + '</button>' : '') + '<button class="icb" data-act="fkDel" data-id="' + esc(f.Kode) + '" aria-label="Hapus ' + esc(f.Nama) + '" style="display:inline-grid">' + ic('trash', 's') + '</button></td></tr>').join('') + '</tbody></table></div></div>'; }
  else if (S.AD.tab === 'w') adWil(q); else adPeny(q);
}
ACT.adAdd = () => { const t = S.AD.tab; if (t === 'u') ACT.adEdit({ dataset: { id: '' } }); else if (t === 'f') ACT.fkEdit({ dataset: { id: '' } }); else if (t === 'w') ACT.wlEdit({ dataset: { kc: '', kl: '' } }); else ACT.pyEdit({ dataset: { id: '' } }); };
const JMAP = { Dinkes: 'Dinkes', Puskesmas: 'Puskesmas', RS: 'RS', Lab: 'Lab' };
ACT.adEdit = t => {
  const u = S.admin.users.find(x => x.ID === t.dataset.id) || { Aktif: '1', Peran: 'Puskesmas' }, fo = p => S.admin.faskes.filter(f => f.Jenis === JMAP[p]).map(f => [f.Kode, f.Nama]);
  modal({ title: u.ID ? 'Edit Pengguna' : 'Tambah Pengguna', body: '<div class="frow c2"><div class="fld"><label for="auN">Nama <span class="req">*</span></label><input class="inp" id="auN" value="' + esc(u.Nama || '') + '"></div><div class="fld"><label for="auE">Email <span class="req">*</span></label><input class="inp" id="auE" type="email" value="' + esc(u.Email || '') + '"></div><div class="fld"><label for="auW">No. WhatsApp</label><input class="inp" id="auW" inputmode="tel" placeholder="0812…" value="' + esc(u.WA || '') + '"></div><div class="fld"><label for="auP">Peran</label><select class="sel" id="auP" data-in="aup">' + opts([['Dinkes', 'Petugas Dinkes'], ['Puskesmas', 'Puskesmas'], ['RS', 'Rumah Sakit'], ['Lab', 'Laboratorium']], u.Peran) + '</select></div><div class="fld"><label for="auF">Fasilitas</label><select class="sel" id="auF">' + opts(fo(u.Peran), u.FaskesKode, 'Pilih fasilitas') + '</select></div>' + (u.ID ? '<div class="fld"><span class="lbl">Akun aktif</span><span class="sw"><input type="checkbox" id="auA" ' + (u.Aktif === '1' ? 'checked' : '') + ' aria-label="Akun aktif"><i></i></span></div>' : '') + '</div><div class="err mt8" id="auEr" role="alert"></div>' + (u.ID ? '' : '<p class="hint mt8">Kata sandi awal dibuat otomatis dan hanya ditampilkan sekali setelah disimpan.</p>'), foot: '<button class="btn" data-act="mclose">Batal</button><button class="btn p" id="auS">Simpan</button>' });
  $('#auS').onclick = async () => { const d = { ID: u.ID || '', Nama: val('auN'), Email: val('auE'), WA: val('auW'), Peran: val('auP'), FaskesKode: val('auF'), Aktif: u.ID ? ($('#auA').checked ? '1' : '0') : '1' }; if (!d.Nama || !d.Email || !d.FaskesKode) return $('#auEr').textContent = 'Nama, email, dan fasilitas wajib diisi.'; const b = $('#auS'); b.disabled = true; b.innerHTML = '<span class="spin s"></span>'; try { const r = await call('admin.user', d); closeModal(true); await adLoad(); if (r.data && r.data.password) showPass(d.Email, r.data.password); else toast(r.message, '', 'Pengguna'); } catch (e) { $('#auEr').textContent = errMsg(e); b.disabled = false; b.textContent = 'Simpan'; } };
};
INP.aup = t => { $('#auF').innerHTML = opts(S.admin.faskes.filter(f => f.Jenis === JMAP[t.value]).map(f => [f.Kode, f.Nama]), '', 'Pilih fasilitas'); };
function showPass(email, pw) { modal({ title: 'Kata sandi sementara', size: 'sm', body: '<p class="mb16">Sampaikan kepada <b>' + esc(email) + '</b> melalui saluran aman. Kata sandi ini <b>hanya tampil sekali</b>.</p><div class="row" style="background:var(--sub);border:1px solid var(--bd);border-radius:12px;padding:12px;justify-content:space-between"><code class="num" style="font-size:18px;font-weight:600;letter-spacing:.04em" id="pwTx">' + esc(pw) + '</code><button class="btn sm" id="pwCp">' + ic('copy', 's') + 'Salin</button></div>', foot: '<button class="btn p" data-act="mclose">Sudah dicatat</button>' }); $('#pwCp').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(pw).then(() => toast('Disalin ke papan klip.', '', 'Salin', 1400)).catch(() => toast('Salin manual dari layar.', 'wn')); }; }
ACT.adDelU = async t => { const u = S.admin.users.find(x => x.ID === t.dataset.id); if (!u) return; if (!await confirmBox('Hapus akun ' + u.Nama + ' (' + u.Email + ') secara permanen? Akun yang sedang login akan langsung keluar. Bila hanya tidak dipakai sementara, nonaktifkan saja lewat Edit.', 'Hapus akun', true)) return; try { const r = await call('admin.userHapus', { ID: u.ID }); await adLoad(); toast(r.message, '', 'Pengguna'); } catch (e) { toast(errMsg(e), 'er', 'Akun tidak dapat dihapus', 6000); } };
ACT.adReset = async t => { const u = S.admin.users.find(x => x.ID === t.dataset.id); if (!await confirmBox('Reset kata sandi ' + u.Nama + '? Semua sesi aktifnya akan berakhir.', 'Reset', true)) return; try { const r = await call('admin.reset', { ID: u.ID }); showPass(u.Email, r.data.password); } catch (e) { toast(errMsg(e), 'er', 'Reset gagal'); } };
ACT.fkEdit = t => {
  const f = S.admin.faskes.find(x => x.Kode === t.dataset.id) || { Jenis: 'Puskesmas' };
  modal({ title: f.Kode ? 'Edit Fasilitas' : 'Tambah Fasilitas', body: '<div class="frow c2"><div class="fld"><label for="fkK">Kode <span class="req">*</span></label><input class="inp" id="fkK" value="' + esc(f.Kode || '') + '" ' + (f.Kode ? 'disabled' : '') + ' placeholder="PKM-027"></div><div class="fld"><label for="fkJ">Jenis</label><select class="sel" id="fkJ">' + opts(['Dinkes', 'Puskesmas', 'RS', 'Lab'], f.Jenis) + '</select></div><div class="fld" style="grid-column:1/-1"><label for="fkN">Nama <span class="req">*</span></label><input class="inp" id="fkN" value="' + esc(f.Nama || '') + '"></div><div class="fld"><label for="fkC">Kecamatan</label><select class="sel" id="fkC" data-in="fkc">' + opts(kecList(), f.Kecamatan, 'Pilih') + '</select></div><div class="fld"><label for="fkL">Kelurahan</label><select class="sel" id="fkL">' + opts(kelList(f.Kecamatan), f.Kelurahan, 'Pilih') + '</select></div></div><div class="err mt8" id="fkEr" role="alert"></div>', foot: '<button class="btn" data-act="mclose">Batal</button><button class="btn p" id="fkS">Simpan</button>' });
  $('#fkS').onclick = async () => { const d = { Kode: val('fkK'), Nama: val('fkN'), Jenis: val('fkJ'), Kecamatan: val('fkC'), Kelurahan: val('fkL') }; if (!d.Kode || !d.Nama) return $('#fkEr').textContent = 'Kode dan nama wajib diisi.'; try { const r = await call('admin.faskes', d); closeModal(true); await adLoad(); const b = await call('boot'); ingest(b.data); toast(r.message, '', 'Fasilitas'); } catch (e) { $('#fkEr').textContent = errMsg(e); } };
};
INP.fkc = t => { $('#fkL').innerHTML = opts(kelList(t.value), '', 'Pilih'); };
/* ---- Data master: wilayah, penyakit, hapus fasilitas ---- */
/* ---- Wilayah kerja fasilitas (Dinkes) ---- */
ACT.fkWil = t => {
  const f = S.M.faskes.find(x => x.Kode === t.dataset.id); if (!f) return;
  const selKec = {}, selKel = {}; (S.M.wilkerja || []).filter(x => x.Faskes === f.Kode).forEach(x => { if (x.Kelurahan === '*') selKec[x.Kecamatan] = 1; else selKel[x.Kecamatan + '|' + x.Kelurahan] = 1; });
  const body = kecList().map(kc => { const kl = S.M.wilayah.filter(w => w.Kecamatan === kc).map(w => w.Kelurahan).sort(); return '<div class="wkk" data-q="' + esc((kc + ' ' + kl.join(' ')).toLowerCase()) + '"><label class="opt"><input type="checkbox" data-wk="kec" data-kc="' + esc(kc) + '"' + (selKec[kc] ? ' checked' : '') + '><b>' + esc(kc) + '</b> <span class="mut">(seluruh kelurahan)</span></label><div class="wkl">' + kl.map(k => '<label class="opt"><input type="checkbox" data-wk="kel" data-kc="' + esc(kc) + '" data-kl="' + esc(k) + '"' + (selKec[kc] || selKel[kc + '|' + k] ? ' checked' : '') + (selKec[kc] ? ' disabled' : '') + '>' + esc(k) + '</label>').join('') + '</div></div>'; }).join('');
  modal({ title: 'Wilayah Kerja — ' + f.Nama, size: 'lg', body: '<p class="mut mb16">Pilih kecamatan/kelurahan yang menjadi wilayah kerja fasilitas ini. Akun fasilitas menerima notifikasi dan melihat di linelist semua kasus (dan hasil laboratorium) pada wilayah ini, meskipun dilaporkan oleh fasilitas lain.</p><div class="row mb16"><input class="inp" id="wkQ" placeholder="Cari kecamatan atau kelurahan…" style="max-width:320px"><span class="bd" id="wkN"></span><button class="btn gh sm" id="wkClr">Kosongkan</button></div><div id="wkBox" style="max-height:48vh;overflow:auto;display:grid;gap:10px">' + body + '</div><p class="hint mt8">Bila dikosongkan, Puskesmas memakai kelurahan tempatnya berada; Rumah Sakit hanya melihat kasus yang dilaporkannya sendiri.</p><div class="err mt8" role="alert"></div>', foot: '<button class="btn" data-act="mclose">Batal</button><button class="btn p" id="wkOk">Simpan</button>' });
  const cnt = () => { const k = $$('#wkBox [data-wk=kec]:checked').length, l = $$('#wkBox [data-wk=kel]:checked:not(:disabled)').length; $('#wkN').textContent = k + ' kecamatan penuh · ' + l + ' kelurahan'; }; cnt();
  $('#wkBox').onchange = e => { const c = e.target; if (c.dataset.wk === 'kec') $$('#wkBox [data-wk=kel]').forEach(x => { if (x.dataset.kc === c.dataset.kc) { x.checked = c.checked; x.disabled = c.checked; } }); cnt(); };
  $('#wkQ').oninput = e => { const q = e.target.value.toLowerCase().trim(); $$('#wkBox .wkk').forEach(x => { x.hidden = !!q && !x.dataset.q.includes(q); }); };
  $('#wkClr').onclick = () => { $$('#wkBox input').forEach(x => { x.checked = false; x.disabled = false; }); cnt(); };
  $('#wkOk').onclick = async e => {
    const items = []; $$('#wkBox [data-wk=kec]:checked').forEach(c => items.push({ Kecamatan: c.dataset.kc, Kelurahan: '*' })); $$('#wkBox [data-wk=kel]:checked:not(:disabled)').forEach(c => items.push({ Kecamatan: c.dataset.kc, Kelurahan: c.dataset.kl }));
    const b = e.currentTarget; b.disabled = true; b.innerHTML = '<span class="spin s"></span>';
    try { const r = await call('admin.wilkerja', { Faskes: f.Kode, items }); S.M.wilkerja = r.data.wilkerja; if (S.admin) S.admin.wilkerja = r.data.wilkerja; closeModal(true); toast(r.message, '', 'Wilayah kerja'); if (S.route === 'admin') adRender(); }
    catch (er) { $('.dlg .err').textContent = errMsg(er); b.disabled = false; b.textContent = 'Simpan'; }
  };
};

async function refreshMaster() { await loadBoot(); S.det = {}; ['pg-dash', 'pg-input', 'pg-ll'].forEach(i => { const e = document.getElementById(i); if (e) e.dataset.b = ''; }); await adLoad(); }
function adTiles(tile, A, cnt) {
  const tb = S.AD.tab, P = S.M.penyakit;
  if (tb === 'w') return tile('map-pin', 'Kecamatan', kecList().length) + tile('map-pin', 'Kelurahan', S.M.wilayah.length);
  if (tb === 'p') return tile('activity', 'Total Penyakit', P.length) + tile('check-circle', 'Aktif', P.filter(p => p.Aktif === '1').length) + tile('alert-triangle', 'Prioritas KLB', P.filter(p => p.Prioritas === '1').length);
  return tile('user', 'Total Pengguna', A.users.filter(u => u.Aktif === '1').length) + tile('building', 'Puskesmas', cnt('Puskesmas')) + tile('building', 'Rumah Sakit', cnt('RS')) + tile('flask', 'Laboratorium', cnt('Lab'));
}
const adIb = (a, attrs, lab, i) => '<button class="icb" data-act="' + a + '" ' + attrs + ' aria-label="' + esc(lab) + '" style="display:inline-grid">' + ic(i, 's') + '</button>';
function adWil(q) {
  const kcN = {}, klN = {}, fkN = {}, kelN = {};
  S.kasus.forEach(k => { kcN[k.Kecamatan] = (kcN[k.Kecamatan] || 0) + 1; const x = k.Kecamatan + '|' + k.Kelurahan; klN[x] = (klN[x] || 0) + 1; });
  S.M.faskes.forEach(f => { fkN[f.Kecamatan] = (fkN[f.Kecamatan] || 0) + 1; }); S.M.wilayah.forEach(w => { kelN[w.Kecamatan] = (kelN[w.Kecamatan] || 0) + 1; });
  const kcs = kecList().filter(k => !q || k.toLowerCase().includes(q)), W = S.M.wilayah.slice().sort((a, b) => (a.Kecamatan + '|' + a.Kelurahan).localeCompare(b.Kecamatan + '|' + b.Kelurahan)).filter(w => !q || (w.Kelurahan + ' ' + w.Kecamatan).toLowerCase().includes(q));
  $('#adBody').innerHTML = '<div class="stack" style="gap:16px"><div class="card flush"><div class="ch"><div><h3>Kecamatan</h3><small>Mengubah nama memperbarui seluruh kelurahan, kasus, dan fasilitas terkait. Kecamatan baru dibuat lewat "Tambah Kelurahan".</small></div></div><div class="tw"><table class="t"><thead><tr><th>Kecamatan</th><th class="tr">Kelurahan</th><th class="tr">Fasilitas</th><th class="tr">Aksi</th></tr></thead><tbody>' +
    (kcs.map(k => '<tr><td class="w fw6">' + esc(k) + '</td><td class="tr num">' + (kelN[k] || 0) + '</td><td class="tr num">' + (fkN[k] || 0) + '</td><td class="tr nw">' + adIb('kcEdit', 'data-kc="' + esc(k) + '"', 'Ubah nama ' + k, 'pencil') + adIb('kcDel', 'data-kc="' + esc(k) + '"', 'Hapus ' + k, 'trash') + '</td></tr>').join('') || '<tr><td colspan="5">' + emptyBox('Tidak ada kecamatan.') + '</td></tr>') + '</tbody></table></div></div>' +
    '<div class="card flush"><div class="ch"><div><h3>Kelurahan</h3><small>' + W.length + ' kelurahan · koordinat dipakai sebagai titik pusat pada peta</small></div></div><div class="tw" style="max-height:60vh"><table class="t"><thead><tr><th>Kelurahan</th><th>Kecamatan</th><th class="tr">Lat</th><th class="tr">Lng</th><th class="tr">Aksi</th></tr></thead><tbody>' +
    (W.map(w => '<tr><td class="w fw6">' + esc(w.Kelurahan) + '</td><td>' + esc(w.Kecamatan) + '</td><td class="tr num mut">' + esc(w.Lat) + '</td><td class="tr num mut">' + esc(w.Lng) + '</td><td class="tr nw">' + adIb('wlEdit', 'data-kc="' + esc(w.Kecamatan) + '" data-kl="' + esc(w.Kelurahan) + '"', 'Edit ' + w.Kelurahan, 'pencil') + adIb('wlDel', 'data-kc="' + esc(w.Kecamatan) + '" data-kl="' + esc(w.Kelurahan) + '"', 'Hapus ' + w.Kelurahan, 'trash') + '</td></tr>').join('') || '<tr><td colspan="5">' + emptyBox('Tidak ada kelurahan.') + '</td></tr>') + '</tbody></table></div></div></div>';
}
function adPeny(q) {
  const n = {}; S.kasus.forEach(k => { n[k.Penyakit] = (n[k.Penyakit] || 0) + 1; });
  const l = S.M.penyakit.filter(p => !q || (p.Nama + ' ' + p.Kode + ' ' + p.Kelompok).toLowerCase().includes(q));
  $('#adBody').innerHTML = '<div class="card flush"><div class="ch"><div><h3>Daftar Penyakit</h3><small>' + S.M.penyakit.length + ' penyakit · yang dinonaktifkan tidak muncul pada input kasus, riwayat kasus tetap utuh</small></div></div><div class="tw" style="max-height:65vh"><table class="t"><thead><tr><th>Kode</th><th>Nama</th><th>Kelompok</th><th>Prioritas KLB</th><th>Status</th><th class="tr">Aksi</th></tr></thead><tbody>' +
    (l.map(p => '<tr><td class="nw num mut">' + esc(p.Kode) + '</td><td class="w fw6">' + esc(p.Nama) + '</td><td>' + esc(p.Kelompok) + '</td><td>' + (p.Prioritas === '1' ? bd('Prioritas', 'al') : '<span class="mut">—</span>') + '</td><td>' + (p.Aktif === '1' ? bd('Aktif', 'ok') : bd('Nonaktif', 'mu')) + '</td><td class="tr nw">' + adIb('pyEdit', 'data-id="' + esc(p.Kode) + '"', 'Edit ' + p.Nama, 'pencil') + adIb('pyDel', 'data-id="' + esc(p.Kode) + '"', 'Hapus ' + p.Nama, 'trash') + '</td></tr>').join('') || '<tr><td colspan="6">' + emptyBox('Tidak ada penyakit.') + '</td></tr>') + '</tbody></table></div></div>';
}
const adSave = async (btn, fn, okMsg, title) => { const old = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spin s"></span>'; try { const r = await fn(); closeModal(true); await refreshMaster(); toast(okMsg || r.message, '', title); } catch (e) { const er = $('.dlg .err'); if (er) er.textContent = errMsg(e); btn.disabled = false; btn.innerHTML = old; } };
const adDel = async (msg, action, data, okTitle) => { if (!await confirmBox(msg, 'Hapus', true)) return; try { const r = await call(action, data); await refreshMaster(); toast(r.message, '', okTitle); } catch (e) { toast(errMsg(e), 'er', 'Tidak dapat dihapus', 6500); } };

ACT.wlEdit = t => {
  const kc0 = t.dataset.kc || '', kl0 = t.dataset.kl || '', w = S.M.wilayah.find(x => x.Kecamatan === kc0 && x.Kelurahan === kl0) || { Kecamatan: '', Kelurahan: '', Lat: '', Lng: '' };
  modal({ title: kl0 ? 'Edit Kelurahan' : 'Tambah Kelurahan', body: '<div class="frow c2"><div class="fld"><label for="wlC">Kecamatan <span class="req">*</span></label><input class="inp" id="wlC" list="dlKec" value="' + esc(w.Kecamatan) + '" placeholder="Pilih atau ketik kecamatan baru"><datalist id="dlKec">' + kecList().map(k => '<option value="' + esc(k) + '">').join('') + '</datalist></div><div class="fld"><label for="wlK">Kelurahan <span class="req">*</span></label><input class="inp" id="wlK" value="' + esc(w.Kelurahan) + '"></div><div class="fld"><label for="wlA">Latitude <span class="req">*</span></label><input class="inp" id="wlA" inputmode="decimal" placeholder="-0.50100" value="' + esc(w.Lat) + '"></div><div class="fld"><label for="wlB">Longitude <span class="req">*</span></label><input class="inp" id="wlB" inputmode="decimal" placeholder="117.14800" value="' + esc(w.Lng) + '"></div></div><p class="hint mt8">Koordinat dapat disalin dari Google Maps (tekan lama / klik kanan pada titik pusat kelurahan). Mengganti nama atau kecamatan memperbarui kasus dan fasilitas terkait.</p><div class="err mt8" role="alert"></div>', foot: '<button class="btn" data-act="mclose">Batal</button><button class="btn p" id="wlS">Simpan</button>' });
  $('#wlS').onclick = e => { const d = { Kecamatan: val('wlC'), Kelurahan: val('wlK'), Lat: val('wlA').replace(',', '.'), Lng: val('wlB').replace(',', '.'), LamaKecamatan: kc0, LamaKelurahan: kl0 }; if (!d.Kecamatan || !d.Kelurahan || !d.Lat || !d.Lng) return $('.dlg .err').textContent = 'Semua isian wajib diisi.'; adSave(e.currentTarget, () => call('wil.simpan', d), null, 'Wilayah'); };
};
ACT.wlDel = t => adDel('Hapus kelurahan ' + t.dataset.kl + ' (Kec. ' + t.dataset.kc + ')?', 'wil.hapus', { Kecamatan: t.dataset.kc, Kelurahan: t.dataset.kl }, 'Wilayah');
ACT.kcEdit = t => {
  const kc0 = t.dataset.kc;
  modal({ title: 'Ubah Nama Kecamatan', size: 'sm', body: '<div class="fld"><label for="kcN">Nama kecamatan</label><input class="inp" id="kcN" value="' + esc(kc0) + '"></div><p class="hint mt8">Seluruh kelurahan, kasus, dan fasilitas di kecamatan ini ikut diperbarui.</p><div class="err mt8" role="alert"></div>', foot: '<button class="btn" data-act="mclose">Batal</button><button class="btn p" id="kcS">Simpan</button>' });
  $('#kcS').onclick = e => { const b = val('kcN'); if (!b) return $('.dlg .err').textContent = 'Nama wajib diisi.'; if (b === kc0) return closeModal(); adSave(e.currentTarget, () => call('wil.kec', { Lama: kc0, Baru: b }), null, 'Wilayah'); };
};
ACT.kcDel = t => adDel('Hapus kecamatan ' + t.dataset.kc + ' beserta ' + S.M.wilayah.filter(w => w.Kecamatan === t.dataset.kc).length + ' kelurahannya?', 'wil.kecHapus', { Kecamatan: t.dataset.kc }, 'Wilayah');
ACT.fkDel = t => { const f = S.admin.faskes.find(x => x.Kode === t.dataset.id); adDel('Hapus fasilitas ' + (f ? f.Nama : t.dataset.id) + '?', 'admin.faskesHapus', { Kode: t.dataset.id }, 'Fasilitas'); };
ACT.pyEdit = t => {
  const id = t.dataset.id || '', p = S.M.penyakit.find(x => x.Kode === id) || { Prioritas: '0', Aktif: '1', Kelompok: '' }, grp = [...new Set(S.M.penyakit.map(x => x.Kelompok).filter(Boolean))];
  modal({ title: id ? 'Edit Penyakit' : 'Tambah Penyakit', body: '<div class="frow c2"><div class="fld"><label for="pyK">Kode <span class="req">*</span></label><input class="inp" id="pyK" maxlength="10" value="' + esc(p.Kode || '') + '" ' + (id ? 'disabled' : '') + ' placeholder="mis. HFM"></div><div class="fld"><label for="pyG">Kelompok</label><input class="inp" id="pyG" list="dlGrp" value="' + esc(p.Kelompok) + '" placeholder="mis. Zoonosis"><datalist id="dlGrp">' + grp.map(g => '<option value="' + esc(g) + '">').join('') + '</datalist></div><div class="fld" style="grid-column:1/-1"><label for="pyN">Nama penyakit <span class="req">*</span></label><input class="inp" id="pyN" maxlength="100" value="' + esc(p.Nama || '') + '"></div><div class="fld"><span class="lbl">Prioritas KLB</span><span class="sw"><input type="checkbox" id="pyP" ' + (p.Prioritas === '1' ? 'checked' : '') + ' aria-label="Prioritas KLB"><i></i></span></div><div class="fld"><span class="lbl">Aktif (muncul pada input kasus)</span><span class="sw"><input type="checkbox" id="pyA" ' + (p.Aktif === '0' ? '' : 'checked') + ' aria-label="Aktif"><i></i></span></div></div><div class="err mt8" role="alert"></div>', foot: '<button class="btn" data-act="mclose">Batal</button><button class="btn p" id="pyS">Simpan</button>' });
  $('#pyS').onclick = e => { const d = { Kode: id || val('pyK'), Nama: val('pyN'), Kelompok: val('pyG'), Prioritas: $('#pyP').checked ? '1' : '0', Aktif: $('#pyA').checked ? '1' : '0', baru: !id }; if (!d.Kode || !d.Nama) return $('.dlg .err').textContent = 'Kode dan nama wajib diisi.'; adSave(e.currentTarget, () => call('peny.simpan', d), null, 'Penyakit'); };
};
ACT.pyDel = t => { const p = S.M.penyakit.find(x => x.Kode === t.dataset.id); adDel('Hapus penyakit ' + (p ? p.Nama : t.dataset.id) + '? Bila sudah dipakai pada kasus, nonaktifkan saja.', 'peny.hapus', { Kode: t.dataset.id }, 'Penyakit'); };


/* ============ PENGATURAN IDENTITAS & TEMA ============ */
/* ---- Saklar notifikasi & Analisis AI (Dinkes) ---- */
const swRow = (k, t, d) => '<div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:16px;padding:10px 0;border-top:1px solid var(--bd)"><div style="min-width:0"><b>' + esc(t) + '</b><div class="hint">' + esc(d) + '</div></div><span class="sw"><input type="checkbox" data-in="ntSw" data-k="' + k + '" ' + (S.cfg[k] !== '0' ? 'checked' : '') + ' aria-label="' + esc(t) + '"><i></i></span></div>';
function ntCard() {
  return '<div class="card"><div class="ch"><div><h3>Pengaturan Notifikasi</h3><small>Berlaku untuk semua pengguna. Notifikasi yang dimatikan tidak diantrekan maupun dikirim.</small></div>' + ic('bell') + '</div><div class="stack" style="gap:0"><div class="hint" style="margin-bottom:6px">Saluran</div>' +
    swRow('notifEmail', 'Email', 'Kirim notifikasi ke alamat email petugas') + swRow('notifWA', 'WhatsApp', 'Kirim lewat gateway WhatsApp (atur gateway di bawah)') +
    '<div class="hint" style="margin:14px 0 6px">Jenis notifikasi</div>' + swRow('notifKasus', 'Kasus baru', 'Pemberitahuan ke petugas Dinkes saat kasus dilaporkan') + swRow('notifLab', 'Hasil laboratorium', 'Pemberitahuan saat hasil lab kasus diperbarui') + swRow('notifSkdr', 'Pengingat rekap SKDR', 'Pengingat Senin–Selasa bagi faskes yang belum menginput') + '</div></div>';
}
INP.ntSw = async (t, e, ev) => {
  if (ev !== 'change') return; const k = t.dataset.k, v = t.checked ? '1' : '0', old = S.cfg[k]; S.cfg[k] = v;
  try { await call('notif.set', { kunci: k, nilai: v }); toast((t.checked ? 'Dinyalakan: ' : 'Dimatikan: ') + t.getAttribute('aria-label'), '', 'Notifikasi', 1600); }
  catch (x) { S.cfg[k] = old; t.checked = old !== '0'; toast(errMsg(x), 'er', 'Notifikasi'); }
};
/* ---- Analisis AI: panduan kunci API, uji koneksi, saklar publik ---- */
function aiCard() {
  const R = (S.admin && S.admin.rahasia) || {}, K = R.AI_API_KEY || {}, pv = R.AI_PROVIDER || 'gemini';
  return '<div class="card"><div class="ch"><div><h3>Analisis AI</h3><small>Dipakai pada Dashboard internal dan Dashboard publik. Kunci disimpan di Script Properties server, tidak pernah dikirim ke browser. Yang dikirim ke penyedia AI hanya angka agregat tanpa identitas pasien.</small></div>' + (K.ada ? bd('Aktif', 'ok') : bd('Belum aktif', 'mu')) + '</div><div class="stack">' +
    '<details class="howto"><summary>Cara mendapatkan &amp; memasukkan kunci API</summary><ol><li><b>Google Gemini</b> (ada kuota gratis): buka <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a>, masuk dengan akun Google, klik <i>Create API key</i>, lalu salin kuncinya.<br><b>Anthropic Claude</b>: buka <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener">console.anthropic.com</a> → <i>API Keys</i> → <i>Create Key</i> (butuh saldo/kredit).</li><li>Pilih penyedia di bawah, tempel kunci pada kolom <i>Kunci API</i>, tekan <b>Simpan</b>, lalu <b>Uji koneksi</b>.</li><li>Nama model boleh dikosongkan (memakai bawaan). Isi bila ingin memilih model tertentu.</li><li><b>Cara lain</b> lewat editor Apps Script: <i>Project Settings ⚙ → Script Properties → Add</i>, tambahkan <code>AI_PROVIDER</code> (gemini atau anthropic), <code>AI_API_KEY</code>, dan (opsional) <code>AI_MODEL</code>.</li></ol></details>' +
    '<div class="frow c2"><div class="fld"><label for="aiP">Penyedia</label><select class="sel" id="aiP"><option value="gemini"' + (pv === 'gemini' ? ' selected' : '') + '>Google Gemini</option><option value="anthropic"' + (pv === 'anthropic' ? ' selected' : '') + '>Anthropic Claude</option><option value="groq"' + (pv === 'groq' ? ' selected' : '') + '>Groq (ada kuota gratis, console.groq.com)</option><option value="openrouter"' + (pv === 'openrouter' ? ' selected' : '') + '>OpenRouter (openrouter.ai)</option></select></div><div class="fld"><label for="aiM">Nama model (opsional)</label><input class="inp" id="aiM" autocomplete="off" placeholder="' + esc(R.AI_MODEL || ({ anthropic: 'bawaan: claude-sonnet-5-5', groq: 'bawaan: openai/gpt-oss-120b', openrouter: 'bawaan: openrouter/auto' }[pv] || 'bawaan: gemini-3.5-flash-lite')) + '"></div></div>' +
    '<div class="fld"><label for="aiK">Kunci API</label><input class="inp" id="aiK" type="password" autocomplete="new-password" placeholder="' + esc(K.samar || 'Tempel kunci API di sini') + '"><div class="hint">Kosongkan bila tidak ingin mengubah kunci. Batas 15 analisis per pengguna per jam.</div></div><div class="err" id="aiE" role="alert"></div><div class="hint" id="aiT"></div>' +
    swRow('aiPublik', 'Penjelasan AI di dashboard publik', 'Pengunjung dapat menekan "Jelaskan dengan AI". Hasil disimpan 6 jam dan dibatasi 40 permintaan per jam.') +
    '<div class="row" style="justify-content:flex-end"><button class="btn al sm" data-act="aiDel">Hapus kunci</button><button class="btn" data-act="aiTest">Uji koneksi</button><button class="btn p" data-act="aiSave">Simpan</button></div></div></div>';
}
ACT.aiTest = async t => { const o = $('#aiT'), old = t.innerHTML; t.disabled = true; t.innerHTML = '<span class="spin s"></span> Menguji…'; o.textContent = ''; try { const r = await call('ai.uji'); o.innerHTML = bd('Berhasil', 'ok', 'check') + ' ' + esc(r.message); } catch (e) { o.innerHTML = bd('Gagal', 'al', 'alert-triangle') + ' ' + esc(errMsg(e)); } t.disabled = false; t.innerHTML = old; };
/* ---- Batas wilayah GeoJSON ---- */
function geoCard() {
  const G = S.geoSt || {};
  const row = (lv, t, d) => '<div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:12px;padding:10px 0;border-top:1px solid var(--bd)"><div style="min-width:0"><b>' + t + '</b><div class="hint">' + (G[lv] ? G[lv].n + ' wilayah · diunggah ' + esc(G[lv].tgl) + ' oleh ' + esc(G[lv].oleh) : d) + '</div></div><div class="row" style="flex-wrap:nowrap"><label class="btn sm" style="cursor:pointer">' + ic('upload', 's') + (G[lv] ? 'Ganti' : 'Unggah') + '<input type="file" accept=".geojson,.json,application/geo+json,application/json" data-in="geoFile" data-lv="' + lv + '" hidden></label>' + (G[lv] ? '<button class="btn al sm" data-act="geoDel" data-lv="' + lv + '">Hapus</button>' : '') + '</div></div>';
  return '<div class="card"><div class="ch"><div><h3>Batas Wilayah (GeoJSON)</h3><small>Unggah poligon kecamatan dan/atau kelurahan agar peta dashboard menampilkan batas wilayah dengan warna jumlah kasus dan informasi wilayah kerja.</small></div>' + ic('map') + '</div><div class="stack" style="gap:0">' + row('kec', 'Batas Kecamatan', 'Belum ada berkas') + row('kel', 'Batas Kelurahan', 'Belum ada berkas') + '</div><p class="hint mt8">Format .geojson/.json (koordinat lon/lat WGS84). Maks ±9 MB setelah dipadatkan; bila lebih besar, sederhanakan di mapshaper.org. Nama wilayah pada properti sebaiknya sama dengan nama di Data Master.</p></div>';
}
INP.geoFile = async (t, e, ev) => {
  if (ev !== 'change') return; const f = t.files[0], lv = t.dataset.lv; t.value = ''; if (!f) return;
  if (f.size > 40 * 1024 * 1024) return toast('Berkas terlalu besar (maks. 40 MB).', 'er', 'GeoJSON');
  let g; try { g = JSON.parse(await f.text()); } catch (x) { return toast('Berkas bukan JSON/GeoJSON yang valid.', 'er', 'GeoJSON'); }
  const feats = (g.type === 'FeatureCollection' ? g.features : g.type === 'Feature' ? [g] : []).filter(x => x && x.geometry && /^(Multi)?Polygon$/.test(x.geometry.type));
  if (!feats.length) return toast('Tidak ada poligon pada berkas.', 'er', 'GeoJSON');
  const keys = [...new Set(feats.slice(0, 60).flatMap(x => Object.keys(x.properties || {})))], kecRe = /kec|wadmkc|district|nm_kec/i, kelRe = /kel|desa|wadmkd|village|nm_kel/i;
  let kK = keys.find(k => kecRe.test(k) && !kelRe.test(k)) || '', kL = lv === 'kel' ? (keys.find(k => kelRe.test(k)) || '') : '';
  if (lv === 'kec' && !kK) kK = keys.find(k => /nama|name|nm/i.test(k)) || '';
  const op = (sel, ph) => '<option value="">' + ph + '</option>' + keys.map(k => '<option value="' + esc(k) + '"' + (k === sel ? ' selected' : '') + '>' + esc(k) + '</option>').join('');
  modal({ title: 'Unggah Batas ' + (lv === 'kel' ? 'Kelurahan' : 'Kecamatan'), body: '<p class="mut mb16">' + feats.length + ' poligon terbaca dari <b>' + esc(f.name) + '</b>. Pilih properti yang berisi nama wilayah.</p><div class="frow c2"><div class="fld"><label for="gjK">Properti nama kecamatan' + (lv === 'kec' ? ' *' : '') + '</label><select class="sel" id="gjK">' + op(kK, lv === 'kec' ? 'Pilih…' : '— tidak ada —') + '</select></div>' + (lv === 'kel' ? '<div class="fld"><label for="gjL">Properti nama kelurahan *</label><select class="sel" id="gjL">' + op(kL, 'Pilih…') + '</select></div>' : '') + '</div><div class="mt16" id="gjPv"></div><div class="err mt8" role="alert"></div>', foot: '<button class="btn" data-act="mclose">Batal</button><button class="btn p" id="gjOk">Unggah</button>' });
  const master = new Set(lv === 'kel' ? S.M.wilayah.map(w => normN(w.Kecamatan) + '|' + normN(w.Kelurahan)) : S.M.wilayah.map(w => normN(w.Kecamatan)));
  const nm = (x, a, b) => lv === 'kel' ? normN((x.properties || {})[a]) + '|' + normN((x.properties || {})[b]) : normN((x.properties || {})[a]);
  const pv = () => { const a = val('gjK'), b = lv === 'kel' ? val('gjL') : ''; const el = $('#gjPv'); if (!a && lv === 'kec' || (lv === 'kel' && !b)) { el.innerHTML = '<span class="mut">Pilih properti nama.</span>'; return; } const ok = feats.filter(x => lv === 'kel' && !a ? S.M.wilayah.some(w => normN(w.Kelurahan) === normN((x.properties || {})[b])) : master.has(nm(x, a, b))).length; el.innerHTML = bd(ok + ' dari ' + feats.length + ' wilayah cocok dengan Data Master', ok === feats.length ? 'ok' : 'wn') + '<div class="hint mt8">Contoh nama: ' + esc(feats.slice(0, 3).map(x => (x.properties || {})[lv === 'kel' ? b : a]).join(', ')) + '. Wilayah yang tidak cocok tetap digambar, tetapi tanpa angka kasus.</div>'; };
  $('#gjK').onchange = pv; if ($('#gjL')) $('#gjL').onchange = pv; pv();
  $('#gjOk').onclick = async e2 => {
    const a = val('gjK'), b = lv === 'kel' ? val('gjL') : '', er = $('.dlg .err'); if ((lv === 'kec' && !a) || (lv === 'kel' && !b)) return er.textContent = 'Pilih properti nama wilayah.';
    const rnd = c => Array.isArray(c[0]) ? c.map(rnd) : [+(+c[0]).toFixed(5), +(+c[1]).toFixed(5)];
    const out = { type: 'FeatureCollection', features: feats.map(x => ({ type: 'Feature', properties: { k: String((x.properties || {})[a] || '').trim(), l: lv === 'kel' ? String((x.properties || {})[b] || '').trim() : '' }, geometry: { type: x.geometry.type, coordinates: rnd(x.geometry.coordinates) } })) };
    const c0 = (function d(c) { return Array.isArray(c[0]) ? d(c[0]) : c; })(out.features[0].geometry.coordinates); if (!(Math.abs(c0[0]) <= 180 && Math.abs(c0[1]) <= 90) || Math.abs(c0[1]) > 5) return er.textContent = 'Koordinat tampak bukan lon/lat WGS84 (EPSG:4326). Ekspor ulang dalam WGS84.';
    const teks = JSON.stringify(out); if (teks.length > 9e6) return er.textContent = 'Berkas ' + (teks.length / 1e6).toFixed(1) + ' MB terlalu besar. Sederhanakan di mapshaper.org (Simplify) lalu unggah ulang.';
    const b2 = e2.currentTarget; b2.disabled = true; b2.innerHTML = '<span class="spin s"></span> Mengunggah…';
    try { const r = await call('geo.simpan', { level: lv, teks }); S.geoSt = r.data; S.geo = {}; closeModal(true); toast(r.message, '', 'GeoJSON'); PAGES.set(); } catch (x) { er.textContent = errMsg(x); b2.disabled = false; b2.textContent = 'Unggah'; }
  };
};
ACT.geoDel = async t => { if (!await confirmBox('Hapus batas wilayah ' + (t.dataset.lv === 'kel' ? 'kelurahan' : 'kecamatan') + '? Peta kembali memakai gelembung.', 'Hapus', true)) return; try { const r = await call('geo.hapus', { level: t.dataset.lv }); S.geoSt = r.data; S.geo = {}; toast(r.message, '', 'GeoJSON'); PAGES.set(); } catch (e) { toast(errMsg(e), 'er'); } };
/* ---- Sinkronisasi SKDR ↔ Linelist ---- */
function syncCard() { return '<div class="card"><div class="ch"><div><h3>Sinkronisasi Rekap SKDR ↔ Linelist</h3><small>Menautkan data lama: kasus linelist tanpa baris SKDR dibuatkan barisnya; baris SKDR lengkap (nama, umur, JK, alamat) dengan diagnosis penyakit terpantau dibuatkan kasusnya (tanpa notifikasi). Aman diulang; data yang sudah tertaut tidak diubah.</small></div>' + ic('refresh') + '</div><div class="row" style="justify-content:flex-end"><button class="btn" data-act="syncRun" data-dry="1">Simulasi</button><button class="btn p" data-act="syncRun" data-dry="0">Jalankan Sinkronisasi</button></div><div class="hint mt8" id="syncOut" aria-live="polite"></div></div>'; }
ACT.syncRun = async t => {
  const dry = t.dataset.dry === '1'; if (!dry && !await confirmBox('Jalankan sinkronisasi data lama sekarang? Disarankan menjalankan Simulasi terlebih dahulu.', 'Jalankan')) return;
  const old = t.innerHTML; t.disabled = true; t.innerHTML = '<span class="spin s"></span> Memproses…';
  try { const r = await call('sync.jalan', { dry }); $('#syncOut').textContent = r.message; if (!dry) { loadBoot().catch(() => {}); S.rk = {}; } } catch (e) { $('#syncOut').textContent = errMsg(e); }
  t.disabled = false; t.innerHTML = old;
};
ACT.aiSave = async () => {
  const p = val('aiP'), m = val('aiM'), k = $('#aiK').value.trim(), er = $('#aiE'); er.textContent = '';
  try { let r = await call('rahasia.simpan', { kunci: 'AI_PROVIDER', nilai: p }); if (m) r = await call('rahasia.simpan', { kunci: 'AI_MODEL', nilai: m }); if (k) r = await call('rahasia.simpan', { kunci: 'AI_API_KEY', nilai: k });
    S.admin && (S.admin.rahasia = r.data); S.ai = !!(r.data.AI_API_KEY && r.data.AI_API_KEY.ada && r.data.AI_PROVIDER); toast('Pengaturan AI tersimpan.', '', 'Analisis AI'); PAGES.set(); } catch (e) { er.textContent = errMsg(e); }
};
ACT.aiDel = async () => { if (!await confirmBox('Hapus kunci API AI dari server? Tombol Analisis AI akan nonaktif.', 'Hapus', true)) return; try { const r = await call('rahasia.simpan', { kunci: 'AI_API_KEY', nilai: '__HAPUS__' }); S.admin && (S.admin.rahasia = r.data); S.ai = false; toast('Kunci dihapus.', '', 'Analisis AI'); PAGES.set(); } catch (e) { toast(errMsg(e), 'er'); } };

S.ST = null;
PAGES.set = () => {
  const pg = $('#pg-set'), dk = isDK(); S.ST = Object.assign({}, S.cfg);
  pg.innerHTML = pageHead('Pengaturan', dk ? 'Pengaturan Aplikasi' : 'Tampilan & Tema', dk ? 'Atur identitas visual, notifikasi, analisis AI, dan preferensi tampilan Anda.' : 'Pilih mode tampilan yang nyaman untuk Anda.') +
    '<div class="g">' + (dk ? '<div class="stack c8" style="min-width:0"><div class="card"><div class="ch"><div><h3>Identitas Aplikasi</h3><small>Pengaturan merek global untuk seluruh fasilitas kesehatan.</small></div><span class="bd">Khusus Dinkes</span></div><div class="stack">' +
      '<div class="fld"><label for="stN">Nama Aplikasi</label><input class="inp" id="stN" maxlength="60" data-in="stf" data-k="appName" value="' + esc(S.cfg.appName) + '"></div><div class="fld"><span class="lbl">Logo Aplikasi</span><div class="row" style="flex-wrap:nowrap;align-items:stretch"><div class="thumb" id="stThumb" title="Pratinjau 120px"></div><label class="drop" style="flex:1" tabindex="0">' + ic('cloud-upload') + '<b>Unggah Berkas Logo</b><small>PNG atau SVG, maks. 2 MB</small><input type="file" id="stFile" accept="image/png,image/svg+xml" hidden></label></div><div class="err" id="stLE"></div></div>' +
      '<div><span class="lbl">Palet Warna Utama</span><div class="frow c3 mt8">' + [['c1', 'Warna Utama'], ['c2', 'Warna Sekunder'], ['c3', 'Warna Latar']].map(c => '<div class="colorbox"><input type="color" id="st_' + c[0] + '" data-in="stf" data-k="' + c[0] + '" value="' + S.cfg[c[0]] + '" aria-label="' + c[1] + '"><div><div class="hint">' + c[1] + '</div><b class="num" id="stv_' + c[0] + '">' + S.cfg[c[0]].toUpperCase() + '</b></div></div>').join('') + '</div></div><div class="err" id="stE" role="alert"></div><div class="row" style="justify-content:flex-end"><button class="btn" data-act="stReset">Reset</button><button class="btn p" id="stApply" data-act="stApply">Terapkan ke Semua Halaman</button></div></div></div>' : '<div class="stack c8" style="min-width:0">') +
      '<div class="card"><div class="ch"><div><h3>Tema Saya</h3><small>Preferensi tampilan pribadi pada akun Anda.</small></div><span class="bd mu">Semua Pengguna</span></div><div class="frow c2">' + [['terang', 'Terang', 'Tampilan cerah (bawaan)', 'sun'], ['gelap', 'Gelap', 'Nyaman di ruang redup', 'moon']].map(o => '<button class="themeopt" data-act="themeSet" data-th="' + o[0] + '" data-themeopt="' + o[0] + '"><b>' + ic(o[3]) + '<span>' + o[1] + '</span></b><span>' + o[2] + '</span></button>').join('') + '</div></div>' +
      (dk ? ntCard() + '<div class="card"><div class="ch"><div><h3>Gateway WhatsApp</h3><small>Rahasia disimpan di Script Properties server — tidak pernah dikirim ke browser.</small></div>' + ic('message-circle') + '</div><div class="stack"><div class="fld"><label for="waU">URL gateway WhatsApp (https://…)</label><input class="inp" id="waU" autocomplete="off" placeholder="' + esc((S.admin && S.admin.rahasia.WA_API_URL.samar) || 'https://api.penyedia.com/send') + '"><div class="hint" id="waUs"></div></div><div class="fld"><label for="waT">Token gateway</label><input class="inp" id="waT" type="password" autocomplete="new-password" placeholder="' + esc((S.admin && S.admin.rahasia.WA_TOKEN.samar) || 'Belum diisi') + '"><div class="hint">Kosongkan bila tidak ingin mengubah. Notifikasi email tetap berjalan sebagai cadangan.</div></div><div class="err" id="waE"></div><div class="row" style="justify-content:flex-end"><button class="btn al sm" data-act="waDel">Hapus token</button><button class="btn p" data-act="waSave">Simpan</button></div></div></div>' + aiCard() + geoCard() + syncCard() : '') + '</div>' +
      (dk ? '<div class="card c4" style="align-self:start;min-width:0"><div class="ch"><div><h3>Pratinjau Langsung</h3><small>Simulasi tampilan secara real-time.</small></div>' + ic('eye') + '</div><div class="stack" id="stPrev"></div></div>' : '') + '</div>';
  if (dk) { stPrev(); if (!S.admin) adLoad().then(() => { if (S.route === 'set') PAGES.set(); }); }
  applyTheme();
};
function stPrev() {
  const c = S.ST, el = $('#stPrev'); if (!el) return; const th = $('#stThumb'); th.innerHTML = c.logo ? '<img alt="Logo" src="' + esc(c.logo) + '">' : ic('shield-plus');
  const lg = '<div class="logo" style="width:36px;height:36px;background:' + mix(c.c1, '#ffffff', .9) + ';color:' + c.c1 + '">' + (c.logo ? '<img alt="" src="' + esc(c.logo) + '">' : ic('shield-plus')) + '</div>';
  el.innerHTML = '<div style="background:var(--sub);border:1px solid var(--bd);border-radius:12px;padding:12px"><div class="hint mb16" style="margin-bottom:8px">Kartu Masuk</div><div class="card" style="text-align:center;padding:16px">' + lg.replace('width:36px;height:36px', 'width:44px;height:44px;margin:auto') + '<b style="display:block;margin:8px 0 12px">' + esc(c.appName) + '</b><div style="background:' + c.c1 + ';color:#fff;border-radius:10px;padding:10px;font-weight:500">Masuk</div></div></div>' +
    '<div style="background:var(--sub);border:1px solid var(--bd);border-radius:12px;padding:12px"><div class="hint" style="margin-bottom:8px">Bilah Samping</div><div class="card" style="padding:12px"><div class="row" style="flex-wrap:nowrap;margin-bottom:8px">' + lg + '<b class="ell">' + esc(c.appName) + '</b></div><div style="background:' + mix(c.c1, '#ffffff', .9) + ';color:' + c.c1 + ';border-radius:9999px;padding:8px 14px;font-weight:500">Dashboard</div><div style="padding:8px 14px;color:var(--tx2)">Linelist Kasus</div></div></div>' +
    '<div style="background:' + c.c3 + ';border:1px solid var(--bd);border-radius:12px;padding:12px"><div class="hint" style="margin-bottom:8px;color:#4A5568">Sampel Dashboard</div><div class="card" style="padding:14px;background:#fff;color:#0F1B2D"><div class="row" style="justify-content:space-between"><b>Total Kasus Minggu Ini</b><span style="background:' + mix(c.c1, '#ffffff', .9) + ';color:' + c.c1 + ';border-radius:9999px;padding:2px 10px;font-size:12px">M' + curWk().w + '</span></div><div style="font-size:30px;font-weight:700;margin:6px 0">142</div><div style="height:8px;border-radius:9px;background:' + mix(c.c1, '#ffffff', .88) + '"><div style="width:72%;height:100%;border-radius:9px;background:' + c.c1 + '"></div></div></div></div>';
}
INP.stf = t => { S.ST[t.dataset.k] = t.value; const v = $('#stv_' + t.dataset.k); if (v) v.textContent = t.value.toUpperCase(); stPrev(); };
document.addEventListener('change', e => { if (e.target.id === 'stFile') stLogo(e.target.files[0]); });
function stLogo(f) {
  const er = $('#stLE'); er.textContent = ''; if (!f) return; if (!/^image\/(png|svg\+xml)$/.test(f.type)) return er.textContent = 'Format harus PNG atau SVG.'; if (f.size > 2 * 1024 * 1024) return er.textContent = 'Ukuran maksimal 2 MB.';
  const rd = new FileReader(); rd.onerror = () => er.textContent = 'File tidak dapat dibaca.';
  rd.onload = () => { if (f.type === 'image/svg+xml') { if (rd.result.length > 44000) return er.textContent = 'SVG terlalu besar (maks ±32 KB). Gunakan PNG.'; S.ST.logo = rd.result; stPrev(); return; }
    const im = new Image(); im.onload = () => { for (const mx of [256, 160, 96]) { const r = Math.min(1, mx / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * r); cv.height = Math.round(im.height * r); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); const u = cv.toDataURL('image/png'); if (u.length < 44000) { S.ST.logo = u; stPrev(); return; } } er.textContent = 'Gambar terlalu kompleks. Gunakan logo yang lebih sederhana.'; }; im.onerror = () => er.textContent = 'Gambar tidak valid.'; im.src = rd.result; };
  rd.readAsDataURL(f);
}
ACT.stReset = () => { PAGES.set(); toast('Perubahan yang belum diterapkan dibatalkan.', '', 'Reset', 1500); };
ACT.stApply = () => {
  const c = S.ST; if (!c.appName.trim()) return $('#stE').textContent = 'Nama aplikasi wajib diisi.'; $('#stE').textContent = '';
  const old = Object.assign({}, S.cfg); S.cfg = Object.assign(S.cfg, { appName: c.appName.trim(), logo: c.logo, c1: c.c1, c2: c.c2, c3: c.c3 }); applyBrand(); toast('Menerapkan identitas…', '', 'Pengaturan', 1300);
  call('set.simpan', { appName: c.appName, logo: c.logo, c1: c.c1, c2: c.c2, c3: c.c3 }).then(r => toast(r.message, '', 'Pengaturan')).catch(e => { S.cfg = old; applyBrand(); toast(errMsg(e), 'er', 'Identitas gagal disimpan'); });
};
ACT.waSave = async () => {
  const u = val('waU'), t = $('#waT').value.trim(), er = $('#waE'); er.textContent = ''; if (!u && !t) return er.textContent = 'Tidak ada yang diubah.';
  try { let r; if (u) r = await call('rahasia.simpan', { kunci: 'WA_API_URL', nilai: u }); if (t) r = await call('rahasia.simpan', { kunci: 'WA_TOKEN', nilai: t }); S.admin && (S.admin.rahasia = r.data); $('#waU').value = ''; $('#waT').value = ''; toast('Pengaturan WhatsApp tersimpan.', '', 'Notifikasi'); PAGES.set(); } catch (e) { er.textContent = errMsg(e); }
};
ACT.waDel = async () => { if (!await confirmBox('Hapus token WhatsApp dari server? Notifikasi WhatsApp akan dilewati.', 'Hapus', true)) return; try { const r = await call('rahasia.simpan', { kunci: 'WA_TOKEN', nilai: '__HAPUS__' }); S.admin && (S.admin.rahasia = r.data); toast('Token dihapus.', '', 'Notifikasi'); PAGES.set(); } catch (e) { toast(errMsg(e), 'er'); } };
_rv.set = () => {};

/* ============ NOTIFIKASI ============ */
PAGES.notif = () => {
  const pg = $('#pg-notif'); pg.innerHTML = pageHead('Notifikasi', 'Notifikasi', isDK() ? 'Riwayat pengiriman WhatsApp dan email dari sistem.' : 'Riwayat pemberitahuan yang dikirim kepada Anda.', '<button class="btn" data-act="ntRef">' + ic('refresh', 's') + 'Muat ulang</button>') + '<div class="card flush"><div class="tw" style="max-height:72vh" id="ntBody"><div style="padding:16px"><div class="skel" style="height:160px"></div></div></div></div>';
  if (S.notif && Date.now() - S.notif.t < 30000) ntRender(); else ntLoad();
  markRead();
};
function ntLoad() { call('notif.log').then(r => { S.notif = { t: Date.now(), d: r.data }; ntRender(); }).catch(e => { const b = $('#ntBody'); if (b) b.innerHTML = emptyBox(errMsg(e), 'alert-triangle'); }); }
ACT.ntRef = () => { S.notif = null; ntLoad(); };
function ntRender() {
  const b = $('#ntBody'); if (!b) return; const d = S.notif.d; const st = s => s === 'Terkirim' ? bd(s, 'ok', 'check') : s === 'Antre' ? bd('Antre', '', 'clock') : /Gagal/.test(s) ? bd(s, 'al', 'alert-triangle') : bd(s, 'mu');
  b.innerHTML = d.length ? '<table class="t"><thead><tr><th>Waktu</th><th>Jenis</th><th>Penerima</th><th>Saluran</th><th>Status</th><th>Pesan</th></tr></thead><tbody>' + d.map(x => '<tr><td class="nw">' + fDT(x.Waktu) + '</td><td>' + esc(x.Jenis) + '</td><td class="w">' + esc(x.Penerima) + '</td><td class="nw">' + ic(x.Saluran === 'Email' ? 'mail' : 'message-circle', 's') + ' ' + esc(x.Saluran) + '</td><td>' + st(x.Status) + '</td><td class="w" style="min-width:260px">' + esc(x.Pesan) + '</td></tr>').join('') + '</tbody></table>' : emptyBox('Belum ada notifikasi.', 'bell');
}
_rv.notif = () => {};
/* ============ PROFIL SAYA, FOTO, GANTI KATA SANDI ============ */
function renderMe() {
  const m = S.me; if (!m) return; const av = $('#meAv');
  av.innerHTML = m.foto ? '<img alt="" src="' + esc(m.foto) + '">' : esc(initials(m.nama));
  $('#meNm').textContent = m.nama;
}
function paintMe() {
  const m = S.me; if (!m) return; renderMe();
  $('#meRl').textContent = (m.peran === 'Dinkes' ? 'Petugas Dinkes' : m.peran === 'Lab' ? 'Petugas Lab' : 'Petugas ' + (m.peran === 'RS' ? 'RS' : 'Puskesmas')) + ' · ' + (m.faskesNama || '').replace(/^Puskesmas /, '');
}
function imgToData(f, o) {
  return new Promise((res, rej) => {
    if (!/^image\/(png|jpeg|webp)$/.test(f.type)) return rej(new Error('Format harus PNG, JPG, atau WebP.'));
    if (f.size > 8 * 1024 * 1024) return rej(new Error('Ukuran file maksimal 8 MB.'));
    const rd = new FileReader(); rd.onerror = () => rej(new Error('File tidak dapat dibaca.'));
    rd.onload = () => { const im = new Image(); im.onerror = () => rej(new Error('Gambar tidak valid.'));
      im.onload = () => { for (const mx of o.sizes) { const cv = document.createElement('canvas'); let sw = im.width, sh = im.height, sx = 0, sy = 0; const m = Math.min(sw, sh); sx = (sw - m) / 2; sy = (sh - m) / 2; sw = sh = m; cv.width = cv.height = mx; const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, mx, mx); cx.drawImage(im, sx, sy, sw, sh, 0, 0, mx, mx); const u = cv.toDataURL('image/jpeg', .82); if (u.length <= o.len) return res(u); } rej(new Error('Foto terlalu kompleks. Pilih foto lain.')); };
      im.src = rd.result; };
    rd.readAsDataURL(f);
  });
}
const pwField = (id, label, auto) => '<div class="fld"><label for="' + id + '">' + label + '</label><div style="position:relative"><input class="inp" id="' + id + '" type="password" autocomplete="' + auto + '" style="padding-right:48px"><button type="button" class="icb" data-act="eye" aria-label="Tampilkan kata sandi" style="position:absolute;right:0;top:0">' + ic('eye') + '</button></div></div>';
const pwBlock = forced => '<div class="stack" style="gap:12px">' + pwField('pwOld', forced ? 'Kata sandi awal (yang diberikan admin)' : 'Kata sandi saat ini', 'current-password') + pwField('pwNew', 'Kata sandi baru', 'new-password') + pwField('pwNew2', 'Ulangi kata sandi baru', 'new-password') + '<p class="hint">Minimal 8 karakter, mengandung huruf dan angka. Setelah diubah, perangkat lain yang sedang masuk akan keluar otomatis.</p><div class="err" id="pwErr" role="alert"></div><button class="btn p" id="pwGo">' + ic('key', 's') + 'Ubah Kata Sandi</button></div>';
S._foto = undefined;
/* ============ KOP SURAT PER AKUN: teks + logo, Word (.docx), atau gambar ============ */
const needZip = () => window.JSZip ? Promise.resolve() : loadScript('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js');
const WNS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main', RNS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const wk = (el, n) => Array.from(el.children).filter(c => c.localName === n);
const wv = (el, n) => { const c = el ? wk(el, n)[0] : null; return c ? c.getAttributeNS(WNS, 'val') : null; };
const wOn = (el, n) => { const c = el ? wk(el, n)[0] : null; if (!c) return false; const v = c.getAttributeNS(WNS, 'val'); return v !== '0' && v !== 'false' && v !== 'none'; };
function imgFit(src, maxW, maxLen) {
  return new Promise((res, rej) => { const im = new Image(); im.onload = () => { let s = Math.min(1, maxW / im.width), q = .85; for (let t = 0; t < 8; t++) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * s)); c.height = Math.max(1, Math.round(im.height * s)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); let u = c.toDataURL('image/png'); if (u.length > maxLen) u = c.toDataURL('image/jpeg', q); if (u.length <= maxLen) return res({ u, w: c.width, h: c.height }); s *= .8; q = Math.max(.5, q - .1); } rej(new Error('Gambar terlalu besar atau rumit.')); }; im.onerror = () => rej(new Error('Gambar tidak dapat dibaca.')); im.src = src; });
}
async function docxKop(file) {
  await needZip(); const z = await JSZip.loadAsync(await file.arrayBuffer()), rd = async p => { const f = z.file(p); return f ? f.async('string') : null; }, px = s => new DOMParser().parseFromString(s, 'application/xml'), warn = [];
  const docS = await rd('word/document.xml'); if (!docS) throw new Error('Berkas bukan dokumen Word (.docx).');
  const D = px(docS), relMap = async path => { const t = await rd(path), m = {}; if (t) Array.from(px(t).getElementsByTagName('Relationship')).forEach(r => { m[r.getAttribute('Id')] = r.getAttribute('Target'); }); return m; };
  const docRel = await relMap('word/_rels/document.xml.rels'); let rels = docRel, els = [];
  const hrs = Array.from(D.getElementsByTagNameNS(WNS, 'headerReference')), hr = hrs.find(h => h.getAttributeNS(WNS, 'type') === 'default') || hrs[0];
  const hasC = el => !!(el.textContent.trim() || el.getElementsByTagNameNS(WNS, 'drawing').length || el.getElementsByTagNameNS(WNS, 'pict').length);
  if (hr) { const tg = docRel[hr.getAttributeNS(RNS, 'id')]; if (tg) { const fn = tg.split('/').pop(), hs = await rd('word/' + fn); if (hs) { const root = px(hs).documentElement; els = Array.from(root.children).filter(c => /^(p|tbl)$/.test(c.localName)); rels = await relMap('word/_rels/' + fn + '.rels'); } } }
  if (!els.some(hasC)) {
    els = []; rels = docRel; const body = D.getElementsByTagNameNS(WNS, 'body')[0];
    for (const c of Array.from(body.children)) { if (!/^(p|tbl)$/.test(c.localName)) continue; if (!els.length && !hasC(c)) continue; if (c.localName === 'p' && els.length && c.textContent.trim().length > 140) break; els.push(c); if (c.localName === 'p') { const pb = wk(c, 'pPr')[0], bd = pb ? wk(pb, 'pBdr')[0] : null; if (bd && wk(bd, 'bottom')[0]) break; } if (els.length >= 8) break; }
    warn.push('Dokumen tidak memiliki header; bagian atas dokumen dipakai sebagai kop.');
  }
  const imgRun = async (rid, ext) => {
    const tg = rels[rid]; if (!tg) return null; const path = tg.replace(/^\//, '').replace(/^\.\.\//, ''), full = /^word\//.test(path) ? path : 'word/' + path, e = (full.split('.').pop() || '').toLowerCase(), f = z.file(full);
    if (!f || !/^(png|jpe?g|gif|bmp|webp)$/.test(e)) { warn.push('Gambar berformat ' + (e || '?').toUpperCase() + ' tidak didukung dan dilewati (gunakan PNG/JPG).'); return null; }
    const b64 = await f.async('base64'), r = await imgFit('data:image/' + (e === 'jpg' ? 'jpeg' : e) + ';base64,' + b64, 320, 45000), w = Math.min(700, Math.round(ext || r.w));
    return { img: r.u, w, h: Math.round(w * r.h / r.w) };
  };
  const parseP = async p => {
    const pPr = wk(p, 'pPr')[0], jc = wv(pPr, 'jc'), bd = pPr ? wk(pPr, 'pBdr')[0] : null, out = { t: 'p', al: ({ center: 'center', right: 'right', end: 'right', both: 'justify' })[jc] || 'left', bb: bd && wk(bd, 'bottom')[0] ? 1 : 0, runs: [] };
    const rs = []; wk(p, 'r').forEach(r => rs.push(r)); wk(p, 'hyperlink').forEach(h => wk(h, 'r').forEach(r => rs.push(r)));
    const ordered = Array.from(p.children).flatMap(c => c.localName === 'r' ? [c] : c.localName === 'hyperlink' ? wk(c, 'r') : []);
    for (const r of ordered) {
      const rp = wk(r, 'rPr')[0], fo = rp ? wk(rp, 'rFonts')[0] : null, ff = fo ? (fo.getAttributeNS(WNS, 'ascii') || '') : '', sz = wv(rp, 'sz'), col = wv(rp, 'color'), caps = wOn(rp, 'caps');
      const st = { b: wOn(rp, 'b') ? 1 : 0, i: wOn(rp, 'i') ? 1 : 0, u: wOn(rp, 'u') ? 1 : 0, s: sz ? +sz / 2 : 0, c: col && /^[0-9A-Fa-f]{6}$/.test(col) ? col : '', f: /times|cambria|georgia|garamond|book antiqua|palatino/i.test(ff) ? 's' : '' };
      let tx = ''; const flush = () => { if (tx) { out.runs.push(Object.assign({ x: caps ? tx.toUpperCase() : tx }, st)); tx = ''; } };
      for (const c of Array.from(r.children)) {
        if (c.localName === 't') tx += c.textContent; else if (c.localName === 'tab') tx += '\t'; else if (c.localName === 'br' || c.localName === 'cr') tx += '\n';
        else if (c.localName === 'drawing') { flush(); const bl = c.getElementsByTagNameNS('*', 'blip')[0], ex = c.getElementsByTagNameNS('*', 'extent')[0]; if (bl) { const im = await imgRun(bl.getAttributeNS(RNS, 'embed'), ex ? +ex.getAttribute('cx') / 9525 : 0); if (im) out.runs.push(im); } }
        else if (c.localName === 'pict') { flush(); const id = c.getElementsByTagNameNS('*', 'imagedata')[0]; if (id) { const im = await imgRun(id.getAttributeNS(RNS, 'id'), 0); if (im) out.runs.push(im); } }
      } flush();
    }
    return out;
  };
  const parseBlocks = async el => { const ps = []; for (const c of Array.from(el.children)) { if (c.localName === 'p') ps.push(await parseP(c)); else if (c.localName === 'tbl') for (const tc of Array.from(c.getElementsByTagNameNS(WNS, 'tc'))) for (const p of wk(tc, 'p')) ps.push(await parseP(p)); } return ps; };
  const blocks = [];
  for (const e of els.slice(0, 40)) {
    if (e.localName === 'p') blocks.push(await parseP(e));
    else { const grid = wk(wk(e, 'tblGrid')[0] || e, 'gridCol').map(g => +g.getAttributeNS(WNS, 'w') || 0), sum = grid.reduce((a, b) => a + b, 0) || 1, rows = [];
      for (const tr of wk(e, 'tr').slice(0, 6)) { const cells = []; let gi = 0; for (const tc of wk(tr, 'tc').slice(0, 6)) { const pr = wk(tc, 'tcPr')[0], span = +(wv(pr, 'gridSpan') || 1), tw = pr && wk(pr, 'tcW')[0] ? +wk(pr, 'tcW')[0].getAttributeNS(WNS, 'w') : 0, w = grid.length ? grid.slice(gi, gi + span).reduce((a, b) => a + b, 0) : tw; gi += span; cells.push({ w: Math.round(w / (grid.length ? sum : (tw || 1)) * 100) || 20, va: ({ center: 'middle', bottom: 'bottom' })[wv(pr, 'vAlign')] || 'top', blocks: await parseBlocks(tc) }); } rows.push(cells); }
      blocks.push({ t: 'tbl', rows }); }
  }
  if (!blocks.length) throw new Error('Tidak ada isi kop yang dapat dibaca dari dokumen.');
  if (JSON.stringify(blocks).length > 150000) throw new Error('Kop terlalu besar. Kecilkan logo pada dokumen Word.');
  return { blocks, warn };
}
function kopBlocksHtml(blocks) {
  const run = r => { if (r.img) return '<img src="' + r.img + '" style="width:' + r.w + 'px' + (r.h ? ';height:' + r.h + 'px' : '') + '">'; const t = esc(r.x).replace(/\t/g, '&nbsp;&nbsp;&nbsp;&nbsp;').replace(/\n/g, '<br>'), st = [r.b ? 'font-weight:bold' : '', r.i ? 'font-style:italic' : '', r.u ? 'text-decoration:underline' : '', r.s ? 'font-size:' + r.s + 'pt' : '', r.c ? 'color:#' + r.c : '', r.f === 's' ? 'font-family:Times New Roman,serif' : ''].filter(Boolean).join(';'); return st ? '<span style="' + st + '">' + t + '</span>' : t; };
  const para = p => '<div style="margin:0;text-align:' + p.al + (p.bb ? ';border-bottom:1.5px solid #000;padding-bottom:2px' : '') + '">' + (p.runs.map(run).join('') || '&nbsp;') + '</div>';
  return '<div style="font-family:Arial,sans-serif;font-size:10pt">' + blocks.map(b => b.t === 'p' ? para(b) : '<table style="width:100%;border-collapse:collapse">' + b.rows.map(r => '<tr>' + r.map(c => '<td style="width:' + c.w + '%;vertical-align:' + c.va + ';padding:1px 3px">' + c.blocks.map(para).join('') + '</td>').join('') + '</tr>').join('') + '</table>').join('') + '</div>';
}
ACT.kop = async () => {
  closeModal(true); let k;
  try { k = (await call('kop.get')).data; } catch (e) { return toast(errMsg(e), 'er', 'Kop surat'); }
  k = Object.assign({ b1: '', b2: '', b3: '', alamat: '', kontak: '', logo: '', kota: 'Samarinda', nama: '', jabatan: '', nip: '', mode: 'teks', word: null, img: '' }, k);
  S._logo = k.logo; S._kword = k.word; S._kimg = k.img; S._kmode = k.mode === 'word' ? 'teks' : k.mode;
  const f = (id, l, v, ph, full) => '<div class="fld"' + (full ? ' style="grid-column:1/-1"' : '') + '><label for="' + id + '">' + l + '</label><input class="inp" id="' + id + '" maxlength="200" value="' + esc(v) + '" placeholder="' + esc(ph || '') + '"></div>';
  modal({ title: 'Kop Surat & Penandatangan', size: 'lg', body: '<p class="mut mb16">Dipakai pada kop dan tanda tangan dokumen PDF dari akun ini (formulir PE dan laporan). Pilih salah satu cara membuat kop.</p>' +
    '<div class="seg mb16" id="kpMode" style="max-width:100%;overflow-x:auto"><button data-m="teks">Teks + logo</button><button data-m="gambar">Unggah gambar kop</button></div>' +
    '<div id="kpP-teks"><div class="frow c2">' + f('kpB1', 'Baris 1 (instansi induk)', k.b1, 'PEMERINTAH KOTA SAMARINDA') + f('kpB2', 'Baris 2 (dinas/unit)', k.b2, 'DINAS KESEHATAN') + f('kpB3', 'Baris 3 (fasilitas)', k.b3, S.me.faskesNama || '', true) + f('kpAl', 'Alamat', k.alamat, 'Jl. …, Samarinda', true) + f('kpKt', 'Telepon / email / situs', k.kontak, 'Telp. … | email …', true) +
    '<div class="fld" style="grid-column:1/-1"><span class="lbl">Logo (PNG/JPG, otomatis dikecilkan)</span><div class="row"><span id="kpLg" style="width:64px;height:64px;border:1px solid var(--bd);border-radius:10px;display:grid;place-items:center;overflow:hidden;background:#fff"></span><label class="btn sm" style="cursor:pointer">' + ic('upload', 's') + 'Pilih logo<input type="file" id="kpFile" accept="image/png,image/jpeg" hidden></label><button class="btn gh sm" id="kpRm">Hapus logo</button></div></div></div></div>' +
    '<div id="kpP-word" hidden><div class="row mb16"><label class="btn" style="cursor:pointer">' + ic('upload', 's') + 'Pilih berkas Word (.docx)<input type="file" id="kpWord" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden></label><button class="btn gh sm" id="kpWRm">Hapus</button></div><div class="kpv" id="kpWPv"></div><p class="hint mt8">Kop diambil dari <b>header</b> dokumen (atau bagian atas dokumen bila tidak ada header). Teks, tabel, rata paragraf, garis bawah, dan logo dibawa; tata letak yang rumit (kotak teks, gambar melayang, font khusus) dapat berbeda — periksa pratinjau. Bila hasilnya kurang pas, gunakan <b>Unggah gambar kop</b>.</p></div>' +
    '<div id="kpP-gambar" hidden><div class="row mb16"><label class="btn" style="cursor:pointer">' + ic('upload', 's') + 'Pilih gambar kop (PNG/JPG)<input type="file" id="kpImg" accept="image/png,image/jpeg" hidden></label><button class="btn gh sm" id="kpIRm">Hapus</button></div><div class="kpv" id="kpIPv"></div><p class="hint mt8">Gambar kop selebar halaman (hasil scan/ekspor kop surat). Otomatis dikecilkan agar ringan.</p></div>' +
    '<h4 class="mt16" style="margin-bottom:8px">Penandatangan</h4><div class="frow c2">' + f('kpKota', 'Kota penandatanganan', k.kota, 'Samarinda') + f('kpJab', 'Jabatan penandatangan', k.jabatan, 'Petugas Surveilans') + f('kpNm', 'Nama penandatangan', k.nama, 'Nama lengkap & gelar') + f('kpNip', 'NIP (opsional)', k.nip, '') + '</div><div class="err mt8" role="alert"></div>',
    foot: '<button class="btn" data-act="mclose">Batal</button><button class="btn p" id="kpOk">Simpan</button>' });
  const lg = () => { $('#kpLg').innerHTML = S._logo ? '<img src="' + S._logo + '" style="max-width:100%;max-height:100%">' : '<span class="mut" style="font-size:11px">Tanpa logo</span>'; }, er = m => { $('.dlg .err').textContent = m || ''; };
  const wpv = (warn) => { $('#kpWPv').innerHTML = S._kword ? kopBlocksHtml(S._kword.blocks) + (warn && warn.length ? '<div class="hint mt8" style="color:var(--wn-ink)">' + warn.map(esc).join('<br>') + '</div>' : '') : '<span class="mut">Belum ada berkas Word.</span>'; }, ipv = () => { $('#kpIPv').innerHTML = S._kimg ? '<img src="' + S._kimg + '" style="width:100%">' : '<span class="mut">Belum ada gambar.</span>'; };
  const mode = m => { S._kmode = m; $$('#kpMode button').forEach(b => b.classList.toggle('on', b.dataset.m === m)); ['teks', 'word', 'gambar'].forEach(x => { $('#kpP-' + x).hidden = x !== m; }); };
  lg(); wpv(); ipv(); mode(S._kmode); $$('#kpMode button').forEach(b => { b.onclick = () => mode(b.dataset.m); });
  $('#kpRm').onclick = () => { S._logo = ''; lg(); }; $('#kpWRm').onclick = () => { S._kword = null; wpv(); }; $('#kpIRm').onclick = () => { S._kimg = ''; ipv(); };
  const readImg = (file, maxW, maxLen) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => imgFit(r.result, maxW, maxLen).then(res, rej); r.onerror = () => rej(new Error('Gambar tidak dapat dibaca.')); r.readAsDataURL(file); });
  $('#kpFile').onchange = async e => { const f2 = e.target.files[0]; if (!f2) return; try { S._logo = (await readImg(f2, 128, 55000)).u; lg(); er(''); } catch (x) { er(errMsg(x)); } };
  $('#kpImg').onchange = async e => { const f2 = e.target.files[0]; if (!f2) return; try { S._kimg = (await readImg(f2, 1000, 130000)).u; ipv(); er(''); } catch (x) { er(errMsg(x)); } };
  $('#kpWord').onchange = async e => { const f2 = e.target.files[0]; if (!f2) return; if (!/\.docx$/i.test(f2.name)) return er('Format harus .docx (simpan dokumen Word sebagai .docx).'); $('#kpWPv').innerHTML = '<span class="spin s"></span> Membaca dokumen…'; try { const r = await docxKop(f2); S._kword = { blocks: r.blocks }; wpv(r.warn); er(''); } catch (x) { S._kword = null; wpv(); er(errMsg(x)); } };
  $('#kpOk').onclick = async e => {
    if (S._kmode === 'word' && !S._kword) return er('Unggah berkas Word terlebih dahulu atau pilih cara lain.'); if (S._kmode === 'gambar' && !S._kimg) return er('Unggah gambar kop terlebih dahulu atau pilih cara lain.');
    const b = e.currentTarget; b.disabled = true; b.innerHTML = '<span class="spin s"></span>';
    const kop = { b1: val('kpB1'), b2: val('kpB2'), b3: val('kpB3'), alamat: val('kpAl'), kontak: val('kpKt'), kota: val('kpKota'), jabatan: val('kpJab'), nama: val('kpNm'), nip: val('kpNip'), logo: S._logo || '', mode: S._kmode, word: S._kword, img: S._kimg || '' };
    try { const r = await call('kop.simpan', { kop }); S.kop = r.data; closeModal(true); toast(r.message, '', 'Kop surat'); } catch (x) { er(errMsg(x)); b.disabled = false; b.textContent = 'Simpan'; }
  };
};
ACT.profil = () => {
  const m = S.me; S._foto = undefined; closeSide();
  if (m.darurat) return toast('Akun darurat tidak memiliki profil. Kelola lewat editor Apps Script (resetAksesDarurat).', 'wn', 'Akun darurat', 5000);
  modal({ title: 'Profil Saya', size: '', body: '<div class="stack" style="gap:20px"><div class="row" style="gap:16px;flex-wrap:nowrap"><span class="av xl" id="prAv"></span><div class="stack" style="gap:8px"><div class="row"><label class="btn sm" style="cursor:pointer">' + ic('upload', 's') + 'Unggah foto<input type="file" id="prFile" accept="image/png,image/jpeg,image/webp" hidden></label><button class="btn sm" id="prDel">' + ic('trash', 's') + 'Hapus</button></div><span class="hint">Foto dipotong persegi otomatis. PNG, JPG, atau WebP.</span></div></div><div class="err" id="prFe"></div>' +
    '<div class="frow c2"><div class="fld"><label for="prN">Nama tampilan</label><input class="inp" id="prN" maxlength="100" value="' + esc(m.nama) + '"></div><div class="fld"><label for="prW">No. WhatsApp</label><input class="inp" id="prW" inputmode="tel" value="' + esc(m.wa || '') + '"></div><div class="fld"><label for="prE">Email (untuk masuk)</label><input class="inp" id="prE" value="' + esc(m.email) + '" disabled><span class="hint">Email diubah oleh admin Dinkes.</span></div><div class="fld"><label>Peran & fasilitas</label><input class="inp" value="' + esc(m.peran + ' · ' + m.faskesNama) + '" disabled></div></div><div class="err" id="prErr" role="alert"></div><div class="row" style="justify-content:flex-end"><button class="btn p" id="prSave">' + ic('save', 's') + 'Simpan Profil</button></div>' +
    '<hr style="border:0;border-top:1px solid var(--bd);margin:0"><div><h3 style="font-size:16px;margin-bottom:12px">Ganti Kata Sandi</h3>' + pwBlock(false) + '</div></div>', foot: '<button class="btn" data-act="kop">' + ic('file-text', 's') + 'Kop Surat &amp; Penandatangan</button><button class="btn" data-act="mclose">Tutup</button>' });
  const showAv = () => { const f = S._foto === undefined ? m.foto : S._foto; $('#prAv').innerHTML = f ? '<img alt="Foto profil" src="' + esc(f) + '">' : esc(initials($('#prN').value || m.nama)); }; showAv();
  $('#prN').oninput = () => { if (!(S._foto === undefined ? m.foto : S._foto)) showAv(); };
  $('#prFile').onchange = async e => { const f = e.target.files[0]; if (!f) return; $('#prFe').textContent = ''; try { S._foto = await imgToData(f, { sizes: [192, 144, 112, 96], len: 30000 }); showAv(); } catch (x) { $('#prFe').textContent = errMsg(x); } };
  $('#prDel').onclick = () => { S._foto = ''; showAv(); };
  $('#prSave').onclick = () => {
    const nama = val('prN'), wa = val('prW'), er = $('#prErr'); er.textContent = ''; if (nama.length < 2) return er.textContent = 'Nama tampilan minimal 2 karakter.';
    const old = { nama: m.nama, wa: m.wa, foto: m.foto }, body = { Nama: nama, WA: wa }; if (S._foto === '') body.hapusFoto = true; else if (S._foto) body.foto = S._foto;
    m.nama = nama; m.wa = wa; if (S._foto !== undefined) m.foto = S._foto; renderMe(); $('#meRl').textContent = $('#meRl').textContent; closeModal(true); toast('Menyimpan profil…', '', 'Profil', 1200);
    call('auth.profil', body).then(r => { m.nama = r.data.nama; m.wa = r.data.wa; m.foto = r.data.foto; paintMe(); SSN.del('snap'); toast(r.message, '', 'Profil'); }).catch(e => { Object.assign(m, old); renderMe(); toast(errMsg(e), 'er', 'Profil gagal disimpan'); });
  };
  bindPw(false);
};
function bindPw(forced) {
  $('#pwGo').onclick = async () => {
    const o = $('#pwOld').value, n = $('#pwNew').value, n2 = $('#pwNew2').value, er = $('#pwErr'); er.textContent = '';
    if (!o) return er.textContent = 'Isi kata sandi saat ini.'; if (n.length < 8) return er.textContent = 'Kata sandi baru minimal 8 karakter.'; if (!/[A-Za-z]/.test(n) || !/\d/.test(n)) return er.textContent = 'Kata sandi baru harus mengandung huruf dan angka.'; if (n !== n2) return er.textContent = 'Ulangi kata sandi baru dengan sama persis.'; if (n === o) return er.textContent = 'Kata sandi baru harus berbeda dari yang lama.';
    const b = $('#pwGo'); b.disabled = true; b.innerHTML = '<span class="spin s"></span> Menyimpan…';
    try { const r = await call('auth.password', { lama: o, baru: n }); S.token = r.data.token; LS.set('tok', S.token); S.me.wajib = false; closeModal(true, true); toast(r.message, '', 'Kata sandi'); if (forced) { loadBoot().then(() => refreshView()).catch(() => {}); } }
    catch (e) { er.textContent = errMsg(e); b.disabled = false; b.innerHTML = ic('key', 's') + 'Ubah Kata Sandi'; }
  };
}
function forcePw() {
  if (!S.me || !S.me.wajib || $('#mdl').classList.contains('on') && _mdlLock) return;
  modal({ title: 'Ganti kata sandi awal', size: 'sm', locked: true, nofocus: false, body: '<div class="banner">' + ic('lock', 's') + 'Demi keamanan, Anda wajib membuat kata sandi sendiri sebelum memakai aplikasi.</div>' + pwBlock(true), foot: '<button class="btn" id="pwOut" style="margin-right:auto">' + ic('log-out', 's') + 'Keluar</button>' });
  bindPw(true); $('#pwOut').onclick = () => { closeModal(true, true); ACT.logout(); };
}
/* ============ INISIALISASI, BOOT, REFRESH LATAR BELAKANG ============ */
async function loadBoot() { const r = await call('boot'); ingest(r.data); saveSnap(r.data); S.lastBoot = Date.now(); return r.data; }
function enterApp() {
  showView('app'); const m = S.me;
  S.themePref = m.tema === 'gelap' ? 'gelap' : 'terang'; applyTheme();
  buildNav(); S.hist = [];
  paintMe();
  $('#wkPill').innerHTML = ic('calendar', 's') + 'Minggu Epidemiologi ke-' + curWk().w;
  $$('[data-appname]').forEach(x => x.textContent = S.cfg.appName); applyBrand();
  S.route = ''; go('dash'); if (m.wajib) setTimeout(forcePw, 150);
  if (isDK()) setTimeout(() => { if (!S.admin) call('admin.get').then(r => { S.admin = r.data; }).catch(() => {}); }, 1500);
  paintDot();
}
ACT.logout = async () => { if (S.pending && !await confirmBox('Masih ada penyimpanan yang berjalan. Keluar sekarang?', 'Keluar', true)) return; call('auth.logout').catch(() => {}); Object.keys(localStorage || {}).forEach(k => { if (k.indexOf('draft_') === 0) LS.del(k); }); S.kasus = []; S.spes = []; sessionEnd(false); S.token = null; toast('Anda telah keluar.', '', 'Keluar', 1600); };
$('#topSearch').addEventListener('keydown', e => { if (e.key === 'Enter') { S.LL.q = e.target.value.trim(); S.LL.pg = 1; go('ll'); e.target.blur(); } });
ACT.bell = () => go('notif');
/* refresh latar belakang: tidak mengganggu formulir yang sedang diisi */
let _bg = false;
async function bgRefresh() {
  if (_bg || !S.token || document.hidden || S.pending > 0 || Date.now() - (S.lastBoot || 0) < 60000) return; _bg = true;
  try { await loadBoot(); S.det = {}; if (!(S.SK && skDirtyCount())) S.rk = {}; S._mv = null; paintMe(); if (['dash', 'll', 'info'].indexOf(S.route) >= 0) refreshView(); if (S.route === 'notif') { S.notif = null; ntLoad(); markRead(); } else paintDot(); } catch (e) { if (e && e.code === 'SESI') { /* ditangani call() */ } } _bg = false;
}
setInterval(bgRefresh, 90000); document.addEventListener('visibilitychange', () => { if (!document.hidden) bgRefresh(); });
window.addEventListener('beforeunload', e => { if (S.pending > 0 || (S.SK && S.SK.loaded && skDirtyCount())) { e.preventDefault(); e.returnValue = ''; } });
function fatal(msg) { $('#v-fatal').innerHTML = '<div class="auth"><div class="card" style="text-align:center">' + ic('alert-triangle') + '<h1 class="t" style="font-size:20px;margin:12px 0">Aplikasi belum dapat dibuka</h1><p class="mut mb16">' + esc(msg) + '</p><button class="btn p" onclick="location.reload()">Muat ulang</button></div></div>'; showView('fatal'); }
async function init() {
  S.hist = []; applyTheme(); S.token = LS.get('tok'); needChart().catch(() => {}); needLeaflet().catch(() => {});
  try {
    const pub = call('pub.init').then(r => { S.pub = r.data; S.cfg = Object.assign(S.cfg, r.data.cfg); S.M.wilayah = r.data.wilayah; S.minggu = r.data.minggu; S.today = S.today || todayS(); applyBrand(); });
    if (S.token) {
      const snap = SSN.get('snap'); let used = false;
      if (snap) { try { ingest(JSON.parse(snap)); used = true; enterApp(); } catch (e) { used = false; } }
      try { if (used) { await pub; loadBoot().then(() => { paintMe(); refreshView(); }).catch(e => { if (e && e.code === 'SESI') return; }); } else { await Promise.all([pub, loadBoot()]); enterApp(); } }
      catch (e) { if (e && e.code === 'SESI') { await pub.catch(() => {}); showView('pub'); } else throw e; }
    } else { await pub; showView('pub'); }
  } catch (e) { fatal(errMsg(e)); }
}
/* Upgrade: muat ulang, tren interaktif, pilihan AI, laporan PDF. Menimpa fungsi terkait saja. */
const AI_NM = { gemini: 'Google Gemini', anthropic: 'Claude (Anthropic)', groq: 'Groq', openrouter: 'OpenRouter' };
S.tr = { tipe: 'line' };
const _ingest = ingest;
ingest = function (d) { _ingest.apply(this, arguments); const K = d.kondisi || {}; S.mati = new Set(Object.keys(K).filter(c => K[c] === 'Meninggal')); S.kasus.forEach(k => k.Kondisi = K[k.Kode] || '-'); S.aiList = d.aiList || []; Object.assign(AI_NM, d.aiNama || {}); if (S.aiList.length) S.ai = true; };

function tren(R) {
  const harian = R.span <= 31, keys = [];
  if (harian) for (let i = 0; i < R.span; i++) keys.push(ymd(utc(S.D.d1) + i * DAY));
  else for (let e = epi(S.D.d1), i = 0; i < 60 && e.k <= epi(S.D.d2).k; i++, e = wkShift(e, 1)) keys.push(e.k);
  const grup = keys.map(k => R.list.filter(c => (harian ? (c._d || '').slice(0, 10) : c._w) === k));
  const mati = grup.map(g => g.filter(c => S.mati && S.mati.has(c.Kode)).length);
  return { grup, kasus: grup.map(g => g.length), mati, cfr: grup.map((g, i) => g.length ? +(mati[i] / g.length * 100).toFixed(1) : 0) };
}
function trenDraw() {
  const R = dData(), T = tren(R), bar = S.tr.tipe === 'bar', m = T.mati.reduce((a, b) => a + b, 0);
  const ds = (label, data, c, o) => Object.assign({ label, data, borderColor: c, backgroundColor: c + (bar ? 'cc' : '33'), fill: !bar, pointRadius: 4, pointHoverRadius: 7, pointBackgroundColor: c, tension: .3, borderWidth: 2 }, o);
  chart('dBar', { type: S.tr.tipe, data: { labels: R.labels, datasets: [ds('Kasus', T.kasus, '#008080'), ds('Kematian', T.mati, '#c0392b'), ds('CFR (%)', T.cfr, '#6a4fc3', { type: 'line', yAxisID: 'y1', fill: false })] },
    options: { interaction: { mode: 'index', intersect: false }, plugins: { legend: { display: true } }, scales: { y1: { position: 'right', beginAtZero: true, grid: { display: false } } },
      onClick: (e, el) => { if (!el.length) return; const i = el[0].index; $('#trInfo').innerHTML = '<b>' + esc(R.labels[i]) + '</b>: ' + T.kasus[i] + ' kasus, ' + T.mati[i] + ' kematian, CFR ' + T.cfr[i] + '%<br>' + T.grup[i].slice(0, 20).map(c => '<button class="chip" data-act="open" data-k="' + esc(c.Kode) + '">' + esc(c.Kode) + '</button>').join(' '); } } });
  $('#trSum').textContent = 'Kematian: ' + m + ' · CFR: ' + (R.a.total ? (m / R.a.total * 100).toFixed(1) : 0) + '% (dari isian "Kondisi akhir" pada PE). Klik titik/batang untuk rincian; klik legenda untuk menyembunyikan.';
  $('#trInfo').innerHTML = '';
}
const _dash = dashUpdate;
dashUpdate = function () {
  _dash(); const cv = $('#dBar'); if (!cv) return;
  if (!$('#trSum')) {
    const card = cv.closest('.card');
    card.querySelector('.ch').insertAdjacentHTML('beforeend', '<div class="chips"><button class="chip" data-act="trTipe" data-t="line">Garis area</button><button class="chip" data-act="trTipe" data-t="bar">Batang</button></div>');
    card.insertAdjacentHTML('beforeend', '<p class="hint mt8" id="trSum"></p><div id="trInfo"></div>');
    $('#aiOut').insertAdjacentHTML('beforebegin', '<div class="frow c2"><div class="fld"><label for="aiPil">Model AI</label><select class="sel" id="aiPil">' + (S.aiList || []).map(p => '<option value="' + p + '">' + AI_NM[p] + '</option>').join('') + '</select></div></div>');
    ['dKcB', 'dKlB'].forEach(id => $('#' + id).addEventListener('click', e => {
      const nama = id === 'dKcB' ? kecList() : kelList(S.D.kc), kunci = id === 'dKcB' ? 'kc' : 'kl';
      for (let el = e.target; el && el.id !== id; el = el.parentElement) {
        const hit = nama.map(n => n.value || n.Kelurahan || n.Kecamatan || n).filter(n => el.textContent.includes(n)).sort((a, b) => b.length - a.length);
        if (hit.length) { const s = $(kunci === 'kc' ? '#dKc' : '#dKl'); s.value = hit[0]; INP.df(s); return; }
      }
    }));
  }
  $$('[data-act=trTipe]').forEach(b => b.classList.toggle('on', b.dataset.t === S.tr.tipe));
  trenDraw();
};
_rv.dash = dashUpdate;
ACT.trTipe = t => { S.tr.tipe = t.dataset.t; dashUpdate(); };
const _page = PAGES.dash;
PAGES.dash = () => {
  _page();
  if (!$('#btnReload')) $('#pg-dash [data-act=dPdf]').insertAdjacentHTML('beforebegin', '<button class="btn" id="btnReload" data-act="dReload">↻ Muat Ulang Data</button>');
};
ACT.dReload = async t => {
  if (S.pending > 0) return toast('Tunggu penyimpanan selesai.', 'wn');
  t.disabled = true; t.textContent = 'Memuat…';
  try { await loadBoot(); S.det = {}; dashUpdate(); toast('Data diperbarui.'); } catch (e) { toast(errMsg(e), 'er'); }
  t.disabled = false; t.textContent = '↻ Muat Ulang Data';
};
ACT.aiRun = async t => {
  if (!S.ai) return toast('Analisis AI belum diaktifkan.', 'wn');
  const R = dData(); if (!R.a.total) return toast('Tidak ada kasus pada filter ini.', 'wn');
  const sig = JSON.stringify(R.f), lama = t.innerHTML; t.disabled = true; t.innerHTML = '<span class="spin s"></span> Menganalisis…';
  try { const r = await call('ai.analisis', { ringkas: aiPayload(R), penyedia: $('#aiPil').value }); S.D.ai = { sig, teks: r.data.teks, model: r.data.model }; aiPaint(); }
  catch (e) { $('#aiOut').innerHTML = '<div class="banner er">' + esc(errMsg(e)) + '</div>'; }
  t.disabled = false; t.innerHTML = lama;
};
aiCard = () => { setTimeout(pasangAI, 0); return '<div class="card" style="grid-column:1/-1"><div class="ch"><div><h3>Penyedia AI</h3><small>Urutan = prioritas. Bila satu gagal, penyedia berikutnya dipakai.</small></div></div><div id="aiSetupBox"></div></div>'; };
function pasangAI() {
  const el = $('#aiSetupBox'); if (!el || el.dataset.ok) return; el.dataset.ok = '1';
  AiSetup.pasang(el, {
    api: (a, d) => call(a, d || {}).catch(e => ({ success: false, message: errMsg(e) })),
    toast: (m, t) => toast(m, t === 'bad' ? 'er' : t === 'warn' ? 'wn' : ''),
    saatBerubah: () => { S.lastBoot = 0; loadBoot().then(() => { $('#pg-dash').dataset.b = ''; }).catch(() => {}); }
  });
}

/* Superadmin, hak akses, log aktivitas */
MENU.push(['akses', 'Hak Akses', 'settings', ['Dinkes']], ['log', 'Log Aktivitas', 'activity', ['Dinkes']], ['migrasi', 'Migrasi Data', 'upload', ['Dinkes']]);
const bolehMenu = id => (id === 'akses' || id === 'log' || id === 'migrasi') ? !!S.superadmin : (S.akses || {})[id === 'detail' ? 'll' : id] !== 'tidak' || id === 'detail' || id === 'll';
const _nav = buildNav;
buildNav = function () { _nav(); MENU.forEach(m => { const b = $('#nv-' + m[0]); if (b && !bolehMenu(m[0])) b.remove(); }); };
const _go = go;
go = function (id) { if (S.me && !bolehMenu(id)) return toast('Menu ini tidak tersedia untuk akun Anda.', 'wn', 'Akses ditolak'); return _go.apply(this, arguments); };
const _ingestAkses = ingest;
ingest = function (d) { S.superadmin = !!d.superadmin; S.akses = d.akses || {}; _ingestAkses.apply(this, arguments); if (S.me && $('#nav').children.length) buildNav(); };

PAGES.akses = async () => {
  const el = $('#pg-akses'); el.innerHTML = '<div class="card">Memuat…</div>';
  try {
    const r = (await call('akses.get', {})).data;
    el.innerHTML = '<div class="card"><div class="ch"><div><h3>Hak Akses per Peran</h3><small>Hanya membatasi hak bawaan peran; tidak menambah hak. Superadmin tidak bisa dibatasi.</small></div></div><div style="overflow-x:auto"><table style="width:100%"><thead><tr><th align="left">Fitur</th>' + r.peran.map(p => '<th>' + p + '</th>').join('') + '</tr></thead><tbody>' +
      Object.keys(r.fitur).map(f => '<tr><td>' + esc(r.fitur[f]) + '</td>' + r.peran.map(p => '<td><select class="sel" data-p="' + p + '" data-f="' + f + '">' + [['', 'Bawaan peran'], ['baca', 'Lihat saja'], ['tidak', 'Tidak']].map(o => '<option value="' + o[0] + '"' + (((r.akses[p] || {})[f] || '') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></td>').join('') + '</tr>').join('') +
      '</tbody></table></div><button class="btn p mt8" data-act="aksesSimpan">Simpan hak akses</button></div>';
  } catch (e) { el.innerHTML = '<div class="banner er">' + esc(errMsg(e)) + '</div>'; }
};
ACT.aksesSimpan = async () => {
  const akses = {}; $$('#pg-akses select').forEach(s => { (akses[s.dataset.p] = akses[s.dataset.p] || {})[s.dataset.f] = s.value; });
  try { await call('akses.simpan', { akses }); toast('Hak akses tersimpan.'); } catch (e) { toast(errMsg(e), 'er'); }
};

const grid = 'display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin-bottom:12px';
const kartu = (judul, angka, ket, persen) => '<div class="card"><small>' + judul + '</small><h2>' + angka + '</h2>' + (persen == null ? '' : '<div style="height:6px;border-radius:3px;background:#8884"><div style="height:6px;border-radius:3px;width:' + Math.min(100, Math.max(1, persen)) + '%;background:' + (persen > 80 ? '#c0392b' : '#1f9d6b') + '"></div></div>') + '<small>' + ket + '</small></div>';
const mb = b => b >= 1073741824 ? (b / 1073741824).toFixed(1) + ' GB' : (b / 1048576).toFixed(1) + ' MB';
PAGES.log = () => {
  $('#pg-log').innerHTML = '<div id="logStat"></div>' + logKosongCard() + '<div class="card"><div class="frow c2"><input class="inp" id="logCari" placeholder="Cari email atau aktivitas…"><input class="inp" type="date" id="logDari" aria-label="Dari"><input class="inp" type="date" id="logSampai" aria-label="Sampai"><button class="btn p" data-act="logMuat">Terapkan</button></div><div id="logTb" style="overflow-x:auto"></div></div>';
  ACT.logMuat();
};
ACT.logMuat = async () => {
  $('#logTb').innerHTML = 'Memuat…';
  try {
    const r = (await call('log.get', { cari: $('#logCari').value, dari: $('#logDari').value, sampai: $('#logSampai').value })).data, p = r.sel / 1e7 * 100;
    $('#logStat').innerHTML = '<div style="' + grid + '">' + kartu('LOG AKTIF', nf(r.total), 'Semua catatan') + kartu('HARI INI', nf(r.hariIni), 'Aktivitas') + kartu('PENGGUNA AKTIF HARI INI', nf(r.aktif), 'Akun yang mengubah data atau masuk') + kartu('PALING SERING', esc(r.sering), 'Aktivitas') + '</div><div style="' + grid + '">' +
      kartu('Database (Google Sheets)', p.toFixed(1) + '%', nf(r.sel) + ' dari 10.000.000 sel · ' + nf(r.baris) + ' baris data', p) +
      (r.drive ? kartu('Google Drive', mb(r.drive[0]), 'dari ' + mb(r.drive[1]), r.drive[0] / r.drive[1] * 100) : '') +
      (r.email == null ? '' : kartu('Kuota Email', nf(r.email), 'Sisa penerima hari ini')) + '</div><details class="card"><summary>Detail tabel</summary>' + r.tabel.map(t => '<div>' + esc(t[0]) + ': ' + nf(t[1]) + ' baris, ' + nf(t[2]) + ' sel</div>').join('') + '</details>';
    $('#logTb').innerHTML = '<table style="width:100%"><thead><tr><th align="left">Waktu</th><th align="left">Pengguna</th><th align="left">Peran</th><th align="left">Aktivitas</th></tr></thead><tbody>' + r.rows.map(x => '<tr>' + x.map(v => '<td>' + esc(v) + '</td>').join('') + '</tr>').join('') + '</tbody></table><small>Menampilkan maksimal 200 baris terbaru.</small>';
  } catch (e) { $('#logTb').innerHTML = '<div class="banner er">' + esc(errMsg(e)) + '</div>'; }
};

/* ===== Pemeliharaan log & migrasi data (khusus Superadmin) ===== */
function logKosongCard() {
  return '<div class="card" style="margin-bottom:12px"><div class="ch"><div><h3>Kosongkan Log &amp; Rapikan Database</h3><small>Log yang menumpuk memperbesar jumlah sel Google Sheets sehingga aplikasi melambat. Pilih berapa log yang dipertahankan.</small></div></div>' +
    '<div class="frow c2"><div class="fld"><label for="lkMode">Yang dihapus</label><select class="sel" id="lkMode" data-in="lkMode"><option value="lama">Log lebih lama dari jumlah hari di samping</option><option value="semua">Semua log</option></select></div><div class="fld"><label for="lkHari">Pertahankan log (hari terakhir)</label><input class="inp" type="number" id="lkHari" min="1" max="3650" value="30"></div></div>' +
    '<label class="row" style="gap:8px"><input type="checkbox" id="lkArsip" checked> Arsipkan dulu ke Google Drive (disarankan; bila arsip gagal, log tidak dihapus)</label>' +
    '<label class="row" style="gap:8px"><input type="checkbox" id="lkRapi" checked> Rapikan baris &amp; kolom kosong berlebih di seluruh database (isi data tidak berubah)</label>' +
    '<div class="hint mt8" id="lkOut" aria-live="polite"></div><div class="row" style="justify-content:flex-end"><button class="btn al" data-act="logKosong">Kosongkan Log</button></div></div>';
}
INP.lkMode = t => { const h = $('#lkHari'); if (h) h.disabled = t.value === 'semua'; };
ACT.logKosong = async t => {
  const mode = $('#lkMode').value, hari = Math.max(1, +$('#lkHari').value || 30), arsip = $('#lkArsip').checked, rapikan = $('#lkRapi').checked;
  const msg = mode === 'semua' ? 'Hapus SEMUA catatan log aktivitas?' : 'Hapus log yang lebih lama dari ' + hari + ' hari?';
  if (!await confirmBox(msg + (arsip ? ' Salinannya diarsipkan ke Google Drive lebih dulu.' : ' Tanpa arsip, log tidak dapat dikembalikan.'), 'Kosongkan', true)) return;
  const old = t.innerHTML; t.disabled = true; t.innerHTML = '<span class="spin s"></span> Memproses…';
  try {
    const r = (await call('log.kosongkan', { mode, hari, arsip, rapikan })).data;
    $('#lkOut').innerHTML = esc(nf(r.dihapus) + ' baris dihapus, ' + nf(r.sisa) + ' tersisa.') + (r.rapikan ? esc(' Jumlah sel database: ' + nf(r.rapikan.sebelum) + ' → ' + nf(r.rapikan.sesudah) + '.') : '') + (r.url ? ' <a href="' + esc(r.url) + '" target="_blank" rel="noopener">Buka arsip log</a>' : '');
    toast('Log dikosongkan.', '', 'Log'); ACT.logMuat();
  } catch (e) { $('#lkOut').textContent = errMsg(e); toast(errMsg(e), 'er', 'Gagal mengosongkan log'); }
  t.disabled = false; t.innerHTML = old;
};

const MIG_UI = [['Faskes', 'Faskes (Puskesmas/RS/Lab)', 1], ['Wilayah', 'Wilayah (kecamatan & kelurahan)', 1], ['Penyakit', 'Daftar penyakit', 1], ['Form_Template', 'Templat formulir PE', 1], ['Wilayah_Kerja', 'Wilayah kerja faskes', 1], ['Users', 'Pengguna (tanpa Superadmin)', 1], ['Foto_Profil', 'Foto profil', 1], ['Kop_Surat', 'Kop surat per akun', 1], ['Pengaturan', 'Pengaturan tampilan', 1], ['Konten_Info', 'Pusat Informasi', 1], ['Kasus', 'Kasus (linelist)', 1], ['Investigasi_Jawaban', 'Jawaban formulir PE', 1], ['Spesimen_Lab', 'Spesimen & hasil lab', 1], ['Rekap_SKDR', 'Rekap SKDR mingguan', 1], ['Riwayat_Perubahan', 'Riwayat perubahan kasus', 1], ['Notifikasi_Log', 'Log notifikasi (tidak dikirim ulang)', 0], ['Log_Aktivitas', 'Log aktivitas', 0]];
PAGES.migrasi = () => {
  const el = $('#pg-migrasi'); if (el.dataset.b) return; el.dataset.b = 1;
  el.innerHTML = '<div class="card"><div class="ch"><div><h3>Impor Data dari Aplikasi Lama</h3><small>Spreadsheet lama hanya DIBACA, tidak diubah. Aman diulang: data yang sudah ada tidak dobel, dan baris hanya diperbarui bila di aplikasi lama lebih baru (delta sync).</small></div></div>' +
    '<ul class="hint" style="margin:0 0 12px 18px"><li>Gunakan akun Google yang sama dengan pemilik aplikasi lama.</li><li>Sesi tidak ikut pindah: pengguna cukup masuk ulang dengan sandi lama.</li><li>Akun Superadmin, kunci API (AI/WhatsApp) dan pengaturan hak akses tidak ikut; isi ulang di aplikasi ini.</li><li>Urutan aman: <b>Pindai</b> → cek hasil → <b>Jalankan Import</b> → cek data → ulangi Import tepat sebelum beralih (delta).</li></ul>' +
    '<div class="fld"><label for="mgSrc">URL atau ID spreadsheet aplikasi LAMA</label><input class="inp" id="mgSrc" autocomplete="off" placeholder="https://docs.google.com/spreadsheets/d/…"></div>' +
    '<div class="fld"><label>Data yang diimpor</label><div class="stack" style="gap:6px">' + MIG_UI.map(x => '<label class="row" style="gap:8px"><input type="checkbox" class="mgSh" value="' + x[0] + '"' + (x[2] ? ' checked' : '') + '> ' + esc(x[1]) + '</label>').join('') + '</div><div class="hint">Data besar (puluhan ribu baris)? Impor bertahap: pilih beberapa data per kali jalan (batas waktu Apps Script 6 menit).</div></div>' +
    '<label class="row" style="gap:8px"><input type="checkbox" id="mgTimpa"> Timpa data master &amp; konten yang sudah ada (Faskes, Wilayah, Penyakit, Templat, Foto, Kop, Info). Aktifkan bila aplikasi ini masih berisi data awal bawaan.</label>' +
    '<div class="row mt8" style="justify-content:flex-end"><button class="btn" data-act="mgJalan" data-dry="1">Pindai (tanpa menulis)</button><button class="btn p" data-act="mgJalan" data-dry="0">Jalankan Import</button></div></div><div id="mgOut" class="mt16" aria-live="polite"></div>';
};
ACT.mgJalan = async t => {
  const dry = t.dataset.dry === '1', sumber = $('#mgSrc').value.trim(), sheets = $$('.mgSh').filter(c => c.checked).map(c => c.value), timpa = $('#mgTimpa').checked, out = $('#mgOut');
  if (!sumber) return toast('Tempel URL atau ID spreadsheet aplikasi lama.', 'wn', 'Migrasi');
  if (!sheets.length) return toast('Pilih minimal satu data.', 'wn', 'Migrasi');
  if (!dry && !await confirmBox('Jalankan import sekarang? Pastikan spreadsheet aplikasi ini sudah dicadangkan dan Pindai sudah dicek.', 'Jalankan')) return;
  const old = t.innerHTML; $$('[data-act=mgJalan]').forEach(b => b.disabled = true); t.innerHTML = '<span class="spin s"></span> ' + (dry ? 'Memindai…' : 'Mengimpor…');
  out.innerHTML = '<div class="skel" style="height:120px"></div>';
  try {
    const r = (await call(dry ? 'migrasi.pindai' : 'migrasi.jalan', { sumber, sheets, timpa })).data, nama = {}; MIG_UI.forEach(x => nama[x[0]] = x[1]);
    out.innerHTML = '<div class="card"><div class="ch"><div><h3>' + (dry ? 'Hasil Pindai (belum ada yang ditulis)' : 'Hasil Import') + '</h3><small>Sumber: ' + esc(r.sumber.nama) + '</small></div></div><div style="overflow-x:auto"><table style="width:100%"><thead><tr><th align="left">Data</th><th align="right">Di app lama</th><th align="right">Ditambah</th><th align="right">Diperbarui</th><th align="right">Dilewati</th></tr></thead><tbody>' +
      Object.keys(r.laporan).map(k => { const x = r.laporan[k]; return '<tr><td>' + esc(nama[k] || k) + (x.catatan ? ' <small>(' + esc(x.catatan) + ')</small>' : '') + '</td><td align="right">' + nf(x.sumber) + '</td><td align="right">' + nf(x.inserted) + '</td><td align="right">' + nf(x.updated) + '</td><td align="right">' + nf(x.skipped) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      (r.peringatan.length ? '<div class="banner mt8">' + ic('alert-triangle', 's') + '<div><b>Perhatian</b><ul style="margin:4px 0 0 18px">' + r.peringatan.map(w => '<li>' + esc(w) + '</li>').join('') + '</ul></div></div>' : '') + '</div>';
    if (!dry) { toast('Import selesai.', '', 'Migrasi'); S.lastBoot = 0; loadBoot().then(() => { $('#pg-dash').dataset.b = ''; }).catch(() => {}); }
  } catch (e) { out.innerHTML = '<div class="banner er">' + ic('alert-triangle', 's') + esc(errMsg(e)) + '</div>'; }
  $$('[data-act=mgJalan]').forEach(b => b.disabled = false); t.innerHTML = old;
};
/* Uji kirim notifikasi */
const _ntCard = ntCard;
ntCard = function () {
  return _ntCard.apply(this, arguments) + '<div class="card"><div class="ch"><div><h3>Uji Kirim</h3><small>Pastikan email dan WhatsApp benar-benar sampai.</small></div></div><div class="frow c2"><select class="sel" id="ujiCh"><option>Email</option><option>WhatsApp</option></select><input class="inp" id="ujiTo" placeholder="email atau nomor 08…"></div><button class="btn p mt8" data-act="notifUji">Kirim uji</button></div>';
};
ACT.notifUji = async t => {
  t.disabled = true;
  try { await call('notif.uji', { saluran: $('#ujiCh').value, tujuan: $('#ujiTo').value }); toast('Pesan uji terkirim.'); } catch (e) { toast(errMsg(e), 'er'); }
  t.disabled = false;
};
/* Keluar otomatis setelah 2 jam tanpa aktivitas (diperiksa juga di server) */
(() => {
  const BATAS = 2 * 3600e3; let kirim = 0, keluar = false;
  const baca = () => { try { return +localStorage.getItem('akt') || 0; } catch (e) { return S.akt || 0; } };
  const tulis = v => { S.akt = v; try { localStorage.setItem('akt', v); } catch (e) {} };
  const cek = () => {
    if (!S.me || !S.token) { keluar = false; tulis(Date.now()); return false; }
    if (!keluar && baca() && Date.now() - baca() > BATAS) { keluar = true; toast('Tidak ada aktivitas selama 2 jam. Silakan masuk kembali.', 'wn', 'Sesi berakhir'); ACT.logout(); }
    return !keluar;
  };
  const gerak = () => {
    if (!cek()) return; const n = Date.now(); tulis(n);
    if (n - kirim > 300000) { kirim = n; call('auth.aktif', { _t: S.token }).catch(() => {}); }
  };
  ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart'].forEach(e => addEventListener(e, gerak, { passive: true, capture: true }));
  setInterval(cek, 30000);
})();
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

/* Tombol Sign in with Google pada halaman masuk */
(() => {
  let cid = null;
  const pasang = async () => {
    const f = document.getElementById('lgForm');
    if (!f || document.getElementById('gsi') || !window.google || !google.accounts) return;
    const box = document.createElement('div'); box.id = 'gsi'; f.parentNode.insertBefore(box, f);
    try { cid = cid || (await call('auth.config', {})).data.clientId; } catch (e) { box.textContent = errMsg(e); return; }
    if (!cid) { box.textContent = 'Google Sign-In belum dikonfigurasi admin.'; return; }
    google.accounts.id.initialize({ client_id: cid, callback: r => {
      S.gid = r.credential;
      try { const p = JSON.parse(atob(r.credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); const e = document.getElementById('lgE'); e.value = p.email; e.readOnly = true; document.getElementById('lgP').focus(); } catch (x) {}
    } });
    google.accounts.id.renderButton(box, { theme: 'outline', size: 'large', text: 'signin_with', locale: 'id' });
  };
  setInterval(pasang, 500);
})();
