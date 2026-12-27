// Rows are in visual order. Each two-digit stamp is [paper colour, crest].
// The first lantern is already burning. From wish 3 on, the bell must go last.
export const colors = ['Amber', 'Blue', 'Rose', 'Jade'];
export const marks = ['star', 'moon', 'flower', 'snowflake'];

function wish(name, blessing, stamps, shape, first = 'either') {
  const lanterns = stamps.split(' ').map((stamp, id) => ({
    id, color: Number(stamp[0]), mark: Number(stamp[1])
  }));
  return { name, blessing, lanterns, shape, first, bell: lanterns.length >= 6 };
}

export const wishes = [
  wish('First Light', 'May the first step feel a little easier.', '01 00 10 12',
    [[9,64],[36,27],[64,67],[91,30]]),
  wish('A Friendly Face', 'May a stranger become a friend.', '01 20 21 10 12',
    [[10,50],[51,13],[31,80],[72,78],[90,33]]),
  wish('The Little Bell', 'May you always hear the call of home.', '01 22 10 02 12 20',
    [[8,66],[41,14],[79,21],[30,78],[62,70],[92,73]]),
  wish('Paper Wings', 'May a small idea grow wings.', '30 20 31 00 02 21 01',
    [[8,30],[50,18],[27,65],[72,65],[91,32],[49,89],[50,54]]),
  wish('River of Lights', 'May you find a way around the rocks.', '32 20 21 11 30 22 01 10',
    [[9,53],[33,13],[66,15],[91,48],[27,86],[48,50],[72,86],[50,92]]),
  wish('A Quiet Snow', 'May there be time to hear the snow fall.', '30 12 31 23 03 10 32 13 02',
    [[7,48],[26,15],[50,9],[74,15],[93,48],[74,85],[50,92],[26,85],[50,50]]),
  wish('Echoes', 'May your kindness find its way back to you.', '10 31 12 22 32 02 20 01 30',
    [[9,20],[37,17],[65,17],[91,20],[18,76],[49,50],[82,76],[35,91],[65,91]], 'color'),
  wish('The Second Voice', 'May someone sing the harmony you need.', '00 02 12 32 10 01 22 30 21 20',
    [[6,51],[25,15],[50,9],[75,15],[94,51],[75,85],[50,91],[25,85],[35,50],[65,50]], 'mark'),
  wish('Northern Wind', 'May a new wind bring good news.', '22 32 10 21 11 31 20 01 23 02 03',
    [[6,50],[21,11],[49,9],[79,11],[94,50],[79,89],[49,91],[21,89],[28,50],[72,50],[50,50]], 'color'),
  wish('Homeward', 'May one light always be waiting for you.', '23 22 21 00 31 12 13 01 33 10 11 03',
    [[7,20],[35,9],[65,9],[93,20],[16,51],[40,49],[60,49],[84,51],[7,81],[35,91],[65,91],[93,81]], 'mark'),
  wish('The Last Minute', 'May the moments that matter last a little longer.', '23 30 21 31 22 32 11 20 03 12 33 01 02',
    [[6,50],[17,13],[39,9],[61,9],[83,13],[94,50],[83,87],[61,91],[39,91],[17,87],[28,50],[72,50],[50,50]], 'color'),
  wish('Midnight Bloom', 'May this year be full of unexpected light.', '13 03 10 23 01 21 32 00 11 31 02 30 33 20',
    [[5,14],[27,9],[50,9],[73,9],[95,14],[16,50],[39,50],[61,50],[84,50],[5,86],[27,91],[50,91],[73,91],[95,86]], 'mark')
];

export function ruleAt(wish, length) {
  if (wish.first === 'either' || length % 2) return wish.first;
  return wish.first === 'color' ? 'mark' : 'color';
}

export function canLink(wish, path, id) {
  if (path.includes(id) || !wish.lanterns[id]) return false;
  const { lanterns, bell } = wish;
  if (bell && id === lanterns.length - 1 && path.length !== id) return false;
  const from = lanterns[path.at(-1)];
  const to = lanterns[id];
  const rule = ruleAt(wish, path.length);
  return (rule !== 'mark' && from.color === to.color) ||
         (rule !== 'color' && from.mark === to.mark);
}

export function options(wish, path) {
  return wish.lanterns.filter(l => canLink(wish, path, l.id)).map(l => l.id);
}

// A subset plus its endpoint determines all possible suffixes. Length parity
// (and therefore the echo rule) is already encoded in the visited subset.
export function solve(wish, path = [0]) {
  const failed = new Set();
  function search(prefix, mask) {
    if (prefix.length === wish.lanterns.length) return prefix;
    const key = mask * 16 + prefix.at(-1);
    if (failed.has(key)) return null;
    for (const id of options(wish, prefix)) {
      const answer = search([...prefix, id], mask | (1 << id));
      if (answer) return answer;
    }
    failed.add(key);
    return null;
  }
  return search(path, path.reduce((mask, id) => mask | (1 << id), 0));
}

// Keep as much of the player's trail as can still lead to a full solution.
export function hint(wish, path) {
  for (let keep = path.length; keep > 0; keep--) {
    const answer = solve(wish, path.slice(0, keep));
    if (answer) return { keep, next: answer[keep] };
  }
  throw new Error('Unsolvable puzzle');
}

export function rating(usedHint, rewound) {
  return usedHint ? 1 : rewound ? 2 : 3;
}
