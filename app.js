/* ==========================================================================
   yash. — lively 3-theme runtime & hydration
   reads everything from window.SITE_CONFIG (config.js)
   ========================================================================== */

(() => {
  const cfg = window.SITE_CONFIG;
  if (!cfg) return;

  const THEMES = ["paper", "pop", "dusk"];

  const TINT_PALETTES = {
    paper: {
      hero: "#FAF4E6",
      about: "#F6E8D5",
      services: "#E5F2E9",
      clients: "#F8EBCC",
      projects: "#EAE5F6",
      whyWebsite: "#E6EEF7",
      why: "#E2F0F1",
      contact: "#F6E6DD"
    },
    pop: {
      hero: "#FFE2DB",
      about: "#D8F4E4",
      services: "#DBE9FF",
      clients: "#FFE6D1",
      projects: "#E8DFFF",
      whyWebsite: "#DCE9FF",
      why: "#D5F1EC",
      contact: "#F0DFFF"
    },
    dusk: {
      hero: "#14151C",
      about: "#191622",
      services: "#121C1A",
      clients: "#1D1914",
      projects: "#171525",
      whyWebsite: "#141923",
      why: "#121B21",
      contact: "#1B151C"
    }
  };

  const state = {
    theme: "paper",
    currentSection: "hero",
    lang: "en",
    enquiryTypeId: (cfg.enquiries && cfg.enquiries.types && cfg.enquiries.types[0] && cfg.enquiries.types[0].id) || "website",
    replyMethod: "WhatsApp",
    lightboxItem: null,
    lightboxShotIndex: 0,
    nicheFilter: "all",
    trackIndex: 0,
    isPlaying: false,
    deckOpen: false
  };

  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  let toastTimer = null;
  function showToast(text = "copied.") {
    const toast = $("pixel-toast");
    if (!toast) return;
    toast.textContent = text;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 1700);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      showToast("copied.");
    } catch {
      showToast("copy failed");
    }
  }

  function getWhatsAppDigits() {
    const rawWa = (cfg.contact && cfg.contact.whatsappNumber) || "";
    const waDigits = rawWa.replace(/\D/g, "");
    if (!/X/i.test(rawWa) && waDigits.length >= 10) return waDigits;

    const rawPhone = (cfg.contact && cfg.contact.phoneDisplay) || "";
    const phoneDigits = rawPhone.replace(/\D/g, "");
    if (phoneDigits.length >= 10) return phoneDigits;

    return "";
  }

  function isPlaceholderWhatsApp() {
    return getWhatsAppDigits().length < 10;
  }

  function buildWhatsAppUrl(messageText) {
    const target = getWhatsAppDigits() || "910000000000";
    return `https://wa.me/${target}?text=${encodeURIComponent(messageText)}`;
  }

  /* ---------- 0. 3-Theme Manager ---------- */
  let redrawAmbientCanvas = null;

  function applyTheme(themeName, persist = false) {
    const t = THEMES.includes(themeName) ? themeName : "paper";
    state.theme = t;
    document.documentElement.setAttribute("data-theme", t);
    const lbl = $("theme-label");
    if (lbl) lbl.textContent = t;

    const palette = TINT_PALETTES[t] || TINT_PALETTES.paper;
    const tintHex = palette[state.currentSection] || palette.hero;
    document.documentElement.style.setProperty("--paper-dynamic", tintHex);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", tintHex);

    if (persist) {
      localStorage.setItem("yash_theme", t);
      showToast(`theme: ${t}`);
    }

    if (typeof redrawAmbientCanvas === "function") {
      redrawAmbientCanvas();
    }
  }

  function initTheme() {
    const saved = localStorage.getItem("yash_theme");
    const fallback = (cfg.identity && cfg.identity.defaultTheme) || "paper";
    const initial = THEMES.includes(saved) ? saved : (THEMES.includes(fallback) ? fallback : "paper");
    applyTheme(initial, false);

    const btn = $("theme-toggle-btn");
    if (btn) {
      btn.addEventListener("click", () => {
        const nextIdx = (THEMES.indexOf(state.theme) + 1) % THEMES.length;
        applyTheme(THEMES[nextIdx], true);
      });
    }
  }

  /* ---------- 1. Google-Assistant Style Border Waves + Silky Fluid "yash." Reveal ---------- */
  function runOpeningAnimation() {
    const curtain = $("intro-curtain");
    const waveCanvas = $("intro-wave-canvas");
    const typedEl = $("intro-typed");
    const dotEl = $("intro-dot");
    const cursorEl = curtain ? curtain.querySelector(".pixel-cursor") : null;
    const prismBar = $("intro-prism-bar");
    const fullBrand = (cfg.identity && cfg.identity.brandMark) || "yash.";
    const hasDot = fullBrand.endsWith(".");
    const stem = hasDot ? fullBrand.slice(0, -1) : fullBrand;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const enabled = !(cfg.identity && cfg.identity.showOpeningAnimation === false);
    const seen = sessionStorage.getItem("yash_intro_seen_v8") === "1";

    let rafId = null;
    let resizeHandler = null;

    const stopWaves = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (resizeHandler) {
        window.removeEventListener("resize", resizeHandler);
        resizeHandler = null;
      }
    };

    const finish = () => {
      document.body.classList.add("is-ready");
      if (curtain) curtain.classList.add("is-done");
      sessionStorage.setItem("yash_intro_seen_v8", "1");
      setTimeout(stopWaves, 800);
    };

    if (!curtain || !typedEl || !enabled || reduced || seen) {
      if (curtain) curtain.style.display = "none";
      document.body.classList.add("is-ready");
      return;
    }

    if (waveCanvas && waveCanvas.getContext) {
      const ctx = waveCanvas.getContext("2d");
      let vw = window.innerWidth;
      let vh = window.innerHeight;

      const resizeWaves = () => {
        vw = window.innerWidth;
        vh = window.innerHeight;
        const dpr = vw < 768 ? 1 : Math.min(window.devicePixelRatio || 1, 2);
        waveCanvas.width = Math.floor(vw * dpr);
        waveCanvas.height = Math.floor(vh * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resizeWaves();
      resizeHandler = resizeWaves;
      window.addEventListener("resize", resizeHandler, { passive: true });

      const layers = [
        { rgb: "224,90,71",  f1: 0.0062, f2: 0.0115, s1: 1.35, s2: 0.95, seed: 0.4,  baseRatio: 0.56, ampRatio: 0.34 },
        { rgb: "46,92,230",  f1: 0.0054, f2: 0.0102, s1: -1.15, s2: 1.25, seed: 2.3, baseRatio: 0.50, ampRatio: 0.38 },
        { rgb: "43,138,99",  f1: 0.0071, f2: 0.0091, s1: 1.05, s2: -1.40, seed: 4.1, baseRatio: 0.46, ampRatio: 0.36 },
        { rgb: "244,180,0",  f1: 0.0049, f2: 0.0124, s1: -0.95, s2: -1.10, seed: 5.7, baseRatio: 0.42, ampRatio: 0.32 }
      ];

      const drawFilledBorderSwell = (edge, reach, swellScale, t, layer, peakAlpha) => {
        const isTopBottom = edge === "top" || edge === "bottom";
        const span = isTopBottom ? vw : vh;
        const step = vw < 768 ? 18 : 14;
        const baseDepth = reach * layer.baseRatio * swellScale;
        const amp = reach * layer.ampRatio * swellScale;
        const rimAlpha = (peakAlpha * swellScale).toFixed(3);
        const midAlpha = (peakAlpha * 0.36 * swellScale).toFixed(3);

        let grad;
        if (edge === "top") grad = ctx.createLinearGradient(0, 0, 0, reach);
        else if (edge === "bottom") grad = ctx.createLinearGradient(0, vh, 0, vh - reach);
        else if (edge === "left") grad = ctx.createLinearGradient(0, 0, reach, 0);
        else grad = ctx.createLinearGradient(vw, 0, vw - reach, 0);

        grad.addColorStop(0, `rgba(${layer.rgb},${rimAlpha})`);
        grad.addColorStop(0.45, `rgba(${layer.rgb},${midAlpha})`);
        grad.addColorStop(1, `rgba(${layer.rgb},0)`);

        ctx.beginPath();
        if (edge === "top") {
          ctx.moveTo(0, 0);
          for (let i = 0; i <= span + step; i += step) {
            const x = Math.min(i, span);
            const w = Math.sin(x * layer.f1 + t * layer.s1 + layer.seed) * 0.62 +
                      Math.cos(x * layer.f2 + t * layer.s2 + layer.seed * 1.4) * 0.38;
            const depth = Math.max(8, baseDepth + w * amp);
            ctx.lineTo(x, depth);
          }
          ctx.lineTo(span, 0);
        } else if (edge === "bottom") {
          ctx.moveTo(0, vh);
          for (let i = 0; i <= span + step; i += step) {
            const x = Math.min(i, span);
            const w = Math.sin(x * layer.f1 - t * layer.s1 + layer.seed + 1.2) * 0.62 +
                      Math.cos(x * layer.f2 + t * layer.s2 + layer.seed * 0.9) * 0.38;
            const depth = Math.max(8, baseDepth + w * amp);
            ctx.lineTo(x, vh - depth);
          }
          ctx.lineTo(span, vh);
        } else if (edge === "left") {
          ctx.moveTo(0, 0);
          for (let i = 0; i <= span + step; i += step) {
            const y = Math.min(i, span);
            const w = Math.sin(y * layer.f1 + t * layer.s2 + layer.seed + 2.5) * 0.62 +
                      Math.cos(y * layer.f2 - t * layer.s1 + layer.seed) * 0.38;
            const depth = Math.max(8, baseDepth + w * amp);
            ctx.lineTo(depth, y);
          }
          ctx.lineTo(0, span);
        } else {
          ctx.moveTo(vw, 0);
          for (let i = 0; i <= span + step; i += step) {
            const y = Math.min(i, span);
            const w = Math.sin(y * layer.f1 - t * layer.s2 + layer.seed + 3.8) * 0.62 +
                      Math.cos(y * layer.f2 + t * layer.s1 + layer.seed * 1.1) * 0.38;
            const depth = Math.max(8, baseDepth + w * amp);
            ctx.lineTo(vw - depth, y);
          }
          ctx.lineTo(vw, span);
        }

        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
      };

      const startTime = performance.now();
      const renderWaves = (now) => {
        const ms = now - startTime;
        const t = ms * 0.0014;
        // Smooth easeOut bloom from 0 to 1 over first 750ms
        const rawP = Math.min(1, ms / 750);
        const swellScale = 1 - Math.pow(1 - rawP, 3);

        ctx.clearRect(0, 0, vw, vh);
        const isDusk = document.documentElement.getAttribute("data-theme") === "dusk";
        const isMob = vw < 768;
        const reachH = isMob ? 56 : 88;
        const reachV = isMob ? 46 : 82;
        const alphaBase = isDusk ? 0.34 : 0.25;

        layers.forEach((layer, idx) => {
          const edgeAlpha = alphaBase - idx * 0.02;
          drawFilledBorderSwell("top", reachH, swellScale, t, layer, edgeAlpha);
          drawFilledBorderSwell("bottom", reachH, swellScale, t, layer, edgeAlpha);
          drawFilledBorderSwell("left", reachV, swellScale, t, layer, edgeAlpha * 0.9);
          drawFilledBorderSwell("right", reachV, swellScale, t, layer, edgeAlpha * 0.9);
        });

        rafId = requestAnimationFrame(renderWaves);
      };
      rafId = requestAnimationFrame(renderWaves);
    }

    const timers = [];
    const schedule = (fn, ms) => { timers.push(setTimeout(fn, ms)); };

    const skip = () => {
      timers.forEach(clearTimeout);
      typedEl.innerHTML = Array.from(stem).map((ch) => `<span class="intro-char">${escapeHtml(ch)}</span>`).join("");
      if (dotEl && hasDot) {
        dotEl.textContent = ".";
        dotEl.classList.add("is-visible");
      }
      if (cursorEl) cursorEl.classList.add("is-hidden");
      if (prismBar) prismBar.classList.add("is-lit");
      finish();
    };
    curtain.addEventListener("click", skip, { once: true });

    typedEl.textContent = "";
    let elapsed = 320;
    for (let i = 0; i < stem.length; i++) {
      const ch = stem[i];
      schedule(() => {
        const span = document.createElement("span");
        span.className = "intro-char";
        span.textContent = ch;
        typedEl.appendChild(span);
      }, elapsed);
      elapsed += 165;
    }

    elapsed += 190;
    if (hasDot && dotEl) {
      schedule(() => {
        dotEl.textContent = ".";
        dotEl.classList.add("is-visible");
      }, elapsed);
    }

    schedule(() => {
      if (cursorEl) cursorEl.classList.add("is-hidden");
      if (prismBar) prismBar.classList.add("is-lit");
    }, elapsed + 210);
    schedule(finish, elapsed + 1160);
  }

  /* ---------- 2. Scroll-Morphing Pixel Polygons & Dynamic Background Tints ---------- */
  function initScrollVisuals() {
    const progressBar = $("scroll-progress");
    const canvas = $("bg-pixel-canvas");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const sections = document.querySelectorAll("section[data-tint]");
    if ("IntersectionObserver" in window && sections.length) {
      const tintObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const key = entry.target.getAttribute("data-tint");
              if (key) {
                state.currentSection = key;
                const palette = TINT_PALETTES[state.theme] || TINT_PALETTES.paper;
                if (palette[key]) {
                  document.documentElement.style.setProperty("--paper-dynamic", palette[key]);
                }
              }
            }
          });
        },
        { threshold: 0.30 }
      );
      sections.forEach((s) => tintObs.observe(s));
    }

    const THEME_SHAPE_COLORS = {
      paper: [
        "rgba(224, 90, 71, 0.24)",
        "rgba(46, 92, 230, 0.22)",
        "rgba(43, 138, 99, 0.22)",
        "rgba(224, 159, 36, 0.26)",
        "rgba(122, 90, 248, 0.22)"
      ],
      pop: [
        "rgba(230, 57, 70, 0.34)",
        "rgba(21, 128, 61, 0.32)",
        "rgba(37, 99, 235, 0.32)",
        "rgba(124, 58, 237, 0.32)",
        "rgba(234, 140, 18, 0.34)"
      ],
      dusk: [
        "rgba(255, 118, 98, 0.28)",
        "rgba(109, 147, 255, 0.28)",
        "rgba(72, 199, 142, 0.26)",
        "rgba(246, 185, 64, 0.28)",
        "rgba(166, 139, 255, 0.28)"
      ]
    };

    const shapes = Array.from({ length: 14 }, (_, i) => {
      const band = i % 2 === 0 ? ((i * 19 + 3) % 10) / 100 + 0.02 : 0.88 + ((i * 17 + 2) % 9) / 100;
      return {
        nx: band,
        ny: ((i * 53 + 9) % 86) / 100 + 0.07,
        radius: 10 + (i % 3) * 4,
        speed: 0.25 + (i % 4) * 0.16,
        colorIdx: i % 5,
        phase: i * 0.7
      };
    });

    const plotPixelLine = (ctx, x0, y0, x1, y1, step) => {
      const dist = Math.hypot(x1 - x0, y1 - y0);
      const count = Math.max(1, Math.ceil(dist / step));
      for (let k = 0; k <= count; k++) {
        const t = k / count;
        const px = Math.round((x0 + (x1 - x0) * t) / step) * step;
        const py = Math.round((y0 + (y1 - y0) * t) / step) * step;
        ctx.fillRect(px, py, step, step);
      }
    };

    const drawPixelPolygon = (ctx, cx, cy, r, sides, rot, step) => {
      if (sides >= 12) {
        // Hollow stepped pixel circle
        const pts = 18;
        for (let i = 0; i < pts; i++) {
          const a = (i / pts) * Math.PI * 2;
          const px = Math.round((cx + Math.cos(a) * r) / step) * step;
          const py = Math.round((cy + Math.sin(a) * r) / step) * step;
          ctx.fillRect(px, py, step, step);
        }
        return;
      }
      const verts = [];
      for (let i = 0; i < sides; i++) {
        const a = rot + (i / sides) * Math.PI * 2;
        verts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      for (let i = 0; i < sides; i++) {
        const [x0, y0] = verts[i];
        const [x1, y1] = verts[(i + 1) % sides];
        plotPixelLine(ctx, x0, y0, x1, y1, step);
      }
    };

    let ctx = null;
    let lastDrawnY = -999;
    const drawPixels = () => {
      if (!ctx || !canvas) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const isNarrow = w < 768;
      const scrollY = window.scrollY || 0;
      lastDrawnY = scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - h);
      const scrollRatio = Math.min(1, Math.max(0, scrollY / maxScroll));

      // Morph across scroll: square(4) -> triangle(3) -> pentagon(5) -> hexagon(6) -> circle(12)
      const stageSeq = [4, 3, 5, 6, 12];
      const stageIdx = Math.min(4, Math.floor(scrollRatio * 4.99));
      const sides = stageSeq[stageIdx];

      const palette = THEME_SHAPE_COLORS[state.theme] || THEME_SHAPE_COLORS.paper;
      ctx.clearRect(0, 0, w, h);

      shapes.forEach((s, idx) => {
        if (isNarrow && idx % 2 === 1) return;
        const cx = isNarrow
          ? (idx % 4 === 0 ? 18 : w - 18) + Math.sin(scrollRatio * 4 + s.phase) * 6
          : s.nx * w + Math.sin(scrollRatio * 5 + s.phase) * 18;
        const cy = (((s.ny * h - scrollY * s.speed * 0.14) % (h + 70)) + (h + 70)) % (h + 70) - 35;
        const cIdx = (s.colorIdx + stageIdx) % palette.length;
        ctx.fillStyle = palette[cIdx];

        const rot = -Math.PI / 2 + scrollRatio * 2.2 + idx * 0.4;
        drawPixelPolygon(ctx, cx, cy, isNarrow ? Math.min(10, s.radius) : s.radius, sides, rot, 4);
      });
    };

    redrawAmbientCanvas = drawPixels;

    if (canvas && !reduced) {
      ctx = canvas.getContext("2d");
      const resize = () => {
        const dpr = window.innerWidth < 768 ? 1 : Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(window.innerWidth * dpr);
        canvas.height = Math.floor(window.innerHeight * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawPixels();
      };
      resize();
      window.addEventListener("resize", resize, { passive: true });
    }

    let ticking = false;
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, h.scrollTop / max)) : 0;
      if (progressBar) progressBar.style.transform = `scaleX(${ratio})`;

      if (ctx && !ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          const curY = window.scrollY || 0;
          if (Math.abs(curY - lastDrawnY) >= 8) {
            drawPixels();
          }
          ticking = false;
        });
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- 3. Live IST Clock & Mobile Nav ---------- */
  function startClock() {
    const el = $("live-clock");
    const mobEl = $("mobile-clock");
    const tz = (cfg.identity && cfg.identity.timezone) || "Asia/Kolkata";
    const fmt = new Intl.DateTimeFormat("en-IN", {
      timeZone: tz,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
    const update = () => {
      const str = `IST ${fmt.format(new Date())}`;
      if (el) el.textContent = str;
      if (mobEl) mobEl.textContent = str;
    };
    update();
    setInterval(update, 30000);
  }

  function initMobileNav() {
    const toggle = $("menu-toggle");
    const drawer = $("mobile-nav");
    if (!toggle || !drawer) return;

    toggle.addEventListener("click", () => {
      const isOpen = !drawer.hidden;
      drawer.hidden = isOpen;
      toggle.setAttribute("aria-expanded", String(!isOpen));
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        drawer.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- 4. Hydrate Identity, Hero & About ---------- */
  function hydrateIdentityAndHero() {
    const id = cfg.identity || {};
    const contact = cfg.contact || {};
    const hero = cfg.hero || {};

    document.title = `${id.brandMark || "yash."} — ${id.fullName || "Yash Nahata"}`;
    $("brand-mark").textContent = id.brandMark || "yash.";
    $("footer-brand").textContent = id.brandMark || "yash.";
    $("footer-copy").textContent = `${(id.fullName || "Yash Nahata").toLowerCase()} — ${new Date().getFullYear()}`;

    const avail = id.availabilityText || "open for work";
    const showAvail = id.showAvailability !== false;
    const statusPill = $("header-status");
    const mobStatus = $("mobile-status");
    if (statusPill) {
      statusPill.hidden = !showAvail;
      $("header-status-text").textContent = avail;
    }
    if (mobStatus) {
      mobStatus.hidden = !showAvail;
      $("mobile-status-text").textContent = avail;
    }

    $("hero-role").textContent = id.roleLine || "";
    $("hero-location").textContent = id.location || "";
    $("hero-headline").textContent = hero.headline || "";
    $("hero-subtext").textContent = hero.subtext || "";
    $("hero-primary-label").textContent = hero.primaryCta || "get in touch";
    $("hero-secondary-label").textContent = hero.secondaryCta || "see my work";

    const emailBtn = $("hero-copy-email");
    const emailLabel = $("hero-email-label");
    if (contact.email) {
      emailLabel.textContent = contact.email;
      emailBtn.addEventListener("click", () => copyText(contact.email));
    } else if (emailBtn) {
      emailBtn.hidden = true;
    }
  }

  function getAppLogoSvg(id) {
    const logos = {
      github: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>`,
      letterboxd: `<svg viewBox="0 0 36 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="#FF8000"/><circle cx="18" cy="8" r="6" fill="#00E054"/><circle cx="28" cy="8" r="6" fill="#40BCF4"/><circle cx="13" cy="8" r="2.2" fill="#171614" opacity="0.22"/><circle cx="23" cy="8" r="2.2" fill="#171614" opacity="0.22"/></svg>`,
      strava: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.4 3L4 15.6h3.8l2.6-5.2 2.6 5.2h3.8L10.4 3z" fill="#FC4C02"/><path d="M15.6 15.6L13.7 12h-2.5l4.4 9 4.4-9h-2.5l-1.9 3.6z" fill="#F99D75"/></svg>`,
      duolingo: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4l3 2.5C9.2 6 10.6 5.7 12 5.7s2.8.3 4 .8L19 4v4.2c1.2 1.4 2 3.3 2 5.4C21 18.4 17 21.5 12 21.5S3 18.4 3 13.6c0-2.1.8-4 2-5.4V4z" fill="#58CC02"/><circle cx="8.6" cy="12.2" r="3.1" fill="#FFFFFF"/><circle cx="15.4" cy="12.2" r="3.1" fill="#FFFFFF"/><circle cx="9.1" cy="12.3" r="1.4" fill="#171614"/><circle cx="14.9" cy="12.3" r="1.4" fill="#171614"/><path d="M10.2 15.3L12 18l1.8-2.7c-.6-.4-1.2-.5-1.8-.5s-1.2.1-1.8.5z" fill="#FFC800"/></svg>`,
      chess: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="3.6" fill="#81B64C"/><path d="M8.5 12.2c0-1 .8-1.7 1.8-1.7h3.4c1 0 1.8.7 1.8 1.7 0 .7-.4 1.3-1 1.6l1.7 4.4H7.8l1.7-4.4c-.6-.3-1-.9-1-1.6z" fill="#81B64C"/><rect x="6" y="18.6" width="12" height="2.6" rx="1" fill="#5D8C32"/></svg>`,
      steam: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M15.6 7.4a3.2 3.2 0 10-3.15 3.77l-2.3 3.32a2.55 2.55 0 00-1.92.2L2.4 12.3l-.5 2.15 4.76 1.97a2.56 2.56 0 004.74-.5l3.35-2.37a3.2 3.2 0 00.85-6.15zm-4.12 8.75a1.55 1.55 0 11-1.45-2.1l1.02.42a1.15 1.15 0 10.92 2.1l-.49-.42zm4.12-3.95a2.1 2.1 0 110-4.2 2.1 2.1 0 010 4.2z" fill="var(--paper-elevated)"/><circle cx="15.6" cy="10.1" r="1.25" fill="#66C0F4"/></svg>`,
      geoguessr: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="14" r="6.5" fill="none" stroke="currentColor" stroke-width="1.6" opacity="0.45"/><ellipse cx="12" cy="14" rx="3.2" ry="6.5" fill="none" stroke="currentColor" stroke-width="1.3" opacity="0.45"/><path d="M12 2.5c-3.1 0-5.5 2.3-5.5 5.3 0 3.7 5.5 9.2 5.5 9.2s5.5-5.5 5.5-9.2c0-3-2.4-5.3-5.5-5.3z" fill="#E12D39"/><circle cx="12" cy="7.8" r="2.1" fill="#FFFDF9"/></svg>`
    };
    return logos[id] || logos.github;
  }

  function hydrateAbout() {
    const sec = $("about");
    const about = cfg.about;
    const id = cfg.identity || {};
    if (!about || about.enabled === false) {
      if (sec) sec.hidden = true;
      return;
    }

    $("about-title").textContent = about.title || "about";
    $("about-caption").textContent = about.caption || "yash nahata";

    const pfp = $("about-pfp");
    if (pfp && id.profileImage) pfp.src = id.profileImage;

    $("about-paragraphs").innerHTML = (about.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join("");
    $("focus-label").textContent = about.focusLabel || "things i actually work with";
    $("focus-list").innerHTML = (about.focus || []).map((t) => `<span class="tool-chip">${escapeHtml(t)}</span>`).join("");

    const profBlock = $("profiles-block");
    const profiles = (about.profiles || []).filter((p) => p.url);
    if (!profiles.length) {
      if (profBlock) profBlock.hidden = true;
      return;
    }
    $("profiles-label").textContent = about.profilesLabel || "find me around";
    $("puzzle-grid").innerHTML = profiles
      .map(
        (p) => `
      <a href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer"
         class="puzzle-piece ${escapeHtml(p.slot || "")}"
         style="--piece-color:${escapeHtml(p.color || "#171614")}"
         aria-label="${escapeHtml(p.name)} (${escapeHtml(p.handle || "")})"
         title="${escapeHtml(p.name)}${p.handle ? ` · ${escapeHtml(p.handle)}` : ""}">
        ${getAppLogoSvg(p.id)}
        <span class="puzzle-piece-text">
          <span class="puzzle-piece-label">${escapeHtml(p.name)}</span>
          ${p.handle ? `<span class="puzzle-piece-sub">${escapeHtml(p.handle)}</span>` : ""}
        </span>
      </a>`
      )
      .join("");
  }

  /* ---------- 5. Decluttered What I Do + Visual Skills Demo Studio + Modals ---------- */
  function hydrateWhatIDo() {
    const sec = $("what-i-do");
    const data = cfg.whatIDo;
    const visibleItems = (data && data.items ? data.items : []).filter((i) => i.visible !== false);

    if (!data || data.enabled === false || visibleItems.length === 0) {
      if (sec) sec.hidden = true;
      return;
    }

    $("whatido-title").textContent = data.title || "what i do";
    $("whatido-subtitle").textContent = data.subtitle || "";
    $("services-trigger-btn").textContent = data.triggerBtn || "explore my 5 skills";

    $("skills-compact-list").innerHTML = visibleItems
      .map(
        (item, idx) => `
      <button type="button" class="skill-row-btn" data-open-skill-idx="${idx}">
        <span class="skill-row-idx">${escapeHtml(item.index || "")}</span>
        <span class="skill-row-title">${escapeHtml(item.title)}</span>
        <span class="skill-row-tag">${escapeHtml(item.tag || item.short || "")}</span>
        <span class="skill-row-cue">visuals -&gt;</span>
      </button>`
      )
      .join("");

    initServicesDemoStudio(data, visibleItems);
    initNichesModal();
  }

  function initServicesDemoStudio(data, items) {
    const modal = $("services-modal");
    $("services-modal-title").textContent = data.modalTitle || "what i do";
    $("services-modal-sub").textContent = data.modalSubtitle || "";

    let activeIdx = 0;

    const buildGalleryHtml = (gallery, siteFilter = "all") => {
      const shots = siteFilter === "all" ? gallery : gallery.filter((g) => g.site === siteFilter);
      const list = shots.length ? shots : gallery;
      const current = list[0];
      const sites = Array.from(new Set(gallery.map((g) => g.site).filter(Boolean)));
      const showFilter = sites.length > 1;

      const filterBar = showFilter
        ? `<div class="demo-site-pills">
            <button type="button" class="filter-btn ${siteFilter === "all" ? "active" : ""}" data-site-filter="all">all (${gallery.length})</button>
            ${sites.map((s) => `<button type="button" class="filter-btn ${siteFilter === s ? "active" : ""}" data-site-filter="${escapeHtml(s)}">${escapeHtml(s)}</button>`).join("")}
          </div>`
        : "";

      const thumbs = list
        .map(
          (shot, i) => `
        <button type="button" class="demo-thumb-item ${i === 0 ? "active" : ""}" data-gallery-idx="${i}">
          <img src="${escapeHtml(shot.src)}" alt="${escapeHtml(shot.title)}" loading="lazy" decoding="async">
          <span>${escapeHtml(shot.site || shot.tag || "preview")}</span>
        </button>`
        )
        .join("");

      return {
        list,
        html: `
          ${filterBar}
          <div class="demo-visual-hero">
            <div class="demo-visual-bar">
              <div style="display:flex;align-items:center;gap:8px;">
                <div class="demo-dots"><i></i><i></i><i></i></div>
                <span class="mono-meta" id="demo-hero-site">${escapeHtml(current.site || "live example")}</span>
                <span class="pixel-tag pixel-tag-emerald" id="demo-hero-tag">${escapeHtml(current.tag || "visual")}</span>
              </div>
              <a href="${escapeHtml(current.url || "#")}" target="_blank" rel="noopener noreferrer" class="pixel-micro" id="demo-hero-visit" ${current.url ? "" : "hidden"}>visit site ↗</a>
            </div>
            <div class="demo-visual-frame">
              <img id="demo-hero-img" src="${escapeHtml(current.src)}" alt="${escapeHtml(current.title)}">
            </div>
            <div class="demo-visual-caption">
              <span id="demo-hero-title">${escapeHtml(current.title)}</span>
              <span class="mono-meta" id="demo-hero-counter">1 / ${list.length}</span>
            </div>
          </div>
          <div class="demo-thumb-strip">${thumbs}</div>`
      };
    };

    const wireGalleryEvents = (container, list, onFilterChange) => {
      container.querySelectorAll("[data-gallery-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const i = Number(btn.getAttribute("data-gallery-idx"));
          const shot = list[i];
          if (!shot) return;
          $("demo-hero-img").src = shot.src;
          $("demo-hero-img").alt = shot.title;
          $("demo-hero-site").textContent = shot.site || "live example";
          $("demo-hero-tag").textContent = shot.tag || "visual";
          $("demo-hero-title").textContent = shot.title;
          $("demo-hero-counter").textContent = `${i + 1} / ${list.length}`;
          const visitEl = $("demo-hero-visit");
          if (visitEl) {
            if (shot.url) {
              visitEl.hidden = false;
              visitEl.href = shot.url;
            } else {
              visitEl.hidden = true;
            }
          }
          container.querySelectorAll("[data-gallery-idx]").forEach((x) => x.classList.toggle("active", x === btn));
        });
      });

      if (onFilterChange) {
        container.querySelectorAll("[data-site-filter]").forEach((btn) => {
          btn.addEventListener("click", () => onFilterChange(btn.getAttribute("data-site-filter")));
        });
      }
    };

    const renderDemoStage = (skill, siteFilter = "all") => {
      const stage = $("demo-stage");
      const id = skill.id;
      const gallery = skill.gallery && skill.gallery.length
        ? skill.gallery
        : [{ src: skill.image, title: skill.title, site: "yashnahata.in", tag: "visual", url: "https://yashnahata.in" }];

      if (id === "websites") {
        const { list, html } = buildGalleryHtml(gallery, siteFilter);
        stage.innerHTML = html;
        wireGalleryEvents(stage, list, (nextFilter) => renderDemoStage(skill, nextFilter));
        return;
      }

      const { list, html } = buildGalleryHtml(gallery, "all");

      let interactiveSide = "";
      if (id === "web-ai-bot") {
        interactiveSide = `
          <div class="demo-bot-prompts" style="height:100%;">
            <span class="mono-label">live 9inealpha style bot test</span>
            <button type="button" class="quick-chip" data-bot-q="pricing">💬 Ceramic / PPF prices?</button>
            <button type="button" class="quick-chip" data-bot-q="book">📅 Book a studio slot</button>
            <button type="button" class="quick-chip" data-bot-q="location">📍 Studio location?</button>
            <div class="demo-chat-window" style="margin-top:4px;">
              <div class="demo-chat-head">
                <span>● Site AI Assistant</span>
                <span>24×7</span>
              </div>
              <div class="demo-chat-log" id="demo-chat-log" style="min-height:110px;">
                <div class="chat-msg bot">Tap a visitor question above to test instant AI reply + WhatsApp handoff.</div>
              </div>
            </div>
          </div>`;
      } else if (id === "ai-automations") {
        interactiveSide = `
          <div class="demo-flow-board">
            <div class="demo-bar" style="margin-bottom:8px;">
              <span class="mono-meta">n8n workflow simulation</span>
              <button type="button" class="btn btn-ink" id="run-flow-btn" style="padding:6px 12px;font-size:0.75rem;">▶ run demo</button>
            </div>
            <div class="flow-nodes" style="grid-template-columns:1fr;gap:6px;">
              <div class="flow-node" data-step="0"><strong>1. Website / WA Lead</strong><span>captured cleanly</span></div>
              <div class="flow-node" data-step="1"><strong>2. AI Filter</strong><span>extracts service &amp; lang</span></div>
              <div class="flow-node" data-step="2"><strong>3. Google Sheet Log</strong><span>row saved automatically</span></div>
              <div class="flow-node" data-step="3"><strong>4. Instant Alert</strong><span>pings your WhatsApp</span></div>
            </div>
          </div>`;
      } else if (id === "creative-packaging") {
        interactiveSide = `
          <div class="demo-bot-prompts">
            <span class="mono-label">preview box finish</span>
            <div class="pack-stage" style="min-height:150px;padding:14px;">
              <div class="pack-box-mock" id="pack-box-mock" style="background:#3D5A4C;color:#FBF7EE;width:110px;height:122px;">
                <span class="pixel-micro" style="border-color:currentColor;color:currentColor;">SLEEVE</span>
                <strong style="font-size:0.84rem;line-height:1.2;">CRAFT<br>EDITION</strong>
              </div>
              <div class="pack-tag-mock" style="width:72px;height:105px;">
                <span style="width:7px;height:7px;border-radius:50%;border:1px solid var(--ink);"></span>
                <span style="font-family:var(--font-mono);font-size:0.58rem;text-align:center;">QR TAG</span>
                <span class="pack-seal" id="pack-seal-mock" style="background:#E05A47;"></span>
              </div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="quick-chip" data-pack="sage">🌿 Sage</button>
              <button type="button" class="quick-chip" data-pack="gold">✨ Gold</button>
              <button type="button" class="quick-chip" data-pack="coral">🎨 Pop</button>
            </div>
          </div>`;
      } else {
        interactiveSide = `
          <div class="gbp-card">
            <div class="demo-bar" style="margin-bottom:4px;">
              <span class="mono-meta">maps &amp; local ranking</span>
              <div class="filter-bar">
                <button type="button" class="filter-btn" data-gbp="before">before</button>
                <button type="button" class="filter-btn active" data-gbp="after">after ✓</button>
              </div>
            </div>
            <div id="gbp-card-preview"></div>
          </div>`;
      }

      stage.innerHTML = `<div class="demo-split-visual"><div>${html}</div><div>${interactiveSide}</div></div>`;
      wireGalleryEvents(stage, list, null);

      if (id === "web-ai-bot") {
        const qaMap = {
          pricing: { q: "Ceramic & PPF pricing?", a: "9H Ceramic starts from ₹14,999 with 3-year gloss care. Want the full rate card sent straight to WhatsApp?" },
          book: { q: "Can I book tomorrow 4 PM?", a: "Tomorrow 4:00 PM is free — tap confirm and your pickup request lands directly on Nilesh's WhatsApp." },
          location: { q: "Where is the studio?", a: "Near Rajgurav Colony, Talegaon Dabhade — free pickup & drop up to Chinchwad!" }
        };
        stage.querySelectorAll("[data-bot-q]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const item = qaMap[btn.getAttribute("data-bot-q")];
            const log = $("demo-chat-log");
            log.innerHTML = `<div class="chat-msg user">${escapeHtml(item.q)}</div><div class="chat-msg bot" id="bot-typing">...</div>`;
            setTimeout(() => {
              const tEl = $("bot-typing");
              if (tEl) tEl.textContent = item.a;
              log.scrollTop = log.scrollHeight;
            }, 220);
          });
        });
      } else if (id === "ai-automations") {
        let flowTimers = [];
        $("run-flow-btn").addEventListener("click", () => {
          flowTimers.forEach(clearTimeout);
          flowTimers = [];
          const nodes = stage.querySelectorAll(".flow-node");
          nodes.forEach((n) => n.classList.remove("is-active"));
          nodes.forEach((node, i) => {
            flowTimers.push(setTimeout(() => node.classList.add("is-active"), i * 300));
          });
        });
      } else if (id === "creative-packaging") {
        const themes = {
          sage: { boxBg: "#3D5A4C", boxFg: "#FBF7EE", sealBg: "#E05A47" },
          gold: { boxBg: "#181920", boxFg: "#F4D06F", sealBg: "#E09F24" },
          coral: { boxBg: "#E05A47", boxFg: "#FFFDF9", sealBg: "#2E5CE6" }
        };
        stage.querySelectorAll("[data-pack]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const t = themes[btn.getAttribute("data-pack")];
            $("pack-box-mock").style.background = t.boxBg;
            $("pack-box-mock").style.color = t.boxFg;
            $("pack-seal-mock").style.background = t.sealBg;
          });
        });
      } else if (id === "gbp-seo") {
        const renderGbp = (mode) => {
          const box = $("gbp-card-preview");
          box.innerHTML = mode === "before"
            ? `<div style="padding-top:8px;"><strong>Unclaimed Listing</strong><p class="mono-meta" style="margin-top:4px;">Page 3 on Maps · 0 website clicks · Missing service photos</p></div>`
            : `<div style="padding-top:8px;"><strong>Top 3 Map Pack · 4.9★</strong><p class="mono-meta" style="margin-top:4px;">Verified services · Direct website + Call + Directions buttons</p></div>`;
        };
        renderGbp("after");
        stage.querySelectorAll("[data-gbp]").forEach((btn) => {
          btn.addEventListener("click", () => {
            renderGbp(btn.getAttribute("data-gbp"));
            stage.querySelectorAll("[data-gbp]").forEach((x) => x.classList.toggle("active", x === btn));
          });
        });
      }
    };

    const renderDemoStudio = () => {
      const skill = items[activeIdx] || items[0];
      $("demo-tabs").innerHTML = items
        .map(
          (item, i) => `
        <button type="button" class="demo-tab-btn ${i === activeIdx ? "active" : ""}" data-demo-tab="${i}" role="tab" aria-selected="${i === activeIdx}">
          <span class="demo-tab-dot" style="background:${escapeHtml(item.colorHex || "#E05A47")}"></span>
          <span>${escapeHtml(item.index)} · ${escapeHtml(item.title)}</span>
        </button>`
        )
        .join("");

      $("demo-tabs").querySelectorAll("[data-demo-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeIdx = Number(btn.getAttribute("data-demo-tab"));
          renderDemoStudio();
        });
      });

      $("demo-footer-art").src = skill.image;
      $("demo-footer-art").alt = skill.imageAlt || skill.title;
      $("demo-footer-title").textContent = skill.title;
      $("demo-footer-summary").textContent = skill.summary;

      $("demo-enquire-btn").onclick = () => {
        closeModal(modal);
        openEnquiryModal(state.lang, skill.enquiryTypeId || "website");
      };

      renderDemoStage(skill);
    };

    const openServicesModal = (startIdx = 0) => {
      activeIdx = Math.max(0, Math.min(items.length - 1, startIdx));
      renderDemoStudio();
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      $("services-close").focus();
    };

    $("open-services-btn").addEventListener("click", () => openServicesModal(0));
    $("skills-compact-list").querySelectorAll("[data-open-skill-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openServicesModal(Number(btn.getAttribute("data-open-skill-idx")) || 0);
      });
    });
    $("services-close").addEventListener("click", () => closeModal(modal));
    $("services-backdrop").addEventListener("click", () => closeModal(modal));
    document.addEventListener("keydown", (e) => {
      if (!modal.hidden && e.key === "Escape") closeModal(modal);
    });
  }

  function closeModal(modalEl) {
    if (!modalEl || modalEl.hidden) return;
    modalEl.hidden = true;
    const anyOpen = ["services-modal", "why-website-modal", "niches-modal", "enquiry-modal", "customer-lightbox"]
      .some((id) => $(id) && !$(id).hidden);
    if (!anyOpen) document.body.style.overflow = "";
  }

  function initNichesModal() {
    const niches = cfg.whoIBuildFor;
    const triggerBtn = $("open-niches-btn");
    const modal = $("niches-modal");
    if (!niches || niches.enabled === false || !niches.items || niches.items.length === 0) {
      if (triggerBtn) triggerBtn.hidden = true;
      return;
    }

    if ($("niches-card-tag")) $("niches-card-tag").textContent = niches.cardTag || "12 business types";
    if ($("niches-card-title")) $("niches-card-title").textContent = niches.title || "industries i build for";
    if ($("niches-card-summary")) $("niches-card-summary").textContent = niches.cardSummary || "";
    $("niches-trigger-btn").textContent = niches.triggerBtn || "browse all 12";
    $("niches-modal-title").textContent = niches.title || "industries i build for";
    $("niches-modal-sub").textContent = niches.subtitle || "";

    const renderGrid = () => {
      const list = state.nicheFilter === "popular"
        ? niches.items.filter((n) => n.popular)
        : niches.items;

      $("niches-grid").innerHTML = list
        .map(
          (n) => `
        <article class="niche-card">
          <div class="niche-art">
            <img src="${escapeHtml(n.image)}" alt="${escapeHtml(n.name)}" loading="lazy" decoding="async">
            ${n.popular ? '<span class="niche-pop-badge">popular</span>' : ""}
          </div>
          <h4 class="niche-title">${escapeHtml(n.name)}</h4>
          <p class="niche-benefit">${escapeHtml(n.benefit)}</p>
          <button type="button" class="niche-action-btn" data-niche-name="${escapeHtml(n.name)}">
            <span>get a site for this</span>
            <span aria-hidden="true">-&gt;</span>
          </button>
        </article>`
        )
        .join("");

      $("niches-grid").querySelectorAll(".niche-action-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const bName = btn.getAttribute("data-niche-name") || "";
          closeModal(modal);
          const noteMap = {
            en: `Looking for a website for ${bName}.`,
            mr: `मला "${bName}" साठी वेबसाइट बनवून हवी आहे.`,
            hi: `मुझे "${bName}" के लिए एक वेबसाइट बनवानी है।`
          };
          openEnquiryModal(state.lang, "website", noteMap[state.lang] || noteMap.en);
        });
      });
    };

    const openNichesModal = () => {
      renderGrid();
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      $("niches-close").focus();
    };

    triggerBtn.addEventListener("click", openNichesModal);
    $("niches-close").addEventListener("click", () => closeModal(modal));
    $("niches-backdrop").addEventListener("click", () => closeModal(modal));

    document.querySelectorAll("[data-niche-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.nicheFilter = btn.getAttribute("data-niche-filter") || "all";
        document.querySelectorAll("[data-niche-filter]").forEach((b) => b.classList.toggle("active", b === btn));
        renderGrid();
      });
    });

    document.addEventListener("keydown", (e) => {
      if (!modal.hidden && e.key === "Escape") closeModal(modal);
    });
  }

  /* ---------- 6. Personal Projects & Clients (Distinct Sections) ---------- */
  function renderShowcaseCards(gridEl, items, badgeFallback, btnScope, isClient) {
    gridEl.innerHTML = items
      .map((item, idx) => {
        const leadImg = item.images && item.images[0] ? item.images[0].src : "";
        const shotCount = item.images ? item.images.length : 0;
        const badgeText = item.badge || item.year || badgeFallback;
        const badgeClass = isClient ? "pixel-tag pixel-tag-marigold" : "pixel-tag pixel-tag-cobalt";
        return `
        <article class="showcase-card reveal-block">
          <button type="button" class="showcase-preview-btn" data-lb-scope="${btnScope}" data-lb-idx="${idx}" aria-label="Inspect screenshots for ${escapeHtml(item.name)}">
            ${leadImg ? `<img src="${escapeHtml(leadImg)}" alt="${escapeHtml(item.name)} preview" decoding="async">` : ""}
            ${shotCount > 0 ? `<span class="shot-pill">${shotCount} ${shotCount === 1 ? "shot" : "shots"} · inspect</span>` : ""}
          </button>

          <div>
            <div class="showcase-meta-top">
              <span class="${badgeClass}">${escapeHtml(badgeText)}</span>
              ${item.location ? `<span class="mono-meta">${escapeHtml(item.location)}</span>` : ""}
              ${item.year ? `<span class="mono-meta">${escapeHtml(item.year)}</span>` : ""}
            </div>
            <h3 class="showcase-name">${escapeHtml(item.name)}</h3>
            <p class="showcase-tagline">${escapeHtml(item.tagline || "")}</p>
            <p class="showcase-summary">${escapeHtml(item.summary || "")}</p>

            <ul class="showcase-features">
              ${(item.features || []).map((f) => `<li><span class="feat-px" aria-hidden="true"></span><span>${escapeHtml(f)}</span></li>`).join("")}
            </ul>

            <div class="showcase-actions">
              ${shotCount > 0 ? `<button type="button" class="btn btn-paper lb-open-btn" data-lb-scope="${btnScope}" data-lb-idx="${idx}">inspect shots</button>` : ""}
              ${item.url ? `<a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-ink">${escapeHtml(item.urlLabel || "visit site")} ↗</a>` : ""}
            </div>
          </div>
        </article>`;
      })
      .join("");

    gridEl.querySelectorAll(`[data-lb-scope="${btnScope}"]`).forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-lb-idx"));
        openLightbox(items[idx]);
      });
    });
  }

  function hydrateProjects() {
    const sec = $("projects");
    const navLink = $("nav-projects");
    const mnavLink = $("mnav-projects");
    const data = cfg.projects;
    const visible = (data && data.items ? data.items : []).filter((p) => p.visible !== false);

    if (!data || data.enabled === false || visible.length === 0) {
      if (sec) sec.hidden = true;
      if (navLink) navLink.hidden = true;
      if (mnavLink) mnavLink.hidden = true;
      return;
    }

    $("projects-title").textContent = data.title || "my projects";
    $("projects-teaser").textContent = data.teaser || data.subtitle || "side builds & experiments — tap to expand";
    $("projects-count").textContent = `${visible.length} ${visible.length === 1 ? "project" : "projects"}`;

    renderShowcaseCards($("projects-grid"), visible, "personal project", "projects", false);

    const acc = $("projects-accordion");
    const btn = $("projects-toggle-btn");
    const drawer = $("projects-drawer");
    const lbl = $("projects-toggle-label");

    const setProjectsOpen = (isOpen) => {
      acc.classList.toggle("is-open", isOpen);
      btn.setAttribute("aria-expanded", String(isOpen));
      drawer.setAttribute("aria-hidden", String(!isOpen));
      lbl.textContent = isOpen ? "close" : "expand";
    };

    setProjectsOpen(Boolean(data.defaultOpen));

    btn.addEventListener("click", () => {
      const next = !acc.classList.contains("is-open");
      setProjectsOpen(next);
    });

    // Auto-expand when jumping via header or mobile "projects" link
    [navLink, mnavLink].forEach((link) => {
      if (!link) return;
      link.addEventListener("click", () => {
        setProjectsOpen(true);
      });
    });
  }

  function hydrateClientsAndReviews() {
    const sec = $("clients");
    const navLink = $("nav-clients");
    const mnavLink = $("mnav-clients");
    const data = cfg.clients || cfg.customers;
    const visible = (data && data.items ? data.items : []).filter((c) => c.visible !== false);

    if (!data || data.enabled === false || visible.length === 0) {
      if (sec) sec.hidden = true;
      if (navLink) navLink.hidden = true;
      if (mnavLink) mnavLink.hidden = true;
      return;
    }

    $("clients-title").textContent = data.title || "clients";
    $("clients-subtitle").textContent = data.subtitle || "";
    renderShowcaseCards($("clients-grid"), visible, "client work", "clients", true);

    const revWrap = $("reviews-wrap");
    const reviews = cfg.reviews;
    if (!reviews || reviews.enabled === false || !reviews.items || reviews.items.length === 0) {
      if (revWrap) revWrap.hidden = true;
      return;
    }

    revWrap.innerHTML = reviews.items
      .map(
        (r) => `
      <blockquote class="review-card reveal-block">
        <div class="review-avatar">
          <img src="${escapeHtml(r.avatar)}" alt="${escapeHtml(r.name)}" loading="lazy" decoding="async">
        </div>
        <div>
          <p class="review-quote">"${escapeHtml(r.quote)}"</p>
          <footer class="review-author">
            <span class="review-name">${escapeHtml(r.name)}</span>
            <span class="mono-meta">${escapeHtml(r.role)}</span>
            ${r.phone ? `<a href="${escapeHtml(r.phoneHref || `tel:${r.phone.replace(/\s+/g, "")}`)}" class="review-phone-link" aria-label="Call ${escapeHtml(r.name)}">📞 ${escapeHtml(r.phone)}</a>` : ""}
          </footer>
        </div>
      </blockquote>`
      )
      .join("");
  }

  /* ---------- 7. Why Your Business Needs A Website & Why Work With Me ---------- */
  function getBenefitPixelIcon(type) {
    const svgs = {
      search: `<svg width="18" height="18" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="3" y="2" width="6" height="2" fill="#2E5CE6"/><rect x="2" y="4" width="2" height="4" fill="#2E5CE6"/><rect x="8" y="4" width="2" height="4" fill="#2E5CE6"/><rect x="3" y="8" width="6" height="2" fill="#2E5CE6"/><rect x="4" y="4" width="4" height="4" fill="#DBE9FF"/><rect x="9" y="9" width="2" height="2" fill="#171614"/><rect x="11" y="11" width="3" height="3" fill="#E05A47"/></svg>`,
      crown: `<svg width="18" height="18" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="2" y="4" width="2" height="6" fill="#E09F24"/><rect x="7" y="3" width="2" height="7" fill="#E09F24"/><rect x="12" y="4" width="2" height="6" fill="#E09F24"/><rect x="4" y="7" width="3" height="3" fill="#F6B940"/><rect x="9" y="7" width="3" height="3" fill="#F6B940"/><rect x="2" y="10" width="12" height="3" fill="#E05A47"/><rect x="7" y="11" width="2" height="1" fill="#FFFDF9"/></svg>`,
      phone24: `<svg width="18" height="18" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="2" y="2" width="4" height="5" fill="#2B8A63"/><rect x="3" y="7" width="6" height="5" fill="#2B8A63"/><rect x="9" y="9" width="5" height="5" fill="#2B8A63"/><rect x="9" y="2" width="5" height="5" fill="#E09F24"/><rect x="11" y="3" width="1" height="3" fill="#171614"/><rect x="10" y="4" width="3" height="1" fill="#171614"/></svg>`,
      rocket: `<svg width="18" height="18" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="7" y="1" width="2" height="3" fill="#E05A47"/><rect x="6" y="4" width="4" height="6" fill="#2E5CE6"/><rect x="7" y="5" width="2" height="2" fill="#FFFDF9"/><rect x="4" y="8" width="2" height="3" fill="#E05A47"/><rect x="10" y="8" width="2" height="3" fill="#E05A47"/><rect x="7" y="11" width="2" height="3" fill="#E09F24"/></svg>`,
      growth: `<svg width="18" height="18" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="2" y="10" width="3" height="4" fill="#2E5CE6"/><rect x="6" y="7" width="3" height="7" fill="#2B8A63"/><rect x="10" y="3" width="3" height="11" fill="#7A5AF8"/><rect x="10" y="1" width="4" height="2" fill="#E09F24"/></svg>`
    };
    return svgs[type] || svgs.search;
  }

  function hydrateWhyWebsite() {
    const triggerBtn = $("open-why-website-btn");
    const modal = $("why-website-modal");
    const data = cfg.whyWebsite;
    if (!data || data.enabled === false || !data.items || data.items.length === 0) {
      if (triggerBtn) triggerBtn.hidden = true;
      return;
    }

    if ($("why-web-card-tag")) $("why-web-card-tag").textContent = data.cardTag || "5 key reasons";
    if ($("why-web-card-title")) $("why-web-card-title").textContent = data.title || "why your business needs a website";
    if ($("why-web-card-summary")) $("why-web-card-summary").textContent = data.cardSummary || "";
    if ($("why-web-trigger-btn")) $("why-web-trigger-btn").textContent = data.triggerBtn || "see why it matters";

    $("why-web-modal-title").textContent = data.title || "why your business needs a website";
    $("why-web-modal-sub").textContent = data.subtitle || "";

    $("benefits-grid").innerHTML = data.items
      .map(
        (item) => `
      <article class="benefit-card" data-accent="${escapeHtml(item.accent || "cobalt")}">
        <div class="benefit-head">
          <div class="why-icon-box">${getBenefitPixelIcon(item.icon)}</div>
          <span class="pixel-index" style="margin-bottom:0;">${escapeHtml(item.index || "")}</span>
        </div>
        <h4 class="why-card-title">${escapeHtml(item.title)}</h4>
        <p class="why-card-desc">${escapeHtml(item.desc)}</p>
      </article>`
      )
      .join("");

    const openWhyWebModal = () => {
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      $("why-web-close").focus();
    };

    triggerBtn.addEventListener("click", openWhyWebModal);
    $("why-web-close").addEventListener("click", () => closeModal(modal));
    $("why-web-backdrop").addEventListener("click", () => closeModal(modal));
    $("why-web-enquire-btn").addEventListener("click", () => {
      closeModal(modal);
      openEnquiryModal(state.lang, "website");
    });
    document.addEventListener("keydown", (e) => {
      if (!modal.hidden && e.key === "Escape") closeModal(modal);
    });
  }

  function getWhyPixelIcon(type) {
    const svgs = {
      bolt: `<svg width="18" height="18" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="7" y="1" width="5" height="2" fill="#E09F24"/><rect x="5" y="3" width="5" height="2" fill="#E09F24"/><rect x="3" y="5" width="9" height="2" fill="#E09F24"/><rect x="7" y="7" width="4" height="2" fill="#E05A47"/><rect x="5" y="9" width="4" height="3" fill="#E05A47"/><rect x="4" y="12" width="2" height="3" fill="#E05A47"/></svg>`,
      phone: `<svg width="18" height="18" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="4" y="1" width="8" height="14" fill="#171614"/><rect x="5" y="3" width="6" height="9" fill="#2E5CE6"/><rect x="7" y="13" width="2" height="1" fill="#FBF7EE"/></svg>`,
      chat: `<svg width="18" height="18" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="2" y="2" width="12" height="9" fill="#2B8A63"/><rect x="4" y="11" width="3" height="3" fill="#2B8A63"/><rect x="5" y="6" width="2" height="2" fill="#FFFDF8"/><rect x="8" y="6" width="2" height="2" fill="#FFFDF8"/><rect x="11" y="6" width="1" height="2" fill="#FFFDF8"/></svg>`,
      handshake: `<svg width="18" height="18" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="2" y="5" width="5" height="5" fill="#E05A47"/><rect x="9" y="5" width="5" height="5" fill="#E09F24"/><rect x="6" y="7" width="4" height="4" fill="#171614"/><rect x="5" y="11" width="6" height="2" fill="#E05A47"/></svg>`
    };
    return svgs[type] || svgs.bolt;
  }

  function hydrateWhyMe() {
    const sec = $("why-me");
    const data = cfg.whyWorkWithMe;
    if (!data || data.enabled === false || !data.items || data.items.length === 0) {
      if (sec) sec.hidden = true;
      return;
    }

    $("why-title").textContent = data.title || "why work with me";
    $("why-subtitle").textContent = data.subtitle || "";

    $("why-grid").innerHTML = data.items
      .map(
        (item) => `
      <article class="why-card reveal-block" data-accent="${escapeHtml(item.accent || "coral")}">
        <div class="why-icon-box">${getWhyPixelIcon(item.icon)}</div>
        <h3 class="why-card-title">${escapeHtml(item.title)}</h3>
        <p class="why-card-desc">${escapeHtml(item.desc)}</p>
      </article>`
      )
      .join("");
  }

  /* ---------- 8. Shared Screenshot Lightbox ---------- */
  function openLightbox(item) {
    if (!item || !item.images || item.images.length === 0) return;
    state.lightboxItem = item;
    state.lightboxShotIndex = 0;

    $("lb-year").textContent = item.badge || item.year || "";
    $("lb-title").textContent = item.name || "";
    $("lb-location").textContent = item.location || item.tagline || "";
    $("lb-summary").textContent = item.summary || "";
    $("lb-tags").innerHTML = (item.features || []).map((t) => `<span class="working-tag">${escapeHtml(t)}</span>`).join("");

    const visitBtn = $("lb-visit");
    if (item.url) {
      visitBtn.hidden = false;
      visitBtn.href = item.url;
      $("lb-visit-label").textContent = `visit ${item.urlLabel || "site"}`;
    } else {
      visitBtn.hidden = true;
    }

    renderLightboxShot();
    $("customer-lightbox").hidden = false;
    document.body.style.overflow = "hidden";
    $("lb-close").focus();
  }

  function renderLightboxShot() {
    const item = state.lightboxItem;
    if (!item) return;
    const shots = item.images || [];
    const shot = shots[state.lightboxShotIndex] || shots[0];
    if (!shot) return;

    const frame = $("lb-image-frame");
    frame.classList.toggle("is-mobile", shot.type === "mobile");

    const img = $("lb-active-img");
    img.src = shot.src;
    img.alt = `${item.name} — ${shot.caption || "screenshot"}`;

    $("lb-caption").textContent = shot.caption || "";
    $("lb-counter").textContent = `${state.lightboxShotIndex + 1} / ${shots.length}`;

    const thumbs = $("lb-thumbs");
    thumbs.innerHTML = shots
      .map(
        (s, i) => `
      <button type="button" class="lb-thumb-btn ${i === state.lightboxShotIndex ? "active" : ""}" data-shot-idx="${i}" aria-label="View ${escapeHtml(s.caption || `shot ${i + 1}`)}">
        <img src="${escapeHtml(s.src)}" alt="">
      </button>`
      )
      .join("");

    thumbs.querySelectorAll(".lb-thumb-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lightboxShotIndex = Number(btn.getAttribute("data-shot-idx"));
        renderLightboxShot();
      });
    });
  }

  function initLightboxEvents() {
    const lb = $("customer-lightbox");
    $("lb-close").addEventListener("click", () => {
      closeModal(lb);
      state.lightboxItem = null;
    });
    $("lb-backdrop").addEventListener("click", () => {
      closeModal(lb);
      state.lightboxItem = null;
    });

    document.addEventListener("keydown", (e) => {
      if (!state.lightboxItem || lb.hidden) return;
      if (e.key === "Escape") {
        closeModal(lb);
        state.lightboxItem = null;
      }
      if (e.key === "ArrowRight") {
        const len = state.lightboxItem.images.length;
        state.lightboxShotIndex = (state.lightboxShotIndex + 1) % len;
        renderLightboxShot();
      }
      if (e.key === "ArrowLeft") {
        const len = state.lightboxItem.images.length;
        state.lightboxShotIndex = (state.lightboxShotIndex - 1 + len) % len;
        renderLightboxShot();
      }
    });
  }

  /* ---------- 9. Vinyl Disc Music Player + 4-Edge Rainbow Aura ---------- */
  function initMusicPlayer() {
    const music = cfg.music;
    const dock = $("music-dock");
    const headerBtn = $("header-music-btn");
    const audio = $("bg-audio");

    if (!music || music.enabled === false || !music.tracks || music.tracks.length === 0 || !dock || !audio) {
      if (headerBtn) headerBtn.hidden = true;
      return;
    }

    dock.hidden = false;
    const tracks = music.tracks;

    const formatTime = (sec) => {
      if (!isFinite(sec) || sec < 0) return "0:00";
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${m}:${s < 10 ? "0" : ""}${s}`;
    };

    const DEFAULT_WAVE = ["#E05A47", "#E09F24", "#2B8A63", "#2E5CE6", "#7A5AF8", "#F2B84B"];
    const setTrackAuraColors = (track) => {
      const cols = (track && track.aura) || DEFAULT_WAVE;
      const root = document.documentElement.style;
      cols.forEach((c, idx) => {
        if (idx < 6) root.setProperty(`--wave-c${idx + 1}`, c);
      });
    };

    const setPlayUI = (playing) => {
      state.isPlaying = playing;
      dock.classList.toggle("is-playing", playing);
      document.body.classList.toggle("is-music-playing", playing);
      if (headerBtn) headerBtn.classList.toggle("is-playing", playing);
      $("mini-play-label").textContent = playing ? "playing" : "paused";
      $("deck-play").textContent = playing ? "❚❚ pause" : "▶ play";
      if (playing) {
        setTrackAuraColors(tracks[state.trackIndex]);
      } else {
        setTrackAuraColors({ aura: DEFAULT_WAVE });
      }
      syncDockVisibility();
    };

    const syncDockVisibility = () => {
      const showSideTab = state.isPlaying && !state.deckOpen;
      const showAny = state.deckOpen || state.isPlaying;
      dock.hidden = !showAny;
      $("music-deck").hidden = !state.deckOpen;
      $("music-pill-toggle").hidden = !showSideTab;
      $("music-pill-toggle").setAttribute("aria-expanded", String(state.deckOpen));
    };

    const renderTrackPills = () => {
      $("deck-tracks-list").innerHTML = tracks
        .map(
          (t, i) => `
        <button type="button" class="deck-track-pill ${i === state.trackIndex ? "active" : ""}" data-track-i="${i}" title="${escapeHtml(t.title)} — ${escapeHtml(t.artist)}">
          ${escapeHtml(t.shortLabel || t.title)}
        </button>`
        )
        .join("");

      $("deck-tracks-list").querySelectorAll(".deck-track-pill").forEach((b) => {
        b.addEventListener("click", () => {
          loadTrack(Number(b.getAttribute("data-track-i")), true);
        });
      });
    };

    const loadTrack = (idx, autoPlay = false) => {
      state.trackIndex = ((idx % tracks.length) + tracks.length) % tracks.length;
      const t = tracks[state.trackIndex];
      const src = (t.localAudioUrl && t.localAudioUrl.trim()) || t.previewUrl;

      $("mini-vinyl-cover").src = t.cover;
      $("mini-track-title").textContent = t.title;
      $("mini-track-artist").textContent = t.artist;

      $("deck-cover-img").src = t.cover;
      $("deck-track-title").textContent = t.title;
      $("deck-track-artist").textContent = t.artist;
      $("deck-album-tag").textContent = t.album;
      $("music-deck").classList.toggle("is-prism", Boolean(t.prismMode));
      setTrackAuraColors(t);

      if (audio.getAttribute("data-src") !== src) {
        audio.src = src;
        audio.setAttribute("data-src", src);
        $("deck-seek").value = 0;
        $("deck-time-cur").textContent = "0:00";
      }

      renderTrackPills();

      if (autoPlay) {
        audio.play().then(() => setPlayUI(true)).catch(() => setPlayUI(false));
      } else {
        setPlayUI(false);
      }
    };

    const toggleDeck = (forceOpen = null) => {
      state.deckOpen = forceOpen !== null ? forceOpen : !state.deckOpen;
      syncDockVisibility();
    };

    const togglePlay = () => {
      if (state.isPlaying) {
        audio.pause();
        setPlayUI(false);
      } else {
        audio.play().then(() => setPlayUI(true)).catch(() => showToast("tap play again"));
      }
    };

    $("music-pill-toggle").addEventListener("click", () => toggleDeck(true));
    $("deck-collapse-btn").addEventListener("click", () => toggleDeck(false));
    if (headerBtn) headerBtn.addEventListener("click", () => toggleDeck());

    $("deck-play").addEventListener("click", togglePlay);
    $("deck-prev").addEventListener("click", () => loadTrack(state.trackIndex - 1, true));
    $("deck-next").addEventListener("click", () => loadTrack(state.trackIndex + 1, true));

    audio.addEventListener("loadedmetadata", () => {
      $("deck-time-dur").textContent = formatTime(audio.duration);
    });

    audio.addEventListener("timeupdate", () => {
      if (!audio.duration) return;
      const pct = (audio.currentTime / audio.duration) * 100;
      $("deck-seek").value = String(Math.round(pct));
      $("deck-time-cur").textContent = formatTime(audio.currentTime);
      $("deck-time-dur").textContent = formatTime(audio.duration);
    });

    audio.addEventListener("ended", () => {
      loadTrack(state.trackIndex + 1, true);
    });

    $("deck-seek").addEventListener("input", (e) => {
      if (!audio.duration) return;
      audio.currentTime = (Number(e.target.value) / 100) * audio.duration;
    });

    loadTrack(0, false);
  }

  /* ---------- 10. Reach Out & Action-Triggered Enquiry Modal ---------- */
  function hydrateContactSection() {
    const contact = cfg.contact || {};
    const enq = cfg.enquiries || {};

    $("contact-title").textContent = enq.sectionTitle || "reach out";
    $("contact-subtitle").textContent = enq.sectionSubtitle || "";
    $("quick-title").textContent = enq.quickTitle || "quick whatsapp enquiries";
    $("launcher-title").textContent = enq.modalTriggerTitle || "send an enquiry";
    $("launcher-sub").textContent = enq.modalTriggerSub || "";
    $("launcher-btn-text").textContent = enq.modalTriggerBtn || "open enquiry form";

    const phoneStr = contact.phoneDisplay || "+91 00000 00000";
    const emailStr = contact.email || "yashnahata933@gmail.com";
    $("contact-phone-display").textContent = phoneStr;
    $("contact-email-display").textContent = emailStr;

    const waStarter = (enq.types && enq.types[0] && enq.types[0].quickMessages && enq.types[0].quickMessages.en) || "Hi Yash!";
    const waLink = $("direct-wa-link");
    if (waLink) waLink.href = buildWhatsAppUrl(waStarter);

    const emailLink = $("direct-email-link");
    const gmailLink = $("direct-gmail-link");
    if (emailLink) emailLink.href = `mailto:${emailStr}`;
    if (gmailLink) gmailLink.href = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(emailStr)}`;

    $("copy-phone-btn").addEventListener("click", () => copyText(phoneStr));
    $("copy-email-btn").addEventListener("click", () => copyText(emailStr));

    const socials = (contact.socials || []).filter((s) => s.url && s.url.trim() !== "");
    const socialsRow = $("socials-row");
    if (socials.length > 0 && socialsRow) {
      socialsRow.hidden = false;
      $("socials-links").innerHTML = socials
        .map((s) => `<a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer" class="social-link">${escapeHtml(s.label)} ↗</a>`)
        .join("");
    }

    renderQuickChips();
  }

  function renderQuickChips() {
    const types = (cfg.enquiries && cfg.enquiries.types) || [];
    $("quick-chips").innerHTML = types
      .map((t) => {
        const label = (t.labels && t.labels[state.lang]) || t.id;
        const msg = (t.quickMessages && t.quickMessages[state.lang]) || "";
        return `
        <a href="${escapeHtml(buildWhatsAppUrl(msg))}" target="_blank" rel="noopener noreferrer" class="quick-chip">
          <span>${escapeHtml(label)}</span>
          <span aria-hidden="true">↗</span>
        </a>`;
      })
      .join("");
  }

  function renderFormTypeChips() {
    const types = (cfg.enquiries && cfg.enquiries.types) || [];
    $("form-type-chips").innerHTML = types
      .map((t) => {
        const label = (t.labels && t.labels[state.lang]) || t.id;
        const active = t.id === state.enquiryTypeId ? "active" : "";
        return `<button type="button" class="type-chip ${active}" data-type-id="${escapeHtml(t.id)}">${escapeHtml(label)}</button>`;
      })
      .join("");

    $("form-type-chips").querySelectorAll(".type-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.enquiryTypeId = btn.getAttribute("data-type-id") || "website";
        renderFormTypeChips();
        updateMessagePreview();
      });
    });
  }

  function renderReplyToggle() {
    const langDict = cfg.enquiries.languages[state.lang];
    const options = langDict.replyOptions || [
      { value: "WhatsApp", label: "WhatsApp" },
      { value: "Phone Call", label: "Phone Call" }
    ];
    if (!options.some((o) => o.value === state.replyMethod)) {
      state.replyMethod = options[0].value;
    }

    $("reply-toggle").innerHTML = options
      .map(
        (opt) => `
      <button type="button" class="reply-btn ${opt.value === state.replyMethod ? "active" : ""}" data-reply-val="${escapeHtml(opt.value)}">
        ${escapeHtml(opt.label)}
      </button>`
      )
      .join("");

    $("reply-toggle").querySelectorAll(".reply-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.replyMethod = btn.getAttribute("data-reply-val") || options[0].value;
        renderReplyToggle();
        updateMessagePreview();
      });
    });
  }

  function composeCurrentMessage(useFallbackPlaceholders = true) {
    const langDict = cfg.enquiries.languages[state.lang];
    const typeObj = (cfg.enquiries.types || []).find((t) => t.id === state.enquiryTypeId) || cfg.enquiries.types[0];
    const typeLabel = (typeObj && typeObj.labels && typeObj.labels[state.lang]) || "";

    const rawName = ($("input-name").value || "").trim();
    const rawOrg = ($("input-org").value || "").trim();
    const rawNote = ($("input-note").value || "").trim();

    return langDict.buildMessage({
      typeLabel,
      name: rawName || (useFallbackPlaceholders ? "—" : ""),
      org: rawOrg,
      note: rawNote || (useFallbackPlaceholders ? "—" : ""),
      reply: state.replyMethod
    });
  }

  function updateMessagePreview() {
    $("message-preview").textContent = composeCurrentMessage(true);
  }

  function applyFormLanguage(langCode) {
    state.lang = langCode;
    const panel = $("enquiry-panel");
    if (panel) panel.setAttribute("data-lang", langCode);

    const dict = cfg.enquiries.languages[langCode];
    $("form-heading").textContent = dict.formHeading;
    $("form-sub").textContent = dict.formSub;
    $("label-type").textContent = dict.typeLabel;
    $("label-name").textContent = dict.nameLabel;
    $("input-name").placeholder = dict.namePlaceholder;
    $("label-org").textContent = dict.orgLabel;
    $("input-org").placeholder = dict.orgPlaceholder;
    $("label-note").textContent = dict.noteLabel;
    $("input-note").placeholder = dict.notePlaceholder;
    $("label-reply").textContent = dict.replyLabel;
    $("label-preview").textContent = dict.previewLabel;
    $("submit-btn-text").textContent = dict.submitBtn;
    $("copy-btn-text").textContent = dict.copyBtn;

    const hintEl = $("placeholder-hint");
    if (hintEl) {
      if (isPlaceholderWhatsApp()) {
        hintEl.textContent = dict.placeholderPhoneHint || "";
        hintEl.hidden = false;
      } else {
        hintEl.hidden = true;
      }
    }

    $("form-error").hidden = true;
    document.querySelectorAll(".lang-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-lang") === langCode);
    });

    renderFormTypeChips();
    renderReplyToggle();
    renderQuickChips();
    updateMessagePreview();
  }

  function openEnquiryModal(langCode = null, typeId = null, prefillNote = "") {
    const modal = $("enquiry-modal");
    if (typeId) state.enquiryTypeId = typeId;
    if (prefillNote) $("input-note").value = prefillNote;
    applyFormLanguage(langCode || state.lang);

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    setTimeout(() => $("input-name").focus(), 40);
  }

  function initEnquiryModal() {
    hydrateContactSection();

    const modal = $("enquiry-modal");
    $("open-enquiry-btn").addEventListener("click", () => openEnquiryModal(state.lang));
    document.querySelectorAll("[data-open-lang]").forEach((btn) => {
      btn.addEventListener("click", () => openEnquiryModal(btn.getAttribute("data-open-lang")));
    });

    $("enquiry-close").addEventListener("click", () => closeModal(modal));
    $("enquiry-backdrop").addEventListener("click", () => closeModal(modal));
    document.addEventListener("keydown", (e) => {
      if (!modal.hidden && e.key === "Escape") closeModal(modal);
    });

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => applyFormLanguage(btn.getAttribute("data-lang") || "en"));
    });

    ["input-name", "input-org", "input-note"].forEach((id) => {
      $(id).addEventListener("input", () => {
        $("form-error").hidden = true;
        updateMessagePreview();
      });
    });

    $("copy-msg-btn").addEventListener("click", () => copyText(composeCurrentMessage(true)));

    $("enquiry-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const dict = cfg.enquiries.languages[state.lang];
      const nameVal = ($("input-name").value || "").trim();
      const noteVal = ($("input-note").value || "").trim();
      const errEl = $("form-error");

      if (!nameVal) {
        errEl.textContent = dict.validationName;
        errEl.hidden = false;
        $("input-name").focus();
        return;
      }
      if (!noteVal) {
        errEl.textContent = dict.validationNote;
        errEl.hidden = false;
        $("input-note").focus();
        return;
      }

      errEl.hidden = true;
      window.open(buildWhatsAppUrl(composeCurrentMessage(false)), "_blank", "noopener,noreferrer");
    });

    applyFormLanguage("en");
  }

  /* ---------- 11. Scroll Reveals & Footer Interactive Pixel Canvas ---------- */
  function initRevealObserver() {
    const els = document.querySelectorAll(".reveal-block");
    if (!els.length) return;
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
    );
    els.forEach((el) => observer.observe(el));
  }

  function initFooterPixelCanvas() {
    const footer = $("site-footer");
    const canvas = $("footer-pixel-canvas");
    if (!footer || !canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cellSize = 12;
    const palette = ["224,90,71", "46,92,230", "43,138,99", "224,159,36"];
    const cells = new Map();
    let rafId = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(footer.clientWidth * dpr);
      canvas.height = Math.floor(footer.clientHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const draw = () => {
      ctx.clearRect(0, 0, footer.clientWidth, footer.clientHeight);
      for (const [key, cell] of cells.entries()) {
        cell.alpha -= 0.022;
        if (cell.alpha <= 0) {
          cells.delete(key);
          continue;
        }
        ctx.fillStyle = `rgba(${cell.rgb}, ${cell.alpha.toFixed(3)})`;
        ctx.fillRect(cell.x, cell.y, cellSize - 2, cellSize - 2);
      }
      if (cells.size > 0) rafId = requestAnimationFrame(draw);
      else rafId = null;
    };

    footer.addEventListener("mousemove", (e) => {
      const rect = footer.getBoundingClientRect();
      const gx = Math.floor((e.clientX - rect.left) / cellSize) * cellSize;
      const gy = Math.floor((e.clientY - rect.top) / cellSize) * cellSize;
      const idx = Math.abs(gx / cellSize + gy / cellSize) % palette.length;
      cells.set(`${gx},${gy}`, { x: gx, y: gy, alpha: 0.34, rgb: palette[idx] });
      if (!rafId) rafId = requestAnimationFrame(draw);
    });
  }

  /* ---------- Boot ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    hydrateIdentityAndHero();
    hydrateAbout();
    hydrateWhatIDo();
    hydrateClientsAndReviews();
    hydrateProjects();
    hydrateWhyWebsite();
    hydrateWhyMe();
    initLightboxEvents();
    initMusicPlayer();
    initEnquiryModal();
    initMobileNav();
    startClock();
    initScrollVisuals();
    initRevealObserver();
    initFooterPixelCanvas();
    runOpeningAnimation();
  });
})();
