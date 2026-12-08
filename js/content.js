/*
 * Content for the Octo presentation site, ACKATHON 2026.
 * Story: 1) Octo says hi  2) intro video  3) the problem, what Octo does, how, and how it's different  4) the hats Octo can wear.
 * Product points come from the ACKO Personal Insurance Agent one-pager (4 Dec 2026).
 * Competitor facts come from the Octo pitch draft (7 Dec 2026), from public sources.
 */
window.OCTO = {
  event: "ACKATHON 2026",
  heroLines: ["Hi!", "I'm Octo.", "Your personal insurance agent."],

  /* Frame 2: intro video. Save the film as assets/octo-film.mp4 and it replaces the placeholder. */
  filmSeconds: 60,

  /* Frame 3: the problem, what Octo does, how, how it's different, where it goes */
  story: [
    {
      id: "problem",
      eyebrow: "The problem",
      title: "Once-a-year money tasks that nobody manages together",
      body: "Health, car and personal insurance, property tax and other yearly bills each have their own date, provider and paperwork. Because each comes once a year, people forget how it works.",
      say: "They come once a year, so they're easy to forget.",
      pose: ["exp-thinking"],
      visual: "yearly",
    },
    {
      id: "gap",
      eyebrow: "The problem",
      title: "Digital customers have no agent",
      body: "A human insurance agent used to know the family, advise them, do the paperwork and chase the insurer. Online, there's no one to do that.",
      say: "Nobody has the whole picture. Until now.",
      pose: ["exp-surprised"],
      visual: "pains",
    },
    {
      id: "what",
      eyebrow: "What Octo does",
      title: "Your personal assistant, inside the ACKO app",
      body: "Octo knows your household, keeps track of what's due, and handles each yearly transaction on time, so you don't have to.",
      say: "I advise, act, advocate and remember.",
      pose: ["exp-thinking", "cos-work", "act-point", "cos-study"],
      cycle: 1300,
      visual: "jobs4",
    },
    {
      id: "budget",
      eyebrow: "How it works",
      title: "Cover that fits your budget",
      body: "Tell Octo what you want to spend. It picks the add-ons and IDV that fit, and buys or renews only with your approval.",
      say: "Give me a budget. I'll make it fit.",
      pose: ["exp-wink", "act-point"],
      cycle: 1500,
      visual: "budget",
    },
    {
      id: "face",
      eyebrow: "How it works",
      title: "A face that shows its work",
      body: "One look at Octo tells you what it's doing and how it's going.",
      say: "Just look at me to see what I'm up to.",
      pose: ["exp-happy", "exp-curious", "exp-thinking", "cos-work", "act-point", "act-celebrate"],
      cycle: 900,
      visual: "states",
    },
    {
      id: "why-now",
      eyebrow: "How it's different",
      title: "Four companies shipped a personal agent in eight weeks",
      body: "Personal agents are clearly coming. None of them is built for a household's insurance and yearly bills.",
      say: "Four big launches in eight weeks. The race is on.",
      pose: ["exp-surprised"],
      visual: "timeline",
    },
    {
      id: "landscape",
      eyebrow: "How it's different",
      title: "Each big player leaves a gap",
      body: "High prices, closed regions and invite lists leave most people outside, and none of them knows your policies.",
      say: "Every one of them leaves a gap. That's where I come in.",
      pose: ["exp-laugh"],
      visual: "landscape",
    },
    {
      id: "different",
      eyebrow: "How it's different",
      title: "Built around your household, not just tasks",
      body: "Other agents focus on what they can do. Octo focuses on your family's policies, dates and money, and keeps you in control.",
      say: "Here's what makes me different.",
      pose: ["act-idea"],
      visual: "compare",
    },
    {
      id: "future",
      eyebrow: "Where this goes",
      title: "Insurance first. Then the household's yearly money.",
      body: "ACKO's goals are protection, preservation and prosperity. Octo starts with protection and grows into the other two.",
      say: "Insurance today. Your whole year next.",
      pose: ["act-cheer"],
      visual: "stages",
    },
  ],

  /* The problem */
  yearlyStat: ["₹50,000 to ₹60,000", "a year for a typical household. Up to ₹1 lakh for some."],
  yearly: ["Health insurance", "Car insurance", "Life insurance", "Property tax", "PUCC", "FASTag", "Health checkup", "Rent agreement"],
  pains: [
    ["exp-sleepy", "They miss a renewal", "Each task comes once a year, so the date slips by."],
    ["exp-surprised", "They pay more than they need to", "No one compares or adjusts the cover before it renews."],
    ["exp-thinking", "They find out they're underinsured", "Usually right when they need the policy most."],
  ],

  /* What Octo does: the four jobs */
  jobs4: [
    ["exp-thinking", "Advise", "Reviews the policies your household holds, finds gaps, and says what to continue or change."],
    ["cos-work", "Act", "Buys, renews and handles services on time, with your approval."],
    ["act-point", "Advocate", "Drafts emails, shares the right contacts and follows up when something goes wrong with an insurer."],
    ["cos-study", "Remember", "Keeps policies, documents and due dates in one place."],
  ],

  /* Budget demo: car insurance add-ons that fit a budget. Example figures only. */
  budget: { min: 15000, max: 35000, start: 25000, step: 500 },
  budgetItems: [
    [15000, "Comprehensive cover"],
    [16500, "Roadside assistance"],
    [19000, "Zero depreciation"],
    [21500, "Engine protection"],
    [24000, "Consumables cover"],
    [27500, "Return to invoice"],
    [31000, "Higher IDV"],
  ],
  budgetNote: "Example figures for a sample car. Real prices depend on the car, city and insurer.",

  states: [
    ["exp-happy", "Idle"], ["exp-curious", "Listening"], ["exp-thinking", "Thinking"],
    ["cos-work", "Working"], ["act-point", "Needs you"], ["act-celebrate", "Done"],
  ],

  /* [date, agent, maker, what it does] */
  timeline: [
    ["11 Aug", "Grok Bot", "xAI", "Bots you message like colleagues, sharing a cloud computer"],
    ["8 Sep", "Muse", "Meta", "A personal agent on its own secure virtual machine"],
    ["28 Sep", "Cue", "Manus", "Each agent gets its own email, phone number and wallet"],
    ["29 Sep", "Dots", "OpenAI", "Always-on agents, each with its own cloud computer"],
  ],
  timelineNote: "2026 launch dates, from public sources.",
  /* [agent, maker, access, price] */
  landscape: [
    ["Grok Bot", "xAI", "Desktop, mobile, Slack, Teams", "From $30 a month"],
    ["Muse", "Meta", "US only", "Free tier, limit not published"],
    ["Dots", "OpenAI", "ChatGPT Pro, Business Premium, Enterprise", "From $100 a month"],
    ["Cue", "Manus", "Invite code, early access", "Free during early access"],
    ["Octo", "ACKO", "Inside the ACKO app, for Indian households", "Part of the ACKO app"],
  ],
  landscapeNote: "Prices and access from public sources, checked 4 Dec 2026.",
  compare: [
    ["Focus", "General tasks for anyone", "Your household's insurance and yearly bills"],
    ["Control", "Controls sit deep in settings", "Buys and renews only with your approval"],
    ["Memory", "Memory you can't open", "Policies, documents and due dates in one place"],
    ["Interface", "A chat box", "A character that shows its work"],
    ["Access", "US only, invite codes or $30 to $100 a month", "Inside the ACKO app, for Indian households"],
  ],
  compareNote: "Other agents: Dots (OpenAI), Muse (Meta), Grok Bot (xAI) and Cue (Manus), based on public information.",

  /* Where this goes: ACKO's three goals */
  stages: [
    ["Protection", "Today", "Family health, car and personal insurance: buying, renewing and advising."],
    ["Preservation", "Next", "Bills, property tax and other once-a-year items, so all 8 to 9 are handled on time."],
    ["Prosperity", "Later", "Making the household's yearly ₹50,000 to ₹1 lakh go further. Then investments."],
  ],
  stagesNote: "Insurance first. Octo is not an open aggregator and doesn't send you to other insurers.",

  /* Frame 4: every hat Octo can wear */
  hats: [
    ["c-health-claims", "Health claims", "Insurance"],
    ["c-doctor-health", "Doctor", "Insurance"],
    ["c-car-insurance", "Car insurance", "Insurance"],
    ["c-bike-insurance", "Bike insurance", "Insurance"],
    ["c-life-insurance", "Life insurance", "Insurance"],
    ["c-mechanic", "Mechanic", "Insurance"],
    ["c-roadside-assistance", "Roadside help", "Insurance"],
    ["c-policy-advisor", "Policy advisor", "Insurance"],
    ["m-cool", "Sunglasses", "Everyday"],
    ["m-music", "Headphones", "Everyday"],
    ["m-work", "Laptop", "Everyday"],
    ["c-traveller", "Traveller", "Travel"],
    ["m-adventure", "Aviator", "Travel"],
    ["m-explore", "Map", "Travel"],
    ["m-rain", "Umbrella", "Fun"],
    ["m-celebrate", "Party hat", "Fun"],
    ["m-care", "Gardener", "Fun"],
  ],
};

/* ── Version 2 extras (orbit layout) ───────────────────────────── */
window.OCTO.v2 = {
  /* Circles around Octo in the opening frame: [pose, background] */
  heroPoses: [
    ["exp-happy", "#f4edf8"], ["cos-cap", "#e8d9f0"], ["exp-wink", "#dab9f2"], ["cos-headphones", "#ffffff"],
    ["exp-laugh", "#e8d9f0"], ["cos-sunglasses", "#ffffff"], ["act-cheer", "#f4edf8"], ["cos-study", "#dab9f2"],
    ["exp-love", "#e8d9f0"], ["cos-creator", "#ffffff"], ["act-idea", "#f4edf8"], ["exp-curious", "#f4edf8"],
    ["cos-rainy", "#e8d9f0"], ["cos-explorer", "#e8d9f0"], ["cos-superhero", "#dab9f2"], ["cos-runner", "#ffffff"],
  ],
  heroBadges: ["word-hello", "word-wow", "word-thanks", "word-okay"],
  ticker: "Octo · Your personal insurance agent · ACKATHON 2026 ·",

  /* "What" lineup: right column links to the bands below */
  builtFrom: [
    ["Advise", "band-advise", "exp-thinking"],
    ["Act", "band-act", "cos-work"],
    ["Advocate", "band-advocate", "act-point"],
    ["Remember", "band-remember", "cos-study"],
  ],

  /* Band 1 · Advise: what Octo can look at */
  advise: [
    ["Upload and store", "Policies, bills and documents, kept in one place."],
    ["Bring a policy from elsewhere", "Save your HDFC ERGO policy. Octo checks it and says whether it should continue."],
    ["Compare insurance", "See your options side by side before you renew."],
    ["Old LIC policies", "Help making sense of the ones in the drawer."],
  ],

  /* Band 2 · Act: curated packages, plus the budget demo (data shared with version 1) */
  curate: ["Curated for you", "Packages picked for your city and your family, not a long list to compare."],

  /* Band 3 · Advocate: an example of trouble with a claim */
  advocateTitle: "Example: trouble with an HDFC claim",
  advocate: [
    ["Gives practical advice", "What to do next, in plain words."],
    ["Drafts the email", "Clear and ready to send to the insurer."],
    ["Shares the right contact", "The person or desk who can actually help."],
    ["Follows up", "Keeps at it until it's sorted, and tells you how it's going."],
  ],

  /* Band 4 · Remember: an example household's year. [item, detail, status, pose] */
  remember: [
    ["Car insurance", "Renews in 12 days", "Needs you", "act-point"],
    ["PUCC", "Expires next month", "Reminder set", "exp-happy"],
    ["FASTag", "Balance is low", "Top up?", "exp-curious"],
    ["Property tax", "Due by 31 March", "Reminder set", "exp-happy"],
    ["Family health insurance", "Renewed in October", "Done", "act-celebrate"],
    ["Annual health checkup", "Book at the ACKO clinic", "Thinking", "exp-thinking"],
  ],

  /* Where this goes: a household's yearly budgets, in one place */
  budgets: ["Home", "Car", "Health", "Future protection", "Entertainment", "Utility"],
};

/* ── Octo trivia (trivia.html): why Octo is an octopus ─────────── */
/* [character still, the number, the fact, more about it, why it fits Octo] */
window.OCTO.trivia = [
  ["m-work", "8", "Eight arms", "\"Octopus\" comes from the Greek for \"eight feet\". It can hold, open and move several things at the same time.",
    "A household has many yearly tasks at once: health, car and life insurance, property tax, PUCC, FASTag. Octo keeps hold of all of them."],
  ["m-idea", "⅔", "Two-thirds of its neurons are in its arms", "Each arm can touch, taste and act on its own while the brain looks after the whole.",
    "Octo advises, acts, advocates and remembers in parallel, and still sees your household as one picture."],
  ["m-hug", "3", "Three hearts", "Two hearts pump blood through the gills and one pumps it around the body.",
    "Octo is built around a family, not one person: everyone's policies, dates and money in one place."],
  ["m-cool", "<1s", "Changes colour in under a second", "Special skin cells let an octopus change its colour and even its texture to suit where it is.",
    "One Octo, many hats: it dresses for the job, from health claims to roadside help."],
  ["m-explore", "Puzzles", "Opens screw-top jars", "Octopuses solve puzzles, find their way through mazes and remember what worked.",
    "Octo works through the fiddly parts, like claims, renewals and paperwork, and remembers how it went last year."],
  ["m-peek", "2,000", "About 2,000 suckers", "A giant Pacific octopus has about 2,000 suckers, and they can taste what they touch.",
    "Octo reads the fine print of every policy you add, so you don't have to."],
];
window.OCTO.triviaNote = "Octopus facts from public natural history sources. Numbers vary by species.";

/* The problem, told as a scroll-driven sequence (after a kinetic type reference). Words in [brackets] get the gradient.
   line pans past word by word; big fills the aurora, one entry per line; alone comes in word by word over the rings;
   then octo sits above a white pill that rolls through pills, the three things Octo does.
   The full text, as one piece, is the section heading in index.html. */
window.OCTO.problemFx = {
  line: "Your [policies,] [vehicle details,] [renewals,] and [bills] are scattered across different places.",
  big: ["Often in language", "that's hard to understand."],
  alone: "When you need help, there's [no one you know] who can step in.",
  octo: "Octo is your personal assistant who does just that:",
  pills: ["brings your details together", "explains what matters in plain language", "helps you take the next step."],
};
