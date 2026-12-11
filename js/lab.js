/* SQL lab (real SQLite via sql.js, loaded only when needed) + simulated DCL + ER builder with grader */
var SQLJS = null, SQLWAIT = [];
function loadSql(cb) {
  if (SQLJS) return cb(SQLJS);
  SQLWAIT.push(cb); if (SQLWAIT.length > 1) return;
  var s = document.createElement('script'); s.src = 'vendor/sql-wasm.js';
  s.onload = function () { initSqlJs({ locateFile: function (f) { return 'vendor/' + f; } }).then(function (S) { SQLJS = S; SQLWAIT.forEach(function (f) { f(S); }); SQLWAIT = []; }).catch(function (e) { SQLWAIT.forEach(function (f) { f(null, e); }); SQLWAIT = []; }); };
  s.onerror = function () { SQLWAIT.forEach(function (f) { f(null, 'Could not load the SQL engine. Check your connection.'); }); SQLWAIT = []; };
  document.head.appendChild(s);
}
function splitSql(t) {
  var out = [], cur = '', q = null;
  t = t.replace(/--[^\n]*/g, '');
  for (var i = 0; i < t.length; i++) { var c = t[i]; if (q) { if (c === q) q = null; } else if (c === "'" || c === '"') q = c; if (c === ';' && !q) { if (cur.trim()) out.push(cur.trim()); cur = ''; } else cur += c; }
  if (cur.trim()) out.push(cur.trim()); return out;
}
/* ----- simulated GRANT / REVOKE / DENY (SQLite has no users) ----- */
function Dcl() { this.users = { dba: 1 }; this.roles = {}; this.member = {}; this.p = {}; }
Dcl.prototype.run = function (s) {
  var m, P = this.p, self = this, u = function (x) { return x.toLowerCase(); };
  if ((m = s.match(/^create\s+(user|login)\s+(\w+)/i))) { this.users[u(m[2])] = 1; return '👤 User ' + m[2] + ' created.'; }
  if ((m = s.match(/^create\s+role\s+(\w+)/i))) { this.roles[u(m[1])] = 1; return '👥 Role ' + m[1] + ' created.'; }
  if ((m = s.match(/^grant\s+(\w+)\s+to\s+(\w+)\s*$/i)) && this.roles[u(m[1])]) { (this.member[u(m[2])] = this.member[u(m[2])] || {})[u(m[1])] = 1; return '✅ ' + m[2] + ' is now a member of role ' + m[1] + '.'; }
  if ((m = s.match(/^(grant|deny)\s+([\w\s,]+?)\s+on\s+(\w+)\s+to\s+(\w+)(\s+with\s+grant\s+option)?$/i))) {
    var act = m[1].toUpperCase(), who = u(m[4]), tb = u(m[3]);
    m[2].split(',').forEach(function (pv) { pv = pv.trim().toUpperCase(); if (pv === 'ALL' || pv === 'ALL PRIVILEGES') ['SELECT', 'INSERT', 'UPDATE', 'DELETE'].forEach(function (x) { set(x); }); else set(pv); });
    function set(pv) { var k = who + '|' + tb + '|' + pv; if (act === 'GRANT') { if (!P[k] || P[k].a !== 'DENY') P[k] = { a: 'GRANT', go: !!m[5] }; else P[k] = { a: 'DENY' }; } else P[k] = { a: 'DENY' }; }
    if (!this.users[who] && !this.roles[who]) this.users[who] = 1;
    return (act === 'GRANT' ? '✅ GRANT ' : '⛔ DENY ') + m[2].trim().toUpperCase() + ' on ' + m[3] + ' to ' + m[4] + (m[5] ? ' (WITH GRANT OPTION)' : '') + (act === 'GRANT' && Object.keys(P).some(function (k) { return k.indexOf(who + '|' + tb + '|') === 0 && P[k].a === 'DENY'; }) ? ' (note: a DENY still blocks some privileges)' : '');
  }
  if ((m = s.match(/^revoke\s+([\w\s,]+?)\s+on\s+(\w+)\s+from\s+(\w+)/i))) {
    var n = 0; m[1].split(',').forEach(function (pv) { var k = u(m[3]) + '|' + u(m[2]) + '|' + pv.trim().toUpperCase(); if (P[k]) { delete P[k]; n++; } });
    return '↩️ REVOKE done: ' + n + ' privilege(s) removed from ' + m[3] + ' (removes a GRANT or a DENY).';
  }
  if ((m = s.match(/^can\s+(\w+)\s+(\w+)\s+on\s+(\w+)$/i))) {
    var who2 = u(m[1]), pv2 = m[2].toUpperCase(), tb2 = u(m[3]); if (who2 === 'dba') return '✅ dba (owner) can do everything.';
    var srcs = [who2].concat(Object.keys(this.member[who2] || {})), g = false, d = false;
    srcs.forEach(function (x) { var r = P[x + '|' + tb2 + '|' + pv2]; if (r) { if (r.a === 'DENY') d = true; else g = true; } });
    return d ? '⛔ ' + m[1] + ' is DENIED ' + pv2 + ' on ' + m[3] + ' (DENY beats GRANT).' : g ? '✅ ' + m[1] + ' CAN ' + pv2 + ' on ' + m[3] + '.' : '🚫 ' + m[1] + ' has no ' + pv2 + ' privilege on ' + m[3] + '.';
  }
  if (/^show\s+grants$/i.test(s)) { var ks = Object.keys(P); return ks.length ? '<table class="t"><tr><th>User/role</th><th>Table</th><th>Privilege</th><th>State</th></tr>' + ks.map(function (k) { var p = k.split('|'); return '<tr><td>' + esc(p[0]) + '</td><td>' + esc(p[1]) + '</td><td>' + p[2] + '</td><td>' + (P[k].a === 'DENY' ? '⛔ DENY' : '✅ GRANT' + (P[k].go ? ' (+grant option)' : '')) + '</td></tr>'; }).join('') + '</table>' : 'No privileges set yet.'; }
  return null;
};
function resTable(r) { return '<div class="tw"><table class="t"><tr>' + r.columns.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr>' + r.values.map(function (v) { return '<tr>' + v.map(function (c) { return '<td>' + (c === null ? '<i class="muted">NULL</i>' : esc(c)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>'; }
function newDb(S) { var d = new S.Database(); d.run('PRAGMA foreign_keys = ON;'); return d; }
function runScript(db, dcl, text) {
  var out = [];
  splitSql(text).forEach(function (st) {
    if (out.stop) return;
    var sim = dcl.run(st); if (sim !== null) { out.push('<div class="why">' + sim + '</div>'); return; }
    try { var r = db.exec(st); if (r.length) r.forEach(function (x) { out.push(resTable(x)); }); else out.push('<div class="fb ok">✔ ' + esc(st.split('\n')[0].slice(0, 70)) + (db.getRowsModified() ? ' (' + db.getRowsModified() + ' row(s))' : '') + '</div>'); }
    catch (e) { out.push('<div class="fb no">✖ ' + esc(e.message) + '<br><span class="small muted">in: ' + esc(st.slice(0, 90)) + '</span></div>' + sqlHint(e.message)); out.stop = 1; }
  });
  return out.join('');
}
function sqlHint(m) {
  var h = /no such table/i.test(m) ? 'Create the table first (CREATE TABLE …), or load a sample database.' : /UNIQUE constraint|PRIMARY KEY/i.test(m) ? 'Key constraint: that key value already exists. Each primary key value must be unique.' : /NOT NULL/i.test(m) ? 'A NOT NULL column (or a primary key) was left empty.' : /FOREIGN KEY/i.test(m) ? 'Referential integrity: the foreign key value does not exist in the referenced table, or rows still refer to the row you are deleting.' : /CHECK constraint/i.test(m) ? 'A CHECK rule rejected that value.' : /syntax error/i.test(m) ? 'Syntax: check commas between columns, brackets and the semicolon after each statement.' : '';
  return h ? '<div class="hintbox">💡 ' + h + '</div>' : '';
}
var SAMPLE = {
  'COMPANY (textbook data)': "CREATE TABLE DEPARTMENT(Dname VARCHAR(15) NOT NULL UNIQUE, Dnumber INT PRIMARY KEY, Mgr_ssn CHAR(9), Mgr_start_date DATE);\nCREATE TABLE EMPLOYEE(Fname VARCHAR(15), Minit CHAR(1), Lname VARCHAR(15), Ssn CHAR(9) PRIMARY KEY, Bdate DATE, Address VARCHAR(40), Sex CHAR(1), Salary DECIMAL(10,2) CHECK (Salary > 0), Super_ssn CHAR(9) REFERENCES EMPLOYEE(Ssn), Dno INT REFERENCES DEPARTMENT(Dnumber));\nCREATE TABLE DEPT_LOCATIONS(Dnumber INT REFERENCES DEPARTMENT(Dnumber) ON DELETE CASCADE, Dlocation VARCHAR(15), PRIMARY KEY (Dnumber, Dlocation));\nCREATE TABLE PROJECT(Pname VARCHAR(15) UNIQUE, Pnumber INT PRIMARY KEY, Plocation VARCHAR(15), Dnum INT REFERENCES DEPARTMENT(Dnumber));\nCREATE TABLE WORKS_ON(Essn CHAR(9) REFERENCES EMPLOYEE(Ssn) ON DELETE CASCADE, Pno INT REFERENCES PROJECT(Pnumber), Hours DECIMAL(3,1), PRIMARY KEY (Essn, Pno));\nCREATE TABLE DEPENDENT(Essn CHAR(9) REFERENCES EMPLOYEE(Ssn) ON DELETE CASCADE, Dependent_name VARCHAR(15), Sex CHAR(1), Bdate DATE, Relationship VARCHAR(8), PRIMARY KEY (Essn, Dependent_name));\nINSERT INTO DEPARTMENT VALUES ('Research',5,'333445555','1988-05-22'),('Administration',4,'987654321','1995-01-01'),('Headquarters',1,'888665555','1981-06-19');\nINSERT INTO EMPLOYEE VALUES ('James','E','Borg','888665555','1937-11-10','450 Stone, Houston TX','M',55000,NULL,1),('Franklin','T','Wong','333445555','1955-12-08','638 Voss, Houston TX','M',40000,'888665555',5),('Jennifer','S','Wallace','987654321','1941-06-20','291 Berry, Bellaire TX','F',43000,'888665555',4),('John','B','Smith','123456789','1965-01-09','731 Fondren, Houston TX','M',30000,'333445555',5),('Alicia','J','Zelaya','999887777','1968-01-19','3321 Castle, Spring TX','F',25000,'987654321',4),('Ramesh','K','Narayan','666884444','1962-09-15','975 Fire Oak, Humble TX','M',38000,'333445555',5),('Joyce','A','English','453453453','1972-07-31','5631 Rice, Houston TX','F',25000,'333445555',5),('Ahmad','V','Jabbar','987987987','1969-03-29','980 Dallas, Houston TX','M',25000,'987654321',4);\nINSERT INTO DEPT_LOCATIONS VALUES (1,'Houston'),(4,'Stafford'),(5,'Bellaire'),(5,'Sugarland'),(5,'Houston');\nINSERT INTO PROJECT VALUES ('ProductX',1,'Bellaire',5),('ProductY',2,'Sugarland',5),('ProductZ',3,'Houston',5),('Computerization',10,'Stafford',4),('Reorganization',20,'Houston',1),('Newbenefits',30,'Stafford',4);\nINSERT INTO WORKS_ON VALUES ('123456789',1,32.5),('123456789',2,7.5),('666884444',3,40),('453453453',1,20),('453453453',2,20),('333445555',2,10),('333445555',3,10),('333445555',10,10),('333445555',20,10),('999887777',30,30),('999887777',10,10),('987987987',10,35),('987987987',30,5),('987654321',30,20),('987654321',20,15),('888665555',20,NULL);\nINSERT INTO DEPENDENT VALUES ('333445555','Alice','F','1986-04-05','Daughter'),('333445555','Theodore','M','1983-10-25','Son'),('333445555','Joy','F','1958-05-03','Spouse'),('987654321','Abner','M','1942-02-28','Spouse'),('123456789','Michael','M','1988-01-04','Son');\nSELECT name AS tables_loaded FROM sqlite_master WHERE type='table';",
  'UNIVERSITY (textbook Fig 1.2)': "CREATE TABLE STUDENT(Name VARCHAR(20), Student_number INT PRIMARY KEY, Class INT, Major VARCHAR(4));\nCREATE TABLE COURSE(Course_name VARCHAR(30), Course_number VARCHAR(10) PRIMARY KEY, Credit_hours INT, Department VARCHAR(4));\nCREATE TABLE SECTION(Section_identifier INT PRIMARY KEY, Course_number VARCHAR(10) REFERENCES COURSE(Course_number), Semester VARCHAR(6), Year INT, Instructor VARCHAR(15));\nCREATE TABLE GRADE_REPORT(Student_number INT REFERENCES STUDENT(Student_number), Section_identifier INT REFERENCES SECTION(Section_identifier), Grade CHAR(1), PRIMARY KEY (Student_number, Section_identifier));\nCREATE TABLE PREREQUISITE(Course_number VARCHAR(10) REFERENCES COURSE(Course_number), Prerequisite_number VARCHAR(10) REFERENCES COURSE(Course_number), PRIMARY KEY (Course_number, Prerequisite_number));\nINSERT INTO STUDENT VALUES ('Smith',17,1,'CS'),('Brown',8,2,'CS');\nINSERT INTO COURSE VALUES ('Intro to Computer Science','CS1310',4,'CS'),('Data Structures','CS3320',4,'CS'),('Discrete Mathematics','MATH2410',3,'MATH'),('Database','CS3380',3,'CS');\nINSERT INTO SECTION VALUES (85,'MATH2410','Fall',2007,'King'),(92,'CS1310','Fall',2007,'Anderson'),(102,'CS3320','Spring',2008,'Knuth'),(112,'MATH2410','Fall',2008,'Chang'),(119,'CS1310','Fall',2008,'Anderson'),(135,'CS3380','Fall',2008,'Stone');\nINSERT INTO GRADE_REPORT VALUES (17,112,'B'),(17,119,'C'),(8,85,'A'),(8,92,'A'),(8,102,'B'),(8,135,'A');\nINSERT INTO PREREQUISITE VALUES ('CS3380','CS3320'),('CS3380','MATH2410'),('CS3320','CS1310');\nSELECT name AS tables_loaded FROM sqlite_master WHERE type='table';"
};
var LABEX = {
  'Joins': "SELECT E.Fname, E.Lname, D.Dname\nFROM EMPLOYEE E JOIN DEPARTMENT D ON E.Dno = D.Dnumber\nORDER BY D.Dname;",
  'GROUP BY + HAVING': "SELECT Dno, COUNT(*) AS Staff, AVG(Salary) AS Avg_salary\nFROM EMPLOYEE\nGROUP BY Dno\nHAVING COUNT(*) > 2;",
  'Nested query': "SELECT Fname, Lname FROM EMPLOYEE\nWHERE Dno IN (SELECT Dnumber FROM DEPARTMENT WHERE Dname = 'Research');",
  'Self-join (supervisor)': "SELECT E.Fname AS Employee, S.Fname AS Supervisor\nFROM EMPLOYEE E LEFT JOIN EMPLOYEE S ON E.Super_ssn = S.Ssn;",
  'View': "CREATE VIEW WORKS_ON1 AS\n  SELECT Fname, Lname, Pname, Hours\n  FROM EMPLOYEE, PROJECT, WORKS_ON\n  WHERE Ssn = Essn AND Pno = Pnumber;\nSELECT * FROM WORKS_ON1 WHERE Pname = 'ProductX';",
  'Referential integrity test': "-- department 7 does not exist, so this fails:\nINSERT INTO EMPLOYEE (Fname, Lname, Ssn, Salary, Dno) VALUES ('Ama','Mensah','111222333',30000,7);",
  'GRANT / DENY / REVOKE': "CREATE USER ama;\nCREATE ROLE staff;\nGRANT SELECT ON EMPLOYEE TO staff;\nGRANT staff TO ama;\nGRANT INSERT ON EMPLOYEE TO ama;\nDENY SELECT ON EMPLOYEE TO ama;\nCAN ama SELECT ON EMPLOYEE;\nCAN ama INSERT ON EMPLOYEE;\nREVOKE SELECT ON EMPLOYEE FROM ama;\nCAN ama SELECT ON EMPLOYEE;\nSHOW GRANTS;"
};
route('lab', function (el) {
  el.innerHTML = '<div class="crumb"><a href="#/projects">Projects</a> › SQL lab</div><h1>🧪 SQL lab</h1><p>A real SQL engine (SQLite) running in your browser. End each statement with a semicolon. <b>GRANT, REVOKE, DENY, CREATE USER and CREATE ROLE are simulated</b>, and two check commands are added: <code>CAN user PRIV ON table;</code> and <code>SHOW GRANTS;</code>. Press <b>Ctrl+Enter</b> to run.</p>' +
    '<div class="card"><div class="row"><label class="small">Load sample database <select id="smp" style="width:auto"><option value="">— choose —</option>' + Object.keys(SAMPLE).map(function (k) { return '<option>' + esc(k) + '</option>'; }).join('') + SPECS.map(function (s) { return '<option value="spec:' + s.id + '">Schema: ' + esc(s.t) + '</option>'; }).join('') + '</select></label><label class="small">Example query <select id="exq" style="width:auto"><option value="">— choose —</option>' + Object.keys(LABEX).map(function (k) { return '<option>' + esc(k) + '</option>'; }).join('') + '</select></label></div>' +
    '<textarea id="lq" rows="11" spellcheck="false" aria-label="SQL editor"></textarea><div class="row" style="margin-top:.6rem"><button id="run">▶ Run</button><button class="ghost" id="rs">↺ Reset database</button><button class="ghost" id="cl">✕ Clear editor</button><button class="ghost" id="ct">📚 Show tables</button></div><div id="lo" style="margin-top:.8rem"></div></div>';
  var db = null, dcl = new Dcl(), lq = $('#lq'), lo = $('#lo');
  lq.value = ST.sql || "-- Start by loading the COMPANY sample database above, then try:\nSELECT Fname, Lname, Salary FROM EMPLOYEE WHERE Dno = 5 ORDER BY Salary DESC;";
  lo.innerHTML = '<p class="muted">⏳ Loading the SQL engine…</p>';
  loadSql(function (S, err) { if (!S) { lo.innerHTML = '<div class="fb no">' + esc(err || 'SQL engine failed to load.') + '</div>'; return; } db = newDb(S); lo.innerHTML = '<p class="fb ok">✔ SQL engine ready (empty database).</p>'; if (ST.sql && /create table/i.test(ST.sql)) go2(); });
  function go2() { if (!db) return; ST.sql = lq.value; save(); lo.innerHTML = runScript(db, dcl, lq.value); }
  $('#run').onclick = go2; lq.onkeydown = function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); go2(); } };
  $('#rs').onclick = function () { if (SQLJS) { db = newDb(SQLJS); dcl = new Dcl(); lo.innerHTML = '<p class="fb ok">Database reset (empty).</p>'; } };
  $('#cl').onclick = function () { lq.value = ''; lq.focus(); };
  $('#ct').onclick = function () { if (!db) return; var r = db.exec("SELECT name FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%'"); lo.innerHTML = r.length ? r[0].values.map(function (v) { var info = db.exec('PRAGMA table_info(' + v[0] + ')')[0], fk = db.exec('PRAGMA foreign_key_list(' + v[0] + ')'); return '<div class="card"><b>' + esc(v[0]) + '</b>: ' + (info ? info.values.map(function (c) { return (c[5] ? '<u><b>' + esc(c[1]) + '</b></u>' : esc(c[1])) + ' <span class="small muted">' + esc(c[2]) + '</span>'; }).join(', ') : '') + (fk.length ? '<br><span class="small">FK: ' + fk[0].values.map(function (f) { return esc(f[3] + ' → ' + f[2] + '(' + f[4] + ')'); }).join('; ') + '</span>' : '') + '</div>'; }).join('') : '<p>No tables yet.</p>'; };
  $('#smp').onchange = function () { var v = this.value; if (!v || !SQLJS) return; db = newDb(SQLJS); dcl = new Dcl(); if (v.indexOf('spec:') === 0) { var sp = specById(v.slice(5)); lq.value = ddl(mapSpec(sp)) + "\n\nSELECT name FROM sqlite_master WHERE type='table';"; } else lq.value = SAMPLE[v]; go2(); lq.value = v.indexOf('spec:') === 0 ? lq.value : "SELECT * FROM EMPLOYEE;".replace('EMPLOYEE', v.indexOf('UNIV') === 0 ? 'STUDENT' : 'EMPLOYEE'); this.value = ''; };
  $('#exq').onchange = function () { if (this.value) { lq.value = LABEX[this.value]; this.value = ''; lq.focus(); } };
});

/* ----- ER builder (try it yourself) + rubric grader ----- */
function parseAttrs(s) {
  return s.split(',').map(function (x) { return x.trim(); }).filter(Boolean).map(function (t) {
    var m;
    if ((m = t.match(/^\*(.+)$/))) return { n: m[1].trim(), k: 'key' };
    if ((m = t.match(/^~(.+)$/))) return { n: m[1].trim(), k: 'partial' };
    if ((m = t.match(/^\{(.+)\}$/))) return { n: m[1].trim(), k: 'multi' };
    if ((m = t.match(/^\((.+)\)$/))) return { n: m[1].trim(), k: 'der', from: '?' };
    if ((m = t.match(/^(\w+)\s*\[(.+)\]$/))) return { n: m[1], k: 'comp', parts: m[2].split(/[\s;]+/).filter(Boolean) };
    return { n: t };
  });
}
function attrText(a) { return a.k === 'key' ? '*' + a.n : a.k === 'partial' ? '~' + a.n : a.k === 'multi' ? '{' + a.n + '}' : a.k === 'der' ? '(' + a.n + ')' : a.k === 'comp' ? a.n + '[' + a.parts.join(' ') + ']' : a.n; }
function builderSpec(M) {
  var n = M.e.length, cols = n <= 4 ? 2 : 3, W = cols === 2 ? 1100 : 1400, rows = Math.ceil(n / cols), H = Math.max(620, rows * 380 + 120);
  var sp = { sz: [W, H], ents: [], rels: [] };
  M.e.forEach(function (e, i) { var c = i % cols, r = Math.floor(i / cols); sp.ents.push({ n: e.n, x: Math.round(W / cols * (c + 0.5)), y: Math.round(190 + r * 380 + (c % 2 ? 60 : 0)), weak: e.weak, owner: e.owner, attrs: parseAttrs(e.a) }); });
  var seen = {};
  M.r.forEach(function (r) {
    var es = [r.a, r.b].concat(r.c ? [r.c] : []).map(function (x) { return entOf(sp, x); }); if (es.some(function (x) { return !x; })) return;
    var x = es.reduce(function (s, e) { return s + e.x; }, 0) / es.length, y = es.reduce(function (s, e) { return s + e.y; }, 0) / es.length, key = es.map(function (e) { return e.n; }).sort().join('|');
    if (es[0] === es[1]) { x -= 0; y += 190; }
    var k = seen[key] = (seen[key] || 0) + 1; if (k > 1) { var dx = es[1].x - es[0].x, dy = es[1].y - es[0].y, L = Math.hypot(dx, dy) || 1; x += -dy / L * 110 * (k % 2 ? 1 : -1) * Math.ceil((k - 1) / 2); y += dx / L * 110 * (k % 2 ? 1 : -1) * Math.ceil((k - 1) / 2); }
    var rel = { n: r.n, x: Math.round(x), y: Math.round(y), ends: [{ e: r.a, c: r.ca, tot: r.ta, role: es[0] === es[1] ? 'role 1' : '' }, { e: r.b, c: r.cb, tot: r.tb, role: es[0] === es[1] ? 'role 2' : '' }].concat(r.c ? [{ e: r.c, c: 'P' }] : []), attrs: (r.at || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean) };
    var we = entOf(sp, r.b), oe = entOf(sp, r.a);
    if (r.id && we && we.weak) { we.ident = [r.n, rel.x, rel.y]; we.owner = we.owner || r.a; return; }
    if (r.id && oe && oe.weak) { oe.ident = [r.n, rel.x, rel.y]; oe.owner = oe.owner || r.b; return; }
    sp.rels.push(rel);
  });
  return sp;
}
function specCmds(sp) {
  var pos = layoutSpec(sp), out = [];
  sp.ents.forEach(function (e) { out.push(cmdEntity(e)); });
  allRels(sp).forEach(function (r) { out = out.concat(cmdRel(r, 1, 1)); (r.attrs || []).forEach(function (a) { var p = pos[aid(r.n, a)]; out.push(['A', aid(r.n, a), p[0], p[1], a, { p: r.n }]); }); });
  sp.ents.forEach(function (e) { e.attrs.forEach(function (a) { out = out.concat(cmdAttr(pos, e, a)); }); });
  return out;
}
function gradeER(M, spec) {
  var fb = [], ent = 0, entMax = 0, att = 0, attMax = 0, rel = 0, relMax = 0, map = {};
  function same(a, list) { return match(a, list); }
  spec.ents.forEach(function (se) {
    entMax += 2; var be = M.e.filter(function (e) { return same(e.n, se.n + (se.alt ? '|' + se.alt : '') + '|' + se.n.replace(/_/g, ' ')); })[0];
    if (!be) { fb.push(['no', 'Missing an entity type. Hint: re-read "' + strip(se.clue).slice(0, 70) + '…"']); return; }
    map[se.n] = be.n; ent++;
    if (!!be.weak === !!se.weak) { ent++; fb.push(['ok', be.n + ' ✓' + (se.weak ? ' (weak)' : '')]); } else fb.push(['no', be.n + ': should it be ' + (se.weak ? 'weak? It has no key of its own.' : 'strong? It has its own key.')]);
    var ba = parseAttrs(be.a);
    se.attrs.forEach(function (sa) {
      if (!sa.k) return; attMax++;
      var f = ba.filter(function (a) { return same(a.n, sa.n + (sa.alt ? '|' + sa.alt : '')); })[0];
      var nm = { key: 'key', partial: 'partial key', multi: 'multivalued', der: 'derived', comp: 'composite' }[sa.k];
      if (f && (f.k === sa.k || (sa.k === 'key' && f.k === 'partial' && se.weak))) { att++; } else if (f) fb.push(['no', se.n + ': one attribute should be marked ' + nm + '.']); else fb.push(['no', se.n + ': a ' + nm + ' attribute is missing.']);
    });
  });
  allRels(spec).forEach(function (sr) {
    relMax += 3; var names = sr.ends.map(function (e) { return map[e.e]; });
    if (names.some(function (x) { return !x; })) { fb.push(['no', 'Relationship between ' + sr.ends.map(function (e) { return e.e; }).join(' and ') + ' can\'t be checked until those entities exist.']); return; }
    var cand = M.r.filter(function (r) { var bn = [r.a, r.b].concat(r.c ? [r.c] : []); return bn.length === names.length && names.slice().sort().join('|') === bn.slice().sort().join('|'); });
    if (!cand.length) { fb.push(['no', 'Missing a relationship between ' + names.join(' and ') + '.']); return; }
    var br = cand.filter(function (r) { return same(r.n, sr.n + (sr.alt ? '|' + sr.alt : '')); })[0] || cand[0]; rel++;
    if (sr.ends.length === 2) {
      var ca = br.a === names[0] ? [br.ca, br.cb, br.ta, br.tb] : [br.cb, br.ca, br.tb, br.ta];
      var norm = function (c) { return c === '1' ? '1' : 'N'; };
      if (norm(ca[0]) === norm(sr.ends[0].c) && norm(ca[1]) === norm(sr.ends[1].c)) rel++; else fb.push(['no', br.n + ': check the cardinality ratio (' + sr.ends[0].e + ' : ' + sr.ends[1].e + ').']);
      if (!!ca[2] === !!sr.ends[0].tot && !!ca[3] === !!sr.ends[1].tot) rel++; else fb.push(['no', br.n + ': check the participation (total = must take part).']);
    } else rel += 2;
    if ((sr.attrs || []).length && !(br.at || '').trim()) fb.push(['no', br.n + ': this relationship has attribute(s) of its own.']);
  });
  var s = [Math.round(40 * ent / Math.max(1, entMax)), Math.round(30 * att / Math.max(1, attMax)), Math.round(30 * rel / Math.max(1, relMax))];
  return { s: s, t: s[0] + s[1] + s[2], fb: fb };
}
route('build', function (el, id) {
  var spec = id && id !== 'free' ? specById(id) : null, key = 'b_' + (id || 'free');
  var M = ST[key] || { e: [], r: [] };
  el.innerHTML = '<div class="crumb"><a href="#/projects">Projects</a> › ER builder</div><h1>🧱 ' + (spec ? 'Build it yourself: ' + esc(spec.t) : 'Free ER builder') + '</h1>' +
    (spec ? '<details class="card" open><summary><b>📋 Requirements</b></summary><ul class="brief">' + spec.brief.map(function (b) { return '<li>' + b + '</li>'; }).join('') + '</ul><p class="small"><b>Rubric (100):</b> Entities &amp; weak entities 40 · Special attributes (keys, composite, multivalued, derived) 30 · Relationships, cardinality &amp; participation 30. Pass mark 60.</p></details>' : '<p>Draw any ER diagram. It is laid out automatically in Chen notation.</p>') +
    '<div class="live"><div><div id="stg"></div></div><div>' +
    '<div class="card"><h3>➕ Entity type</h3><input id="en" placeholder="Name, e.g. STUDENT"><input id="ea" style="margin-top:.4rem" placeholder="Attributes, e.g. *Index_no, Name[First Last], {Phone}, (Age), Dob"><p class="small muted">* key · ~ partial key · {multivalued} · (derived) · Name[part part] composite</p><label class="row small"><input type="checkbox" id="ew" style="width:auto;min-height:auto"> Weak entity</label><select id="eo" style="margin-top:.3rem"><option value="">Owner (only for weak entities)</option></select><div class="row" style="margin-top:.4rem"><button id="addE">Add / update entity</button></div><div id="elist" class="small"></div></div>' +
    '<div class="card"><h3>➕ Relationship</h3><input id="rn" placeholder="Name, e.g. ENROLS"><div class="row" style="margin-top:.4rem"><select id="ra" style="flex:2"></select><select id="rca" style="flex:1"><option>1</option><option>N</option><option>M</option></select><label class="small"><input type="checkbox" id="rta" style="width:auto;min-height:auto"> total</label></div><div class="row" style="margin-top:.4rem"><select id="rb" style="flex:2"></select><select id="rcb" style="flex:1"><option>1</option><option selected>N</option><option>M</option></select><label class="small"><input type="checkbox" id="rtb" style="width:auto;min-height:auto"> total</label></div><select id="rc" style="margin-top:.4rem"><option value="">Third entity (only for ternary)</option></select><input id="rat" style="margin-top:.4rem" placeholder="Relationship attributes, e.g. Grade, Hours"><label class="row small"><input type="checkbox" id="rid" style="width:auto;min-height:auto"> Identifying (owner → weak entity)</label><div class="row" style="margin-top:.4rem"><button id="addR">Add relationship</button></div><div id="rlist" class="small"></div></div>' +
    '<div class="row">' + (spec ? '<button class="alt" id="grade">✅ Check &amp; mark my diagram</button><button class="ghost" onclick="go(\'p/' + spec.id + '\')">🎅 Solve with Santa</button>' : '') + '<button class="ghost" id="png">⬇ PNG</button><button class="ghost" id="clr">🗑 Clear</button></div><div id="gr"></div></div></div>';
  var Sg = makeStage($('#stg'), [1100, 620]);
  Sg.ctrl.innerHTML = '<button class="sm ghost" style="color:#fff" data-z="1">＋</button><button class="sm ghost" style="color:#fff" data-z="-1">－</button>';
  Sg.ctrl.onclick = function (e) { var z = e.target.getAttribute('data-z'); if (z) Sg.zoom(+z * 0.25); };
  function draw() {
    ST[key] = M; save();
    var sp = builderSpec(M); Sg.resize(sp.sz[0], sp.sz[1]); Sg.board.anim = false; var cm = []; try { cm = specCmds(sp); cm.forEach(function (c) { Sg.board.add(c); }); } catch (e) { } Sg.board.anim = true; draw.cmds = cm; draw.sz = sp.sz;
    var opts = M.e.map(function (e) { return '<option>' + esc(e.n) + '</option>'; }).join('');
    $('#ra').innerHTML = opts; $('#rb').innerHTML = opts; $('#rc').innerHTML = '<option value="">Third entity (only for ternary)</option>' + opts; $('#eo').innerHTML = '<option value="">Owner (only for weak entities)</option>' + opts; if (M.e.length > 1) $('#rb').selectedIndex = 1;
    $('#elist').innerHTML = M.e.map(function (e, i) { return '<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--bd)"><span><b>' + esc(e.n) + '</b>' + (e.weak ? ' (weak of ' + esc(e.owner || '?') + ')' : '') + ': ' + esc(e.a) + '</span><span><button class="sm ghost" data-ee="' + i + '">✏️</button><button class="sm ghost" data-de="' + i + '">✕</button></span></div>'; }).join('');
    $('#rlist').innerHTML = M.r.map(function (r, i) { return '<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--bd)"><span><b>' + esc(r.n) + '</b>' + (r.id ? ' (identifying)' : '') + ': ' + esc(r.a) + ' ' + r.ca + (r.ta ? '⫴' : '') + ' — ' + esc(r.b) + ' ' + r.cb + (r.tb ? '⫴' : '') + (r.c ? ' — ' + esc(r.c) : '') + (r.at ? ' [' + esc(r.at) + ']' : '') + '</span><button class="sm ghost" data-dr="' + i + '">✕</button></div>'; }).join('');
    Sg.say(M.e.length ? '<b>🎅</b> ' + M.e.length + ' entity type(s) and ' + M.r.length + ' relationship(s) on the board.' + (spec ? ' Press <b>Check &amp; mark</b> when you are ready.' : '') : '<b>🎅 Ho ho ho!</b> Add your first entity type using the form' + (window.innerWidth < 1000 ? ' below' : ' on the right') + '.');
  }
  $('#addE').onclick = function () {
    var n = $('#en').value.trim().toUpperCase().replace(/\s+/g, '_'); if (!n) return toast('Type an entity name');
    var e = { n: n, a: $('#ea').value, weak: $('#ew').checked ? 1 : 0, owner: $('#eo').value };
    var i = M.e.findIndex(function (x) { return x.n === n; }); if (i > -1) M.e[i] = e; else M.e.push(e);
    $('#en').value = ''; $('#ea').value = ''; $('#ew').checked = false; Sfx.play('click'); draw();
  };
  $('#addR').onclick = function () {
    var n = $('#rn').value.trim().toUpperCase().replace(/\s+/g, '_'); if (!n || !$('#ra').value || !$('#rb').value) return toast('Give the relationship a name and two entities');
    M.r.push({ n: n, a: $('#ra').value, b: $('#rb').value, c: $('#rc').value, ca: $('#rca').value, cb: $('#rcb').value, ta: $('#rta').checked ? 1 : 0, tb: $('#rtb').checked ? 1 : 0, at: $('#rat').value, id: $('#rid').checked ? 1 : 0 });
    $('#rn').value = ''; $('#rat').value = ''; $('#rid').checked = $('#rta').checked = $('#rtb').checked = false; Sfx.play('click'); draw();
  };
  el.addEventListener('click', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-de')) { var n = M.e[+t.getAttribute('data-de')].n; M.e.splice(+t.getAttribute('data-de'), 1); M.r = M.r.filter(function (r) { return r.a !== n && r.b !== n && r.c !== n; }); draw(); }
    if (t.hasAttribute('data-ee')) { var x = M.e[+t.getAttribute('data-ee')]; $('#en').value = x.n; $('#ea').value = x.a; $('#ew').checked = !!x.weak; $('#en').focus(); }
    if (t.hasAttribute('data-dr')) { M.r.splice(+t.getAttribute('data-dr'), 1); draw(); }
  });
  $('#png').onclick = function () { exportDiagram(draw.cmds || [], draw.sz || [1100, 620], (id || 'my') + '-er-diagram', 'png'); };
  $('#clr').onclick = function () { ask('Clear the whole diagram?', function () { M = { e: [], r: [] }; draw(); }); };
  if ($('#grade')) $('#grade').onclick = function () {
    var g = gradeER(M, spec), P = ST.proj[spec.id] = ST.proj[spec.id] || {}; P.build = Math.max(P.build || 0, g.t); save();
    $('#gr').innerHTML = '<div class="card"><h3>Mark: ' + g.t + '/100 ' + (g.t >= 60 ? '🎉 Pass' : '— keep going') + '</h3><table class="t"><tr><td>Entities &amp; weak entities</td><td>' + g.s[0] + '/40</td></tr><tr><td>Special attributes</td><td>' + g.s[1] + '/30</td></tr><tr><td>Relationships</td><td>' + g.s[2] + '/30</td></tr></table><ul class="small">' + g.fb.map(function (f) { return '<li class="' + (f[0] === 'ok' ? 'done' : '') + '">' + (f[0] === 'ok' ? '✅ ' : '⚠️ ') + esc(f[1]) + '</li>'; }).join('') + '</ul></div>';
    if (g.t >= 60) { confetti(); Sfx.play('win'); Sg.laugh(); Sg.say('<b>Ho ho ho!</b> ' + g.t + '/100. Well done!'); } else { Sfx.play('no'); Sg.say('<b>🎅</b> ' + g.t + '/100. Read my notes under the button and try again!'); }
  };
  draw();
});
