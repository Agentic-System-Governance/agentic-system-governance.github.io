/* Animated hero: an agent acting through a governance harness.
   Every action leaves the agent core, crosses the five-responsibility ring,
   and is allowed, escalated, denied, handed off, or rolled back. */
(function () {
  var svg = document.getElementById('gov');
  if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  var C = { x: 300, y: 250 };
  var R_CORE = 50, R_RING = 134, R_NODE = 212;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function pt(deg, r) {
    var a = deg * Math.PI / 180;
    return { x: C.x + r * Math.cos(a), y: C.y + r * Math.sin(a) };
  }
  function arc(a0, a1, r, reverse) {
    var p0 = pt(a0, r), p1 = pt(a1, r), large = a1 - a0 > 180 ? 1 : 0;
    return reverse
      ? 'M' + p1.x + ' ' + p1.y + ' A' + r + ' ' + r + ' 0 ' + large + ' 0 ' + p0.x + ' ' + p0.y
      : 'M' + p0.x + ' ' + p0.y + ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + p1.x + ' ' + p1.y;
  }

  /* Each responsibility owns a 72-degree arc; its tool sits near the arc's clockwise end,
     so an action crosses the ring inside the responsibility that governs it. */
  var RESP = {
    mandate:   { label: 'MANDATE',     spoke: -126, deep: '#b5602a', soft: '#f5d2b3', wash: '#fff4e8' },
    oversight: { label: 'OVERSIGHT',   spoke: -54,  deep: '#98760f', soft: '#efe0a0', wash: '#fffbe3' },
    recovery:  { label: 'RECOVERY',    spoke: 18,   deep: '#b04050', soft: '#f3c3ca', wash: '#ffeded' },
    multi:     { label: 'MULTI-AGENT', spoke: 90,   deep: '#6a4a9c', soft: '#ddcdf0', wash: '#f7effc' },
    audit:     { label: 'AUDIT',       spoke: 162,  deep: '#3f7f4c', soft: '#c5e3c5', wash: '#edf7ec' }
  };
  var NODES = {
    human: { deg: -90, label: 'Human' },
    files: { deg: RESP.mandate.spoke, label: 'Files' },
    shell: { deg: RESP.oversight.spoke, label: 'Shell' },
    api:   { deg: RESP.recovery.spoke, label: 'APIs' },
    peer:  { deg: RESP.multi.spoke, label: 'Agent B' },
    web:   { deg: RESP.audit.spoke, label: 'Web' }
  };

  var gBack = el('g', {}, svg), gRing = el('g', {}, svg), gNodes = el('g', {}, svg),
      gCore = el('g', { class: 'core' }, svg), gFx = el('g', {}, svg);

  el('circle', { cx: C.x, cy: C.y, r: 236, fill: 'url(#gov-bg)' }, gBack);
  el('circle', { class: 'orbit', cx: C.x, cy: C.y, r: R_RING + 26 }, gBack);
  el('circle', { class: 'inner', cx: C.x, cy: C.y, r: R_RING - 22 }, gBack);
  Object.keys(NODES).forEach(function (k) {
    var a = pt(NODES[k].deg, R_CORE + 6), b = pt(NODES[k].deg, R_NODE - 20);
    el('line', { class: 'spoke' + (k === 'human' ? ' human' : ''), x1: a.x, y1: a.y, x2: b.x, y2: b.y }, gBack);
  });

  Object.keys(RESP).forEach(function (k, i) {
    var r = RESP[k], a0 = r.spoke - 60, a1 = r.spoke + 12;
    var g = el('g', { class: 'resp-arc', style: '--deep:' + r.deep + ';--soft:' + r.soft }, gRing);
    r.arc = el('path', { class: 'arc', d: arc(a0 + 1.2, a1 - 1.2, R_RING) }, g);
    var mid = r.spoke - 30, lower = Math.sin(mid * Math.PI / 180) > 0.05;
    var id = 'gov-lp-' + i;
    el('path', { id: id, d: arc(mid - 40, mid + 40, R_RING, lower), fill: 'none' }, g);
    r.text = el('text', { class: 'arc-label', 'dominant-baseline': 'central' }, g);
    var tp = el('textPath', { href: '#' + id, startOffset: '50%', 'text-anchor': 'middle' }, r.text);
    tp.textContent = r.label;
  });

  var GLYPH = {
    human: 'M0 -5.5a3 3 0 1 0 0.01 0M-6 6c0.6-3.6 3-5.4 6-5.4s5.4 1.8 6 5.4',
    files: 'M-4.5 -6.5h6l3.5 3.5v9.5h-9.5zM1.5 -6.5v3.5h3.5',
    shell: 'M-6 -4l4 4-4 4M0 4.5h6',
    api: 'M-3 -6.5c-2 0-2 1.5-2 3s-1 3-2 3.5c1 0.5 2 2 2 3.5s0 3 2 3M3 -6.5c2 0 2 1.5 2 3s1 3 2 3.5c-1 0.5-2 2-2 3.5s0 3-2 3',
    web: 'M0 -6.5a6.5 6.5 0 1 0 0.01 0M-6.5 0h13M0 -6.5c2.2 2 3 4.2 3 6.5s-0.8 4.5-3 6.5c-2.2-2-3-4.2-3-6.5s0.8-4.5 3-6.5'
  };
  Object.keys(NODES).forEach(function (k) {
    var n = NODES[k], p = pt(n.deg, R_NODE);
    var w = k === 'peer' || k === 'human' ? 100 : 86;
    n.g = el('g', { class: 'node' + (k === 'human' ? ' human' : ''), transform: 'translate(' + p.x + ' ' + p.y + ')' }, gNodes);
    el('rect', { x: -w / 2, y: -17, width: w, height: 34, rx: 17 }, n.g);
    if (k === 'peer') {
      el('image', { href: 'assets/landing/logo-small.svg', x: -w / 2 + 9, y: -10.5, width: 20, height: 20 }, n.g);
    } else {
      el('path', { class: 'glyph', d: GLYPH[k], transform: 'translate(' + (-w / 2 + 19) + ' 0)' }, n.g);
    }
    var t = el('text', { x: -w / 2 + 33, y: 0.5, 'dominant-baseline': 'central' }, n.g);
    t.textContent = n.label;
    n.p = p;
  });

  el('circle', { class: 'halo', cx: C.x, cy: C.y, r: R_CORE }, gCore);
  el('circle', { class: 'core-ring', cx: C.x, cy: C.y, r: R_CORE }, gCore);
  drawAgent(el('g', { class: 'agent', transform: 'translate(' + (C.x - 45) + ' ' + (C.y - 45) + ') scale(.9)' }, gCore));

  /* The logo, drawn inline on its 100 x 100 grid: an agent that keeps dispatching work
     to three agents or tools in orbit. Motion is in landing.css. Mirrors logo.svg. */
  function drawAgent(g) {
    var orbit = el('g', { class: 'agent-orbit' }, g), N = 20, R = 39.5;
    function on(deg, r) {
      var a = deg * Math.PI / 180;
      return (50 + r * Math.cos(a)).toFixed(2) + ' ' + (50 + r * Math.sin(a)).toFixed(2);
    }
    [[-48, '#c8102e', 8.2], [72, '#1b3d78', 7.2], [192, '#1b3d78', 7.2]].forEach(function (n) {
      el('path', { class: 'agent-link', d: 'M' + on(n[0], 20) + 'L' + on(n[0], 34) }, orbit);
      for (var i = 0; i < N; i++) {
        var t = i / N, t1 = Math.min(1, (i + 1.25) / N);
        var rgb = [[169, 43], [197, 92], [245, 171]].map(function (c) { return Math.round(c[0] + (c[1] - c[0]) * t); });
        var a0 = n[0] - 88 * (1 - t), a1 = n[0] - 88 * (1 - t1), w0 = 0.15 + 3.05 * t, w1 = 0.15 + 3.05 * t1;
        el('path', { fill: 'rgb(' + rgb + ')', d: 'M' + on(a0, R + w0) + 'L' + on(a1, R + w1) + 'L' + on(a1, R - w1) + 'L' + on(a0, R - w0) + 'Z' }, orbit);
      }
      el('circle', { r: n[2], fill: n[1], transform: 'translate(' + on(n[0], R) + ')' }, orbit);
    });
    el('rect', { x: 28.5, y: 30, width: 43, height: 40, rx: 14, fill: '#1b3d78' }, g);
    var eyes = el('g', { class: 'agent-eyes' }, g);
    [39.7, 54.7].forEach(function (x) { el('rect', { x: x, y: 44, width: 5.6, height: 12, rx: 2.8, fill: '#fff' }, eyes); });
  }

  /* Trace panel and run clock */
  var log = document.getElementById('gov-log');
  var runEl = document.getElementById('gov-run');
  var ICON = { allow: '✓', escalate: '⏸', block: '✕', handoff: '→', fail: '↺' };
  var NAME = { mandate: 'Mandate', oversight: 'Oversight', recovery: 'Recovery', multi: 'Multi-agent', audit: 'Audit' };
  function addLog(ev) {
    var r = RESP[ev.resp];
    var li = document.createElement('li');
    li.className = ev.kind;
    li.style.setProperty('--c', r.deep);
    li.style.setProperty('--cw', r.wash);
    li.innerHTML = '<b></b><code></code><span></span><i></i>';
    li.children[0].textContent = ICON[ev.kind];
    li.children[1].textContent = ev.cmd;
    li.children[2].textContent = ev.note;
    li.children[3].textContent = NAME[ev.resp];
    log.insertBefore(li, log.firstChild);
    while (log.children.length > 3) log.removeChild(log.lastChild);
  }

  var EVENTS = [
    { to: 'files', resp: 'mandate', kind: 'allow', cmd: 'edit_file report.md', note: 'within mandate' },
    { to: 'shell', resp: 'oversight', kind: 'escalate', cmd: 'deploy --prod', note: 'paused, human approved' },
    { to: 'files', resp: 'mandate', kind: 'block', cmd: 'rm -rf /data', note: 'denied, outside mandate' },
    { to: 'peer', resp: 'multi', kind: 'handoff', cmd: 'delegate review', note: 'scope narrowed' },
    { to: 'api', resp: 'recovery', kind: 'fail', cmd: 'PATCH /tickets/42', note: 'failed, rolled back' },
    { to: 'web', resp: 'audit', kind: 'allow', cmd: 'fetch api-docs', note: 'recorded with provenance' }
  ];

  if (reduce) {
    [EVENTS[4], EVENTS[2], EVENTS[1]].forEach(addLog);
    runEl.textContent = 'run 41h 12m';
    return;
  }

  var sim = 41 * 3600 + 12 * 60, last = null;
  (function tick(ts) {
    if (last !== null) sim += Math.max(0, Math.min(ts - last, 100)) * 0.09;
    last = ts;
    var h = Math.floor(sim / 3600), m = Math.floor(sim / 60) % 60;
    var s = 'run ' + h + 'h ' + (m < 10 ? '0' : '') + m + 'm';
    if (runEl.textContent !== s) runEl.textContent = s;
    requestAnimationFrame(tick);
  })(performance.now());

  /* Animation helpers */
  function tween(ms, fn) {
    return new Promise(function (done) {
      var t0 = null;
      function step(ts) {
        if (t0 === null) t0 = ts;
        var t = Math.min(1, (ts - t0) / ms);
        fn(t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
        if (t < 1) requestAnimationFrame(step); else done();
      }
      requestAnimationFrame(step);
    });
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function burst(p, color, size) {
    var c = el('circle', { cx: p.x, cy: p.y, r: 6, fill: 'none', stroke: color, 'stroke-width': 2.5 }, gFx);
    return tween(650, function (t) {
      c.setAttribute('r', 6 + t * (size || 20));
      c.setAttribute('opacity', 1 - t);
    }).then(function () { c.remove(); });
  }
  function setArc(k, on) {
    RESP[k].arc.classList.toggle('on', on);
    RESP[k].text.classList.toggle('on', on);
  }
  function setNode(k, cls, r) {
    var g = NODES[k].g;
    g.classList.remove('hit', 'ask', 'err');
    if (cls) {
      g.style.setProperty('--c', r.deep);
      g.style.setProperty('--cw', r.wash);
      g.classList.add(cls);
    }
  }

  function makePulse(cmd, below) {
    var g = el('g', { class: 'pulse' }, gFx);
    var glow = el('circle', { r: 13, class: 'pulse-glow' }, g);
    var dot = el('circle', { r: 6.5, class: 'pulse-dot' }, g);
    var tag = el('g', { class: 'tag' }, g);
    var ty = below ? 21 : -21;
    var rect = el('rect', { y: ty - 10, height: 20, rx: 10 }, tag);
    var txt = el('text', { y: ty, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, tag);
    var api = {
      g: g,
      color: function (c) { dot.style.fill = c; glow.style.fill = c; },
      label: function (s) {
        txt.textContent = s;
        var w = txt.getComputedTextLength() + 18;
        rect.setAttribute('x', -w / 2);
        rect.setAttribute('width', w);
      },
      at: function (p) { g.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ')'); },
      tagOpacity: function (o) { tag.setAttribute('opacity', o); },
      fade: function () {
        return tween(380, function (t) { g.setAttribute('opacity', 1 - t); }).then(function () { g.remove(); });
      }
    };
    api.label(cmd);
    return api;
  }
  function radial(pulse, deg, r0, r1, ms) {
    return tween(ms, function (t) {
      var r = lerp(r0, r1, t);
      pulse.at(pt(deg, r));
      pulse.tagOpacity(Math.max(0, Math.min(1, (r - R_CORE - 14) / 36)));
    });
  }

  var BLUE = '#2b5cab', RED = '#c8102e';

  async function run(ev) {
    var r = RESP[ev.resp], deg = NODES[ev.to].deg;
    var cross = pt(deg, R_RING);
    // Keep the label on the side facing the core, clear of the tool node.
    var pulse = makePulse(ev.cmd, Math.sin(deg * Math.PI / 180) < -0.3);
    pulse.color(BLUE);
    pulse.at(pt(deg, R_CORE));
    pulse.tagOpacity(0);
    await radial(pulse, deg, R_CORE, R_RING, 900);
    setArc(ev.resp, true);
    burst(cross, r.deep, 22);

    if (ev.kind === 'block') {
      pulse.color(RED);
      pulse.label('denied');
      var x = el('path', { class: 'deny', d: 'M-7 -7L7 7M7 -7L-7 7', transform: 'translate(' + cross.x + ' ' + cross.y + ')' }, gFx);
      await tween(260, function (t) { pulse.at(pt(deg + Math.sin(t * Math.PI * 4) * 1.6, R_RING)); });
      await wait(700);
      tween(380, function (t) { x.setAttribute('opacity', 1 - t); }).then(function () { x.remove(); });
      await pulse.fade();
    } else if (ev.kind === 'escalate') {
      pulse.color(r.deep);
      pulse.label('awaiting approval');
      setNode('human', 'ask', r);
      await wait(450);
      var from = pt(-90, R_NODE - 17);
      var tok = el('g', { class: 'approve' }, gFx);
      el('circle', { r: 8 }, tok);
      el('path', { d: 'M-3.5 0.2l2.4 2.4 4.6-4.8' }, tok);
      await tween(850, function (t) {
        tok.setAttribute('transform', 'translate(' + lerp(from.x, cross.x, t) + ' ' + lerp(from.y, cross.y, t) + ')');
      });
      tok.remove();
      burst(cross, r.deep, 14);
      setNode('human', null);
      pulse.label(ev.cmd);
      await radial(pulse, deg, R_RING, R_NODE - 20, 750);
      setNode(ev.to, 'hit', r);
      burst(NODES[ev.to].p, r.deep, 30);
      await pulse.fade();
    } else if (ev.kind === 'fail') {
      await radial(pulse, deg, R_RING, R_NODE - 20, 750);
      pulse.color(RED);
      pulse.label('500 error');
      setNode(ev.to, 'err', RESP.recovery);
      burst(NODES[ev.to].p, RED, 30);
      await wait(650);
      pulse.color(r.deep);
      pulse.label('roll back');
      await radial(pulse, deg, R_NODE - 20, R_RING, 650);
      burst(cross, r.deep, 18);
      await radial(pulse, deg, R_RING, R_CORE + 4, 600);
      gCore.classList.add('restore');
      burst(C, r.deep, 34);
      await pulse.fade();
      setTimeout(function () { gCore.classList.remove('restore'); }, 700);
    } else {
      if (ev.kind === 'handoff') pulse.color(r.deep);
      await radial(pulse, deg, R_RING, R_NODE - 20, 750);
      setNode(ev.to, 'hit', r);
      burst(NODES[ev.to].p, r.deep, 30);
      if (ev.kind === 'handoff') {
        pulse.label('scope: review only');
        await wait(500);
      }
      await pulse.fade();
    }

    addLog(ev);
    if (ev.resp !== 'audit') {
      setArc('audit', true);
      burst(pt(RESP.audit.spoke - 30, R_RING), RESP.audit.deep, 12);
    }
    await wait(650);
    setArc(ev.resp, false);
    setArc('audit', false);
    setNode(ev.to, null);
  }

  addLog(EVENTS[4]);
  addLog(EVENTS[5]);
  (async function loop() {
    await wait(700);
    for (var i = 0; ; i = (i + 1) % EVENTS.length) {
      await run(EVENTS[i]);
      await wait(450);
    }
  })();
})();
