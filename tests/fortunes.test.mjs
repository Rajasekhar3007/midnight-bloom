import test from 'node:test';
import assert from 'node:assert/strict';
import { bank } from '../dist/fortune/questions.mjs';
import { deck, families } from '../dist/fortune/deck.mjs';
import { question, theme, startRun, answer, seconds, lost, won, award, seal, cardFor } from '../dist/fortune/rules.mjs';

const boxes = Array.from({length:100}, (_,i)=>i+1);
const unique = values => new Set(values).size;

test('the vault uses all 100 questions exactly once', () => {
  assert.equal(bank.length,100);
  assert.equal(unique(boxes.map(n=>question(n).prompt)),100);
  for (const q of bank) {
    assert.equal(unique(q.choices),4,q.prompt);
    assert.ok(q.choices.every(x=>x && x.trim()),q.prompt);
    assert.ok(q.why.length>20);
  }
});

test('topic mix and current affairs references', () => {
  for (const [topic,total] of Object.entries({'Logic':32,'Mathematics':32,'General knowledge':20,'Current affairs':16})) {
    const entries=bank.filter(q=>q.topic===topic);
    assert.equal(entries.length,total,topic);
    if (topic==='Current affairs') for (const q of entries) assert.match(q.source,/^https:\/\//);
  }
});

test('the three featured puzzles and birthday threshold are correct', () => {
  let noMatch=1, crowd=0;
  while (noMatch>=.5) noMatch*=(365-crowd++)/365;
  assert.deepEqual(boxes.filter(n=>question(n).reference),[15,23,50]);
  assert.equal(+question(23).choices[0],crowd);
  assert.equal(+question(15).choices[0],12-(-3)*(.25/(-.5)**2));
  assert.equal(+question(50).choices[0],100/2);
});

test('each box has a distinct visual pairing and sound configuration', () => {
  const themes=boxes.map(theme);
  assert.equal(unique(themes.map(t=>t.place+'-'+t.art)),100);
  assert.equal(unique(themes.map(t=>t.hue)),100);
  assert.equal(unique(themes.map(t=>t.sound+'-'+t.rate)),100);
  for (const t of themes) {
    assert.ok(t.art>=0 && t.art<12 && t.place>=0 && t.place<13);
    assert.ok(t.sound*2+1.84<=16 && t.rate>0);
  }
});

test('the illustrated deck has 95 powers and five blank slips', () => {
  assert.equal(deck.length,100);
  assert.equal(unique(deck.map(c=>c.name)),100);
  assert.equal(unique(deck.map(c=>c.power)),100);
  assert.equal(deck.filter(c=>c.empty).length,5);
  assert.equal(unique(deck.map(c=>c.art)),families.length);
  for (const c of deck) {
    assert.ok(c.action && c.rank && c.name && c.power);
    if (!c.empty) assert.ok(c.prompt && c.example && c.label);
  }
});

test('the absolute deadline and choices survive saving and resuming', () => {
  for (const n of boxes) {
    const run=startRun(n,false,500);
    assert.deepEqual([...run.answers].sort(),[0,1,2,3]);
    const restored=JSON.parse(JSON.stringify(run));
    assert.deepEqual(restored.answers,run.answers);
    assert.equal(seconds(restored,500),120);
    assert.equal(seconds(restored,116501),4);
    answer(restored,0,120500);
    assert.equal(restored.phase,'timeout');
    award(restored);
    assert.equal(lost(restored),true);
  }
});

test('a miss halves the remainder and repeating it costs nothing', () => {
  const run=startRun(42,false,0);
  answer(run,2,20000);
  assert.equal(seconds(run,20000),50);
  answer(run,2,21000);
  assert.equal(seconds(run,21000),49);
  answer(run,0,69999);
  assert.ok(won(run));
});

test('a second distinct miss is terminal', () => {
  const run=startRun(2,false,0);
  answer(run,2,1000);
  answer(run,3,3000);
  answer(run,0,4000);
  award(run);
  seal(run,'x','y');
  assert.equal(run.phase,'lost');
  assert.ok(!run.ending);
});

test('practice expires after one minute and cannot issue a card', () => {
  const run=startRun(15,true,0);
  assert.equal(seconds(run,0),60);
  answer(run,0,100);
  award(run);
  seal(run,'A','B');
  assert.equal(run.phase,'won');
  assert.equal(cardFor(run),undefined);
  const late=startRun(15,true,0);
  answer(late,0,60001);
  assert.equal(late.phase,'timeout');
});

test('each outcome can be revealed and sealed once', () => {
  for (const [card,entry] of deck.entries()) {
    const run={...startRun(5,false,0),card};
    award(run);
    assert.equal(run.phase,'asking');
    answer(run,0,1000);
    award(run);
    assert.equal(cardFor(run),entry);
    assert.equal(run.phase,'revealed');
    const ending=entry.empty?'':'A private wish';
    seal(run,'',ending);
    award(run);
    seal(run,'another','second use');
    assert.equal(run.phase,'sealed');
    assert.equal(run.ending,ending);
  }
});
