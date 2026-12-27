// World units are CSS pixels. The backing store is capped for high-DPI phones.
const tau = Math.PI * 2;
const random = (a, b) => a + (b - a) * Math.random();
export const reduced = matchMedia('(prefers-reduced-motion: reduce)');

export function makeSky(canvas) {
  const c = canvas.getContext('2d');
  let width, height, last = performance.now(), clock = 0, finale = false, launchAt = 0;
  const sparks = [];
  const strokes = [];
  let brush = null, weather = -1;
  const dust = Array.from({length:105}, () => ({
    x: Math.random(), y: Math.random(), speed:random(3,20), phase:random(0,tau), size:random(.5,2)
  }));

  function resize() {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    c.setTransform(scale,0,0,scale,0,0);
  }
  resize();
  window.addEventListener('resize', resize);

  function burst(x, y, color, radius = 60) {
    const big = radius > 88;
    const amount = reduced.matches ? 6 : big ? 124 : 19;
    const life = big ? 1.85 : .66;
    if (sparks.length+amount > 1050) sparks.splice(0, sparks.length+amount-1050);
    for (let i=0; i<amount; i++) {
      const angle = tau * i/amount + random(0,.06);
      const speed = (reduced.matches ? 6 : radius) * random(1.45,2.15) * (i%3 ? 1 : .64);
      sparks.push({
        x,y, big, trail:[], vx:Math.cos(angle)*speed, vy:Math.sin(angle)*speed,
        age:0, life:reduced.matches ? .32 : life * random(.73,1.18),
        color:i%4 ? color : '#ffe7a0', size:random(1.1,2.6), gravity:big ? 87 : 42
      });
    }
  }

  function ignite(stroke) {
    if (strokes.length === 10) strokes.shift();
    strokes.push({...stroke, start:clock});
  }

  function drawStroke({points,color},age) {
    c.save();
    c.globalAlpha = Math.min(1,(4-age)/1.5);
    c.lineJoin = 'round';
    c.beginPath();
    for (const [x,y] of points) c.lineTo(x,y);
    c.lineWidth = 5;
    c.strokeStyle = color;
    c.shadowBlur = 16;
    c.shadowColor = color;
    c.stroke();
    c.lineWidth = 1.7;
    c.strokeStyle = '#fff1bc';
    c.stroke();
    c.shadowBlur = 0;
    c.fillStyle = color;
    if (age>0 && !reduced.matches) {
      points.forEach(([x,y],i) => {
        const t = (age+i*.033)%1;
        c.globalAlpha = (1-t)*Math.min(1,4-age);
        c.fillRect(x+18*Math.sin(i*17)*t,y+46*t*t-19*t,2.7,2.7);
      });
    }
    c.restore();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now-last)/1000, .05);
    last = now;
    clock += dt;
    if (finale && !reduced.matches && clock >= launchAt) {
      burst(random(.1,.9)*width, random(.12,.57)*height,
        ['#ff9971','#ff85bc','#9ccaff','#ffda68'][Math.floor(random(0,4))],
        Math.min(width,height)*random(.15,.33));
      launchAt = clock + random(.42,.88);
    }
    if (reduced.matches && !sparks.length && !brush && !strokes.length) {
      c.clearRect(0,0,width,height);
      return;
    }
    c.clearRect(0,0,width,height);
    c.globalCompositeOperation='lighter';
    if (!reduced.matches) dust.forEach((p,i) => {
      const wind = weather===8 ? -clock*p.speed*2.6 : 0;
      const x = (p.x*width + Math.sin(p.phase + clock*.62)*14 + wind%width + width)%width;
      const y = (p.y*height + (i%4 ? 1 : -.85)*clock*p.speed % height + height) % height;
      c.globalAlpha = .34 + .22 * Math.sin(clock*1.7 + p.phase);
      const petals = (weather===11 || weather===9 || weather===1) && i%3===0;
      c.fillStyle = petals ? '#ff98a9' : i%4 ? '#c4dcff' : '#ffad45';
      c.beginPath();
      if (petals) c.ellipse(x,y,2*p.size,p.size,clock+p.phase,0,tau);
      else c.arc(x,y,p.size*(weather===5 ? 1.6 : 1),0,tau);
      c.fill();
    });
    c.lineCap='round';
    while (strokes.length && clock-strokes[0].start >= 4) strokes.shift();
    for (const line of strokes) drawStroke(line,clock-line.start);
    if (brush) drawStroke(brush,0);
    for (let i=sparks.length-1; i>=0; i--) {
      const p = sparks[i];
      p.age += dt;
      if (p.age >= p.life) { sparks.splice(i,1); continue; }
      const drag = Math.exp(-1.95*dt);
      p.vx *= drag;
      p.vy = p.vy * drag + p.gravity * dt;
      if (p.big && !reduced.matches) {
        p.trail.push([p.x,p.y,p.age]);
        while (p.trail[0][2]<p.age-.33) p.trail.shift();
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      c.globalAlpha = (1-p.age/p.life) ** .78;
      c.strokeStyle = p.color;
      if (p.trail.length) {
        c.globalAlpha *= .5;
        c.lineWidth = p.size*.8;
        c.beginPath();
        for (const [x,y] of p.trail) c.lineTo(x,y);
        c.stroke();
        c.globalAlpha *= 2;
      }
      c.lineWidth = p.size;
      c.beginPath();
      c.moveTo(p.x-p.vx*.063,p.y-p.vy*.063);
      c.lineTo(p.x,p.y);
      c.stroke();
      c.fillStyle='#fff1bf';
      c.fillRect(p.x-1,p.y-1,2,2);
    }
    c.globalAlpha=1;
    c.globalCompositeOperation='source-over';
  }
  requestAnimationFrame(frame);
  return {
    burst, ignite,
    weather(index) { weather=index; },
    trace(stroke) { brush=stroke; },
    celebrate(on) { finale=on; strokes.length=0; }
  };
}
