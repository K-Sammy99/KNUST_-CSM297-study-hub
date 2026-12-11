/* Santa's chalkboard: diagram renderer, Santa character, and the step player */
var NS = 'http://www.w3.org/2000/svg';
function sv(tag, at, parent) { var e = document.createElementNS(NS, tag); for (var k in at) if (at[k] != null && at[k] !== '') e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; }
function tw(s, size) { return String(s).length * (size || 15) * 0.56; }

/* ---------- the board ---------- */
function Board(svg, w, h, light) {
  this.svg = svg; this.items = {}; this.anim = true; this.light = !!light; this.size(w, h);
}
Board.prototype.size = function (w, h) {
  this.w = w; this.h = h; this.svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); this.clear();
};
Board.prototype.clear = function () {
  var s = this.svg; while (s.firstChild) s.removeChild(s.firstChild); this.items = {};
  var d = sv('defs', {}, s);
  var m = sv('marker', { id: 'arw', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, d);
  sv('path', { d: 'M0,0 L10,5 L0,10 z', fill: this.col('ln') }, m);
  this.gL = sv('g', {}, s); this.gS = sv('g', {}, s); this.gT = sv('g', {}, s);
  this.ptr = sv('g', { class: 'ptr', style: 'transition:transform .8s ease;opacity:0' }, this.gT);
  sv('path', { d: 'M0,-14 L4,-4 L14,-4 L6,3 L9,14 L0,7 L-9,14 L-6,3 L-14,-4 L-4,-4 Z', fill: '#FFD66B', stroke: '#B88A1E', 'stroke-width': 1.5 }, this.ptr);
};
Board.prototype.col = function (k) {
  var dark = { bg: '#173B2C', tx: '#FFFFFF', ln: '#F4F1E6', ent: '#FFFFFF', entF: '#1F4D39', rel: '#FFD66B', relF: '#2E4A2A', att: '#9FD8FF', attF: '#183A44', key: '#FFD66B', hi: '#FF8A8A', sub: '#C9E6D6' };
  var lite = { bg: '#FBFBF7', tx: '#14231A', ln: '#3A3A3A', ent: '#0E4D2C', entF: '#E3F5EA', rel: '#A86A00', relF: '#FFF4D6', att: '#1F6FB2', attF: '#E8F1FD', key: '#B3202A', hi: '#B3202A', sub: '#4E5B52' };
  return (this.light ? lite : dark)[k];
};
Board.prototype.cls = function (k) { return this.anim ? k : ''; };
Board.prototype.text = function (g, x, y, t, o) {
  o = o || {};
  var e = sv('text', { x: x, y: y, 'text-anchor': o.a || 'middle', 'dominant-baseline': 'middle', 'font-size': o.s || 15, 'font-weight': o.b ? 700 : 400, fill: o.c || this.col('tx'), 'font-family': o.mono ? 'ui-monospace,Consolas,monospace' : 'inherit', class: this.cls('fi') }, g);
  if (o.u) e.setAttribute('text-decoration', 'underline');
  if (o.du) { e.setAttribute('text-decoration', 'underline'); e.setAttribute('style', 'text-decoration-style:dashed'); }
  e.textContent = t; return e;
};
Board.prototype.reg = function (id, g, info) { if (id) { if (this.items[id]) this.items[id].g.remove(); g.setAttribute('data-id', id); info.g = g; this.items[id] = info; } return info; };
Board.prototype.c = function (id) {
  if (Array.isArray(id)) return { x: id[0], y: id[1], w: 0, h: 0 };
  var p = String(id).split(':'), it = this.items[p[0]]; if (!it) return { x: 0, y: 0, w: 0, h: 0 };
  if (p.length > 1 && it.cells) { var c = it.cells[+p[1]]; return { x: c.x, y: c.y, w: c.w, h: c.h, b: c.b, cell: 1 }; }
  return it;
};
/* point where a line from a toward b leaves a's shape */
Board.prototype.edge = function (a, b) {
  var dx = b.x - a.x, dy = b.y - a.y; if (!a.w || (!dx && !dy)) return [a.x, a.y];
  var hw = a.w / 2, hh = a.h / 2, t;
  if (a.shape === 'ell') { t = 1 / Math.sqrt((dx * dx) / (hw * hw) + (dy * dy) / (hh * hh)); }
  else if (a.shape === 'dia') { t = 1 / (Math.abs(dx) / hw + Math.abs(dy) / hh); }
  else { t = Math.min(Math.abs(hw / (dx || 1e-9)), Math.abs(hh / (dy || 1e-9))); }
  return [a.x + dx * t, a.y + dy * t];
};

Board.prototype.add = function (cmd) {
  var k = cmd[0], self = this, C = function (n) { return self.col(n); };
  var g, x, y, o, w, h, lab;
  if (k === 'CLR') { this.clear(); return null; }
  if (k === 'DEL') { var it = this.items[cmd[1]]; if (it) { it.g.remove(); delete this.items[cmd[1]]; } return null; }
  if (k === 'HL') { var t2 = this.items[cmd[1]]; if (t2) { t2.g.classList.remove('pulse'); void t2.g.getBBox(); t2.g.classList.add('pulse'); } return t2; }
  if (k === 'E') { /* entity */
    x = cmd[2]; y = cmd[3]; lab = cmd[4]; o = cmd[5] || {}; w = o.w || Math.max(120, tw(lab, 16) + 34); h = o.h || 50;
    g = sv('g', {}, this.gS);
    sv('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 3, fill: C('entF'), stroke: o.hi ? C('hi') : C('ent'), 'stroke-width': 2.5, pathLength: 1, class: this.cls('dr') }, g);
    if (o.weak) sv('rect', { x: x - w / 2 + 5, y: y - h / 2 + 5, width: w - 10, height: h - 10, rx: 2, fill: 'none', stroke: C('ent'), 'stroke-width': 2, pathLength: 1, class: this.cls('dr') }, g);
    this.text(g, x, y + 1, lab, { b: 1, s: 16 });
    return this.reg(cmd[1], g, { x: x, y: y, w: w, h: h, shape: 'rect' });
  }
  if (k === 'R') { /* relationship diamond */
    x = cmd[2]; y = cmd[3]; lab = cmd[4]; o = cmd[5] || {}; w = o.w || Math.max(120, tw(lab, 14) + 60); h = o.h || 64;
    g = sv('g', {}, this.gS);
    var pts = function (d) { return [x, y - h / 2 + d, x + w / 2 - d * 1.6, y, x, y + h / 2 - d, x - w / 2 + d * 1.6, y].join(' '); };
    sv('polygon', { points: pts(0), fill: C('relF'), stroke: C('rel'), 'stroke-width': 2.5, pathLength: 1, class: this.cls('dr') }, g);
    if (o.ident) sv('polygon', { points: pts(7), fill: 'none', stroke: C('rel'), 'stroke-width': 2, pathLength: 1, class: this.cls('dr') }, g);
    this.text(g, x, y + 1, lab, { b: 1, s: 13 });
    return this.reg(cmd[1], g, { x: x, y: y, w: w, h: h, shape: 'dia' });
  }
  if (k === 'A') { /* attribute oval, o.k: key|partial|multi|der|comp ; o.p parent id */
    x = cmd[2]; y = cmd[3]; lab = cmd[4]; o = cmd[5] || {}; w = Math.max(84, tw(lab, 14) + 30); h = 36;
    g = sv('g', {}, this.gS);
    if (o.p) { var P = this.c(o.p), e1 = this.edge(P, { x: x, y: y }); var ln = sv('line', { x1: e1[0], y1: e1[1], x2: x, y2: y, stroke: C('ln'), 'stroke-width': 1.6, pathLength: 1, class: this.cls('dr') }, this.gL); g._line = ln; }
    var dash = o.k === 'der' ? { 'stroke-dasharray': '6 4' } : {};
    var el = sv('ellipse', { cx: x, cy: y, rx: w / 2, ry: h / 2, fill: C('attF'), stroke: C('att'), 'stroke-width': 2, pathLength: o.k === 'der' ? undefined : 1, class: o.k === 'der' ? this.cls('fi') : this.cls('dr') }, g);
    for (var dk in dash) el.setAttribute(dk, dash[dk]);
    if (o.k === 'der') el.removeAttribute('pathLength');
    if (o.k === 'multi') sv('ellipse', { cx: x, cy: y, rx: w / 2 - 5, ry: h / 2 - 5, fill: 'none', stroke: C('att'), 'stroke-width': 1.6, pathLength: 1, class: this.cls('dr') }, g);
    this.text(g, x, y + 1, lab, { s: 14, u: o.k === 'key', du: o.k === 'partial', c: o.k === 'key' || o.k === 'partial' ? C('key') : C('tx'), b: o.k === 'key' || o.k === 'partial' });
    var inf = this.reg(cmd[1], g, { x: x, y: y, w: w, h: h, shape: 'ell' });
    if (g._line) { var oldL = inf.line; inf.line = g._line; }
    return inf;
  }
  if (k === 'L') { /* line between shapes; o.tot double; o.c label; o.bend curve; o.role */
    o = cmd[4] || {}; var A = this.c(cmd[2]), B = this.c(cmd[3]);
    g = sv('g', {}, this.gL);
    var bend = o.bend || 0, mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, dx = B.x - A.x, dy = B.y - A.y, L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L, ny = dx / L;
    var cx = mx + nx * bend, cy = my + ny * bend;
    var pa = this.edge(A, bend ? { x: cx, y: cy } : B), pb = this.edge(B, bend ? { x: cx, y: cy } : A);
    var draw = function (off) {
      var d = bend ? 'M' + (pa[0] + nx * off) + ',' + (pa[1] + ny * off) + ' Q' + (cx + nx * off) + ',' + (cy + ny * off) + ' ' + (pb[0] + nx * off) + ',' + (pb[1] + ny * off)
        : 'M' + (pa[0] + nx * off) + ',' + (pa[1] + ny * off) + ' L' + (pb[0] + nx * off) + ',' + (pb[1] + ny * off);
      sv('path', { d: d, fill: 'none', stroke: C('ln'), 'stroke-width': 2, pathLength: 1, class: self.cls('dr') }, g);
    };
    if (o.tot) { draw(-3); draw(3); } else draw(0);
    var lx, ly;
    if (bend) { lx = 0.25 * pa[0] + 0.5 * cx + 0.25 * pb[0]; ly = 0.25 * pa[1] + 0.5 * cy + 0.25 * pb[1]; var t3 = 0.28; lx = (1 - t3) * (1 - t3) * pa[0] + 2 * (1 - t3) * t3 * cx + t3 * t3 * pb[0]; ly = (1 - t3) * (1 - t3) * pa[1] + 2 * (1 - t3) * t3 * cy + t3 * t3 * pb[1]; }
    else { lx = pa[0] + (pb[0] - pa[0]) * 0.3; ly = pa[1] + (pb[1] - pa[1]) * 0.3; }
    if (o.c) this.text(this.gT.parentNode === this.svg ? g : g, lx + nx * 14, ly + ny * 14, o.c, { b: 1, s: 17, c: C('key') });
    if (o.role) this.text(g, (pa[0] + pb[0]) / 2 - nx * 16 + (bend ? nx * bend * 0.5 : 0), (pa[1] + pb[1]) / 2 - ny * 16 + (bend ? ny * bend * 0.5 : 0), o.role, { s: 12, c: C('sub') });
    if (o.t) this.text(g, mx + nx * (bend + 14), my + ny * (bend + 14), o.t, { s: 13, c: C('sub') });
    return this.reg(cmd[1], g, { x: mx, y: my });
  }
  if (k === 'T') { /* free text */
    o = cmd[5] || {}; g = sv('g', {}, this.gS);
    String(cmd[4]).split('\n').forEach(function (line, i) { self.text(g, cmd[2], cmd[3] + i * (o.s || 16) * 1.35, line, o); });
    return this.reg(cmd[1], g, { x: cmd[2], y: cmd[3] });
  }
  if (k === 'B') { /* box: id,x,y,w,h,label,{c,sub,tc,r} */
    x = cmd[2]; y = cmd[3]; w = cmd[4]; h = cmd[5]; o = cmd[7] || {};
    g = sv('g', {}, this.gS);
    sv('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: o.r == null ? 10 : o.r, fill: o.c || C('entF'), stroke: o.st || C('ent'), 'stroke-width': 2, pathLength: 1, class: this.cls('dr'), 'stroke-dasharray': o.dash ? '6 5' : null }, g);
    if (o.dash) g.lastChild.removeAttribute('pathLength');
    var ls = String(cmd[6]).split('\n'), fs = o.s || 15, y0 = o.top ? y - h / 2 + fs + 4 : y - (ls.length - 1) * fs * 0.65 - (o.sub ? 9 : 0);
    ls.forEach(function (l, i) { self.text(g, x, y0 + i * fs * 1.3, l, { b: i === 0 ? 1 : 0, s: fs, c: o.tc }); });
    if (o.sub) this.text(g, x, y0 + ls.length * fs * 1.3 - 2, o.sub, { s: 12, c: o.tc || C('sub') });
    return this.reg(cmd[1], g, { x: x, y: y, w: w, h: h, shape: 'rect' });
  }
  if (k === 'AR') { /* arrow from -> to, o.t label, o.dash, o.both */
    o = cmd[4] || {}; var A2 = this.c(cmd[2]), B2 = this.c(cmd[3]);
    var p1, p2, d2; g = sv('g', {}, this.gL);
    if (A2.cell && B2.cell) {
      var same = Math.abs(A2.y - B2.y) < 5, up = B2.y < A2.y;
      p1 = same || !up ? [A2.x, A2.b] : [A2.x, A2.y - A2.h / 2];
      p2 = same || up ? [B2.x, B2.b] : [B2.x, B2.y - B2.h / 2];
      var yy = same ? Math.max(p1[1], p2[1]) + Math.abs(o.elbow || 30) : (p1[1] + p2[1]) / 2;
      d2 = 'M' + p1[0] + ',' + p1[1] + ' V' + yy + ' H' + p2[0] + ' V' + p2[1];
    } else {
      p1 = A2.cell ? [A2.x, A2.b] : this.edge(A2, B2); p2 = B2.cell ? [B2.x, B2.b] : this.edge(B2, A2);
      d2 = 'M' + p1[0] + ',' + p1[1] + ' L' + p2[0] + ',' + p2[1];
    }
    var pth = sv('path', { d: d2, fill: 'none', stroke: o.col || C('ln'), 'stroke-width': 2.2, 'marker-end': 'url(#arw)', class: this.cls('fi') }, g);
    if (o.both) pth.setAttribute('marker-start', 'url(#arw)');
    if (o.dash) pth.setAttribute('stroke-dasharray', '7 5');
    if (o.t) this.text(g, (p1[0] + p2[0]) / 2 + (o.tx || 0), (A2.cell && B2.cell && Math.abs(A2.y - B2.y) < 5 ? Math.max(p1[1], p2[1]) + Math.abs(o.elbow || 30) : (p1[1] + p2[1]) / 2) + (o.ty || -12), o.t, { s: 13, c: C('sub') });
    return this.reg(cmd[1], g, { x: (p1[0] + p2[0]) / 2, y: (p1[1] + p2[1]) / 2 });
  }
  if (k === 'TB') { /* relation as a row of cells: id,x,y,name,cols,{pk:[],fk:[],rows:[[]],cw} x,y = top-left */
    x = cmd[2]; y = cmd[3]; o = cmd[6] || {}; var cols = cmd[5], cw = o.cw || 0, ch = 34;
    g = sv('g', {}, this.gS);
    this.text(g, x, y - 14, cmd[4], { a: 'start', b: 1, s: 16, c: C('key') });
    var cx2 = x, cells = [];
    cols.forEach(function (cn, i) {
      var ww = cw || Math.max(70, tw(cn, 14) + 22);
      sv('rect', { x: cx2, y: y, width: ww, height: ch, fill: C('attF'), stroke: C('ent'), 'stroke-width': 1.6, pathLength: 1, class: self.cls('dr') }, g);
      var isPk = (o.pk || []).indexOf(i) > -1, isFk = (o.fk || []).indexOf(i) > -1;
      self.text(g, cx2 + ww / 2, y + ch / 2 + 1, cn + (isFk ? ' ᶠᵏ' : ''), { s: 14, u: isPk, b: isPk, c: isPk ? C('key') : isFk ? C('att') : C('tx') });
      (o.rows || []).forEach(function (r, ri) {
        sv('rect', { x: cx2, y: y + ch * (ri + 1), width: ww, height: ch, fill: 'none', stroke: C('ent'), 'stroke-width': 1, 'stroke-opacity': .5, class: self.cls('fi') }, g);
        self.text(g, cx2 + ww / 2, y + ch * (ri + 1.5) + 1, r[i] == null ? 'NULL' : r[i], { s: 13, c: r[i] == null ? C('sub') : C('tx') });
      });
      cells.push({ x: cx2 + ww / 2, y: y + ch / 2, w: ww, h: ch, b: y + ch * (1 + (o.rows || []).length) }); cx2 += ww;
    });
    var info = this.reg(cmd[1], g, { x: (x + cx2) / 2, y: y + ch / 2, w: cx2 - x, h: ch, shape: 'rect' }); info.cells = cells; return info;
  }
  if (k === 'CODE') { /* typed code lines */
    x = cmd[2]; y = cmd[3]; o = cmd[5] || {}; g = sv('g', {}, this.gS);
    var lines = cmd[4], fs2 = o.s || 15, wmax = 0;
    lines.forEach(function (l) { wmax = Math.max(wmax, l.length * fs2 * 0.6); });
    sv('rect', { x: x - 12, y: y - fs2, width: o.w || wmax + 28, height: lines.length * fs2 * 1.45 + 14, rx: 8, fill: this.light ? '#10241A' : '#0B1D15', stroke: C('rel'), 'stroke-width': 1.5, class: this.cls('fi') }, g);
    lines.forEach(function (l, i) {
      var t = self.text(g, x, y + i * fs2 * 1.45, l, { a: 'start', s: fs2, mono: 1, c: /^\s*--/.test(l) ? '#9FD8FF' : '#FFE08A' });
      t.setAttribute('xml:space', 'preserve'); t.style.whiteSpace = 'pre';
      if (self.anim) t.setAttribute('style', 'white-space:pre;animation-delay:' + (0.25 + i * 0.35) + 's');
    });
    return this.reg(cmd[1], g, { x: x + wmax / 2, y: y + lines.length * fs2 * 0.7 });
  }
  if (k === 'CE' || k === 'UML') { /* crow's foot entity box / UML class: id,x,y,name,attrs,ops ; x,y = centre top */
    x = cmd[2]; y = cmd[3]; var at = cmd[5] || [], ops = cmd[6] || [], fs3 = 14;
    w = Math.max(150, tw(cmd[4], 16) + 30); at.concat(ops).forEach(function (a) { w = Math.max(w, tw(a, fs3) + 26); });
    var hh = 34, bodyH = at.length * 22 + 10, opH = k === 'UML' ? Math.max(1, ops.length) * 22 + 8 : 0;
    g = sv('g', {}, this.gS);
    sv('rect', { x: x - w / 2, y: y, width: w, height: hh + bodyH + opH, rx: 4, fill: C('attF'), stroke: C('ent'), 'stroke-width': 2, pathLength: 1, class: this.cls('dr') }, g);
    sv('rect', { x: x - w / 2, y: y, width: w, height: hh, rx: 4, fill: k === 'UML' ? C('relF') : C('entF'), stroke: C('ent'), 'stroke-width': 2, class: this.cls('fi') }, g);
    this.text(g, x, y + hh / 2 + 1, cmd[4], { b: 1, s: 16 });
    at.forEach(function (a, i) { var pk = /^(PK|\*)/.test(a); self.text(g, x - w / 2 + 12, y + hh + 16 + i * 22, a.replace(/^\*/, ''), { a: 'start', s: fs3, u: pk && a[0] === '*', c: pk ? C('key') : /^FK/.test(a) ? C('att') : C('tx') }); });
    if (k === 'UML') { sv('line', { x1: x - w / 2, y1: y + hh + bodyH, x2: x + w / 2, y2: y + hh + bodyH, stroke: C('ent'), 'stroke-width': 1.5 }, g); ops.forEach(function (op, i) { self.text(g, x - w / 2 + 12, y + hh + bodyH + 16 + i * 22, op, { a: 'start', s: fs3 }); }); }
    var H = hh + bodyH + opH;
    return this.reg(cmd[1], g, { x: x, y: y + H / 2, w: w, h: H, shape: 'rect' });
  }
  if (k === 'CF' || k === 'UL') { /* crow's foot / UML line: id, from, to, {a,b,t} ends: one, many, zone, zmany, oone, omany | UML: text labels */
    o = cmd[4] || {}; var A3 = this.c(cmd[2]), B3 = this.c(cmd[3]);
    var q1 = this.edge(A3, B3), q2 = this.edge(B3, A3); g = sv('g', {}, this.gL);
    sv('path', { d: 'M' + q1[0] + ',' + q1[1] + ' L' + q2[0] + ',' + q2[1], stroke: C('ln'), 'stroke-width': 2, fill: 'none', pathLength: 1, class: this.cls('dr') }, g);
    var end = function (p, q, kind) {
      var ddx = q[0] - p[0], ddy = q[1] - p[1], LL = Math.sqrt(ddx * ddx + ddy * ddy) || 1, ux = ddx / LL, uy = ddy / LL, px = -uy, py = ux;
      var at2 = function (d, s) { return [p[0] + ux * d + px * s, p[1] + uy * d + py * s]; };
      var seg = function (a, b) { sv('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: C('rel'), 'stroke-width': 2.4, class: self.cls('fi') }, g); };
      if (/many/.test(kind)) { seg(at2(0, -11), at2(16, 0)); seg(at2(0, 11), at2(16, 0)); seg(at2(0, 0), at2(16, 0)); }
      if (kind === 'one' || kind === 'oone') { seg(at2(10, -10), at2(10, 10)); }
      if (kind === 'oone') { seg(at2(18, -10), at2(18, 10)); }
      if (kind === 'omany') { seg(at2(24, -10), at2(24, 10)); }
      if (kind === 'zone' || kind === 'zmany') { var cc = at2(kind === 'zone' ? 24 : 26, 0); sv('circle', { cx: cc[0], cy: cc[1], r: 6, fill: C('bg'), stroke: C('rel'), 'stroke-width': 2.2, class: self.cls('fi') }, g); if (kind === 'zone') seg(at2(10, -10), at2(10, 10)); }
    };
    if (k === 'CF') { end(q1, q2, o.a || 'one'); end(q2, q1, o.b || 'many'); }
    else { var lab2 = function (p, q, t) { var ddx = q[0] - p[0], ddy = q[1] - p[1], LL = Math.sqrt(ddx * ddx + ddy * ddy) || 1; self.text(g, p[0] + ddx / LL * 30 - ddy / LL * 14, p[1] + ddy / LL * 30 + ddx / LL * 14, t, { s: 14, b: 1, c: C('key') }); }; if (o.a) lab2(q1, q2, o.a); if (o.b) lab2(q2, q1, o.b); }
    if (o.t) this.text(g, (q1[0] + q2[0]) / 2, (q1[1] + q2[1]) / 2 - 14, o.t, { s: 13, c: C('sub'), b: 1 });
    return this.reg(cmd[1], g, { x: (q1[0] + q2[0]) / 2, y: (q1[1] + q2[1]) / 2 });
  }
  return null;
};
Board.prototype.point = function (x, y) { this.ptr.style.opacity = 1; this.ptr.setAttribute('transform', 'translate(' + x + ',' + (y - 34) + ')'); this.ptr.style.transform = 'translate(' + x + 'px,' + (y - 34) + 'px)'; };

/* ---------- Santa (drawn in SVG with 3-D shading) ---------- */
var SANTA_SVG = '<svg viewBox="0 0 130 150" aria-hidden="true"><defs>' +
  '<radialGradient id="sCoat" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#FF5A5A"/><stop offset=".55" stop-color="#C8202B"/><stop offset="1" stop-color="#6E0B12"/></radialGradient>' +
  '<radialGradient id="sFace" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#FFE3CF"/><stop offset="1" stop-color="#E9A784"/></radialGradient>' +
  '<radialGradient id="sFur" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#CFD8E3"/></radialGradient>' +
  '<linearGradient id="sBoot" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#444"/><stop offset="1" stop-color="#0A0A0A"/></linearGradient>' +
  '<radialGradient id="sGold" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#FFF1A8"/><stop offset="1" stop-color="#C08A10"/></radialGradient></defs>' +
  '<ellipse cx="65" cy="146" rx="40" ry="5" fill="rgba(0,0,0,.28)"/>' +
  '<g class="body">' +
  '<rect x="44" y="120" width="16" height="22" rx="5" fill="url(#sBoot)"/><rect x="70" y="120" width="16" height="22" rx="5" fill="url(#sBoot)"/>' +
  '<ellipse cx="52" cy="141" rx="12" ry="5" fill="#111"/><ellipse cx="78" cy="141" rx="12" ry="5" fill="#111"/>' +
  '<path d="M30,82 Q65,58 100,82 L106,122 Q65,136 24,122 Z" fill="url(#sCoat)"/>' +
  '<path d="M24,118 Q65,132 106,118 L106,126 Q65,140 24,126 Z" fill="url(#sFur)"/>' +
  '<rect x="61" y="82" width="8" height="38" fill="url(#sFur)" opacity=".9"/>' +
  '<rect x="27" y="100" width="77" height="9" rx="3" fill="#1A1A1A"/><rect x="57" y="98" width="16" height="13" rx="2" fill="none" stroke="url(#sGold)" stroke-width="3"/>' +
  '<path d="M33,84 Q18,96 24,114" stroke="url(#sCoat)" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="25" cy="116" r="7" fill="#F4F4F4"/>' +
  '<g class="arm"><path d="M92,80 Q108,92 104,112" stroke="url(#sCoat)" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="104" cy="114" r="7" fill="#F4F4F4"/>' +
  '<g transform="translate(104,114) rotate(10)"><rect x="-2.5" y="0" width="5" height="34" rx="2" fill="#fff"/><path d="M-2.5,4 L2.5,0 M-2.5,12 L2.5,8 M-2.5,20 L2.5,16 M-2.5,28 L2.5,24" stroke="#D0202A" stroke-width="2.5"/></g></g>' +
  '<circle cx="65" cy="52" r="22" fill="url(#sFace)"/>' +
  '<path d="M42,52 Q40,88 65,96 Q90,88 88,52 Q80,66 65,66 Q50,66 42,52 Z" fill="url(#sFur)"/>' +
  '<ellipse class="mouth" cx="65" cy="70" rx="5" ry="3" fill="#7A2A20"/>' +
  '<path d="M50,64 Q58,58 65,63 Q72,58 80,64 Q72,68 65,65 Q58,68 50,64 Z" fill="#fff" stroke="#DDE3EA" stroke-width=".8"/>' +
  '<circle cx="65" cy="58" r="4.5" fill="#E8826A"/><circle cx="53" cy="58" r="4" fill="#F7A3A3" opacity=".6"/><circle cx="77" cy="58" r="4" fill="#F7A3A3" opacity=".6"/>' +
  '<ellipse class="eye" cx="57" cy="49" rx="2.6" ry="3" fill="#222"/><ellipse class="eye" cx="73" cy="49" rx="2.6" ry="3" fill="#222"/>' +
  '<path d="M51,43 Q57,40 62,43 M68,43 Q73,40 79,43" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>' +
  '<circle cx="57" cy="49" r="6" fill="none" stroke="#C8A030" stroke-width="1.4"/><circle cx="73" cy="49" r="6" fill="none" stroke="#C8A030" stroke-width="1.4"/><path d="M63,49 L67,49" stroke="#C8A030" stroke-width="1.4"/>' +
  '<path d="M42,38 Q50,8 78,10 Q98,14 104,34 L92,30 Q80,22 70,26 Z" fill="url(#sCoat)"/>' +
  '<rect x="40" y="32" width="52" height="11" rx="5.5" fill="url(#sFur)"/><circle cx="104" cy="36" r="8" fill="url(#sFur)"/>' +
  '</g></svg>';

/* ---------- a stage: board + floor + Santa + speech bubble ---------- */
function makeStage(host, sz, opts) {
  opts = opts || {};
  host.innerHTML = '<div class="stage">' +
    '<div class="boardwrap' + (opts.light ? ' light' : '') + '"><svg class="board" role="img" aria-label="Santa\'s board"></svg></div>' +
    '<div class="floor"><div class="snow"></div><div class="santa"><svg></svg></div></div><div class="bubble" aria-live="polite"></div>' +
    '<div class="ctrl"></div></div>';
  var st = host.firstChild, svg = $('svg.board', st), wrap = $('.boardwrap', st), santa = $('.santa', st), bub = $('.bubble', st), sn = $('.snow', st);
  santa.innerHTML = SANTA_SVG;
  for (var i = 0; i < 14; i++) { var f = document.createElement('i'); f.style.left = Math.random() * 100 + '%'; f.style.animationDuration = (3 + Math.random() * 4) + 's'; f.style.animationDelay = (-Math.random() * 6) + 's'; f.style.width = f.style.height = (3 + Math.random() * 4) + 'px'; sn.appendChild(f); }
  var board = new Board(svg, sz[0], sz[1], opts.light);
  var zoom = 1;
  function setMin() { var base = sz[0] > 1100 && window.innerWidth < 900 ? sz[0] * 0.68 : 0; wrap.style.setProperty('--minw', Math.round(base * zoom) + 'px'); }
  setMin();
  var S = {
    st: st, board: board, wrap: wrap, ctrl: $('.ctrl', st),
    zoom: function (d) { zoom = Math.max(0.6, Math.min(2.2, zoom + d)); if (!(sz[0] > 1100 && window.innerWidth < 900)) { wrap.style.setProperty('--minw', Math.round(wrap.clientWidth * (zoom > 1 ? zoom : 1)) + 'px'); } else setMin(); },
    resize: function (w, h) { sz = [w, h]; board.size(w, h); setMin(); },
    say: function (html) { bub.innerHTML = html; santa.classList.add('talk'); clearTimeout(S._t); S._t = setTimeout(function () { santa.classList.remove('talk'); }, Math.min(9000, 600 + strip(html).length * 45)); },
    moveTo: function (bx, by) { /* walk Santa under a board point and point at it */
      board.point(bx, by);
      var ctm = svg.getScreenCTM(); if (!ctm) return;
      var pt = svg.createSVGPoint(); pt.x = bx; pt.y = by; var sp = pt.matrixTransform(ctm);
      var wr = wrap.getBoundingClientRect();
      if (sp.x < wr.left + 30 || sp.x > wr.right - 30) wrap.scrollLeft += sp.x - (wr.left + wr.width / 2);
      if (sp.y < wr.top + 20 || sp.y > wr.bottom - 20) wrap.scrollTop += sp.y - (wr.top + wr.height / 2);
      sp = pt.matrixTransform(svg.getScreenCTM());
      var fr = st.getBoundingClientRect(), sw = santa.offsetWidth, nx = Math.max(0, Math.min(fr.width - sw - 6, sp.x - fr.left - sw * 0.75));
      var old = S._x || 0; santa.classList.toggle('flip', nx < old - 4 ? true : false);
      santa.classList.add('walk', 'point'); santa.style.transform = 'translateX(' + nx + 'px)'; S._x = nx; bub.style.setProperty('--tail', Math.max(20, nx + sw * 0.45) + 'px');
      clearTimeout(S._w); S._w = setTimeout(function () { santa.classList.remove('walk'); santa.classList.remove('flip'); }, 1000);
    },
    rest: function () { santa.classList.remove('point'); },
    laugh: function () { Music.laugh(); santa.classList.add('talk'); setTimeout(function () { santa.classList.remove('talk'); }, 2500); }
  };
  return S;
}
/* centre point of what a command drew, so Santa can point at it */
function cmdPoint(board, cmd) {
  var k = cmd[0];
  if (k === 'L' || k === 'AR' || k === 'CF' || k === 'UL') { var it = board.items[cmd[1]]; return it ? [it.x, it.y] : null; }
  if (k === 'HL' || k === 'DEL' || k === 'CLR') { var i2 = board.items[cmd[1]]; return i2 ? [i2.x, i2.y] : null; }
  var it2 = board.items[cmd[1]]; return it2 ? [it2.x, it2.y] : null;
}

/* ---------- the step player for Santa demos ---------- */
function speak(text, done) {
  if (!ST.set.voice || !window.speechSynthesis) { if (done) done(false); return; }
  speechSynthesis.cancel();
  var u = new SpeechSynthesisUtterance(strip(text).replace(/_/g, ' ').replace(/\bM:N\b/g, 'M to N').replace(/\b1:N\b/g, '1 to N').replace(/\b1:1\b/g, '1 to 1'));
  u.rate = 0.95 * (ST.set.speed || 1); u.pitch = 0.75;
  var vs = speechSynthesis.getVoices().filter(function (v) { return /^en/i.test(v.lang); });
  var pick = vs.filter(function (v) { return /male|daniel|george|david|alex|fred/i.test(v.name); })[0] || vs[0]; if (pick) u.voice = pick;
  u.onend = function () { if (done) done(true); }; u.onerror = function () { if (done) done(false); };
  speechSynthesis.speak(u);
}

function Player(host, script, opts) {
  opts = opts || {};
  var S = makeStage(host, script.sz || [1000, 560], { light: script.light });
  var steps = script.steps, i = -1, playing = false, timer = null, self = this;
  S.ctrl.innerHTML = '<button class="sm" data-a="prev" aria-label="Previous step">⏮</button><button class="sm alt" data-a="play">▶ Play</button><button class="sm" data-a="next" aria-label="Next step">⏭</button><button class="sm ghost" style="color:#fff" data-a="restart">↺ Restart</button>' +
    '<label>Speed <select data-a="speed"><option value="0.75">Slow</option><option value="1">Normal</option><option value="1.35">Fast</option></select></label>' +
    '<label><input type="checkbox" data-a="voice" style="width:auto;min-height:auto"> Santa\'s voice</label>' +
    '<button class="sm ghost" style="color:#fff" data-a="zin" aria-label="Zoom in">＋</button><button class="sm ghost" style="color:#fff" data-a="zout" aria-label="Zoom out">－</button>' +
    '<span class="stepn"></span>';
  var sel = $('[data-a=speed]', S.ctrl), vc = $('[data-a=voice]', S.ctrl), pb = $('[data-a=play]', S.ctrl), sn = $('.stepn', S.ctrl);
  sel.value = String(ST.set.speed || 1); vc.checked = !!ST.set.voice;
  function drawUpTo(n, animateLast) {
    S.board.clear();
    for (var s = 0; s <= n; s++) {
      S.board.anim = animateLast && s === n;
      (steps[s].d || []).forEach(function (c) { S.board.add(c); });
    }
    S.board.anim = true;
  }
  function show(n, anim) {
    i = Math.max(0, Math.min(steps.length - 1, n));
    drawUpTo(i, anim !== false);
    var st = steps[i], cmds = st.d || [], tgt = null;
    for (var c = cmds.length - 1; c >= 0 && !tgt; c--) tgt = cmdPoint(S.board, cmds[c]);
    if (st.at) tgt = st.at;
    if (tgt) S.moveTo(tgt[0], tgt[1]); else S.rest();
    S.say((i === 0 ? '<b>🎅 Santa:</b> ' : '') + st.s);
    sn.textContent = 'Step ' + (i + 1) + ' / ' + steps.length;
    if (opts.onStep) opts.onStep(i);
  }
  function wait() {
    clearTimeout(timer);
    var st = steps[i], words = strip(st.s).split(/\s+/).length;
    var ms = Math.max(2600, words * 340 + 900) / (ST.set.speed || 1);
    var adv = function () { if (!playing) return; if (i >= steps.length - 1) { finish(); return; } show(i + 1); wait(); };
    if (ST.set.voice && window.speechSynthesis) { speak(st.s, function (ok) { if (!playing) return; timer = setTimeout(adv, ok ? 500 : ms); }); }
    else timer = setTimeout(adv, ms);
  }
  function finish() { playing = false; pb.textContent = '▶ Play again'; Music.santaStop(); S.rest(); S.laugh(); S.say('<b>Ho ho ho!</b> ' + (script.end || 'That is the whole picture. Press ⏮ to go back over any step, or try the quiz below!')); if (opts.onEnd) opts.onEnd(); }
  this.play = function () { if (i >= steps.length - 1) i = -1; playing = true; pb.textContent = '⏸ Pause'; Music.santaStart(); show(i + 1); wait(); };
  this.pause = function () { playing = false; clearTimeout(timer); pb.textContent = '▶ Play'; if (window.speechSynthesis) speechSynthesis.cancel(); Music.santaStop(); };
  this.stop = function () { this.pause(); };
  S.ctrl.addEventListener('click', function (e) {
    var a = e.target.getAttribute('data-a'); if (!a) return;
    if (a === 'play') { if (playing) self.pause(); else self.play(); }
    if (a === 'next') { self.pause(); show(i + 1); speak(steps[i].s); }
    if (a === 'prev') { self.pause(); show(i - 1, false); speak(steps[i].s); }
    if (a === 'restart') { self.pause(); show(0); }
    if (a === 'zin') S.zoom(0.25); if (a === 'zout') S.zoom(-0.25);
  });
  sel.onchange = function () { ST.set.speed = +sel.value; save(); };
  vc.onchange = function () { ST.set.voice = vc.checked ? 1 : 0; save(); if (!vc.checked && window.speechSynthesis) speechSynthesis.cancel(); };
  S.board.clear(); S.say(script.intro || '<b>🎅 Ho ho ho!</b> Press <b>▶ Play</b> and I\'ll draw this for you step by step.');
  sn.textContent = steps.length + ' steps';
  onCleanup(function () { self.stop(); });
  this.stage = S;
}
