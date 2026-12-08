/* Octo v2 — shared by every page (index.html and trivia.html).
   Helpers, the cursor, smooth wheel scrolling (with a snap hook the home page fills in), reveal on view,
   the pills, the footer's falling Octos, the character clips, and the one rAF loop each page adds to.
   Load after content.js and before the page's own script; the page calls OctoKit.start() at its end. */
(() => {
  "use strict";
  const D = window.OCTO;
  /* Version 1 only sits beside this one on the local server */
  if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) document.querySelectorAll("[data-local-only]").forEach((el) => el.remove());

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const A = (n) => `assets/${n}.webp`;
  const C = (n) => `assets/char/${n}.webp`;
  const HD = (n) => `assets/char/hd/${n}.webp`; /* sharp 600px stills, cropped close, for the wardrobe ring and the footer */
  const CLIP = (c) => `assets/char/clips/octo-${c.startsWith("c-") ? "costume" : "moment"}-${c.slice(2)}.webm`;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const range = (v, a, b) => clamp((v - a) / (b - a));
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const narrow = () => innerWidth < 600;
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const wrapIdx = (n, v) => ((v % n) + n) % n;
  const wrapOff = (n, v) => { let o = wrapIdx(n, v); if (o > n / 2) o -= n; return o; };
  let vh = innerHeight;
  addEventListener("resize", () => { vh = innerHeight; }, { passive: true });
  const inView = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < vh; };
  /* How far through a tall, pinned section the screen is, from 0 to 1 */
  const secP = (el) => { const r = el.getBoundingClientRect(); return { r, p: clamp(-r.top / Math.max(1, r.height - vh)) }; };

  /* Text scramble: letters flicker through random ones of the same kind, then settle */
  const LOW = "abcdefghijklmnopqrstuvwxyz", UP = LOW.toUpperCase(), DIG = "0123456789";
  const pick = (s) => s[Math.floor(Math.random() * s.length)];
  const noise = (ch) => (/[a-z]/.test(ch) ? pick(LOW) : /[A-Z]/.test(ch) ? pick(UP) : /[0-9]/.test(ch) ? pick(DIG) : ch);
  function scrambler(el, text) {
    const chars = [...text];
    let timer = 0;
    const render = (res) => { el.innerHTML = esc(chars.map((c, i) => (res[i] ? c : noise(c))).join("")).replace(/\n/g, "<br />"); };
    render(chars.map(() => true));
    return {
      chars, render,
      play(delay = 0) {
        if (reduced) return;
        clearInterval(timer);
        const t0 = performance.now() + delay;
        const at = chars.map((c, i) => i * 45 + Math.random() * 260);
        timer = setInterval(() => {
          const t = performance.now() - t0;
          if (t < 0) return;
          const res = at.map((x) => t >= x);
          render(res);
          if (res.every(Boolean)) clearInterval(timer);
        }, 50);
      },
    };
  }

  /* ═════════════════ Footer: Octos fall where you move ═════════════════ */
  const foot = $(".foot"), drops = [];
  if (foot) {
    const fall = document.createElement("div");
    fall.className = "foot-fall"; fall.setAttribute("aria-hidden", "true");
    foot.appendChild(fall);
    /* The sharp, close-cropped stills: every wardrobe outfit plus a few happy moments */
    const DROP_POSES = D.hats.map(([img]) => img).concat(["m-hug", "m-play", "m-gift", "m-idea", "m-camera", "m-peek"]);
    let lastDrop = null;
    const spawnDrop = (x, y, push) => {
      if (reduced) return;
      if (drops.length >= 48) drops.shift().el.remove();
      const el = document.createElement("img");
      el.src = HD(DROP_POSES[Math.floor(Math.random() * DROP_POSES.length)]); el.alt = ""; el.className = "drop";
      const size = 64 + Math.random() * 56;
      el.style.width = el.style.height = `${size.toFixed(0)}px`;
      fall.appendChild(el);
      drops.push({ el, x, y, size, vx: push * 0.3 + (Math.random() - 0.5) * 280, vy: -(180 + Math.random() * 340),
        rx: 0, ry: 0, rz: Math.random() * 40 - 20, vrx: (Math.random() - 0.5) * 700, vry: (Math.random() - 0.5) * 900, vrz: (Math.random() - 0.5) * 260 });
    };
    foot.addEventListener("pointermove", (e) => {
      const r = foot.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (!lastDrop) { lastDrop = { x, y }; return; }
      const d = Math.hypot(x - lastDrop.x, y - lastDrop.y);
      if (d > 48) { spawnDrop(x, y, (x - lastDrop.x) * 6); lastDrop = { x, y }; }
    });
    foot.addEventListener("pointerleave", () => { lastDrop = null; });
    foot.addEventListener("pointerdown", (e) => {
      const r = foot.getBoundingClientRect();
      for (let i = 0; i < 4; i++) spawnDrop(e.clientX - r.left, e.clientY - r.top, 0);
    });
  }
  function drawDrops(dt) {
    if (!drops.length) return;
    const H = foot.offsetHeight;
    for (let i = drops.length - 1; i >= 0; i--) {
      const o = drops[i];
      o.vy += 2100 * dt; o.x += o.vx * dt; o.y += o.vy * dt;
      o.rx += o.vrx * dt; o.ry += o.vry * dt; o.rz += o.vrz * dt;
      if (o.y - o.size > H) { o.el.remove(); drops.splice(i, 1); continue; }
      o.el.style.transform = `translate3d(${(o.x - o.size / 2).toFixed(1)}px, ${(o.y - o.size / 2).toFixed(1)}px, 0) perspective(500px) rotateX(${o.rx.toFixed(1)}deg) rotateY(${o.ry.toFixed(1)}deg) rotateZ(${o.rz.toFixed(1)}deg)`;
    }
  }

  /* ═════════════════ Cursor: a small round dot that grows over links ═════════════════ */
  if (fine) {
    const cur = document.createElement("div");
    cur.className = "cursor"; cur.setAttribute("aria-hidden", "true"); cur.innerHTML = "<i></i>";
    document.body.appendChild(cur);
    document.documentElement.classList.add("has-cursor");
    addEventListener("pointermove", (e) => {
      cur.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      cur.classList.add("is-on");
      cur.classList.toggle("is-link", !!e.target.closest("a, button, input, label"));
    }, { passive: true });
    document.addEventListener("pointerleave", () => cur.classList.remove("is-on"));
  }

  /* ═════════════════ Snaps (filled in by the home page) ═════════════════
     A page sets K.snapPoints to a list of scroll positions; in the stretch they cover, one scroll, swipe
     or key press moves to the next one. The default, [0], turns snapping off. */
  const snap = { tween: null, lockUntil: 0 };
  /* Sine in-out: soft start and stop, and a peak speed half that of the cubic curve */
  const easeSnap = (k) => -(Math.cos(Math.PI * k) - 1) / 2;
  const snapTo = (y) => {
    const from = scrollY;
    snap.tween = { from, to: y, t0: performance.now(), dur: clamp((Math.abs(y - from) / vh) * 560, 900, 1400) };
    glide.active = false;
  };
  /* Moves one screen in that direction if we're in the snapping stretch; false when scrolling should be free */
  const snapStep = (dir) => {
    if (reduced) return false;
    const P = K.snapPoints(), last = P[P.length - 1], y = scrollY;
    if (dir > 0 && y < last - 2) { snapTo(P.find((p) => p > y + 2)); return true; }
    if (dir < 0 && y > 2 && y <= last + 2) { snapTo([...P].reverse().find((p) => p < y - 2)); return true; }
    return false;
  };
  /* Swallow the rest of one gesture (a trackpad keeps sending scroll for a moment after the swipe) */
  const swallow = (now) => {
    if (snap.tween || now < snap.lockUntil) { snap.lockUntil = Math.max(snap.lockUntil, now + 200); return true; }
    return false;
  };

  /* ═════════════════ Smooth wheel scrolling ═════════════════
     Wheel input eases toward its target, which keeps the scroll-driven scenes fluid.
     Keyboard, touch and links scroll natively. */
  const glide = { on: fine && !reduced, target: 0, cur: 0, active: false };
  if (glide.on) {
    addEventListener("wheel", (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      const now = performance.now();
      if (swallow(now)) return;
      if (!glide.active && snapStep(Math.sign(e.deltaY))) return;
      if (!glide.active) glide.target = glide.cur = scrollY;
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * vh : e.deltaY;
      const before = glide.target, last = K.snapPoints().at(-1);
      glide.target = clamp(glide.target + dy, 0, document.documentElement.scrollHeight - vh);
      /* Scrolling back up stops at the last snap point first; from there each scroll is one screen again */
      if (!reduced && last > 0 && before > last + 2 && glide.target < last) { glide.target = last; snap.lockUntil = now + 200; }
      glide.active = true;
    }, { passive: false });
    const stop = () => { glide.active = false; };
    addEventListener("keydown", stop);
    addEventListener("pointerdown", stop);
    document.addEventListener("click", (e) => { if (e.target.closest("a[href^='#'], .ring-hat")) stop(); });
  }
  if (!reduced) {
    if (!glide.on) {
      /* Touch: a swipe in the snapping stretch moves one screen */
      let ty = null;
      addEventListener("touchstart", (e) => { ty = e.touches.length === 1 ? e.touches[0].clientY : null; }, { passive: true });
      addEventListener("touchmove", (e) => {
        if (ty === null) return;
        const dy = ty - e.touches[0].clientY, last = K.snapPoints().at(-1);
        const inTop = snap.tween || (dy > 0 ? scrollY < last - 2 : scrollY > 2 && scrollY <= last + 2);
        if (!inTop) return;
        e.preventDefault();
        if (!snap.tween && Math.abs(dy) > 24) { snapStep(Math.sign(dy)); ty = null; }
      }, { passive: false });
      addEventListener("touchend", () => { ty = null; }, { passive: true });
    }
    addEventListener("keydown", (e) => {
      const el = e.target instanceof Element ? e.target : document.body;
      if (e.altKey || e.ctrlKey || e.metaKey || el.closest("input, textarea, select, [contenteditable]")) return;
      const k = e.key;
      if (k === " " && el.closest("button, a, [tabindex]")) return;
      const dir = k === "ArrowDown" || k === "PageDown" || (k === " " && !e.shiftKey) ? 1 : k === "ArrowUp" || k === "PageUp" || (k === " " && e.shiftKey) ? -1 : 0;
      if (!dir) return;
      if (snap.tween) { e.preventDefault(); return; }
      if (snapStep(dir)) e.preventDefault();
    });
  }
  function drawSnap(t) {
    const tw = snap.tween;
    if (!tw) return;
    const k = clamp((t - tw.t0) / tw.dur);
    scrollTo(0, lerp(tw.from, tw.to, easeSnap(k)));
    if (k >= 1) { snap.tween = null; snap.lockUntil = Math.max(snap.lockUntil, t + 200); glide.target = glide.cur = tw.to; }
  }
  function drawGlide() {
    if (!glide.active) return;
    glide.cur = lerp(glide.cur, glide.target, 0.11);
    if (Math.abs(glide.target - glide.cur) < 0.5) { glide.cur = glide.target; glide.active = false; }
    scrollTo(0, glide.cur);
  }

  /* ═════════════════ Reveal on view ═════════════════ */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("is-in"); io.unobserve(e.target);
  }), { rootMargin: "0px 0px -12% 0px" });

  /* ═════════════════ Pills: active section ═════════════════
     A pill with data-sec lights up while its section is in the middle of the screen. */
  let pills = [], secs = [];
  function drawPills() {
    let on = null;
    secs.forEach((s) => {
      const r = s.getBoundingClientRect();
      if (r.top <= (s.id === "intro" ? 1 : vh * 0.4) && r.bottom > vh * 0.4) on = s.id; /* the intro overlaps the hello, so it counts once pinned */
    });
    pills.forEach((p) => p.classList.toggle("is-on", p.dataset.sec === on));
  }

  /* ═════════════════ Character clips ═════════════════
     The clips start and end as a plain Octo; the costume or prop is on in the middle. Each clip loops through
     that middle part only, so the right outfit always shows. Each is fetched whole shortly before it scrolls
     into view, so jumping inside it works even on a simple local server that can't send part of a file. */
  const clipLoader = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const v = e.target, source = v.querySelector("source");
    clipLoader.unobserve(v);
    if (!source) return;
    fetch(source.getAttribute("src")).then((r) => (r.ok ? r.blob() : null)).then((blob) => {
      if (!blob) return;
      source.remove();
      v.src = URL.createObjectURL(blob);
      v.preload = "auto";
    }).catch(() => {});
  }), { rootMargin: "150% 0px" });
  const CLIP_WIN = (src) => (src.includes("octo-costume-") ? [0.3, 0.63] : [0.14, 0.68]);
  function setUpClips() {
    $$("video").forEach((v) => {
      const src = (v.querySelector("source") || v).getAttribute("src") || "";
      if (!/octo-(costume|moment)-/.test(src)) return;
      const [a, b] = CLIP_WIN(src);
      v.loop = false;
      const keep = () => {
        const d = v.duration;
        if (!d || !isFinite(d)) return;
        if (v.ended || v.currentTime < a * d - 0.1 || v.currentTime >= b * d) {
          v.currentTime = a * d;
          if (v.ended || (v.paused && v.dataset.want === "1")) { const pr = v.play(); if (pr) pr.catch(() => {}); }
        }
      };
      v.addEventListener("loadedmetadata", keep);
      v.addEventListener("timeupdate", keep);
      v.addEventListener("ended", keep);
      v.addEventListener("play", () => { v.dataset.want = "1"; keep(); });
      v.addEventListener("pause", () => { if (!v.ended) v.dataset.want = "0"; });
      if ("requestVideoFrameCallback" in v) { const tick = () => { keep(); v.requestVideoFrameCallback(tick); }; v.requestVideoFrameCallback(tick); }
      clipLoader.observe(v);
    });
  }

  /* ═════════════════ Loop ═════════════════ */
  const frames = [];
  let lastT = 0;
  function frameLoop(t) {
    const dt = Math.min(0.05, (t - lastT) / 1000 || 0); lastT = t;
    drawSnap(t);
    drawGlide();
    frames.forEach((f) => f(t, dt));
    drawDrops(dt);
    drawPills();
    requestAnimationFrame(frameLoop);
  }

  const K = window.OctoKit = {
    D, $, $$, A, C, HD, CLIP, clamp, lerp, range, easeInOut, easeOut, reduced, fine, narrow, esc, wrapIdx, wrapOff,
    inView, secP, scrambler, snap,
    /* Scroll positions the page snaps between; [0] means no snapping */
    snapPoints: () => [0],
    /* Add a function to the frame loop: fn(t, dt) */
    frame: (fn) => { frames.push(fn); },
    /* Call once the page has built its markup */
    start() {
      $$(".word, .ringcard, .pack, .sec-head, .foot, .gap-line, .reveal").forEach((el) => io.observe(el));
      pills = $$(".pill[data-sec]").filter((p) => document.getElementById(p.dataset.sec));
      secs = pills.map((p) => document.getElementById(p.dataset.sec));
      setUpClips();
      requestAnimationFrame(frameLoop);
    },
  };
})();
