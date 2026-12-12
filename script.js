const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];

/* Theme */
const root = document.documentElement;
try { root.dataset.theme = localStorage.getItem('theme') || 'dark'; } catch (e) {}
$('#theme').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
};

/* Mobile menu */
$('#burger').onclick = () => $('#menu').classList.toggle('open');
$$('#menu a').forEach(a => a.onclick = () => $('#menu').classList.remove('open'));
$('#yr').textContent = new Date().getFullYear();

/* Typing effect */
const words = ['WordPress Developer', 'TypeScript & React Engineer', 'Node.js Developer', 'SEO-focused Web Engineer'];
let wi = 0, ci = 0, del = false;
(function type() {
  const w = words[wi];
  ci += del ? -1 : 1;
  $('#typed').textContent = w.slice(0, ci);
  let t = del ? 40 : 85;
  if (!del && ci === w.length) { del = true; t = 1500; }
  else if (del && ci === 0) { del = false; wi = (wi + 1) % words.length; t = 350; }
  setTimeout(type, t);
})();

/* Scroll progress + active link */
addEventListener('scroll', () => {
  const h = document.documentElement;
  $('#progress').style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + '%';
  let cur = '';
  $$('section').forEach(s => { if (scrollY >= s.offsetTop - 140) cur = s.id; });
  $$('#menu a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur));
});

/* Reveal, counters, skill bars */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target;
  el.classList.add('show');
  $$('[data-w]', el).forEach(b => b.style.width = b.dataset.w + '%');
  $$('[data-n]', el).forEach(c => {
    const end = +c.dataset.n; let n = 0;
    const step = () => {
      n += Math.max(1, end / 50);
      if (n >= end) n = end;
      c.textContent = Math.round(n) + (c.hasAttribute('data-plus') ? '+' : c.hasAttribute('data-pct') ? '%' : '');
      if (n < end) requestAnimationFrame(step);
    };
    step();
  });
  io.unobserve(el);
}), { threshold: .2 });
$$('.reveal').forEach(el => io.observe(el));

/* 3D tilt on hero window */
const tilt = $('#tilt');
document.addEventListener('mousemove', e => {
  if (innerWidth < 850) return;
  const x = (e.clientX / innerWidth - .5) * 10, y = (e.clientY / innerHeight - .5) * -10;
  tilt.style.transform = `perspective(900px) rotateY(${x}deg) rotateX(${y}deg)`;
});

/* Particle background */
const cv = $('#bg'), cx = cv.getContext('2d');
let P = [];
function size() {
  cv.width = innerWidth; cv.height = innerHeight;
  P = Array.from({ length: Math.min(70, innerWidth / 18) }, () => ({
    x: Math.random() * cv.width, y: Math.random() * cv.height,
    vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4
  }));
}
size(); addEventListener('resize', size);
(function draw() {
  cx.clearRect(0, 0, cv.width, cv.height);
  const light = root.dataset.theme === 'light';
  cx.fillStyle = cx.strokeStyle = light ? '#5b3df5' : '#8b6cff';
  P.forEach((p, i) => {
    p.x = (p.x + p.vx + cv.width) % cv.width; p.y = (p.y + p.vy + cv.height) % cv.height;
    cx.globalAlpha = .6; cx.beginPath(); cx.arc(p.x, p.y, 1.6, 0, 7); cx.fill();
    for (let j = i + 1; j < P.length; j++) {
      const d = Math.hypot(p.x - P[j].x, p.y - P[j].y);
      if (d < 120) { cx.globalAlpha = (1 - d / 120) * .25; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(P[j].x, P[j].y); cx.stroke(); }
    }
  });
  requestAnimationFrame(draw);
})();

/* Contact form (opens email app) */
$('#form').onsubmit = e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const body = `${f.get('msg')}\n\nFrom: ${f.get('name')} (${f.get('email')})`;
  location.href = `mailto:danishkhan26361@gmail.com?subject=${encodeURIComponent('Portfolio message from ' + f.get('name'))}&body=${encodeURIComponent(body)}`;
  $('#formnote').textContent = 'Your email app is opening. Press send to deliver the message.';
  e.target.reset();
};

/* ---------- Demo apps ---------- */
const modal = $('#modal'), demo = $('#demo');
const open = k => { demo.innerHTML = ''; demos[k](); modal.hidden = false; document.body.style.overflow = 'hidden'; };
const shut = () => { modal.hidden = true; document.body.style.overflow = ''; demo.innerHTML = ''; document.onkeydown = null; };
$$('[data-demo]').forEach(b => b.onclick = () => open(b.dataset.demo));
$('#close').onclick = shut;
modal.onclick = e => { if (e.target === modal) shut(); };
addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });

const demos = {
  tasks() {
    let tasks = [], filter = 'all';
    try { tasks = JSON.parse(localStorage.getItem('tasks')) || []; } catch (e) {}
    demo.innerHTML = `<h4>Task Manager</h4>
      <div class="row"><input id="ti" placeholder="Add a new task..."><button id="ta">Add</button></div>
      <div class="row fl"><button data-f="all" class="on">All</button><button data-f="active">Active</button><button data-f="done">Done</button></div>
      <ul id="tl"></ul><small id="tc"></small>`;
    const save = () => { try { localStorage.setItem('tasks', JSON.stringify(tasks)); } catch (e) {} render(); };
    function render() {
      const list = tasks.filter(t => filter === 'all' || (filter === 'done') === t.done);
      $('#tl').innerHTML = list.map(t => `<li class="${t.done ? 'done' : ''}"><input type="checkbox" data-c="${t.id}" ${t.done ? 'checked' : ''} style="width:auto"><span>${t.text.replace(/</g, '&lt;')}</span><button data-d="${t.id}" aria-label="Delete">✕</button></li>`).join('') || '<li>No tasks yet. Add one above.</li>';
      $('#tc').textContent = `${tasks.filter(t => !t.done).length} pending`;
    }
    const add = () => { const v = $('#ti').value.trim(); if (!v) return; tasks.unshift({ id: Date.now(), text: v, done: false }); $('#ti').value = ''; save(); };
    $('#ta').onclick = add;
    $('#ti').onkeydown = e => e.key === 'Enter' && add();
    $('#tl').onclick = e => {
      const c = e.target.dataset.c, d = e.target.dataset.d;
      if (c) tasks.find(t => t.id == c).done ^= 1;
      if (d) tasks = tasks.filter(t => t.id != d);
      if (c || d) save();
    };
    $$('.fl button').forEach(b => b.onclick = () => { filter = b.dataset.f; $$('.fl button').forEach(x => x.classList.toggle('on', x === b)); render(); });
    render();
  },
  calc() {
    let cur = '0', prev = null, op = null, fresh = false;
    const keys = ['C','⌫','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','=' ];
    demo.innerHTML = `<h4>Smart Calculator</h4><div class="calc"><div class="scr" id="sc">0</div>${keys.map(k => `<button class="${'÷×−+'.includes(k) ? 'op' : k === '=' ? 'eq' : ''}" style="${k === '0' ? 'grid-column:span 1' : k === '=' ? 'grid-column:span 2' : ''}">${k}</button>`).join('')}</div>`;
    const calc = (a, b, o) => ({ '+': a + b, '−': a - b, '×': a * b, '÷': b ? a / b : NaN })[o];
    const show = () => $('#sc').textContent = cur.length > 12 ? (+cur).toExponential(4) : cur;
    function press(k) {
      if (/\d/.test(k)) { cur = (cur === '0' || fresh) ? k : cur + k; fresh = false; }
      else if (k === '.') { if (fresh) { cur = '0'; fresh = false; } if (!cur.includes('.')) cur += '.'; }
      else if (k === 'C') { cur = '0'; prev = op = null; }
      else if (k === '⌫') cur = cur.length > 1 ? cur.slice(0, -1) : '0';
      else if (k === '%') cur = String(+cur / 100);
      else if ('÷×−+'.includes(k)) {
        if (op && !fresh) { cur = String(+calc(+prev, +cur, op).toFixed(10)); }
        prev = cur; op = k; fresh = true;
      } else if (k === '=' && op) {
        cur = String(+calc(+prev, +cur, op).toFixed(10)); if (cur === 'NaN') cur = 'Error'; prev = op = null; fresh = true;
      }
      show();
    }
    $('.calc').onclick = e => e.target.matches('button') && press(e.target.textContent);
    document.onkeydown = e => {
      const m = { '*': '×', '/': '÷', '-': '−', Enter: '=', Backspace: '⌫', Escape: 'C' };
      const k = m[e.key] || e.key;
      if (keys.includes(k)) { e.preventDefault(); press(k); }
    };
  },
  pass() {
    demo.innerHTML = `<h4>Password Generator</h4><div class="pw" id="pw"></div>
      <div class="meter"><i id="mt"></i></div>
      <div class="opt"><label>Length: <b id="ln">16</b></label><input type="range" id="len" min="6" max="40" value="16"></div>
      <div class="opt"><label><input type="checkbox" id="up" checked style="width:auto"> A-Z</label><label><input type="checkbox" id="lo" checked style="width:auto"> a-z</label></div>
      <div class="opt"><label><input type="checkbox" id="nu" checked style="width:auto"> 0-9</label><label><input type="checkbox" id="sy" checked style="width:auto"> !@#$</label></div>
      <div class="row" style="margin-top:1rem"><button id="gen">Generate</button><button id="cp">Copy</button></div>`;
    const sets = { up: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', lo: 'abcdefghijklmnopqrstuvwxyz', nu: '0123456789', sy: '!@#$%^&*()-_=+[]{}?' };
    function gen() {
      const n = +$('#len').value; $('#ln').textContent = n;
      const pool = Object.keys(sets).filter(k => $('#' + k).checked).map(k => sets[k]).join('');
      if (!pool) { $('#pw').textContent = 'Select at least one option'; return; }
      const r = crypto.getRandomValues(new Uint32Array(n));
      const p = [...r].map(x => pool[x % pool.length]).join('');
      $('#pw').textContent = p;
      const score = Math.min(100, n * 3 + pool.length / 2);
      $('#mt').style.width = score + '%';
      $('#mt').style.background = score < 45 ? '#ff5f57' : score < 75 ? '#febc2e' : '#28c840';
    }
    $('#gen').onclick = gen; $('#len').oninput = gen;
    $$('input[type=checkbox]', demo).forEach(c => c.onchange = gen);
    $('#cp').onclick = () => { navigator.clipboard.writeText($('#pw').textContent); $('#cp').textContent = 'Copied!'; setTimeout(() => $('#cp').textContent = 'Copy', 1200); };
    gen();
  }
};