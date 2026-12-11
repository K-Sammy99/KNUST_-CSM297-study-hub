/* pages: home, lessons, topic */
function allTopics() { var r = []; MODS.forEach(function (m) { m.topics.forEach(function (t) { t.mod = m.n; r.push(t); }); }); return r; }
function topicById(id) { return allTopics().filter(function (t) { return t.id === id; })[0]; }
function modPct(m) { var d = 0; m.topics.forEach(function (t) { if ((ST.topics[t.id] || {}).best >= 8) d++; }); return Math.round(100 * d / m.topics.length); }

route('home', function (el) {
  var last = ST.last && topicById(ST.last);
  var h = '<section class="hero"><div><h1>🎄 Learn CSM 297 with Santa</h1><p>Database Concepts &amp; Technologies I. Watch Santa draw every diagram step by step, solve assignments <b>with</b> him in live sessions, practise SQL, and play the prize quiz game with friends.</p>' +
    '<div class="row"><button class="alt" onclick="go(\'' + (last ? 't/' + last.id : 't/1.1') + '\')">' + (last ? '▶ Continue: ' + esc(last.id + ' ' + last.t) : '▶ Start lesson 1.1') + '</button><button onclick="go(\'projects\')" style="background:#B3202A">🎅 Live assignment</button><button class="ghost" style="color:#fff;border-color:#fff" onclick="go(\'game\')">💰 Play the game</button></div>' +
    '<p class="small" style="opacity:.9">No sign-in needed. Start any module or topic you like. Your progress is saved on this device.</p></div>' +
    '<div class="santa-mini" style="width:200px;height:230px">' + SANTA_SVG + '</div></section>';
  h += '<h2>📚 Modules</h2><div class="grid">' + MODS.map(function (m) {
    return '<div class="card mod m' + m.n + '"><span class="tag">Module ' + m.n + '</span><h3>' + esc(m.t) + '</h3><p class="small muted">' + esc(m.sub) + '</p><div class="bar"><i style="width:' + modPct(m) + '%"></i></div><p class="small">' + m.topics.length + ' topics · ' + modPct(m) + '% passed</p><button onclick="go(\'m/' + m.n + '\')">Open module</button></div>';
  }).join('') + '</div>';
  h += '<div class="grid"><div class="card"><h3>✏️ How to draw diagrams</h3><p>Chen ER, (min, max), crow\'s foot, UML, relational schema, three-schema and client/server diagrams, all drawn by Santa.</p><button onclick="go(\'draw\')">Learn to draw</button></div>' +
    '<div class="card"><h3>🛠️ Projects &amp; assignments (Hospital, ADANSI)</h3><p>Work through them live with Santa. You give him each element, and he places it and explains why.</p><button onclick="go(\'projects\')">Open projects</button></div>' +
    '<div class="card"><h3>📅 Daily challenge</h3><p>Today\'s 15-question prize ladder is the same for everyone. Challenge your classmates!</p><button class="alt" onclick="go(\'game?daily=1\')">Play today\'s challenge</button></div></div>';
  el.innerHTML = h;
});

route('learn', function (el) {
  var h = '<h1>📚 Lessons</h1><p>Pick any module or topic. Nothing is locked. Each topic has an explanation, a Santa demo, plain words, key terms, a worked example and <b>15 fill-in questions</b>.</p>';
  MODS.forEach(function (m) {
    h += '<div class="card mod m' + m.n + '"><h2 style="color:var(--mc)">Module ' + m.n + ': ' + esc(m.t) + '</h2><p class="small muted">' + esc(m.sub) + ' · ' + esc(m.ref) + '</p><div class="tlist">' +
      m.topics.map(function (t) { var s = ST.topics[t.id]; return '<a href="#/t/' + t.id + '"><span class="tag">' + t.id + '</span><span style="flex:1">' + esc(t.t) + '</span>' + (s ? '<span class="' + (s.best >= 8 ? 'done' : 'muted') + ' small">' + s.best + '/15</span>' : '') + '</a>'; }).join('') + '</div></div>';
  });
  el.innerHTML = h;
});
route('m', function (el, arg) {
  var m = MODS[+arg - 1]; if (!m) return go('learn');
  el.innerHTML = '<div class="crumb"><a href="#/learn">Lessons</a> › Module ' + m.n + '</div><div class="card mod m' + m.n + '"><h1 style="color:var(--mc)">Module ' + m.n + ': ' + esc(m.t) + '</h1><p>' + esc(m.sub) + '</p><p class="small muted">Textbook: ' + esc(m.ref) + '</p><div class="tlist">' +
    m.topics.map(function (t) { var s = ST.topics[t.id]; return '<a href="#/t/' + t.id + '"><span class="tag">' + t.id + '</span><span style="flex:1">' + esc(t.t) + '</span>' + (s ? '<span class="small ' + (s.best >= 8 ? 'done' : 'muted') + '">Quiz ' + s.best + '/15</span>' : '<span class="small muted">' + esc(t.ref) + '</span>') + '</a>'; }).join('') +
    '</div><div class="row" style="margin-top:.8rem"><button class="alt" onclick="go(\'game?cat=' + m.n + '\')">💰 Play the prize game on this module</button></div></div>';
});

/* ---------- fill-in quiz (used by topics and exams) ---------- */
function fillQuiz(host, items, opts) {
  opts = opts || {};
  var h = items.map(function (it, i) {
    return '<div class="fq" data-i="' + i + '"><div class="q">' + (i + 1) + '. ' + esc(it[0]) + '</div><div class="row"><input aria-label="Answer to question ' + (i + 1) + '" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type your answer"><button class="sm" data-c>Check</button>' + (it[2] ? '<button class="sm ghost" data-h>💡 Hint</button>' : '') + '</div><div class="fb"></div></div>';
  }).join('');
  host.innerHTML = h + '<div class="row" style="margin-top:1rem"><button class="alt" data-all>✅ Check all &amp; score</button><button class="ghost" data-reset>↺ Try again</button><button class="ghost" data-show>👀 Show answers</button></div><div class="score" style="margin-top:.6rem"></div>';
  function check(row, quiet) {
    var it = items[+row.getAttribute('data-i')], v = $('input', row).value, fb = $('.fb', row), ok = match(v, it[1]);
    if (!v.trim()) { if (!quiet) { fb.className = 'fb no'; fb.textContent = 'Type an answer first.'; } return false; }
    fb.className = 'fb ' + (ok ? 'ok' : 'no'); fb.textContent = ok ? '✅ Correct!' : '❌ Not quite. Try again or press Hint.';
    if (!quiet) Sfx.play(ok ? 'ok' : 'no'); return ok;
  }
  host.addEventListener('click', function (e) {
    var row = e.target.closest('.fq');
    if (e.target.hasAttribute('data-c')) check(row);
    if (e.target.hasAttribute('data-h')) { var fb = $('.fb', row); fb.className = 'fb'; fb.textContent = '💡 ' + items[+row.getAttribute('data-i')][2]; }
    if (e.target.hasAttribute('data-all')) {
      var n = 0; $$('.fq', host).forEach(function (r) { if (check(r, true)) n++; else { var f = $('.fb', r); if (!$('input', r).value.trim()) { f.className = 'fb no'; f.textContent = '— not answered'; } } });
      var pct = Math.round(100 * n / items.length);
      $('.score', host).innerHTML = 'Score: ' + n + ' / ' + items.length + ' (' + pct + '%) ' + (pct >= 50 ? '🎉 Pass!' : '— review and try again');
      if (pct >= 50) { confetti(); Sfx.play('win'); } else Sfx.play('no');
      if (opts.onScore) opts.onScore(n);
    }
    if (e.target.hasAttribute('data-reset')) { $$('.fq', host).forEach(function (r) { $('input', r).value = ''; $('.fb', r).textContent = ''; }); $('.score', host).textContent = ''; }
    if (e.target.hasAttribute('data-show')) { $$('.fq', host).forEach(function (r) { var it = items[+r.getAttribute('data-i')], f = $('.fb', r); f.className = 'fb'; f.innerHTML = '👉 Answer: <b>' + esc(String(it[1]).split('|')[0]) + '</b>'; }); }
  });
  host.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { var r = e.target.closest('.fq'); if (check(r)) { var nx = r.nextElementSibling; if (nx && $('input', nx)) $('input', nx).focus(); } } });
}

route('t', function (el, id) {
  var t = topicById(id); if (!t) return go('learn');
  ST.last = id; save();
  var all = allTopics(), i = all.indexOf(t), prev = all[i - 1], next = all[i + 1], m = MODS[t.mod - 1];
  var h = '<div class="crumb"><a href="#/learn">Lessons</a> › <a href="#/m/' + m.n + '">Module ' + m.n + '</a> › ' + t.id + '</div>' +
    '<div class="m' + m.n + '"><span class="tag">Module ' + m.n + ' · ' + esc(t.ref) + '</span><h1>' + t.id + ' ' + esc(t.t) + '</h1></div>' +
    '<section class="ap ex"><h3>📘 Explanation</h3>' + t.ex + '</section>' +
    '<section class="ap sa"><h3>🎅 Watch Santa explain it</h3><div id="show"></div></section>' +
    '<section class="ap pw"><h3>💬 In plain words</h3><p style="margin:0">' + esc(t.pw) + '</p></section>' +
    '<section class="ap kt"><h3>🔑 Key terms</h3><dl>' + t.k.map(function (k) { return '<div><dt>' + esc(k[0]) + '</dt><dd>' + esc(k[1]) + '</dd></div>'; }).join('') + '</dl></section>' +
    '<section class="ap eg"><h3>🧪 Worked example: ' + esc(t.eg.h) + '</h3><pre>' + esc(t.eg.c) + '</pre>' + (t.eg.sql ? '<button class="alt sm" id="tryLab">Try it in the SQL lab</button>' : '') + '</section>' +
    (t.dp ? '<section class="ap dp"><h3>🔎 Going deeper</h3>' + t.dp + '</section>' : '') +
    '<section class="ap qz"><h3>📝 Topic quiz: 15 fill-in questions</h3><p class="small">Type the missing word. Spelling counts, but capital letters, spaces and underscores do not. ' + (ST.topics[id] ? 'Best so far: <b>' + ST.topics[id].best + '/15</b>' : '') + '</p><div id="fq"></div></section>' +
    '<div class="row" style="justify-content:space-between;margin:1rem 0">' + (prev ? '<button class="ghost" onclick="go(\'t/' + prev.id + '\')">← ' + prev.id + ' ' + esc(prev.t) + '</button>' : '<span></span>') + (next ? '<button onclick="go(\'t/' + next.id + '\')">' + next.id + ' ' + esc(next.t) + ' →</button>' : '<button onclick="go(\'game\')">💰 Play the prize game →</button>') + '</div>';
  el.innerHTML = h;
  new Player($('#show'), t.sc);
  fillQuiz($('#fq'), t.q, { onScore: function (n) { var s = ST.topics[id] || { best: 0 }; s.best = Math.max(s.best, n); ST.topics[id] = s; save(); } });
  if (t.eg.sql && $('#tryLab')) $('#tryLab').onclick = function () { ST.sql = t.eg.sql; save(); go('lab'); };
});

/* ---------- start ---------- */
(function init() {
  if (ST.set.theme) document.documentElement.setAttribute('data-theme', ST.set.theme);
  $('#themeBtn').onclick = function () { var d = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; document.documentElement.setAttribute('data-theme', d); ST.set.theme = d; save(); };
  $('#shareBtn').onclick = function () { shareLink(location.href.split('#')[0] + (location.hash || '')); };
  $('#musicBtn').onclick = Music.open;
  if (window.speechSynthesis) speechSynthesis.getVoices();
  render();
})();
