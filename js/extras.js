/* exams, glossary, flashcards, cheat sheets, setup guide, progress, more */
route('more', function (el) {
  var L = [['exam', '📝', 'Exams', 'Mid-semester (Modules 1–3) and end-of-semester (all modules), timed.'], ['glossary', '📖', 'Glossary', 'Every key term from A to Z.'], ['flash', '🃏', 'Flashcards', 'Flip cards to memorise terms.'], ['cheat', '📋', 'Cheat sheets', 'One printable page per module.'], ['lab', '🧪', 'SQL lab', 'Run real SQL in your browser.'], ['build/free', '🧱', 'ER builder', 'Draw your own ER diagrams.'], ['setup', '🛠️', 'Setup guide', 'Install SQLite, SQL Server, MySQL and draw.io.'], ['progress', '📊', 'My progress', 'Scores, plus backing up and moving your progress.'], ['settings', '⚙️', 'Game settings', 'Prizes, lifelines and your own questions.']];
  el.innerHTML = '<h1>☰ More</h1><div class="grid">' + L.map(function (l) { return '<div class="card"><h3>' + l[1] + ' ' + l[2] + '</h3><p class="small">' + l[3] + '</p><button onclick="go(\'' + l[0] + '\')">Open</button></div>'; }).join('') + '</div>' +
    '<div class="card"><h3>📤 Invite your classmates</h3><p>Share this hub on WhatsApp or Telegram, or copy the link.</p><button class="alt" onclick="shareLink(location.href.split(\'#\')[0])">Share the hub</button></div>';
});

/* ---------- exams ---------- */
function examQs(kind, seed) {
  var mods = kind === 'mid' ? [1, 2, 3] : [1, 2, 3, 4, 5], n = kind === 'mid' ? 100 : 150, r = seeded(seed), mc = [], fi = [];
  mods.forEach(function (m) {
    var pool = gamePool(m);
    shuffle(pool, r).forEach(function (q) { var wrong = q.pick ? shuffle(q.o, r).slice(0, 3) : q.o.slice(0, 3), o = shuffle([q.c].concat(wrong), r); mc.push({ t: 'mc', m: m, q: q.q, o: o, a: o.indexOf(q.c), w: q.w }); });
    MODS[m - 1].topics.forEach(function (t) { t.q.forEach(function (x) { fi.push({ t: 'fi', m: m, q: x[0], a: x[1], w: 'Answer: ' + String(x[1]).split('|')[0] }); }); });
  });
  var nmc = Math.round(n * 0.6), nfi = n - nmc;
  function spread(list, k) { var by = {}; list.forEach(function (q) { (by[q.m] = by[q.m] || []).push(q); }); var out = [], i = 0; while (out.length < k) { var m = mods[i % mods.length], b = by[m]; if (b && b.length) out.push(b.shift()); i++; if (i > k * 10) break; } return out; }
  return spread(shuffle(mc, r).filter(function (q, i, a) { return a.findIndex(function (z) { return z.q === q.q; }) === i; }), nmc).concat(spread(shuffle(fi, r), nfi));
}
route('exam', function (el) {
  var X = ST.examRun;
  if (X && !X.done) return run();
  var E = ST.exams;
  el.innerHTML = '<h1>📝 Exams</h1><p>Exam rules: 60% multiple choice (Section A) and 40% fill-in (Section B). Answers save automatically, and the timer keeps running even if you close the page. Pass mark: 50%.</p><div class="grid">' +
    [['mid', 'Mid-semester exam', '100 questions · 60 minutes · Modules 1–3'], ['end', 'End-of-semester exam', '150 questions · 120 minutes · All modules']].map(function (e) { return '<div class="card"><h3>' + e[1] + '</h3><p>' + e[2] + '</p><p class="small">Best: ' + (E[e[0]] == null ? 'not attempted' : '<b>' + E[e[0]] + '%</b>') + '</p><button onclick="startExam(\'' + e[0] + '\')">Start exam</button></div>'; }).join('') + '</div>';
  function run() {
    var Q = examQs(X.k, X.seed), dur = (X.k === 'mid' ? 60 : 120) * 60000;
    el.innerHTML = '<div class="card" style="position:sticky;top:70px;z-index:5;display:flex;gap:1rem;align-items:center;flex-wrap:wrap"><b>' + (X.k === 'mid' ? 'Mid-semester' : 'End-of-semester') + ' exam</b><span id="etm" class="score"></span><span id="ecnt" class="small"></span><button class="alt" id="esub" style="margin-left:auto">Submit exam</button></div><div id="eq"></div>';
    var h = '', sec = '';
    Q.forEach(function (q, i) {
      var s = q.t === 'mc' ? 'A' : 'B'; if (s !== sec) { sec = s; h += '<h2>Section ' + s + ': ' + (s === 'A' ? 'Multiple choice' : 'Fill in the blank') + '</h2>'; }
      h += '<div class="card"><b>Q' + (i + 1) + '.</b> ' + esc(q.q) + (q.t === 'mc' ? q.o.map(function (o, k) { return '<label class="row" style="margin:.3rem 0;flex-wrap:nowrap"><input type="radio" name="e' + i + '" value="' + k + '" style="width:auto;min-height:auto" ' + (X.a[i] === k ? 'checked' : '') + '> <span><b>' + 'ABCD'[k] + '.</b> ' + esc(o) + '</span></label>'; }).join('') : '<input data-fi="' + i + '" value="' + esc(X.a[i] || '') + '" placeholder="Type your answer" style="margin-top:.4rem">') + '</div>';
    });
    $('#eq').innerHTML = h;
    function cnt() { $('#ecnt').textContent = 'Answered ' + Object.keys(X.a).filter(function (k) { return X.a[k] !== '' && X.a[k] != null; }).length + ' / ' + Q.length; }
    $('#eq').addEventListener('change', function (e) { var t = e.target; if (t.type === 'radio') X.a[+t.name.slice(1)] = +t.value; save(); cnt(); });
    $('#eq').addEventListener('input', function (e) { var t = e.target; if (t.hasAttribute('data-fi')) { X.a[+t.getAttribute('data-fi')] = t.value; save(); cnt(); } });
    cnt();
    var iv = setInterval(function () { var left = X.t0 + dur - Date.now(); if (left <= 0) { clearInterval(iv); grade(); return; } var s = Math.floor(left / 1000); $('#etm').textContent = '⏱ ' + Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }, 1000);
    onCleanup(function () { clearInterval(iv); });
    $('#esub').onclick = function () { ask('Submit your exam now?', function () { clearInterval(iv); grade(); }); };
    function grade() {
      var ok = 0, by = {}; Q.forEach(function (q, i) { var v = X.a[i], g = q.t === 'mc' ? v === q.a : match(v, q.a); q.g = g; if (g) ok++; var b = by[q.m] = by[q.m] || [0, 0]; b[1]++; if (g) b[0]++; });
      var p = Math.round(100 * ok / Q.length); X.done = 1; ST.exams[X.k] = Math.max(ST.exams[X.k] || 0, p); save(); if (p >= 50) { confetti(); Sfx.play('win'); }
      el.innerHTML = '<h1>' + (p >= 50 ? '🎉 PASS' : 'Result') + ': ' + p + '%</h1><p>' + ok + ' / ' + Q.length + ' correct.</p><table class="t"><tr><th>Module</th><th>Score</th></tr>' + Object.keys(by).map(function (m) { return '<tr><td>Module ' + m + '</td><td>' + by[m][0] + '/' + by[m][1] + '</td></tr>'; }).join('') + '</table><div class="row" style="margin:1rem 0"><button onclick="ST.examRun=null;save();render()">Back to exams</button></div><h2>Review</h2>' +
        Q.map(function (q, i) { var v = X.a[i]; return '<div class="card"><b>' + (q.g ? '✅' : '❌') + ' Q' + (i + 1) + '.</b> ' + esc(q.q) + '<br>Your answer: ' + (v == null || v === '' ? '—' : q.t === 'mc' ? 'ABCD'[v] + '. ' + esc(q.o[v]) : esc(v)) + (q.g ? '' : '<br><b>Correct:</b> ' + (q.t === 'mc' ? 'ABCD'[q.a] + '. ' + esc(q.o[q.a]) : esc(String(q.a).split('|')[0]))) + '</div>'; }).join('');
    }
  }
});
function startExam(k) { ask('Start the ' + (k === 'mid' ? '60-minute mid-semester' : '120-minute end-of-semester') + ' exam now?', function () { ST.examRun = { k: k, seed: Date.now().toString(36), t0: Date.now(), a: {} }; save(); render(); }); }

/* ---------- glossary & flashcards ---------- */
function allTerms() { var r = []; MODS.forEach(function (m) { m.topics.forEach(function (t) { t.k.forEach(function (k) { r.push({ t: k[0], d: k[1], id: t.id, m: m.n }); }); }); }); return r.sort(function (a, b) { return a.t.toLowerCase() < b.t.toLowerCase() ? -1 : 1; }); }
route('glossary', function (el) {
  var T = allTerms();
  el.innerHTML = '<h1>📖 Glossary</h1><p>' + T.length + ' key terms from every topic.</p><input id="gf" placeholder="🔍 Filter terms…" aria-label="Filter terms"><div id="gl" style="margin-top:.8rem"></div>';
  function show(f) { f = (f || '').toLowerCase(); $('#gl').innerHTML = T.filter(function (x) { return !f || (x.t + ' ' + x.d).toLowerCase().indexOf(f) > -1; }).map(function (x) { return '<div class="card m' + x.m + '" style="border-left:6px solid var(--mc);margin:.5rem 0"><b>' + esc(x.t) + '</b>: ' + esc(x.d) + ' <a class="small" href="#/t/' + x.id + '">(lesson ' + x.id + ')</a></div>'; }).join('') || '<p>No match.</p>'; }
  $('#gf').oninput = function () { show(this.value); }; show('');
});
route('flash', function (el) {
  var T = allTerms(), order = T.map(function (x, i) { return i; }), i = 0, back = false, only = false;
  el.innerHTML = '<h1>🃏 Flashcards</h1><div class="row"><select id="fm" style="width:auto"><option value="0">All modules</option>' + MODS.map(function (m) { return '<option value="' + m.n + '">Module ' + m.n + '</option>'; }).join('') + '</select><button class="ghost sm" id="fs">🔀 Shuffle</button><button class="ghost sm" id="fo">Only cards to review</button></div><p id="fc" class="small"></p><div class="card flash" id="fl" tabindex="0" role="button" aria-label="Flip card"></div><div class="row"><button class="ghost" id="fp">← Previous</button><button class="ghost" id="fn">Next →</button><button id="fk">✅ I know it</button><button class="alt" id="fr">🔁 Review again</button></div>';
  function deck() { var m = +$('#fm').value; return order.filter(function (k) { return (!m || T[k].m === m) && (!only || !ST.fk[T[k].t]); }); }
  function show() { var d = deck(); if (!d.length) { $('#fl').textContent = '🎉 No cards here. You know them all!'; return; } i = (i + d.length) % d.length; var c = T[d[i]]; $('#fl').className = 'card flash' + (back ? ' back' : ''); $('#fl').textContent = back ? c.d : c.t; $('#fc').textContent = 'Card ' + (i + 1) + ' of ' + d.length + ' · known: ' + Object.keys(ST.fk).length + ' · tap the card to flip'; }
  $('#fl').onclick = function () { back = !back; show(); }; $('#fl').onkeydown = function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); back = !back; show(); } };
  $('#fn').onclick = function () { i++; back = false; show(); }; $('#fp').onclick = function () { i--; back = false; show(); };
  $('#fk').onclick = function () { var d = deck(); if (d.length) { ST.fk[T[d[i]].t] = 1; save(); } if (!only) i++; back = false; show(); };
  $('#fr').onclick = function () { var d = deck(); if (d.length) { delete ST.fk[T[d[i]].t]; save(); } i++; back = false; show(); };
  $('#fs').onclick = function () { order = shuffle(order); i = 0; back = false; show(); };
  $('#fo').onclick = function () { only = !only; this.textContent = only ? 'All cards' : 'Only cards to review'; i = 0; show(); };
  $('#fm').onchange = function () { i = 0; back = false; show(); };
  show();
});

/* ---------- cheat sheets ---------- */
var CHEAT = {
  1: ['A DBMS defines, constructs, manipulates, shares, protects and maintains a database.', 'Database system = database + DBMS. Meta-data lives in the catalog.', 'Problems with file processing: redundancy, inconsistency, isolation, program–data dependence.', 'Database approach: self-describing; program–data independence and data abstraction; multiple views; sharing and multiuser transactions (concurrency control, atomicity, isolation).', 'Actors on the scene: DBA, designers, end users (casual, naive/parametric, sophisticated, stand-alone), analysts and programmers. Behind the scene: DBMS implementers, tool developers, operators.', 'Avoid a DBMS for simple, real-time, embedded or single-user apps (overhead).', 'History: hierarchical/network (1960s) → relational (Codd, 1970) → object, Web, XML → NoSQL.'],
  2: ['Data models: conceptual (ER), representational (relational), physical (storage).', 'Schema = intension (rarely changes); state = extension (changes often). Empty, initial, valid state; schema evolution.', 'Three levels: external (views), conceptual, internal. Mappings between levels.', 'Logical independence: change conceptual, keep views. Physical independence: change internal, keep conceptual.', 'Languages: DDL, SDL, VDL, DML (high-level/set-at-a-time vs low-level/record-at-a-time). SQL does them all.', 'Components: DDL compiler → catalog; query compiler → optimizer; precompiler → DML compiler; runtime processor; stored data manager.', 'Architectures: centralised; 2-tier (client + DB server, ODBC/JDBC); 3-tier (client, application server, DB server); n-tier.', 'Classify DBMSs by data model, number of users, sites (centralised/distributed, homogeneous/heterogeneous), cost and purpose.'],
  3: ['Symbols: rectangle = entity; double rectangle = weak; diamond = relationship; double diamond = identifying; oval = attribute.', 'Underline = key; dashed underline = partial key; double oval = multivalued; dashed oval = derived; ovals on an oval = composite.', 'Cardinality ratio (max): 1:1, 1:N, M:N, written beside the diamond.', 'Participation (min): total = double line, partial = single line. (min,max) notation: min 0 = partial.', 'Degree: binary 2, ternary 3. Recursive = same entity in two roles (write role names).', 'Relationship attributes describe the pairing (Hours on WORKS_ON). For 1:N they may move to the N side.', 'Weak entity: no key of its own, owner, identifying relationship, total participation, partial key. Full key = owner key + partial key.', 'Draw: nouns → entities/attributes; verbs → relationships; set ratio and participation; refine. Alternatives: crow\'s foot, UML.'],
  4: ['Relation = table; tuple = row; attribute = column; domain = atomic values. Degree = number of attributes; cardinality = number of tuples.', 'Superkey ⊇ candidate key (minimal superkey) → one chosen as primary key (underlined); others are UNIQUE.', 'Entity integrity: PK never NULL. Referential integrity: FK matches an existing PK or is NULL.', 'Insert can violate domain, key, entity or referential integrity; delete only referential (RESTRICT / CASCADE / SET NULL).', 'Mapping: (1) strong entity → relation; (2) weak → owner PK + partial key; (3) 1:1 → FK on total side; (4) 1:N → FK on N side; (5) M:N → new relation; (6) multivalued → new relation; (7) n-ary → new relation.'],
  5: ['CREATE TABLE t (col TYPE constraints, PRIMARY KEY(...), FOREIGN KEY(...) REFERENCES t2(...) ON DELETE CASCADE);', 'Types: INT, DECIMAL(i,j), CHAR(n), VARCHAR(n), DATE, BOOLEAN.', 'ALTER TABLE t ADD col TYPE; DROP TABLE t [CASCADE|RESTRICT].', 'Constraints: NOT NULL, DEFAULT, CHECK(cond), UNIQUE, PRIMARY KEY, FOREIGN KEY, CONSTRAINT name.', 'INSERT INTO t VALUES (...); UPDATE t SET c = v WHERE ...; DELETE FROM t WHERE ...  (no WHERE = every row!)', 'SELECT [DISTINCT] cols FROM t [JOIN ... ON ...] WHERE ... GROUP BY ... HAVING ... ORDER BY ... [DESC];', 'LIKE \'A%\', BETWEEN a AND b, IS NULL, IN (subquery), EXISTS. WHERE filters rows; HAVING filters groups.', 'CREATE VIEW v AS SELECT ...; views = virtual tables, external schemas, security.', 'GRANT priv ON t TO u [WITH GRANT OPTION]; REVOKE priv ON t FROM u; DENY priv ON t TO u (DENY beats GRANT).']
};
route('cheat', function (el) {
  el.innerHTML = '<h1>📋 Cheat sheets</h1><div class="row noprint"><button onclick="window.print()">🖨 Print / save as PDF</button></div>' + MODS.map(function (m) { return '<div class="card mod m' + m.n + '"><h2 style="color:var(--mc)">Module ' + m.n + ': ' + esc(m.t) + '</h2><ul>' + CHEAT[m.n].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>'; }).join('');
});

/* ---------- setup guide ---------- */
route('setup', function (el) {
  var S = [
    ['DB Browser for SQLite (easiest, all systems)', ['Download from sqlitebrowser.org and install it.', 'Click New Database and name it school.db.', 'Cancel the table wizard. Open the Execute SQL tab, type your SQL and press ▶ (Ctrl+Enter).', 'Click Write Changes (Ctrl+S) to save.'], 'sqlite3 --version'],
    ['Microsoft SQL Server Developer + SSMS (Windows)', ['Download SQL Server Developer edition (free) from microsoft.com/sql-server and choose the Basic install.', 'Install SQL Server Management Studio (SSMS) separately.', 'In SSMS, connect to Server name localhost (or .\\SQLEXPRESS) with Windows Authentication. Tick "Trust server certificate" if asked.', 'Click New Query, then run CREATE DATABASE school; USE school;', 'GRANT, DENY and REVOKE work for real here. Create a test login: CREATE LOGIN ama WITH PASSWORD = \'Strong#Pass1\'; CREATE USER ama FOR LOGIN ama;'], 'sqlcmd -S localhost -Q "SELECT @@VERSION;"'],
    ['SQL Server on macOS or Linux (Docker)', ['Install Docker Desktop.', 'Run the SQL Server container (command below), choosing your own strong password.', 'Connect with Azure Data Studio or VS Code (mssql extension) on localhost, port 1433, user sa.'], 'docker run -e "ACCEPT_EULA=Y" -e "MSSQL_SA_PASSWORD=YourStrong#Pass1" -p 1433:1433 -d mcr.microsoft.com/mssql/server:2022-latest'],
    ['MySQL Community Server + Workbench', ['Install MySQL Server and MySQL Workbench from dev.mysql.com (Windows: MySQL Installer → Developer Default).', 'Set a root password and keep port 3306.', 'Open the Local instance connection in Workbench and run CREATE DATABASE school; USE school;', 'Practise privileges with CREATE USER and GRANT (MySQL has no DENY).'], 'mysql --version'],
    ['PostgreSQL + pgAdmin', ['Install from postgresql.org/download (it includes pgAdmin 4).', 'Keep port 5432 and remember the postgres password.', 'Open pgAdmin, then Query Tool, and run your SQL.'], 'psql --version'],
    ['ER diagram tools', ['draw.io (app.diagrams.net): More Shapes → Entity Relation. See the "Draw diagrams" tab for the steps.', 'ERDPlus (erdplus.com): it makes Chen ER diagrams and converts them to a relational schema.', 'Or use paper and pencil. That is what you will do in the exam!'], '']
  ];
  el.innerHTML = '<h1>🛠️ Setup guide</h1><p>You can do everything in this hub without installing anything (try the <a href="#/lab">SQL lab</a>). For your coursework and labs, install one of these:</p>' + S.map(function (s, i) { return '<div class="card"><h3>' + (i + 1) + '. ' + esc(s[0]) + '</h3><ol>' + s[1].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' + (s[2] ? '<div class="ap eg" style="margin:.4rem 0"><pre>$ ' + esc(s[2]) + '</pre></div>' : '') + '</div>'; }).join('');
});

/* ---------- progress + backup ---------- */
route('progress', function (el) {
  var h = '<h1>📊 My progress</h1>';
  MODS.forEach(function (m) {
    h += '<div class="card mod m' + m.n + '"><h3>Module ' + m.n + ': ' + esc(m.t) + '</h3><div class="bar"><i style="width:' + modPct(m) + '%"></i></div><div class="tw"><table class="t" style="margin-top:.5rem"><tr><th>Topic</th><th>Best quiz score</th></tr>' + m.topics.map(function (t) { var s = ST.topics[t.id]; return '<tr><td><a href="#/t/' + t.id + '">' + t.id + ' ' + esc(t.t) + '</a></td><td>' + (s ? (s.best >= 8 ? '✅ ' : '') + s.best + '/15' : '—') + '</td></tr>'; }).join('') + '</table></div></div>';
  });
  h += '<div class="card"><h3>🛠️ Projects</h3><table class="t"><tr><th>Project</th><th>Live session</th><th>Built myself</th></tr>' + SPECS.map(function (s) { var P = ST.proj[s.id] || {}; return '<tr><td>' + esc(s.t) + '</td><td>' + (P.best != null ? P.best + '%' : P.idx ? 'in progress' : '—') + '</td><td>' + (P.build != null ? P.build + '/100' : '—') + '</td></tr>'; }).join('') + '</table></div>';
  h += '<div class="card"><h3>📝 Exams &amp; 💰 game</h3><p>Mid-semester: <b>' + (ST.exams.mid == null ? '—' : ST.exams.mid + '%') + '</b> · End-of-semester: <b>' + (ST.exams.end == null ? '—' : ST.exams.end + '%') + '</b> · Best game prize: <b>' + money(ST.game.best || 0) + '</b> · Flashcards known: <b>' + Object.keys(ST.fk).length + '</b></p></div>';
  h += '<div class="card"><h3>💾 Back up or move your progress</h3><p class="small">Progress is stored only in this browser. Copy this code and paste it on another device to restore.</p><textarea id="bk" rows="3" readonly></textarea><div class="row" style="margin-top:.4rem"><button id="bkc">📋 Copy code</button></div><p class="small" style="margin-top:.8rem">Restore (replaces progress on this device):</p><textarea id="bi" rows="3" placeholder="Paste a backup code"></textarea><div class="row" style="margin-top:.4rem"><button class="alt" id="bir">Restore</button><button class="ghost" id="wipe">🗑 Reset all progress</button></div></div>';
  el.innerHTML = h;
  var o = JSON.parse(JSON.stringify(ST)); delete o.examRun; $('#bk').value = btoa(unescape(encodeURIComponent(JSON.stringify(o))));
  $('#bkc').onclick = function () { $('#bk').select(); try { navigator.clipboard.writeText($('#bk').value); } catch (e) { document.execCommand('copy'); } toast('Backup code copied'); };
  $('#bir').onclick = function () { try { var d = JSON.parse(decodeURIComponent(escape(atob($('#bi').value.trim())))); if (!d.topics || !d.set) throw 1; ST = d; defaults(); save(); toast('Progress restored ✔'); render(); } catch (e) { toast('That backup code is not valid'); } };
  $('#wipe').onclick = function () { ask('Delete ALL progress on this device?', function () { try { localStorage.removeItem(KEY); } catch (e) { } ST = {}; defaults(); save(); render(); }); };
});
