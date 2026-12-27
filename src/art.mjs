// Icons are inline paths so the game never needs an icon font or a CDN.
const paths = {
  play: '<path fill="currentColor" stroke="none" d="M6 4q0-2 2-1l13 8q1.5 1 0 2L8 21q-2 1-2-1Z"/>',
  book: '<path d="M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15"/>',
  sound: '<path d="M11 4 5 9H2v6h3l6 5zM15 8q4 4 0 8m3-11q7 7 0 14"/>',
  muted: '<path d="M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6"/>',
  expand: '<path d="M4 9V4h5m11 5V4h-5M4 15v5h5m11-5v5h-5"/>',
  shrink: '<path d="M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  lantern: '<path d="M9 3h6v2H9zM9 17h6v2H9zM12 19v3M4 11c0-8 16-8 16 0s-16 8-16 0ZM5 9h14M5 13h14M12 1v2"/>',
  feather: '<path d="M3 21 15 9M6 18l1-7 7-7a4.3 4.3 0 0 1 6 6l-3 3h-4l2 2-2 2z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  home: '<path d="m2 11 10-8 10 8M5 9v11h5v-6h4v6h5V9"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 1 1 4 2.4Q12 12 12 14m0 3h.01"/>',
  reset: '<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/>',
  undo: '<path d="M9 5 3 11l6 6M4 11h11q6 0 6 7"/>',
  hint: '<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 21h4M12 16v-5"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  bell: '<path fill="currentColor" d="M5 10a7 7 0 0 1 14 0q0 6 2 7H3q2-1 2-7Zm5 10q2 3 4 0M12 1v2"/>',
  star: '<path fill="currentColor" d="m12 2 3 6.5L22 10l-5 5 1 7-6-3.5L6 22l1-7-5-5 7-1.5Z"/>',
  check: '<path d="M4 12l5 5L20 6" stroke-width="3"/>'
};

export function icon(name) {
  return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + paths[name] + '</svg>';
}

const flower = Array.from({length:5}, (_,i) =>
  '<path transform="rotate(' + i*72 + ')" d="M0 -3 Q-10 -8 -4 -16 L0 -13 L4 -16 Q10 -8 0 -3"/>').join('') + '<circle r="2"/>';
const snow = Array.from({length:6}, (_,i) =>
  '<path transform="rotate(' + i*60 + ')" d="M0 0V-16 M-4 -12 L0 -8 L4 -12" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>').join('');
const crests = [
  '<path d="M0-17 5-6 17-5 8 4 10 16 0 10-10 16-8 4-17-5-5-6Z"/>',
  '<path d="M4-15A16 16 0 1 0 14 9A16 16 0 0 1 4-15Z"/>',
  flower, snow
];
export const palette = [
  ['#ffbb35','#c54e07','#793108'],
  ['#65ceff','#1953ca','#112f68'],
  ['#ff8398','#ca1b40','#861530'],
  ['#57edbb','#0b8079','#10514c']
];

// Number of brass dots on the cap repeats the colour for colour-blind players.
export function lantern(l, key, bell = false) {
  const [bright, edge, ink] = palette[l.color];
  const studs = Array.from({length:l.color+1}, (_,i) =>
    `<circle cx="${50 + (i-l.color/2)*7}" cy="12" r="2.35" fill="#fff0bf"/>`).join('');
  return `<svg class="lamp" aria-hidden="true" viewBox="0 -6 100 126" style="color:${ink}">
    <defs>
      <radialGradient id="paper${key}" cy="43%" r="56%">
        <stop stop-color="#fff7d9"/><stop offset=".5" stop-color="${bright}"/>
        <stop offset="1" stop-color="${edge}"/>
      </radialGradient>
      <linearGradient id="gold${key}"><stop stop-color="#723f1f"/><stop offset=".4" stop-color="#ffe4a3"/><stop offset="1" stop-color="#995227"/></linearGradient>
    </defs>
    <g stroke="#f8c275" fill="none" stroke-width="2"><path d="M43 11V8a7 7 0 0 1 14 0v3M50 87v14"/></g>
    <path fill="${bright}" d="m50 97 5 6-5 13-5-13z"/>
    <ellipse cx="50" cy="50" rx="41" ry="38" fill="url(#paper${key})" stroke="${bright}" stroke-width="2.4"/>
    <path d="M18 27Q50 33 82 27 M13 36Q50 41 87 36 M10 46Q50 49 90 46 M10 56Q50 59 90 56 M14 66Q50 71 86 66 M21 76Q50 82 79 76" fill="none" stroke="${ink}" opacity=".26" stroke-width="1.3"/>
    <path d="M26 23Q51 30 74 23 M26 77Q49 85 74 77" fill="none" stroke="#fff4bd" opacity=".8" stroke-width="2"/>
    <rect x="31" y="7" width="38" height="10" rx="3" fill="#362338" stroke="#ffda89" stroke-width="1.6"/>${studs}
    <rect x="32" y="84" width="36" height="7" rx="2" fill="url(#gold${key})"/>
    <g transform="translate(50 51) scale(1.15)" fill="currentColor">${crests[l.mark]}</g>
    </svg>${bell?'<span class="bell">'+icon('bell')+'</span>':''}`;
}

export function stars(value) {
  return '<span class="stars" aria-label="' + value + ' of 3 stars">' +
    [1,2,3].map(i => '<span class="' + (value>=i?'earned':'') + '">' + icon('star') + '</span>').join('') + '</span>';
}
