import { bank } from './questions.mjs';
import { deck } from './deck.mjs';

// Coprime strides keep the vault a permutation rather than sampling with replacement.
// Featured classics have fixed box IDs, making it easy to find them in practice.
const order = Array.from({length:100}, (_,i)=>(i*37+19)%100);
for (const [number,id] of [[15,48],[23,32],[50,64]]) {
  const from=order.indexOf(id);
  [order[from],order[number-1]]=[order[number-1],order[from]];
}

export const question = number => bank[order[number-1]];
export const seconds = (run, now=Date.now()) => Math.max(0,Math.ceil((run.until-now)/1000));
export const cardFor = run => deck[run.card];
export const lost = run => run.phase==='lost' || run.phase==='timeout';
export const won = run => ['won','revealed','sealed'].includes(run.phase);

export function theme(number) {
  const index=number-1;
  return {
    place:index%13, art:(index*5+3)%12,
    hue: (index*137)%360, points:5+index%9,
    sound: [0,1,3,4,6,7][index%6],
    rate: .76+Math.floor(index/6)*.032
  };
}

export function startRun(number,practice,now=Date.now()) {
  const answers=[0,1,2,3];
  for (let i=3;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1));
    [answers[i],answers[j]]=[answers[j],answers[i]];
  }
  const duration=practice?60:120;
  return {number, practice, answers, duration, until:now+duration*1000, phase:'asking', wrong:[]};
}

export function answer(run, pick, now=Date.now()) {
  if (run.phase!=='asking') return;
  if (now>=run.until) {run.phase='timeout';return;}
  if (run.wrong.includes(pick) || !run.answers.includes(pick)) return;
  if (pick===0) {run.phase='won';return;}
  run.wrong.push(pick);
  if (run.wrong.length>=2) run.phase='lost';
  else run.until = now + Math.ceil((run.until-now)/2);
}

export function award(run) {
  if (run.practice || run.phase!=='won') return;
  run.phase='revealed';
}

export function seal(run, target, ending) {
  if (run.practice || run.phase!=='revealed') return;
  run.target=target;
  run.ending=ending;
  run.phase='sealed';
}
