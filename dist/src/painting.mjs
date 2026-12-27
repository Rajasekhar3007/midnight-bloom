// A stroke is sampled at fixed pixel intervals so sparse touch events and
// high-frequency mouse events produce a similar density of sparks.
export function enablePainting(surface, sky, audio, palette) {
  let active = false, stroke = null, next = 0;
  const colors = palette.map(p => p[0]);
  function point(e) {
    if (!stroke || stroke.id !== e.pointerId) return;
    const [x,y] = stroke.points.at(-1);
    const dx = e.clientX-x, dy = e.clientY-y;
    const length = Math.hypot(dx,dy);
    for (let t=6; t<=length && stroke.points.length<800; t+=6) {
      stroke.points.push([x+dx*t/length,y+dy*t/length]);
    }
  }
  surface.addEventListener('pointerdown', e => {
    if (!active || !e.isPrimary || e.button!==0 || e.target.closest('button')) return;
    surface.setPointerCapture(e.pointerId);
    stroke = { id:e.pointerId, points:[[e.clientX,e.clientY]], color:colors[next++ % 4] };
    sky.trace(stroke);
  });
  surface.addEventListener('pointermove',point);
  surface.addEventListener('pointerup',e => {
    if (!stroke || e.pointerId!==stroke.id) return;
    point(e);
    if (stroke.points.length<4) {
      sky.burst(e.clientX,e.clientY,stroke.color,Math.min(innerHeight,innerWidth)*.29);
    } else sky.ignite(stroke);
    audio.pop();
    cancel();
  });
  function cancel() {
    stroke = null;
    sky.trace(null);
  }
  surface.addEventListener('pointercancel',cancel);
  return function toggle(on) {
    active = on;
    surface.classList.toggle('painting',on);
    if (!on) cancel();
  };
}
