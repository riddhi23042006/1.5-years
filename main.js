(() => {
'use strict';
const C = window.CONFIG;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rand = (a, b) => Math.random() * (b - a) + a;
const pick = a => a[Math.floor(Math.random() * a.length)];
const norm = s => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const SVGNS = 'http://www.w3.org/2000/svg';

/* ---------- names + cheers ---------- */
let nameIdx = 0;
const pet = () => C.hisNames[nameIdx++ % C.hisNames.length];
const CHEERS = ['Yesss, {n}!', "That's my {n}!", 'Genius, {n}!', 'Hearts everywhere, {n} ❤', 'Look at you go, {n}!', '{n}, you did it!'];
const cheer = () => pick(CHEERS).replace('{n}', pet());

/* ---------- timers that die when the page changes ---------- */
let timers = [];
const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

/* =========================================================
   HEART FX (dark red + pink hearts)
   ========================================================= */
const cv = $('#fx'), cx = cv.getContext('2d');
let W = 0, H = 0;
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener('resize', resize); resize();
const HC = ['#5e0817', '#7a0c1c', '#8e0f27', '#a8132f', '#c21a3c', '#ff4f87', '#ff7fae', '#ff9fc3', '#ffb8d1'];
const parts = []; let running = false;
function heartPath(s) {
  cx.beginPath();
  cx.moveTo(0, -s * .3);
  cx.bezierCurveTo(-s, -s * 1.15, -s * 1.5, s * .3, 0, s * 1.1);
  cx.bezierCurveTo(s * 1.5, s * .3, s, -s * 1.15, 0, -s * .3);
  cx.closePath();
}
function burst(x, y, n = 26, power = 1) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), v = rand(2, 9) * power;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3 * power, g: .13, s: rand(5, 14), c: pick(HC),
      r: rand(-.5, .5), vr: rand(-.07, .07), life: 0, max: rand(70, 130) });
  }
  if (!running) { running = true; requestAnimationFrame(tick); }
}
function burstAt(el, n = 26, power = 1) {
  const b = el.getBoundingClientRect(); burst(b.left + b.width / 2, b.top + b.height / 2, n, power);
}
function rain(ms = 3000) {
  const t0 = performance.now();
  const id = setInterval(() => {
    if (performance.now() - t0 > ms) return clearInterval(id);
    for (let i = 0; i < 3; i++) {
      parts.push({ x: rand(0, W), y: -20, vx: rand(-.6, .6), vy: rand(1, 3), g: .03, s: rand(6, 15), c: pick(HC),
        r: rand(-.4, .4), vr: rand(-.04, .04), life: 0, max: rand(160, 260) });
    }
    if (!running) { running = true; requestAnimationFrame(tick); }
  }, 90);
}
function tick() {
  cx.clearRect(0, 0, W, H);
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life++;
    p.vx *= .98; p.vy = p.vy * .985 + p.g; p.x += p.vx; p.y += p.vy; p.r += p.vr;
    const a = Math.max(0, 1 - Math.pow(p.life / p.max, 3));
    cx.save(); cx.globalAlpha = a; cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c;
    cx.shadowColor = p.c; cx.shadowBlur = 8; heartPath(p.s); cx.fill(); cx.restore();
    if (p.life > p.max || p.y > H + 40) parts.splice(i, 1);
  }
  if (parts.length) requestAnimationFrame(tick); else { running = false; cx.clearRect(0, 0, W, H); }
}

/* =========================================================
   THE SEA: rays, jellyfish, starfish, bubbles, reef
   ========================================================= */
let uid = 0;
function jellySVG(hue) {
  const id = 'jg' + (uid++);
  const col = `hsla(${hue},95%,72%,`;
  let tent = '';
  for (let i = 0; i < 7; i++) {
    const x = 22 + i * 9.3, w = (i % 2 ? 7 : -7);
    tent += `<path d="M${x} 66 q${w} 22 0 40 t0 40" fill="none" stroke="${col}.55)" stroke-width="${i % 3 === 0 ? 2.4 : 1.6}" stroke-linecap="round"/>`;
  }
  return `<svg viewBox="0 0 100 170"><defs><radialGradient id="${id}" cx="50%" cy="28%" r="75%">
    <stop offset="0" stop-color="${col}.95)"/><stop offset=".55" stop-color="${col}.5)"/><stop offset="1" stop-color="${col}.14)"/></radialGradient></defs>
    <g class="tent">${tent}</g>
    <g class="bell"><path d="M8 64C8 22 28 4 50 4s42 18 42 60c-9 7-17-3-27 5-6 4-24 4-30 0-10-8-18 2-27-5z" fill="url(#${id})"/>
    <ellipse cx="38" cy="26" rx="14" ry="7" fill="rgba(255,255,255,.35)" transform="rotate(-20 38 26)"/>
    <circle cx="50" cy="40" r="6" fill="${col}.35)"/></g></svg>`;
}
function starfishSVG(fill, size) {
  const pts = []; const R = 46, r = 20;
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R; pts.push((50 + Math.cos(a) * rad).toFixed(1) + ',' + (50 + Math.sin(a) * rad).toFixed(1)); }
  const dots = [0, 1, 2, 3, 4].map(i => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return `<circle cx="${50 + Math.cos(a) * 26}" cy="${50 + Math.sin(a) * 26}" r="2.2" fill="rgba(255,255,255,.55)"/>`; }).join('');
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100"><polygon points="${pts.join(' ')}" fill="${fill}" stroke="${fill}" stroke-width="9" stroke-linejoin="round"/>${dots}</svg>`;
}
function buildSea() {
  // rays
  const rays = $('#rays');
  [[8, -14], [30, -4], [52, 6], [74, 12], [92, 20]].forEach(([l, r], i) => {
    const d = document.createElement('div'); d.style.cssText = `left:${l}%;--r:${r}deg;animation-delay:${-i * 2.4}s`; rays.appendChild(d);
  });
  // jellies
  const J = [[330, 14, 6, 14, 18, 24], [190, 11, 70, 10, 26, -18], [275, 9, 40, 40, -20, 28], [345, 16, 86, 52, -26, -22], [200, 8, 18, 62, 20, -30], [300, 12, 58, 66, -22, 20]];
  const jc = $('#jellies');
  J.forEach(([hue, w, x, y, dx, dy], i) => {
    const d = document.createElement('div'); d.className = 'jelly';
    d.style.cssText = `width:${w}vw;min-width:${w * 5}px;left:${x}%;top:${y}%;--glow:hsla(${hue},100%,70%,.55);--dx:${dx}vw;--dy:${dy}vh;--dur:${14 + i * 3}s;--del:${-i * 3}s`;
    d.innerHTML = jellySVG(hue); jc.appendChild(d);
  });
  // starfish
  const sc = $('#stars'); const sf = ['#ff8aa8', '#ff9e6b', '#e0569c', '#ffb36b'];
  for (let i = 0; i < 5; i++) {
    const d = document.createElement('div'); d.className = 'star';
    d.style.cssText = `left:${8 + i * 20}%;--dur:${40 + i * 9}s;--del:${-i * 11}s`;
    d.innerHTML = starfishSVG(sf[i % 4], 26 + (i % 3) * 8); sc.appendChild(d);
  }
  // reef
  $('#reef').innerHTML = reefSVG();
}
function reefSVG() {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const VW = 1200, VH = 240; let o = '';
  const sandY = VH - 24;
  // seaweed
  for (let i = 0; i < 16; i++) {
    const x = rnd() * VW, h = 70 + rnd() * 80, w = (rnd() - .5) * 30, hue = 140 + rnd() * 40;
    o += `<path class="sway" style="--s:${3 + rnd() * 3}s" d="M${x} ${sandY} q${w} ${-h / 3} 0 ${-h / 2} t0 ${-h / 2}" fill="none" stroke="hsl(${hue},55%,${28 + rnd() * 12}%)" stroke-width="${5 + rnd() * 4}" stroke-linecap="round" opacity=".85"/>`;
  }
  // branching coral
  const cols = ['#ff5f8d', '#ff8a6b', '#c34a85', '#a14bd6', '#ff9ec4', '#e8416f'];
  function branch(x, y, ang, len, depth, col, wd) {
    if (depth === 0 || len < 6) return '';
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    let s = `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="${wd}" stroke-linecap="round"/>`;
    s += branch(x2, y2, ang - .45 - rnd() * .3, len * .72, depth - 1, col, Math.max(2, wd * .7));
    s += branch(x2, y2, ang + .45 + rnd() * .3, len * .72, depth - 1, col, Math.max(2, wd * .7));
    if (depth === 1) s += `<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="${wd * .9}" fill="${col}"/>`;
    return s;
  }
  for (let i = 0; i < 11; i++) {
    const x = 40 + i * 108 + rnd() * 40, col = cols[i % cols.length];
    o += `<g class="sway" style="--s:${5 + rnd() * 3}s" opacity=".95">${branch(x, sandY + 4, -Math.PI / 2 + (rnd() - .5) * .4, 34 + rnd() * 20, 4, col, 8)}</g>`;
  }
  // brain coral + anemone
  for (let i = 0; i < 5; i++) {
    const x = 90 + i * 250 + rnd() * 60, r = 20 + rnd() * 14;
    o += `<ellipse cx="${x}" cy="${sandY}" rx="${r * 1.4}" ry="${r}" fill="${cols[(i + 2) % 6]}" opacity=".9"/><path d="M${x - r} ${sandY - 4}q${r * .5} -8 ${r} 0t${r} 0" stroke="rgba(0,0,0,.18)" stroke-width="2.5" fill="none"/>`;
  }
  // sand
  o += `<path d="M0 ${sandY} Q150 ${sandY - 16} 300 ${sandY} T600 ${sandY - 4} T900 ${sandY} T1200 ${sandY - 8} V${VH} H0Z" fill="#0a2748"/>`;
  o += `<path d="M0 ${sandY + 10} Q200 ${sandY - 4} 400 ${sandY + 8} T800 ${sandY + 6} T1200 ${sandY + 4} V${VH} H0Z" fill="#071c38"/>`;
  // starfish on sand
  [[140, '#ff8aa8', 34], [520, '#ffb36b', 28], [880, '#e0569c', 38], [1090, '#ff9e6b', 26]].forEach(([x, f, s]) => {
    o += `<g transform="translate(${x} ${sandY + 2}) rotate(${(x % 60) - 30})">${starfishSVG(f, s).replace('<svg', '<svg x="0" y="0"')}</g>`;
  });
  return `<svg viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMax slice">${o}</svg>`;
}
function spawnBubble() {
  const host = $('#bubbles'); if (host.childElementCount > 26) return;
  const b = document.createElement('div'); b.className = 'bub';
  const s = rand(6, 26);
  b.style.cssText = `left:${rand(0, 100)}%;width:${s}px;height:${s}px;--t:${rand(9, 20)}s;--sx:${rand(-40, 40)}px`;
  b.addEventListener('animationend', () => b.remove()); host.appendChild(b);
}
function bubbleSurge(n = 18) { for (let i = 0; i < n; i++) setTimeout(spawnBubble, i * 60); }

/* =========================================================
   PAGE CONTROLLER
   ========================================================= */
const pages = $$('.page');
const dotsHost = $('#dots');
pages.forEach(() => dotsHost.appendChild(document.createElement('i')));
let cur = -1;
const games = [];
const pill = $('#nextPill');

function go(i) {
  clearTimers(); pill.classList.add('hidden');
  if (cur >= 0) pages[cur].classList.remove('active');
  cur = i;
  const p = pages[i]; p.classList.add('active'); p.scrollTop = 0;
  $$('i', dotsHost).forEach((d, k) => { d.className = k === i ? 'on' : (k < i ? 'done' : ''); });
  document.documentElement.style.setProperty('--depth', (i / (pages.length - 1)).toFixed(2));
  bubbleSurge(); later(() => games[i] && games[i].start && games[i].start(), 650);
}
function queueNext(ms = 3200, label = 'Diving deeper') {
  $('#nextTxt').textContent = label + ' ⟶';
  pill.style.setProperty('--ms', ms + 'ms');
  pill.classList.remove('hidden');
  const clone = pill.querySelector('i'); clone.style.animation = 'none'; void clone.offsetWidth; clone.style.animation = '';
  const target = cur + 1;
  const t = later(() => go(target), ms);
  pill.onclick = () => { clearTimeout(t); go(target); };
}

/* =========================================================
   1. INTRO
   ========================================================= */
games[0] = {
  start() {
    $('#introTitle').textContent = C.title;
    $('#introSub').textContent = C.subtitle;
    const days = Math.floor((Date.now() - new Date(C.startDate + 'T00:00:00')) / 864e5);
    $('#daysLine').textContent = days > 0 ? `${days.toLocaleString()} days since 5 June 2025` : 'since 5 June 2025';
  }
};

/* =========================================================
   2. WORDLE
   ========================================================= */
games[1] = (() => {
  const board = $('#wBoard'), kb = $('#wKb'), msg = $('#wMsg'), hint = $('#wHint'), rnd = $('#wRound');
  let r = 0, row = 0, col = 0, target = '', grid = [], busy = false, keys = {};
  const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', '+ZXCVBNM-'];

  function buildKb() {
    kb.innerHTML = '';
    ROWS.forEach(rs => {
      const d = document.createElement('div'); d.className = 'kr';
      [...rs].forEach(k => {
        const b = document.createElement('button'); b.className = 'key' + (k === '+' || k === '-' ? ' wide' : '');
        b.textContent = k === '+' ? 'Enter' : k === '-' ? '⌫' : k; b.dataset.k = k;
        b.addEventListener('click', () => press(k)); d.appendChild(b);
      }); kb.appendChild(d);
    });
  }
  function buildBoard() {
    board.innerHTML = ''; grid = [];
    for (let i = 0; i < 6; i++) {
      const rowEl = document.createElement('div'); rowEl.className = 'brow'; const tiles = [];
      for (let j = 0; j < 5; j++) { const t = document.createElement('div'); t.className = 'tile'; rowEl.appendChild(t); tiles.push(t); }
      board.appendChild(rowEl); grid.push({ el: rowEl, tiles });
    }
  }
  function newRound() {
    const w = C.wordle[r]; target = w.word.toUpperCase();
    row = 0; col = 0; busy = false; keys = {}; msg.innerHTML = '&nbsp;';
    hint.textContent = 'Hint: ' + w.hint; rnd.textContent = `word ${r + 1} of ${C.wordle.length}`;
    buildBoard(); $$('.key', kb).forEach(k => k.className = 'key' + (k.dataset.k === '+' || k.dataset.k === '-' ? ' wide' : ''));
  }
  function press(k) {
    if (cur !== 1 || busy || !grid.length || !grid[row]) return;
    if (k === '-') { if (col > 0) { col--; const t = grid[row].tiles[col]; t.textContent = ''; t.classList.remove('fill'); } }
    else if (k === '+') submit();
    else if (col < 5) { const t = grid[row].tiles[col]; t.textContent = k; t.classList.add('fill'); col++; }
  }
  function submit() {
    if (col < 5) { grid[row].el.classList.remove('shake'); void grid[row].el.offsetWidth; grid[row].el.classList.add('shake'); msg.textContent = 'Needs 5 letters, ' + pet() + '!'; return; }
    busy = true;
    const guess = grid[row].tiles.map(t => t.textContent).join('');
    const res = Array(5).fill('no'), left = {};
    [...target].forEach((ch, i) => { if (guess[i] !== ch) left[ch] = (left[ch] || 0) + 1; });
    [...guess].forEach((ch, i) => { if (ch === target[i]) res[i] = 'ok'; });
    [...guess].forEach((ch, i) => { if (res[i] !== 'ok' && left[ch] > 0) { res[i] = 'has'; left[ch]--; } });
    const rowNow = row;
    grid[rowNow].tiles.forEach((t, i) => later(() => {
      t.classList.add('flip'); later(() => t.classList.add(res[i]), 240);
      const kEl = $(`.key[data-k="${guess[i]}"]`, kb), rank = { no: 1, has: 2, ok: 3 };
      if (!keys[guess[i]] || rank[res[i]] > rank[keys[guess[i]]]) { keys[guess[i]] = res[i]; kEl.classList.remove('no', 'has', 'ok'); kEl.classList.add(res[i]); }
    }, i * 260));
    later(() => {
      if (guess === target) {
        msg.textContent = cheer(); burstAt(board, 40, 1.2);
        later(() => nextRound(), 2000);
      } else if (rowNow === 5) {
        msg.textContent = `It was ${target}! Onto the next one, ${pet()}`; later(() => nextRound(), 2400);
      } else { row++; col = 0; busy = false; msg.innerHTML = '&nbsp;'; }
    }, 5 * 260 + 520);
  }
  function nextRound() {
    r++;
    if (r >= C.wordle.length) { rain(2500); hint.textContent = 'All words found!'; queueNext(3500); return; }
    newRound();
  }
  addEventListener('keydown', e => {
    if (cur !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter') press('+'); else if (e.key === 'Backspace') press('-');
    else if (/^[a-zA-Z]$/.test(e.key)) press(e.key.toUpperCase());
  });
  return { start() { r = 0; buildKb(); newRound(); } };
})();

/* =========================================================
   3. MINI CROSSWORD
   ========================================================= */
games[2] = (() => {
  const grid = $('#cwGrid'), msg = $('#cwMsg');
  const cfg = C.crossword;
  let cells = {}, words = [], sel = { r: 0, c: 0, dir: 'A' }, doneCount = 0;
  const key = (r, c) => r + ',' + c;

  function build() {
    grid.innerHTML = ''; cells = {}; doneCount = 0; msg.innerHTML = '&nbsp;';
    const avail = Math.min(innerWidth - 40, 520);
    grid.style.setProperty('--cs', Math.floor(Math.min(46, (avail - 3 * (cfg.cols - 1)) / cfg.cols)) + 'px');
    grid.style.setProperty('--cols', cfg.cols);
    // words + cell map
    words = cfg.words.map(w => ({ ...w, done: false, cells: [...w.a].map((ch, i) => key(w.r + (w.dir === 'D' ? i : 0), w.c + (w.dir === 'A' ? i : 0))) }));
    const letter = {}; words.forEach(w => w.cells.forEach((k, i) => letter[k] = w.a[i]));
    // numbering in reading order
    const starts = []; words.forEach(w => starts.push(key(w.r, w.c)));
    const order = [...new Set(starts)].sort((a, b) => { const [ar, ac] = a.split(',').map(Number), [br, bc] = b.split(',').map(Number); return ar - br || ac - bc; });
    words.forEach(w => w.num = order.indexOf(key(w.r, w.c)) + 1);
    for (let r = 0; r < cfg.rows; r++) for (let c = 0; c < cfg.cols; c++) {
      const k = key(r, c), d = document.createElement('div'); d.className = 'cwc';
      if (!letter[k]) { d.classList.add('blank'); grid.appendChild(d); continue; }
      const inp = document.createElement('input'); inp.maxLength = 1; inp.autocomplete = 'off'; inp.autocapitalize = 'characters';
      inp.setAttribute('aria-label', `row ${r + 1} column ${c + 1}`); inp.spellcheck = false;
      d.appendChild(inp);
      const n = order.indexOf(k); if (n >= 0) { const s = document.createElement('span'); s.className = 'n'; s.textContent = n + 1; d.appendChild(s); }
      cells[k] = { el: d, inp, r, c, ans: letter[k] };
      inp.addEventListener('focus', () => select(r, c, false));
      inp.addEventListener('mousedown', () => { if (sel.r === r && sel.c === c) { toggleDir(); } });
      inp.addEventListener('input', () => {
        const v = (inp.value.match(/[a-zA-Z]/) || [''])[0].toUpperCase(); inp.value = v;
        if (v) { move(1); checkWords(); }
      });
      inp.addEventListener('keydown', e => {
        if (e.key === 'Backspace' && !inp.value) { e.preventDefault(); move(-1); const p = cells[key(sel.r, sel.c)]; if (p && !p.el.classList.contains('done')) p.inp.value = ''; }
        else if (e.key === 'ArrowRight') { e.preventDefault(); nav(0, 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); nav(0, -1); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); nav(1, 0); } else if (e.key === 'ArrowUp') { e.preventDefault(); nav(-1, 0); }
        else if (e.key === ' ') { e.preventDefault(); toggleDir(); }
      });
      grid.appendChild(d);
    }
    // clues
    const A = $('#cwAcross'), D = $('#cwDown'); A.innerHTML = ''; D.innerHTML = '';
    words.slice().sort((a, b) => a.num - b.num).forEach(w => {
      const li = document.createElement('li'); li.value = w.num; li.textContent = w.clue; w.li = li;
      li.addEventListener('click', () => { sel.dir = w.dir; select(w.r, w.c, true); });
      (w.dir === 'A' ? A : D).appendChild(li);
    });
    select(words[0].r, words[0].c, false); sel.dir = words[0].dir; paint();
  }
  const wordsAt = k => words.filter(w => w.cells.includes(k));
  function curWord() { const k = key(sel.r, sel.c); const ws = wordsAt(k); return ws.find(w => w.dir === sel.dir) || ws[0]; }
  function toggleDir() { const ws = wordsAt(key(sel.r, sel.c)); if (ws.length > 1) { sel.dir = sel.dir === 'A' ? 'D' : 'A'; paint(); } }
  function select(r, c, focus) {
    sel.r = r; sel.c = c; const ws = wordsAt(key(r, c));
    if (!ws.find(w => w.dir === sel.dir) && ws[0]) sel.dir = ws[0].dir;
    paint(); if (focus) cells[key(r, c)].inp.focus();
  }
  function paint() {
    Object.values(cells).forEach(x => x.el.classList.remove('hl', 'cur'));
    const w = curWord(); if (w) w.cells.forEach(k => cells[k].el.classList.add('hl'));
    const c = cells[key(sel.r, sel.c)]; if (c) c.el.classList.add('cur');
    words.forEach(x => x.li && x.li.classList.toggle('on', x === w));
  }
  function move(d) {
    const w = curWord(); if (!w) return; const i = w.cells.indexOf(key(sel.r, sel.c)); const n = w.cells[i + d];
    if (n) { const c = cells[n]; select(c.r, c.c, true); }
  }
  function nav(dr, dc) {
    let r = sel.r + dr, c = sel.c + dc;
    while (r >= 0 && c >= 0 && r < cfg.rows && c < cfg.cols) { if (cells[key(r, c)]) { sel.dir = dc ? 'A' : 'D'; select(r, c, true); return; } r += dr; c += dc; }
  }
  function checkWords() {
    words.forEach(w => {
      if (w.done) return;
      const typed = w.cells.map(k => cells[k].inp.value.toUpperCase()).join('');
      if (w.cells.every(k => cells[k].inp.value)) {
        if (typed === w.a) {
          w.done = true; doneCount++;
          w.cells.forEach(k => { cells[k].el.classList.add('done'); cells[k].inp.readOnly = true; });
          w.li.classList.add('done');
          const mid = cells[w.cells[Math.floor(w.cells.length / 2)]].el; burstAt(mid, 22, 1);
          msg.textContent = cheer();
          if (doneCount === words.length) finish();
        } else {
          w.cells.forEach(k => { const e = cells[k].el; e.classList.remove('bad'); void e.offsetWidth; e.classList.add('bad'); });
          msg.textContent = 'Not quite, ' + pet() + '… try again';
        }
      }
    });
  }
  function finish() {
    later(() => { rain(2800); msg.textContent = 'Crossword complete!'; queueNext(3800); }, 600);
  }
  function reveal(w) {
    w.cells.forEach(k => { if (!cells[k].el.classList.contains('done')) cells[k].inp.value = cells[k].ans; }); checkWords();
  }
  $('#cwLetter').addEventListener('click', () => {
    const c = cells[key(sel.r, sel.c)]; if (!c || c.el.classList.contains('done')) return;
    c.inp.value = c.ans; checkWords(); move(1);
  });
  $('#cwWord').addEventListener('click', () => { const w = curWord(); if (w && !w.done) reveal(w); });
  return { start() { build(); const f = cells[key(sel.r, sel.c)]; if (f && innerWidth > 700) f.inp.focus(); } };
})();

/* =========================================================
   4. KRILLION (our edition)
   ========================================================= */
games[3] = (() => {
  const Q = C.krillion, qEl = $('#kQ'), form = $('#kForm'), inp = $('#kInput'), msg = $('#kMsg'), tries = $('#kTries'),
    ocean = $('#kOcean'), bar = $('#kBar'), dep = $('#kDepth'), rnd = $('#kRound');
  let q = 0, t = 0, depth = 0, locked = false;
  const MAX = Q.length * 2600;
  function setDepth(add) {
    const from = depth; depth += add; bar.style.width = Math.min(100, depth / MAX * 100) + '%';
    const t0 = performance.now(); (function step(n) { const k = Math.min(1, (n - t0) / 1300); dep.textContent = Math.round(from + (depth - from) * k).toLocaleString() + ' m'; if (k < 1) requestAnimationFrame(step); })(t0);
  }
  function show() {
    const cur = Q[q]; qEl.textContent = cur.prompt; t = 0; locked = false; inp.value = ''; inp.disabled = false;
    msg.innerHTML = '&nbsp;'; ocean.innerHTML = ''; tries.textContent = '♥ ♥ ♥'; rnd.textContent = `prompt ${q + 1} of ${Q.length}`;
    if (innerWidth > 700) inp.focus();
  }
  function row(label, pct, you) {
    const li = document.createElement('li'); if (you) li.className = 'you';
    li.innerHTML = `<span class="lab"></span><span class="bar"><b style="width:0"></b></span><span class="pct"></span>`;
    $('.lab', li).textContent = label; $('.pct', li).textContent = pct;
    ocean.prepend(li); requestAnimationFrame(() => { $('b', li).style.width = (you ? 100 : Math.max(6, parseFloat(pct))) + '%'; }); return li;
  }
  function advance(ms) { locked = true; inp.disabled = true; later(() => { q++; if (q >= Q.length) end(); else show(); }, ms); }
  function end() {
    qEl.textContent = 'You reached the deepest part.'; form.classList.add('hidden'); tries.textContent = ''; ocean.innerHTML = '';
    msg.textContent = `${depth.toLocaleString()} m deep, ${pet()}. One in a krillion.`; rain(2500); queueNext(4200);
  }
  form.addEventListener('submit', e => {
    e.preventDefault(); if (cur !== 3 || locked) return;
    const raw = inp.value.trim(), v = norm(raw); if (!v) return;
    const item = Q[q];
    const hit = item.accept.some(a => { const n = norm(a); return v === n || (n.length >= 4 && v.includes(n)); });
    if (hit) {
      row(raw, '1 in a krillion', true); msg.textContent = cheer(); burstAt(qEl, 40, 1.3);
      setDepth(2600); advance(2800); return;
    }
    t++; tries.textContent = '♥ '.repeat(3 - t).trim() || '';
    const common = item.commons.find(c => norm(c.a) === v);
    if (common) { row(raw, common.pct + '%', false); msg.textContent = `${common.pct}% of the ocean said that. Too shallow! Dive deeper.`; setDepth(120); }
    else { row(raw, '0%', false); msg.textContent = 'Nobody said that… but it isn\'t the one. Try again!'; }
    if (t === 2) msg.textContent += ` (Hint: starts with "${item.reveal[0].toUpperCase()}")`;
    if (t >= 3) { msg.textContent = `It was ${item.reveal}! You knew that, ${pet()} 🙈`; row(item.reveal, '1 in a krillion', true); advance(3200); }
    inp.value = ''; inp.focus();
  });
  return { start() { q = 0; depth = 0; bar.style.width = '0'; dep.textContent = '0 m'; form.classList.remove('hidden'); show(); } };
})();

/* =========================================================
   5. MEMORY MATCH (photo pairs)
   ========================================================= */
games[4] = (() => {
  const grid = $('#mGrid'), msg = $('#mMsg');
  let first = null, lock = false, matched = 0;
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  return {
    start() {
      grid.innerHTML = ''; first = null; lock = false; matched = 0; msg.innerHTML = '&nbsp;';
      shuffle([...C.match, ...C.match]).forEach(n => {
        const b = document.createElement('button'); b.className = 'card'; b.dataset.n = n; b.setAttribute('aria-label', 'shell');
        b.innerHTML = `<div class="in"><div class="f">🐚</div><div class="b"><img src="photos/p${n}.jpg" alt="us"></div></div>`;
        b.addEventListener('click', () => {
          if (lock || b.classList.contains('open') || b.classList.contains('matched')) return;
          b.classList.add('open');
          if (!first) { first = b; return; }
          if (first.dataset.n === b.dataset.n) {
            const a = first; first = null; matched++;
            later(() => { a.classList.add('matched'); b.classList.add('matched'); burstAt(a, 18, .9); burstAt(b, 18, .9); msg.textContent = cheer(); }, 450);
            if (matched === C.match.length) later(() => { rain(2600); msg.textContent = 'Every memory found!'; queueNext(3800); }, 1100);
          } else {
            const a = first; first = null; lock = true;
            later(() => { a.classList.remove('open'); b.classList.remove('open'); lock = false; }, 1000);
          }
        });
        grid.appendChild(b);
      });
    }
  };
})();

/* =========================================================
   6. BUBBLE POP
   ========================================================= */
games[5] = (() => {
  const field = $('#popField'), card = $('#reasonCard'), count = $('#popCount');
  let popped = 0;
  return {
    start() {
      field.innerHTML = ''; popped = 0; card.innerHTML = '<span>Pop one to begin ❤</span>';
      const R = C.reasons; count.textContent = `0 / ${R.length} popped`;
      R.slice().sort(() => Math.random() - .5).forEach(txt => {
        const b = document.createElement('button'); b.className = 'pb'; b.setAttribute('aria-label', 'bubble');
        b.style.cssText = `--sz:${Math.round(rand(54, 84))}px;--d:${rand(2.2, 4.2).toFixed(1)}s;--l:${(-rand(0, 3)).toFixed(1)}s`;
        b.addEventListener('click', () => {
          if (b.classList.contains('gone')) return;
          b.classList.add('gone'); burstAt(b, 14, .8); popped++;
          card.innerHTML = ''; const s = document.createElement('span'); s.textContent = txt; card.appendChild(s);
          count.textContent = `${popped} / ${R.length} popped`;
          if (popped === R.length) later(() => { rain(2800); queueNext(6500, 'Onwards'); }, 900);
        });
        field.appendChild(b);
      });
    }
  };
})();

/* =========================================================
   7. PHOTO REEF
   ========================================================= */
games[6] = (() => {
  const pol = $('#polaroid'), img = $('#galImg'), cap = $('#galCap'), dots = $('#galDots');
  const G = C.gallery; let i = 0;
  function show() {
    pol.classList.remove('swap'); void pol.offsetWidth; pol.classList.add('swap');
    pol.style.setProperty('--tilt', (i % 2 ? 2.2 : -2.2) + 'deg');
    img.src = `photos/p${G[i].n}.jpg`; cap.textContent = G[i].cap;
    $$('i', dots).forEach((d, k) => d.classList.toggle('on', k === i));
    if (i % 3 === 1) burstAt(pol, 10, .6);
    later(() => { i++; if (i >= G.length) { queueNext(2400, 'One last thing'); } else show(); }, 2800);
  }
  return {
    start() { dots.innerHTML = G.map(() => '<i></i>').join(''); i = 0; show(); }
  };
})();

/* =========================================================
   8. FINAL NOTE (stays until Back is pressed)
   ========================================================= */
games[7] = {
  start() {
    $('#noteTitle').textContent = C.noteTitle;
    const body = $('#noteBody'); body.innerHTML = '';
    C.note.forEach((t, k) => { const p = document.createElement('p'); p.textContent = t; p.style.animationDelay = (k * 1.4) + 's'; body.appendChild(p); });
    const so = $('#signoff'); so.textContent = C.signoff;
    rain(4500); later(() => burst(W / 2, H * .4, 50, 1.3), 600);
  }
};
$('#showerBtn').addEventListener('click', () => { rain(3500); burst(W / 2, H * .45, 60, 1.4); });
$('#backBtn').addEventListener('click', () => go(0));

/* =========================================================
   MUSIC + BOOT
   ========================================================= */
const bgm = $('#bgm'), mbtn = $('#musicBtn');
bgm.src = C.music; bgm.volume = .45;
bgm.addEventListener('error', () => mbtn.classList.add('hidden'));
mbtn.addEventListener('click', () => {
  if (bgm.paused) { bgm.play().catch(() => {}); mbtn.classList.remove('off'); } else { bgm.pause(); mbtn.classList.add('off'); }
});
$('#enterBtn').addEventListener('click', () => { bgm.play().catch(() => {}); burst(W / 2, H * .55, 36, 1.2); go(1); });

buildSea();
setInterval(spawnBubble, 650); bubbleSurge(14);
go(0);
})();
