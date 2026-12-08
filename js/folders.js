/* Where this goes: three glass folders (after Glass Folder Cards on 21st.dev, rebuilt without React).
   Each folder has three layers, back to front: a back panel holding a painted print, the folder's
   contents, and a frosted glass front panel that blurs whatever sits behind it.
   - Rest: closed; the tops of the contents just show above the glass.
   - Hover or focus: the glass leans toward you on its bottom edge and the contents lift a little.
   - Open (click, Enter, Space): the glass leans further and the contents rise and fan out.
     Escape or a press outside closes it.
   The prints are painted once, in the site's purples, over a few frames so nothing stutters. */
(() => {
  "use strict";
  const D = window.OCTO;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const host = document.querySelector(".folders");
  if (!D || !host) return;
  const C = (n) => `assets/char/${n}.webp`;

  /* ── The prints: a folded noise field, shaded like a liquid surface ── */
  const hexToRgb = (hex) => {
    let h = hex.replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const rng = (seed) => {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  function makeFbm(seed) {
    const r = rng(seed), perm = new Uint8Array(512), grad = new Float32Array(512), p = [];
    for (let i = 0; i < 256; i++) p.push(i);
    for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
    for (let i = 0; i < 256; i++) { const a = r() * Math.PI * 2; grad[i * 2] = Math.cos(a); grad[i * 2 + 1] = Math.sin(a); }
    const noise = (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
      const h00 = perm[X + perm[Y]] * 2, h10 = perm[X + 1 + perm[Y]] * 2, h01 = perm[X + perm[Y + 1]] * 2, h11 = perm[X + 1 + perm[Y + 1]] * 2;
      const d00 = grad[h00] * xf + grad[h00 + 1] * yf, d10 = grad[h10] * (xf - 1) + grad[h10 + 1] * yf;
      const d01 = grad[h01] * xf + grad[h01 + 1] * (yf - 1), d11 = grad[h11] * (xf - 1) + grad[h11 + 1] * (yf - 1);
      const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
      return d00 + u * (d10 - d00) + v * (d01 - d00 + u * (d11 - d01 - d10 + d00));
    };
    return (x, y, oct) => {
      let sum = 0, amp = 0.5;
      for (let i = 0; i < oct; i++) {
        sum += amp * noise(x, y);
        const nx = 1.6 * x + 1.2 * y + 7.1; y = -1.2 * x + 1.6 * y + 3.3; x = nx; amp *= 0.5;
      }
      return sum;
    };
  }
  function artJob(width, height, recipe, seed) {
    const w = Math.max(1, Math.round(width)), h = Math.max(1, Math.round(height));
    const stops = recipe.colors.map((c, i) => ({ t: i / (recipe.colors.length - 1), c: hexToRgb(c) }));
    const scale = recipe.scale, warp = recipe.warp, gloss = recipe.gloss, veins = recipe.veins, streak = recipe.style === "streak";
    const fbm = makeFbm(seed * 977 + 13), r = rng(seed + 1), ox = r() * 50, oy = r() * 50;
    const angle = recipe.angle + (r() - 0.5) * 0.5, ca = Math.cos(angle), sa = Math.sin(angle), m = Math.min(w, h);
    const gw = Math.ceil(w / 2) + 3, gh = Math.ceil(h / 2) + 3;
    const G = new Float32Array(gw * gh), GQ = new Float32Array(gw * gh), F = new Float32Array(w * h), Q = new Float32Array(w * h);
    const pixels = new Uint8ClampedArray(w * h * 4);
    let row = 0;
    const field = (gy) => {
      for (let gx = 0; gx < gw; gx++) {
        const u = ((gx - 1) * 2 - w / 2) / m, v = ((gy - 1) * 2 - h / 2) / m;
        let px = (u * ca - v * sa) * scale, py = (u * sa + v * ca) * scale;
        if (streak) { px *= 0.14; py *= 2.2; }
        px += ox; py += oy;
        const qx = fbm(px, py, 3), qy = fbm(px + 5.2, py + 1.3, 3);
        const rx = fbm(px + warp * qx + 1.7, py + warp * qy + 9.2, 3), ry = fbm(px + warp * qx + 8.3, py + warp * qy + 2.8, 3);
        G[gy * gw + gx] = fbm(px + warp * rx, py + warp * ry, 4);
        GQ[gy * gw + gx] = Math.sqrt(qx * qx + qy * qy);
      }
    };
    const upsample = () => {
      const cr = (a, b, c, d) => (-a + 9 * b + 9 * c - d) / 16, T = new Float32Array(w * gh);
      for (let gy = 0; gy < gh; gy++) {
        const o = gy * gw;
        for (let x = 0; x < w; x++) { const c = (x >> 1) + 1; T[gy * w + x] = x & 1 ? cr(G[o + c - 1], G[o + c], G[o + c + 1], G[o + c + 2]) : G[o + c]; }
      }
      for (let y = 0; y < h; y++) {
        const c = (y >> 1) + 1;
        for (let x = 0; x < w; x++) {
          F[y * w + x] = y & 1 ? cr(T[(c - 1) * w + x], T[c * w + x], T[(c + 1) * w + x], T[(c + 2) * w + x]) : T[c * w + x];
          const gx = (x >> 1) + 1, q0 = GQ[c * gw + gx], qx = x & 1 ? (q0 + GQ[c * gw + gx + 1]) / 2 : q0;
          const q1 = y & 1 ? (x & 1 ? (GQ[(c + 1) * gw + gx] + GQ[(c + 1) * gw + gx + 1]) / 2 : GQ[(c + 1) * gw + gx]) : qx;
          Q[y * w + x] = (qx + q1) / 2;
        }
      }
    };
    const colorize = () => {
      const sample = [], stride = Math.max(1, Math.floor(F.length / 4096));
      for (let i = 0; i < F.length; i += stride) sample.push(F[i]);
      sample.sort((a, b) => a - b);
      const lo = sample[Math.floor(sample.length * 0.02)], hi = sample[Math.floor(sample.length * 0.98)], k = 1 / (hi - lo || 1);
      const lx = -0.55, ly = -0.65, lz = 0.52, slope = k * m * 0.012;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          let t = Math.min(1, Math.max(0, (F[i] - lo) * k)), j = 1;
          while (j < stops.length - 1 && stops[j].t < t) j++;
          const a = stops[j - 1], b = stops[j];
          let f = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t || 1)));
          f = f * f * (3 - 2 * f);
          const gx = (F[x < w - 1 ? i + 1 : i] - F[x > 0 ? i - 1 : i]) * slope, gy = (F[y < h - 1 ? i + w : i] - F[y > 0 ? i - w : i]) * slope;
          const nd = (-gx * lx - gy * ly + lz) / Math.sqrt(gx * gx + gy * gy + 1);
          const spec = Math.pow(Math.max(0, nd), 24) * gloss * 255;
          const silk = 1 + 0.035 * Math.sin(t * 150 + Q[i] * 24), vein = veins * Math.max(0, 1 - Math.abs(Q[i] - 0.42) * 14) * 0.6;
          const lit = (0.82 + 0.28 * nd) * silk * (1 - vein);
          pixels[i * 4] = (a.c[0] + (b.c[0] - a.c[0]) * f) * lit + spec;
          pixels[i * 4 + 1] = (a.c[1] + (b.c[1] - a.c[1]) * f) * lit + spec;
          pixels[i * 4 + 2] = (a.c[2] + (b.c[2] - a.c[2]) * f) * lit + spec;
          pixels[i * 4 + 3] = 255;
        }
      }
    };
    return { w, h, pixels, step(rows) {
      if (row >= gh) return true;
      const end = Math.min(gh, row + rows);
      while (row < end) field(row++);
      if (row < gh) return false;
      upsample(); colorize(); return true;
    } };
  }
  /* One painter for all three: a few milliseconds a frame, one print at a time */
  const queue = [];
  let pumping = false;
  function paint(canvas, recipe, seed) {
    queue.push({ canvas, job: artJob(canvas.width, canvas.height, recipe, seed) });
    if (pumping) return;
    pumping = true;
    const tick = () => {
      const until = performance.now() + 7;
      while (queue.length && performance.now() < until) {
        const q = queue[0];
        if (q.job.step(4)) {
          queue.shift();
          q.canvas.getContext("2d").putImageData(new ImageData(q.job.pixels, q.job.w, q.job.h), 0, 0);
          q.canvas.dataset.ready = "";
        }
      }
      if (queue.length) requestAnimationFrame(tick); else pumping = false;
    };
    requestAnimationFrame(tick);
  }

  /* ── The folders ── */
  const W = 340, H = 272, HEADROOM = 54, FRONT_H = H - 74;
  const BACK_PATH = "M0 56A22 22 0 0 1 22 34L146 34C170 34 172 0 198 0L318 0A22 22 0 0 1 340 22L340 250A22 22 0 0 1 318 272L22 272A22 22 0 0 1 0 250Z";
  const FRONT_PATH = `M0 22A22 22 0 0 1 22 0L118 0C144 0 146 32 172 32L318 32A22 22 0 0 1 340 54L340 ${FRONT_H - 22}A22 22 0 0 1 318 ${FRONT_H}L22 ${FRONT_H}A22 22 0 0 1 0 ${FRONT_H - 22}Z`;
  const ART = {
    /* deep plum ink folding through grape and lilac */
    plum: { style: "marble", colors: ["#080111", "#220442", "#4c1483", "#7b33bb", "#a250e2", "#dab9f2", "#f4edf8"], scale: 0.7, warp: 3.2, angle: -0.5, gloss: 0.45, veins: 0.35 },
    /* a long exposure of lilac and violet */
    lilac: { style: "streak", colors: ["#f4edf8", "#dab9f2", "#b066ef", "#7b33bb", "#c48af0", "#e8d9f0", "#ffffff"], scale: 0.7, warp: 1.5, angle: -0.62, gloss: 0.2, veins: 0 },
    /* pale, nearly white, for what comes later */
    mist: { style: "streak", colors: ["#ffffff", "#f4edf8", "#e8d9f0", "#dab9f2", "#c48af0", "#e8d9f0", "#ffffff"], scale: 0.7, warp: 1.6, angle: 0.35, gloss: 0.25, veins: 0 },
  };
  const FOLDERS = [
    { tone: "dark", art: "plum", seed: 3, files: [
      { name: "Health insurance", char: "c-health-claims" }, { name: "Car insurance", char: "c-car-insurance" },
      { name: "Life insurance", char: "c-life-insurance" }, { name: "Advice", char: "c-policy-advisor" }] },
    { tone: "light", art: "lilac", seed: 7, files: [
      { name: "Property tax" }, { name: "FASTag" }, { name: "PUCC" }, { name: "Rent agreement" }] },
    { tone: "light", art: "mist", seed: 11, files: [
      { name: "Yearly budgets", meta: "₹50,000 to ₹1 lakh" }, { name: "Savings" }, { name: "Investments" }] },
  ];
  const slot = (i, n) => (n <= 1 ? 0 : (i / (n - 1)) * 2 - 1);

  const roots = FOLDERS.map((f, fi) => {
    const [title, when, about] = D.stages[fi];
    const n = f.files.length, items = `${n} item${n === 1 ? "" : "s"}`;
    const root = document.createElement("li");
    root.className = "gf-root";
    root.dataset.tone = f.tone;
    const jit = rng(fi * 31 + 5);
    root.innerHTML = `
      <div class="gf-stage">
        <div class="gf-tilt">
          <div class="gf-shadow" aria-hidden="true"></div>
          <div class="gf-back" style="clip-path: path('${BACK_PATH}')" aria-hidden="true"><canvas class="gf-art"></canvas><div class="gf-back-sheen"></div></div>
          <ul class="gf-files" aria-label="${title}: what's inside">${f.files.map((file, i) => `
            <li class="gf-sheet${file.char ? " gf-sheet--pic" : ""}" style="--gf-slot: ${slot(i, n)}; --gf-depth: ${n - 1 - i}; --gf-jx: ${((jit() - 0.5) * 10).toFixed(2)}px; --gf-jr: ${((jit() - 0.5) * 3.2).toFixed(2)}deg; z-index: ${i + 1}">
              ${file.char ? `<img class="gf-sheet-art" src="${C(file.char)}" alt="" width="360" height="360" loading="lazy" />`
                : `<span class="gf-lines" aria-hidden="true"><i style="width: 86%"></i><i style="width: 92%"></i><i style="width: 64%"></i><i style="width: 88%"></i><i style="width: 42%"></i></span>`}
              <span class="gf-sheet-head"><span class="gf-sheet-name acko-text-label-md-medium">${file.name}</span>${file.meta ? `<span class="gf-sheet-meta acko-text-label-sm-medium">${file.meta}</span>` : ""}</span>
            </li>`).join("")}
          </ul>
          <div class="gf-front" style="clip-path: path('${FRONT_PATH}')">
            <div class="gf-tint" aria-hidden="true"></div>
            <div class="gf-spec" aria-hidden="true"></div>
            <svg class="gf-rim" viewBox="0 0 ${W} ${FRONT_H}" aria-hidden="true"><path d="${FRONT_PATH}" /></svg>
            <button type="button" class="gf-hit" aria-expanded="false" aria-label="Open ${title}, ${when.toLowerCase()}, ${items}"></button>
            <div class="gf-label">
              <span class="gf-when acko-text-label-sm-semibold">${when}</span>
              <span class="gf-title acko-text-heading-lg">${title}</span>
              <span class="gf-about acko-text-body-md-regular">${about}</span>
            </div>
          </div>
        </div>
      </div>`;
    host.appendChild(root);
    const canvas = $q(root, ".gf-art"), dpr = Math.min(1.5, Math.max(1, devicePixelRatio || 1));
    canvas.width = Math.round((W + 24) * dpr); canvas.height = Math.round((H + 24) * dpr);
    root._paint = () => paint(canvas, ART[f.art], f.seed);
    root._label = { title, when, items };
    return root;
  });
  function $q(el, s) { return el.querySelector(s); }

  /* Scale each folder to its column; the drawing itself stays 340 by 272 */
  const fit = () => roots.forEach((r) => {
    const k = r.clientWidth / W;
    $q(r, ".gf-stage").style.transform = `translateY(${(HEADROOM * k).toFixed(2)}px) scale(${k.toFixed(4)})`;
    r.style.height = `${((H + HEADROOM) * k).toFixed(1)}px`;
  });
  fit();
  if ("ResizeObserver" in window) new ResizeObserver(fit).observe(host); else addEventListener("resize", fit);

  /* Open and close */
  const setOpen = (r, on) => {
    r.toggleAttribute("data-open", on);
    const b = $q(r, ".gf-hit"), l = r._label;
    b.setAttribute("aria-expanded", String(on));
    b.setAttribute("aria-label", `${on ? "Close" : "Open"} ${l.title}, ${l.when.toLowerCase()}, ${l.items}`);
  };
  roots.forEach((r) => {
    $q(r, ".gf-hit").addEventListener("click", () => setOpen(r, !r.hasAttribute("data-open")));
    /* The light and the tilt follow the pointer */
    if (!reduced) {
      let raf = 0, px = 0, py = 0;
      const write = () => { raf = 0; r.style.setProperty("--gf-px", px.toFixed(3)); r.style.setProperty("--gf-py", py.toFixed(3)); };
      r.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        const b = r.getBoundingClientRect();
        px = ((e.clientX - b.left) / b.width) * 2 - 1; py = ((e.clientY - b.top) / b.height) * 2 - 1;
        if (!raf) raf = requestAnimationFrame(write);
      });
      r.addEventListener("pointerleave", () => { px = 0; py = 0; if (!raf) raf = requestAnimationFrame(write); });
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    roots.forEach((r) => { if (r.hasAttribute("data-open")) { setOpen(r, false); $q(r, ".gf-hit").focus(); } });
  });
  document.addEventListener("pointerdown", (e) => roots.forEach((r) => { if (r.hasAttribute("data-open") && !r.contains(e.target)) setOpen(r, false); }));

  /* Paint the prints and put each folder together the first time it comes on screen, one after another */
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const i = roots.indexOf(e.target);
    e.target._paint();
    setTimeout(() => e.target.setAttribute("data-entered", ""), reduced ? 0 : i * 140);
  }), { threshold: 0.25 });
  roots.forEach((r) => io.observe(r));
})();
