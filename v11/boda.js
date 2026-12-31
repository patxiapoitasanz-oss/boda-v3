(()=>{
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#navegacion");

function showMenu(open) {
  navigation.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? tr("Cerrar menú") : tr("Abrir menú"));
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
matchMedia("(max-width: 980px)").addEventListener("change", () => showMenu(false));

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

// En móvil, la cabecera cede el enlace de asistencia mientras se ve el botón de la portada.
const coverRsvp = document.querySelector(".cover-rsvp");
if (coverRsvp && "IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => header.classList.toggle("at-cover", entry.isIntersecting), {
    rootMargin: "-60px 0px 0px",
  }).observe(coverRsvp);
}

// AbortSignal.timeout no existe antes de iOS 16. Sin esta alternativa, esos móviles no podrían confirmar.
function limite(ms) {
  if (AbortSignal.timeout) return AbortSignal.timeout(ms);
  const control = new AbortController();
  setTimeout(() => control.abort(), ms);
  return control.signal;
}

const countdown = document.querySelector("#cuenta");
const countdownFallback = document.querySelector("#cuenta-fallback");
const ceremony = Date.parse(document.querySelector(".hero-details time").dateTime);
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
const phoneConfirmation = document.getElementById("confirmacion-telefono");
const patxiPhone = document.querySelector('#contacto-patxi a[href^="tel:"]');
if (patxiPhone) {
  for (const link of document.querySelectorAll('a[href="#contacto-patxi"]')) link.href = patxiPhone.href;
}
if (phoneConfirmation && !new URLSearchParams(location.search).has("ensayo") &&
    (!window.BODA_CONFIG?.publica || !window.BODA_CONFIG?.receptor || !window.crypto?.subtle)) {
  form.hidden = true;
  phoneConfirmation.hidden = false;
}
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

// Borrador: vive solo en esta pestaña y se borra al terminar. El ensayo usa su propia clave.
const draftKey = "batres.borrador" + (new URLSearchParams(location.search).has("ensayo") ? ".ensayo" : "");

function clearDraft() {
  try { sessionStorage.removeItem(draftKey); } catch {}
}

function saveDraft() {
  const values = {};
  // Se recorre form.elements porque FormData omite los campos de los pasos ocultos.
  for (const field of fields) {
    if (!field.name) continue;
    if (field.type === "checkbox") {
      if (field.checked) values[field.name] = true;
    } else if (field.type === "radio") {
      if (field.checked) values[field.name] = field.value;
    } else if (field.value) values[field.name] = field.value;
  }
  if (!Object.keys(values).length) return clearDraft();
  // El identificador acompaña al borrador para que un reintento tras recargar no duplique la respuesta.
  try { sessionStorage.setItem(draftKey, JSON.stringify({ values, step, submission })); } catch {}
}

function restoreDraft() {
  try {
    const draft = JSON.parse(sessionStorage.getItem(draftKey));
    if (!draft?.values) return;
    for (const field of fields) {
      const value = draft.values[field.name];
      if (!field.name || value === undefined) continue;
      if (field.type === "checkbox") field.checked = value === true;
      else if (field.type === "radio") field.checked = field.value === value;
      else field.value = value;
    }
    document.querySelector("#message-field").open = Boolean(fields.comentarios.value);
    submission = draft.submission;
    const attending = fields.asistencia.value === "si";
    const ready = fields.nombre.value.trim().length >= 2 && fields.asistencia.value &&
      (!attending || !fields.con_acompanante.checked || fields.acompanante.value.trim().length >= 2);
    if (ready && (draft.step === 3 || (draft.step === 2 && attending))) step = draft.step;
  } catch {
    clearDraft();
  }
}

// También cubre el final del ensayo, que no pasa por el envío normal.
new MutationObserver(() => {
  if (!success.hidden) clearDraft();
}).observe(success, { attributes: true, attributeFilter: ["hidden"] });

// Comprueba la disponibilidad al acercarse al formulario. No envía datos de invitados.
const serviceNotice = document.getElementById("servicio-confirmaciones");
async function checkFormService() {
  const {receptor, publica} = window.BODA_CONFIG ?? {};
  if (!serviceNotice || !success.hidden || new URLSearchParams(location.search).has("ensayo")) return;
  if (!receptor || !publica) {
    serviceNotice.hidden = false;
    return;
  }
  try {
    const status = await fetch(new URL("/estado", receptor), {
      credentials: "omit", cache: "no-store",
      signal: limite(6000),
    });
    serviceNotice.hidden = !success.hidden || (status.ok && (await status.json()).ok === true);
  } catch {
    serviceNotice.hidden = !success.hidden;
  }
}
if (serviceNotice && "IntersectionObserver" in window) {
  const serviceObserver = new IntersectionObserver(entries => {
    if (entries.some(item => item.isIntersecting)) {
      serviceObserver.disconnect();
      checkFormService();
    }
  }, {rootMargin: "240px"});
  serviceObserver.observe(form);
  window.addEventListener("online",checkFormService);
}

function renderRsvp() {
  const attending = fields.asistencia.value === "si";
  const declined = fields.asistencia.value === "no";
  const withGuest = attending && fields.con_acompanante.checked;
  const reviewing = step === 3;
  const shownStep = reviewing && declined ? 2 : step;
  const total = declined ? 2 : 3;

  document.querySelector("#step-count").textContent = document.documentElement.lang==="en" ? `Step ${shownStep} of ${total}` : `Paso ${shownStep} de ${total}`;
  stepTitle.textContent = reviewing ? tr("Revisa tu respuesta") : step === 2 ? tr("Transporte y menú") : tr("Tu asistencia");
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
    person.querySelector("legend").textContent = name || (prefix ? tr("Tu acompañante") : tr("Tus preferencias"));
    const ownBuses = !prefix || fields.acompanante_mismos_autobuses.value === "no";
    for (const question of person.querySelectorAll("[data-guest-bus]")) question.hidden = question.disabled = !ownBuses;
    const hour = person.querySelector("[data-return-time]");
    hour.hidden = hour.disabled = !ownBuses || fields[prefix + "necesita_vuelta"].value !== "si";
  }

  document.querySelector("#privacy-note").hidden = step !== 1;
  const showComments = step === 2 || (step === 1 && declined);
  document.querySelector("#final-fields").hidden = !showComments;
  fields.comentarios.disabled = sending || !showComments;
  review.hidden = !reviewing;
  if (reviewing && !sending) showReview();
  back.hidden = step === 1;
  back.disabled = sending;
  submit.disabled = sending;
  submit.textContent = sending ? tr("Enviando…") : reviewing ? tr("Enviar respuesta") : step === 2 || declined ? tr("Revisar respuesta") : tr("Continuar");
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
    nombre: fields.nombre.value.trim().length < 2 ? tr("Escribe tu nombre y apellidos.") : "",
    asistencia: fields.asistencia.value ? "" : tr("Elige si podrás venir."),
    acompanante: fields.asistencia.value === "si" && fields.con_acompanante.checked &&
      fields.acompanante.value.trim().length < 2 ? tr("Escribe el nombre y apellidos de tu acompañante.") : "",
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
  saveDraft();
});
form.addEventListener("change", (event) => {
  saveDraft();
  if (event.target.name.endsWith("necesita_vuelta") || event.target.name === "acompanante_mismos_autobuses") renderRsvp();
  if (["asistencia", "con_acompanante"].includes(event.target.name)) {
    setFieldError("acompanante", "");
    renderRsvp();
  }
});

function goToStep(nextStep) {
  step = nextStep;
  saveDraft();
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
  const busIda = attending && fields.bus_ida.value === "si";
  const busVuelta = attending && fields.necesita_vuelta.value === "si" ? fields.bus_vuelta.value : null;
  const sameBuses = withGuest && fields.acompanante_mismos_autobuses.value === "si";
  return {
    nombre: fields.nombre.value.trim(),
    asistencia: attending,
    acompanante: withGuest ? fields.acompanante.value.trim() : null,
    bus_ida: busIda,
    bus_vuelta: busVuelta,
    alergias: attending ? fields.alergias.value.trim() || null : null,
    acompanante_bus_ida: sameBuses ? busIda : withGuest ? fields.acompanante_bus_ida.value === "si" : null,
    acompanante_bus_vuelta: sameBuses ? busVuelta : withGuest && fields.acompanante_necesita_vuelta.value === "si" ? fields.acompanante_bus_vuelta.value : null,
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
      const outward = response[prefix + "bus_ida"] ? tr("Ida desde Atocha a las 11:45") : tr("Ida por cuenta propia");
      const hour = response[prefix + "bus_vuelta"];
      const returnTrip = hour ? tr("Vuelta en autobús a las ") + hour : tr("Vuelta por cuenta propia");
      if (reviewing) {
        const allergies = response[prefix + "alergias"];
        for (const line of [outward, returnTrip, allergies && tr("Alergias o intolerancias · ") + allergies].filter(Boolean)) {
          const item = document.createElement("span");
          item.textContent = line;
          trips.append(item);
        }
      } else {
        trips.textContent = outward + " · " + returnTrip;
      }
    } else {
      trips.textContent = tr("No podré asistir");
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
  message.textContent = response.comentarios ? tr("Tu mensaje · ") + response.comentarios : "";
}

let lastReceipt;
function showReceipt(response) {
  lastReceipt=response;
  document.querySelector("#rsvp-success-copy").textContent = response.asistencia
    ? tr("Hemos guardado tu confirmación. ¡Nos vemos en el castillo!")
    : tr("Hemos guardado tu respuesta. Te echaremos de menos ese día.");
  const receipt = document.querySelector("#rsvp-receipt");
  receipt.hidden = !response.asistencia;
  if (response.asistencia) fillReceipt(receipt, response);
  form.hidden = true;
  success.hidden = false;
  if(document.activeElement?.id!=="language")success.focus();
}

async function cifrarRespuesta(respuesta,publica){
  const texto=new TextEncoder();
  const base64=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes)));
  const rsa=await crypto.subtle.importKey("spki",Uint8Array.from(atob(publica),c=>c.charCodeAt(0)),{name:"RSA-OAEP",hash:"SHA-256"},false,["encrypt"]);
  const clave=await crypto.subtle.generateKey({name:"AES-GCM",length:256},true,["encrypt"]);
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const body=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:texto.encode(respuesta.id)},clave,texto.encode(JSON.stringify(respuesta)));
  const key=await crypto.subtle.encrypt({name:"RSA-OAEP"},rsa,await crypto.subtle.exportKey("raw",clave));
  return {id:respuesta.id,iv:base64(iv),key:base64(key),body:base64(body)};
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

  const { receptor, publica } = window.BODA_CONFIG ?? {};
  if (!receptor || !publica) {
    showSendError(tr("Ahora mismo no se puede enviar la respuesta."));
    return;
  }

  const respuesta = responseFromForm();
  const snapshot = JSON.stringify(respuesta);
  sending = true;
  renderRsvp();
  form.setAttribute("aria-busy", "true");
  try {
    if (submission?.snapshot !== snapshot) submission = { snapshot, id: responseId() };
    saveDraft();
    const sobre = await cifrarRespuesta({ ...respuesta, id: submission.id }, publica);
    const result = await fetch(new URL("/confirmar", receptor), {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      credentials: "omit",
      body: JSON.stringify(sobre),
      signal: limite(18000),
    });
    const ack = await result.json();
    if (!result.ok || ack.ok !== true || ack.id !== submission.id || ack.ensayo) throw new Error("No guardado");
    if (serviceNotice) serviceNotice.hidden = true;
    showReceipt(respuesta);
    submission = undefined;
  } catch {
    showSendError(tr("No hemos podido confirmar el envío. Tus datos siguen aquí. Puedes volver a intentarlo."));
  } finally {
    sending = false;
    form.removeAttribute("aria-busy");
    renderRsvp();
    if (!errorBox.hidden) submit.focus();
  }
});

document.querySelector("#nueva-confirmacion").addEventListener("click", () => {
  lastReceipt=undefined;
  form.reset();
  document.querySelector("#message-field").open = false;
  step = 1;
  success.hidden = true;
  form.hidden = false;
  goToStep(1);
  fields.nombre.focus();
});

restoreDraft();
renderRsvp();

document.addEventListener("invitationlanguage",()=>{
  menuToggle.setAttribute("aria-label",tr(menuToggle.getAttribute("aria-expanded")==="true"?"Cerrar menú":"Abrir menú"));
  renderRsvp();
  if(!success.hidden && lastReceipt)showReceipt(lastReceipt);
  if(form.querySelector('[aria-invalid="true"]'))validateAttendance();
  if(!errorBox.hidden)errorBox.textContent=tr("No hemos podido confirmar el envío. Tus datos siguen aquí. Puedes volver a intentarlo.");
});

function prepareIbanCopy() {
  const button = document.querySelector("[data-iban-copy]");
  const number = document.querySelector("[data-iban-number]");
  if (!button || !number) return;

  const label = button.querySelector("span");
  const feedback = document.querySelector(".iban-feedback");
  document.addEventListener("invitationlanguage",()=>{ label.textContent=tr("Copiar IBAN"); feedback.textContent=""; });
  let reset;
  let copying = false;

  function copyWithSelection(value) {
    const field = document.createElement("textarea");
    field.value = value;
    field.readOnly = true;
    field.className = "sr-only";
    field.style.position = "fixed";
    document.body.append(field);
    try {
      field.focus({ preventScroll: true });
      field.select();
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      field.remove();
      button.focus({ preventScroll: true });
    }
  }

  button.hidden = false;
  button.addEventListener("click", async () => {
    if (copying) return;
    copying = true;
    clearTimeout(reset);
    let copied = false;
    const value = number.textContent.replace(/\s+/g, "");

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
        copied = true;
      }
    } catch {
      // The selection fallback also works on local previews served over HTTP.
    }

    if (!copied) copied = copyWithSelection(value);
    button.toggleAttribute("data-copied", copied);
    label.textContent = copied ? tr("Copiado") : tr("Copiar IBAN");
    feedback.classList.toggle("sr-only", copied);
    feedback.textContent = copied
      ? tr("Número de cuenta copiado.")
      : tr("Selecciona el IBAN y cópialo manualmente.");
    copying = false;

    if (copied) {
      reset = setTimeout(() => {
        button.removeAttribute("data-copied");
        label.textContent = tr("Copiar IBAN");
        feedback.textContent = "";
      }, 2400);
    }
  });
}


prepareIbanCopy();
})();
