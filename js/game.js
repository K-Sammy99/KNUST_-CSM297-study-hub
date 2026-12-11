/* Prize-ladder quiz game (master-prompt format), CSM 297 only, modules as categories */
/* Hand-written multiple choice: [module, difficulty 1-3, question, correct, [wrong, wrong, wrong], explanation] */
var MCQ = [
[1, 2, 'Which is NOT one of the four DBMS functions named in the textbook?', 'Compiling programs', ['Defining', 'Constructing', 'Sharing'], 'A DBMS defines, constructs, manipulates and shares a database.'],
[1, 2, 'The Registry and the Library store different addresses for the same student. This is…', 'Data inconsistency', ['Data abstraction', 'Data independence', 'Atomicity'], 'Copies of the same fact that disagree = inconsistency, caused by redundancy.'],
[1, 3, 'A program keeps working after the DBA moves a file to a faster disk. Which characteristic made this possible?', 'Program–data independence', ['Multiple views', 'Concurrency control', 'Self-description'], 'Storage changed, programs did not: insulation between programs and data.'],
[1, 3, 'Two customers try to book the last seat at the same moment, and only one succeeds. Which DBMS feature handled this?', 'Concurrency control', ['Data abstraction', 'Backup and recovery', 'Views'], 'Concurrency control keeps simultaneous transactions from clashing.'],
[1, 2, 'A bank teller who only runs ready-made "deposit" and "withdraw" screens is a…', 'Parametric (naive) end user', ['Sophisticated end user', 'DBA', 'Casual end user'], 'Parametric users repeatedly run canned transactions.'],
[1, 3, 'Which of these is a "worker behind the scene"?', 'A tool developer', ['A database designer', 'A casual end user', 'The DBA'], 'Behind the scene: DBMS implementers, tool developers, operators and maintenance staff.'],
[1, 3, 'In which case would you most likely NOT use a DBMS?', 'Firmware in a microwave with tiny memory', ['A national exam results system', 'A mobile money platform', 'A hospital records system'], 'Embedded, real-time, single-user apps may not justify DBMS overhead.'],
[1, 2, 'A transaction that transfers money must happen completely or not at all. This property is…', 'Atomicity', ['Isolation', 'Redundancy', 'Abstraction'], 'Atomicity = all or nothing.'],
[1, 1, 'The relational model was proposed by…', 'E. F. Codd', ['Peter Chen', 'Charles Bachman', 'Bill Gates'], 'Codd proposed it at IBM in 1970.'],
[1, 3, 'Why is a database called "self-describing"?', 'Its catalog stores the definition of its own structure', ['It writes its own queries', 'It backs itself up', 'It has no schema'], 'The catalog holds the meta-data describing the database.'],
[2, 2, 'An ER diagram is an example of which kind of data model?', 'Conceptual (high-level)', ['Physical (low-level)', 'Representational', 'Hierarchical'], 'ER is close to how users see data.'],
[2, 3, 'A DBA adds an index on STUDENT(Name). Programs and the conceptual schema stay the same. This shows…', 'Physical data independence', ['Logical data independence', 'Multiple views', 'Referential integrity'], 'Internal-level change without conceptual change = physical independence.'],
[2, 3, 'A new column is added to EMPLOYEE, but the payroll view and its programs still work. This shows…', 'Logical data independence', ['Physical data independence', 'Atomicity', 'Program–operation independence'], 'Conceptual change without changing external views = logical independence.'],
[2, 2, 'Which level of the three-schema architecture describes user views?', 'External', ['Internal', 'Conceptual', 'Physical'], 'External schemas = user views.'],
[2, 2, 'SQL is a high-level DML because it is…', 'Set-at-a-time and non-procedural', ['Record-at-a-time', 'Procedural', 'Only for defining schemas'], 'SQL says WHAT data you want and returns sets of rows.'],
[2, 3, 'In a three-tier web system, where do the business rules usually live?', 'In the application (web) server', ['In the browser only', 'In the disk controller', 'In the catalog'], 'Tier 2 holds business logic and shields the database.'],
[2, 2, 'Which module picks an efficient execution plan for a query?', 'Query optimizer', ['DDL compiler', 'Precompiler', 'Loading utility'], 'The optimizer chooses join orders and indexes.'],
[2, 3, 'A bank has branch databases on different machines, all running the same DBMS software. This is a…', 'Homogeneous distributed DBMS', ['Heterogeneous distributed DBMS', 'Centralised DBMS', 'Single-user DBMS'], 'Same software at every site = homogeneous.'],
[2, 1, 'The database state is also called the…', 'Extension', ['Intension', 'Schema', 'Catalog'], 'Schema = intension; state = extension.'],
[2, 3, 'Which statement about schema and state is TRUE?', 'The schema rarely changes; the state changes with every update', ['The state never changes', 'The schema changes with every insert', 'They are the same thing'], 'Schema = structure (stable); state = data (changes).'],
[3, 2, 'Age is computed from Birth_date. In Chen notation Age is drawn as a…', 'Dashed oval', ['Double oval', 'Double rectangle', 'Diamond'], 'Derived attributes use a dashed oval.'],
[3, 2, 'A doctor may have several phone numbers. Phone is…', 'Multivalued (double oval)', ['Derived (dashed oval)', 'Composite', 'A key'], 'Several values for one entity = multivalued.'],
[3, 3, 'Ward 1 exists in both Cardiology and Maternity. In the HOSPITAL design, WARD is…', 'A weak entity owned by DEPARTMENT', ['A strong entity with key Ward_no', 'A multivalued attribute of NURSE', 'A relationship'], 'Ward_no is only unique within a department: partial key, weak entity.'],
[3, 3, 'What is the full key of the weak entity DEPENDENT (owner EMPLOYEE)?', 'Employee Ssn + Dependent_name', ['Dependent_name only', 'Sex + Birth_date', 'Ssn only'], 'Owner key + partial key.'],
[3, 2, 'Every department must have a manager. DEPARTMENT\'s participation in MANAGES is…', 'Total (double line)', ['Partial (single line)', 'Recursive', 'Derived'], 'Must take part = total participation.'],
[3, 3, 'Hours worked on a project depends on both the employee and the project. Where does Hours go?', 'On the WORKS_ON relationship', ['On EMPLOYEE', 'On PROJECT', 'It is a key'], 'It describes the M:N pairing, so it stays on the relationship.'],
[3, 3, 'Each junior doctor has at most one supervising consultant; a consultant supervises many juniors. SUPERVISES is…', 'Recursive 1:N', ['Ternary M:N', 'Binary 1:1', 'Identifying'], 'DOCTOR–DOCTOR with roles, one consultant to many juniors.'],
[3, 2, 'A relationship among SUPPLIER, PART and PROJECT has degree…', '3 (ternary)', ['2 (binary)', '1 (unary)', '4'], 'Three entity types = ternary.'],
[3, 3, 'In (min, max) notation, EMPLOYEE (1,1) WORKS_FOR means…', 'Each employee works for exactly one department', ['An employee may work for none', 'An employee works for many departments', 'A department has one employee'], 'min 1 (total), max 1.'],
[3, 3, 'In crow\'s foot notation, a circle plus a crow\'s foot at an end means…', 'Zero or more', ['Exactly one', 'One or more', 'Zero or one'], 'Circle = minimum 0; crow\'s foot = maximum many.'],
[3, 2, 'What symbol is an identifying relationship drawn with?', 'Double diamond', ['Dashed diamond', 'Double oval', 'Triangle'], 'Identifying relationships link weak entities to owners.'],
[3, 3, 'An attribute EMPLOYEE.Department_name refers to another entity type. A good refinement is to…', 'Replace it with a relationship to DEPARTMENT', ['Make it multivalued', 'Make it the key', 'Delete DEPARTMENT'], 'Attributes that reference entities become relationships.'],
[4, 2, 'STUDENT(Name, Index_no, Class, Major) has degree…', '4', ['1', '3', 'Depends on the rows'], 'Degree = number of attributes.'],
[4, 3, '{License_no, Make} is unique for every car, but License_no alone is too. {License_no, Make} is a…', 'Superkey but not a key', ['Candidate key', 'Primary key', 'Foreign key'], 'Not minimal, so only a superkey.'],
[4, 2, 'Which constraint says no primary key value may be NULL?', 'Entity integrity', ['Referential integrity', 'Domain constraint', 'Semantic constraint'], 'PK identifies tuples, so it cannot be NULL.'],
[4, 3, 'Inserting an EMPLOYEE with Dno = 7 when there is no department 7 violates…', 'Referential integrity', ['Entity integrity', 'Key constraint', 'Domain constraint'], 'The FK value must match an existing PK (or be NULL).'],
[4, 3, 'Which operation can ONLY violate referential integrity?', 'Delete', ['Insert', 'Update of a non-key value', 'Select'], 'Deleting a referenced row breaks references.'],
[4, 3, 'Mapping a 1:N WORKS_FOR (DEPARTMENT 1 : N EMPLOYEE): the foreign key goes…', 'In EMPLOYEE (the N side)', ['In DEPARTMENT', 'In a new relation always', 'Nowhere'], 'Step 4: FK on the N side.'],
[4, 3, 'Mapping an M:N WORKS_ON with attribute Hours gives…', 'WORKS_ON(Essn, Pno, Hours) with PK (Essn, Pno)', ['Hours added to EMPLOYEE', 'A FK in PROJECT', 'Nothing; M:N is dropped'], 'Step 5: new relation with both keys.'],
[4, 3, 'DEPARTMENT has multivalued Locations. Step 6 creates…', 'DEPT_LOCATIONS(Dnumber, Dlocation)', ['A comma-separated column', 'A derived attribute', 'A view'], 'One row per location, PK = both columns.'],
[4, 2, 'In the relational model, every value in a tuple must be…', 'Atomic', ['Multivalued', 'Composite', 'Unique'], 'Flat relational model: atomic values.'],
[4, 3, 'For 1:1 MANAGES where DEPARTMENT has total participation, the FK Mgr_ssn should go in…', 'DEPARTMENT', ['EMPLOYEE', 'A new relation', 'Both'], 'Put it on the total side so it is never NULL.'],
[5, 2, 'Which command removes a table AND its data?', 'DROP TABLE', ['DELETE FROM', 'ALTER TABLE', 'REVOKE'], 'DROP removes the definition and rows.'],
[5, 2, 'Which constraint rejects Dnumber = 25 when the rule is 1–20?', 'CHECK', ['UNIQUE', 'DEFAULT', 'NOT NULL'], 'CHECK enforces a condition.'],
[5, 3, 'What happens with UPDATE EMPLOYEE SET Salary = 0; (no WHERE)?', 'Every employee\'s salary becomes 0', ['Nothing happens', 'Only the first row changes', 'The table is dropped'], 'No WHERE = all rows.'],
[5, 3, 'WHERE vs HAVING: which is TRUE?', 'WHERE filters rows before grouping; HAVING filters groups after', ['They are identical', 'HAVING runs before WHERE', 'WHERE works only with aggregates'], 'Classic exam point.'],
[5, 2, 'Which keyword removes duplicate rows from a result?', 'DISTINCT', ['UNIQUE', 'GROUP', 'ONLY'], 'SELECT DISTINCT.'],
[5, 3, 'ON DELETE CASCADE on ENROL.Student_no means deleting a student…', 'Also deletes that student\'s enrolment rows', ['Is always rejected', 'Sets Student_no to NULL', 'Drops ENROL'], 'Cascade propagates the delete.'],
[5, 3, 'In SQL Server, a user is GRANTed SELECT through a role but DENYed SELECT directly. Can they select?', 'No, DENY overrides GRANT', ['Yes, GRANT wins', 'Only on Mondays', 'Only with a view'], 'DENY beats GRANT.'],
[5, 2, 'Which clause lets a user pass a privilege on to others?', 'WITH GRANT OPTION', ['WITH CHECK OPTION', 'CASCADE', 'AS ROLE'], 'Grant propagation.'],
[5, 3, 'A view that hides salaries is mainly used for…', 'Security (showing only some columns)', ['Speeding up inserts', 'Storing backups', 'Defining keys'], 'Grant SELECT on the view, not the table.'],
[5, 2, 'LIKE \'K%\' matches names that…', 'Start with K', ['End with K', 'Contain only K', 'Are NULL'], '% = any characters.'],
[5, 3, 'Which query finds employees with no supervisor?', 'SELECT * FROM EMPLOYEE WHERE Super_ssn IS NULL;', ['… WHERE Super_ssn = NULL;', '… WHERE Super_ssn = 0;', '… WHERE NOT Super_ssn;'], 'Use IS NULL, never = NULL.'],
[5, 3, 'COUNT(*) vs COUNT(Salary) on a column with NULLs:', 'COUNT(*) counts all rows; COUNT(Salary) skips NULLs', ['They are always equal', 'COUNT(*) skips NULLs', 'COUNT(Salary) counts NULLs'], 'Aggregates ignore NULL except COUNT(*).']
];
var LADDER_DEF = [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 125000, 250000, 500000, 1000000];
function gset() {
  var A = ST.admin; A.prizes = A.prizes && A.prizes.length === 15 ? A.prizes : LADDER_DEF.slice(); A.safe = A.safe || [4, 9];
  A.ll = A.ll || { fifty: 1, aud: 1, phone: 1, exp: 1 }; A.tsec = A.tsec || { easy: 60, normal: 45, hard: 30 }; A.custom = A.custom || []; if (A.timer == null) A.timer = 1; return A;
}
/* build the question pool for a category (0 = all modules) */
function gamePool(cat) {
  var P = [], mods = cat ? [cat] : [1, 2, 3, 4, 5];
  MCQ.forEach(function (m, i) { if (mods.indexOf(m[0]) > -1) P.push({ id: 'm' + i, m: m[0], d: m[1], q: m[2], c: m[3], o: m[4], w: m[5] }); });
  gset().custom.forEach(function (m, i) { if (mods.indexOf(+m.m) > -1 || !cat) P.push({ id: 'c' + i, m: +m.m, d: +m.d, q: m.q, c: m.c, o: m.o, w: m.w || '' }); });
  MODS.forEach(function (M) {
    if (mods.indexOf(M.n) < 0) return;
    var terms = []; M.topics.forEach(function (t) { t.k.forEach(function (k) { terms.push(k); }); });
    M.topics.forEach(function (t) {
      t.k.forEach(function (k, j) { var dis = terms.filter(function (x) { return x[0] !== k[0]; }); P.push({ id: 'k' + t.id + '.' + j, m: M.n, d: 1, q: 'Which term matches: “' + k[1] + '”?', c: k[0], o: dis.map(function (x) { return x[0]; }), w: k[0] + ': ' + k[1], pick: 1 }); });
      var answers = t.q.map(function (x) { return String(x[1]).split('|')[0]; });
      t.q.forEach(function (x, j) {
        if (/true or false|yes\/no/i.test(x[0])) return;
        var c = String(x[1]).split('|')[0], num = /^\d+$/.test(c);
        var dis = num ? [String(+c + 1), String(Math.max(0, +c - 1)), String(+c + 2)] : answers.filter(function (a, k) { return k !== j && !/^\d+$/.test(a) && nz(a) !== nz(c) && !match(a, x[1]); });
        if (dis.length < 3) return;
        P.push({ id: 'f' + t.id + '.' + j, m: M.n, d: 2, q: x[0], c: c, o: dis, w: 'Answer: ' + c + (x[2] ? ' · ' + x[2] : ''), pick: !num });
      });
    });
  });
  return P;
}
function pickGame(seed, cat, diff) {
  var r = seeded(seed), P = gamePool(+cat || 0), used = {}, Q = [];
  var plan = { easy: [1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3], normal: [1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3], hard: [2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3] }[diff] || [];
  plan.forEach(function (d) {
    var c = shuffle(P.filter(function (p) { return p.d === d && !used[p.id]; }), r);
    if (!c.length) c = shuffle(P.filter(function (p) { return !used[p.id]; }), r);
    var q = c[0]; used[q.id] = 1;
    var wrong = q.pick ? shuffle(q.o, r).slice(0, 3) : q.o.slice(0, 3), opts = shuffle([q.c].concat(wrong), r);
    Q.push({ id: q.id, m: q.m, d: q.d, q: q.q, o: opts, a: opts.indexOf(q.c), w: q.w });
  });
  return Q;
}
var BADGES = { first: ['🎄', 'First game', 'Played your first game'], safe1: ['🛡️', 'Safe at last', 'Reached the first safe haven'], safe2: ['🏰', 'Halfway hero', 'Reached GH₵32,000'], million: ['👑', 'Millionaire', 'Won the grand prize'], nolife: ['💪', 'No help needed', 'Won 10+ questions without lifelines'], daily: ['📅', 'Daily player', 'Played a daily challenge'], challenger: ['🎯', 'Challenger', 'Sent or accepted a challenge'], party: ['🎉', 'Party host', 'Played party mode'], walker: ['🚶', 'Wise walker', 'Walked away with a prize'] };
function award(k) { var G = ST.game; if (!G.ach[k]) { G.ach[k] = today(); save(); toast('🏅 Achievement: ' + BADGES[k][1]); } }

route('game', function (el, arg, q) {
  var A = gset(), G = ST.game;
  if (q.seed || q.daily) return lobby(q);
  lobby(q);
  function lobby(q) {
    var daily = q.daily, chal = q.seed && q.from ? q : null;
    var catName = function (c) { return +c ? 'Module ' + c + ': ' + MODS[c - 1].t : 'All modules (mixed)'; };
    var top = (G.lb || []).slice(0, 10);
    el.innerHTML = '<div class="gs">' +
      '<div class="row" style="justify-content:space-between"><h1 style="margin:.2rem 0">💰 CSM 297 Prize Ladder</h1><span class="small">Win up to <b>' + money(A.prizes[14]) + '</b> (pretend money!)</span></div>' +
      (chal ? '<div class="dlg"><h3>🎯 ' + esc(q.from) + ' challenges you!</h3><p>They won <b>' + money(q.score || 0) + '</b> (' + (q.lvl || 0) + ' correct) on <b>' + esc(catName(q.cat)) + '</b>, ' + esc(q.diff || 'normal') + ' level. You get <b>exactly the same questions</b>. Can you beat them?</p><button class="gbtn" id="acc">Accept the challenge ▶</button></div>' : '') +
      (daily ? '<div class="dlg"><h3>📅 Daily challenge: ' + today() + '</h3><p>Everyone gets the same 15 questions today (all modules, normal level). ' + (G.daily[today()] != null ? 'Your result today: <b>' + money(G.daily[today()]) + '</b>. You can play again for practice.' : '') + '</p><button class="gbtn" id="dly">Play today\'s challenge ▶</button></div>' : '') +
      '<div class="glay"><div>' +
      '<div class="row"><label style="flex:1 1 200px">Your name <input id="gn" maxlength="20" value="' + esc(G.name || '') + '" placeholder="e.g. Ama"></label><label style="flex:1 1 220px">Category <select id="gc"><option value="0">All modules (mixed)</option>' + MODS.map(function (m) { return '<option value="' + m.n + '"' + (+q.cat === m.n ? ' selected' : '') + '>Module ' + m.n + ': ' + esc(m.t) + '</option>'; }).join('') + '</select></label><label style="flex:1 1 140px">Difficulty <select id="gd"><option value="easy">Easy</option><option value="normal" selected>Normal</option><option value="hard">Hard</option></select></label></div>' +
      '<div class="row" style="margin:.6rem 0"><label class="row small"><input type="checkbox" id="gt" style="width:auto;min-height:auto" ' + (A.timer ? 'checked' : '') + '> ⏱ Timer</label><label class="row small"><input type="checkbox" id="gso" style="width:auto;min-height:auto" ' + (ST.set.sound ? 'checked' : '') + '> 🔊 Sound effects</label><label class="row small"><input type="checkbox" id="gmu" style="width:auto;min-height:auto" ' + (ST.set.music ? 'checked' : '') + '> 🎵 Music</label></div>' +
      '<button class="gbtn" id="start" style="font-size:1.4rem;padding:.8rem 2rem;min-height:64px">▶ START GAME</button> ' +
      '<button class="ghost" style="color:#fff;border-color:#6E83D8" id="party">🎉 Party mode (same phone)</button> <button class="ghost" style="color:#fff;border-color:#6E83D8" onclick="go(\'game?daily=1\')">📅 Daily challenge</button>' +
      '<div class="dlg"><h3>📖 How to play</h3><ul class="small"><li>Answer 15 multiple-choice questions on CSM 297. They get harder as you climb.</li><li>Pick an answer, then confirm <b>Final answer</b>. You can change your mind before confirming.</li><li><b>Safe havens</b> at ' + A.safe.map(function (i) { return money(A.prizes[i]); }).join(' and ') + ': a wrong answer drops you back to the last safe haven you passed.</li><li><b>Walk away</b> at any time and keep what you have won so far.</li><li>Lifelines: <b>50:50</b>, <b>Ask the Audience</b>, <b>Phone a Friend</b> and <b>Ask the Expert</b> (Santa!).</li><li>Share a <b>challenge link</b> after your game so friends play the same questions.</li></ul></div>' +
      '</div><div>' +
      '<div class="dlg"><h3>🏆 Leaderboard (this device)</h3>' + (top.length ? '<ol class="small">' + top.map(function (x) { return '<li>' + esc(x.n) + ': <b>' + money(x.p) + '</b> <span style="opacity:.7">(' + esc(x.c) + ', ' + x.dt + ')</span></li>'; }).join('') + '</ol>' : '<p class="small">No games yet.</p>') + '</div>' +
      '<div class="dlg"><h3>🏅 Achievements</h3>' + Object.keys(BADGES).map(function (k) { return '<span class="badge" style="' + (G.ach[k] ? '' : 'opacity:.3') + '" title="' + esc(BADGES[k][2]) + '">' + BADGES[k][0] + ' ' + BADGES[k][1] + '</span>'; }).join('') + '</div>' +
      '<div class="dlg"><h3>📈 My statistics</h3><p class="small">Games: <b>' + G.hist.length + '</b> · Best: <b>' + money(G.best || 0) + '</b> · Total won: <b>' + money(G.hist.reduce(function (s, h) { return s + h.p; }, 0)) + '</b> · Accuracy: <b>' + (G.hist.length ? Math.round(100 * G.hist.reduce(function (s, h) { return s + h.ok; }, 0) / Math.max(1, G.hist.reduce(function (s, h) { return s + h.asked; }, 0))) : 0) + '%</b></p><button class="sm ghost" style="color:#fff" id="hist">📜 Game history</button> <button class="sm ghost" style="color:#fff" onclick="go(\'settings\')">⚙️ Game settings</button></div>' +
      '</div></div></div>';
    $('#gso').onchange = function () { ST.set.sound = this.checked ? 1 : 0; save(); };
    $('#gmu').onchange = function () { ST.set.music = this.checked ? 1 : 0; save(); };
    $('#gt').onchange = function () { A.timer = this.checked ? 1 : 0; save(); };
    function opts() { G.name = ($('#gn').value || '').trim() || 'Player'; save(); return { cat: $('#gc').value, diff: $('#gd').value, name: G.name }; }
    $('#start').onclick = function () { var o = opts(); play({ seed: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), cat: o.cat, diff: o.diff, name: o.name }); };
    if ($('#acc')) $('#acc').onclick = function () { var o = opts(); award('challenger'); play({ seed: q.seed, cat: q.cat || 0, diff: q.diff || 'normal', name: o.name, vs: { n: q.from, p: +q.score || 0, l: +q.lvl || 0 } }); };
    if ($('#dly')) $('#dly').onclick = function () { var o = opts(); award('daily'); play({ seed: 'daily-' + today(), cat: 0, diff: 'normal', name: o.name, daily: 1 }); };
    $('#party').onclick = function () {
      var m = modal('<h3>🎉 Party mode</h3><p>Players take turns on this device with <b>the same questions</b>. Enter names, one per line:</p><textarea id="pn" rows="4">' + esc(G.name || 'Player 1') + '\nPlayer 2</textarea><button class="alt" id="pgo" style="margin-top:.6rem">Start party ▶</button>');
      $('#pgo').onclick = function () { var names = $('#pn').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 8); if (names.length < 2) return toast('Enter at least 2 names'); m.remove(); award('party'); var o = opts(); play({ seed: 'party-' + Date.now().toString(36), cat: o.cat, diff: o.diff, name: names[0], party: { names: names, i: 0, res: [] } }); };
    };
    $('#hist').onclick = function () { modal('<h3>📜 Game history</h3>' + (G.hist.length ? '<div class="tw"><table class="t"><tr><th>Date</th><th>Player</th><th>Category</th><th>Result</th><th>Prize</th></tr>' + G.hist.slice().reverse().slice(0, 30).map(function (h) { return '<tr><td>' + h.dt + '</td><td>' + esc(h.n) + '</td><td>' + esc(h.c) + '</td><td>' + h.st + ' (' + h.ok + '/' + h.asked + ')</td><td>' + money(h.p) + '</td></tr>'; }).join('') + '</table></div>' : '<p>No games yet.</p>')); };
  }
  function play(cfg) {
    var Qs = pickGame(cfg.seed, cfg.cat, cfg.diff), lvl = 0, sel = -1, locked = false, timer = null, left = 0, used = { fifty: 0, aud: 0, phone: 0, exp: 0 }, removed = [], t0 = Date.now(), wrongQ = null, catName = +cfg.cat ? 'Module ' + cfg.cat : 'Mixed';
    Music.santaStart();
    onCleanup(function () { clearInterval(timer); Music.santaStop(); });
    function secured() { var s = 0; A.safe.forEach(function (i) { if (lvl > i) s = A.prizes[i]; }); return s; }
    function current() { return lvl ? A.prizes[lvl - 1] : 0; }
    function draw() {
      var Q = Qs[lvl]; sel = -1; locked = false; removed = [];
      el.innerHTML = '<div class="gs"><div class="glay"><div>' +
        '<div class="stat"><span>Q ' + (lvl + 1) + ' / 15</span><span>🎯 Playing for ' + money(A.prizes[lvl]) + '</span><span>💼 Won ' + money(current()) + '</span><span>🛡️ Safe ' + money(secured()) + '</span>' + (A.timer ? '<span class="tm" id="tm"></span>' : '') + '</div>' +
        (cfg.vs ? '<p class="small">🎯 vs ' + esc(cfg.vs.n) + ': ' + money(cfg.vs.p) + '</p>' : cfg.party ? '<p class="small">🎉 ' + esc(cfg.name) + '\'s turn (' + (cfg.party.i + 1) + ' of ' + cfg.party.names.length + ')</p>' : '') +
        '<div class="gq" id="gq">' + esc(Q.q) + '<div class="small" style="opacity:.7;margin-top:.3rem">Module ' + Q.m + ' · ' + ['', 'easy', 'medium', 'hard'][Q.d] + '</div></div>' +
        '<div class="opts">' + Q.o.map(function (o, i) { return '<button class="op" data-i="' + i + '"><b>' + 'ABCD'[i] + ':</b>' + esc(o) + '</button>'; }).join('') + '</div>' +
        '<div id="gmsg"></div><div class="row" style="margin-top:.8rem;justify-content:space-between"><div class="ll">' +
        [['fifty', '50:50'], ['aud', '👥 Audience'], ['phone', '📞 Friend'], ['exp', '🎅 Expert']].map(function (l) { var lim = A.ll[l[0]]; return lim ? '<button data-ll="' + l[0] + '" class="' + (used[l[0]] >= lim ? 'used' : '') + '" title="' + l[1] + ' (' + (lim - used[l[0]]) + ' left)"' + (used[l[0]] >= lim ? ' disabled' : '') + '>' + l[1] + '</button>' : ''; }).join('') +
        '</div><button class="ghost" style="color:#fff;border-color:#E7C15A" id="walk">🚶 Walk away with ' + money(current()) + '</button></div></div>' +
        '<ul class="lad">' + A.prizes.map(function (p, i) { return i; }).reverse().map(function (i) { return '<li class="' + (i === lvl ? 'cur ' : '') + (i < lvl ? 'done ' : '') + (A.safe.indexOf(i) > -1 ? 'safe' : '') + '"><span>' + (i + 1) + '</span><span>' + (A.safe.indexOf(i) > -1 ? '🛡️ ' : '') + money(A.prizes[i]) + '</span></li>'; }).join('') + '</ul></div></div>';
      Sfx.play('q'); var cur = $('.lad .cur', el); if (cur && cur.scrollIntoView && window.innerWidth < 900) { var L = $('.lad', el); L.scrollTop = cur.offsetTop - L.offsetTop - 50; }
      $$('.op', el).forEach(function (b) { b.onclick = function () { if (locked) return; choose(+b.getAttribute('data-i')); }; });
      $$('[data-ll]', el).forEach(function (b) { b.onclick = function () { lifeline(b.getAttribute('data-ll'), b); }; });
      $('#walk').onclick = function () { if (locked) return; ask('Walk away with ' + money(current()) + '?', function () { if (!locked) end('walked'); }); };
      if (A.timer) { left = A.tsec[cfg.diff] || 45; tick(); clearInterval(timer); timer = setInterval(tick, 1000); }
    }
    function tick() { var t = $('#tm'); if (!t) return; if (locked) return; t.textContent = '⏱ ' + left; if (left <= 5) Sfx.play('click'); if (left-- <= 0) { clearInterval(timer); wrongQ = Qs[lvl]; reveal(-1); } }
    function choose(i) {
      if (removed.indexOf(i) > -1) return;
      sel = i; Sfx.play('click'); $$('.op', el).forEach(function (b, k) { b.classList.toggle('sel', k === i); });
      $('#gmsg').innerHTML = '<div class="dlg suspense"><b>Is "' + 'ABCD'[i] + ': ' + esc(Qs[lvl].o[i]) + '" your final answer?</b><div class="row" style="margin-top:.5rem"><button class="gbtn" id="fin">✔ Final answer</button><button class="ghost" style="color:#fff" id="chg">↺ Change answer</button></div></div>';
      $('#fin').onclick = function () { if (locked) return; locked = true; clearInterval(timer); this.disabled = true; $('#chg').disabled = true; $$('.op,[data-ll],#walk', el).forEach(function (b) { b.disabled = true; }); Sfx.play('sus'); $('#gq').classList.add('suspense'); setTimeout(function () { reveal(sel); }, 2100); };
      $('#chg').onclick = function () { sel = -1; $$('.op', el).forEach(function (b) { b.classList.remove('sel'); }); $('#gmsg').innerHTML = ''; };
    }
    function reveal(i) {
      locked = true; var Q = Qs[lvl], ok = i === Q.a, bs = $$('.op', el); $('#gq').classList.remove('suspense');
      bs[Q.a].classList.add('right'); if (i > -1 && !ok) bs[i].classList.add('wrong');
      var qs = ST.game.qs = ST.game.qs || {}; var r = qs[Q.id] = qs[Q.id] || [0, 0]; r[1]++; if (ok) r[0]++; save();
      if (ok) {
        lvl++; Sfx.play(A.safe.indexOf(lvl - 1) > -1 || lvl === 15 ? 'win' : 'ok');
        if (A.safe.indexOf(lvl - 1) > -1) { confetti(); award(lvl - 1 === A.safe[0] ? 'safe1' : 'safe2'); }
        $('#gmsg').innerHTML = '<div class="dlg">✅ <b>Correct!</b> ' + esc(Q.w) + (A.safe.indexOf(lvl - 1) > -1 ? '<br>🛡️ <b>Safe haven reached!</b> ' + money(A.prizes[lvl - 1]) + ' is guaranteed.' : '') + '</div>';
        setTimeout(function () { if (lvl >= 15) end('won'); else draw(); }, 2600);
      } else { wrongQ = Q; Sfx.play('no'); $('#gmsg').innerHTML = '<div class="dlg">❌ ' + (i < 0 ? '<b>Time is up!</b>' : '<b>Wrong.</b>') + ' The answer was <b>' + 'ABCD'[Q.a] + ': ' + esc(Q.o[Q.a]) + '</b>. ' + esc(Q.w) + '</div>'; setTimeout(function () { end('lost'); }, 3200); }
    }
    function lifeline(k, btn) {
      if (locked || used[k] >= A.ll[k]) return; used[k]++; Sfx.play('whoosh'); btn.classList.add('used'); if (used[k] >= A.ll[k]) btn.disabled = true;
      var Q = Qs[lvl], r = Math.random, acc = { 1: 0.92, 2: 0.8, 3: 0.65 }[Q.d], wrongs = [0, 1, 2, 3].filter(function (x) { return x !== Q.a && removed.indexOf(x) < 0; });
      if (k === 'fifty') { var rm = shuffle(wrongs).slice(0, 2); removed = removed.concat(rm); rm.forEach(function (x) { $$('.op', el)[x].classList.add('gone'); }); $('#gmsg').innerHTML = '<div class="dlg">✂️ 50:50: two wrong answers removed.</div>'; }
      if (k === 'aud') {
        var live = [0, 1, 2, 3].filter(function (x) { return removed.indexOf(x) < 0; }), top = r() < acc ? Q.a : wrongs[Math.floor(r() * wrongs.length)], pct = {}, rest = 100, main = Math.round({ 1: 62, 2: 50, 3: 40 }[Q.d] + r() * 18);
        pct[top] = main; rest -= main; live.filter(function (x) { return x !== top; }).forEach(function (x, j, arr) { var v = j === arr.length - 1 ? rest : Math.round(rest * (0.3 + r() * 0.4)); pct[x] = v; rest -= v; });
        $('#gmsg').innerHTML = '<div class="dlg"><b>👥 The audience voted:</b><div class="pollbar">' + [0, 1, 2, 3].map(function (x) { return '<div data-h="' + (pct[x] || 0) + '"><span>' + (pct[x] || 0) + '%</span><em>' + 'ABCD'[x] + '</em></div>'; }).join('') + '</div></div>';
        setTimeout(function () { $$('.pollbar div', el).forEach(function (d) { d.style.height = (+d.getAttribute('data-h') * 1.4) + 'px'; }); }, 60);
      }
      if (k === 'phone') {
        var fr = shuffle(['Kofi (Level 400, CS)', 'Abena (teaching assistant)', 'Yaw (DBA at a bank)', 'Esi (your study partner)'])[0], sure = r() < acc, pickA = sure ? Q.a : wrongs[Math.floor(r() * wrongs.length)], conf = sure ? 60 + Math.round(r() * 35) : 30 + Math.round(r() * 30);
        $('#gmsg').innerHTML = '<div class="dlg">📞 <b>Calling ' + esc(fr) + '…</b><p id="ph" style="margin:.4rem 0">☎️ Ring ring…</p></div>';
        setTimeout(function () { var p = $('#ph'); if (p) p.innerHTML = '🗣️ "Hmm… I think it\'s <b>' + 'ABCD'[pickA] + ': ' + esc(Q.o[pickA]) + '</b>. I\'m about <b>' + conf + '%</b> sure."<div class="bar" style="margin-top:.3rem"><i style="width:' + conf + '%"></i></div>'; }, 1500);
      }
      if (k === 'exp') {
        var right = r() < 0.95, pe = right ? Q.a : wrongs[0], ce = right ? 85 + Math.round(r() * 12) : 55;
        $('#gmsg').innerHTML = '<div class="dlg row" style="align-items:flex-start;flex-wrap:nowrap"><div style="width:70px;flex:none">' + SANTA_SVG + '</div><div><b>🎅 Expert Santa says:</b> "I\'d go with <b>' + 'ABCD'[pe] + ': ' + esc(Q.o[pe]) + '</b>." <br><span class="small">' + (right ? 'Reason: ' + esc(Q.w) : 'My elves are not completely sure about this one…') + '</span><div class="small">Confidence: <b>' + ce + '%</b></div><div class="bar"><i style="width:' + ce + '%"></i></div></div></div>';
        Music.laugh();
      }
    }
    function end(st) {
      clearInterval(timer); Music.santaStop();
      var prize = st === 'won' ? A.prizes[14] : st === 'walked' ? current() : secured(), asked = lvl + (st === 'lost' ? 1 : 0), secs = Math.round((Date.now() - t0) / 1000), lifeUsed = used.fifty + used.aud + used.phone + used.exp;
      var h = { dt: today(), n: cfg.name, c: catName + (cfg.daily ? ' (daily)' : ''), st: st, p: prize, ok: lvl, asked: asked, lvl: lvl, s: secs };
      G.hist.push(h); if (G.hist.length > 200) G.hist.shift(); G.best = Math.max(G.best || 0, prize);
      G.lb = (G.lb || []).concat([{ n: cfg.name, p: prize, c: catName, dt: today() }]).sort(function (a, b) { return b.p - a.p; }).slice(0, 20);
      if (cfg.daily) G.daily[today()] = Math.max(G.daily[today()] || 0, prize);
      award('first'); if (st === 'won') award('million'); if (st === 'walked' && prize) award('walker'); if (lvl >= 10 && !lifeUsed) award('nolife');
      save();
      if (st === 'won') { confetti(); setTimeout(confetti, 800); Sfx.play('win'); Music.laugh(); }
      var base = location.href.split('#')[0], link = base + '#/game?seed=' + encodeURIComponent(cfg.seed) + '&cat=' + cfg.cat + '&diff=' + cfg.diff + '&from=' + encodeURIComponent(cfg.name) + '&score=' + prize + '&lvl=' + lvl;
      var party = cfg.party; if (party) party.res.push({ n: cfg.name, p: prize, l: lvl });
      el.innerHTML = '<div class="gs"><div style="text-align:center"><h1>' + (st === 'won' ? '👑 GRAND PRIZE WINNER!' : st === 'walked' ? '🚶 You walked away' : '❌ Game over') + '</h1><div style="font-size:2.4rem;font-weight:700;color:#E7C15A">' + money(prize) + '</div><p>' + esc(cfg.name) + ' · ' + esc(catName) + ' · ' + esc(cfg.diff) + '</p></div>' +
        '<div class="dlg"><h3>📊 Performance</h3><div class="stat"><span>✅ Correct: ' + lvl + '</span><span>🪜 Highest level: ' + lvl + ' / 15</span><span>⏱ Time: ' + Math.floor(secs / 60) + 'm ' + secs % 60 + 's</span><span>🆘 Lifelines used: ' + lifeUsed + '</span><span>🎯 Accuracy: ' + (asked ? Math.round(100 * lvl / asked) : 0) + '%</span></div>' +
        (cfg.vs ? '<p style="font-size:1.15rem;margin-top:.6rem">' + (prize > cfg.vs.p ? '🏆 You beat ' + esc(cfg.vs.n) + '!' : prize === cfg.vs.p ? '🤝 A draw with ' + esc(cfg.vs.n) + '!' : '😅 ' + esc(cfg.vs.n) + ' wins this time (' + money(cfg.vs.p) + ').') + '</p>' : '') + '</div>' +
        (wrongQ ? '<div class="dlg"><h3>📝 The question you missed</h3><p>' + esc(wrongQ.q) + '</p><p>✅ Correct answer: <b>' + 'ABCD'[wrongQ.a] + ': ' + esc(wrongQ.o[wrongQ.a]) + '</b></p><p class="small">' + esc(wrongQ.w) + '</p><p class="small"><a href="#/m/' + wrongQ.m + '">Revise Module ' + wrongQ.m + ' →</a></p></div>' : '') +
        (party ? '<div class="dlg"><h3>🎉 Party scoreboard</h3><ol>' + party.res.slice().sort(function (a, b) { return b.p - a.p; }).map(function (x) { return '<li>' + esc(x.n) + ': <b>' + money(x.p) + '</b> (' + x.l + ' correct)</li>'; }).join('') + '</ol>' + (party.i < party.names.length - 1 ? '<button class="gbtn" id="nextp">▶ ' + esc(party.names[party.i + 1]) + '\'s turn</button>' : '<p><b>🏆 Winner: ' + esc(party.res.slice().sort(function (a, b) { return b.p - a.p; })[0].n) + '</b></p>') + '</div>' : '') +
        '<div class="row" style="justify-content:center;margin-top:1rem"><button class="gbtn" id="again">🔁 Play again</button><button class="ghost" style="color:#fff" id="chal">🎯 Challenge a friend</button><button class="ghost" style="color:#fff" onclick="go(\'home\')">🏠 Home</button><button class="ghost" style="color:#fff" onclick="go(\'game\')">💰 Game lobby</button></div></div>';
      $('#again').onclick = function () { play({ seed: Date.now().toString(36), cat: cfg.cat, diff: cfg.diff, name: cfg.name }); };
      $('#chal').onclick = function () { award('challenger'); shareLink(link, '🎅 I won ' + money(prize) + ' on the CSM 297 Prize Ladder (' + catName + '). Same questions for you. Can you beat me?'); };
      if ($('#nextp')) $('#nextp').onclick = function () { party.i++; play({ seed: cfg.seed, cat: cfg.cat, diff: cfg.diff, name: party.names[party.i], party: party }); };
    }
    draw();
  }
});

/* ---------- game settings / admin (this device) ---------- */
route('settings', function (el) {
  var A = gset(), G = ST.game;
  el.innerHTML = '<div class="crumb"><a href="#/game">Prize game</a> › Settings</div><h1>⚙️ Game settings (admin)</h1><p class="small">Settings are saved on this device. Use Export/Import to copy question banks between devices or to share them with classmates.</p>' +
    '<div class="card"><h3>💰 Prize ladder &amp; safe havens</h3><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">' + A.prizes.map(function (p, i) { return '<label class="small">Level ' + (i + 1) + ' <input type="number" min="0" data-pz="' + i + '" value="' + p + '"><span><input type="checkbox" data-sf="' + i + '" style="width:auto;min-height:auto" ' + (A.safe.indexOf(i) > -1 ? 'checked' : '') + '> safe haven</span></label>'; }).join('') + '</div></div>' +
    '<div class="card"><h3>🆘 Lifelines (uses per game, 0 = off) &amp; ⏱ timer</h3><div class="row">' + [['fifty', '50:50'], ['aud', 'Audience'], ['phone', 'Phone a friend'], ['exp', 'Ask the expert']].map(function (l) { return '<label class="small">' + l[1] + ' <input type="number" min="0" max="3" data-ll="' + l[0] + '" value="' + A.ll[l[0]] + '" style="width:90px"></label>'; }).join('') + '</div><div class="row" style="margin-top:.5rem">' + ['easy', 'normal', 'hard'].map(function (d) { return '<label class="small">Seconds (' + d + ') <input type="number" min="10" max="180" data-ts="' + d + '" value="' + A.tsec[d] + '" style="width:90px"></label>'; }).join('') + '</div></div>' +
    '<div class="card"><h3>❓ My questions (' + A.custom.length + ')</h3><div id="cq"></div><h4>Add a question</h4><div class="row"><select id="qm" style="width:auto">' + MODS.map(function (m) { return '<option value="' + m.n + '">Module ' + m.n + '</option>'; }).join('') + '</select><select id="qd" style="width:auto"><option value="1">Easy</option><option value="2" selected>Medium</option><option value="3">Hard</option></select></div><input id="qq" placeholder="Question" style="margin-top:.4rem"><input id="qa" placeholder="Correct answer" style="margin-top:.4rem"><input id="qw1" placeholder="Wrong answer 1" style="margin-top:.4rem"><input id="qw2" placeholder="Wrong answer 2" style="margin-top:.4rem"><input id="qw3" placeholder="Wrong answer 3" style="margin-top:.4rem"><input id="qx" placeholder="Explanation (optional)" style="margin-top:.4rem"><div class="row" style="margin-top:.5rem"><button id="qadd">➕ Add question</button></div></div>' +
    '<div class="card"><h3>📦 Import / export</h3><div class="row"><button id="exp">⬇ Export settings &amp; questions (JSON)</button><label class="small">⬆ Import JSON <input type="file" id="imp" accept=".json,application/json"></label></div></div>' +
    '<div class="card"><h3>📊 Statistics &amp; players</h3><div id="stt"></div><div class="row" style="margin-top:.5rem"><button class="ghost" id="rstStats">Reset game stats</button><button class="ghost" id="rstSet">Restore default settings</button></div></div>';
  function listQ() { $('#cq').innerHTML = A.custom.length ? '<div class="tw"><table class="t"><tr><th>Mod</th><th>Level</th><th>Question</th><th>Answer</th><th></th></tr>' + A.custom.map(function (c, i) { return '<tr><td>' + c.m + '</td><td>' + c.d + '</td><td>' + esc(c.q) + '</td><td>' + esc(c.c) + '</td><td><button class="sm ghost" data-del="' + i + '">✕</button></td></tr>'; }).join('') + '</table></div>' : '<p class="small muted">No custom questions yet. The built-in bank is used.</p>'; }
  function stats() {
    var players = {}; G.hist.forEach(function (h) { var p = players[h.n] = players[h.n] || { g: 0, w: 0, b: 0 }; p.g++; p.w += h.p; p.b = Math.max(p.b, h.p); });
    var qs = G.qs || {}, hard = Object.keys(qs).filter(function (k) { return qs[k][1] >= 2; }).sort(function (a, b) { return qs[a][0] / qs[a][1] - qs[b][0] / qs[b][1]; }).slice(0, 5);
    var pool = gamePool(0), find = function (id) { return pool.filter(function (p) { return p.id === id; })[0]; };
    $('#stt').innerHTML = '<p class="small">Games played: <b>' + G.hist.length + '</b> · Question bank: <b>' + pool.length + '</b> questions</p>' + (Object.keys(players).length ? '<div class="tw"><table class="t"><tr><th>Player</th><th>Games</th><th>Best</th><th>Total won</th><th></th></tr>' + Object.keys(players).map(function (n) { return '<tr><td>' + esc(n) + '</td><td>' + players[n].g + '</td><td>' + money(players[n].b) + '</td><td>' + money(players[n].w) + '</td><td><button class="sm ghost" data-dp="' + esc(n) + '">Remove</button></td></tr>'; }).join('') + '</table></div>' : '') + (hard.length ? '<h4>Hardest questions so far</h4><ul class="small">' + hard.map(function (k) { var q = find(k); return q ? '<li>' + esc(q.q) + ' (' + qs[k][0] + '/' + qs[k][1] + ' correct)</li>' : ''; }).join('') + '</ul>' : '');
  }
  listQ(); stats();
  el.addEventListener('change', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-pz')) A.prizes[+t.getAttribute('data-pz')] = Math.max(0, +t.value || 0);
    if (t.hasAttribute('data-sf')) { var i = +t.getAttribute('data-sf'); A.safe = A.safe.filter(function (x) { return x !== i; }); if (t.checked) A.safe.push(i); A.safe.sort(function (a, b) { return a - b; }); }
    if (t.hasAttribute('data-ll')) A.ll[t.getAttribute('data-ll')] = Math.max(0, Math.min(3, +t.value || 0));
    if (t.hasAttribute('data-ts')) A.tsec[t.getAttribute('data-ts')] = Math.max(10, +t.value || 45);
    save(); if (t.hasAttribute('data-pz') || t.hasAttribute('data-sf') || t.hasAttribute('data-ll') || t.hasAttribute('data-ts')) toast('Saved ✔', 1200);
  });
  el.addEventListener('click', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-del')) { A.custom.splice(+t.getAttribute('data-del'), 1); save(); listQ(); }
    if (t.hasAttribute('data-dp')) { var n = t.getAttribute('data-dp'); ask('Remove all games by ' + n + '?', function () { G.hist = G.hist.filter(function (h) { return h.n !== n; }); G.lb = (G.lb || []).filter(function (h) { return h.n !== n; }); save(); stats(); }); }
  });
  $('#qadd').onclick = function () {
    var w = [$('#qw1').value, $('#qw2').value, $('#qw3').value].map(function (s) { return s.trim(); });
    if (!$('#qq').value.trim() || !$('#qa').value.trim() || w.some(function (s) { return !s; })) return toast('Fill in the question, the answer and 3 wrong answers');
    A.custom.push({ m: +$('#qm').value, d: +$('#qd').value, q: $('#qq').value.trim(), c: $('#qa').value.trim(), o: w, w: $('#qx').value.trim() }); save(); listQ();
    ['#qq', '#qa', '#qw1', '#qw2', '#qw3', '#qx'].forEach(function (s) { $(s).value = ''; }); toast('Question added ✔');
  };
  $('#exp').onclick = function () { var b = new Blob([JSON.stringify({ csm297game: 1, prizes: A.prizes, safe: A.safe, ll: A.ll, tsec: A.tsec, custom: A.custom }, null, 2)], { type: 'application/json' }); var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'csm297-game-settings.json'; a.click(); };
  $('#imp').onchange = function () { var f = this.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { try { var d = JSON.parse(r.result); if (!d.csm297game) throw 1; ['prizes', 'safe', 'll', 'tsec'].forEach(function (k) { if (d[k]) A[k] = d[k]; }); A.custom = A.custom.concat((d.custom || []).filter(function (c) { return c.q && c.c && c.o && c.o.length === 3; })); save(); render(); toast('Imported ✔'); } catch (e) { toast('That file is not a CSM 297 game export'); } }; r.readAsText(f); };
  $('#rstStats').onclick = function () { ask('Delete all game history, leaderboard and achievements on this device?', function () { ST.game = { hist: [], ach: {}, daily: {}, best: 0, name: G.name }; save(); render(); }); };
  $('#rstSet').onclick = function () { ask('Restore default prizes, safe havens, lifelines and timers? (Your questions are kept.)', function () { var c = A.custom; ST.admin = { custom: c }; save(); render(); }); };
});
