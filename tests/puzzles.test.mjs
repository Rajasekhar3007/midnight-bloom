import test from 'node:test';
import assert from 'node:assert/strict';
import { wishes, solve, canLink, hint, options, ruleAt, rating } from '../dist/src/puzzles.mjs';

test('The 12 chimes total 108 lights', () => {
  assert.equal(wishes.length, 12);
  assert.equal(wishes.reduce((sum,w)=>sum+w.lanterns.length,0),108);
  assert.equal(new Set(wishes.map(w=>w.name)).size, 12);
});

for (const w of wishes) {
  test(w.name+' has a playable layout and a complete legal route', () => {
    const n = w.lanterns.length;
    assert.equal(w.shape.length,n);
    assert.equal(new Set(w.shape.map(p=>p.join())).size,n);
    assert.ok(w.shape.flat().every(v=>v>0 && v<100));
    assert.equal(new Set(w.lanterns.map(l=>l.mark+4*l.color)).size,n);
    const path = solve(w);
    assert.equal(path.length,n);
    assert.equal(path[0],0);
    assert.equal(new Set(path).size,n);
    if (w.bell) assert.equal(path.at(-1),n-1);
    for (let i=1; i<n; i++) {
      const prefix = path.slice(0,i);
      assert.ok(canLink(w,prefix,path[i]));
      for (const used of prefix) assert.equal(canLink(w,prefix,used),false);
      if (w.bell && i<n-1) assert.equal(canLink(w,prefix,n-1),false);
    }
  });
}

test('Every reachable unfinished trail has a useful hint, even after a dead end', () => {
  for (const w of wishes) {
    function walk(prefix) {
      if (prefix.length === w.lanterns.length) return;
      const {keep,next} = hint(w,prefix);
      assert.ok(keep>=1 && keep<=prefix.length);
      const retained = prefix.slice(0,keep);
      assert.ok(canLink(w,retained,next));
      assert.ok(solve(w,[...retained,next]));
      if (keep < prefix.length) assert.equal(solve(w,prefix.slice(0,keep+1)),null);
      for (const move of options(w,prefix)) walk([...prefix,move]);
    }
    walk([0]);
  }
});

test('An echo alternates the matching rule after every hop', () => {
  const w = wishes[6];
  assert.equal(ruleAt(w,1),'color');
  assert.equal(ruleAt(w,2),'mark');
  assert.equal(ruleAt(w,3),'color');
  assert.equal(canLink(w,[0],6),false);
  assert.equal(canLink(w,[0],2),true);
  assert.equal(canLink(w,[0,2],4),true);
  assert.equal(ruleAt(wishes[7],1),'mark');
});

test('Star ratings account for help and rewind separately', () => {
  assert.deepEqual([[false,false],[false,true],[true,false],[true,true]].map(x=>rating(...x)),[3,2,1,1]);
});
