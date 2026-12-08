(() => {
  const display = document.getElementById('display');
  const sun = document.getElementById('sun');
  const glyph = document.getElementById('glyph');
  const coordOut = document.getElementById('coordOut');
  const strip = document.getElementById('strip');
  const TILT = { tag:'wght', min:0, max:100 };
  const STRETCH = { tag:'wdth', min:0, max:100 };
  let sx = 0, sy = 0;
  const clamp = (v,a=0,b=1) => Math.min(b,Math.max(a,v));

  function render() {
    const ew = sun.offsetWidth, eh = sun.offsetHeight, pad = 12;
    const w = display.clientWidth - ew - pad*2, h = display.clientHeight - eh - pad*2;
    sun.style.transform = `translate(${pad + sx*w}px, ${pad + (1-sy)*h}px)`;
    const tilt = Math.round(TILT.max - sy*(TILT.max-TILT.min));
    const stretch = Math.round(STRETCH.max - sx*(STRETCH.max-STRETCH.min));
    glyph.style.fontVariationSettings = `"${TILT.tag}" ${tilt}, "${STRETCH.tag}" ${stretch}`;
    coordOut.textContent = stretch + ', ' + tilt;
  }

  let grab = null;
  sun.addEventListener('pointerdown', e => {
    sun.setPointerCapture(e.pointerId);
    const b = sun.getBoundingClientRect();
    grab = { dx: e.clientX - (b.left + b.width/2), dy: e.clientY - (b.top + b.height/2) };
    e.preventDefault();
  });
  sun.addEventListener('pointermove', e => {
    if (!grab) return;
    const b = display.getBoundingClientRect(), ew = sun.offsetWidth, eh = sun.offsetHeight, pad = 12;
    const w = b.width - ew - pad*2, h = b.height - eh - pad*2;
    sx = clamp((e.clientX - grab.dx - b.left - ew/2 - pad) / w);
    sy = 1 - clamp((e.clientY - grab.dy - b.top - eh/2 - pad) / h);
    render();
  });
  const release = () => { grab = null; };
  sun.addEventListener('pointerup', release);
  sun.addEventListener('pointercancel', release);

  sun.addEventListener('keydown', e => {
    const s = e.shiftKey ? 0.1 : 0.02;
    const k = { ArrowLeft:[-s,0], ArrowRight:[s,0], ArrowUp:[0,s], ArrowDown:[0,-s] }[e.key];
    if (!k) return;
    e.preventDefault();
    sx = clamp(sx + k[0]); sy = clamp(sy + k[1]);
    render();
  });
  window.addEventListener('resize', render);

  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  function pick(ch) {
    glyph.textContent = ch;
    strip.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.textContent === ch));
  }
  letters.forEach(ch => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = ch; b.setAttribute('aria-label','Letter ' + ch);
    b.addEventListener('click', () => pick(ch));
    strip.appendChild(b);
  });
  window.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
    const ch = e.key.toUpperCase();
    if (letters.includes(ch)) pick(ch);
  });
  const iris = document.getElementById('iris');
  window.addEventListener('pointermove', e => {
    const r = sun.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width/2), dy = e.clientY - (r.top + r.height/2);
    const ox = Math.tanh(dx/300) * 18, oy = Math.tanh(dy/300) * 8;
    iris.style.transform = `translate(${ox}px, ${oy}px)`;
  });

  pick('A');
  render();
  if (document.fonts) document.fonts.ready.then(render);
})();
