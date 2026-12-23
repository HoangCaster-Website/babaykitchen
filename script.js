const navToggle = document.querySelector("[data-nav-toggle]");
const nav = document.querySelector("[data-nav]");
const header = document.querySelector("[data-header]");
const year = document.querySelector("[data-year]");
const navLinks = Array.from(document.querySelectorAll(".site-nav a"));
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if (window.lucide) {
  window.lucide.createIcons();
}

if (year) {
  year.textContent = new Date().getFullYear();
}

function closeNav() {
  document.body.classList.remove("nav-open");
  nav?.classList.remove("is-open");
  navToggle?.setAttribute("aria-expanded", "false");
}

navToggle?.addEventListener("click", () => {
  const isOpen = navToggle.getAttribute("aria-expanded") === "true";
  document.body.classList.toggle("nav-open", !isOpen);
  nav?.classList.toggle("is-open", !isOpen);
  navToggle.setAttribute("aria-expanded", String(!isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener("click", closeNav);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeNav();
  }
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  },
  {
    rootMargin: `-${header?.offsetHeight || 74}px 0px -62% 0px`,
    threshold: 0.08,
  },
);

sections.forEach((section) => observer.observe(section));

// Keep the contact bar out of the way while the hero's own actions are visible.
const mobileActions = document.querySelector(".mobile-actions");
const hero = document.querySelector(".hero");
if (hero && mobileActions) {
  const heroObserver = new IntersectionObserver(
    ([entry]) => mobileActions.classList.toggle("is-visible", !entry.isIntersecting),
    { rootMargin: `-${header?.offsetHeight || 70}px 0px 0px` },
  );
  heroObserver.observe(hero);
}

/* =========================================================
   Christmas Effects: Fairy Lights, Canvas Snowfall & Sparkles
   ========================================================= */
(function initChristmasEffects() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const xmasToggle = document.querySelector("[data-xmas-toggle]");
  const strand = document.querySelector("[data-xmas-strand]");
  const canvas = document.getElementById("snow-canvas");
  const ctx = canvas?.getContext("2d");

  let xmasEnabled = !reducedMotion;
  try {
    const saved = sessionStorage.getItem("bbk-xmas-enabled");
    if (saved === "false") {
      xmasEnabled = false;
    }
  } catch {
    // ignore storage errors
  }

  function applyXmasState() {
    document.body.classList.toggle("xmas-paused", !xmasEnabled);
    if (xmasToggle) {
      xmasToggle.setAttribute("aria-pressed", String(xmasEnabled));
    }
  }

  // 1. Twinkling fairy light strand
  function buildLightStrand() {
    if (!strand) return;
    const colors = ["c-red", "c-gold", "c-green", "c-ice"];
    const count = Math.max(12, Math.min(44, Math.floor(window.innerWidth / 46)));
    strand.innerHTML = "";
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const li = document.createElement("li");
      li.className = `xmas-bulb ${colors[i % colors.length]}`;
      li.style.setProperty("--dur", `${(1.6 + (i % 5) * 0.35).toFixed(2)}s`);
      li.style.setProperty("--delay", `${((i % 7) * 0.28).toFixed(2)}s`);
      fragment.appendChild(li);
    }
    strand.appendChild(fragment);
  }

  buildLightStrand();

  // 2. Multi-layer Canvas Snowfall with crystalline flakes & mouse breeze
  let flakes = [];
  let rafId = null;
  let width = 0;
  let height = 0;
  let windTarget = 0;
  let windCurrent = 0;
  let stormBoost = 0;

  function createFlake(randomY = false) {
    const depth = Math.random(); // 0 = far, 1 = near
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -12 - Math.random() * 40,
      r: 1.2 + depth * 3.2,
      speedY: 0.45 + depth * 1.35,
      swayAmp: 0.35 + depth * 0.85,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.008 + Math.random() * 0.015,
      alpha: 0.32 + depth * 0.58,
      isCrystal: depth > 0.72 && Math.random() > 0.55,
      rotation: Math.random() * Math.PI,
      rotSpeed: (Math.random() - 0.5) * 0.018,
    };
  }

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = Math.max(45, Math.min(125, Math.floor((width * height) / 15000)));
    if (flakes.length < targetCount) {
      while (flakes.length < targetCount) {
        flakes.push(createFlake(true));
      }
    } else if (flakes.length > targetCount) {
      flakes = flakes.slice(0, targetCount);
    }
  }

  function drawCrystal(x, y, radius, rotation, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.strokeStyle = `rgba(255, 250, 244, ${alpha})`;
    ctx.lineWidth = 1;
    const arms = 6;
    const armLen = radius * 1.9;
    for (let i = 0; i < arms; i += 1) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -armLen);
      ctx.moveTo(0, -armLen * 0.6);
      ctx.lineTo(armLen * 0.28, -armLen * 0.82);
      ctx.moveTo(0, -armLen * 0.6);
      ctx.lineTo(-armLen * 0.28, -armLen * 0.82);
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderSnow() {
    if (!ctx || !xmasEnabled || document.hidden) {
      rafId = null;
      return;
    }

    ctx.clearRect(0, 0, width, height);
    windCurrent += (windTarget - windCurrent) * 0.03;
    if (stormBoost > 0.01) {
      stormBoost *= 0.985;
    } else {
      stormBoost = 0;
    }

    const speedMult = 1 + stormBoost * 2.4;
    const swirlWind = windCurrent + stormBoost * 2.8;

    for (let i = 0; i < flakes.length; i += 1) {
      const f = flakes[i];
      f.swayPhase += f.swaySpeed * speedMult;
      f.x += Math.sin(f.swayPhase) * f.swayAmp + swirlWind * (0.4 + f.r * 0.18);
      f.y += f.speedY * speedMult;
      f.rotation += f.rotSpeed * speedMult;

      if (f.y > height + 16) {
        flakes[i] = createFlake(false);
        continue;
      }
      if (f.x > width + 16) f.x = -16;
      if (f.x < -16) f.x = width + 16;

      if (f.isCrystal) {
        drawCrystal(f.x, f.y, f.r, f.rotation, f.alpha);
      } else {
        ctx.beginPath();
        ctx.fillStyle = `rgba(255, 252, 247, ${f.alpha})`;
        ctx.shadowColor = "rgba(255, 240, 210, 0.55)";
        ctx.shadowBlur = f.r > 2.6 ? 6 : 0;
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.shadowBlur = 0;
    rafId = window.requestAnimationFrame(renderSnow);
  }

  function startSnow() {
    if (!canvas || !ctx || reducedMotion || !xmasEnabled) return;
    if (!rafId) {
      rafId = window.requestAnimationFrame(renderSnow);
    }
  }

  function stopSnow() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (ctx) {
      ctx.clearRect(0, 0, width, height);
    }
  }

  // 3. Festive click sparkle burst & gift-box confetti celebration
  const sparkleChars = ["❄", "✦", "✧", "❅", "★"];
  function spawnBurst(x, y, count = 6, spread = 38) {
    for (let i = 0; i < count; i += 1) {
      const el = document.createElement("span");
      el.className = "xmas-sparkle";
      el.setAttribute("aria-hidden", "true");
      el.textContent = sparkleChars[i % sparkleChars.length];
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const dist = spread * 0.65 + Math.random() * spread;
      el.style.setProperty("--dx", `${(Math.cos(angle) * dist).toFixed(1)}px`);
      el.style.setProperty("--dy", `${(Math.sin(angle) * dist - 18).toFixed(1)}px`);
      el.style.fontSize = `${(0.75 + Math.random() * 0.65).toFixed(2)}rem`;
      if (i % 3 === 0) el.style.color = "#ff6b6b";
      if (i % 3 === 1) el.style.color = "#ffe0a8";
      if (i % 3 === 2) el.style.color = "#d6f4ff";
      document.body.appendChild(el);
      window.setTimeout(() => el.remove(), 900);
    }
  }

  document.addEventListener("pointerdown", (event) => {
    if (!xmasEnabled || reducedMotion) return;
    spawnBurst(event.clientX, event.clientY, 5, 34);
  });

  // 4. Gentle golden fairy-dust cursor trail
  let lastDustTime = 0;
  const dustColors = ["#ffe0a8", "#fffaf4", "#ffd166", "#bde9ff"];
  window.addEventListener(
    "pointermove",
    (event) => {
      if (width) {
        windTarget = ((event.clientX / width) - 0.5) * 1.4;
      }
      if (!xmasEnabled || reducedMotion || event.pointerType === "touch") return;
      const now = performance.now();
      if (now - lastDustTime < 65) return;
      lastDustTime = now;

      const dust = document.createElement("span");
      dust.className = "xmas-dust";
      dust.setAttribute("aria-hidden", "true");
      dust.textContent = Math.random() > 0.45 ? "✦" : "❄";
      dust.style.left = `${event.clientX + (Math.random() - 0.5) * 10}px`;
      dust.style.top = `${event.clientY + (Math.random() - 0.5) * 10}px`;
      dust.style.setProperty("--dx", `${((Math.random() - 0.5) * 20).toFixed(1)}px`);
      dust.style.setProperty("--dust-c", dustColors[Math.floor(Math.random() * dustColors.length)]);
      document.body.appendChild(dust);
      window.setTimeout(() => dust.remove(), 760);
    },
    { passive: true },
  );

  // 5. Gentle Web Audio Music-Box Christmas Chime (only on explicit user click)
  let audioCtx = null;
  function playFestiveChime(notes = [659.25, 659.25, 659.25, 783.99, 1046.5]) {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioCtx) {
        audioCtx = new AudioContextClass();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      const now = audioCtx.currentTime;
      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.045, now + idx * 0.12 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.12 + 0.45);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.48);
      });
    } catch {
      // ignore audio context restrictions
    }
  }

  // 6. Christmas card and tree
  const giftBtn = document.querySelector("[data-xmas-gift]");
  const treeBtn = document.querySelector("[data-xmas-tree]");
  const greeting = document.getElementById("xmas-greeting");

  if (greeting?.showModal) {
    function openGreeting() {
      greeting.showModal();
      greeting.querySelector(".greeting-card").scrollTop = 0;
      try {
        sessionStorage.setItem("bbk-greeting-seen", "true");
      } catch {
        // The card also works when storage is blocked.
      }
    }

    giftBtn?.addEventListener("click", () => {
      openGreeting();
      playFestiveChime([523.25, 659.25, 783.99, 1046.5]);
    });
    greeting.querySelector(".greeting-close").addEventListener("click", () => greeting.close());
    greeting.addEventListener("click", (event) => {
      if (event.target === greeting) greeting.close();
    });
    greeting.querySelector(".greeting-thanks").addEventListener("click", (event) => {
      const rect = event.currentTarget.getBoundingClientRect();
      greeting.close();
      if (xmasEnabled && !reducedMotion) {
        spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 18, 82);
      }
    });

    // Welcome home-page visitors in December and on New Year's Day in Braunschweig.
    const today = new Intl.DateTimeFormat("en", {
      timeZone: "Europe/Berlin", month: "numeric", day: "numeric",
    }).formatToParts(new Date());
    const month = today.find((part) => part.type === "month").value;
    const day = today.find((part) => part.type === "day").value;
    const festiveSeason = month === "12" || (month === "1" && day === "1");
    if (festiveSeason && (!location.hash || location.hash === "#home")) {
      try {
        if (!sessionStorage.getItem("bbk-greeting-seen")) openGreeting();
      } catch {
        // Without a session preference, leave opening to the gift button.
      }
    }
  }

  treeBtn?.addEventListener("click", (event) => {
    event.stopPropagation();
    const rect = treeBtn.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 22, 95);
    playFestiveChime([659.25, 659.25, 659.25, 783.99, 1046.5]);
    if (xmasEnabled && !reducedMotion) {
      stormBoost = 1;
      // Add extra temporary snow burst flakes
      for (let i = 0; i < 24 && flakes.length < 180; i += 1) {
        flakes.push(createFlake(false));
      }
    }
  });

  // 7. Live Christmas Countdown (Heiligabend – 24. Dezember)
  const countdownEl = document.querySelector("[data-xmas-countdown]");
  if (countdownEl) {
    const daysEl = countdownEl.querySelector("[data-cd-days]");
    const hoursEl = countdownEl.querySelector("[data-cd-hours]");
    const minsEl = countdownEl.querySelector("[data-cd-mins]");
    const secsEl = countdownEl.querySelector("[data-cd-secs]");

    function updateCountdown() {
      const now = new Date();
      const y = now.getFullYear();
      const eve = new Date(y, 11, 24, 0, 0, 0);
      const afterXmas = new Date(y, 11, 27, 0, 0, 0);

      if (now >= eve && now < afterXmas) {
        countdownEl.innerHTML = `<strong style="color:#ffe0a8;font-size:1rem;">🎄 Frohe Weihnachten! ✨</strong>`;
        return;
      }

      const target = now >= afterXmas ? new Date(y + 1, 11, 24, 0, 0, 0) : eve;
      const diff = Math.max(0, target.getTime() - now.getTime());
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);

      if (daysEl) daysEl.textContent = String(days).padStart(2, "0");
      if (hoursEl) hoursEl.textContent = String(hours).padStart(2, "0");
      if (minsEl) minsEl.textContent = String(mins).padStart(2, "0");
      if (secsEl) secsEl.textContent = String(secs).padStart(2, "0");
    }

    updateCountdown();
    window.setInterval(updateCountdown, 1000);
  }

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      buildLightStrand();
      resizeCanvas();
    }, 150);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else if (xmasEnabled) {
      startSnow();
    }
  });

  xmasToggle?.addEventListener("click", () => {
    xmasEnabled = !xmasEnabled;
    try {
      sessionStorage.setItem("bbk-xmas-enabled", String(xmasEnabled));
    } catch {
      // ignore storage errors
    }
    applyXmasState();
    if (xmasEnabled) {
      resizeCanvas();
      startSnow();
    } else {
      stopSnow();
    }
  });

  applyXmasState();
  resizeCanvas();
  startSnow();
})();
