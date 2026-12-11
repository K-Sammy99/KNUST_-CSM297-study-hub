/* core: state, helpers, router, music, sounds, share */
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function strip(h) { return String(h).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'); }
/* normalise an answer: lower case, letters and digits only */
function nz(s) { return String(s == null ? '' : s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9:]/g, ''); }
function sing(s) { return s.length > 3 && /s$/.test(s) && !/ss$/.test(s) ? s.replace(/(ies)$/, 'y').replace(/s$/, '') : s; }
/* does the typed answer match one of the accepted answers? */
function match(typed, answers) {
  var t = nz(typed), raw = String(typed == null ? '' : typed).replace(/\s+/g, '');
  var list = Array.isArray(answers) ? answers : String(answers).split('|');
  for (var i = 0; i < list.length; i++) {
    var a = nz(list[i]);
    if (!a) { if (raw && raw === String(list[i]).replace(/\s+/g, '')) return true; continue; }
    if (!t) continue;
    if (t === a || sing(t) === sing(a)) return true;
    if (a.replace(/:/g, '') === t.replace(/:/g, '') && a.indexOf(':') < 0) return true;
  }
  return false;
}
function rnd(a, b, r) { return a + Math.floor((r || Math.random)() * (b - a + 1)); }
function shuffle(a, r) { a = a.slice(); r = r || Math.random; for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function seeded(seed) { var s = 0; String(seed).split('').forEach(function (c) { s = (s * 31 + c.charCodeAt(0)) >>> 0; }); s = s || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 1e6) / 1e6; }; }
function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function money(n) { return 'GH₵' + Number(n).toLocaleString('en-GB'); }

/* ---------- saved progress (this browser only) ---------- */
var KEY = 'csm297santa.v1';
var ST = (function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
function defaults() {
  ST.topics = ST.topics || {}; ST.proj = ST.proj || {}; ST.exams = ST.exams || {}; ST.fk = ST.fk || {};
  ST.set = ST.set || {}; var s = ST.set;
  if (s.voice == null) s.voice = 0; if (s.speed == null) s.speed = 1; if (s.music == null) s.music = 1;
  if (s.sound == null) s.sound = 1; if (s.vol == null) s.vol = 0.35; if (s.track == null) s.track = 0;
  ST.game = ST.game || { hist: [], ach: {}, daily: {}, best: 0 };
  ST.admin = ST.admin || {};
}
defaults();
function save() { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) { } }

/* ---------- little UI helpers ---------- */
function toast(msg, ms) {
  var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
  setTimeout(function () { t.remove(); }, ms || 2600);
}
function confetti() {
  var e = ['🎄', '⭐', '🎁', '❄️', '🔔'];
  for (var i = 0; i < 22; i++) {
    var d = document.createElement('div'); d.className = 'cf'; d.textContent = e[i % e.length];
    d.style.left = Math.random() * 100 + 'vw'; d.style.animationDelay = Math.random() * 0.6 + 's';
    document.body.appendChild(d); setTimeout(function (x) { x.remove(); }.bind(null, d), 3000);
  }
}
function modal(html, onClose) {
  var m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = '<div class="box" role="dialog" aria-modal="true">' + html + '<div class="row" style="justify-content:flex-end;margin-top:1rem"><button class="ghost" data-close>Close</button></div></div>';
  m.addEventListener('click', function (e) { if (e.target === m || e.target.hasAttribute('data-close')) { m.remove(); if (onClose) onClose(); } });
  document.body.appendChild(m); return m;
}

/* in-page yes/no dialog (browser confirm() is blocked in some embeds) */
function ask(msg, yes) {
  var m = modal('<h3>' + esc(msg) + '</h3><div class="row"><button class="alt" data-yes>Yes</button></div>');
  $('[data-yes]', m).onclick = function () { m.remove(); yes(); };
}

/* ---------- sounds (made in the browser, no files) ---------- */
var Sfx = (function () {
  var ac = null;
  function ctx() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (ac && ac.state === 'suspended') ac.resume(); return ac; }
  function tone(f, t0, dur, type, vol) {
    var c = ctx(); if (!c) return; var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, c.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.18, c.currentTime + t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + dur);
    o.connect(g); g.connect(c.destination); o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + 0.05);
  }
  function play(kind) {
    if (!ST.set.sound) return;
    if (kind === 'click') tone(660, 0, 0.12, 'triangle', 0.12);
    else if (kind === 'ok') { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.09, 0.35, 'triangle'); }); }
    else if (kind === 'no') { tone(196, 0, 0.5, 'sawtooth', 0.12); tone(147, 0.18, 0.6, 'sawtooth', 0.12); }
    else if (kind === 'sus') { for (var i = 0; i < 10; i++) tone(90 + i * 6, i * 0.2, 0.15, 'sine', 0.25); }
    else if (kind === 'win') { [523, 659, 784, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, i * 0.13, 0.4, 'square', 0.09); }); }
    else if (kind === 'q') { tone(392, 0, 0.25, 'sine', 0.15); tone(523, 0.15, 0.4, 'sine', 0.15); }
    else if (kind === 'whoosh') { for (var j = 0; j < 8; j++) tone(300 + j * 90, j * 0.03, 0.12, 'sine', 0.08); }
    else if (kind === 'bell') { tone(1568, 0, 0.6, 'sine', 0.12); tone(2093, 0.05, 0.6, 'sine', 0.08); }
  }
  return { play: play };
})();

/* ---------- music ---------- */
var Music = (function () {
  var tracks = [
    { n: 'Carol of the Bells (orchestral)', src: 'audio/carol-of-the-bells.mp3' },
    { n: 'Jingle Bells (instrumental)', src: 'audio/jingle-bells.mp3' }
  ];
  var au = null, laughAu = null;
  function el() {
    if (!au) { au = new Audio(); au.loop = true; au.preload = 'none'; au.addEventListener('play', ui); au.addEventListener('pause', ui); }
    au.volume = ST.set.vol; return au;
  }
  function cur() { return tracks[ST.set.track] || tracks[0]; }
  function load() { var a = el(), t = cur(); if (a.dataset.src !== t.src) { a.src = t.src; a.dataset.src = t.src; } return a; }
  function play() { var a = load(); var p = a.play(); if (p && p.catch) p.catch(function () { }); }
  function pause() { if (au) au.pause(); }
  function playing() { return au && !au.paused; }
  function pick(i) { ST.set.track = i; save(); var was = playing(); if (au) { au.pause(); au.dataset.src = ''; } if (was || true) play(); ui(); }
  function laugh() { if (!ST.set.sound) return; if (!laughAu) laughAu = new Audio('audio/santa-laugh.mp3'); laughAu.currentTime = 0; laughAu.volume = 0.8; var p = laughAu.play(); if (p && p.catch) p.catch(function () { }); }
  function add(files) {
    Array.prototype.forEach.call(files, function (f) { tracks.push({ n: f.name.replace(/\.[^.]+$/, '') + ' (your song)', src: URL.createObjectURL(f), own: 1 }); });
    pick(tracks.length - 1); open();
  }
  function ui() { var b = $('#musicBtn'); if (b) b.textContent = playing() ? '🎶' : '🎵'; }
  function open() {
    var old = $('.mp'); if (old) { old.remove(); return; }
    var d = document.createElement('div'); d.className = 'mp';
    d.innerHTML = '<div class="row" style="justify-content:space-between"><h4>🎄 Christmas music</h4><button class="ghost sm" id="mpX" aria-label="Close music player">✕</button></div>' +
      '<div id="mpList">' + tracks.map(function (t, i) { return '<label class="row small" style="gap:.4rem;margin:.2rem 0"><input type="radio" name="trk" style="width:auto;min-height:auto" ' + (i == ST.set.track ? 'checked' : '') + ' value="' + i + '"> ' + esc(t.n) + '</label>'; }).join('') + '</div>' +
      '<div class="row" style="margin:.4rem 0"><button class="sm" id="mpPlay">' + (playing() ? '⏸ Pause' : '▶ Play') + '</button><label class="small" style="flex:1">Volume <input id="mpVol" type="range" min="0" max="1" step="0.05" value="' + ST.set.vol + '"></label></div>' +
      '<label class="row small" style="gap:.4rem"><input type="checkbox" id="mpSanta" style="width:auto;min-height:auto" ' + (ST.set.music ? 'checked' : '') + '> Play music while Santa works</label>' +
      '<label class="small" style="display:block;margin-top:.4rem">➕ Add your own song (stays on your device):<input type="file" id="mpFile" accept="audio/*" multiple></label>';
    document.body.appendChild(d);
    $('#mpX').onclick = function () { d.remove(); };
    $('#mpPlay').onclick = function () { if (playing()) pause(); else play(); this.textContent = playing() ? '⏸ Pause' : '▶ Play'; setTimeout(function () { var b = $('#mpPlay'); if (b) b.textContent = playing() ? '⏸ Pause' : '▶ Play'; }, 300); };
    $('#mpVol').oninput = function () { ST.set.vol = +this.value; if (au) au.volume = ST.set.vol; save(); };
    $('#mpSanta').onchange = function () { ST.set.music = this.checked ? 1 : 0; save(); };
    $('#mpFile').onchange = function () { if (this.files.length) add(this.files); };
    $$('#mpList input').forEach(function (r) { r.onchange = function () { pick(+this.value); $('#mpPlay').textContent = '⏸ Pause'; }; });
  }
  /* Santa shows call these */
  function santaStart() { if (ST.set.music && !playing()) { play(); Music._auto = 1; } }
  function santaStop() { if (Music._auto) { pause(); Music._auto = 0; } }
  return { play: play, pause: pause, open: open, laugh: laugh, santaStart: santaStart, santaStop: santaStop, playing: playing };
})();

/* ---------- share ---------- */
function shareLink(url, text) {
  url = url || location.href; text = text || 'Learn CSM 297 Databases with Santa 🎅 — lessons, live ER sessions and a prize quiz game.';
  if (navigator.share && !shareLink.noNative) { navigator.share({ title: 'CSM 297 Study Hub with Santa', text: text, url: url }).catch(function (er) { if (!er || er.name !== 'AbortError') { shareLink.noNative = 1; shareLink(url, text); } }); return; }
  var e = encodeURIComponent;
  modal('<h3>📤 Share and invite</h3><p class="small muted">Send this link to classmates.</p><input readonly id="shUrl" value="' + esc(url) + '">' +
    '<div class="row" style="margin-top:.7rem"><button id="shCopy">📋 Copy link</button>' +
    '<a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=' + e(text + ' ' + url) + '"><button class="alt">WhatsApp</button></a>' +
    '<a target="_blank" rel="noopener" href="https://t.me/share/url?url=' + e(url) + '&text=' + e(text) + '"><button class="ghost">Telegram</button></a>' +
    '<a href="mailto:?subject=' + e('CSM 297 Study Hub') + '&body=' + e(text + '\n' + url) + '"><button class="ghost">Email</button></a></div>');
  $('#shCopy').onclick = function () { var i = $('#shUrl'); i.select(); try { navigator.clipboard.writeText(i.value); } catch (x) { document.execCommand('copy'); } toast('Link copied ✔'); };
}

/* ---------- router ---------- */
var Routes = {};
function route(name, fn) { Routes[name] = fn; }
function go(h) { location.hash = '#/' + h; }
function parseHash() {
  var h = location.hash.replace(/^#\/?/, ''), q = {}, i = h.indexOf('?');
  if (i > -1) { h.slice(i + 1).split('&').forEach(function (p) { var kv = p.split('='); q[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || ''); }); h = h.slice(0, i); }
  var parts = h.split('/'); return { name: parts[0] || 'home', arg: parts.slice(1).join('/'), q: q };
}
var Cleanup = [];
function onCleanup(fn) { Cleanup.push(fn); }
function render() {
  Cleanup.forEach(function (f) { try { f(); } catch (e) { } }); Cleanup = [];
  if (window.speechSynthesis) speechSynthesis.cancel();
  var r = parseHash(), fn = Routes[r.name] || Routes.home, main = $('#main');
  main.innerHTML = ''; main.className = { p: 1, build: 1 }[r.name] ? 'wide' : ''; fn(main, r.arg, r.q);
  var grp = { home: 'home', learn: 'learn', m: 'learn', t: 'learn', draw: 'draw', projects: 'projects', p: 'projects', build: 'projects', lab: 'projects', game: 'game', exam: 'more', more: 'more', glossary: 'more', flash: 'more', cheat: 'more', setup: 'more', progress: 'more', settings: 'game' }[r.name] || 'home';
  $$('nav a[data-g]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-g') === grp); });
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', render);
