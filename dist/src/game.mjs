import { landscape, scenery } from './scenery.mjs';
import { wishes, colors, marks, ruleAt, canLink, options, hint, rating } from './puzzles.mjs';
import { icon, lantern, palette, stars } from './art.mjs';
import { makeSky, reduced } from './sky.mjs';
import { enablePainting } from './painting.mjs';
import { soundEngine } from './audio.mjs';

const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2, '0');
const sky = makeSky($('sky'));
const audio = soundEngine($('music'));
const paint = enablePainting($('world'),sky,audio,palette);
const portrait = matchMedia('(max-aspect-ratio:9/10)');
const storageKey = 'midnight-bloom.v1';
const saved = (() => {
  try { return JSON.parse(localStorage.getItem(storageKey)) || {}; }
  catch { return {}; }
})();
const best = wishes.map((_,i) => [1,2,3].includes(saved.best?.[i]) ? saved.best[i] : 0);
const completed = () => best.filter(Boolean).length;
const total = () => best.reduce((a,b) => a+b,0);
let muted = saved.muted === true;
let level = Math.min(completed(),wishes.length-1);
let wish = wishes[level], path = [0], guided = -1, assisted = false, rewound = false;
let scene = 'menu', dialogKind = '', drag = null, flashTimer, celebrating = false;

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify({best, muted})); }
  catch { /* In privacy mode keep progress for this tab. */ }
}

document.querySelectorAll('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
function showSound() {
  $('sound').innerHTML = icon(muted?'muted':'sound');
  $('sound').title = (muted?'Enable':'Mute') + ' sound (M)';
  $('sound').setAttribute('aria-label', $('sound').title);
}
if (muted) audio.mute(true);
showSound();
document.addEventListener('pointerdown', e => {
  if (!e.target.closest('#sound')) audio.unlock();
},true);
$('sound').onclick = () => {
  muted = !muted;
  audio.mute(muted);
  showSound();
  save();
};
if (!document.fullscreenEnabled) $('fullscreen').hidden = true;
$('fullscreen').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { $('fullscreen').hidden = true; }
};
document.addEventListener('fullscreenchange', () => {
  const full = !!document.fullscreenElement;
  $('fullscreen').innerHTML = icon(full?'shrink':'expand');
  $('fullscreen').setAttribute('aria-label',full?'Exit fullscreen':'Enter fullscreen');
});

function setScene(next) {
  scene = next;
  paint(scene==='show');
  if (scene==='finale' || scene==='show') scenery(wishes.length);
  drag = null;
  clearTimeout(flashTimer);
  $('world').classList.toggle('playing',scene!=='menu');
  $('menu').hidden = scene!=='menu';
  $('game').hidden = scene!=='puzzle';
  $('announce').hidden = true;
  sky.celebrate(scene==='finale');
  sky.weather(scene==='puzzle' || scene==='result' ? level : -1);
  $('announce').style.top='';
}
function menu() {
  setScene('menu');
  $('count').textContent = completed()+' / 12';
  $('play').innerHTML = icon('play') + (completed()===12?'Play again':completed()?'Continue':'Play game');
}
$('fortuneLink').onclick = () => location.assign('./');
$('home').onclick = menu;
$('play').onclick = () => start(completed() % wishes.length);
$('book').onclick = $('level').onclick = book;
$('help').onclick = $('guide').onclick = help;
$('credits').onclick = credits;

function start(index) {
  setScene('puzzle');
  level = index;
  scenery(level);
  sky.weather(level);
  wish = wishes[index];
  path = [0];
  guided = -1;
  assisted = rewound = false;
  $('level').textContent = 'Wish '+pad(level+1)+' / 12';
  $('name').textContent = wish.name;
  $('time').innerHTML = icon('clock')+'23:'+pad(48+level);
  $('pieces').innerHTML = wish.lanterns.map(l => {
    const bell = wish.bell && l.id === wish.lanterns.length-1;
    return `<button class="lantern" style="--halo:${palette[l.color][0]}" data-lamp="${l.id}">
      ${lantern(l,l.id,bell)}<span class="badge">${icon('check')}</span></button>`;
  }).join('');
  layout();
  render();
  audio.ping(560);
  if (level === 6 && !best[6] && !echoExplained) echoIntro();
}

const buttons = () => [...$('pieces').children];
function layout() {
  if (scene !== 'puzzle') return;
  const field = $('field');
  const w = field.clientWidth, h = field.clientHeight;
  const transpose = portrait.matches;
  let gap = Infinity;
  const positions = wish.shape.map(([x,y]) => transpose ? [y,x] : [x,y]);
  buttons().forEach((button,i) => {
    const [x,y] = positions[i];
    button.style.left = x+'%';
    button.style.top = y+'%';
    for (let j=0; j<i; j++) {
      const [u,v] = positions[j];
      gap = Math.min(gap, Math.hypot((x-u)*w,(y-v)*h)/100);
    }
  });
  const base = Math.min(w,h);
  const max = transpose ? Math.min(.245*w,.187*h) : Math.min(.16*w,.31*h);
  field.style.setProperty('--diam', Math.max(36,Math.min(142, gap*.79, max, base*.34))+'px');
  drawTrail();
}
new ResizeObserver(layout).observe($('field'));
portrait.addEventListener('change',layout);

function drawTrail(pointer) {
  if (scene !== 'puzzle') return;
  const lamps = buttons();
  const points = path.map(id => [lamps[id].offsetLeft, lamps[id].offsetTop]);
  const markup = [];
  if (points.length>1) {
    const line = points.map(p=>p.join(',')).join(' ');
    markup.push(`<polyline points="${line}" fill="none" stroke="#ffa337" stroke-opacity=".34" stroke-width="9" style="filter:blur(4px)"/>
      <polyline points="${line}" fill="none" stroke="#ffbf5b" stroke-width="4" stroke-linejoin="round"/>
      <polyline points="${line}" fill="none" stroke="#fff3bd" stroke-width="2" stroke-linejoin="round"/>`);
  }
  if (pointer) {
    const [x,y] = points.at(-1);
    markup.push(`<line x1="${x}" y1="${y}" x2="${pointer[0]}" y2="${pointer[1]}" stroke="#fff1b8" stroke-width="2.5" stroke-dasharray="5 7"/>`);
  }
  $('threads').innerHTML = markup.join('');
}

function instruction() {
  const remaining = wish.lanterns.length - path.length;
  if (!remaining) return 'All lanterns lit!';
  if (!options(wish,path).length) return '<strong>Dead end.</strong> Undo a step or try a hint.';
  if (guided !== -1) return 'Follow the <strong>sparkling ring</strong>.';
  if (level===0) return [
    '', 'Start at the gold ring. Tap the other <strong>amber</strong> lantern.',
    'Now match the <strong>star</strong> on the blue lantern.', 'One left! Match the <strong>blue</strong> lantern.'
  ][path.length];
  if (wish.bell && remaining===1) return 'Light the <strong>bell</strong> to release your wish.';
  if (level===2 && path.length===1) return 'Match <strong>color or symbol</strong>. Save the bell for last.';
  if (wish.first==='either') return 'Match the same <strong>color</strong> or <strong>symbol</strong>.'+(wish.bell?' Bell last.':'');
  const color = ruleAt(wish,path.length)==='color';
  return 'Echo round · Match <strong>'+(color?'color':'symbol')+'</strong> now, '+(color?'symbol':'color')+' next.';
}
function flash(message) {
  clearTimeout(flashTimer);
  $('instruction').innerHTML = message;
  flashTimer = setTimeout(() => { $('instruction').innerHTML=instruction(); },2200);
}
function render() {
  clearTimeout(flashTimer);
  const end = path.at(-1);
  buttons().forEach((el,i) => {
    const l = wish.lanterns[i];
    const visited = path.includes(i), current = end===i, legal = canLink(wish,path,i);
    const label = colors[l.color]+' '+marks[l.mark]+(wish.bell && i===wish.lanterns.length-1?', final bell':'');
    el.classList.toggle('visited',visited);
    el.classList.toggle('current',current);
    el.classList.toggle('legal',legal);
    el.classList.toggle('guided',guided===i || (level===0 && legal));
    el.setAttribute('aria-label',label+(current?', current':visited?', lit, return here':legal?', match':''));
    el.title = label;
  });
  $('lit').textContent = path.length+' / '+wish.lanterns.length;
  $('dots').innerHTML = wish.lanterns.map((_,i)=>'<i class="'+(i<path.length?'on':'')+'"></i>').join('');
  $('instruction').innerHTML = instruction();
  $('undo').disabled = path.length===1;
  $('reset').disabled = path.length===1 && !assisted && !rewound;
  drawTrail();
}

function burstAt(id, large = false) {
  const rect = buttons()[id].getBoundingClientRect();
  const color = palette[wish.lanterns[id].color][0];
  sky.burst(rect.x+rect.width/2, rect.y+rect.height/2, color, large?Math.max(108,rect.width*1.65):Math.min(76,rect.width*.8));
}
function rewind(keep) {
  if (keep >= path.length || keep < 1) return;
  path.length = keep;
  rewound = true;
  guided = -1;
  audio.ping(365);
  render();
}
function visit(id, tap = true) {
  if (scene !== 'puzzle' || $('dialog').open || celebrating) return;
  if (path.includes(id)) {
    if (tap) rewind(path.indexOf(id)+1);
    return;
  }
  if (!canLink(wish,path,id)) {
    if (!tap) return;
    const button = buttons()[id];
    button.classList.remove('wrong');
    void button.offsetWidth;
    button.classList.add('wrong');
    audio.ping(185,.17);
    if (wish.bell && id===wish.lanterns.length-1 && path.length<id)
      flash('Save the <strong>bell</strong> until every other lantern is lit.');
    else if (wish.first==='either') flash('Choose a matching <strong>color or symbol</strong>.');
    else flash(instruction());
    return;
  }
  path.push(id);
  guided = -1;
  audio.ping(520 + path.length*48);
  render();
  burstAt(id);
  if (path.length === wish.lanterns.length) finish();
}
$('undo').onclick = () => rewind(path.length-1);
$('reset').onclick = () => start(level);
$('hint').onclick = () => {
  const {keep,next} = hint(wish,path);
  const steps = path.length-keep;
  if (steps) rewind(keep);
  assisted = true;
  guided = next;
  render();
  if (steps) flash('Rewound '+steps+(steps===1?' step':' steps')+'. Follow the <strong>sparkle</strong>.');
  audio.ping(980);
};

// Pointer capture allows a single swipe to pass through multiple lanterns.
// Simple taps use native click, which also handles Enter and Space.
const field = $('field');
field.addEventListener('pointerdown', e => {
  if (e.button!==0 || !e.isPrimary || celebrating) return;
  const button = e.target.closest('[data-lamp]');
  if (!button) return;
  drag = {id:e.pointerId, first:+button.dataset.lamp, x:e.clientX,y:e.clientY, active:false};
});
field.addEventListener('pointermove', e => {
  if (!drag || e.pointerId!==drag.id || celebrating) return;
  if (!drag.active) {
    if (Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9) return;
    drag.active = true;
    field.setPointerCapture(e.pointerId);
    visit(drag.first,false);
    if (celebrating) return;
  }
  const box = field.getBoundingClientRect();
  const point = [e.clientX-box.left,e.clientY-box.top];
  const hit = buttons().find(el => Math.hypot(el.offsetLeft-point[0],el.offsetTop-point[1]) < el.offsetWidth*.46);
  if (hit) visit(+hit.dataset.lamp,false);
  if (!celebrating) drawTrail(point);
});
function endDrag() { drag=null; drawTrail(); }
field.addEventListener('pointerup',endDrag);
field.addEventListener('pointercancel',endDrag);
field.addEventListener('click',e => {
  const el = e.target.closest('[data-lamp]');
  if (el) visit(+el.dataset.lamp);
});

// Native dialogs trap focus and return it to the invoking control on close.
function modal(kind, label, title, content, className='') {
  drag=null;
  dialogKind = kind;
  $('dialog').className = className;
  $('close').hidden = kind==='win';
  $('content').innerHTML = '<div class="label">'+label+'</div><h2 id="heading">'+title+'</h2>'+content;
  $('dialog').showModal();
  $('dialog').scrollTop=0;
}
function dismiss() {
  $('dialog').close();
  if (dialogKind==='win') menu();
  dialogKind='';
}
function then(action) {
  return () => { $('dialog').close(); dialogKind=''; action(); };
}
$('close').onclick=dismiss;
$('dialog').addEventListener('cancel',e => { e.preventDefault(); dismiss(); });
$('dialog').addEventListener('click',e => {
  if (e.target!==$('dialog') || dialogKind==='win') return;
  const b = e.target.getBoundingClientRect();
  if (e.clientX < b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) dismiss();
});

function help() {
  const examples = [0,1,2].map((id) => lantern(wishes[0].lanterns[id],'s'+id));
  modal('help','The fox’s guide','How to play',`
    <p>Light 108 lanterns in twelve wishes before the New Year. Take your time. The clock only moves when you solve a wish.</p>
    <div class="sample">${examples[0]} Color ${examples[1]} Symbol ${examples[2]}</div>
    <div class="steps">
      <p><strong>1.</strong> Begin at the gold ring. Tap or drag to a lantern with the same <strong>color or symbol</strong>. The dots on the cap also show color.</p>
      <p><strong>2.</strong> Visit every lantern once. Lines may cross. Save the bell for last. In echo rounds, follow the alternating rule.</p>
      <p><strong>3.</strong> Tap a lit lantern to rewind. Earn one star for finishing, two without hints, or three without hints or rewinds.</p>
    </div>
    <button class="primary" id="understood">Got it</button>
    <small>Tab and Enter to play · Z to undo · H for a hint<br>R to restart · M for sound · F for fullscreen</small>`);
  $('understood').onclick = dismiss;
}
let echoExplained = false;
function echoIntro() {
  echoExplained = true;
  modal('echo','A new rule','Echo rounds',`
    <p>From now on, each step changes what you match.</p>
    <p>For this wish, start with the same <strong>color</strong>. Next, match the <strong>symbol</strong>. Keep alternating until you reach the bell.</p>
    <button class="primary" id="understood">Try it</button>`);
  $('understood').onclick = dismiss;
}
function credits() {
  modal('credits','New Year’s Eve','Midnight Bloom',`
    <p>In a snowy town, a little fox carries one wish for each month of the coming year. Every trail you trace becomes a firework.</p>
    <p>The 108 lights echo Japan’s New Year temple bells. The twelve wishes take inspiration from Spain’s midnight chimes. The town and its fox are fictional.</p>
    <p><strong>Created by</strong><br>Thippireddy Raja Sekhar Reddy</p>
    <small>Made with AI assistance, including original artwork and music. Set in Cormorant Garamond and DM Sans.</small>
    <button class="secondary" id="understood">Back</button>`);
  $('understood').onclick=dismiss;
}
function book() {
  const tiles = wishes.map((w,i) => {
    const open = i===0 || best[i-1];
    return `<button style='${open?landscape(i):""}' data-level="${i}" class="${open && !best[i]?'next':''}" ${open?'':'disabled'}
        aria-label="Wish ${i+1}, ${w.name}, ${open?best[i]+' stars':'locked'}">
      ${pad(i+1)}${open?(best[i]?stars(best[i]):'<span>Play</span>'):icon('lock')}</button>`;
  }).join('');
  modal('book',completed()+' of 12 wishes','Wish book',
    `<p>${total()} / 36 stars · ${wishes.reduce((n,w,i)=>n+(best[i]?w.lanterns.length:0),0)} / 108 lanterns</p>
    <div class="grid">${tiles}</div>
    ${completed()===12?'<button class="primary" id="show">Midnight finale</button>':'<small>Complete a wish to unlock the next one.</small>'}
    <div><button class="link" id="paint">${icon('feather')} Paint the sky</button></div>`, 'wide');
  $('content').querySelectorAll('[data-level]').forEach(el => {
    el.onclick = then(() => start(+el.dataset.level));
  });
  $('paint').onclick = then(freePlay);
  if ($('show')) $('show').onclick = then(() => finale());
}
const wait = ms => new Promise(resolve=>setTimeout(resolve,ms));
async function finish() {
  celebrating = true;
  drag = null;
  $('game').inert = true;
  const score = rating(assisted,rewound);
  best[level] = Math.max(best[level],score);
  save();
  $('time').innerHTML = icon('clock')+(level===11?'00:00':'23:'+pad(49+level));
  $('instruction').textContent = 'Wish released!';
  if (!reduced.matches) {
    await wait(230);
    for (const id of path) {
      burstAt(id,true);
      if (id===path[0] || id===path.at(-1)) audio.pop();
      await wait(88);
    }
    await wait(520);
  }
  $('game').inert = false;
  celebrating = false;
  if (level===11) { finale(score); return; }
  setScene('result');
  sky.celebrate(true);
  const caption = ['','Try again without a hint for two stars.','Solve without rewinding for three stars.','A perfect trail!'][score];
  modal('win','Wish '+pad(level+1)+' complete',wish.name,
    `${stars(score)}<p>${wish.blessing}</p><small>${caption}</small>
    <button class="primary" id="next">Next wish</button>
    <div><button class="link" id="replay">${icon('reset')} Replay</button>
    <button class="link" id="toBook">${icon('book')} Wish book</button>
    <button class="link" id="toHome">${icon('home')} Home</button></div>`,'win');
  $('next').onclick=then(() => start(level+1));
  $('replay').onclick=then(() => start(level));
  $('toHome').onclick=then(menu);
  $('toBook').onclick=then(() => { menu(); book(); });
}

async function finale(score) {
  setScene('finale');
  celebrating = true;
  if (!reduced.matches) {
    for (const count of [3,2,1]) {
      $('announce').innerHTML='<small>Midnight in</small>'+count;
      $('announce').hidden=false;
      audio.ping(480, .57);
      await wait(720);
    }
    $('announce').innerHTML='<small>00:00 · 108 lanterns lit</small>Happy New Year!';
    audio.pop();
    sky.burst(innerWidth*.5,innerHeight*.39,'#ffce65',Math.min(innerWidth,innerHeight)*.45);
    await wait(2300);
  }
  $('announce').hidden=true;
  celebrating=false;
  modal('win','00:00 · All 12 wishes','Happy New Year!',
    `${score?stars(score):''}<p>${wishes.at(-1).blessing}</p>
    <p><strong>108 lanterns lit · ${total()} / 36 stars</strong></p>
    <button class="primary" id="encore">Paint the sky</button>
    <div><button class="link" id="toBook">${icon('book')} Wish book</button>
    <button class="link" id="toHome">${icon('home')} Home</button></div>`,'win');
  $('encore').onclick = then(freePlay);
  $('toHome').onclick = then(menu);
  $('toBook').onclick = then(() => { menu(); book(); });
}

function freePlay() {
  setScene('show');
  $('announce').innerHTML = '<small>Drag to draw · Tap for fireworks</small><button class="glass" style="pointer-events:auto" id="done">Finish</button>';
  $('announce').hidden=false;
  $('announce').style.top='86%';
  $('done').onclick=() => {
    $('announce').style.top='';
    menu();
  };
}
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || $('dialog').open) return;
  audio.unlock();
  const key = e.key.toLowerCase();
  if (key==='m') $('sound').click();
  if (key==='f' && !$('fullscreen').hidden) $('fullscreen').click();
  if (celebrating) return;
  if (scene==='show' && key==='escape') $('done').click();
  if (scene!=='puzzle') return;
  if (key==='escape' && !document.fullscreenElement) menu();
  if (key==='z' || key==='backspace') $('undo').click();
  if (key==='r') $('reset').click();
  if (key==='h') $('hint').click();
});
menu();
