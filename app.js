/* StreamDeck IPTV — iPhone web app */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const IC = {
  tv: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 3l4 3 4-3"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>',
  starf: '<path fill="currentColor" d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2.5 12h3M18.5 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3"/>',
  up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  more: '<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>',
  vol: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  mute: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  pip: '<rect x="3" y="5" width="18" height="14" rx="2"/><rect x="12" y="11" width="7" height="6" rx="1" fill="currentColor"/>',
  air: '<path d="M6 17H4.5A1.5 1.5 0 0 1 3 15.5v-9A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v9a1.5 1.5 0 0 1-1.5 1.5H18"/><path d="M12 14l5 6H7z"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', reload: '<path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v4.5h-4.5"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  max: '<rect x="4" y="4" width="16" height="16" rx="2"/>', expand: '<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
};
const icon = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[n] || ''}</svg>`;

const DEFAULT_PLAYLIST = { name: 'Working Hindi', src: 'https://gist.githubusercontent.com/nitesh711/37d1e0267bf0b87dba9bcc29f6c7b48b/raw/def8c560d5321719adaae7bebc82d204b5001f1c/working_hindi.m3u' };
const LAYOUTS = { '1': 1, '2': 2, '4': 4 };
const ROW_H = 64;
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// ---------- storage ----------
const store = {
  get(k, d) { try { const v = localStorage.getItem('sd.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('sd.' + k, JSON.stringify(v)); return true; } catch { return false; } },
};
const S = {
  playlists: store.get('playlists', []), favs: new Set(store.get('favs', [])), recents: store.get('recents', []),
  settings: Object.assign({ autoReconnect: true, retries: 3, fit: 'contain', audioFollows: true }, store.get('settings', {})),
  channels: [], byUrl: new Map(), list: [], status: new Map(),
  view: 'all', group: '*', q: '', layout: '1', active: 0, tiles: [],
};
// playlist text is cached separately so a too-big playlist can't break the rest of the saved data
const cacheKey = id => 'cache.' + id;
function savePlaylists() { store.set('playlists', S.playlists.map(({ count, text, ...p }) => p)); }
function saveSession() { store.set('session', { layout: S.layout, active: S.active, tiles: S.tiles.map(t => t.ch ? t.ch.url : null) }); }

// ---------- ui helpers ----------
function toast(m, bad) { const t = document.createElement('div'); t.className = 'toast' + (bad ? ' bad' : ''); t.textContent = m; $('#toasts').appendChild(t); setTimeout(() => t.remove(), 3000); }
let osdT; function osd(t, ms = 1100) { const o = $('#osd'); o.textContent = t; o.hidden = false; clearTimeout(osdT); osdT = setTimeout(() => o.hidden = true, ms); }
function logoHTML(c) {
  const l = esc(((c && c.name) || '?').trim().charAt(0).toUpperCase() || '?');
  return c && c.logo ? `<span class="logo"><img src="${esc(c.logo)}" alt="" loading="lazy" referrerpolicy="no-referrer" data-l="${l}"></span>` : `<span class="logo">${l}</span>`;
}
document.addEventListener('error', e => { const i = e.target; if (i.tagName === 'IMG' && i.dataset.l !== undefined) i.parentNode.textContent = i.dataset.l; }, true);
for (const el of $$('[data-i]')) el.outerHTML = icon(el.dataset.i);
$('#sIcon').outerHTML = icon('search');
$('#bPrev').innerHTML = icon('up'); $('#bNext').innerHTML = icon('down'); $('#bLayout').innerHTML = icon('grid'); $('#bMore').innerHTML = icon('more');
async function copy(t) { try { await navigator.clipboard.writeText(t); toast('Copied'); } catch { toast('Copy failed', true); } }
const vlcLink = url => 'vlc-x-callback://x-callback-url/stream?url=' + encodeURIComponent(url);
function openVLC(c) { location.href = vlcLink(c.url); }

// ---------- playlists ----------
async function fetchText(url) {
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 30000);
  try { const r = await fetch(url, { signal: ctrl.signal, cache: 'no-store' }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.text(); }
  catch (e) { throw new Error(e.name === 'AbortError' ? 'Timed out' : /Failed to fetch|Load failed|NetworkError/i.test(e.message) ? 'The server blocked the request. Download the file and use "From file" instead.' : e.message); }
  finally { clearTimeout(t); }
}
function rebuild() {
  const all = [];
  for (const p of S.playlists) {
    if (p.disabled) continue;
    const txt = p.text || store.get(cacheKey(p.id), '');
    const { channels } = parseM3U(txt, p.id); p.count = channels.length;
    for (const c of channels) all.push(c);
  }
  all.forEach((c, i) => c.n = i + 1);
  S.channels = all; S.byUrl = new Map(); for (const c of all) if (!S.byUrl.has(c.url)) S.byUrl.set(c.url, c);
  refresh();
}
async function refreshPlaylist(p, quiet) {
  try {
    const txt = await fetchText(p.src);
    if (!/#EXTINF|^https?:\/\//m.test(txt)) throw new Error('Not an M3U playlist');
    p.text = txt; p.updated = Date.now(); p.error = '';
    store.set(cacheKey(p.id), txt); savePlaylists(); rebuild();
    if (!quiet) toast(`${p.name}: ${p.count} channels`);
    return true;
  } catch (e) { p.error = e.message; savePlaylists(); toast(`${p.name}: ${e.message}`, true); return false; }
}
function addPlaylistText(name, text, type, src) {
  const n = parseM3U(text, 'x').channels.length;
  if (!n) { toast('No channels found in that playlist', true); return false; }
  const p = { id: Math.random().toString(36).slice(2, 9), type, src: src || '', name, updated: Date.now() };
  p.text = text; store.set(cacheKey(p.id), text);
  S.playlists.push(p); savePlaylists(); rebuild(); toast(`${name}: ${n} channels`);
  return true;
}

// ---------- list ----------
function base() {
  let a = S.channels;
  if (S.view === 'fav') a = a.filter(c => S.favs.has(c.url));
  if (S.view === 'recent') { const pos = new Map(S.recents.map((u, i) => [u, i])); a = a.filter(c => pos.has(c.url)).sort((x, y) => pos.get(x.url) - pos.get(y.url)); }
  return a;
}
function refresh() {
  const b = base(), counts = new Map();
  for (const c of b) counts.set(c.group, (counts.get(c.group) || 0) + 1);
  if (S.group !== '*' && !counts.has(S.group)) S.group = '*';
  const groups = [...counts.keys()].sort((x, y) => x.localeCompare(y));
  $('#chips').innerHTML = `<button class="chip ${S.group === '*' ? 'on' : ''}" data-g="*">All<small>${b.length}</small></button>` +
    groups.map(g => `<button class="chip ${S.group === g ? 'on' : ''}" data-g="${esc(g)}">${esc(g)}<small>${counts.get(g)}</small></button>`).join('');
  const q = S.q.trim().toLowerCase();
  S.list = b.filter(c => (S.group === '*' || c.group === S.group) && (!q || c.name.toLowerCase().includes(q) || c.group.toLowerCase().includes(q) || String(c.n) === q));
  $('#count').textContent = `${S.list.length.toLocaleString()} channel${S.list.length === 1 ? '' : 's'}`;
  rows(true);
}
const vlist = $('#vlist'), vspace = $('#vspace'); let range = '';
function rows(force) {
  const n = S.list.length; vspace.style.height = Math.max(n * ROW_H + 10, 1) + 'px';
  if (!n) {
    range = '';
    vspace.innerHTML = `<div class="empty">${!S.channels.length ? 'No channels yet.<br>Open <b>Playlists</b> to add one.' : S.view === 'fav' ? 'No favourites yet.<br>Tap the star on any channel.' : S.view === 'recent' ? 'Channels you watch show up here.' : 'No channels match.'}</div>`;
    return;
  }
  const top = vlist.scrollTop, h = vlist.clientHeight || 500;
  const a = Math.max(0, Math.floor(top / ROW_H) - 6), z = Math.min(n, Math.ceil((top + h) / ROW_H) + 6);
  if (!force && range === a + ':' + z) return; range = a + ':' + z;
  const on = new Map(); S.tiles.forEach((t, i) => { if (t.ch && i < LAYOUTS[S.layout]) on.set(t.ch.url, i + 1); });
  const act = S.tiles[S.active] && S.tiles[S.active].ch && S.tiles[S.active].ch.url;
  let h2 = '';
  for (let i = a; i < z; i++) {
    const c = S.list[i], st = S.status.get(c.url) || '', f = S.favs.has(c.url), p = on.get(c.url);
    h2 += `<div class="row${c.url === act ? ' playing' : ''}" style="top:${i * ROW_H + 4}px" data-i="${i}">
      <span class="num">${c.n}</span>${logoHTML(c)}<div class="rmeta"><div class="rn">${esc(c.name)}</div><div class="rs">${esc(c.group)}</div></div>
      ${p && LAYOUTS[S.layout] > 1 ? `<span class="tag">${p}</span>` : ''}<span class="dot ${st}"></span>
      <button class="fav${f ? ' f' : ''}" data-fav="${i}" aria-label="Favourite">${icon(f ? 'starf' : 'star')}</button></div>`;
  }
  vspace.innerHTML = h2;
}
vlist.addEventListener('scroll', () => rows(false), { passive: true });
new ResizeObserver(() => rows(true)).observe(vlist);
function toggleFav(c) {
  S.favs.has(c.url) ? S.favs.delete(c.url) : S.favs.add(c.url);
  store.set('favs', [...S.favs]); S.view === 'fav' ? refresh() : rows(true);
}
vspace.addEventListener('click', e => {
  const fb = e.target.closest('[data-fav]'); if (fb) { toggleFav(S.list[+fb.dataset.fav]); return; }
  const r = e.target.closest('.row'); if (r) S.tiles[S.active].play(S.list[+r.dataset.i]);
});
// long-press a channel: choose screen / favourite / VLC
let lpT;
vspace.addEventListener('touchstart', e => { const r = e.target.closest('.row'); if (!r) return; lpT = setTimeout(() => { lpT = null; channelSheet(S.list[+r.dataset.i]); }, 550); }, { passive: true });
['touchend', 'touchmove', 'touchcancel'].forEach(ev => vspace.addEventListener(ev, () => clearTimeout(lpT), { passive: true }));
vspace.addEventListener('contextmenu', e => { const r = e.target.closest('.row'); if (r) { e.preventDefault(); channelSheet(S.list[+r.dataset.i]); } });
$('#chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; S.group = b.dataset.g; vlist.scrollTop = 0; refresh(); });
let qT; $('#q').addEventListener('input', e => { clearTimeout(qT); qT = setTimeout(() => { S.q = e.target.value; vlist.scrollTop = 0; refresh(); }, 120); });
$('#q').addEventListener('keydown', e => { if (e.key === 'Enter') { e.target.blur(); if (S.list[0]) S.tiles[S.active].play(S.list[0]); } });

// ---------- player ----------
let hlsLoading = null, mpegtsLoading = null;
const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
const needHls = () => window.Hls ? Promise.resolve() : (hlsLoading = hlsLoading || loadScript('vendor/hls.min.js'));
const needMpegts = () => window.mpegts ? Promise.resolve() : (mpegtsLoading = mpegtsLoading || loadScript('vendor/mpegts.js'));
function kind(url) {
  const u = url.toLowerCase().split('?')[0];
  if (/m3u8/.test(url.toLowerCase()) || /\.m3u$/.test(u)) return 'hls';
  if (/\.flv$/.test(u)) return 'flv';
  if (/\.(mp4|webm|mov|mp3|aac|m4a)$/.test(u)) return 'file';
  if (/\.ts$/.test(u) || /\/live\/[^/]+\/[^/]+\/\d+$/.test(u) || /:\d+\/[^/]+\/[^/]+\/\d+$/.test(u)) return 'ts';
  return 'hls';
}
const nativeHls = document.createElement('video').canPlayType('application/vnd.apple.mpegurl') !== '';

class Tile {
  constructor(i) {
    this.i = i; this.ch = null; this.prev = null; this.tok = 0; this.retries = 0;
    const el = this.el = document.createElement('div'); el.className = 'tile';
    el.innerHTML = `<video playsinline webkit-playsinline x-webkit-airplay="allow" preload="none"></video><div class="tov"></div><span class="tnum">${i + 1}</span><span class="tname"></span><span class="mi">${icon('mute')}</span>
      <div class="tctl"><button data-a="mute" aria-label="Mute">${icon('vol')}</button><button data-a="pip" aria-label="Picture in picture">${icon('pip')}</button><button data-a="fs" aria-label="Fullscreen">${icon('full')}</button></div>`;
    this.v = $('video', el); this.ov = $('.tov', el); this.userMuted = false;
    this.v.muted = true;
    this.overlayIdle();
    this.v.addEventListener('playing', () => this.ok());
    this.v.addEventListener('waiting', () => { if (this.started) this.overlay('load', 'Buffering…'); });
    this.v.addEventListener('canplay', () => { if (this.started) this.overlay('hide'); });
    this.v.addEventListener('timeupdate', () => { this.lastProg = Date.now(); });
    this.v.addEventListener('error', () => { if (this.engine === 'native' && this.ch) this.failed(this.v.error && this.v.error.code === 4 ? 'This stream format isn’t supported on iPhone' : 'The stream could not be loaded'); });
    // tap = select + show controls; double tap = full screen view; vertical swipe = change channel
    let tapT = 0, sy = 0, sx = 0, st = 0;
    el.addEventListener('touchstart', e => { sy = e.touches[0].clientY; sx = e.touches[0].clientX; st = Date.now(); }, { passive: true });
    el.addEventListener('touchend', e => {
      const dy = e.changedTouches[0].clientY - sy, dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx) * 1.5 && Date.now() - st < 600 && !e.target.closest('button')) { setActive(this.i); step(dy < 0 ? 1 : -1); }
    }, { passive: true });
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-a]');
      if (b) { this.action(b.dataset.a); return; }
      setActive(this.i);
      if (this.needTap) { this.needTap = false; this.v.play().catch(() => {}); this.overlay('hide'); }
      const now = Date.now(); if (now - tapT < 300) { theater(); tapT = 0; return; } tapT = now;
      el.classList.add('show'); clearTimeout(this.showT); this.showT = setTimeout(() => el.classList.remove('show'), 3000);
    });
  }
  overlayIdle() { this.overlay('msg', `Screen ${this.i + 1}`, 'Tap a channel below'); }
  overlay(k, t = '', m = '') {
    const o = this.ov;
    if (k === 'hide') { o.hidden = true; return; }
    o.hidden = false; o.className = 'tov' + (k === 'err' ? ' err' : '');
    o.innerHTML = `<div>${k === 'load' ? '<div class="spin"></div>' : ''}<b>${esc(t)}</b>${esc(m)}${k === 'err' ? `<div class="acts"><button class="btn pri" data-a="retry">${icon('reload')} Retry</button><button class="btn" data-a="next">Next</button><button class="btn" data-a="vlc">${icon('ext')} VLC</button></div>` : ''}</div>`;
  }
  action(a) {
    const v = this.v;
    if (a === 'mute') { this.userMuted = !this.userMuted; audio(); }
    if (a === 'pip') pip(this);
    if (a === 'fs') fullscreen(this);
    if (a === 'retry') this.reload();
    if (a === 'next') { setActive(this.i); step(1); }
    if (a === 'vlc' && this.ch) openVLC(this.ch);
  }
  destroy() {
    clearTimeout(this.startT); clearTimeout(this.retryT);
    if (this.hls) { try { this.hls.destroy(); } catch {} this.hls = null; }
    if (this.mp) { try { this.mp.unload(); this.mp.detachMediaElement(); this.mp.destroy(); } catch {} this.mp = null; }
    this.v.removeAttribute('src'); try { this.v.load(); } catch {}
  }
  stop(clear) { this.tok++; this.destroy(); this.started = false; if (clear) { this.ch = null; $('.tname', this.el).textContent = ''; this.overlayIdle(); } rows(true); nowBar(); }
  // Must start synchronously from the tap so iPhone lets it play with sound
  play(c, retry) {
    if (!c) return;
    if (!retry) { if (this.ch && this.ch.url !== c.url) this.prev = this.ch; this.retries = 0; this.hadPlayed = false; addRecent(c); }
    this.ch = c; this.started = false; this.needTap = false; this.firstErr = '';
    const tok = ++this.tok; this.destroy();
    $('.tname', this.el).textContent = c.name;
    this.overlay('load', retry ? `Reconnecting… (${this.retries}/${S.settings.retries})` : 'Tuning in…', c.name);
    const k = kind(c.url);
    this.engines = k === 'hls' ? (nativeHls ? ['native', 'hls'] : ['hls', 'native']) : k === 'ts' ? ['ts', 'native'] : k === 'flv' ? ['flv'] : ['native'];
    audio(); this.next(tok); rows(true); nowBar(); saveSession();
  }
  next(tok) {
    if (tok !== this.tok) return;
    const eng = this.engines.shift();
    if (!eng) return this.giveUp(this.firstErr || 'No player could open this stream');
    this.destroy(); this.engine = eng;
    const v = this.v, url = this.ch.url;
    this.startT = setTimeout(() => this.failed('No picture after 20 seconds'), 20000);
    if (eng === 'native') { v.src = url; this.tryPlay(); return; }
    if (eng === 'hls') {
      needHls().then(() => {
        if (tok !== this.tok) return;
        if (!Hls.isSupported()) return this.failed('HLS isn’t supported here');
        const h = this.hls = new Hls({ enableWorker: true, maxBufferLength: 30, manifestLoadingMaxRetry: 1 });
        let rec = false;
        h.on(Hls.Events.MANIFEST_PARSED, () => this.tryPlay());
        h.on(Hls.Events.ERROR, (_e, d) => {
          if (!d.fatal) return;
          if (d.type === Hls.ErrorTypes.MEDIA_ERROR && !rec) { rec = true; h.recoverMediaError(); return; }
          this.failed(d.details === 'manifestLoadError' ? 'The server refused the connection' : 'Stream error (' + d.details + ')', this.started);
        });
        h.loadSource(url); h.attachMedia(v);
      }).catch(() => this.failed('Player failed to load'));
      return;
    }
    // MPEG-TS / FLV via mpegts.js (needs MediaSource, which iPhone Safari lacks)
    needMpegts().then(() => {
      if (tok !== this.tok) return;
      if (!window.mpegts || !mpegts.getFeatureList().mseLivePlayback) return this.failed('Raw .ts streams can’t play inside iPhone apps. Open it in VLC.');
      const p = this.mp = mpegts.createPlayer({ type: eng === 'flv' ? 'flv' : 'mpegts', isLive: true, url }, { enableWorker: false, liveBufferLatencyChasing: true, autoCleanupSourceBuffer: true });
      p.on(mpegts.Events.ERROR, () => this.failed('The stream could not be loaded', this.started));
      p.attachMediaElement(v); p.load(); this.tryPlay();
    }).catch(() => this.failed('Player failed to load'));
  }
  tryPlay() {
    const pr = this.v.play();
    if (pr && pr.catch) pr.catch(err => {
      if (err && err.name === 'NotAllowedError') { // iPhone blocked sound autoplay: play muted, ask for a tap
        this.v.muted = true; this.v.play().catch(() => {});
        if (this.i === S.active && !this.userMuted) { this.needTap = true; toast('Tap the video to turn sound on'); }
      }
    });
  }
  failed(why, mid) {
    if (!this.ch || this.failing) return;
    if (mid || this.started) return this.giveUp(why);
    if (!this.firstErr) this.firstErr = why;
    this.failing = true; const tok = this.tok;
    setTimeout(() => { this.failing = false; this.next(tok); }, 50);
  }
  giveUp(why) {
    this.started = false;
    if (S.settings.autoReconnect && this.hadPlayed && this.retries < S.settings.retries) {
      this.retries++; this.destroy();
      this.overlay('load', `Reconnecting… (${this.retries}/${S.settings.retries})`, why);
      const tok = this.tok; this.retryT = setTimeout(() => { if (tok === this.tok) this.play(this.ch, true); }, 1500 * 2 ** (this.retries - 1));
      return;
    }
    this.destroy(); S.status.set(this.ch.url, 'bad'); rows(true);
    this.overlay('err', 'Not playing', why);
  }
  ok() {
    if (!this.ch) return;
    clearTimeout(this.startT); this.started = true; this.hadPlayed = true; this.retries = 0; this.lastProg = Date.now();
    S.status.set(this.ch.url, 'ok'); if (!this.needTap) this.overlay('hide'); rows(true); nowBar();
  }
  reload() { if (this.ch) { this.retries = 0; this.play(this.ch, true); } }
  fit() { this.el.classList.toggle('fill', (this.fitMode || S.settings.fit) === 'fill'); }
}

function pip(t) {
  const v = t.v; if (!t.ch) return;
  try {
    if (v.webkitSupportsPresentationMode && v.webkitSupportsPresentationMode('picture-in-picture')) v.webkitSetPresentationMode(v.webkitPresentationMode === 'picture-in-picture' ? 'inline' : 'picture-in-picture');
    else if (document.pictureInPictureEnabled) (document.pictureInPictureElement ? document.exitPictureInPicture() : v.requestPictureInPicture()).catch(() => toast('Picture in picture isn’t available for this stream', true));
    else toast('Picture in picture isn’t available here', true);
  } catch { toast('Picture in picture isn’t available for this stream', true); }
}
function fullscreen(t) {
  const v = t.v;
  if (v.webkitEnterFullscreen) { try { v.webkitEnterFullscreen(); return; } catch {} }
  if (t.el.requestFullscreen) t.el.requestFullscreen().catch(() => theater()); else theater();
}
function airplay(t) { if (t.v.webkitShowPlaybackTargetPicker) t.v.webkitShowPlaybackTargetPicker(); else toast('AirPlay is available in Safari on iPhone', true); }
function theater() { $('#app').classList.toggle('theater'); }
function audio() {
  const n = LAYOUTS[S.layout];
  S.tiles.forEach((t, i) => {
    const m = t.userMuted || i >= n || (S.settings.audioFollows && i !== S.active);
    t.v.muted = m; t.el.classList.toggle('muted', m && !!t.ch);
    $('[data-a="mute"]', t.el).innerHTML = icon(t.userMuted ? 'mute' : 'vol');
  });
}
function setActive(i) { if (i >= LAYOUTS[S.layout]) return; S.active = i; S.tiles.forEach((t, k) => t.el.classList.toggle('active', k === i)); audio(); nowBar(); rows(true); saveSession(); }
function setLayout(l) {
  const n = LAYOUTS[l], prev = LAYOUTS[S.layout]; S.layout = l;
  $('#grid').className = 'grid l' + l;
  S.tiles.forEach((t, i) => { t.el.style.display = i < n ? '' : 'none'; if (i >= n && t.ch) t.stop(false); if (i < n && i >= prev && t.ch && !t.started) t.play(t.ch, true); });
  if (S.active >= n) setActive(0);
  audio(); rows(true); saveSession();
}
function step(d) {
  const t = S.tiles[S.active], list = S.list.length ? S.list : S.channels; if (!list.length) return;
  let i = t.ch ? list.findIndex(c => c.url === t.ch.url) : -1;
  i = i < 0 ? 0 : (i + d + list.length) % list.length;
  t.play(list[i]); osd(`${list[i].n} ${list[i].name}`);
}
function addRecent(c) { S.recents = [c.url, ...S.recents.filter(u => u !== c.url)].slice(0, 50); store.set('recents', S.recents); if (S.view === 'recent') refresh(); }
function nowBar() {
  const t = S.tiles[S.active], c = t && t.ch;
  $('#now').innerHTML = c ? `${logoHTML(c)}<div><b>${esc(c.name)}</b><small><span class="live">● LIVE</span> #${c.n} · ${esc(c.group)}${LAYOUTS[S.layout] > 1 ? ' · screen ' + (S.active + 1) : ''}</small></div>`
    : `<span class="logo">▶</span><div><b>Nothing playing</b><small>Pick a channel below</small></div>`;
}

// ---------- sheets ----------
const sheet = $('#sheet'), body = $('#sheetBody');
function openSheet(html, bind) { body.innerHTML = html; sheet.hidden = false; bind && bind(body); }
function closeSheet() { sheet.hidden = true; body.innerHTML = ''; }
$('.sheetbg').addEventListener('click', closeSheet);

function menu(title, items) {
  openSheet(`<h3>${esc(title)}</h3><div class="menu">${items.map((it, i) => `<button data-k="${i}">${icon(it.icon)}<span>${esc(it.text)}</span>${it.sub ? `<span class="sub">${esc(it.sub)}</span>` : ''}</button>`).join('')}</div>`, b => {
    b.onclick = e => { const x = e.target.closest('[data-k]'); if (!x) return; closeSheet(); items[+x.dataset.k].run(); };
  });
}
function channelSheet(c) {
  const n = LAYOUTS[S.layout], items = [];
  if (n > 1) for (let i = 0; i < n; i++) items.push({ icon: 'tv', text: `Play on screen ${i + 1}`, run: () => { setActive(i); S.tiles[i].play(c); } });
  else items.push({ icon: 'tv', text: 'Play', run: () => S.tiles[S.active].play(c) });
  items.push({ icon: 'grid', text: 'Add to multi-view', run: () => addToMulti(c) });
  items.push({ icon: 'star', text: S.favs.has(c.url) ? 'Remove from favourites' : 'Add to favourites', run: () => toggleFav(c) });
  items.push({ icon: 'ext', text: 'Open in VLC', run: () => openVLC(c) });
  items.push({ icon: 'copy', text: 'Copy stream link', run: () => copy(c.url) });
  menu(c.name, items);
}
function addToMulti(c) {
  let n = LAYOUTS[S.layout], i = S.tiles.slice(0, n).findIndex(t => !t.ch);
  if (i < 0) { if (n < 4) { setLayout(n === 1 ? '2' : '4'); n = LAYOUTS[S.layout]; i = S.tiles.slice(0, n).findIndex(t => !t.ch); } if (i < 0) i = S.active; }
  setActive(i); S.tiles[i].play(c);
}
$('#bPrev').onclick = () => step(-1);
$('#bNext').onclick = () => step(1);
$('#bLayout').onclick = () => menu('Layout', [
  { icon: 'max', text: 'Single screen', sub: S.layout === '1' ? 'On' : '', run: () => setLayout('1') },
  { icon: 'grid', text: '2 screens', sub: S.layout === '2' ? 'On' : '', run: () => setLayout('2') },
  { icon: 'grid', text: '4 screens (2 × 2)', sub: S.layout === '4' ? 'On' : '', run: () => setLayout('4') },
]);
$('#bMore').onclick = () => {
  const t = S.tiles[S.active], c = t.ch;
  const items = [
    { icon: 'pip', text: 'Picture in picture', run: () => pip(t) },
    { icon: 'air', text: 'AirPlay to TV', run: () => airplay(t) },
    { icon: 'full', text: 'Fullscreen', run: () => fullscreen(t) },
    { icon: 'expand', text: $('#app').classList.contains('theater') ? 'Show channel list' : 'Hide channel list', run: theater },
    { icon: 'max', text: (t.fitMode || S.settings.fit) === 'fill' ? 'Fit picture' : 'Zoom to fill', run: () => { t.fitMode = (t.fitMode || S.settings.fit) === 'fill' ? 'contain' : 'fill'; t.fit(); } },
    { icon: t.userMuted ? 'vol' : 'mute', text: t.userMuted ? 'Unmute' : 'Mute', run: () => { t.userMuted = !t.userMuted; audio(); } },
  ];
  if (c) items.push(
    { icon: 'reload', text: 'Reload stream', run: () => t.reload() },
    ...(t.prev ? [{ icon: 'clock', text: 'Back to ' + t.prev.name, run: () => t.play(t.prev) }] : []),
    { icon: 'star', text: S.favs.has(c.url) ? 'Remove from favourites' : 'Add to favourites', run: () => toggleFav(c) },
    { icon: 'ext', text: 'Open in VLC', run: () => openVLC(c) },
    { icon: 'copy', text: 'Copy stream link', run: () => copy(c.url) },
    { icon: 'x', text: 'Stop', run: () => { t.stop(true); saveSession(); } });
  menu(c ? c.name : 'Player', items);
};

function listsSheet(tab = 'url') {
  const fmt = t => t ? new Date(t).toLocaleString() : 'never';
  openSheet(`<h3>Playlists</h3><p class="lead">Add M3U playlists by link, from the Files app, or by pasting the text.</p>
    ${S.playlists.map(p => `<div class="pl" data-id="${esc(p.id)}"><div class="m"><div><b>${esc(p.name)}</b> · ${p.count || 0}</div><small>${p.error ? '<span style="color:var(--bad)">' + esc(p.error) + '</span>' : 'Updated ' + esc(fmt(p.updated))}</small></div>
      ${p.type === 'url' ? `<button class="sq" data-ref aria-label="Refresh">${icon('reload')}</button>` : ''}<button class="sq" data-del aria-label="Remove">${icon('trash')}</button></div>`).join('') || '<p class="lead">No playlists yet.</p>'}
    <div class="seg"><button data-tab="url" class="${tab === 'url' ? 'on' : ''}">Link</button><button data-tab="file" class="${tab === 'file' ? 'on' : ''}">File</button><button data-tab="text" class="${tab === 'text' ? 'on' : ''}">Paste</button></div>
    <div id="add"></div>`, b => {
    const add = $('#add', b);
    const draw = t => {
      $$('[data-tab]', b).forEach(x => x.classList.toggle('on', x.dataset.tab === t));
      add.innerHTML = t === 'url' ? `<label>Name</label><input type="text" id="pn" placeholder="My playlist"><label>Playlist link</label><input type="url" id="pu" placeholder="https://…/playlist.m3u" autocapitalize="off"><button class="btn pri wide" id="pAdd">${icon('plus')} Add playlist</button>`
        : t === 'file' ? `<p class="lead" style="margin-top:12px">Pick a .m3u file from Files, iCloud Drive or Downloads.</p><input type="file" id="pf" accept=".m3u,.m3u8,.txt,audio/x-mpegurl,application/vnd.apple.mpegurl,text/plain" hidden><button class="btn pri wide" id="pFile">${icon('file')} Choose file</button>`
        : `<label>Name</label><input type="text" id="pn" placeholder="Pasted playlist"><label>Playlist text</label><textarea id="pt" placeholder="#EXTM3U"></textarea><button class="btn pri wide" id="pText">${icon('plus')} Add playlist</button>`;
      const f = $('#pf', b); if (f) f.onchange = async () => { const file = f.files[0]; if (file && addPlaylistText(file.name.replace(/\.(m3u8?|txt)$/i, ''), await file.text(), 'file')) listsSheet('file'); };
    };
    draw(tab);
    b.onclick = async e => {
      const x = e.target.closest('button'); if (!x) return;
      const row = e.target.closest('.pl'), p = row && S.playlists.find(q => q.id === row.dataset.id);
      if (x.dataset.tab) return draw(x.dataset.tab);
      if (p && x.hasAttribute('data-ref')) { x.disabled = true; await refreshPlaylist(p); return listsSheet(tab); }
      if (p && x.hasAttribute('data-del')) { S.playlists = S.playlists.filter(q => q !== p); try { localStorage.removeItem('sd.' + cacheKey(p.id)); } catch {} savePlaylists(); rebuild(); return listsSheet(tab); }
      if (x.id === 'pFile') return $('#pf', b).click();
      if (x.id === 'pAdd') {
        const url = $('#pu', b).value.trim(); if (!/^https?:\/\//i.test(url)) return toast('Enter a link starting with http', true);
        const p2 = { id: Math.random().toString(36).slice(2, 9), type: 'url', src: url, name: $('#pn', b).value.trim() || decodeURIComponent(url.split('/').pop().split('?')[0]) || 'Playlist' };
        x.disabled = true; x.textContent = 'Loading…'; S.playlists.push(p2);
        if (!(await refreshPlaylist(p2))) { S.playlists.pop(); savePlaylists(); }
        return listsSheet(tab);
      }
      if (x.id === 'pText') { if (addPlaylistText($('#pn', b).value.trim() || 'Pasted playlist', $('#pt', b).value, 'text')) listsSheet('text'); }
    };
  });
}
function settingsSheet() {
  const s = S.settings;
  const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  openSheet(`<h3>Settings</h3>
    <label class="chk"><input type="checkbox" id="sRec" ${s.autoReconnect ? 'checked' : ''}> Reconnect when a stream drops</label>
    <label class="chk"><input type="checkbox" id="sAud" ${s.audioFollows ? 'checked' : ''}> In multi-view, only play sound from the selected screen</label>
    <label class="chk"><input type="checkbox" id="sFill" ${s.fit === 'fill' ? 'checked' : ''}> Zoom video to fill the screen</label>
    <button class="btn wide" id="sClear">Clear recent list</button>
    ${standalone ? '' : `<div class="note"><b>Install on your iPhone:</b> in Safari tap the Share button, then <b>Add to Home Screen</b>. The app then opens full screen with its own icon.</div>`}
    <div class="note"><b>Gestures:</b> tap a channel to play it on the selected screen · long-press a channel for more options · swipe up or down on the video to change channel · double-tap the video to hide the list.</div>
    <div class="note">Some channels won’t play on iPhone: raw .ts links, channels that need special headers, and plain http:// links (iPhone blocks those inside secure apps). <b>Open in VLC</b> plays most of them.</div>
    <p class="lead" style="margin-top:14px">StreamDeck IPTV 1.0 for iPhone</p>`, b => {
    const upd = () => { s.autoReconnect = $('#sRec', b).checked; s.audioFollows = $('#sAud', b).checked; s.fit = $('#sFill', b).checked ? 'fill' : 'contain'; store.set('settings', s); audio(); S.tiles.forEach(t => t.fit()); };
    b.onchange = upd;
    $('#sClear', b).onclick = () => { S.recents = []; store.set('recents', []); refresh(); toast('Recent list cleared'); };
  });
}

// ---------- tabs ----------
$('#tabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.sheet === 'lists') return listsSheet();
  if (b.dataset.sheet === 'settings') return settingsSheet();
  S.view = b.dataset.view; S.group = '*';
  $$('#tabs [data-view]').forEach(x => x.classList.toggle('on', x === b));
  vlist.scrollTop = 0; refresh();
});
$('#bCheck').onclick = async () => {
  if (S.checking) { S.checking = false; return; }
  const targets = S.list.slice(0, 600); if (!targets.length) return;
  S.checking = true; $('#bCheck').textContent = 'Stop';
  let idx = 0, ok = 0, done = 0; targets.forEach(c => S.status.set(c.url, 'wait')); rows(true);
  const worker = async () => {
    while (S.checking && idx < targets.length) {
      const c = targets[idx++]; const ctrl = new AbortController(); const tm = setTimeout(() => ctrl.abort(), 8000);
      let good = false;
      try { await fetch(c.url, { mode: 'no-cors', signal: ctrl.signal, cache: 'no-store' }); good = true; } catch {}
      clearTimeout(tm); S.status.set(c.url, good ? 'ok' : 'bad'); done++; if (good) ok++;
      $('#count').textContent = `Checking ${done}/${targets.length} · ${ok} reachable`; rows(true);
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  targets.forEach(c => { if (S.status.get(c.url) === 'wait') S.status.delete(c.url); });
  S.checking = false; $('#bCheck').textContent = 'Check online'; refresh(); toast(`${ok} of ${done} reachable`);
};

// ---------- boot ----------
const g = $('#grid');
for (let i = 0; i < 4; i++) { const t = new Tile(i); S.tiles.push(t); g.appendChild(t.el); t.fit(); }
setInterval(() => { S.tiles.forEach((t, i) => { if (i < LAYOUTS[S.layout] && t.ch && t.started && !t.v.paused && Date.now() - (t.lastProg || Date.now()) > 20000) { t.lastProg = Date.now(); t.giveUp('The stream stalled'); } }); }, 4000);
const ses = store.get('session', {});
setLayout(LAYOUTS[ses.layout] ? ses.layout : '1');
setActive(Math.min(ses.active || 0, LAYOUTS[S.layout] - 1));
if (!S.playlists.length) { S.playlists.push({ id: 'default', type: 'url', ...DEFAULT_PLAYLIST }); savePlaylists(); }
rebuild();
const restore = () => { (ses.tiles || []).forEach((u, i) => { const c = u && S.byUrl.get(u); if (c && i < LAYOUTS[S.layout]) S.tiles[i].play(c, true); else if (c) S.tiles[i].ch = c; }); ses.tiles = []; };
if (S.channels.length) restore();
Promise.all(S.playlists.filter(p => p.type === 'url' && !p.disabled).map(p => refreshPlaylist(p, true))).then(() => { if ((ses.tiles || []).length) restore(); });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
nowBar();
})();
