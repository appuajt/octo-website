/* Octo v2 — the home page (index.html): Hello, Meet Octo, the intro video, the problem, what Octo does,
   how it works and where it goes. Shared parts (cursor, scrolling, footer, pills, clips, loop) are in common.js. */
(() => {
  "use strict";
  const K = window.OctoKit, D = K.D, V2 = D.v2;
  const { $, $$, A, C, CLIP, clamp, lerp, range, easeInOut, easeOut, reduced, narrow, esc, wrapIdx, wrapOff, inView, secP, scrambler, snap } = K;
  let vw = innerWidth, vh = innerHeight;
  addEventListener("resize", () => { vw = innerWidth; vh = innerHeight; }, { passive: true });

  /* A seeded random, so the circles land in the same place every visit */
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const rr = (a, b) => a + rnd() * (b - a);

  /* Preload what the scroll swaps in */
  const pre = new Set();
  for (let i = 0; i < 8; i++) pre.add(`spin-${i}`);
  V2.builtFrom.forEach(([, , img]) => pre.add(img));
  V2.heroPoses.forEach(([img]) => pre.add(img));
  pre.forEach((n) => { new Image().src = A(n); });

  /* ═════════════════ 1 · Hello ═════════════════
     A sphere of circles turns slowly around Octo. Scrolling flies the camera through it:
     near circles grow, blur and pass behind you, the "Hi, I'm Octo." letters scatter, and four circles
     are left in a calm frame while the headline scrambles in. */
  const hello = $("#hello"), cloud = $(".cloud"), core = $(".core"), coreWord = $(".core-word"), ticker = $(".ticker");
  coreWord.innerHTML = [..."Hi, I'm Octo."].map((c) => {
    const ang = Math.random() * Math.PI * 2, dist = 80 + Math.random() * 260;
    return `<span style="--dx:${(Math.cos(ang) * dist).toFixed(1)}; --dy:${(Math.sin(ang) * dist).toFixed(1)}; --rot:${(Math.random() * 80 - 40).toFixed(0)}">${c === " " ? "&nbsp;" : c}</span>`;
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
     "Keeps track of ___": every 3 seconds the word rolls to the next one and Octo
     changes costume to match. It loops, runs only while on screen, and has a pause button. */
  const SAY_HOLD = 3, SAY_ROLL = 0.8; /* a new word every 3 seconds (the roll is part of that), seconds for the roll */
  const TRACK_CHARS = {
    "Health insurance": "c-health-claims", "Car insurance": "c-car-insurance", "Life insurance": "c-life-insurance",
    "Property tax": "m-explore", PUCC: "c-mechanic", FASTag: "c-roadside-assistance", "Health checkup": "c-doctor-health",
    "Rent agreement": "c-claims-advisor",
  };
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
  ];
  if (document.fonts) document.fonts.ready.then(() => SAYS.forEach((s) => s.measure()));
  addEventListener("resize", () => SAYS.forEach((s) => s.measure()), { passive: true });
  const playSay = (s) => s.vids.forEach((v, i) => {
    if (s.on && i === s.cur && !reduced) { const pr = v.play(); if (pr) pr.catch(() => {}); } else v.pause();
  });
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
  /* Each band's cards sit in a grid of hover-reveal cards (after the hover reveal cards on 21st.dev): hover or
     tab to one and it steps forward while the others step back. Each card has an Octo from the character set. */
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
  /* Every card shows at once, in a grid: four across, three across for six cards, two for Act.
     A card with its own control (the budget slider) is reached through that control; the others take focus. */
  const cardsHTML = (b) => {
    const cards = b.cards(), n = cards.length, cols = n <= 2 ? 2 : n === 4 ? 4 : 3;
    return `<ul class="rcards${b.id === "band-act" ? " rcards-soft" : ""}" data-cols="${cols}" style="--cols: ${cols}" aria-label="Built to ${b.word}">
        ${cards.map((c) => `<li class="fcard ${c.cls || ""}"${c.html.includes("<input") ? "" : ` tabindex="0"`}>${c.html}</li>`).join("")}
      </ul>`;
  };
  stack.innerHTML = BANDS.map((b, i) => `<article class="band band-${i} band-${b.tone}" id="${b.id}" aria-labelledby="${b.id}-t">
      <header class="band-head">
        <span class="band-num acko-text-display-2xl" aria-hidden="true">0${i + 1}</span>
        <h3 class="band-word acko-text-display-2xl" id="${b.id}-t"><span class="sr-only">Built to ${b.word}</span><span class="band-lead" aria-hidden="true">Built to</span> <span class="band-vis" aria-hidden="true"></span></h3>
        <span class="band-meta acko-text-label-md-medium">${b.meta}</span>
      </header>
      <div class="band-main">
        <p class="band-lede acko-text-heading-2xl">${b.lede}</p>
        <span class="band-art" aria-hidden="true"><video muted loop playsinline${reduced ? "" : " autoplay"} preload="none" poster="${C(b.art)}"><source src="${CLIP(b.art)}" type="video/webm" /></video></span>
      </div>
      ${cardsHTML(b)}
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

  /* The budget slider and the list of what fits it */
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

  /* ═════════════════ The problem, as a scroll-driven sequence ═════════════════ */
  /* After a kinetic type reference. Pinned for three screens, in three parts:
     A (p 0–0.4) the sentence starts large on "A human", shrinks to size and pans past word by word; earlier words fade
       and the agent's four jobs carry a pink-to-violet gradient.
     B (0.34–0.66) a vivid aurora fills the screen behind "Digital customers" in huge white type, which slides in,
       drifts, then rushes past the camera.
     C (0.6–1) on light again, "Digital customers have" and a white pill that rolls through what they lack and lands on
       "nothing like it.", over pill-shaped rings that open outward like a tunnel.
     The words are problemFx in content.js. With reduced motion the whole block is hidden and the plain heading shows. */
  const FX = D.problemFx, pk = $(".pk");
  const pkLine = $(".pk-line", pk), pkTrack = $(".pk-track", pk), pkBig = $(".pk-big", pk), pkC = $(".pk-c", pk);
  const pkPill = $(".pk-pill", pk), pkAur = $(".pk-aurora", pk), pkEye = $(".pk-eyebrow", pk), pkRingBox = $(".pk-rings", pk);
  const pkToks = []; { let key = false;
    FX.line.split(" ").forEach((w) => {
      if (w.startsWith("[")) { key = true; w = w.slice(1); }
      const k = key; if (w.endsWith("]")) { key = false; w = w.slice(0, -1); }
      pkToks.push({ w, k });
    }); }
  pkTrack.innerHTML = pkToks.map((o) => `<span class="pk-w${o.k ? " pk-key" : ""}">${esc(o.w)}</span>`).join(" ");
  pkBig.innerHTML = FX.big.map((w) => `<span>${esc(w)}</span>`).join("");
  $(".pk-have", pk).textContent = FX.have;
  pkPill.innerHTML = FX.pills.map((w, i) => `<span${i === FX.pills.length - 1 ? ` class="pk-last"` : ""}>${esc(w)}</span>`).join("");
  const pkWs = $$(".pk-w", pkTrack), pkBigWs = $$("span", pkBig), pkPills = $$("span", pkPill), NW = pkWs.length, NP = pkPills.length;
  const RINGS = 8;
  pkRingBox.innerHTML = `<i class="pk-ring"></i>`.repeat(RINGS);
  const pkRings = $$(".pk-ring", pkRingBox);
  /* Sizes are read on load, resize and once the font is in; each frame only writes */
  let pkM = null;
  const pkMeasure = () => {
    if (!pk.offsetWidth) return;
    const t0 = pkTrack.offsetLeft;
    const fs = parseFloat(getComputedStyle(pkPill).fontSize) || 24;
    pkM = {
      W: pk.offsetWidth, H: vh, x0: t0,
      c01: (pkWs[0].offsetLeft + pkWs[1].offsetLeft + pkWs[1].offsetWidth) / 2 - t0, /* the middle of "A human" */
      cx: pkWs.map((w) => w.offsetLeft - t0 + w.offsetWidth / 2),
      pw: pkPills.map((s) => s.offsetWidth + fs * 1.8),
    };
    /* One gradient runs across each highlighted phrase, rather than starting again on every word */
    let run = [];
    const paint = () => {
      if (!run.length) return;
      const x0 = run[0].offsetLeft, w = run[run.length - 1].offsetLeft + run[run.length - 1].offsetWidth - x0;
      run.forEach((el) => { el.style.backgroundSize = `${w}px 100%`; el.style.backgroundPosition = `${x0 - el.offsetLeft}px 0`; });
      run = [];
    };
    pkWs.forEach((el, k) => { if (pkToks[k].k) run.push(el); else paint(); if (pkToks[k].k && /[,.]$/.test(pkToks[k].w)) paint(); });
    paint();
    /* The rings frame the line at its widest pill */
    pkPill.style.width = `${Math.max(...pkM.pw)}px`;
    pkM.cW = pkC.offsetWidth; pkM.cH = pkC.offsetHeight;
  };
  addEventListener("resize", () => { pkM = null; }, { passive: true });
  if (document.fonts) document.fonts.ready.then(() => { pkM = null; });
  /* The word each part of the pan is centred on: "A human" first, then each word in turn */
  const pkAt = (k) => 0.04 + ((k - 0.5) / (NW - 1.5)) * 0.86;
  function drawProblem(p) {
    if (!pkM) pkMeasure();
    if (!pkM) return;
    const { W, H, cx } = pkM;

    /* A: the sentence */
    const a = range(p, 0, 0.36);
    const fi = lerp(0.5, NW - 1, range(a, 0.04, 0.9));
    const i0 = Math.floor(fi), i1 = Math.min(NW - 1, i0 + 1);
    const fx = fi < 1 ? lerp(pkM.c01, cx[1], (fi - 0.5) * 2) : lerp(cx[i0], cx[i1], fi - i0);
    const s = lerp(narrow() ? 1.7 : 2.3, 1, easeInOut(range(a, 0, 0.16)));
    const tx = lerp(0.5, 0.6, range(a, 0, 0.3)) * W - fx * s - pkM.x0;
    const out = easeInOut(range(p, 0.33, 0.41));
    pkTrack.style.transform = `translate3d(${tx.toFixed(1)}px, ${(-out * 6).toFixed(2)}vh, 0) scale(${(s * (1 + out * 0.25)).toFixed(4)})`;
    pkLine.style.opacity = String(1 - out);
    pkWs.forEach((el, k) => {
      const rev = k < 2 ? 1 : easeOut(range(a, pkAt(k) - 0.07, pkAt(k) - 0.01));
      const past = range(fi - k, 3.5, 6.5);
      el.style.opacity = (rev * (1 - past * (pkToks[k].k ? 0.5 : 0.72))).toFixed(3);
      el.style.transform = rev < 1 ? `translateY(${((1 - rev) * 0.35).toFixed(3)}em)` : "";
    });

    /* B: the aurora and "Digital customers" */
    const aur = range(p, 0.32, 0.41) * (1 - range(p, 0.6, 0.68));
    const b = range(p, 0.34, 0.66);
    pkAur.style.opacity = aur.toFixed(3);
    pkAur.style.transform = aur > 0 ? `translate3d(${((0.5 - b) * 8).toFixed(2)}%, ${((b - 0.5) * 5).toFixed(2)}%, 0) rotate(${(b * 14).toFixed(2)}deg) scale(${(1 + b * 0.18).toFixed(3)})` : "";
    pkEye.style.color = aur > 0.5 ? "var(--surfaceStaticWhite)" : "";
    const zoom = easeInOut(range(p, 0.56, 0.645));
    pkBig.style.opacity = (range(p, 0.36, 0.42) * (1 - zoom)).toFixed(3);
    pkBig.style.transform = `scale(${lerp(1, 3.4, zoom).toFixed(4)})`;
    pkBigWs.forEach((el, i) => {
      const e = easeOut(range(p, 0.36 + i * 0.025, 0.47 + i * 0.025)), dir = i ? -1 : 1;
      const drift = (range(p, 0.42, 0.6) - 0.5) * 8 * dir;
      el.style.transform = `translate3d(${(lerp(22 * dir, 0, e) + drift).toFixed(2)}%, 0, 0) scale(${lerp(1.4, 1, e).toFixed(4)})`;
    });

    /* C: the pill over the rings */
    const cIn = easeOut(range(p, 0.6, 0.68));
    const end = easeInOut(range(p, 0.88, 0.97));
    pkC.style.opacity = cIn.toFixed(3);
    pkC.style.transform = `scale(${(lerp(0.82, 1, cIn) * (1 + end * 0.12)).toFixed(4)})`;
    const q = range(p, 0.66, 0.9) * (NP - 1), st = Math.min(NP - 1, Math.floor(q));
    const pos = st + easeInOut(range(q - st, 0.5, 1));
    const j0 = Math.floor(pos), j1 = Math.min(NP - 1, j0 + 1);
    pkPill.style.width = `${lerp(pkM.pw[j0], pkM.pw[j1], pos - j0).toFixed(1)}px`;
    pkPills.forEach((el, j) => {
      const d = j - pos;
      el.style.opacity = (1 - Math.min(1, Math.abs(d))).toFixed(3);
      el.style.transform = `translate(-50%, calc(-50% + ${(d * 110).toFixed(1)}%))`;
    });
    const rOn = range(p, 0.58, 0.68);
    pkRingBox.style.opacity = rOn.toFixed(3);
    if (rOn > 0) {
      const z = range(p, 0.58, 1) * 3.2, reach = Math.max(W, H) * 1.5;
      pkRings.forEach((el, i) => {
        const u = (((i / RINGS + z / RINGS) % 1) + 1) % 1, g = Math.pow(u, 1.7) * reach;
        el.style.width = `${(pkM.cW + 48 + g * (W / Math.max(W, H))).toFixed(1)}px`;
        el.style.height = `${(pkM.cH + 40 + g * (H / Math.max(W, H))).toFixed(1)}px`;
        el.style.opacity = (range(u, 0, 0.12) * (1 - range(u, 0.75, 1))).toFixed(3);
      });
    }
  }

  /* ═════════════════ The problem ═════════════════ */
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

  /* ═════════════════ Snaps at the top ═════════════════
     One scroll, swipe or key press moves a whole screen: Hello → Meet Octo → the intro video → The problem
     (the video closes back into a circle on the way). Past the video, scrolling is free. Run by common.js. */
  const docTop = (el) => el.getBoundingClientRect().top + scrollY;
  K.snapPoints = () => [
    0,
    Math.round(docTop(hello) + 0.78 * (hello.offsetHeight - vh)), /* Meet Octo, fully built */
    Math.round(docTop(intro) + 0.38 * (intro.offsetHeight - vh)), /* the video frame, fully open */
    Math.round(docTop(problemSec)), /* the next section, with the video scrolled away */
  ];

  /* ═════════════════ Each frame ═════════════════ */
  K.frame((t, dt) => {
    if (inView(hello)) drawHello(secP(hello).p, t); else playTiles(false);
    const ip = secP(intro);
    if (inView(intro) || wantPlay) drawIntro(ip.p, ip.r);
    const dv = inView(deck);
    if (dv !== deckOn) { deckOn = dv; playCard(); }
    if (dv) drawDeck();
    if (!reduced && inView(pk)) drawProblem(secP(pk).p);
    if (inView(stack)) drawBands();
    SAYS.forEach((sy) => { const v = inView(sy.wrap); if (v !== sy.on) { sy.on = v; playSay(sy); } if (v) drawSay(sy, dt); });
  });
  K.start();
})();
