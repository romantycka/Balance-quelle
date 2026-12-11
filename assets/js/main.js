// Navigation (mobil), Scroll-Zustand des Headers, Scroll-Reveal

const header = document.querySelector(".site-header");
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".main-nav");

toggle?.addEventListener("click", () => {
  nav.classList.toggle("open");
  document.body.classList.toggle("nav-open");
});

nav?.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    nav.classList.remove("open");
    document.body.classList.remove("nav-open");
  })
);

const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 10);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Videa na pozadí: zpomalené přehrávání (stejně jako na původním webu)
document.querySelectorAll("video[data-rate]").forEach((v) => {
  v.playbackRate = parseFloat(v.dataset.rate);
});

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Parallax: prvky s data-parallax se při scrollu posouvají různou rychlostí
const parallaxEls = document.querySelectorAll("[data-parallax]");
if (parallaxEls.length && !reducedMotion) {
  let ticking = false;
  const update = () => {
    const y = window.scrollY;
    parallaxEls.forEach((el) => {
      el.style.transform = `translateY(${y * parseFloat(el.dataset.parallax)}px)`;
    });
    ticking = false;
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    },
    { passive: true }
  );
}

// 3D náklon obrázku: při scrollu se pomalu „převaluje", myš ho naklání k sobě
const tilt = document.querySelector("[data-tilt]");
if (tilt && !reducedMotion) {
  let hover = false;
  const fromScroll = () => {
    if (hover) return;
    const r = tilt.getBoundingClientRect();
    // -1 (prvek dole ve viewportu) … 1 (nahoře)
    const p = Math.max(-1, Math.min(1, 1 - (r.top + r.height / 2) / (window.innerHeight / 2)));
    tilt.style.setProperty("--rx", `${p * -10}deg`);
    tilt.style.setProperty("--ry", `${p * 14}deg`);
  };
  window.addEventListener("scroll", () => requestAnimationFrame(fromScroll), { passive: true });
  fromScroll();
  tilt.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    hover = true;
    const r = tilt.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    tilt.style.setProperty("--ry", `${(x - 0.5) * 22}deg`);
    tilt.style.setProperty("--rx", `${(0.5 - y) * 16}deg`);
    tilt.style.setProperty("--gx", `${x * 100}%`);
    tilt.style.setProperty("--gy", `${y * 100}%`);
  });
  tilt.addEventListener("pointerleave", () => {
    hover = false;
    fromScroll();
  });
}

// Odkrývaná patička: pojistka pro případ, že je vyšší než viewport
const footer = document.querySelector(".site-footer");
const checkFooter = () =>
  footer?.classList.toggle("static", footer.offsetHeight > window.innerHeight * 0.9);
window.addEventListener("resize", checkFooter);
checkFooter();

const observer = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        observer.unobserve(e.target);
      }
    }
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// Kontaktformular: öffnet das E-Mail-Programm mit den eingegebenen Daten
const form = document.querySelector(".contact-form");
form?.addEventListener("submit", (e) => {
  e.preventDefault();
  const d = new FormData(form);
  const subject = encodeURIComponent(
    `Nachricht von ${d.get("vorname")} ${d.get("nachname")}`.trim()
  );
  const body = encodeURIComponent(
    `${d.get("bericht")}\n\n${d.get("vorname")} ${d.get("nachname")}\n${d.get("email")}`
  );
  window.location.href = `mailto:aranka.pilates@web.de?subject=${subject}&body=${body}`;
});

// Mapa: iframe Google Maps se vloží až po kliknutí na „Karte laden" (DSGVO)
document.querySelector(".map-consent button")?.addEventListener("click", (e) => {
  const box = e.currentTarget.closest(".map-consent");
  const iframe = document.createElement("iframe");
  iframe.src = box.dataset.mapSrc;
  iframe.title = "Karte – Balance Quelle, Ahornallee 36, 86899 Landsberg am Lech";
  iframe.allowFullscreen = true;
  box.replaceWith(iframe);
});
