/* Live Santa sessions: layout, step generation, ER-to-relational mapping, export */
function entOf(spec, n) { return spec.ents.filter(function (e) { return e.n === n; })[0]; }
function entW(n) { return Math.max(120, tw(n, 16) + 34); }
function relW(n) { return Math.max(120, tw(n, 14) + 60); }
function attW(n) { return Math.max(84, tw(n, 14) + 30); }
function allRels(spec) {
  var r = [];
  spec.ents.forEach(function (e) { if (e.weak && e.ident) r.push({ n: e.ident[0], x: e.ident[1], y: e.ident[2], ident: 1, ends: [{ e: e.owner, c: '1', tot: 0 }, { e: e.n, c: 'N', tot: 1 }] }); });
  return r.concat(spec.rels || []);
}
function isRec(r) { return r.ends.length === 2 && r.ends[0].e === r.ends[1].e; }
function aid(owner, a) { return owner + '.' + a; }

/* ---------- attribute layout that avoids overlaps ---------- */
function segX(a, b) { /* segments a=[x1,y1,x2,y2] intersect? */
  function o(px, py, qx, qy, rx, ry) { var v = (qy - py) * (rx - qx) - (qx - px) * (ry - qy); return v > 0 ? 1 : v < 0 ? -1 : 0; }
  var o1 = o(a[0], a[1], a[2], a[3], b[0], b[1]), o2 = o(a[0], a[1], a[2], a[3], b[2], b[3]), o3 = o(b[0], b[1], b[2], b[3], a[0], a[1]), o4 = o(b[0], b[1], b[2], b[3], a[2], a[3]);
  return o1 !== o2 && o3 !== o4;
}
function segBox(s, b) {
  var x1 = s[0], y1 = s[1], x2 = s[2], y2 = s[3], t0 = 0, t1 = 1, dx = x2 - x1, dy = y2 - y1;
  var p = [-dx, dx, -dy, dy], q = [x1 - b.x1, b.x2 - x1, y1 - b.y1, b.y2 - y1];
  for (var i = 0; i < 4; i++) { if (p[i] === 0) { if (q[i] < 0) return false; } else { var t = q[i] / p[i]; if (p[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; } } }
  return t1 - t0 > 0.02;
}
function ovl(a, b) { var w = Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1), h = Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1); return w > 0 && h > 0 ? w * h : 0; }
function bx(x, y, w, h, pad) { pad = pad || 0; return { x1: x - w / 2 - pad, y1: y - h / 2 - pad, x2: x + w / 2 + pad, y2: y + h / 2 + pad }; }
function layoutSpec(spec) {
  var W = spec.sz[0], H = spec.sz[1], obs = [], segs = [], pos = {};
  spec.ents.forEach(function (e) { obs.push({ b: bx(e.x, e.y, entW(e.n), 52, 8), id: e.n }); });
  allRels(spec).forEach(function (r) {
    obs.push({ b: bx(r.x, r.y, relW(r.n), 66, 6), id: r.n });
    r.ends.forEach(function (en, i) { var E = entOf(spec, en.e); if (!E) return; if (isRec(r)) { var mx = (r.x + E.x) / 2, my = (r.y + E.y) / 2, dx = E.x - r.x, dy = E.y - r.y, L = Math.hypot(dx, dy) || 1, s = i ? 70 : -70; segs.push({ s: [r.x, r.y, mx - dy / L * s, my + dx / L * s] }); segs.push({ s: [mx - dy / L * s, my + dx / L * s, E.x, E.y] }); } else segs.push({ s: [r.x, r.y, E.x, E.y], a: r.n, b: E.n }); });
  });
  function place(id, cx, cy, label, radii, own, avoidDir) {
    var w = attW(label), h = 36, best = null, bestC = 1e12;
    radii.forEach(function (r) {
      for (var ang = 0; ang < 360; ang += 12) {
        var a = ang * Math.PI / 180, x = cx + Math.cos(a) * r * 1.25, y = cy + Math.sin(a) * r * 0.82, b = bx(x, y, w, h, 7), c = r * 2;
        if (b.x1 < 4 || b.y1 < 4 || b.x2 > W - 4 || b.y2 > H - 4) c += 1e7;
        if (avoidDir != null) { var d = Math.abs(((ang - avoidDir + 540) % 360) - 180); if (d < 55) c += 4000; }
        var line = [cx, cy, x, y];
        obs.forEach(function (o) { var ov = ovl(b, o.b); if (ov) c += 200 + ov * 6; if (o.id !== own && segBox(line, o.b)) c += 2600; });
        segs.forEach(function (s) { if (segBox(s.s, b)) c += 3200; if (segX(line, s.s) && s.a !== own && s.b !== own) c += 1400; });
        if (c < bestC) { bestC = c; best = [x, y, b, line]; }
      }
    });
    pos[id] = [Math.round(best[0]), Math.round(best[1])];
    obs.push({ b: best[2], id: id }); segs.push({ s: best[3], a: own, b: id });
    return pos[id];
  }
  spec.ents.forEach(function (e) {
    e.attrs.forEach(function (a) {
      var id = aid(e.n, a.n);
      var p = a.x ? (pos[id] = [a.x, a.y]) : place(id, e.x, e.y, a.n, [95, 130, 170, 215], e.n);
      if (a.x) obs.push({ b: bx(a.x, a.y, attW(a.n), 36, 6), id: id });
      if (a.k === 'comp') { var back = Math.atan2(e.y - p[1], e.x - p[0]) * 180 / Math.PI; (a.parts || []).forEach(function (pt) { place(aid(id, pt), p[0], p[1], pt, [62, 90, 120], id, (back + 360) % 360); }); }
    });
  });
  allRels(spec).forEach(function (r) { (r.attrs || []).forEach(function (a) { place(aid(r.n, a), r.x, r.y, a, [85, 120, 160], r.n); }); });
  return pos;
}

/* ---------- drawing commands from a spec ---------- */
function cmdEntity(e) { return ['E', e.n, e.x, e.y, e.n, { weak: e.weak }]; }
function cmdAttr(pos, e, a) {
  var id = aid(e.n, a.n), p = pos[id], out = [['A', id, p[0], p[1], a.n, { k: a.k, p: e.n }]];
  (a.parts || []).forEach(function (pt) { var q = pos[aid(id, pt)]; out.push(['A', aid(id, pt), q[0], q[1], pt, { p: id }]); });
  return out;
}
function cmdRel(r, withCard, withTot) {
  var out = [['R', r.n, r.x, r.y, r.n, { ident: r.ident }]], rec = isRec(r);
  r.ends.forEach(function (en, i) { out.push(['L', r.n + '#' + i, r.n, en.e, { c: withCard ? en.c : '', tot: withTot && en.tot, bend: rec ? (i ? 70 : -70) : 0, role: en.role }]); });
  return out;
}
function cmdRelLines(r, withCard, withTot) { return cmdRel(r, withCard, withTot).slice(1).map(function (c) { return c; }); }

/* ---------- cardinality answers ---------- */
var WORD = { '1': 'one', N: 'many', M: 'many', P: 'many' };
function cardAns(a, b) { var s = [a + ':' + b, a + 'to' + b, a + '-' + b, WORD[a] + 'to' + WORD[b], WORD[a] + '-to-' + WORD[b]]; if (a !== '1' && b !== '1') s.push('m:n', 'n:m', 'mton', 'manytomany', 'm:m', 'n:n'); return s.join('|'); }

/* ---------- build the live steps ---------- */
function firstSentence(h) { var t = strip(h); var i = t.indexOf('. '); return i > 20 && i < 200 ? t.slice(0, i + 1) : (t.length > 200 ? t.slice(0, 200) + '…' : t); }
function buildSteps(spec, pos) {
  var S = [], T = spec.kind === 'assignment' ? ['Task 1 · Entity types', 'Task 2 · Relationships', 'Task 3 · Attributes', 'Task 4 · Full diagram'] : ['Step 1 · Entity types', 'Step 2 · Relationships', 'Step 3 · Attributes', 'Step 4 · Diagram'];
  var hintName = function (n) { return 'It is a noun written in CAPITALS in the requirements. It starts with <b>' + n[0] + '</b> and has ' + n.replace(/_/g, ' ').length + ' characters.'; };
  S.push({ task: T[0], info: 1, say: spec.intro, q: 'Read the requirements on the right (or below on a phone). Then press <b>Start ▶</b> and I\'ll ask you for each part of the ER diagram.' });
  spec.ents.filter(function (e) { return !e.weak; }).forEach(function (e) {
    var k = e.attrs.filter(function (a) { return a.k === 'key'; })[0];
    S.push({ task: T[0], q: 'Requirement: <i>' + e.clue + '</i><br>What <b>entity type</b> is this? Type its name.', a: e.n + (e.alt ? '|' + e.alt : '') + '|' + e.n.replace(/_/g, ' '), hint: hintName(e.n), why: e.why || ('<b>' + e.n + '</b> is a thing with an independent existence and its own key (' + (k ? k.n : 'an identifier') + '), so it is a <b>strong entity type</b>, drawn as a single rectangle.'), draw: [cmdEntity(e)], ans: e.n });
  });
  spec.ents.filter(function (e) { return e.weak; }).forEach(function (e) {
    var own = entOf(spec, e.owner), ok = own.attrs.filter(function (a) { return a.k === 'key'; })[0], pk = e.attrs.filter(function (a) { return a.k === 'partial'; })[0];
    S.push({ task: T[0], q: 'Requirement: <i>' + e.clue + '</i><br>What entity type is this? (Careful: it has no key of its own!)', a: e.n + (e.alt ? '|' + e.alt : '') + '|' + e.n.replace(/_/g, ' '), hint: hintName(e.n), why: e.why || ('<b>' + e.n + '</b> has <b>no key of its own</b>: ' + pk.n + ' repeats under different ' + e.owner + 's. So it is a <b>weak entity type</b>, drawn as a <b>double rectangle</b>.'), draw: [cmdEntity(e)], ans: e.n });
    var r = { n: e.ident[0], x: e.ident[1], y: e.ident[2], ident: 1, ends: [{ e: e.owner, c: '1' }, { e: e.n, c: 'N', tot: 1 }] };
    S.push({ task: T[0], q: e.n + ' is weak. Which entity type is its <b>owner</b> (the one it depends on to be identified)?', a: e.owner + (own.alt ? '|' + own.alt : ''), hint: 'Which entity does the requirement say it belongs to / cannot exist without?', why: 'The owner is <b>' + e.owner + '</b>. I draw the <b>identifying relationship ' + r.n + '</b> as a <b>double diamond</b>. It is 1:N (one ' + e.owner + ' has many ' + e.n + 's), and ' + e.n + ' has <b>total participation</b> (double line) because it cannot exist without its ' + e.owner + '. Its full key will be ' + (ok ? ok.n : e.owner + '\'s key') + ' + ' + pk.n + '.', draw: cmdRel(r, 1, 1), ans: e.owner });
  });
  (spec.rels || []).forEach(function (r) {
    var A = r.ends[0], B = r.ends[1];
    if (r.ends.length === 3) {
      S.push({ task: T[1], q: 'Requirement: <i>' + r.clue + '</i><br>Here is <b>' + r.n + '</b>, linking ' + r.ends.map(function (e) { return e.e; }).join(', ') + '. How many entity types take part (its <b>degree</b>)?', a: '3|three|ternary', hint: 'Count the entity types the relationship connects.', why: r.why || ('Three entity types take part, so ' + r.n + ' is <b>ternary</b> (degree 3).'), pre: cmdRel(r, 0, 0), draw: cmdRelLines(r, 1, 1), ans: '3 (ternary)' });
    } else if (isRec(r)) {
      S.push({ task: T[1], q: 'Requirement: <i>' + r.clue + '</i><br>' + A.e + ' is linked to ' + A.e + ' itself. What do we call this kind of relationship?', a: 'recursive|unary|self-referencing|self referencing|recursive relationship', hint: 'The same entity type takes part twice, in two roles: re…', why: 'The same entity type plays two roles (<i>' + A.role + '</i> and <i>' + B.role + '</i>), so ' + r.n + ' is a <b>recursive</b> relationship. I write the <b>role names</b> on the two lines.', pre: [], draw: cmdRel(r, 0, 0), ans: 'recursive' });
      S.push({ task: T[1], q: 'What is the <b>cardinality ratio</b> of ' + r.n + ' (' + A.role + ' : ' + B.role + ')?', a: cardAns(A.c, B.c), hint: 'How many ' + B.role + 's can one ' + A.role + ' have? How many ' + A.role + 's can one ' + B.role + ' have?', why: r.why, draw: cmdRelLines(r, 1, 1), ans: A.c + ':' + B.c, rev: cardAns(B.c, A.c) });
    } else {
      var tot = r.ends.filter(function (e) { return e.tot; }).map(function (e) { return e.e; });
      S.push({ task: T[1], q: 'Requirement: <i>' + r.clue + '</i><br>I have drawn <b>' + r.n + '</b> between ' + A.e + ' and ' + B.e + '. What is its <b>cardinality ratio</b> (' + A.e + ' : ' + B.e + ')? Type 1:1, 1:N, N:1 or M:N.', a: cardAns(A.c, B.c), rev: A.c !== B.c ? cardAns(B.c, A.c) : null, hint: 'Ask: how many ' + B.e + 's can ONE ' + A.e + ' have? How many ' + A.e + 's can ONE ' + B.e + ' have?', why: 'One ' + A.e + ' relates to ' + (B.c === '1' ? 'one' : 'many') + ' ' + B.e + (B.c === '1' ? '' : 's') + ', and one ' + B.e + ' relates to ' + (A.c === '1' ? 'one' : 'many') + ' ' + A.e + (A.c === '1' ? '' : 's') + '. So the ratio is <b>' + (A.c === '1' || B.c === '1' ? A.c + ':' + B.c : 'M:N') + '</b>. I write ' + A.c + ' on the ' + A.e + ' line and ' + B.c + ' on the ' + B.e + ' line, beside the diamond.', pre: cmdRel(r, 0, 0), draw: cmdRelLines(r, 1, 0), ans: A.c + ':' + B.c });
      var pa = tot.length === 2 ? 'both|' + A.e + 'and' + B.e + '|' + B.e + 'and' + A.e : tot.length === 1 ? tot[0] + (entOf(spec, tot[0]).alt ? '|' + entOf(spec, tot[0]).alt : '') : 'neither|none|nobody|no|partial|neither side|no one';
      S.push({ task: T[1], q: 'Which side must <b>ALL</b> take part in ' + r.n + ' (<b>total participation</b>)? Type an entity name, <b>both</b>, or <b>neither</b>.', a: pa, hint: 'Look for words like "every", "each … must" or "exactly one" (total), versus "may" or "some" (partial).', why: r.why || ((tot.length ? tot.join(' and ') + ' must always take part, so total: a <b>double line</b>.' : 'Nobody is forced to take part, so both sides are <b>partial</b>: single lines.')), draw: cmdRelLines(r, 1, 1), ans: tot.length === 2 ? 'both' : tot.length ? tot[0] : 'neither' });
    }
    if ((r.attrs || []).length) {
      var cmds = []; r.attrs.forEach(function (a) { var p = pos[aid(r.n, a)]; cmds.push(['A', aid(r.n, a), p[0], p[1], a, { p: r.n }]); });
      S.push({ task: T[1], q: 'Which attribute' + (r.attrs.length > 1 ? 's describe' : ' describes') + ' the <b>' + r.n + '</b> relationship itself? Type ' + (r.attrs.length > 1 ? 'one of them' : 'it') + '.', a: r.attrs.join('|') + '|' + r.attrs.map(function (x) { return x.replace(/_/g, ' '); }).join('|') + '|date|start date|treatment date', hint: 'Look in the requirement for what is "recorded" or "kept" about this relationship.', why: '<b>' + r.attrs.join(', ') + '</b> describe' + (r.attrs.length > 1 ? '' : 's') + ' one ' + r.n + ' association. It depends on <b>both</b> sides together, not on either entity alone, so it is a <b>relationship attribute</b> and its oval hangs off the diamond.', draw: cmds, ans: r.attrs.join(', ') });
    }
  });
  spec.ents.forEach(function (e) {
    var plain = e.attrs.filter(function (a) { return !a.k; }), cm = [];
    plain.forEach(function (a) { cm = cm.concat(cmdAttr(pos, e, a)); });
    var specials = e.attrs.filter(function (a) { return a.k; }), firstQ = true;
    var kinds = [['key', 'Which attribute is the <b>key</b> of ' + e.n + ' (unique for every ' + e.n + ')?' + (e.attrs.filter(function (a) { return a.k === 'key'; }).length > 1 ? ' (There are two; type either.)' : ''), 'Look for the word "unique".'], ['partial', e.n + ' is weak. Which attribute is its <b>partial key</b> (unique only within one ' + e.owner + ')?', 'Which value repeats under different ' + e.owner + 's?'], ['comp', 'Which ' + e.n + ' attribute is <b>composite</b> (made of smaller parts)?', 'Which attribute does the requirement break into parts in brackets?'], ['multi', 'Which ' + e.n + ' attribute can hold <b>several values</b> (multivalued)?', 'Look for "may have more than one", "several" or "a number of".'], ['der', 'Which ' + e.n + ' attribute can be <b>calculated</b> from another one instead of stored (derived)?', 'Look for "we also want to know…" for something we can compute.']];
    kinds.forEach(function (kd) {
      var list = specials.filter(function (a) { return a.k === kd[0]; }); if (!list.length) return;
      var draw = []; list.forEach(function (a) { draw = draw.concat(cmdAttr(pos, e, a)); });
      var ans = []; list.forEach(function (a) { ans.push(a.n, a.n.replace(/_/g, ' ')); if (a.alt) ans.push(a.alt); });
      var tmpl = { key: function (a) { return '<b>' + a.n + '</b> is unique for every ' + e.n + ', so it is a <b>key</b>: underlined.'; }, partial: function (a) { return '<b>' + a.n + '</b> is only unique within one ' + e.owner + ', so it is the <b>partial key</b> (dashed underline). Full key = ' + e.owner + '\'s key + ' + a.n + '.'; }, comp: function (a) { return '<b>' + a.n + '</b> is made of ' + a.parts.join(', ') + ', so it is <b>composite</b>: its parts hang off its oval.'; }, multi: function (a) { return 'One ' + e.n + ' can have several ' + a.n + ' values, so it is <b>multivalued</b>: a <b>double oval</b>. When mapped, it gets its own table.'; }, der: function (a) { return '<b>' + a.n + '</b> can be calculated from ' + a.from + ', so we do not store it: it is <b>derived</b>, a <b>dashed oval</b>.'; } }[kd[0]];
      S.push({ task: T[2], q: (firstQ && plain.length ? 'I\'ve added the simple attributes of <b>' + e.n + '</b> (' + plain.map(function (a) { return a.n; }).join(', ') + '). ' : '') + kd[1], a: ans.join('|'), hint: kd[2], why: list.map(function (a) { return a.why || tmpl(a); }).join(' '), pre: firstQ ? cm : [], draw: draw, ans: list.map(function (a) { return a.n; }).join(', ') });
      firstQ = false;
    });
    if (firstQ && cm.length) S.push({ task: T[2], info: 1, q: 'I\'ve added the simple attributes of <b>' + e.n + '</b>: ' + plain.map(function (a) { return a.n; }).join(', ') + '. Press Next.', pre: cm, say: 'These are simple, single-valued attributes of ' + e.n + '.' });
  });
  S.push({ task: T[3], info: 1, end: 1, q: '🎉 The full ER diagram in Chen notation is complete! Check the <b>answer sheet</b> below, download the diagram, or continue to <b>map it to tables</b>.', say: '<b>Ho ho ho!</b> We did it together! Every entity, relationship and attribute is in place.' });
  return S;
}

/* ---------- ER to relational mapping (7 steps) ---------- */
function sqlType(c) {
  var s = c.toLowerCase();
  if (/date|dob$/.test(s)) return 'DATE';
  if (/time$/.test(s)) return 'TIME';
  if (/pay|salary|cost|price|fare|gross|tax|amount/.test(s)) return 'DECIMAL(10,2)';
  if (/^sex$|minit/.test(s)) return 'CHAR(1)';
  if (/phone|ext$/.test(s)) return 'VARCHAR(15)';
  if (/code|isbn|reg_no|licence|ssn|grade|month/.test(s)) return 'VARCHAR(15)';
  if (/(^|_)(no|id|number)$|^ssn|capacity|credits|qty|hours|level|floor|year|^form$|duration|score|^dno$|^dnum$|^pno$/.test(s)) return 'INT';
  return 'VARCHAR(40)';
}
function mapSpec(spec) {
  var R = {}, order = [];
  function add(n, step) { if (!R[n]) { R[n] = { n: n, cols: [], types: {}, pk: [], fks: [], uq: [], step: step, note: '' }; order.push(n); } return R[n]; }
  function has(r, c) { return r.cols.some(function (x) { return x.toLowerCase() === c.toLowerCase(); }); }
  function col(r, c, t) { if (!has(r, c)) { r.cols.push(c); r.types[c] = t || sqlType(c); } return c; }
  function fresh(r, c) { var n = c, i = 2; while (has(r, n)) n = c + '_' + (i++); return n; }
  function attrsInto(r, E) { E.attrs.forEach(function (a) { if (a.k === 'der' || a.k === 'multi') return; if (a.k === 'comp') a.parts.forEach(function (p) { col(r, p); }); else col(r, a.n); }); }
  spec.ents.filter(function (e) { return !e.weak; }).forEach(function (E) { var r = add(E.n, 1); attrsInto(r, E); var ks = E.attrs.filter(function (a) { return a.k === 'key'; }); r.pk = [ks[0].n]; r.uq = ks.slice(1).map(function (a) { return a.n; }); r.note = 'Step 1: strong entity'; });
  spec.ents.filter(function (e) { return e.weak; }).forEach(function (W) {
    var r = add(W.n, 2), own = R[W.owner], fk = own.pk.map(function (c) { var n = W.fk && own.pk.length === 1 ? W.fk : c; col(r, n, own.types[c]); return n; });
    attrsInto(r, W); var pa = W.attrs.filter(function (a) { return a.k === 'partial'; })[0];
    r.pk = fk.concat([pa.n]); r.fks.push({ cols: fk, ref: W.owner, refCols: own.pk, del: 'CASCADE' }); r.note = 'Step 2: weak entity (owner key + partial key)';
  });
  (spec.rels || []).forEach(function (rel) {
    var A = rel.ends[0], B = rel.ends[1];
    if (rel.ends.length === 2 && (A.c === '1' || B.c === '1')) {
      var host, other;
      if (A.c === '1' && B.c === '1') { host = B.tot && !A.tot ? B : A.tot && !B.tot ? A : B; other = host === A ? B : A; }
      else { other = A.c === '1' ? A : B; host = other === A ? B : A; }
      var h = R[host.e], o = R[other.e];
      var cols = o.pk.map(function (c, k) { var n = rel.fkCols ? rel.fkCols[k] : rel.fk && o.pk.length === 1 ? rel.fk : c; if (!(rel.fkCols && rel.fkShare)) n = has(h, n) && rel.fkCols ? n : fresh(h, n); col(h, n, o.types[c]); return n; });
      (rel.attrs || []).forEach(function (a) { col(h, fresh(h, a)); });
      h.fks.push({ cols: cols, ref: other.e, refCols: o.pk, rel: rel.n, step: A.c === B.c ? 3 : 4 });
      if (A.c === '1' && B.c === '1') h.uq.push(cols.join(', '));
    } else {
      var r = add(rel.n, rel.ends.length > 2 ? 7 : 5), pk = [];
      rel.ends.forEach(function (en, i) {
        var o2 = R[en.e];
        o2.pk.forEach(function (c) { var n = rel.fkNames ? rel.fkNames[i] : c; n = fresh(r, n); col(r, n, o2.types[c]); pk.push(n); });
        r.fks.push({ cols: pk.slice(pk.length - o2.pk.length), ref: en.e, refCols: o2.pk, del: 'CASCADE' });
      });
      (rel.attrs || []).forEach(function (a) { col(r, a); });
      r.pk = pk.concat(rel.pkExtra || []); r.note = rel.ends.length > 2 ? 'Step 7: n-ary relationship → new relation' : 'Step 5: M:N relationship → new relation';
    }
  });
  spec.ents.forEach(function (E) {
    E.attrs.filter(function (a) { return a.k === 'multi'; }).forEach(function (a) {
      var o = R[E.n], r = add(E.n + '_' + a.n.toUpperCase(), 6);
      o.pk.forEach(function (c) { col(r, c, o.types[c]); }); col(r, a.n);
      r.pk = o.pk.concat([a.n]); r.fks.push({ cols: o.pk.slice(), ref: E.n, refCols: o.pk, del: 'CASCADE' }); r.note = 'Step 6: multivalued attribute → new relation';
    });
  });
  var out = order.map(function (n) { return R[n]; }), rn = spec.rename || {};
  out.forEach(function (r) { if (rn[r.n]) r.n = rn[r.n]; r.fks.forEach(function (f) { if (rn[f.ref]) f.ref = rn[f.ref]; }); });
  return out;
}
function ddl(rels) {
  return rels.map(function (r) {
    var lines = r.cols.map(function (c) { return '  ' + c + ' ' + r.types[c] + (r.pk.indexOf(c) > -1 ? ' NOT NULL' : ''); });
    lines.push('  PRIMARY KEY (' + r.pk.join(', ') + ')');
    r.uq.forEach(function (u) { lines.push('  UNIQUE (' + u + ')'); });
    r.fks.forEach(function (f) { lines.push('  FOREIGN KEY (' + f.cols.join(', ') + ') REFERENCES ' + f.ref + '(' + f.refCols.join(', ') + ')' + (f.del ? ' ON DELETE ' + f.del : '')); });
    var extra = r.fks.filter(function (f) { return f.rel; }).map(function (f) { return 'Step ' + f.step + ' FK ' + f.cols.join(',') + ' (' + f.rel + ')'; });
    return '-- ' + (r.note || '') + (extra.length ? ' + ' + extra.join(', ') : '') + '\nCREATE TABLE ' + r.n + ' (\n' + lines.join(',\n') + '\n);';
  }).join('\n\n');
}
function mappingSteps(spec, rels) {
  var S = [], T = 'Bonus · Map to tables', R = {};
  rels.forEach(function (r) { R[r.n] = r; });
  var one = (spec.rels || []).filter(function (r) { return r.ends.length === 2 && !isRec(r) && ((r.ends[0].c === '1') !== (r.ends[1].c === '1')); })[0];
  if (one) { var m = one.ends[0].c === '1' ? one.ends[1] : one.ends[0], o = one.ends[0].c === '1' ? one.ends[0] : one.ends[1]; S.push({ task: T, q: '<b>' + one.n + '</b> is 1:N (one ' + o.e + ', many ' + m.e + 's). Into which relation does the <b>foreign key</b> go?', a: m.e, hint: 'Put the "one" side\'s key into the table on the "many" side.', why: '<b>Step 4 (1:N)</b>: the foreign key goes on the <b>N side</b>, ' + m.e + '. Each ' + m.e + ' row stores exactly one ' + o.e + ' key. Putting it the other way round would need many values in one cell.', ans: m.e }); }
  var oo = (spec.rels || []).filter(function (r) { return r.ends.length === 2 && r.ends[0].c === '1' && r.ends[1].c === '1'; })[0];
  if (oo) { var t1 = oo.ends.filter(function (e) { return e.tot; })[0] || oo.ends[1]; S.push({ task: T, q: '<b>' + oo.n + '</b> is 1:1 and ' + t1.e + ' has total participation. Which relation gets the foreign key?', a: t1.e, hint: 'Choose the side that ALWAYS takes part, so the FK is never NULL.', why: '<b>Step 3 (1:1)</b>: put the FK in the relation with <b>total participation</b>, ' + t1.e + ', so the column is never empty.' + ((oo.attrs || []).length ? ' The relationship attribute ' + oo.attrs.join(', ') + ' goes there too.' : ''), ans: t1.e }); }
  var mn = (spec.rels || []).filter(function (r) { return r.ends.length === 2 && r.ends[0].c !== '1' && r.ends[1].c !== '1'; })[0];
  if (mn) { var mr = R[mn.n]; S.push({ task: T, q: '<b>' + mn.n + '</b> is M:N. What do we create for it?', a: 'new relation|relation|new table|table|junction table|separate table|separate relation|a new relation|a new table|bridge table|link table', hint: 'A foreign key on either side would need many values in one cell…', why: '<b>Step 5 (M:N)</b>: create a <b>new relation</b> ' + mn.n + '(' + mr.cols.join(', ') + ') whose primary key is (' + mr.pk.join(', ') + '). Both keys are foreign keys, and the relationship attributes live here.', ans: 'a new relation' }); }
  var mv = null; spec.ents.forEach(function (e) { e.attrs.forEach(function (a) { if (!mv && a.k === 'multi') mv = [e, a]; }); });
  if (mv) S.push({ task: T, q: '<b>' + mv[0].n + '.' + mv[1].n + '</b> is multivalued. Where do its values go?', a: 'new relation|relation|new table|table|separate table|separate relation|a new relation|a new table', hint: 'A cell may hold only one atomic value.', why: '<b>Step 6</b>: a new relation ' + mv[0].n + '_' + mv[1].n.toUpperCase() + '(' + R[mv[0].n].pk.join(', ') + ', ' + mv[1].n + '), with PK = both columns. One row per value.', ans: 'a new relation' });
  var wk = spec.ents.filter(function (e) { return e.weak; })[0];
  if (wk) { var wr = R[wk.n]; S.push({ task: T, q: 'What is the <b>primary key</b> of the ' + wk.n + ' relation? (type the columns separated by a comma)', a: wr.pk.join(',') + '|' + wr.pk.slice().reverse().join(',') + '|' + wr.pk.join(' and ') + '|' + wr.pk.join('+'), hint: 'Owner\'s key + partial key.', why: '<b>Step 2</b>: the owner\'s key (' + wr.pk.slice(0, -1).join(', ') + ') becomes a foreign key, and PK = owner key + partial key = (' + wr.pk.join(', ') + ').', ans: wr.pk.join(', ') }); }
  S.push({ task: T, info: 1, schema: 1, q: 'Here is the complete <b>relational schema</b> (' + rels.length + ' relations) and the SQL to create it. Open it in the SQL lab to run it!', say: 'Every rectangle became a table, every M:N got its own table, and every multivalued attribute got its own little table. <b>Ho ho ho!</b>' });
  (spec.extra || []).forEach(function (x, i) { S.push({ task: 'Bonus · Security (DCL)', q: x.q, a: x.a, hint: x.hint, why: x.why, draw: [['CODE', 'dcl' + i, 40, 0, x.code, { s: 15 }]], ans: x.a.split('|')[0], codeRow: i }); });
  if ((spec.extra || []).length) S.push({ task: 'Bonus · Security (DCL)', info: 1, end: 1, q: '🔐 The database is designed, mapped and secured!', say: '<b>Ho ho ho!</b> Secure and sound, just like my naughty-and-nice list.' });
  return S;
}
function schemaCmds(rels, W) {
  var out = [], x = 30, y = 50, rowH = 0, gapY = 96;
  rels.forEach(function (r) {
    var w = r.cols.reduce(function (s, c) { return s + Math.max(70, tw(c, 14) + 22); }, 0);
    if (x + w > W - 20 && x > 30) { x = 30; y += gapY; }
    out.push(['TB', 'S_' + r.n, x, y, r.n, r.cols, { pk: r.pk.map(function (c) { return r.cols.indexOf(c); }), fk: [].concat.apply([], r.fks.map(function (f) { return f.cols.map(function (c) { return r.cols.indexOf(c); }); })) }]);
    x += w + 40;
  });
  return { cmds: out, h: y + 90 };
}

/* ---------- export the diagram as PNG / SVG (white background) ---------- */
function exportDiagram(cmds, sz, name, fmt) {
  var holder = document.createElement('div'); holder.style.cssText = 'position:absolute;left:-9999px;top:0;width:' + sz[0] + 'px';
  var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('xmlns', NS); holder.appendChild(svg); document.body.appendChild(holder);
  var b = new Board(svg, sz[0], sz[1], true); b.anim = false; cmds.forEach(function (c) { b.add(c); }); b.ptr.remove();
  var bg = document.createElementNS(NS, 'rect'); bg.setAttribute('width', sz[0]); bg.setAttribute('height', sz[1]); bg.setAttribute('fill', '#ffffff'); svg.insertBefore(bg, svg.firstChild);
  svg.setAttribute('width', sz[0]); svg.setAttribute('height', sz[1]); svg.setAttribute('font-family', 'Arial, Helvetica, sans-serif');
  var txt = new XMLSerializer().serializeToString(svg); holder.remove();
  function dl(url, fn) { var a = document.createElement('a'); a.href = url; a.download = fn; document.body.appendChild(a); a.click(); a.remove(); }
  if (fmt === 'svg') { dl(URL.createObjectURL(new Blob([txt], { type: 'image/svg+xml' })), name + '.svg'); return; }
  var img = new Image(); img.onload = function () { var c = document.createElement('canvas'), s = 2; c.width = sz[0] * s; c.height = sz[1] * s; var x = c.getContext('2d'); x.scale(s, s); x.drawImage(img, 0, 0); c.toBlob(function (bl) { dl(URL.createObjectURL(bl), name + '.png'); }); };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(txt);
}

/* ---------- the live session page ---------- */
route('p', function (el, id, q) {
  var spec = specById(id); if (!spec) return go('projects');
  var pos = layoutSpec(spec), steps = buildSteps(spec, pos), rels = mapSpec(spec), sql = ddl(rels);
  var P = ST.proj[id] = ST.proj[id] || {}; save();
  var i = 0, pts = 0, maxPts = 0, tries = 0, hinted = 0, mode = q.watch ? 'watch' : 'live', done = false, timer = null, mapped = false, log = [], cmdLog = [];
  el.innerHTML = '<div class="crumb"><a href="#/projects">Projects</a> › ' + esc(spec.t) + '</div>' +
    '<div class="row" style="justify-content:space-between"><h1 style="margin:.2rem 0">🎅 ' + esc(spec.t) + ' <span class="tag" style="background:#B3202A">' + esc(spec.tag) + '</span></h1>' +
    '<div class="row"><label class="row small"><input type="radio" name="md" value="live" style="width:auto;min-height:auto" ' + (mode === 'live' ? 'checked' : '') + '> 🙋 I answer</label><label class="row small"><input type="radio" name="md" value="watch" style="width:auto;min-height:auto" ' + (mode === 'watch' ? 'checked' : '') + '> 👀 Santa answers (watch)</label></div></div>' +
    '<div class="live"><div><div id="stg"></div></div><div><div class="panel" id="pan"></div>' +
    '<details class="card" open><summary><b>📋 Requirements</b></summary><ul class="brief">' + spec.brief.map(function (b) { return '<li>' + b + '</li>'; }).join('') + '</ul>' + (spec.tasks ? '<p class="small"><b>Tasks:</b></p><ol class="small">' + spec.tasks.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>' : '') + '</details>' +
    '<details class="card"><summary><b>🧾 Your answers so far</b></summary><div class="log" id="log"></div></details></div></div>' +
    '<div id="sheet"></div>';
  var S = makeStage($('#stg'), spec.sz), B = S.board;
  S.wrap.style.maxHeight = window.innerWidth < 1000 ? '46vh' : '72vh';
  S.ctrl.innerHTML = '<button class="sm ghost" style="color:#fff" data-z="1" aria-label="Zoom in">＋</button><button class="sm ghost" style="color:#fff" data-z="-1" aria-label="Zoom out">－</button><button class="sm alt" data-x="png">⬇ Diagram PNG</button><button class="sm ghost" style="color:#fff" data-x="svg">⬇ SVG</button><label><input type="checkbox" id="vc" style="width:auto;min-height:auto" ' + (ST.set.voice ? 'checked' : '') + '> Santa\'s voice</label><span class="stepn" id="sn"></span>';
  S.ctrl.addEventListener('click', function (e) { var z = e.target.getAttribute('data-z'), x = e.target.getAttribute('data-x'); if (z) S.zoom(+z * 0.25); if (x) exportDiagram(cmdLog.filter(function (c) { return c[0] !== 'HL'; }), mapped ? [B.w, B.h] : spec.sz, spec.id + (mapped ? '-schema' : '-er-diagram'), x); });
  $('#vc').onchange = function () { ST.set.voice = this.checked ? 1 : 0; save(); };
  steps.forEach(function (s) { if (!s.info) maxPts += 2; });
  function run(cmds, anim) { B.anim = anim !== false; var last = null; (cmds || []).forEach(function (c) { var r = B.add(c); cmdLog.push(c); if (r && r.x != null && c[0] !== 'L') last = [r.x, r.y]; else if (r && c[0] === 'L') last = last || [r.x, r.y]; }); B.anim = true; return last; }
  function talk(h) { S.say('<b>🎅</b> ' + h); speak(h); }
  function panel() {
    var s = steps[i], pct = Math.round(100 * i / (steps.length - 1));
    $('#sn').textContent = (i + 1) + ' / ' + steps.length;
    var h = '<div class="prog">' + esc(s.task) + ' · step ' + (i + 1) + ' of ' + steps.length + ' · ⭐ ' + pts + ' pts</div><div class="bar" style="margin:.3rem 0 .6rem"><i style="width:' + pct + '%"></i></div>' +
      '<div class="ask">' + s.q + '</div>';
    if (!s.info) h += '<div class="row" style="margin-top:.6rem"><input id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type your answer" aria-label="Your answer"><button id="chk">Check</button></div><div class="row" style="margin-top:.4rem"><button class="sm alt" id="hnt">💡 Hint</button><button class="sm ghost" id="shw">🙋 Show me</button></div>';
    h += '<div id="fbk" class="fb"></div><div id="why"></div><div class="row" style="margin-top:.5rem">' + (i > 0 ? '' : '') + '<button id="nxt" class="' + (s.info ? 'alt' : '') + '" ' + (s.info ? '' : 'disabled') + '>' + (i === 0 ? 'Start ▶' : s.end && !mapped && !s.schema ? 'Map to tables ▶' : 'Next ▶') + '</button>' + (s.end ? '<button class="ghost" id="rst">↺ Start again</button>' : '') + '</div>';
    $('#pan').innerHTML = h;
    tries = 0; hinted = 0;
    if (s.pre && s.pre.length) { var p = run(s.pre); if (p) S.moveTo(p[0], p[1]); }
    talk(s.say || strip(s.q.replace(/<br>/g, ' ')).replace(/^Requirement:\s*/, '').slice(0, 260));
    if (s.schema) showSchema();
    if (!s.info) {
      $('#chk').onclick = check; $('#ans').onkeydown = function (e) { if (e.key === 'Enter') check(); };
      $('#hnt').onclick = function () { hinted = 1; var hb = document.createElement('div'); hb.className = 'hintbox'; hb.innerHTML = '💡 ' + s.hint; $('#fbk').after(hb); this.disabled = true; talk('Here\'s a hint: ' + strip(s.hint)); };
      $('#shw').onclick = function () { reveal(0, true); };
      if (mode === 'watch') { $('#ans').value = ''; timer = setTimeout(function () { $('#ans').value = s.ans; setTimeout(function () { reveal(0, true, 1); }, 700); }, 1800); }
      else if (window.innerWidth >= 1000) $('#ans').focus();
    }
    $('#nxt').onclick = next;
    if (s.end && $('#rst')) $('#rst').onclick = function () { P.idx = 0; save(); render(); };
    if (s.end) sheet();
    if (s.info && mode === 'watch' && !s.end) timer = setTimeout(next, 3500);
  }
  function check() {
    var s = steps[i], v = $('#ans').value; if (!v.trim()) return;
    if (match(v, s.a)) { reveal(tries === 0 && !hinted ? 2 : 1); return; }
    tries++; Sfx.play('no');
    var msg = s.rev && match(v, s.rev) ? '🔁 Close! You have the right numbers but in the wrong order. Read the order in brackets again.' : tries >= 2 ? '❌ Not yet. Read the hint, or press 🙋 Show me and I\'ll explain.' : '❌ Not quite. Read the requirement again carefully.';
    $('#fbk').className = 'fb no'; $('#fbk').textContent = msg; talk(strip(msg));
    if (tries >= 2 && !hinted) $('#hnt').click();
  }
  function reveal(p, shown, watch) {
    var s = steps[i]; clearTimeout(timer);
    pts += p; Sfx.play(p ? 'ok' : 'bell');
    $('#ans').value = s.ans; $('#ans').disabled = true; $('#chk').disabled = $('#hnt').disabled = $('#shw').disabled = true;
    $('#fbk').className = 'fb ok'; $('#fbk').innerHTML = p ? '✅ Correct! ' + (p === 2 ? '+2 ⭐' : '+1 ⭐') : '👉 The answer is <b>' + esc(s.ans) + '</b>.';
    $('#why').innerHTML = '<div class="why"><b>Why it goes there:</b> ' + s.why + '</div>';
    var at = run(s.draw); if (at) S.moveTo(at[0], at[1]);
    talk((p ? 'Correct! ' : '') + firstSentence(s.why));
    log.push('<div><b>' + esc(s.task.split('·')[1] || s.task) + ':</b> ' + esc(strip(s.q).replace(/^Requirement:.*?\?/, '').slice(0, 90)) + ' → <b>' + esc(s.ans) + '</b> ' + (p === 2 ? '⭐⭐' : p ? '⭐' : '') + '</div>'); $('#log').innerHTML = log.join('');
    $('#nxt').disabled = false; $('#nxt').classList.add('alt'); $('#nxt').focus();
    P.idx = i + 1; P.pts = pts; save();
    if (mode === 'watch') timer = setTimeout(next, 2800 + strip(s.why).length * 28);
  }
  function next() {
    clearTimeout(timer);
    var s = steps[i];
    if (s.end && !mapped && !s.schema && !(spec.extra && i > 0 && steps[i - 1].task.indexOf('Security') > -1)) { startMapping(); return; }
    if (i >= steps.length - 1) { finish(); return; }
    i++; S.rest(); panel();
  }
  function startMapping() {
    var ms = mappingSteps(spec, rels); steps = steps.slice(0, i + 1).concat(ms); ms.forEach(function (s) { if (!s.info) maxPts += 2; }); i++; panel();
  }
  function showSchema() {
    mapped = true; var sc = schemaCmds(rels, 1400), extra = (spec.extra || []).length ? 70 * spec.extra.length + 40 : 0;
    S.resize(1400, sc.h + extra); cmdLog = []; run(sc.cmds);
    steps.forEach(function (s) { if (s.codeRow != null) s.draw = [['CODE', 'dcl' + s.codeRow, 40, sc.h + 30 + s.codeRow * 70, spec.extra[s.codeRow].code, { s: 15 }]]; });
    var d = document.createElement('div'); d.className = 'card'; d.innerHTML = '<h3>🗄️ SQL for the ' + esc(spec.t) + ' schema</h3><pre class="mono small" style="max-height:320px;overflow:auto;background:var(--eg-bg);color:var(--eg-ac);padding:.8rem;border-radius:10px">' + esc(sql) + '</pre><div class="row"><button class="alt" id="toLab">🧪 Run it in the SQL lab</button><button class="ghost" id="cpSql">📋 Copy SQL</button></div>';
    $('#sheet').prepend(d);
    $('#toLab').onclick = function () { ST.sql = 'PRAGMA foreign_keys = ON;\n' + sql + '\n\nSELECT name FROM sqlite_master WHERE type = \'table\';'; save(); go('lab'); };
    $('#cpSql').onclick = function () { try { navigator.clipboard.writeText(sql); toast('SQL copied'); } catch (e) { } };
  }
  function finish() {
    Music.santaStop(); S.laugh(); confetti(); Sfx.play('win');
    var pct = Math.round(100 * pts / Math.max(1, maxPts)); P.best = Math.max(P.best || 0, pct); P.done = 1; save();
    $('#pan').innerHTML = '<h2>🎉 Session complete!</h2><p class="score">⭐ ' + pts + ' / ' + maxPts + ' points (' + pct + '%)</p><p>' + (pct >= 80 ? 'Excellent! You could draw this in an exam.' : pct >= 50 ? 'Good work! Try once more without hints for full marks.' : 'Keep practising. Start again and try without "Show me".') + '</p><div class="row"><button onclick="go(\'build/' + spec.id + '\')">🧱 Now build it yourself</button><button class="ghost" onclick="go(\'projects\')">All projects</button><button class="alt" id="again">↺ Again</button></div>';
    $('#again').onclick = function () { P.idx = 0; save(); render(); };
    S.say('<b>Ho ho ho!</b> You scored ' + pct + '%. Merry Christmas and happy designing!');
  }
  function sheet() {
    if ($('#ansSheet')) return;
    var all = allRels(spec), h = '<div class="card" id="ansSheet"><h3>🧾 Answer sheet' + (spec.tasks ? ' (Tasks 1–3)' : '') + '</h3>';
    h += '<h4>' + (spec.tasks ? 'Task 1 · ' : '') + 'Entity types</h4><div class="tw"><table class="t"><tr><th>Entity type</th><th>Kind</th><th>Owner / identifying relationship</th></tr>' + spec.ents.map(function (e) { return '<tr><td><b>' + e.n + '</b></td><td>' + (e.weak ? 'Weak' : 'Strong') + '</td><td>' + (e.weak ? e.owner + ' via ' + e.ident[0] : '—') + '</td></tr>'; }).join('') + '</table></div>';
    h += '<h4>' + (spec.tasks ? 'Task 2 · ' : '') + 'Relationship types</h4><div class="tw"><table class="t"><tr><th>Relationship</th><th>Entity types</th><th>Ratio</th><th>Participation</th><th>Attributes</th></tr>' + all.map(function (r) { return '<tr><td><b>' + r.n + '</b>' + (r.ident ? ' (identifying)' : isRec(r) ? ' (recursive)' : r.ends.length > 2 ? ' (ternary)' : '') + '</td><td>' + r.ends.map(function (e) { return e.e + (e.role ? ' (' + e.role + ')' : ''); }).join(' – ') + '</td><td>' + r.ends.map(function (e) { return e.c; }).join(':') + '</td><td>' + r.ends.map(function (e) { return e.e + ': ' + (e.tot ? '<b>total</b>' : 'partial'); }).join('<br>') + '</td><td>' + (r.attrs || []).join(', ') + '</td></tr>'; }).join('') + '</table></div>';
    var kinds = { key: 'Key', partial: 'Partial key', comp: 'Composite', multi: 'Multivalued', der: 'Derived' };
    h += '<h4>' + (spec.tasks ? 'Task 3 · ' : '') + 'Special attributes</h4><div class="tw"><table class="t"><tr><th>Type</th><th>Attributes</th></tr>' + Object.keys(kinds).map(function (k) { var l = []; spec.ents.forEach(function (e) { e.attrs.forEach(function (a) { if (a.k === k) l.push(e.n + '.' + a.n + (a.parts ? ' (' + a.parts.join(', ') + ')' : '') + (a.from ? ' ← ' + a.from : '')); }); }); return l.length ? '<tr><td><b>' + kinds[k] + '</b></td><td>' + l.join('<br>') + '</td></tr>' : ''; }).join('') + '</table></div>';
    h += (spec.tasks ? '<h4>Task 4 · ER diagram</h4><p>The full diagram is on Santa\'s board above. Use <b>⬇ Diagram PNG</b> for a white printable copy.</p>' : '') + '</div>';
    $('#sheet').insertAdjacentHTML('beforeend', h);
  }
  $$('input[name=md]').forEach(function (r) { r.onchange = function () { mode = this.value; clearTimeout(timer); if (mode === 'watch') { var s = steps[i]; if (!s.info && $('#ans') && !$('#ans').disabled) { $('#ans').value = s.ans; setTimeout(function () { reveal(0, true, 1); }, 600); } else timer = setTimeout(next, 1500); } }; });
  /* resume where the learner stopped */
  var resume = Math.min(P.idx || 0, steps.length - 1);
  if (resume > 0) { for (var k = 0; k < resume; k++) { run(steps[k].pre, false); if (!steps[k].info || steps[k].draw) run(steps[k].draw, false); log.push('<div>' + esc(steps[k].task) + ': <b>' + esc(steps[k].ans || '✓') + '</b></div>'); } i = resume; pts = P.pts || 0; $('#log').innerHTML = log.join(''); toast('Welcome back! Continuing from step ' + (i + 1)); }
  Music.santaStart(); onCleanup(function () { clearTimeout(timer); Music.santaStop(); });
  panel();
});

/* ---------- projects list ---------- */
route('projects', function (el) {
  function card(s) { var P = ST.proj[s.id] || {}; return '<div class="card"><span class="tag" style="background:' + (s.kind === 'assignment' ? '#B3202A' : s.kind === 'extra' ? '#7B3FB5' : '#0E7C66') + '">' + esc(s.tag) + '</span><h3>' + esc(s.t) + '</h3><p class="small">' + strip(s.brief[0]).slice(0, 140) + '…</p>' + (P.best != null ? '<p class="small done">Best: ' + P.best + '%</p>' : P.idx ? '<p class="small muted">In progress: step ' + (P.idx + 1) + '</p>' : '') + '<div class="row">' + (s.kind === 'extra' ? '<button onclick="go(\'build/' + s.id + '\')">🧱 Try it yourself</button><button class="ghost" onclick="go(\'p/' + s.id + '\')">🎅 Solve with Santa</button>' : '<button onclick="go(\'p/' + s.id + '\')">🎅 Live session with Santa</button><button class="ghost" onclick="go(\'build/' + s.id + '\')">🧱 Build it myself</button>') + '</div></div>'; }
  el.innerHTML = '<h1>🛠️ Projects &amp; assignments</h1><p>In a <b>live session</b>, Santa asks you for each element (entity, owner, key, cardinality…) with a hint. You type it, and he places it on the diagram and explains <b>why</b> it must go there. Switch to <b>👀 Santa answers</b> to watch him solve it. Every session ends with the 7-step mapping to SQL tables.</p>' +
    '<h2>📋 Assignment</h2><div class="grid">' + SPECS.filter(function (s) { return s.kind === 'assignment'; }).map(card).join('') + '</div>' +
    '<h2>🎓 Course projects (from both hubs)</h2><div class="grid">' + SPECS.filter(function (s) { return s.kind === 'project'; }).map(card).join('') + '</div>' +
    '<h2>🎯 Extra projects to try yourself</h2><p class="small">Build the ER diagram in the builder and get it auto-marked against a 100-point rubric. If you get stuck, solve it with Santa.</p><div class="grid">' + SPECS.filter(function (s) { return s.kind === 'extra'; }).map(card).join('') + '</div>' +
    '<h2>🧰 Tools</h2><div class="grid"><div class="card"><h3>🧱 Free ER builder</h3><p>Draw any Chen ER diagram by filling in simple forms. It is laid out automatically and can be downloaded as a PNG.</p><button onclick="go(\'build/free\')">Open builder</button></div><div class="card"><h3>🧪 SQL lab</h3><p>A real SQL engine (SQLite) in your browser, with simulated GRANT, REVOKE and DENY.</p><button onclick="go(\'lab\')">Open SQL lab</button></div></div>';
});
