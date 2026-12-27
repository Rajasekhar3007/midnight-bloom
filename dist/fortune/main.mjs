import { icon } from '../src/art.mjs';
import { makeSky } from '../src/sky.mjs';
import { scenery } from '../src/scenery.mjs';
import { makeSound } from './sound.mjs';
import { futures, deck } from './deck.mjs';
import { question, theme, startRun, answer, seconds, award, seal, cardFor, lost } from './rules.mjs';
import { renderCard } from './souvenir.mjs';

const $ = id => document.getElementById(id);
const sky=makeSky($('sky'));
const sound=makeSound($('music'),$('effects'));
const drawKey='midnight.2027.draw', practiceKey='midnight.2027.practice';
const num=n=>String(n).padStart(2,'0');
const esc=s=>String(s).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
const label=t=>'<div class="label">'+t+'</div>';
const btn=(id,text,css='primary')=>`<button class="${css}" id="${id}">${text}</button>`;
const art=i=>`<div class="portrait" aria-hidden="true" style="--ax:${i%4*100/3}%;--ay:${Math.floor(i/4)*50}%"></div>`;
const months='January February March April May June July August September October November December'.split(' ');
let scene='home', timer, practice=false, selection=0, current, storage=true, muted=false;

function load(key, fallback) {
  try {return JSON.parse(localStorage.getItem(key)) ?? fallback;}
  catch {storage=false; return fallback;}
}
function store(key,value) {
  try {localStorage.setItem(key,JSON.stringify(value));}
  catch {storage=false;}
}
let draw=load(drawKey,null);
const completed=new Set(load(practiceKey,[]));
function persist() {
  if (current && !current.practice) {
    draw=current;
    store(drawKey,draw);
  }
}
window.addEventListener('storage',e=>{
  if (e.key!==drawKey || !e.newValue) return;
  draw=JSON.parse(e.newValue);
  if (!practice) home();
});

function screen(mode,place,html) {
  clearInterval(timer);
  scene=mode;
  $('world').classList.toggle('playing',mode!=='home');
  $('world').dataset.view=mode;
  $('back').hidden=mode==='home';
  $('stage').scrollTop=0;
  $('stage').innerHTML=html;
  if (mode!=='home') scenery(place);
  sky.celebrate(mode==='sealed' && !cardFor(current).empty);
  sky.weather(mode==='home'?-1:place);
  const heading=$('stage').querySelector('h2');
  if (heading) {heading.tabIndex=-1;heading.focus({preventScroll:true});}
}

$('back').innerHTML=icon('home');
$('close').innerHTML=icon('close');
$('full').innerHTML=icon('expand');
$('full').hidden=!document.fullscreenEnabled;
$('full').onclick=async()=>{
  try { if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen(); }
  catch { $('full').hidden=true; }
};
document.addEventListener('fullscreenchange',()=>{
  $('full').innerHTML=icon(document.fullscreenElement?'shrink':'expand');
});
function toggle(on) {
  muted=on;
  $('audio').innerHTML=icon(on?'muted':'sound');
  $('audio').title=on?'Enable sound':'Mute sound';
  $('audio').setAttribute('aria-label',$('audio').title);
  if (on || scene!=='home' || soundStarted) sound.quiet(on);
  store('midnight.silent',on);
}
let soundStarted=false;
toggle(load('midnight.silent',false));
$('audio').onclick=()=>{soundStarted=true;toggle(!muted);};
document.addEventListener('pointerdown',e=>{
  if (!e.target.closest('#audio')) {soundStarted=true;sound.unlock();}
},true);
$('back').onclick=()=> {
  if (scene==='trial' && practice) return vault(true);
  if (scene==='reflect') return vault(false,selection);
  if (scene==='rewrite') return reveal();
  home();
};
$('close').onclick=()=>$('info').close();
function guide() {
  $('details').innerHTML=`
    ${label('New Year’s Eve · 2026')}<h2 id="heading">How to play</h2>
    <div class="steps">
      <p><strong>Pick one of 100 boxes.</strong> You can change your mind until you start the clock. Choose a high point, a hardship and a direction for the coming year.</p>
      <p><strong>Solve it in two minutes.</strong> Your first miss costs half the remaining time. A second miss or a timeout ends the draw.</p>
      <p><strong>Read your fortune.</strong> A win opens one of 95 cards or five bad-luck slips. Use the power once to imagine a change, or tie a blank slip to the shrine. This is a fictional story.</p>
      <p><strong>One draw per browser profile.</strong> The clock continues if you leave. Practice boxes have 60 seconds and give no cards. Keys 1–4 select answers.</p>
    </div>
    <small>By Thippireddy Raja Sekhar Reddy · Inspired by Japanese omikuji and midnight celebrations. Original illustrations, music and effects created with AI assistance.</small>
    <a class="link" href="https://github.com/Rajasekhar3007/midnight-bloom" target="_blank" rel="noopener">Credits &amp; sources</a>`;
  $('info').showModal();
  $('info').scrollTop=0;
}

function home() {
  practice=false;
  const action=!draw?'Choose a box':draw.phase==='asking'?'Resume draw':draw.phase==='sealed'?'My story':'View my draw';
  screen('home',0,`<div class="title-block">
    <div class="kicker"><i></i>New Year’s Eve · 2026<i></i></div>
    <h1>Midnight <em>Fortunes</em><span aria-hidden="true" class="glint g1">✦</span><span aria-hidden="true" class="glint g2">✦</span></h1>
    <div class="flourish" aria-hidden="true"><i></i><img src="assets/bloom.svg" alt=""><i></i></div>
    <p class="tagline">100 boxes. One chance to change your story.</p>
    ${btn('begin',icon('play')+action)}
    ${btn('practice',icon('clock')+'Practice quiz','secondary')}
    </div>
    <footer>${btn('trail',icon('lantern')+'Lantern trail','glass')}${btn('help',icon('book')+'How to play','glass')}</footer>`);
  $('begin').onclick=()=>{
    if (!draw) return vault(false);
    current=draw;
    if (current.phase==='asking') trial();
    else if (current.phase==='revealed') reveal();
    else if (current.phase==='sealed') ending();
    else result();
  };
  $('practice').onclick=()=>vault(true);
  $('trail').onclick=()=>location.assign('lanterns.html');
  $('help').onclick=guide;
}

// The numbered drawer is selectable without spending the annual draw.
function vault(isPractice=false,selected=0) {
  practice=isPractice;
  selection=selected;
  const boxes=Array.from({length:100},(_,i)=>{
    const n=i+1, done=practice && completed.has(n);
    return `<button data-box="${n}" class="drawer ${done?'solved':''}" aria-label="Box ${n}${done?', solved':''}" aria-pressed="false"><span>${num(n)}</span></button>`;
  }).join('');
  screen('vault',2,`<div class="vault">
    <section class="intro">
      ${label(practice?'Practice · '+completed.size+' / 100 solved':'The fortune vault')}
      <h2>${practice?'Practice quiz':'Choose one box'}</h2>
      <p>${practice?'One minute per question. No cards at stake.':'Two minutes to solve a mystery. One draw for this browser profile.'}</p>
      <div id="pick"></div>
      ${practice?`<div class="classics"><b>Screen-inspired puzzles</b>${[15,23,50].map(n=>`<button data-feature="${n}">#${n}</button>`).join('')}</div>`:''}
    </section>
    <div class="cabinet" role="group" aria-label="100 sealed boxes">${boxes}</div>
  </div>`);
  $('stage').querySelectorAll('[data-box],[data-feature]').forEach(el=>{
    el.onclick=()=>pick(+(el.dataset.box||el.dataset.feature));
  });
  pick(selected);
}
function pick(n) {
  selection=n;
  document.querySelectorAll('[data-box]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.box===n));
  if (n) sound.ping(320+n*3,.16);
  $('pick').innerHTML=`
    <div class="selection" aria-live="polite">${n?'Box '+num(n)+' · '+(practice?question(n).topic:'Ready to inspect'):'Select a numbered drawer'}</div>
    <div class="pick-row">${btn('take',practice?'Start · 60s':'Continue')}${btn('random','Pick for me','text-btn')}</div>`;
  $('take').disabled=!n;
  $('take').onclick=()=>practice?begin():reflect();
  $('random').onclick=()=>{
    let candidates=Array.from({length:100},(_,i)=>i+1).filter(x=>!practice || !completed.has(x));
    if (!candidates.length) candidates=[1+Math.floor(Math.random()*100)];
    pick(candidates[Math.floor(Math.random()*candidates.length)]);
  };
}

function select(name,title,values) {
  return `<label class="field">${title}<select id="${name}" required><option value="" disabled selected>Choose one</option>${values.map(t=>`<option>${esc(t)}</option>`).join('')}</select></label>`;
}
function reflect() {
  screen('reflect',7,`<section class="panel form">
    ${label('Box '+num(selection)+' · Before midnight')}<h2>Your year in two moments</h2>
    <p>Your choices shape your ending. They stay in this browser.</p>
    <form id="memories">
      ${select('high','What felt best in 2026?',['A hard-earned win','A new friendship','A family celebration','A brave first step','Finding my own peace','A small moment of joy'])}
      ${select('low','What was hardest?',['A missed chance','Losing touch','Letting someone down','Self-doubt','A painful goodbye','A plan falling apart'])}
      ${select('future','What do you want more of in 2027?',Object.keys(futures))}
      <small>${storage?'This starts your only draw. The timer keeps running if you leave.':'Storage is blocked. This draw only lasts in this tab.'}</small>
      ${btn('start','Open box '+num(selection)+' · 2 min')}
    </form>
    ${btn('change','Choose another box','text-btn')}</section>`);
  $('change').onclick=()=>vault(false,selection);
  $('memories').onsubmit=e=>{e.preventDefault();begin();};
}

function begin() {
  if (!practice) {
    const existing=load(drawKey,draw);
    if (existing) {draw=existing;home();return;}
  }
  current=startRun(selection,practice);
  if (!practice) {
    const bits=crypto.getRandomValues(new Uint32Array(3));
    Object.assign(current,{
      high:$('high').value, low:$('low').value, future:$('future').value,
      serial:[bits[0],bits[1]].map(n=>n.toString(16).padStart(8,'0')).join('').toUpperCase(),
      card:(bits[2]%deck.length+selection*37)%deck.length
    });
  }
  persist();
  trial();
}

function themeBanner(number) {
  const {art:tile,points}=theme(number);
  return `<div class="medallion" style="--rays:${points*2}">${art(tile)}</div>`;
}

function trial() {
  const {number,answers}=current;
  const q=question(number), skin=theme(number);
  if (!seconds(current)) { answer(current,-1); persist(); result(); return; }
  screen('trial',skin.place,`<section class="panel challenge" style="--hue:${skin.hue}">
    <div class="quiz-head">
      <div>${label((practice?'Practice':'Fortune')+' · Box '+num(number))}<h2>${q.topic}</h2></div>
      <div id="timer" role="timer"></div>
    </div>
    <div class="clock-track"><i id="remaining"></i></div>
    <div class="puzzle-intro">${themeBanner(number)}<p>${esc(q.prompt)}</p></div>
    <div class="answers">${answers.map((id,i)=>`<button data-answer="${id}"><kbd>${i+1}</kbd><span>${esc(q.choices[id])}</span></button>`).join('')}</div>
    <div id="feedback" role="status"></div>
  </section>`);
  for(const b of document.querySelectorAll('[data-answer]')) b.onclick=()=>respond(+b.dataset.answer);
  sound.reveal(number);
  attempts();
  timer=setInterval(tick,200);
  tick();
}

function attempts() {
  for(const b of document.querySelectorAll('[data-answer]')) b.disabled=current.wrong.includes(+b.dataset.answer);
  $('feedback').textContent=current.wrong.length?'Incorrect. Time halved. One chance left.':'Two chances · A wrong answer halves your time.';
}
function tick() {
  if (scene!=='trial') return;
  const remaining=seconds(current);
  if (remaining===0) return respond(-1);
  $('timer').classList.toggle('urgent',remaining<=15);
  $('timer').textContent=num(Math.floor(remaining/60))+':'+num(remaining%60);
  $('remaining').style.width=(remaining/current.duration*100)+'%';
}
function respond(pick) {
  if (scene!=='trial' || current.phase!=='asking') return;
  answer(current,pick);
  persist();
  if (current.phase==='asking') {sound.ping(179);attempts();tick();return;}
  const good=current.phase==='won';
  if (good && practice) {
    for (const n of load(practiceKey,[])) completed.add(n);
    completed.add(current.number);
    store(practiceKey,[...completed]);
  }
  sound.ping(good?930:162,.7);
  result();
}

function result() {
  const q=question(current.number);
  const failed=lost(current);
  const title=current.phase==='timeout'?'Time’s up':failed?'The seal holds':'Seal broken';
  screen('result',theme(current.number).place,`<section class="panel result">
    ${label('Box '+num(current.number)+' · '+q.topic)}<h2>${title}</h2>
    <p class="recap">${esc(q.prompt)}</p>
    <div class="reason"><strong>${esc(q.choices[0])}</strong><p>${esc(q.why)}</p>
    ${q.source?`<a href="${q.source}" target="_blank" rel="noopener noreferrer">${q.reference?'Adapted puzzle · Episode reference':'Read the source'}</a>`:''}</div>
    ${failed && !practice?'<p>Your annual draw has ended without a card. All practice boxes are still open.</p>':''}
    ${btn('after',practice?'Next challenge':failed?'Practice quiz':'Reveal my fortune')}
    ${btn('other',practice?'Choose a box':'Main menu','text-btn')}
    </section>`);
  $('after').onclick=()=>{
    if (!practice && !failed) {
      award(current);persist();reveal();
    } else if (practice) {
      const start=current.number;
      selection=start%100+1;
      for(let i=0;i<100;i++) {
        const n=(start+i)%100+1;
        if (!completed.has(n)) {selection=n;break;}
      }
      begin();
    } else vault(true);
  };
  $('other').onclick=()=>practice?vault(true):home();
}
function ticket(card) {
  return `<article class="ticket" style="--hue:${theme(current.card+1).hue}">
    ${label(card.rank)}${art(card.art)}
    <h2>${card.name}</h2>
    <p>${card.power}</p>
    <div class="serial">BOX ${num(current.number)} · ${current.serial.slice(0,8)}</div>
  </article>`;
}
function reveal() {
  const card=cardFor(current);
  screen('reveal',theme(current.card+1).place,`<div class="spread">${ticket(card)}<section class="story">
    ${label('Your New Year fortune')}<h2>${card.action}</h2>
    <p>${card.empty?'No card or wish this time. Hang the slip and let go of the hardest part of your year.':'You can use this power once in your story. Choose what changes and what you carry into next year.'}</p>
    <div class="memory"><b>Keep</b>${esc(current.high)}<b>Release</b>${esc(current.low)}<b>Seek</b>${esc(current.future)}</div>
    ${btn('use',card.empty?'Tie the slip':'Use my card')}${btn('later','Keep for later','text-btn')}</section></div>`);
  sound.reveal(101-current.number);
  if (!card.empty) sky.burst(innerWidth*.5,innerHeight*.24,'#ffcb65',150);
  $('later').onclick=home;
  $('use').onclick=()=>card.empty?complete('',''):rewrite();
}

function rewrite() {
  const card=cardFor(current);
  const person=[2,3].includes(card.art);
  const past=[0,1,6,9,11].includes(card.art);
  const year=past?2026:2027;
  screen('rewrite',theme(current.card+1).place,`<section class="panel form">
    ${label(card.rank)}<h2>${card.name}</h2>
    <p>${card.power}</p>
    <form id="rewrite">
      ${person?select('target',card.label,card.art===2?['A friend','A family member','A teacher','A stranger','Someone I miss']:['An unkind critic','A former friend','A rival','Someone who let me down']):select('target',card.label,months.map(m=>m+' '+year))}
      <label class="field">${card.prompt}<textarea id="wish" rows="3" maxlength="140" required>${esc(card.example)}</textarea></label>
      <small>Fictional choices only. Use no real names. Your text stays in this browser and is excluded from the saved image.</small>
      ${btn('seal','Seal my story')}
    </form>
    ${btn('cancel','Back to card','text-btn')}</section>`);
  $('cancel').onclick=reveal;
  $('rewrite').onsubmit=e=>{
    e.preventDefault();
    const text=$('wish').value.trim();
    if (!text) {$('wish').focus();return;}
    complete($('target').value,text);
  };
}
function complete(target,text) {
  seal(current,target,text);
  persist(); sound.pop(); ending();
}
function ending() {
  const card=cardFor(current);
  screen('sealed',12,`<div class="spread">${ticket(card)}
    <section class="story">
      ${label('New Year · 2027')}<h2>${card.empty?'The slip is tied':'Your story is sealed'}</h2>
      <div class="timeline">
        <p><b>2026 · Remember</b>${esc(current.high)}. I leave behind ${esc(current.low.toLowerCase())}.</p>
        ${!current.ending?'':`<p><b>${esc(current.target)}</b>${esc(current.ending)}</p>`}
        <p><b>2027 · ${esc(current.future)}</b>${futures[current.future]}</p>
      </div>
      ${card.empty?'':btn('download','Save card · PNG')}
      ${btn('continue','Practice quiz',card.empty?'primary':'text-btn')}
      ${current.ending?btn('forget','Erase private note','text-btn'):''}
    </section></div>`);
  if ($('download')) $('download').onclick=async()=>{
    $('download').disabled=true;
    try {
      const image=await renderCard(current,card);
      if (scene!=='sealed') return;
      const png=URL.createObjectURL(image);
      $('info').addEventListener('close',()=>URL.revokeObjectURL(png),{once:true});
      $('details').innerHTML=`<h2 id="heading">Your keepsake</h2>
        <img class="keepsake" alt="Illustrated fortune card" src="${png}">
        <a class="primary save" href="${png}" download="Midnight-Fortune-${current.number}.png">Download PNG</a>
        <small>You can also press and hold the image to save it. Your note is private.</small>`;
      $('info').showModal();
      $('info').scrollTop=0;
    }
    catch { if ($('download')) $('download').textContent='Try saving again'; }
    if ($('download')) $('download').disabled=false;
  };
  if ($('forget')) $('forget').onclick=()=>{
    $('forget').textContent='Confirm erase';
    $('forget').onclick=()=>{current.ending='';current.target='';persist();ending();};
  };
  $('continue').onclick=()=>vault(true);
}

document.addEventListener('keydown',e=>{
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || $('info').open || /TEXTAREA|SELECT/.test(e.target.tagName)) return;
  sound.unlock();
  if (scene==='trial' && /^[1-4]$/.test(e.key)) document.querySelectorAll('[data-answer]')[+e.key-1]?.click();
  if (e.key==='Escape' && scene!=='home' && !document.fullscreenElement) $('back').click();
  if (e.key.toLowerCase()==='m') $('audio').click();
});
home();
