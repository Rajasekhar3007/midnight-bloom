// Each 2 × 2 sheet holds four landscapes. Focus is the horizontal anchor
// retained when a narrow display crops the edges of a scene.
const places = [
  ['town',      0,  74, '#080f33'],
  ['village',   0,  23, '#150e24'],
  ['village',   1,   0, '#041d27'],
  ['village',   2,  14, '#111639'],
  ['village',   3,  45, '#07183a'],
  ['mountains', 0,  14, '#081b4c'],
  ['mountains', 1,  96, '#041c32'],
  ['mountains', 2,   5, '#161739'],
  ['mountains', 3,  18, '#05273e'],
  ['midnight',  0,  86, '#070e40'],
  ['midnight',  1, 100, '#090d37'],
  ['midnight',  2,  13, '#190d30'],
  ['midnight',  3,  65, '#0a1039']
];

export function landscape(index) {
  const [sheet,tile,focus,night] = places[index];
  const unit = sheet === 'town' ? '100%' : '200%';
  const x = tile%2 ? '100%' : '0%';
  const y = tile>=2 ? '100%' : '0%';
  return `--view:url("assets/${sheet}.webp");--size:${unit};--x:${x};--y:${y};--focus:${focus}%;--night:${night}`;
}

export function scenery(index) {
  const scene = document.querySelector('.backdrop');
  scene.style.cssText = landscape(index);
  // Swapping the element replays the short entrance fade on a change of scene.
  const layer = document.createElement('div');
  layer.className = 'landscape';
  scene.replaceChildren(layer);
}
