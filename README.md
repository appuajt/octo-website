# Octo — version 2 (orbit layout)

A second, separate version of the Octo site for ACKATHON 2026, in two pages: the story on `index.html` and Octo trivia on `trivia.html` (the Octo trivia pill at the top links them). It tells the same story as `../octo-site` with a different look: a single white-to-violet-to-near-black purple gradient, mostly light, with a dot grid, pill navigation and circles that fly apart as you scroll. The layout and motion are inspired by superlocaldesign.com; all code, art and copy are Octo's own.

### The story (`index.html`)

1. **Hello**: a sphere of floating Octo characters turns slowly around a waving Octo and follows your pointer, with a line of text running across the bottom without a break. Scrolling flies the camera through it: near characters grow and blur, the "Hi, I'm Octo." letters scatter, and the intro video opens as the last of them go by. With reduced motion the sphere stays still around Octo.
2. **Intro video**: as the fly-through ends, a circle opens into a full screen frame. Once it's open the film plays by itself with sound on; the Sound button mutes it, and Pause (or a click on the film) stops it until you press Play. Drag or click the timeline at the bottom, or use the arrow keys on it, to start from any point. The film is fetched whole once the page loads, so jumping around works even on a local server that can't send part of a file. Browsers allow sound only after a click, tap or key press on the page, so if there's been none yet it plays muted and the sound comes on at the first one. It pauses when you scroll away.

   At the top, one scroll, swipe or key press (arrows, Page Up/Down, Space) moves a whole screen: Hello, then the open video, then the top of The problem (the video closes back into a circle on the way, the reverse of how it opened, and The problem rises underneath). From there scrolling is free; scrolling back up stops at the top of The problem first, then goes one screen at a time. The snap points are in `snapPoints()` in main.js; each move is a sine ease-in-out of 0.9 to 1.4 seconds.
3. **The problem**: a scroll-driven sequence (after a kinetic type reference), pinned for four screens. "Your policies, vehicle details, renewals, and bills are scattered across different places." starts large on "Your policies," shrinks to size and pans past word by word; earlier words fade and the four kinds of detail carry a pink-to-violet gradient. Then a vivid aurora fills the screen behind "Often in language that's hard to understand." in big white type, which rushes past the camera. On light again, "When you need help, there's no one you know who can step in." comes in word by word as pill-shaped rings open outward like a tunnel. Last, "Octo is your personal assistant who does just that:" sits above a white pill that rolls through what Octo does (brings your details together, explains what matters in plain language, helps you take the next step). The words are `problemFx` in `js/content.js`; the drawing is `drawProblem()` in main.js. The full text is the section heading and the line under it: with reduced motion they show and the sequence is hidden, and screen readers always get them.
4. **What Octo does**: one line, "Keeps track of ___". Every 3 seconds the item rolls to the next one (Health insurance, Car insurance … Rent agreement) and Octo changes costume to match. It loops while it is on screen; the bar under it fills until the next change, and Pause stops it.
5. **How it works**: four full screen bands, one per job, each sliding up over the last: 01 Built to Advise, 02 Built to Act (with the budget slider), 03 Built to Advocate and 04 Built to Remember. Each band's job scrambles in as it arrives, with a moving Octo beside it: clips from the character zip (the policy advisor, the laptop, the support headset and the idea bulb), looped only where the costume shows and drawn at 1.4x since the character fills the middle of each frame. With reduced motion a still poster shows instead.

   Each band's cards show all at once in a grid of hover-reveal cards (after the hover reveal cards on 21st.dev, rebuilt without a framework): hover or tab to a card and it steps forward while the others step back, fade and soften. Nothing moves on its own. Advise and Advocate show four across, Remember three across in two rows, and Act its two cards (the budget slider and the list of what fits that budget; there the other card only steps back, so the list stays readable while you move the slider). Every card has an Octo from the character set dressed for it (ADVISE_ART, ADVOCATE_ART and REMEMBER_ART in main.js). The cards are plain white. On tablets and phones the cards scroll sideways.
6. **Where this goes**: protection today, then preservation and prosperity, as three glass folders (after Glass Folder Cards on 21st.dev, rebuilt in `js/folders.js`). Each has a painted purple print behind frosted glass and its contents inside: the insurance Octos for protection, the yearly items for preservation, budgets and investments for prosperity. Hover or focus leans the glass forward; click, Enter or Space opens it and the contents rise and fan out; Escape or a press outside closes it. Change the contents in `FOLDERS` and the prints in `ART`.
7. **Thanks**: closing footer, with a link back to version 1. Move the pointer over it (or tap) and little Octos tumble down.

### Octo trivia (`trivia.html`)

1. **Why is Octo an octopus?**: a waving Octo, then six octopus facts as cards (eight arms, two-thirds of its neurons in its arms, three hearts, colour change in under a second, opening screw-top jars, about 2,000 suckers). Each card has a number, the fact, and a "For Octo" line on how it matches what Octo does. The facts are `trivia` in `js/content.js`; they are general natural history, and the fine print notes that numbers vary by species.
2. **How it's different**: the four launches and Octo as tall strips (the hover expand from Skiper UI's skiper52). Octo's strip starts open; hover, tap or tab to another to open it. Each launch strip shows that agent's own image (`assets/agents/grok`, `muse`, `cue`, `dots`.webp): it fills the closed strip, and when open it fills the space above the details with a clean edge (trivia.js measures the details as --bodyH). AGENT_POS sets how each image is framed. In Octo's strip, insurance Octos (health, car, life, policy advice, claims) take turns every 3 seconds in the middle of the strip while it is open, with no label (OCTO_INS, OCTO_HOLD). The images belong to their makers, as the fine print says.
3. **Meet Octo**: a full screen of Octo's characters around "Your personal assistant.", with "ACKATHON 2026 · December" and "#MeetOcto" in the top corners and a line on what Octo does at the bottom. When it comes into view the characters fly out from the centre to their spots and the headline scrambles in; it plays again each time you come back. Moving the pointer shifts the characters a little (nearer ones more) and leaves a trail of Octo cards behind it. The seven characters are small looping WebPs in `assets/char/tiles/` (420px, cut from the character zip to the costume part), because seven full size videos there held the page at 30fps; change them in `TILES` in trivia.js, and the trail in `TRAIL`. With reduced motion everything shows at once, as stills, with no trail.
4. **Built around your household**: five tall picture cards comparing Octo with other agents (after the hover reveal cards on 21st.dev): each is one light blend, a white glow behind a 3D icon (`assets/icons/`, PACK_ICONS in trivia.js: a home, a shield with a tick, a folder with a calendar, a speech bubble with a checklist, a phone with the app; generated with Figma AI, drawn with `mix-blend-mode: multiply` so their white background disappears) easing down to lilac, with the words in dark purple. Hover or tab to one and it steps forward while the others step back slightly, still fully visible. On tablets and phones they scroll sideways.
5. **The wardrobe**: a ring of 17 outfits from the character set (8 insurance costumes, then everyday, travel and fun), listed in `hats` in `js/content.js`. Scroll to turn it, or click one. The ring and the big circle use sharp 600px stills cropped close to the character, in `assets/char/hd/`, taken from the same frame as the small stills. The Octos that fall in the footer use the same sharp stills, plus a few moments (hug, skateboard, gift, idea, camera, peek), listed in `DROP_POSES`.
6. **Thanks**: the same footer, with links back to the story.

On both pages, on a computer, wheel scrolling is eased, the pointer is a small round dot, and the top pills grow on hover. With reduced motion turned on, the scenes show their end state and nothing falls or spins.

## Run it

No build step: it's plain HTML, CSS and JS, so any static host works (GitHub Pages, Netlify, S3, an internal server).

To try it on your own machine, open this folder in a terminal and run:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Use a server like this rather than double-clicking `index.html`, because the character clips are loaded with `fetch`. (The "See version 1" footer link only appears on localhost and needs the old `octo-site` folder next to this one.)

To edit: `index.html` and `trivia.html` (the pages), `css/v2.css` (styles), `js/content.js` (the words), `assets/` (images and clips). Behaviour: `js/common.js` holds what both pages share (the cursor, eased scrolling and snapping, reveals, the pills, the footer Octos, clip loading and the frame loop, as `window.OctoKit`); `js/main.js` runs the story page, with `js/folders.js` for the folders; `js/trivia.js` runs the trivia page. Load order is content.js, common.js, then the page's script. After changing a CSS or JS file, bump the `?v=` number on its links in both HTML files so browsers fetch the new copy.

## Intro video

The film is `assets/octo-film.mp4` (ACKO story 01, with sound). To swap it, save another MP4 under the same name; keep it H.264 with `+faststart` so it starts quickly.

## Octo characters

`assets/char/` holds a still of every Octo moment and costume (`m-*.webp`, `c-*.webp`), used by the cursor trail and as fallbacks. `assets/char/clips/` holds the moving clips with see-through backgrounds, used in the bands, What Octo does and the trivia strips. Change how long each word stays with `SAY_HOLD` in `js/main.js`. Change the Meet Octo tiles in `TILES` in `js/trivia.js`, and the costume for each item in `TRACK_CHARS`. Each clip loops only through the middle part where the costume or prop is on, and is loaded whole just before it scrolls into view.

## Octo animations

`assets/anim-happy.webp`, `anim-idle.webp` and `anim-listening.webp` are the animated Octos. They appear in the hero, at the top of Octo trivia, and the footer.

## Edit content

`js/content.js` holds the shared story content (same as version 1) plus a `v2` block for this layout: the hero circles, the ticker line, the Advise, Advocate and Remember band contents, and the example household in the Remember band.

## Design system

Type and motion use the ACKO token mirror in `css/tokens.css` (light theme), with Euclid Circular B and the ACKO motion curves. The gradient palette sits at the top of `css/v2.css`, with the layout styles.

Fonts: Euclid Circular B (400, 500, 600) loads from ACKO's font host, with a local copy in `assets/fonts` as a fallback for places that block outside font hosts (such as a shared Claude artifact). `assets/fonts` is git-ignored: the font is licensed and shouldn't go into a repo, least of all a public one. The "See version 1" footer link only shows on the local server.

## Hosting on GitHub Pages

The folder is a git repo (branch `main`). Publish it from GitHub Desktop (File → Add local repository → Publish repository), then in the repo on github.com open Settings → Pages, choose Deploy from a branch, `main`, `/ (root)`, and save. `.nojekyll` tells Pages to serve the files as they are.
