// La estela del vuelo recorre el programa y el avión avanza con la lectura.
(() => {
  const list = document.querySelector('.programme-stops');
  if (!list || !('ResizeObserver' in window)) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const ns = 'http://www.w3.org/2000/svg';
  const make = (name, attributes, parent) => {
    const node = document.createElementNS(ns, name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    parent.append(node);
    return node;
  };
  // Elementos de lista decorativos: el horario accesible no cambia.
  const layer = document.createElement('li');
  layer.className = 'route-layer';
  layer.setAttribute('role', 'presentation');
  layer.setAttribute('aria-hidden', 'true');
  const svg = make('svg', { class: 'route' }, layer);
  const mask = make('mask', { id: 'ruta-recorrida', maskUnits: 'userSpaceOnUse' }, svg);
  const reveal = make('path', { fill: 'none', stroke: '#fff', 'stroke-width': 8 }, mask);
  const ahead = make('path', { class: 'ahead' }, svg);
  const done = make('path', { mask: 'url(#ruta-recorrida)' }, svg);
  const plane = document.createElement('div');
  plane.className = 'route-plane';
  plane.innerHTML = '<img src="assets/avion.webp?v=2" width="1152" height="883" alt="">';
  layer.append(plane);
  list.append(layer);
  list.classList.add('has-route');

  const stops = [...list.querySelectorAll('.programme-stop')];
  let length = 0, position = 0, frame = 0;

  function measure() {
    const w = list.clientWidth;
    let d = `M${w * .4} ${stops[0].offsetTop}`;
    stops.forEach((stop, i) => {
      const top = stop.offsetTop, bottom = top + stop.offsetHeight, right = i % 2 === 0;
      const straight = w * (right ? .72 : .28), bulge = w * (right ? 1.04 : -.04);
      if (i < stops.length - 1) d += `H${straight}C${bulge} ${top} ${bulge} ${bottom} ${straight} ${bottom}`;
      else d += `H${straight}C${w * .9} ${top} ${w * .93} ${top + stop.offsetHeight * .22} ${w * .93} ${top + stop.offsetHeight * .5}`;
    });
    for (const path of [ahead, done, reveal]) path.setAttribute('d', d);
    length = done.getTotalLength();
    reveal.setAttribute('stroke-dasharray', `${length} ${length + 8}`);
    place(reduce.matches ? length : target());
  }
  // El avión acompaña a la parada que se está leyendo, algo por debajo del centro.
  function target() {
    const box = list.getBoundingClientRect();
    return length * Math.max(0, Math.min(1, (innerHeight * .6 - box.top) / box.height));
  }
  function place(distance) {
    position = distance;
    const point = done.getPointAtLength(distance);
    const before = done.getPointAtLength(Math.max(0, distance - 3));
    const dx = point.x - before.x, dy = point.y - before.y;
    if (Math.abs(dx) > .8) plane.classList.toggle('right', dx > 0);
    const tilt = Math.max(-16, Math.min(16, dy * 5)) * (plane.classList.contains('right') ? 1 : -1);
    plane.style.transform = `translate3d(${point.x}px,${point.y}px,0) rotate(${tilt}deg)`;
    reveal.setAttribute('stroke-dashoffset', Math.min(length, length - distance + 26));
  }
  function step() {
    const gap = target() - position;
    if (Math.abs(gap) < .6) { frame = 0; return; }
    place(position + gap * .14);
    frame = requestAnimationFrame(step);
  }
  function follow() {
    if (!frame && !reduce.matches) frame = requestAnimationFrame(step);
  }
  new ResizeObserver(measure).observe(list);
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) { addEventListener('scroll', follow, { passive: true }); follow(); }
    else removeEventListener('scroll', follow);
  }).observe(list);
  reduce.addEventListener('change', measure);
})();

// La despedida repite el corazón del vuelo de la portada, una sola vez y al llegar a ella.
(() => {
  const svg = document.querySelector('.farewell-heart svg');
  if (!svg || !('IntersectionObserver' in window)) return;
  const ns = 'http://www.w3.org/2000/svg';
  const trail = svg.querySelector('path'), length = trail.getTotalLength();
  const mask = document.createElementNS(ns, 'mask');
  const reveal = trail.cloneNode();
  mask.id = 'corazon-recorrido';
  for (const [key, value] of Object.entries({ maskUnits: 'userSpaceOnUse', x: -60, y: -20, width: 520, height: 380 })) mask.setAttribute(key, value);
  reveal.setAttribute('style', `stroke:#fff;stroke-width:8;stroke-linecap:butt;stroke-dasharray:${length} ${length + 8}`);
  mask.append(reveal);
  const plane = document.createElementNS(ns, 'image');
  for (const [key, value] of Object.entries({ href: 'assets/avion.webp?v=2', width: 62, height: 47.5, x: -31, y: -24 })) plane.setAttribute(key, value);
  // De noche el avión va recortado: su silueta sale del dibujo del vuelo, que está oculto y no se puede usar directamente.
  const outline = document.querySelector('#silueta-avion')?.cloneNode(true);
  if (outline) {
    outline.id = 'silueta-despedida';
    svg.prepend(outline);
    plane.setAttribute('clip-path', 'url(#silueta-despedida)');
  }
  svg.prepend(mask);
  svg.append(plane);
  trail.setAttribute('mask', 'url(#corazon-recorrido)');

  let facing = -1;
  function place(progress) {
    const distance = length * progress;
    const point = trail.getPointAtLength(distance), before = trail.getPointAtLength(Math.max(0, distance - 3));
    const dx = point.x - before.x, dy = point.y - before.y;
    if (Math.abs(dx) > .8) facing = dx > 0 ? -1 : 1;
    const tilt = Math.max(-24, Math.min(24, dy * 8)) * -facing;
    plane.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${tilt}) scale(${facing} 1)`);
    reveal.style.strokeDashoffset = Math.min(length, length - distance + 24);
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return place(1);
  place(0);
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    const start = performance.now(), duration = 3200;
    requestAnimationFrame(function fly(now) {
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      place(t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
      if (t < 1) requestAnimationFrame(fly);
    });
  }, { threshold: .45 });
  observer.observe(svg.parentElement);
})();
