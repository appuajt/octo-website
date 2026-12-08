# Octo website: guide for coding agents

Read this before you edit the site. OpenCode loads `AGENTS.md` from the repository root automatically. `README.md` describes each section of the site in detail.

## What this is

This is a microsite for **Octo**, a purple octopus character who is the personal assistant inside the ACKO app. It was made for ACKATHON 2026. You move through it by scrolling. It is light lilac and violet, with animated characters.

The site has two pages:

- **`index.html`**, the story. In order: Hello ("Hi, I'm Octo.", a fly-through that opens into the video), Intro video, The problem, What Octo does, How it works (four bands, "01 Built to Advise" to "04 Built to Remember"), Where this goes, and the footer.
- **`trivia.html`**, Octo trivia. In order: Why is Octo an octopus? (six fact cards), How it's different (agent strips), Meet Octo ("Your personal assistant." with character tiles and a cursor trail), Built around your household (five picture cards), The wardrobe (a ring of hats), and the footer.

It is plain HTML, CSS and JavaScript. There is **no build step, framework or package manager**. Don't add one.

## Run it

```bash
python3 -m http.server 8000
```

Open http://localhost:8000.

Always use a server. Opening the HTML files directly breaks the clips and video, because they are loaded with `fetch`.

The simple Python server can't send part of a file. That is why the video and clips are fetched whole. Keep it that way.

## Files

| File | What it holds |
|---|---|
| `index.html` | The story page markup |
| `trivia.html` | The Octo trivia page markup |
| `css/tokens.css` | The ACKO design tokens (light theme): colours, type, radii, shadows, motion. Don't edit it. |
| `css/v2.css` | All the layout and component styles for both pages. The gradient palette (`--gMist` … `--gNight`) is at the top. |
| `js/content.js` | All the words and data: `window.OCTO` (story, pains, jobs, timeline, landscape, compare, hats…), `window.OCTO.v2` (hero, bands) and `window.OCTO.trivia` (the fact cards) |
| `js/common.js` | The parts both pages share, exposed as `window.OctoKit`: helpers, cursor, eased wheel scrolling, snapping, reveal-on-view, pill highlighting, falling Octos in the footer, clip loading, and the frame loop |
| `js/main.js` | Story page behaviour: Hello, intro video (play, pause, sound, timeline), the scroll-driven problem sequence, "Keeps track of" line, bands and carousels, top snap points |
| `js/folders.js` | Story page: the three glass folders in Where this goes |
| `js/trivia.js` | Trivia page behaviour: fact cards, agent strips, Meet Octo (tiles, headline, cursor trail), household cards, ring of hats |
| `assets/` | Images and clips (see below) |

**Script order matters.** Load `content.js`, then `common.js`, then the page's own script. On the story page, `folders.js` comes last.

### How a page script uses OctoKit

```js
const K = window.OctoKit, D = K.D;          // D = window.OCTO
const { $, $$, C, HD, CLIP, clamp, lerp, range, easeOut, easeInOut, reduced, narrow, inView, secP, esc } = K;
K.snapPoints = () => [0];                   // scroll positions to snap between; [0] = no snapping
K.frame((t, dt) => { /* runs every animation frame */ });
K.start();                                   // call once, after building the page's markup
```

- `inView(el)` tells you whether an element is on screen.
- `secP(el).p` gives scroll progress from 0 to 1 through a tall, pinned section.
- `reduced` is true when the user has asked for reduced motion.
- `K.start()` adds the class `is-in` to `.reveal`, `.sec-head`, `.pack`, `.gap-line` and similar elements when they scroll into view.

### Assets

- `assets/char/m-*.webp` and `c-*.webp` are small stills of each Octo moment and costume. Use the `C(name)` helper.
- `assets/char/hd/` holds sharp 600px stills. Use `HD(name)`.
- `assets/char/clips/` holds moving clips with see-through backgrounds. Use `CLIP(name)`. Each clip loops only through its middle part.
- `assets/char/tiles/` holds small looping WebPs for the Meet Octo screen on the trivia page.
- `assets/anim-*.webp` are the animated Octos used in the hero and the footer.
- `assets/icons/` holds the 3D icons on the household cards. They are on a white background, which is blended away with `mix-blend-mode: multiply`.
- `assets/agents/` holds other companies' agent images, for the trivia strips.
- `assets/octo-film.mp4` is the intro video. It is H.264 with `+faststart`.
- `assets/fonts/` is git-ignored because the font is licensed. Never commit it.

## Rules to follow

1. **Bump the cache version after every CSS or JS change.** Every `<link>` and `<script>` in both HTML files ends in `?v=20261210w`. Change it in both files, for example to `20261210x`, *after* the edits are made. Otherwise browsers keep showing the old files.
2. **Use the ACKO design system:**
   - Use tokens from `css/tokens.css` (`--radius*`, `--shadowXs/M/L`, `--dur*`, `--ease*`, `--text*`, `--surface*`), plus the palette at the top of `v2.css`. Don't add new hard-coded colours unless you have to.
   - Type uses the `acko-text-*` classes, such as `acko-text-display-lg`, `acko-text-heading-2xl`, `acko-text-body-lg-regular` and `acko-text-label-md-medium`.
   - Focus rings use `box-shadow` with the grape colour, not `outline`.
   - Put hover styles inside `@media (hover: hover)`.
   - Tap targets must be at least 44px.
   - Never write `transition: all`. List the properties instead.
   - Every animation needs a fallback in the `@media (prefers-reduced-motion: reduce)` block at the end of `v2.css`.
   - Breakpoints are `max-width: 1023px` (tablet) and `max-width: 599px` (phone). Grids go from 3 columns to 2 to 1.
   - Keep copy clear and plain, not playful. Write "ACKO" in capitals.
3. **Accessibility:**
   - Visible text that animates (scrambled or rolling words) has `aria-hidden="true"` and a plain `.sr-only` copy for screen readers.
   - Images that are only decoration get `alt=""`.
   - Each section has `aria-labelledby` pointing at its heading.
4. **Don't mix `::-webkit-…` and `::-moz-…` in one CSS selector list.** One unknown pseudo-element makes the browser drop the whole rule.
5. **Put words in `js/content.js`, not in the scripts,** when the text is content.
6. **Keep the HTML of both pages in step.** That includes the head, the pills and the footer structure, and the shared classes from `common.js` (`.pills`, `.pill[data-sec]`, `.foot`).
7. **Don't commit** `.claude/`, which is local preview settings, or `assets/fonts/`.

## Making changes, step by step

- **Change words:** edit `js/content.js`, or the heading text in the HTML. Then bump `?v=`.
- **Add a section to the story page:**
  1. Add a `<section id="…" aria-labelledby="…">` to `index.html` inside `<main>`.
  2. Add its styles to `v2.css`.
  3. If it needs behaviour, add a block before "Each frame" in `main.js` and call it from the `K.frame(...)` function at the end.
  4. Optionally add a pill (`<a class="pill pill-link" href="#id" data-sec="id">`) and a footer link.
- **Add a section to the trivia page:** do the same with `trivia.html` and `trivia.js`.
- **Check your work:**
  - Run the server and scroll both pages at desktop width and at 375px wide.
  - Check the browser console for errors.
  - Turn on reduced motion and check that the scenes show their end state.

## Publishing

The site is published with **GitHub Pages** from the `main` branch of `https://github.com/appuajt/octo-website`. The public address is **https://appuajt.github.io/octo-website/**. The `.nojekyll` file makes Pages serve the files exactly as they are.

To publish, commit to the working branch (`OCTO-Verse-2`), bring `main` up to date with it, then push `main`. The site updates a few minutes later.

**Current state (8 December 2026):**
- Local `main` and `OCTO-Verse-2` both point to commit `ddc6837`, which has the trivia page and the latest edits.
- GitHub is still on the first version, `6b135ea`, so these commits still need to be pushed. Push from GitHub Desktop (switch to `main`, then Push origin) or from a terminal signed in to GitHub. Pushing needs write access to the `appuajt` repository.
