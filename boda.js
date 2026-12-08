const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");

function setupFlight() {
  const root = document.documentElement;
  const dialog = document.querySelector("#vuelo");
  const cover = document.querySelector("#inicio");
  const replay = cover.querySelector(".flight-replay");
  if (!dialog.showModal || !cover.animate) return;

  const sky = document.querySelector(".flight-sky");
  const tow = cover.querySelector(".flight-tow");
  const cord = tow.querySelector(".flight-cord");
  const surroundings = document.querySelectorAll(".header, .countdown");
  const photos = [...cover.querySelectorAll(".cover-photos img")].map(image => image.decode());
  const artwork = Promise.allSettled([...photos, document.fonts.ready]);
  // Give the photos a head start on a cold visit. The plane itself must be visible at takeoff.
  const firstFrame = Promise.race([artwork, new Promise(resolve => setTimeout(resolve, 650))]);
  const ready = Promise.all([tow.querySelector("img").decode(), firstFrame]).then(() => true, () => false);
  let animations = [];
  let request = 0;
  let viewportWidth = 0;
  let viewportHeight = 0;

  function finish() {
    request++;
    animations.forEach(animation => animation.cancel());
    animations = [];
    root.classList.remove("flight-pending", "is-flying");
    cover.style.removeProperty("--plane-width");
    cover.style.removeProperty("--tow-length");
    if (dialog.open) dialog.close();
    if (location.hash === "#vuelo") {
      history.replaceState(history.state, "", location.pathname + location.search + "#inicio");
    }
  }

  function syncPlayback() {
    for (const animation of animations) {
      if (document.hidden) animation.pause();
      else animation.play();
    }
  }

  async function fly({ opening = false } = {}) {
    if (dialog.open) return;
    const turn = ++request;
    const loaded = await ready;
    if (request !== turn) return;
    const visitorMovedOn = cover.getBoundingClientRect().top < 0 || (location.hash && location.hash !== "#inicio") ||
      (document.activeElement && document.activeElement !== document.body);
    if (!loaded || (opening && location.hash !== "#vuelo" && (motionPreference.matches || visitorMovedOn))) {
      finish();
      return;
    }

    try {
      if (window.scrollY) window.scrollTo({ top: 0, behavior: "instant" });
      root.classList.add("is-flying");
      root.classList.remove("flight-pending");
      dialog.showModal();
      try { sessionStorage.setItem(flightVisitKey, "visto"); } catch {}
      const bounds = cover.getBoundingClientRect();
      viewportWidth = root.clientWidth;
      viewportHeight = root.clientHeight;

      // The rope meets the tail at 80% of the width of the original plane drawing.
      const planeWidth = Math.min(300, bounds.width * .66);
      const ropeLength = Math.max(50, Math.min(115, bounds.width * .13));
      const lead = planeWidth * .8 + ropeLength;
      cover.style.setProperty("--plane-width", planeWidth + "px");
      cover.style.setProperty("--tow-length", ropeLength + "px");

      const formationWidth = lead + bounds.width;
      const scale = Math.min(.83, viewportWidth * .92 / formationWidth,
        Math.max(130, viewportHeight - 108) / bounds.height);
      const centerX = (viewportWidth - formationWidth * scale) / 2 + lead * scale;
      const centerY = (viewportHeight - bounds.height * scale) / 2 - 12;
      const drift = Math.min(24, viewportWidth * .018);

      function pose(x, y, angle, size) {
        return "translate3d(" + (x - bounds.left) + "px," + (y - bounds.top) +
          "px,0) rotate(" + angle + "deg) scale(" + size + ")";
      }

      const timing = { duration: 3000, fill: "both" };
      // Moving the actual section keeps all the text, photos and controls attached until touchdown.
      const landing = cover.animate([
        { transform: pose(viewportWidth + lead * scale, centerY + 18, 3.2, scale), easing: "cubic-bezier(.17,.55,.32,1)", "--eyelet-opacity": 1 },
        { transform: pose(centerX + drift, centerY, 1.4, scale), offset: .36, easing: "ease-in-out" },
        { transform: pose(centerX - drift, centerY - 5, .3, scale), offset: .62, easing: "cubic-bezier(.45,0,.2,1)", "--eyelet-opacity": 1 },
        { transform: pose(bounds.left, bounds.top, 0, 1), offset: .97, "--eyelet-opacity": 0 },
        { transform: pose(bounds.left, bounds.top, 0, 1) }
      ], timing);
      animations.push(landing);
      animations.push(tow.animate([
        { transform: "none" },
        { transform: "none", offset: .62, easing: "cubic-bezier(.4,0,.65,1)" },
        { transform: "translate(" + (-viewportWidth / scale) + "px,-22vh) rotate(9deg)", offset: .93 },
        { transform: "translate(" + (-viewportWidth / scale) + "px,-22vh) rotate(9deg)" }
      ], timing));
      animations.push(cord.animate([
        { transform: "scale(1)", opacity: 1 },
        { transform: "scale(1)", opacity: 1, offset: .62 },
        { transform: "scale(.91,2.1)", opacity: 1, offset: .665 },
        { transform: "scale(.08,1.3)", opacity: 0, offset: .76 },
        { transform: "scale(.08,1.3)", opacity: 0 }
      ], timing));
      animations.push(sky.animate([
        { opacity: 1 }, { opacity: 1, offset: .78 }, { opacity: 0, offset: .98 }, { opacity: 0 }
      ], timing));
      for (const element of surroundings) {
        animations.push(element.animate([
          { opacity: 0 }, { opacity: 0, offset: .87 }, { opacity: 1 }
        ], timing));
      }
      syncPlayback();
      await landing.finished;
    } catch { /* Skipping, resizing or leaving the page cancels the flight. */ }
    if (request === turn) finish();
  }

  replay.hidden = false;
  replay.addEventListener("click", () => fly());
  dialog.querySelector(".flight-skip").addEventListener("click", finish);
  dialog.addEventListener("cancel", event => { event.preventDefault(); finish(); });
  document.addEventListener("visibilitychange", syncPlayback);
  window.addEventListener("pagehide", finish);
  window.addEventListener("resize", () => {
    if (dialog.open && (Math.abs(root.clientWidth - viewportWidth) > 2 ||
        Math.abs(root.clientHeight - viewportHeight) > 96)) finish();
  });
  window.addEventListener("hashchange", () => {
    if (location.hash === "#vuelo") fly();
    else finish();
  });
  motionPreference.addEventListener("change", finish);
  if ((typeof openingAtCover !== "undefined" && openingAtCover) || location.hash === "#vuelo") fly({ opening: true });
}

setupFlight();


// Browsers without view timelines reveal each item as it enters the viewport.
if (!CSS.supports("animation-timeline: view()") && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (!motionPreference.matches) {
        const from = { transform: "translateY(22px)" };
        const to = { transform: "none" };
        if (entry.target.matches("img, .gift-illustration, .rsvp-illustration") || entry.target.closest(".gallery")) {
          from.opacity = .35;
          to.opacity = 1;
        }
        entry.target.animate(
          [from, to],
          { duration: 600, easing: "cubic-bezier(.18,.7,.25,1)" }
        );
      }
    }
  }, { threshold: .12 });
  for (const item of document.querySelectorAll("[data-reveal]")) observer.observe(item);
}

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#navegacion");

function showMenu(open) {
  navigation.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
}

menuToggle.addEventListener("click", () => {
  const open = !navigation.classList.contains("is-open");
  showMenu(open);
  if (open) navigation.querySelector("a").focus({ preventScroll: true });
});
document.querySelector(".header").addEventListener("click", (event) => {
  if (event.target.closest("a")) showMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation.classList.contains("is-open")) {
    showMenu(false);
    menuToggle.focus();
  }
});
matchMedia("(max-width: 1000px)").addEventListener("change", () => showMenu(false));

const header = document.querySelector(".header");
const navDestinations = [...header.querySelectorAll('a[href^="#"]')].map(link => ({
  link,
  section: document.getElementById(link.hash.slice(1)),
}));
let currentLink;
let navFrame = 0;

function markCurrentSection() {
  navFrame = 0;
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const readingLine = atEnd ? window.innerHeight : header.offsetHeight + Math.min(window.innerHeight * .2, 140);
  let closest = -Infinity;
  let next;
  for (const { link, section } of navDestinations) {
    const top = section.getBoundingClientRect().top;
    if (top <= readingLine && top > closest) {
      closest = top;
      next = link;
    }
  }
  if (next === currentLink) return;
  currentLink?.removeAttribute("aria-current");
  next?.setAttribute("aria-current", "location");
  currentLink = next;
}

function updateNavigation() {
  if (!navFrame) navFrame = requestAnimationFrame(markCurrentSection);
}
window.addEventListener("scroll", updateNavigation, { passive: true });
window.addEventListener("resize", updateNavigation);
window.addEventListener("pageshow", updateNavigation);
updateNavigation();

const countdown = document.querySelector("#cuenta");
const countdownFallback = document.querySelector("#cuenta-fallback");
const ceremony = Date.parse("2027-05-15T13:00:00+02:00");
const countdownUnits = Object.fromEntries(
  [...countdown.querySelectorAll("[data-unit]")].map((unit) => [unit.dataset.unit, unit])
);

function updateCountdown() {
  const secondsLeft = Math.max(0, Math.ceil((ceremony - Date.now()) / 1000));
  countdown.hidden = secondsLeft === 0;
  countdownFallback.hidden = secondsLeft !== 0;

  if (secondsLeft === 0) return false;

  const units = {
    days: Math.floor(secondsLeft / 86400),
    hours: Math.floor(secondsLeft / 3600) % 24,
    minutes: Math.floor(secondsLeft / 60) % 60,
    seconds: secondsLeft % 60,
  };
  for (const [key, value] of Object.entries(units)) {
    const formatted = String(value).padStart(2, "0");
    if (countdownUnits[key].textContent !== formatted) countdownUnits[key].textContent = formatted;
  }
  return true;
}

if (updateCountdown()) {
  const countdownTimer = setInterval(() => {
    if (!updateCountdown()) clearInterval(countdownTimer);
  }, 1000);
}

const form = document.querySelector("#rsvp-form");
const fields = form.elements;
const attendanceStep = document.querySelector("#step-attendance");
const travelStep = document.querySelector("#step-travel");
const stepTitle = document.querySelector("#step-title");
const back = document.querySelector("#paso-anterior");
const submit = form.querySelector(".submit");
const errorBox = document.querySelector("#form-error");
const formContact = document.querySelector("#form-contact");
const review = document.querySelector("#step-review");
const progressTrack = form.querySelector(".step-track");
const success = document.querySelector("#rsvp-success");

let step = 1;
let sending = false;
let submission;

function renderRsvp() {
  const attending = fields.asistencia.value === "si";
  const declined = fields.asistencia.value === "no";
  const withGuest = attending && fields.con_acompanante.checked;
  const reviewing = step === 3;
  const shownStep = reviewing && declined ? 2 : step;
  const total = declined ? 2 : 3;

  document.querySelector("#step-count").textContent = `Paso ${shownStep} de ${total}`;
  stepTitle.textContent = reviewing ? "Revisa tu respuesta" : step === 2 ? "Transporte y menú" : "Tu asistencia";
  progressTrack.style.setProperty("--step-progress", (shownStep / total * 100) + "%");
  progressTrack.style.setProperty("--step-total", total);
  attendanceStep.hidden = step !== 1;
  attendanceStep.disabled = sending || step !== 1;
  travelStep.hidden = step !== 2;
  travelStep.disabled = sending || step !== 2;

  document.querySelector("#guest-options").hidden = !attending;
  fields.con_acompanante.disabled = !attending;
  document.querySelector("#guest-name").hidden = !withGuest;
  fields.acompanante.disabled = !withGuest;
  fields.acompanante.required = withGuest;
  for (const person of travelStep.querySelectorAll("[data-person]")) {
    const prefix = person.dataset.person;
    const active = !prefix || withGuest;
    person.hidden = !active;
    person.disabled = !active;
    const name = (prefix ? fields.acompanante.value : fields.nombre.value).trim();
    person.querySelector("legend").textContent = name || (prefix ? "Tu acompañante" : "Tus preferencias");
    const hour = person.querySelector("[data-return-time]");
    hour.hidden = hour.disabled = fields[prefix + "necesita_vuelta"].value !== "si";
  }

  const showComments = step === 2 || (step === 1 && declined);
  document.querySelector("#final-fields").hidden = !showComments;
  fields.comentarios.disabled = sending || !showComments;
  review.hidden = !reviewing;
  if (reviewing && !sending) showReview();
  back.hidden = step === 1;
  back.disabled = sending;
  submit.disabled = sending;
  submit.textContent = sending ? "Enviando…" : reviewing ? "Enviar respuesta" : step === 2 || declined ? "Revisar respuesta" : "Continuar";
}

function setFieldError(name, message) {
  const error = document.getElementById(name + "-error");
  error.textContent = message;
  error.hidden = !message;
  for (const input of form.querySelectorAll(`[name="${name}"]`)) {
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }
}

function validateAttendance() {
  const errors = {
    nombre: fields.nombre.value.trim().length < 2 ? "Escribe tu nombre y apellidos." : "",
    asistencia: fields.asistencia.value ? "" : "Elige si podrás venir.",
    acompanante: fields.asistencia.value === "si" && fields.con_acompanante.checked &&
      fields.acompanante.value.trim().length < 2 ? "Escribe el nombre y apellidos de tu acompañante." : "",
  };
  for (const [name, message] of Object.entries(errors)) setFieldError(name, message);
  const first = Object.keys(errors).find((name) => errors[name]);
  if (!first) return true;
  step = 1;
  renderRsvp();
  form.querySelector(`[name="${first}"]`).focus();
  return false;
}

form.addEventListener("input", (event) => {
  const { name } = event.target;
  if (document.getElementById(name + "-error")) setFieldError(name, "");
  errorBox.hidden = formContact.hidden = true;
});
form.addEventListener("change", (event) => {
  if (event.target.name.endsWith("necesita_vuelta")) renderRsvp();
  if (["asistencia", "con_acompanante"].includes(event.target.name)) {
    setFieldError("acompanante", "");
    renderRsvp();
  }
});

function goToStep(nextStep) {
  step = nextStep;
  errorBox.hidden = formContact.hidden = true;
  renderRsvp();
  if (matchMedia("(max-width: 740px)").matches) {
    form.scrollIntoView({ block: "start" });
    stepTitle.focus({ preventScroll: true });
  } else {
    stepTitle.focus();
  }
}

back.addEventListener("click", () => goToStep(step === 3 && fields.asistencia.value === "si" ? 2 : 1));

function responseFromForm() {
  const attending = fields.asistencia.value === "si";
  const withGuest = attending && fields.con_acompanante.checked;
  return {
    nombre: fields.nombre.value.trim(),
    asistencia: attending,
    acompanante: withGuest ? fields.acompanante.value.trim() : null,
    bus_ida: attending && fields.bus_ida.value === "si",
    bus_vuelta: attending && fields.necesita_vuelta.value === "si" ? fields.bus_vuelta.value : null,
    alergias: attending ? fields.alergias.value.trim() || null : null,
    acompanante_bus_ida: withGuest ? fields.acompanante_bus_ida.value === "si" : null,
    acompanante_bus_vuelta: withGuest && fields.acompanante_necesita_vuelta.value === "si" ? fields.acompanante_bus_vuelta.value : null,
    acompanante_alergias: withGuest ? fields.acompanante_alergias.value.trim() || null : null,
    comentarios: fields.comentarios.value.trim() || null,
  };
}

function fillReceipt(receipt, response, reviewing = false) {
  receipt.replaceChildren();
  for (const prefix of response.acompanante ? ["", "acompanante_"] : [""]) {
    const row = document.createElement("div");
    const guest = document.createElement("dt");
    guest.textContent = prefix ? response.acompanante : response.nombre;
    const trips = document.createElement("dd");
    if (response.asistencia) {
      const outward = response[prefix + "bus_ida"] ? "Ida desde Atocha a las 11:45" : "Ida por cuenta propia";
      const hour = response[prefix + "bus_vuelta"];
      const returnTrip = hour ? "Vuelta en autobús a las " + hour : "Vuelta por cuenta propia";
      if (reviewing) {
        const allergies = response[prefix + "alergias"];
        for (const line of [outward, returnTrip, allergies && "Alergias o intolerancias · " + allergies].filter(Boolean)) {
          const item = document.createElement("span");
          item.textContent = line;
          trips.append(item);
        }
      } else {
        trips.textContent = outward + " · " + returnTrip;
      }
    } else {
      trips.textContent = "No podré asistir";
    }
    row.append(guest, trips);
    receipt.append(row);
  }
}

function showReview() {
  const response = responseFromForm();
  fillReceipt(document.querySelector("#rsvp-review"), response, true);
  const message = document.querySelector("#rsvp-review-message");
  message.hidden = !response.comentarios;
  message.textContent = response.comentarios ? "Tu mensaje · " + response.comentarios : "";
}

function showReceipt(response) {
  document.querySelector("#rsvp-success-copy").textContent = response.asistencia
    ? "Hemos guardado tu confirmación. ¡Nos vemos en el castillo!"
    : "Hemos guardado tu respuesta. Te echaremos de menos ese día.";
  const receipt = document.querySelector("#rsvp-receipt");
  receipt.hidden = !response.asistencia;
  if (response.asistencia) fillReceipt(receipt, response);
  form.hidden = true;
  success.hidden = false;
  success.focus();
}

function responseId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  // Mobile previews on a local HTTP address still have getRandomValues.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
}

function showSendError(message) {
  errorBox.textContent = message;
  errorBox.hidden = formContact.hidden = false;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (sending || !validateAttendance()) return;
  errorBox.hidden = formContact.hidden = true;
  if (step === 1 && fields.asistencia.value === "si") {
    goToStep(2);
    return;
  }

  if (step !== 3) {
    if (step === 2 && !form.reportValidity()) return;
    goToStep(3);
    return;
  }

  const { supabaseUrl, supabaseKey } = window.BODA_CONFIG ?? {};
  if (!supabaseUrl || !supabaseKey) {
    showSendError("Ahora mismo no se puede enviar la respuesta.");
    return;
  }

  const respuesta = responseFromForm();
  const snapshot = JSON.stringify(respuesta);
  sending = true;
  renderRsvp();
  form.setAttribute("aria-busy", "true");
  try {
    if (submission?.snapshot !== snapshot) submission = { snapshot, id: responseId() };
    const headers = { "Content-Type": "application/json", apikey: supabaseKey };
    if (supabaseKey.startsWith("eyJ")) headers.Authorization = "Bearer " + supabaseKey;
    const result = await fetch(new URL("/rest/v1/rpc/enviar_confirmacion_v2", supabaseUrl), {
      method: "POST",
      headers,
      body: JSON.stringify({ respuesta: { ...respuesta, id: submission.id } }),
      signal: AbortSignal.timeout(12000),
    });
    if (!result.ok) throw new Error("Error de Supabase " + result.status);
    showReceipt(respuesta);
    submission = undefined;
  } catch {
    showSendError("No hemos podido confirmar el envío. Tus datos siguen aquí. Puedes volver a intentarlo.");
  } finally {
    sending = false;
    form.removeAttribute("aria-busy");
    renderRsvp();
    if (!errorBox.hidden) submit.focus();
  }
});

document.querySelector("#nueva-confirmacion").addEventListener("click", () => {
  form.reset();
  step = 1;
  success.hidden = true;
  form.hidden = false;
  goToStep(1);
  fields.nombre.focus();
});

renderRsvp();
