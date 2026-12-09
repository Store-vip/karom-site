/* Procedural smoke: generated locally, with no video or external assets. */
(() => {
  'use strict';
  const canvas = document.getElementById('atmosphere');
  const ctx = canvas.getContext('2d', {alpha: false});
  if (!ctx) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(pointer: fine)').matches;
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 192;
  const texture = sprite.getContext('2d');
  if (!texture) return;
  const pixels = texture.createImageData(192, 192);
  // Smooth, layered noise produces soft wisps rather than flat gradient blobs.
  const field = Float32Array.from({length: 4096}, () => Math.random());
  const smooth = x => x * x * (3 - 2 * x);
  function noise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = smooth(x - ix), fy = smooth(y - iy);
    const a = field[(iy & 63) * 64 + (ix & 63)];
    const b = field[(iy & 63) * 64 + ((ix + 1) & 63)];
    const c = field[((iy + 1) & 63) * 64 + (ix & 63)];
    const d = field[((iy + 1) & 63) * 64 + ((ix + 1) & 63)];
    return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
  }
  for (let y = 0; y < 192; y++) {
    for (let x = 0; x < 192; x++) {
      const nx = x / 192, ny = y / 192;
      let value = 0, amplitude = .57, frequency = 4;
      for (let octave = 0; octave < 5; octave++) {
        value += noise(nx * frequency + 7, ny * frequency + 13) * amplitude;
        frequency *= 2; amplitude *= .5;
      }
      const falloff = Math.max(0, 1 - Math.hypot(nx * 2 - 1, ny * 2 - 1));
      const index = (y * 192 + x) * 4;
      pixels.data[index] = 170 + value * 70;
      pixels.data[index + 1] = 6 + value * 16;
      pixels.data[index + 2] = 23 + value * 28;
      pixels.data[index + 3] = Math.pow(falloff, 1.25) * Math.max(0, value - .23) * 130;
    }
  }
  texture.putImageData(pixels, 0, 0);
  let width = 0, height = 0, frame = 0, previous = 0, time = 0;
  let pointerX = 0, pointerY = 0, driftX = 0, driftY = 0;
  const clouds = Array.from({length: 14}, (_, i) => ({
    x: i % 2 === 0 ? .12 + Math.random() * .22 : .72 + Math.random() * .2,
    y: Math.random() * 1.4 - .2,
    scale: .4 + Math.random() * .5,
    phase: Math.random() * Math.PI * 2,
    speed: .035 + Math.random() * .04,
    rotation: Math.random() * Math.PI * 2
  }));
  const embers = Array.from({length: innerWidth < 720 ? 18 : 32}, () => ({
    x: Math.random(), y: Math.random(), speed: .01 + Math.random() * .025,
    size: .5 + Math.random() * 1.2, phase: Math.random() * 6
  }));
  function resize() {
    width = Math.min(innerWidth, 1280);
    height = Math.round(innerHeight * width / innerWidth);
    canvas.width = width; canvas.height = height;
    if (motion.matches) draw();
  }
  function draw() {
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1; ctx.fillStyle = '#08070a'; ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'screen';
    const size = Math.max(width * .8, height * .9);
    driftX += (pointerX - driftX) * .025;
    driftY += (pointerY - driftY) * .025;
    for (const cloud of clouds) {
      const t = time * cloud.speed;
      const x = (cloud.x + Math.sin(t + cloud.phase) * .13) * width + driftX * 12;
      const y = (cloud.y + Math.cos(t * .7 + cloud.phase) * .12) * height + driftY * 10;
      const extent = size * cloud.scale;
      ctx.save(); ctx.translate(x, y); ctx.rotate(cloud.rotation + t * .1);
      ctx.globalAlpha = .6 + Math.sin(t + cloud.phase) * .2;
      ctx.drawImage(sprite, -extent / 2, -extent / 2, extent, extent); ctx.restore();
    }
    for (const ember of embers) {
      const x = (ember.x + Math.sin(time * .12 + ember.phase) * .025) * width;
      const y = ((ember.y - time * ember.speed) % 1 + 1) % 1 * height;
      ctx.globalAlpha = .15 + (Math.sin(time * .65 + ember.phase) + 1) * .2;
      ctx.fillStyle = '#ff3752'; ctx.beginPath(); ctx.arc(x, y, ember.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function animate(now) {
    frame = requestAnimationFrame(animate);
    if (now - previous < 33) return;
    time += Math.min((now - previous) / 1000, .06); previous = now;
    draw();
  }
  function sync() {
    cancelAnimationFrame(frame); frame = 0; previous = 0;
    if (!document.hidden && !motion.matches) frame = requestAnimationFrame(animate);
    else if (!document.hidden) draw();
  }
  if (finePointer) document.addEventListener('pointermove', event => {
    if (!motion.matches) { pointerX = event.clientX / innerWidth - .5; pointerY = event.clientY / innerHeight - .5; }
  }, {passive: true});
  addEventListener('resize', resize, {passive: true});
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
  resize(); draw(); sync();
})();
