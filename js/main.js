/* Octo v2 — orbit layout. Vanilla JS, one rAF loop, scroll-driven. */
(() => {
  "use strict";
  const D = window.OCTO, V2 = D.v2;
  /* Version 1 only sits beside this one on the local server */
  if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) document.querySelectorAll("[data-local-only]").forEach((el) => el.remove());
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const A = (n) => `assets/${n}.webp`;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const range = (v, a, b) => clamp((v - a) / (b - a));
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const narrow = () => innerWidth < 600;
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  let vw = innerWidth, vh = innerHeight;

  /* A seeded random, so the circles land in the same place every visit */
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const rr = (a, b) => a + rnd() * (b - a);

  const secP = (el) => { const r = el.getBoundingClientRect(); return { r, p: clamp(-r.top / Math.max(1, r.height - vh)) }; };

  /* Preload what the scroll swaps in */
  const pre = new Set();
  for (let i = 0; i < 8; i++) pre.add(`spin-${i}`);
  V2.builtFrom.forEach(([, , img]) => pre.add(img));
  V2.heroPoses.forEach(([img]) => pre.add(img));
  pre.forEach((n) => { new Image().src = A(n); });
  const HD = (n) => `assets/char/hd/${n}.webp`; /* sharp 600px stills, cropped close, for the wardrobe ring and its big circle */
  D.hats.forEach(([img]) => { new Image().src = HD(img); });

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

  /* ═════════════════ 1 · Hello ═════════════════
     A sphere of circles turns slowly around Octo. Scrolling flies the camera through it:
     near circles grow, blur and pass behind you, the Hello letters scatter, and four circles
     are left in a calm frame while the headline scrambles in. */
  const hello = $("#hello"), cloud = $(".cloud"), core = $(".core"), coreWord = $(".core-word"), ticker = $(".ticker");
  coreWord.innerHTML = [..."Hello"].map((c) => {
    const ang = Math.random() * Math.PI * 2, dist = 80 + Math.random() * 260;
    return `<span style="--dx:${(Math.cos(ang) * dist).toFixed(1)}; --dy:${(Math.sin(ang) * dist).toFixed(1)}; --rot:${(Math.random() * 80 - 40).toFixed(0)}">${c}</span>`;
  }).join("");

  /* Ticker: one half holds enough copies of the line to cover the screen; the track is two
     identical halves sliding left by exactly one half, so the loop has no gap or jump */
  function buildTicker() {
    const probe = document.createElement("span");
    probe.textContent = V2.ticker;
    ticker.innerHTML = `<div class="ticker-track"></div>`;
    const track = ticker.firstChild;
    track.appendChild(probe);
    const w = Math.max(1, probe.getBoundingClientRect().width);
    const copies = Math.ceil(vw / w) + 1;
    const half = Array.from({ length: copies }, () => `<span>${V2.ticker}</span>`).join("");
    track.innerHTML = half + half;
    track.style.animationDuration = `${((w * copies) / 70).toFixed(1)}s`; /* about 70px a second */
  }
  buildTicker();
  if (document.fonts) document.fonts.ready.then(buildTicker);
  let tickerW = vw;
  addEventListener("resize", () => { if (Math.abs(innerWidth - tickerW) > 40) { tickerW = innerWidth; buildTicker(); } }, { passive: true });

  const ZC = 3.2, CAM_END = 5.2;
  const orbs = [];
  /* Octo's characters, floating with no bubble around them */
  const order = ["m-cool", "m-gift", "m-hug", "m-music", "m-peek", "m-play", "m-cozy", "m-discover", "m-adventure",
    "c-bike-insurance", "c-mechanic", "c-chat-support"];
  order.sort(() => rnd() - 0.5).forEach((name, i, all) => {
    /* Points spread evenly over a sphere, some pulled inside it */
    const n = all.length, y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), phi = i * 2.39996;
    const rad = rr(0.72, 1.05);
    const el = document.createElement("div");
    el.className = "orb";
    el.innerHTML = `<img src="assets/char/${name}.webp" alt="" />`;
    cloud.appendChild(el);
    orbs.push({ el, x: Math.cos(phi) * r * rad, y: y * rad, z: Math.sin(phi) * r * rad,
      size: rr(0.3, 0.42), blur: -1 });
  });

  /* ── Screen 2 · Meet Octo ──
     After the fly-through: a grid, Octo's characters as tiles around a big headline, and a
     trail of characters that follows the cursor (an image cursor trail, like skiper18). */
  const meet = $(".meet"), meetTiles = $(".meet-tiles"), meetTrail = $(".meet-trail");
  const meetTop = $(".meet-top"), meetSide = $(".meet-side"), meetHint = $(".meet-hint");
  const C = (n) => `assets/char/${n}.webp`;
  /* x, y: tile centre as a share of the screen; s: size as a share of the short side; d: parallax depth */
  const TILES = [
    { clip: "octo-moment-camera", still: "m-camera", bg: "#f4edf8", desk: [0.12, 0.27, 0.2], phone: [0.22, 0.25, 0.27], d: 0.6 },
    { clip: "octo-costume-car-insurance", still: "c-car-insurance", bg: "#dab9f2", desk: [0.4, 0.17, 0.2], phone: [0.76, 0.26, 0.26], d: 1 },
    { clip: "octo-moment-idea", still: "m-idea", bg: "#ffffff", desk: [0.63, 0.22, 0.2], phone: [0.5, 0.36, 0.2], d: 0.4 },
    { clip: "octo-costume-doctor-health", still: "c-doctor-health", bg: "#e8d9f0", desk: [0.87, 0.2, 0.2], phone: null, d: 0.8 },
    { clip: "octo-moment-celebrate", still: "m-celebrate", bg: "#c48af0", desk: [0.22, 0.77, 0.19], phone: [0.24, 0.72, 0.27], d: 0.9 },
    { clip: "octo-costume-policy-advisor", still: "c-policy-advisor", bg: "#ffffff", desk: [0.47, 0.82, 0.18], phone: null, d: 0.5 },
    { clip: "octo-moment-travel", still: "m-travel", bg: "#e8d9f0", desk: [0.78, 0.77, 0.2], phone: [0.76, 0.74, 0.27], d: 0.7 },
  ].map((o, i) => {
    const el = document.createElement("div");
    el.className = "tile";
    el.innerHTML = `<img src="${C(o.still)}" alt="" width="420" height="420" />`;
    meetTiles.appendChild(el);
    return { ...o, el, img: $("img", el), anim: `assets/char/tiles/${o.clip}.webp`, delay: i * 0.012 };
  });
  /* Each tile is a small looping WebP of the costume part (seven full size videos here held the page at 30fps).
     They load once the page is up, and show a still until the screen arrives. */
  addEventListener("load", () => { if (!reduced) setTimeout(() => TILES.forEach((o) => { new Image().src = o.anim; }), 600); });
  let tilesPlaying = false;
  const playTiles = (on) => {
    if (on === tilesPlaying || reduced) return;
    tilesPlaying = on;
    TILES.forEach((o) => { o.img.src = on ? o.anim : C(o.still); });
  };

  /* The headline scrambles in as you scroll; screen readers get the plain text */
  const lines = $$("[data-scr]", meet).map((el) => {
    const s = scrambler(el, el.dataset.scr);
    return { s, rank: s.chars.map(() => Math.random()) };
  });
  let lineAt = 0, lineDone = false;

  /* Image cursor trail: a character card drops every so often along the pointer's path,
     pops in, then shrinks away. At most 8 on screen at once. */
  const TRAIL = ["m-adventure", "m-camera", "m-care", "m-celebrate", "m-cool", "m-cozy", "m-discover", "m-explore", "m-gift",
    "m-hug", "m-idea", "m-music", "m-peek", "m-play", "m-rain", "m-sleep", "m-travel", "m-work", "c-bike-insurance",
    "c-car-insurance", "c-chat-support", "c-claims-advisor", "c-doctor-health", "c-health-claims", "c-life-insurance",
    "c-mechanic", "c-policy-advisor", "c-roadside-assistance", "c-traveller"];
  const TRAIL_BG = ["#ffffff", "#f4edf8", "#e8d9f0", "#dab9f2", "#c48af0"];
  TRAIL.forEach((n) => { new Image().src = C(n); });
  let trailI = 0, trailLast = null, meetOn = false;
  meet.addEventListener("pointermove", (e) => {
    if (!meetOn || reduced) return;
    const x = e.clientX, y = e.clientY;
    if (trailLast && Math.hypot(x - trailLast.x, y - trailLast.y) < 70) return;
    trailLast = { x, y };
    const card = document.createElement("div");
    card.className = "trail-card";
    card.style.left = `${x}px`; card.style.top = `${y}px`;
    card.style.setProperty("--r", `${(Math.random() * 16 - 8).toFixed(1)}deg`);
    card.innerHTML = `<img src="${C(TRAIL[trailI % TRAIL.length])}" alt="" />`;
    trailI += 1;
    meetTrail.appendChild(card);
    while (meetTrail.children.length > 8) meetTrail.firstChild.remove();
    setTimeout(() => card.remove(), 1500);
  });
  meet.addEventListener("pointerleave", () => { trailLast = null; });

  const mouse = { x: 0, y: 0 }, cam = { x: 0, y: 0 };
  addEventListener("pointermove", (e) => { mouse.x = e.clientX / vw - 0.5; mouse.y = e.clientY / vh - 0.5; }, { passive: true });

  function drawHello(p, t) {
    const M = Math.min(vw, vh), F = M * 1.02;
    if (reduced) p = 1;
    const camZ = easeInOut(range(p, 0.03, 0.6)) * CAM_END;
    cam.x = lerp(cam.x, mouse.x, 0.05); cam.y = lerp(cam.y, mouse.y, 0.05);
    const cx = vw / 2, cy = vh / 2;
    const th = (reduced ? 0 : t * 0.00012) + cam.x * 0.6, tau = 0.18 + cam.y * 0.35;
    const ct = Math.cos(th), st = Math.sin(th), ca = Math.cos(tau), sa = Math.sin(tau);
    const sx = narrow() ? 0.8 : 1;
    for (const o of orbs) {
      const x1 = o.x * ct + o.z * st, z1 = -o.x * st + o.z * ct;
      const y2 = o.y * ca - z1 * sa, z2 = o.y * sa + z1 * ca;
      const dz = ZC + z2 - camZ;
      if (dz < 0.12) { if (o.el.style.opacity !== "0") o.el.style.opacity = "0"; continue; }
      const s = F / dz, size = o.size * s;
      const px = cx + x1 * s * sx, py = cy + y2 * s;
      o.el.style.transform = `translate3d(${(px - size / 2).toFixed(1)}px, ${(py - size / 2).toFixed(1)}px, 0)`;
      o.el.style.width = o.el.style.height = `${size.toFixed(1)}px`;
      o.el.style.opacity = (range(dz, 0.12, 0.5) * (dz > 1 ? 1 : 0.55 + 0.45 * dz)).toFixed(3);
      o.el.style.zIndex = String(Math.round(1000 - dz * 100));
      /* Depth of field: circles close to the camera go soft */
      const blur = dz < 1.1 ? Math.round(((1.1 - dz) / 1.1) * 16) : 0;
      if (blur !== o.blur) { o.blur = blur; o.el.style.filter = blur ? `blur(${blur}px)` : ""; }
    }
    /* Octo and the Hello letters sit at the sphere's centre */
    const dzc = ZC - camZ;
    if (dzc < 0.25) core.style.opacity = "0";
    else {
      core.style.transform = `translate(-50%, -50%) scale(${(ZC / dzc).toFixed(3)})`;
      core.style.opacity = String(range(dzc, 0.4, 1.3));
      core.style.zIndex = String(Math.round(1000 - dzc * 100));
    }
    coreWord.style.setProperty("--sc", easeOut(range(camZ, 0.4, 2.6)).toFixed(3));
    ticker.style.opacity = String(1 - range(p, 0.02, 0.1));

    /* Screen 2: the characters fly out from the centre to their spots */
    const come = reduced ? 1 : range(p, 0.48, 0.66);
    meetOn = come > 0.6;
    meet.style.visibility = come > 0 ? "visible" : "hidden";
    meet.style.pointerEvents = meetOn ? "auto" : "none";
    const M2 = Math.min(vw, vh);
    for (const o of TILES) {
      const spot = narrow() ? o.phone : o.desk;
      if (!spot) { o.el.style.display = "none"; continue; }
      o.el.style.display = "";
      const k = easeOut(range(come, o.delay * 8, 0.75 + o.delay * 8));
      const size = spot[2] * M2;
      const X = lerp(cx, spot[0] * vw, k) - cam.x * 40 * o.d, Y = lerp(cy, spot[1] * vh, k) - cam.y * 30 * o.d;
      o.el.style.width = o.el.style.height = `${size.toFixed(1)}px`;
      o.el.style.transform = `translate3d(${(X - size / 2).toFixed(1)}px, ${(Y - size / 2).toFixed(1)}px, 0) scale(${lerp(0.3, 1, k).toFixed(3)}) rotate(${((1 - k) * (o.d - 0.6) * 30).toFixed(1)}deg)`;
      o.el.style.opacity = String(range(k, 0, 0.3));
    }
    playTiles(come > 0.2 && p < 1);
    /* The headline scrambles in, then the small copy around it */
    const built = reduced ? 1 : range(p, 0.52, 0.68);
    if (built < 1) {
      lineDone = false;
      if (t - lineAt > 60) { lineAt = t; lines.forEach((l) => l.s.render(l.rank.map((r) => r < built))); }
    } else if (!lineDone) { lineDone = true; lines.forEach((l) => l.s.render(l.rank.map(() => true))); }
    $(".meet-title").style.opacity = String(range(come, 0.15, 0.4));
    const side = reduced ? 1 : easeOut(range(p, 0.64, 0.74));
    [meetTop, meetSide, meetHint].forEach((el) => {
      el.style.opacity = String(side);
      el.style.transform = `translateY(${((1 - side) * 16).toFixed(1)}px)`;
    });
  }

  /* ═════════════════ 2 · Intro video ═════════════════
     One circle grows into a full screen frame; once it's open, the film plays by itself, with sound.
     Browsers only play sound once the visitor has clicked or pressed a key on the page. If they haven't yet,
     the film plays muted and the sound comes on with their first click, tap or key press. */
  const helloPin = $(".pin", hello), problemSec = $("#problem");
  const intro = $("#intro"), frame = $(".frame"), frameOrb = $(".frame-orb"), spinImg = $(".frame-spin .spin");
  const frameSpin = $(".frame-spin"), video = $(".frame-video"), hud = $(".hud"), scrubBox = $(".scrub"), scrubBar = $(".scrub-fill");
  const hudTime = $("[data-hud-time]"), hudStatus = $("[data-hud-status]"), introCopy = $(".intro-copy");
  const soundBtn = $("[data-sound]"), playBtn = $("[data-play]"), scrubIn = $("[data-scrub]"), floatBox = $(".float-letters");
  const floats = [..."OCTOFILM"].map((ch, i) => {
    const el = document.createElement("div");
    el.className = `fl fl-${i % 3}`;
    el.textContent = ch;
    floatBox.appendChild(el);
    return { el, x: rr(0.06, 0.94), y: rr(0.55, 1.25), speed: rr(0.7, 1.6), h: rr(0.08, 0.16) };
  });
  /* wantPlay: the open frame fills the screen. userPaused: the visitor pressed Pause (or clicked the film);
     scrolling doesn't restart it until they press Play, or leave the video and come back. */
  let videoReady = false, wantPlay = false, userPaused = false;
  const shouldPlay = () => wantPlay && !userPaused;
  const markVideo = () => {
    if (videoReady || !video.duration || !isFinite(video.duration)) return;
    videoReady = true; intro.classList.add("has-video"); hudStatus.textContent = "Intro video";
  };
  video.addEventListener("loadedmetadata", markVideo);
  if (video.readyState >= 1) markVideo();
  let soundWanted = true, soundArmed = false;
  const armSound = () => {
    if (soundArmed) return;
    soundArmed = true;
    const on = (e) => {
      if (e.target.closest && e.target.closest("[data-sound]")) return; /* the button handles itself */
      ["pointerdown", "keydown", "touchend"].forEach((t) => removeEventListener(t, on, true));
      soundArmed = false;
      if (soundWanted && video.muted) { setSound(true); if (shouldPlay()) tryPlay(); }
    };
    ["pointerdown", "keydown", "touchend"].forEach((t) => addEventListener(t, on, true));
  };
  const tryPlay = () => {
    const pr = video.play();
    if (pr) pr.catch(() => {
      if (video.muted) return;
      /* Sound blocked until the first click or key press: play muted for now */
      video.muted = true; showSound(false); armSound();
      if (shouldPlay()) { const p2 = video.play(); if (p2) p2.catch(() => {}); }
    });
  };
  video.addEventListener("canplay", () => { if (shouldPlay() && video.paused && !scrub.on) tryPlay(); });
  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const showSound = (on) => {
    soundBtn.setAttribute("aria-pressed", String(on));
    soundBtn.querySelector("span").textContent = on ? "Sound on" : "Sound off";
  };
  const setSound = (on) => { video.muted = !on; showSound(on); };
  soundBtn.addEventListener("click", () => { soundWanted = video.muted; setSound(soundWanted); if (video.paused && shouldPlay()) tryPlay(); });
  setSound(true);

  /* Play / pause: the button, or a click on the film */
  const showPlay = () => {
    const paused = video.paused;
    playBtn.classList.toggle("is-paused", paused);
    playBtn.querySelector("span").textContent = paused ? "Play" : "Pause";
  };
  ["play", "pause", "ended"].forEach((t) => video.addEventListener(t, showPlay));
  const togglePlay = () => {
    if (video.paused) {
      userPaused = false;
      if (video.ended) video.currentTime = 0;
      tryPlay();
    } else { userPaused = true; video.pause(); }
  };
  playBtn.addEventListener("click", togglePlay);
  video.addEventListener("click", togglePlay);
  showPlay();
  [playBtn, soundBtn, scrubIn].forEach((el) => { el.tabIndex = -1; }); /* reachable once the frame is open */

  /* The timeline: drag, click or use the arrow keys to start the film from any point.
     A drag pauses the film while it moves and carries on from the new point when you let go. */
  const scrub = { on: false, resume: false, shown: -1 };
  const scrubTo = () => {
    if (!videoReady) return;
    const t = (+scrubIn.value / 1000) * video.duration;
    video.currentTime = Math.min(t, video.duration - 0.05);
    scrubBar.style.transform = `scaleX(${(+scrubIn.value / 1000).toFixed(4)})`;
    hudTime.textContent = `${fmt(t)} / ${fmt(video.duration)}`;
  };
  scrubIn.addEventListener("pointerdown", () => {
    scrub.on = true; scrub.resume = !video.paused; scrubBox.classList.add("is-drag");
    if (scrub.resume) video.pause();
  });
  const scrubEnd = () => {
    if (!scrub.on) return;
    scrub.on = false; scrubBox.classList.remove("is-drag");
    if (scrub.resume && shouldPlay()) tryPlay();
  };
  scrubIn.addEventListener("input", scrubTo);
  scrubIn.addEventListener("change", scrubEnd);
  scrubIn.addEventListener("pointerup", scrubEnd);
  scrubIn.addEventListener("pointercancel", scrubEnd);
  /* The film is fetched whole once the page has loaded, then played from memory. That way the timeline
     can jump anywhere even on a simple local server that can't send part of a file. If the fetch fails,
     the browser streams it as usual. */
  addEventListener("load", () => {
    const source = video.querySelector("source");
    if (!source) return;
    fetch(source.getAttribute("src")).then((res) => (res.ok ? res.blob() : null)).then((blob) => {
      if (!blob) { video.preload = "auto"; return; }
      const at = video.currentTime, playing = !video.paused;
      video.addEventListener("loadedmetadata", () => {
        if (at) video.currentTime = at;
        if (playing && shouldPlay()) tryPlay();
      }, { once: true });
      source.remove();
      video.src = URL.createObjectURL(blob);
      video.preload = "auto";
    }).catch(() => { video.preload = "auto"; });
  });
  let lastSpin = -1;

  function drawIntro(p, r) {
    const d0 = 0;
    /* Opens over the first 32vh, then closes the same way over the last 50vh, back into a circle */
    const shut = reduced ? (p > 0.7 ? 1 : 0) : easeInOut(range(p, 0.5, 1));
    const g = Math.min(reduced ? 1 : easeInOut(range(p, 0, 0.32)), 1 - shut);
    /* Behind the frame: the hello screen until it starts to close, then The problem, rising into place */
    helloPin.style.opacity = p > 0.5 ? "0" : "";
    problemSec.style.visibility = p > 0.5 ? "" : "hidden";
    const padX = narrow() ? 12 : 24, top = narrow() ? 64 : 72, bot = narrow() ? 12 : 24;
    const T = lerp((vh - d0) / 2, top, g), B = lerp((vh - d0) / 2, bot, g);
    const L = lerp((vw - d0) / 2, padX, g), R = L, rad = lerp(Math.min(vw, vh) / 2, narrow() ? 20 : 32, g); /* a circle that opens into the frame */
    frame.style.clipPath = `inset(${T.toFixed(1)}px ${R.toFixed(1)}px ${B.toFixed(1)}px ${L.toFixed(1)}px round ${rad.toFixed(1)}px)`;
    frameOrb.style.setProperty("--orbR", `${(Math.max(vw - 2 * L, vh - T - B) / 2).toFixed(1)}px`);
    frameOrb.style.opacity = String(1 - range(g, 0.15, 0.7));
    hud.style.opacity = scrubBox.style.opacity = String(range(g, 0.85, 1));
    const live = g > 0.85 ? "auto" : "none";
    if (hud.style.pointerEvents !== live) {
      hud.style.pointerEvents = scrubBox.style.pointerEvents = video.style.pointerEvents = live;
      video.classList.toggle("is-tappable", live === "auto");
      /* Keep the controls out of the tab order while the frame is closed */
      [playBtn, soundBtn, scrubIn].forEach((el) => { el.tabIndex = live === "auto" ? 0 : -1; });
    }
    /* Play while the open frame fills most of the screen; pause once it scrolls away */
    const want = videoReady && g > 0.9 && r.top < vh * 0.35 && r.bottom > vh * 0.65 && !snap.tween; /* starts once a snap move has landed, so it can't stall the move */
    if (want !== wantPlay) {
      wantPlay = want;
      if (want) { if (video.ended) video.currentTime = 0; if (!userPaused) tryPlay(); }
      else { video.pause(); userPaused = false; } /* coming back plays it again */
    }
    if (videoReady) {
      video.style.opacity = String(range(g, 0.6, 1));
      if (!scrub.on) {
        const k = video.currentTime / video.duration;
        scrubBar.style.transform = `scaleX(${k.toFixed(4)})`;
        hudTime.textContent = `${fmt(video.currentTime)} / ${fmt(video.duration)}`;
        scrubIn.value = String(Math.round(k * 1000));
      }
      const sec = Math.floor(video.currentTime);
      if (sec !== scrub.shown) { scrub.shown = sec; scrubIn.setAttribute("aria-valuetext", `${fmt(video.currentTime)} of ${fmt(video.duration)}`); }
    } else {
      const idx = Math.floor(range(p, 0.05, 1) * 32) % 8;
      if (idx !== lastSpin) { spinImg.src = A(`spin-${idx}`); lastSpin = idx; }
      frameSpin.style.opacity = String(range(g, 0.35, 0.8));
      frameSpin.style.transform = `scale(${lerp(0.7, 1, g).toFixed(3)})`;
    }
  }

  /* ═════════════════ 3 · What: one changing line ═════════════════
     "Keeps track of ___" and "Built to ___": every 3 seconds the word rolls to the next one and Octo
     changes costume to match. It loops, runs only while on screen, and has a pause button. */
  const SAY_HOLD = 3, SAY_ROLL = 0.8; /* a new word every 3 seconds (the roll is part of that), seconds for the roll */
  const CLIP = (c) => `assets/char/clips/octo-${c.startsWith("c-") ? "costume" : "moment"}-${c.slice(2)}.webm`;
  const TRACK_CHARS = {
    "Health insurance": "c-health-claims", "Car insurance": "c-car-insurance", "Life insurance": "c-life-insurance",
    "Property tax": "m-explore", PUCC: "c-mechanic", FASTag: "c-roadside-assistance", "Health checkup": "c-doctor-health",
    "Rent agreement": "c-claims-advisor",
  };
  const JOB_CHARS = { Advise: "c-policy-advisor", Act: "m-work", Advocate: "c-chat-support", Remember: "m-idea" };
  function makeSay(key, items) {
    const wrap = $(`[data-say=${key}]`);
    $(`[data-say-list=${key}]`).innerHTML = items.map((it) => `<li>${it.word}${it.note ? `: ${it.note}` : ""}</li>`).join("");
    $(".say-octo", wrap).innerHTML = items.map((it) =>
      `<video muted loop playsinline preload="none" poster="${C(it.char)}"><source src="${CLIP(it.char)}" type="video/webm" /></video>`).join("");
    const slot = $(".say-slot", wrap);
    slot.innerHTML = items.map((it) => `<span>${it.word}</span>`).join("");
    const notes = $(".say-notes", wrap);
    if (notes) notes.innerHTML = items.map((it) => `<p>${it.note}</p>`).join("");
    const st = {
      wrap, slot, n: items.length, words: $$("span", slot), vids: $$("video", wrap), notes: notes ? $$("p", notes) : [],
      num: $(".say-n", wrap), bar: $(".say-bar i", wrap), widths: [], cur: -1, on: false,
      pos: 0, from: 0, to: 0, roll: 1, clock: 0, paused: false,
    };
    const btn = $(".say-pause", wrap);
    btn.addEventListener("click", () => {
      st.paused = !st.paused;
      btn.setAttribute("aria-pressed", String(st.paused));
      btn.textContent = st.paused ? "Play" : "Pause";
    });
    st.measure = () => { st.widths = st.words.map((w) => w.offsetWidth); };
    st.measure();
    return st;
  }
  const SAYS = [
    makeSay("track", D.yearly.map((w) => ({ word: w, char: TRACK_CHARS[w] || "m-idea" }))),
    makeSay("built", D.jobs4.map(([, w, note]) => ({ word: w, char: JOB_CHARS[w] || "m-idea", note }))),
  ];
  if (document.fonts) document.fonts.ready.then(() => SAYS.forEach((s) => s.measure()));
  addEventListener("resize", () => SAYS.forEach((s) => s.measure()), { passive: true });
  const playSay = (s) => s.vids.forEach((v, i) => {
    if (s.on && i === s.cur && !reduced) { const pr = v.play(); if (pr) pr.catch(() => {}); } else v.pause();
  });
  const wrapIdx = (n, v) => ((v % n) + n) % n;
  const wrapOff = (n, v) => { let o = wrapIdx(n, v); if (o > n / 2) o -= n; return o; };
  function drawSay(s, dt) {
    /* Hold, then roll to the next word; after the last one it comes round to the first */
    if (!s.paused && document.visibilityState === "visible") s.clock += dt;
    if (s.clock >= SAY_HOLD) { s.clock = 0; s.from = s.pos; s.to = Math.round(s.pos) + 1; s.roll = 0; }
    if (s.roll < 1) {
      s.roll = reduced ? 1 : Math.min(1, s.roll + dt / SAY_ROLL);
      s.pos = lerp(s.from, s.to, easeInOut(s.roll));
    }
    const pos = s.pos, lo = Math.floor(pos);
    s.slot.style.width = `${lerp(s.widths[wrapIdx(s.n, lo)], s.widths[wrapIdx(s.n, lo + 1)], pos - lo).toFixed(1)}px`;
    s.words.forEach((el, i) => {
      const o = wrapOff(s.n, i - pos), a = Math.abs(o);
      if (a > 1.2) { if (el.style.opacity !== "0") el.style.opacity = "0"; return; }
      el.style.transform = `translateY(${(o * 105).toFixed(1)}%)`;
      el.style.opacity = String(1 - Math.min(1, a) * 0.6);
    });
    s.vids.forEach((v, i) => {
      const o = wrapOff(s.n, i - pos), a = Math.abs(o);
      v.style.opacity = String(clamp(1.25 - a * 1.7)); /* the two Octos cross over halfway, so the spot is never empty */
      v.style.transform = `translateY(${(o * 40).toFixed(1)}px) scale(${(1.2 - Math.min(a, 1) * 0.35).toFixed(3)}) rotate(${(o * 8).toFixed(1)}deg)`;
    });
    s.notes.forEach((el, i) => {
      const o = wrapOff(s.n, i - pos), a = Math.abs(o);
      el.style.opacity = String(clamp(1 - a * 2.2));
      el.style.transform = `translateY(${(o * 24).toFixed(1)}px)`;
    });
    /* The bar fills while a word is held, so you can see when the next one comes */
    s.bar.style.transform = `scaleX(${(s.clock / SAY_HOLD).toFixed(3)})`;
    const cur = wrapIdx(s.n, Math.round(pos));
    if (cur !== s.cur) { s.cur = cur; s.num.textContent = String(cur + 1).padStart(2, "0"); playSay(s); }
  }



  /* ═════════════════ 4 · How: full screen bands ═════════════════
     Each band fills the screen and the next one slides up over it. A band taller than the
     screen scrolls through first, then holds while the next one covers it. */
  const stack = $(".band-stack");
  const status = (st) => st === "Done" || st === "Reminder set" ? "ok" : st === "Needs you" || st.endsWith("?") ? "ask" : "run";
  const inr = (n) => `₹${n.toLocaleString("en-IN")}`;
  /* Each band's cards sit in a looping 3D carousel (after the coverflow reference): the front card faces you,
     the others turn in toward it. Each card has an Octo from the character set dressed for it. */
  const artCard = (char, top, title, body, foot = "") => `
        <span class="fc-art"><img src="${C(char)}" alt="" width="360" height="360" loading="lazy" draggable="false" /></span>
        <span class="fc-text">
          <span class="fc-top acko-text-label-sm-medium">${top}</span>
          <span class="fc-title acko-text-heading-lg">${title}</span>
          ${body ? `<p class="acko-text-body-md-regular">${body}</p>` : ""}${foot}
        </span>`;
  const ADVISE_ART = ["m-peek", "c-claims-advisor", "m-discover", "c-life-insurance"];
  const ADVOCATE_ART = ["m-idea", "m-work", "c-chat-support", "m-hug"];
  const REMEMBER_ART = {
    "Car insurance": "c-car-insurance", PUCC: "c-mechanic", FASTag: "c-roadside-assistance", "Property tax": "m-explore",
    "Family health insurance": "c-health-claims", "Annual health checkup": "c-doctor-health",
  };
  const BANDS = [
    {
      id: "band-advise", word: "Advise", tone: "light", art: "c-policy-advisor", meta: "Finds the gaps",
      lede: "Reviews the policies your household holds, finds gaps, and says what to continue or change.",
      cards: () => V2.advise.map(([t, b], i) => ({ html: artCard(ADVISE_ART[i] || "m-idea", `0${i + 1}`, t, b) })),
    },
    {
      id: "band-act", word: "Act", tone: "light", art: "m-work", meta: "With your approval",
      lede: "Buys, renews and handles services on time, with your approval. Tell it a budget and it makes the cover fit.",
      cards: () => [
        { cls: "fc-try", html: `<label class="try">
          <span class="fc-top acko-text-label-sm-medium">Try it: my car insurance budget</span>
          <output class="acko-text-display-md" data-amt>${inr(D.budget.start)}</output>
          <span class="try-art"><img src="${C("c-car-insurance")}" alt="" width="360" height="360" loading="lazy" draggable="false" /></span>
          <input type="range" min="${D.budget.min}" max="${D.budget.max}" step="${D.budget.step}" value="${D.budget.start}" data-budget aria-label="Yearly car insurance budget in rupees" />
        </label>` },
        { cls: "fc-fit", html: `<span class="fc-top acko-text-label-sm-medium" data-fit-sum></span>
          <ul class="fit-list">${D.budgetItems.map(([cost, name]) =>
            `<li class="fit" data-cost="${cost}"><i aria-hidden="true"></i><span class="acko-text-body-md-medium">${name}</span><span class="fit-tag acko-text-label-sm-medium"></span></li>`).join("")}</ul>` },
        { html: artCard("m-gift", "Coming up", V2.curate[0], V2.curate[1]) },
      ],
      note: D.budgetNote,
    },
    {
      id: "band-advocate", word: "Advocate", tone: "light", art: "c-chat-support", meta: "On your side",
      lede: "Drafts emails, shares the right contacts and follows up when something goes wrong with an insurer.",
      cards: () => V2.advocate.map(([t, b], i) => ({ html: artCard(ADVOCATE_ART[i] || "m-idea", `Step ${i + 1}`, t, b) })),
      note: V2.advocateTitle,
    },
    {
      id: "band-remember", word: "Remember", tone: "light", art: "m-idea", meta: "Every due date",
      lede: "Keeps policies, documents and due dates in one place, and calls things out before they're due.",
      cards: () => V2.remember.map(([item, detail, st]) => ({
        html: artCard(REMEMBER_ART[item] || "m-idea", detail, item, "", `<span class="fc-foot"><span class="state state-${status(st)} acko-text-label-sm-semibold">${st}</span></span>`),
      })),
      note: "An example household's year.",
    },
  ];
  /* The set repeats until there are at least 8 cards, so the loop always has cards on both sides */
  const flowHTML = (b) => {
    const cards = b.cards(), n = cards.length, reps = Math.ceil(8 / n);
    let html = "";
    for (let r = 0; r < reps; r++) cards.forEach((c, k) => {
      html += `<li class="fcard ${c.cls || ""}" data-k="${k}"${r ? ` aria-hidden="true"` : ` aria-roledescription="slide" aria-label="${k + 1} of ${n}"`}>${c.html}</li>`;
    });
    return `<div class="flow" role="region" aria-roledescription="carousel" aria-label="${b.word}: drag, or use the arrow keys" tabindex="0" data-n="${n}">
        <ul class="flow-track">${html}</ul>
      </div>
      <div class="deck-ctrl flow-ctrl">
        <button type="button" class="deck-btn" data-flow-step="-1" aria-label="Previous card"><span aria-hidden="true">←</span></button>
        <span class="deck-count acko-text-label-md-medium" aria-live="polite"><b data-flow-n>01</b> / 0${n}</span>
        <button type="button" class="deck-btn" data-flow-step="1" aria-label="Next card"><span aria-hidden="true">→</span></button>
      </div>`;
  };
  stack.innerHTML = BANDS.map((b, i) => `<article class="band band-${i} band-${b.tone}" id="${b.id}" aria-labelledby="${b.id}-t">
      <header class="band-head">
        <span class="band-num acko-text-display-2xl" aria-hidden="true">0${i + 1}</span>
        <h3 class="band-word acko-text-display-2xl" id="${b.id}-t"><span class="sr-only">${b.word}</span><span class="band-vis" aria-hidden="true"></span></h3>
        <span class="band-meta acko-text-label-md-medium">${b.meta}</span>
      </header>
      <div class="band-main">
        <p class="band-lede acko-text-heading-2xl">${b.lede}</p>
        <span class="band-art" aria-hidden="true"><video muted loop playsinline${reduced ? "" : " autoplay"} preload="none" poster="${C(b.art)}"><source src="${CLIP(b.art)}" type="video/webm" /></video></span>
      </div>
      ${flowHTML(b)}
      ${b.note ? `<p class="fine acko-text-helper-sm-regular">${b.note}</p>` : ""}
    </article>`).join("");
  const bands = $$(".band", stack).map((el, i) => ({ el, scr: scrambler($(".band-vis", el), BANDS[i].word), up: false, top: null }));
  function drawBands() {
    for (const b of bands) {
      /* sticky top: 0 for a band that fits; a taller one sticks once its bottom reaches the screen's */
      const top = Math.min(0, vh - b.el.offsetHeight);
      if (b.top !== top) { b.top = top; b.el.style.top = `${top}px`; }
      const up = b.el.getBoundingClientRect().top < vh * 0.5;
      if (up !== b.up) { b.up = up; if (up) b.scr.play(); }
    }
  }

  /* ═════════════════ Band carousels ═════════════════
     Drag or swipe (a quick flick carries on a card or two), click a side card, use the arrows, the arrow keys
     or a sideways trackpad swipe. It eases to the nearest card and loops round. */
  const FLOWS = $$(".flow", stack).map((el) => {
    const ctrl = el.nextElementSibling, cards = $$(".fcard", el);
    /* The repeats are for looks only: keep their controls out of the tab order */
    cards.forEach((c) => { if (c.hasAttribute("aria-hidden")) $$("input, button, a", c).forEach((x) => { x.tabIndex = -1; }); });
    const f = { el, cards, N: cards.length, n: +el.dataset.n, pos: 0, target: 0, drag: null, W: 0, last: null, lastW: 0, wheelAt: 0, cur: -1, num: $("[data-flow-n]", ctrl) };
    f.step = () => f.W * 0.95;
    const go = (d) => { f.target = Math.round(f.target) + d; };
    $$("[data-flow-step]", ctrl).forEach((b) => b.addEventListener("click", () => go(+b.dataset.flowStep)));
    el.addEventListener("keydown", (e) => {
      if (e.target.closest("input")) return;
      if (e.key === "ArrowRight") { go(1); e.preventDefault(); } else if (e.key === "ArrowLeft") { go(-1); e.preventDefault(); }
    });
    el.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || e.target.closest("input, button, a")) return;
      const now = performance.now();
      f.drag = { x: e.clientX, pos: f.pos, moved: 0, vx: 0, lx: e.clientX, lt: now, card: e.target.closest(".fcard") };
      el.setPointerCapture(e.pointerId);
      el.classList.add("is-drag");
    });
    el.addEventListener("pointermove", (e) => {
      const d = f.drag;
      if (!d) return;
      const dx = e.clientX - d.x, now = performance.now();
      d.moved = Math.max(d.moved, Math.abs(dx));
      f.pos = d.pos - dx / f.step();
      d.vx = lerp(d.vx, (e.clientX - d.lx) / Math.max(1, now - d.lt), 0.5);
      d.lx = e.clientX; d.lt = now;
    });
    const end = () => {
      const d = f.drag;
      if (!d) return;
      f.drag = null;
      el.classList.remove("is-drag");
      if (d.moved < 6) { /* a click: bring that card to the front */
        if (d.card) { const r = Math.round(f.pos); f.target = r + Math.round(wrapOff(f.N, f.cards.indexOf(d.card) - r)); }
        return;
      }
      f.target = Math.round(f.pos - clamp((d.vx * 220) / f.step(), -2, 2));
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; /* up and down still scroll the page */
      e.preventDefault();
      f.target += e.deltaX / f.step();
      f.wheelAt = performance.now();
    }, { passive: false });
    return f;
  });
  const measureFlows = () => FLOWS.forEach((f) => { f.W = f.cards[0].offsetWidth; });
  measureFlows();
  addEventListener("resize", measureFlows, { passive: true });
  function drawFlow(f, dt) {
    if (!f.drag) {
      if (performance.now() - f.wheelAt > 160) f.target = Math.round(f.target);
      f.pos = reduced ? f.target : lerp(f.pos, f.target, 1 - Math.pow(0.86, dt * 60));
      if (Math.abs(f.pos - f.target) < 0.0005) f.pos = f.target;
    }
    if (f.pos === f.last && f.W === f.lastW) return;
    f.last = f.pos; f.lastW = f.W;
    const W = f.W;
    f.cards.forEach((c, i) => {
      const o = wrapOff(f.N, i - f.pos), a = Math.abs(o), sg = Math.sign(o), near = Math.min(a, 1), far = Math.max(0, a - 1);
      const x = sg * (near * W * 0.95 + far * W * 0.78);
      const ry = -sg * (near * 22 + far * 6); /* side cards turn in toward the front one */
      const sc = 1 - near * 0.14 - far * 0.06;
      c.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      c.style.zIndex = String(100 - Math.round(a * 10));
      c.style.opacity = String(clamp(3.3 - a));
      c.classList.toggle("is-front", a < 0.5);
    });
    const cur = wrapIdx(f.N, Math.round(f.pos)) % f.n;
    if (cur !== f.cur) { f.cur = cur; f.num.textContent = String(cur + 1).padStart(2, "0"); }
  }

  /* The budget card can appear more than once in the loop: every copy shows the same budget */
  const budgetIns = $$("[data-budget]"), amtOuts = $$("[data-amt]"), fitSums = $$("[data-fit-sum]"), fits = $$(".fit");
  function budgetUpdate() {
    const v = +budgetIns[0].value;
    amtOuts.forEach((o) => { o.textContent = inr(v); });
    fits.forEach((f) => {
      const ok = +f.dataset.cost <= v;
      f.classList.toggle("is-on", ok);
      $(".fit-tag", f).textContent = ok ? "Fits" : `From ${inr(+f.dataset.cost)}`;
    });
    const n = D.budgetItems.filter(([cost]) => cost <= v).length;
    fitSums.forEach((el) => { el.textContent = `Octo's pick: ${n} of ${D.budgetItems.length} fit your budget`; });
    budgetIns.forEach((b) => b.style.setProperty("--fill", `${((v - D.budget.min) / (D.budget.max - D.budget.min)) * 100}%`));
  }
  budgetIns.forEach((inp) => inp.addEventListener("input", () => {
    budgetIns.forEach((o) => { if (o !== inp) o.value = inp.value; });
    if (inp !== budgetIns[0]) budgetIns[0].value = inp.value;
    budgetUpdate();
  }));
  budgetUpdate();

  /* ═════════════════ The problem ═════════════════ */
  /* The two figures count up when they come into view */
  const figNums = $$("[data-to]");
  if (!reduced) figNums.forEach((n) => { n.textContent = "₹0"; });
  function countUp() {
    const t0 = performance.now();
    const step = (t) => {
      const k = reduced ? 1 : easeOut(clamp((t - t0) / 1400));
      figNums.forEach((n) => { n.textContent = inr(Math.round((+n.dataset.to * k) / 100) * 100); });
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  /* The three ways households lose out: a deck of cards you drag through, like the cards effect in
     Skiper UI's skiper48 (Swiper). The front card follows your pointer; the others fan out on each side.
     It loops, and the front card's Octo moves. */
  const PAIN_CHARS = ["sleep", "discover", "rain"];
  const deck = $(".deck"), deckList = $(".deck-cards"), painN = $("[data-pain-n]");
  deckList.innerHTML = D.pains.map(([, t, b], i) => `<li class="card card-${i}">
      <div class="card-art"><video muted loop playsinline preload="none" poster="${C(`m-${PAIN_CHARS[i]}`)}"><source src="assets/char/clips/octo-moment-${PAIN_CHARS[i]}.webm" type="video/webm" /></video></div>
      <span class="card-title">${t}</span><p class="acko-text-body-md-regular">${b}</p></li>`).join("");
  const cards = $$(".card", deck), NC = cards.length, cardVids = cards.map((c) => $("video", c));
  let dPos = 0, dTarget = 0, dDir = 1, dDrag = null, dCur = -1, deckOn = false;
  const wrapO = (v) => { let o = ((v % NC) + NC) % NC; if (o >= NC / 2) o -= NC; return o; };
  const playCard = () => cardVids.forEach((v, i) => {
    if (deckOn && i === dCur && !reduced) { const pr = v.play(); if (pr) pr.catch(() => {}); } else v.pause();
  });
  function drawDeck() {
    const W = deck.clientWidth || 1;
    const goal = dTarget - (dDrag ? dDrag.dx / (W * 1.1) : 0);
    dPos = reduced || dDrag ? goal : lerp(dPos, goal, 0.14);
    if (Math.abs(dPos - goal) < 0.001) dPos = goal;
    cards.forEach((el, i) => {
      const o = wrapO(i - dPos), a = Math.abs(o);
      /* The card leaving the front swings out to its side before it settles behind */
      const swing = a < 1 && Math.sign(o) === -dDir ? Math.sin(a * Math.PI) * Math.sign(o) : 0;
      const x = o * (narrow() ? 11 : 16) + swing * 40, rot = o * 5 + swing * 9, sc = 1 - Math.min(a, 1.5) * 0.08;
      el.style.transform = `translateX(${x.toFixed(2)}%) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      el.style.zIndex = String(100 - Math.round(a * 10) + (swing && a < 0.5 ? 5 : 0));
      el.style.opacity = String(1 - range(a, 1.15, 1.5));
      el.style.filter = a > 0.02 ? `brightness(${(1 - Math.min(a, 1) * 0.05).toFixed(3)})` : "";
    });
    const cur = ((Math.round(dPos) % NC) + NC) % NC;
    if (cur !== dCur) { dCur = cur; painN.textContent = String(cur + 1).padStart(2, "0"); playCard(); }
  }
  const goCard = (d) => { dDir = d; dTarget += d; };
  deck.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    dDrag = { x0: e.clientX, dx: 0, t0: performance.now() };
    deck.setPointerCapture(e.pointerId); deck.classList.add("is-drag");
  });
  deck.addEventListener("pointermove", (e) => {
    if (!dDrag) return;
    dDrag.dx = e.clientX - dDrag.x0;
    if (Math.abs(dDrag.dx) > 2) dDir = dDrag.dx < 0 ? 1 : -1;
  });
  const endDrag = () => {
    if (!dDrag) return;
    const W = deck.clientWidth || 1, shift = dDrag.dx / W, v = dDrag.dx / Math.max(1, performance.now() - dDrag.t0);
    dPos = dTarget - dDrag.dx / (W * 1.1);
    if (shift < -0.18 || v < -0.6) dTarget += 1; else if (shift > 0.18 || v > 0.6) dTarget -= 1;
    dDrag = null; deck.classList.remove("is-drag");
  };
  deck.addEventListener("pointerup", endDrag); deck.addEventListener("pointercancel", endDrag);
  deck.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); goCard(1); } else if (e.key === "ArrowLeft") { e.preventDefault(); goCard(-1); }
  });
  $$("[data-deck]").forEach((b) => b.addEventListener("click", () => goCard(Number(b.dataset.deck))));

  /* ═════════════════ Where this goes ═════════════════ */
  /* The three stages are glass folders, built in js/folders.js */

  /* ═════════════════ 5 · Different ═════════════════ */
  const land = Object.fromEntries(D.landscape.map(([a, , acc, price]) => [a, { acc, price }]));
  /* The four launches and Octo as strips (like the hover expand in Skiper UI's skiper52). One is open;
     hovering, tapping or tabbing to another opens it instead. Octo's strip starts open. */
  const AGENT_IMG = { "Grok Bot": "grok", Muse: "muse", Cue: "cue", Dots: "dots" };
  /* Where to frame each image when it is cropped: Muse's face sits high, the Dots characters sit low */
  const AGENT_POS = { grok: "50% 50%", muse: "50% 32%", cue: "50% 50%", dots: "50% 92%" };
  /* Octo's strip: insurance Octos take turns, one every few seconds, while it is open */
  const OCTO_INS = [["c-health-claims", "Health insurance"], ["c-car-insurance", "Car insurance"], ["c-life-insurance", "Life insurance"],
    ["c-policy-advisor", "Policy advice"], ["c-claims-advisor", "Claims"]];
  const OCTO_HOLD = 3000;
  const STRIPS = D.timeline.map(([d, a, m, what]) => ({ date: `${d} 2026`, name: a, maker: m, what, img: AGENT_IMG[a], ...land[a] }))
    .concat([{ date: "ACKATHON 2026", name: "Octo", maker: "ACKO", what: "Your personal insurance agent, for your household's policies and yearly bills.", ...land.Octo, octo: true }]);
  $(".strips").innerHTML = STRIPS.map((x, i) => `<li class="strip ${x.octo ? "strip-octo" : `strip-${i}`}">
      <button type="button" class="strip-btn" aria-expanded="false">
        ${x.img ? `<img class="strip-img" src="assets/agents/${x.img}.webp" alt="" loading="lazy" style="--pos: ${AGENT_POS[x.img]}" /><span class="strip-scrim" aria-hidden="true"></span>` : ""}
        <span class="strip-v" aria-hidden="true">${x.name}</span>
        ${x.octo ? `<span class="strip-art" aria-hidden="true">${OCTO_INS.map(([c], k) => `<video class="${k ? "" : "is-cur"}" muted loop playsinline preload="none" poster="${C(c)}"><source src="${CLIP(c)}" type="video/webm" /></video>`).join("")}</span>` : ""}
        <span class="strip-body">
          <span class="strip-date acko-text-label-md-medium">${x.date}</span>
          <span class="strip-name">${x.name}</span>
          <span class="strip-maker acko-text-label-lg-medium">${x.maker}</span>
          <span class="strip-desc acko-text-body-md-regular">${x.what}</span>
          <span class="strip-facts acko-text-label-md-medium"><span>${x.acc}</span><span>${x.price}</span></span>
        </span>
        <span class="strip-code acko-text-label-sm-medium" aria-hidden="true">${String(i + 1).padStart(2, "0")} / ${String(STRIPS.length).padStart(2, "0")}</span>
      </button></li>`).join("");
  const strips = $$(".strip"), octoStrip = $(".strip-octo"), octoVids = $$(".strip-art video");
  let octoCur = 0;
  const playOcto = () => {
    const on = octoStrip.classList.contains("is-on") && !reduced;
    octoVids.forEach((v, k) => {
      v.classList.toggle("is-cur", k === octoCur);
      if (on && k === octoCur) { const pr = v.play(); if (pr) pr.catch(() => {}); } else v.pause();
    });
  };
  setInterval(() => {
    if (reduced || document.visibilityState !== "visible" || !octoStrip.classList.contains("is-on") || !inView(octoStrip)) return;
    octoCur = (octoCur + 1) % OCTO_INS.length;
    playOcto();
  }, OCTO_HOLD);
  /* The open image fills the space above the details, so measure how tall the details are */
  const measureStrips = () => strips.forEach((el) => el.style.setProperty("--bodyH", `${$(".strip-body", el).offsetHeight}px`));
  measureStrips();
  if (document.fonts) document.fonts.ready.then(measureStrips);
  addEventListener("resize", measureStrips, { passive: true });
  const openStrip = (i) => {
    strips.forEach((el, k) => {
      el.classList.toggle("is-on", k === i);
      $(".strip-btn", el).setAttribute("aria-expanded", String(k === i));
    });
    playOcto();
  };
  strips.forEach((el, i) => {
    const b = $(".strip-btn", el);
    b.addEventListener("click", () => openStrip(i));
    b.addEventListener("focus", () => openStrip(i));
    el.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") openStrip(i); });
  });
  openStrip(strips.length - 1);
  $("[data-fine-rings]").textContent = `${D.timelineNote.replace(".", "")}. ${D.landscapeNote} Agent images belong to their makers.`;
  /* Picture cards: a 3D icon for each point (a home, a shield with a tick, a folder with a calendar,
     a speech bubble with a checklist, a phone with the app). Rendered on white; the card blends the white away. */
  const PACK_ICONS = { Focus: "focus", Control: "control", Memory: "memory", Interface: "interface", Access: "access" };
  $(".packs").innerHTML = D.compare.map(([k2, other, us], i) => `<li class="pack pack-${i}">
      <div class="pack-card" tabindex="0">
        <span class="pack-pic"><img class="pack-art" src="assets/icons/${PACK_ICONS[k2] || "focus"}.webp" alt="" width="560" height="560" loading="lazy" /></span>
        <span class="pack-num acko-text-label-sm-medium" aria-hidden="true">0${i + 1}</span>
        <span class="pack-text">
          <span class="pack-key acko-text-label-md-medium">${k2}</span>
          <span class="pack-us acko-text-heading-lg">${us}</span>
          <s class="pack-other acko-text-label-sm-medium"><span class="sr-only">Other agents: </span>${other}</s>
        </span>
      </div></li>`).join("");
  $("[data-fine-packs]").textContent = D.compareNote;

  /* ═════════════════ 6 · Hats ring ═════════════════ */
  const hatSec = $("#hats"), ringEl = $(".ring"), hatImg = $("[data-hat-img]"), hatName = $("[data-hat-name]");
  const hatCat = $("[data-hat-cat]"), hatN = $("[data-hat-n]");
  const N = D.hats.length;
  $("[data-hat-total]").textContent = String(N);
  hatSec.style.height = `${100 + N * 22}vh`;
  const hatBtns = D.hats.map(([img, name], i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "ring-hat"; b.setAttribute("role", "listitem");
    b.setAttribute("aria-label", `Octo dressed as ${name.toLowerCase()}`);
    b.innerHTML = `<img src="${HD(img)}" alt="" loading="lazy" />`;
    b.addEventListener("click", () => {
      const top = hatSec.offsetTop + (i / (N - 1)) * (hatSec.offsetHeight - vh);
      scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
    });
    ringEl.appendChild(b);
    return b;
  });
  let curHat = -1, ringRot = 0;
  function drawHats(p) {
    const M = Math.min(vw, vh), R = M * (narrow() ? 0.36 : 0.31);
    const target = p * (N - 1);
    ringRot = reduced ? target : lerp(ringRot, target, 0.18);
    hatBtns.forEach((b, i) => {
      const a = ((i - ringRot) / N) * Math.PI * 2 - Math.PI / 2;
      const d = Math.abs(i - ringRot);
      const s = d < 0.5 ? 1.25 : 1;
      b.style.transform = `translate(${(Math.cos(a) * R).toFixed(1)}px, ${(Math.sin(a) * R).toFixed(1)}px) translate(-50%, -50%) scale(${s})`;
      b.classList.toggle("is-on", d < 0.5);
    });
    const cur = clamp(Math.round(ringRot), 0, N - 1);
    if (cur !== curHat) {
      curHat = cur;
      const [img, name, cat] = D.hats[cur];
      hatImg.src = HD(img); hatImg.alt = `Octo dressed as ${name.toLowerCase()}`;
      hatName.textContent = name; hatCat.textContent = cat;
      hatN.textContent = String(cur + 1).padStart(2, "0");
      if (!reduced) { hatImg.classList.remove("is-pop"); void hatImg.offsetWidth; hatImg.classList.add("is-pop"); }
    }
  }

  /* ═════════════════ 7 · Footer: Octos fall where you move ═════════════════ */
  const foot = $(".foot"), fall = document.createElement("div");
  fall.className = "foot-fall"; fall.setAttribute("aria-hidden", "true");
  foot.appendChild(fall);
  /* The sharp, close-cropped stills: every wardrobe outfit plus a few happy moments */
  const DROP_POSES = D.hats.map(([img]) => img).concat(["m-hug", "m-play", "m-gift", "m-idea", "m-camera", "m-peek"]);
  const drops = [];
  let lastDrop = null;
  function spawnDrop(x, y, push) {
    if (reduced) return;
    if (drops.length >= 48) drops.shift().el.remove();
    const el = document.createElement("img");
    el.src = HD(DROP_POSES[Math.floor(Math.random() * DROP_POSES.length)]); el.alt = ""; el.className = "drop";
    const size = 64 + Math.random() * 56;
    el.style.width = el.style.height = `${size.toFixed(0)}px`;
    fall.appendChild(el);
    drops.push({ el, x, y, size, vx: push * 0.3 + (Math.random() - 0.5) * 280, vy: -(180 + Math.random() * 340),
      rx: 0, ry: 0, rz: Math.random() * 40 - 20, vrx: (Math.random() - 0.5) * 700, vry: (Math.random() - 0.5) * 900, vrz: (Math.random() - 0.5) * 260 });
  }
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
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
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
      const before = glide.target, last = snapPoints().at(-1);
      glide.target = clamp(glide.target + dy, 0, document.documentElement.scrollHeight - vh);
      /* Scrolling back up stops at the top of The problem first; from there each scroll is one screen again */
      if (!reduced && before > last + 2 && glide.target < last) { glide.target = last; snap.lockUntil = now + 200; }
      glide.active = true;
    }, { passive: false });
    const stop = () => { glide.active = false; };
    addEventListener("keydown", stop);
    addEventListener("pointerdown", stop);
    document.addEventListener("click", (e) => { if (e.target.closest("a[href^='#'], .ring-hat")) stop(); });
  }
  /* ═════════════════ Snaps at the top ═════════════════
     One scroll, swipe or key press moves a whole screen: Hello → Meet Octo → the intro video → The problem
     (the video closes back into a circle on the way).
     The move is a timed glide, so each scene still plays through on the way. Past the video, scrolling is free. */
  const snap = { tween: null, lockUntil: 0 };
  /* Sine in-out: soft start and stop, and a peak speed half that of the cubic curve */
  const easeSnap = (k) => -(Math.cos(Math.PI * k) - 1) / 2;
  const docTop = (el) => el.getBoundingClientRect().top + scrollY;
  const snapPoints = () => [
    0,
    Math.round(docTop(hello) + 0.78 * (hello.offsetHeight - vh)), /* Meet Octo, fully built */
    Math.round(docTop(intro) + 0.38 * (intro.offsetHeight - vh)), /* the video frame, fully open */
    Math.round(docTop($("#problem"))), /* the next section, with the video scrolled away */
  ];
  const snapTo = (y) => {
    const from = scrollY;
    snap.tween = { from, to: y, t0: performance.now(), dur: clamp((Math.abs(y - from) / vh) * 560, 900, 1400) };
    glide.active = false;
  };
  /* Moves one screen in that direction if we're in the top screens; false when scrolling should be free */
  const snapStep = (dir) => {
    if (reduced) return false;
    const P = snapPoints(), last = P[P.length - 1], y = scrollY;
    if (dir > 0 && y < last - 2) { snapTo(P.find((p) => p > y + 2)); return true; }
    if (dir < 0 && y > 2 && y <= last + 2) { snapTo([...P].reverse().find((p) => p < y - 2)); return true; }
    return false;
  };
  /* Swallow the rest of one gesture (a trackpad keeps sending scroll for a moment after the swipe) */
  const swallow = (now) => {
    if (snap.tween || now < snap.lockUntil) { snap.lockUntil = Math.max(snap.lockUntil, now + 200); return true; }
    return false;
  };
  if (!reduced) {
    if (!glide.on) {
      /* Touch: a swipe in the top screens moves one screen */
      let ty = null;
      addEventListener("touchstart", (e) => { ty = e.touches.length === 1 ? e.touches[0].clientY : null; }, { passive: true });
      addEventListener("touchmove", (e) => {
        if (ty === null) return;
        const dy = ty - e.touches[0].clientY, last = snapPoints().at(-1);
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
    if (e.target.classList.contains("figure")) {
      const go = () => (snap.tween ? requestAnimationFrame(go) : setTimeout(countUp, 150)); /* wait for a snap move to land */
      go();
    }
  }), { rootMargin: "0px 0px -12% 0px" });
  $$(".word, .ringcard, .pack, .sec-head, .foot, .figure, .gap-line").forEach((el) => io.observe(el));

  /* ═════════════════ Pills: active section ═════════════════ */
  const pills = $$(".pill[data-sec]");
  const secs = pills.map((p) => document.getElementById(p.dataset.sec));
  function drawPills() {
    let on = null;
    secs.forEach((s) => { const r = s.getBoundingClientRect(); if (r.top <= (s === intro ? 1 : vh * 0.4) && r.bottom > vh * 0.4) on = s.id; /* the intro overlaps the hello, so it counts once pinned */ });
    pills.forEach((p) => p.classList.toggle("is-on", p.dataset.sec === on));
  }

  /* ═════════════════ Loop ═════════════════ */
  addEventListener("resize", () => { vw = innerWidth; vh = innerHeight; }, { passive: true });
  const inView = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < vh; };
  let lastT = 0;
  function frameLoop(t) {
    const dt = Math.min(0.05, (t - lastT) / 1000 || 0); lastT = t;
    drawSnap(t);
    drawGlide();
    if (inView(hello)) drawHello(secP(hello).p, t); else playTiles(false);
    const ip = secP(intro);
    if (inView(intro) || wantPlay) drawIntro(ip.p, ip.r);
    const dv = inView(deck);
    if (dv !== deckOn) { deckOn = dv; playCard(); }
    if (dv) drawDeck();
    if (inView(stack)) { drawBands(); FLOWS.forEach((f) => { if (inView(f.el)) drawFlow(f, dt); }); }
    SAYS.forEach((sy) => { const v = inView(sy.wrap); if (v !== sy.on) { sy.on = v; playSay(sy); } if (v) drawSay(sy, dt); });
    if (inView(hatSec)) drawHats(secP(hatSec).p);
    drawDrops(dt);
    drawPills();
    requestAnimationFrame(frameLoop);
  }
  /* The character clips start and end as a plain Octo; the costume or prop is on in the middle.
     Each clip loops through that middle part only, so the right outfit always shows. */
  /* Each clip is fetched whole shortly before it scrolls into view, so jumping inside it works
     even on a simple local server that can't send part of a file. */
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

  requestAnimationFrame(frameLoop);
})();
