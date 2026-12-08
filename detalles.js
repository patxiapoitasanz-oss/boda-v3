function prepareIbanCopy() {
  const button = document.querySelector("[data-iban-copy]");
  const number = document.querySelector("[data-iban-number]");
  if (!button || !number) return;

  const label = button.querySelector("span");
  const feedback = document.querySelector(".iban-feedback");
  const initialLabel = label.textContent;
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
    label.textContent = copied ? "Copiado" : initialLabel;
    feedback.classList.toggle("sr-only", copied);
    feedback.textContent = copied
      ? "Número de cuenta copiado."
      : "Selecciona el IBAN y cópialo manualmente.";
    copying = false;

    if (copied) {
      reset = setTimeout(() => {
        button.removeAttribute("data-copied");
        label.textContent = initialLabel;
        feedback.textContent = "";
      }, 2400);
    }
  });
}

function prepareArtworkMotion() {
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const artwork = [...document.querySelectorAll("[data-illustration]")];
  const playing = new Map();

  function stop(visual) {
    clearTimeout(playing.get(visual)?.timeout);
    visual.classList.remove("is-playing");
    playing.delete(visual);
  }

  async function play(visual) {
    if (preference.matches || playing.has(visual)) return;

    const activity = {};
    playing.set(visual, activity);
    const images = visual.matches("img") ? [visual] : [...visual.querySelectorAll("img")];
    try {
      await Promise.all(images.map(image => image.decode()));
    } catch {
      if (playing.get(visual) === activity) stop(visual);
      return;
    }
    if (playing.get(visual) !== activity) return;

    visual.classList.add("is-playing");
    activity.timeout = setTimeout(() => stop(visual), 1400);
  }

  if ("IntersectionObserver" in window) {
    const margin = Math.round(window.innerHeight * .15);
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting || entry.intersectionRatio < .52 || preference.matches) continue;
        observer.unobserve(entry.target);
        play(entry.target);
      }
    }, { threshold: .52, rootMargin: "0px 0px -" + margin + "px 0px" });
    artwork.forEach(visual => observer.observe(visual));
  }

  for (const visual of artwork) {
    const trigger = visual.closest("a") ?? visual;
    trigger.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse") play(visual);
    });
    if (trigger !== visual) trigger.addEventListener("focusin", () => play(visual));
  }
  preference.addEventListener("change", () => {
    if (preference.matches) playing.forEach((_, visual) => stop(visual));
  });
}

prepareIbanCopy();
prepareArtworkMotion();
