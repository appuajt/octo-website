/* Octo v2 — the Octo trivia page (trivia.html): why Octo is an octopus, how it's different, what it's built
   around, and the wardrobe. Shared parts (cursor, scrolling, footer, pills, clips, loop) are in common.js. */
(() => {
  "use strict";
  const K = window.OctoKit, D = K.D;
  const { $, $$, C, HD, CLIP, clamp, lerp, reduced, narrow, esc, inView, secP } = K;
  let vw = innerWidth, vh = innerHeight;
  addEventListener("resize", () => { vw = innerWidth; vh = innerHeight; }, { passive: true });
  D.hats.forEach(([img]) => { new Image().src = HD(img); });

  /* ═════════════════ Why an octopus: fact cards ═════════════════
     Each card: an Octo, a number, the octopus fact, and how it fits Octo. */
  $(".facts").innerHTML = D.trivia.map(([img, stat, title, body, fit], i) => `<li class="fact fact-${i % 3} reveal">
      <span class="fact-pic"><img src="${HD(img)}" alt="" width="600" height="600" loading="lazy" /></span>
      <span class="fact-stat" aria-hidden="true">${esc(stat)}</span>
      <h3 class="fact-title acko-text-heading-lg">${esc(title)}</h3>
      <p class="fact-body acko-text-body-md-regular">${esc(body)}</p>
      <p class="fact-fit acko-text-body-md-medium"><span class="fact-fit-label acko-text-label-sm-semibold">For Octo</span>${esc(fit)}</p>
    </li>`).join("");
  $("[data-fine-trivia]").textContent = D.triviaNote;

  /* ═════════════════ How it's different ═════════════════ */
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
  $("[data-fine-packs]").textContent = D.compareNote;

  /* ═════════════════ Built around your household ═════════════════
     Picture cards: a 3D icon for each point (a home, a shield with a tick, a folder with a calendar,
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

  /* ═════════════════ The wardrobe: a ring of hats ═════════════════ */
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

  K.frame(() => { if (inView(hatSec)) drawHats(secP(hatSec).p); });
  K.start();
})();
