(() => {
  const programme = document.querySelector("[data-programme]");
  const route = programme?.querySelector(".programme-route path");
  if (!route?.getTotalLength) return;

  const stops = [...programme.querySelectorAll(".programme-stop")];
  if (!stops.length) return;

  const clamp = value => Math.max(0, Math.min(1, value));
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const positions = stops.map((_, index) => (index + .5) / stops.length);
  let checkpoints;

  function measureRoute() {
    // Measure the path only when the visitor reaches the programme.
    const length = route.getTotalLength();
    const viewHeight = route.ownerSVGElement.viewBox.baseVal.height;
    if (!length || !viewHeight) return;

    const samples = 192;
    const heights = Array.from({ length: samples + 1 }, (_, index) =>
      route.getPointAtLength(index / samples * length).y / viewHeight
    );
    return [
      { position: 0, distance: 0 },
      ...positions.map(position => {
        const sample = heights.findIndex(height => height >= position);
        if (sample < 1) return { position, distance: sample === 0 ? 0 : 1 };
        const fraction = (position - heights[sample - 1]) / (heights[sample] - heights[sample - 1]);
        return { position, distance: (sample - 1 + fraction) / samples };
      }),
      { position: 1, distance: 1 }
    ];
  }

  function distanceAt(position) {
    if (position === 0 || position === 1) return position;
    checkpoints ??= measureRoute();
    if (!checkpoints) return position;
    const upper = checkpoints.findIndex(point => point.position >= position);
    const from = checkpoints[upper - 1];
    const to = checkpoints[upper];
    const fraction = (position - from.position) / (to.position - from.position);
    return from.distance + (to.distance - from.distance) * fraction;
  }

  let frame = 0;
  let lastPosition;
  let nearProgramme = true;

  function draw() {
    frame = 0;
    if (motion.matches) {
      programme.classList.remove("is-drawing");
      lastPosition = undefined;
      return;
    }

    const bounds = programme.getBoundingClientRect();
    if (!bounds.height) return;
    const position = clamp((window.innerHeight * .85 - bounds.top) / bounds.height);
    if (position === lastPosition) return;

    route.style.setProperty("--route-offset", String(1 - distanceAt(position)));
    stops.forEach((stop, index) => {
      const start = Math.max(0, positions[index] - .083);
      const progress = clamp((position - start) / .105);
      const eased = progress * progress * (3 - 2 * progress);
      stop.style.setProperty("--stop-reveal", String(eased));
    });
    programme.classList.add("is-drawing");
    lastPosition = position;
  }

  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      nearProgramme = entry.isIntersecting;
      requestDraw();
    }, { rootMargin: "12% 0px" });
    observer.observe(programme);
  }

  window.addEventListener("scroll", () => { if (nearProgramme) requestDraw(); }, { passive: true });
  window.addEventListener("resize", requestDraw);
  window.addEventListener("pageshow", requestDraw);
  motion.addEventListener("change", requestDraw);
  requestDraw();
})();
