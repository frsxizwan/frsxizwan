import type { Category, Project } from "./types";

/**
 * PROJECT CONFIGURATION
 * ---------------------
 * To add a project: append an object to `projects`. The card on /everything, the detail page,
 * the sitemap entry and the tests all derive from this array.
 * To pin it on the board as well, add it to `boardItems` and `showcases` in board.ts.
 *
 * Rules this file follows (keep them):
 *  - Every claim is checkable against the code or the live page.
 *  - No metrics, users, or outcomes that were not measured.
 *  - `limitations` is mandatory for case studies.
 */

export const categories: Category[] = [
  { id: "games", title: "Games", summary: "Play them right now, on a phone or a laptop." },
  { id: "websites", title: "Websites", summary: "Real pages for real people." },
  { id: "security", title: "Security", summary: "Finding trouble in logs and in labs." },
  { id: "ai", title: "AI", summary: "Putting a model behind something useful, or silly." },
];

const gh = "https://github.com/frsxizwan";

export const projects: Project[] = [
  {
    slug: "nexus-body-chronicles",
    title: "Nexus Body Chronicles",
    summary:
      "An independent game I design, code and ship alone: a mobile-first anime fighting and adventure game for ages 9–14, in which Guardians of the human body fight germs and players pick up everyday health habits.",
    category: "games",
    status: "in-progress",
    year: "2026",
    stack: ["TypeScript", "React", "Three.js", "Canvas 2D", "Vite", "Python (art pipeline)", "Vitest", "Playwright"],
    privateSource: true,
    demo: "https://nexus-body-chronicles.vercel.app",
    demoLabel: "Play now",
    cover: {
      src: "/projects/nexus-title.webp",
      alt: "Title illustration: the Guardians riding a winged craft over a fantasy landscape of the human body",
      caption: "Title cover.",
      width: 1493,
      height: 640,
    },
    caseStudy: {
      problem:
        "Health lessons for 9 to 14 year olds rarely compete with the games they already play. Here the lesson sits inside a real fighting system and a daily routine, rather than in a quiz beside them.",
      approach: [
        "Run combat on a deterministic, fixed-step 60 Hz engine kept separate from rendering, with no unseeded randomness: hit-stop, juggles, armour, parries and counters.",
        "Give each Guardian a body system (Heart, Immune, Lungs, Cells) and keep frame data, move lists and stats as data rather than code.",
        "Build a Kuala Lumpur flat and street in Three.js where everyday choices happen (water, dinner, sleep), and keep villains to a separate Inner Body World.",
        "Cut owner reference sheets into frames and pack sprite sheets with a Python pipeline.",
        "Support touch, keyboard and gamepad, English and Bahasa Melayu, and install as an offline-capable web app. CI runs lint, type-check, unit tests, build and Playwright on every push.",
      ],
      architecture: [
        { label: "Input", nodes: [{ name: "src/game/input", detail: "Touch stick, keyboard and gamepad merged into one input stream" }] },
        {
          label: "Simulate",
          nodes: [
            { name: "core/runner.ts", detail: "Fixed 60 Hz step, decoupled from frame rate" },
            { name: "combat/engine.ts", detail: "Match simulation and CPU opponent" },
          ],
        },
        {
          label: "Content",
          nodes: [{ name: "src/data", detail: "Characters, frame data, maps, story and health content in English and Malay" }],
        },
        {
          label: "Render",
          nodes: [
            { name: "Canvas 2D", detail: "Fights and the Inner Body World maze" },
            { name: "Three.js", detail: "Kuala Lumpur flat, street and LRT travel" },
          ],
        },
      ],
      architectureNote: "Art pipeline: 3D characters and scenes are modelled in Blender, including a scripted Blender (bpy) build of the player character on a CC0 base, and the 2D fighters start from my own design and reference sheets, which a Python pipeline cuts and packs into the sprite sheets the renderers load.",
      screenshots: [
        {
          src: "/projects/nexus-versus.webp",
          alt: "Versus fight: Beat Blake lands a high kick on Dexter Defence in a painted heart-palace arena, with health bars, a round timer and a 2-hit combo counter",
          caption: "Versus, Beat Blake against Dexter Defence in the heart arena. Captured from the current build at 873 × 393, December 2026.",
          width: 1600,
          height: 720,
        },
        {
          src: "/projects/nexus-flat.webp",
          alt: "3D top-down view of Aiman's flat in Kuala Lumpur, with the in-game date, the current mission and a minimap",
          caption: "Aiman's flat in Kuala Lumpur, rendered in Three.js, with the day clock and the current mission.",
          width: 1600,
          height: 720,
        },
        {
          src: "/projects/nexus-map.webp",
          alt: "The in-game Nexus phone showing the Inner Body line map, with stops such as Heart, Cells, Immune, Plaque and Vitality",
          caption: "The Nexus phone's Inner Body map: each stop is a body district, and some are still locked.",
          width: 1600,
          height: 720,
        },
      ],
      storyboard: [
        { title: "Choose a Guardian", description: "Pick from the playable Guardians, each tied to a body system, and an arena in a Healthy or Infected mood." },
        { title: "Fight", description: "Chain light into heavy into special, launch, follow into the air, then spend meter on an Overdrive." },
        { title: "Go home", description: "Walk Aiman's flat in Kuala Lumpur and work through the evening checklist: water, dinner, bed." },
        { title: "Dive inside", description: "Enter the Inner Body World, explore the maze and clear germ battles and mini-games." },
        { title: "Read the Codex", description: "Open the Health Hub for Codex cards and the Daily Balance Check, in English or Bahasa Melayu." },
      ],
      limitations: [
        "Alpha (v0.10), built solo. Kira Kortex and Vera Vital, online play and cloud save are not finished.",
        "You can play the alpha in the browser, but the source is in a private repository.",
      ],
    },
  },
  {
    slug: "soc-sentinel",
    title: "SOC Sentinel",
    summary:
      "A rule-based security log analyzer that correlates authentication events, scores risk from 0–100 and writes incident reports.",
    category: "security",
    status: "prototype",
    year: "2026",
    stack: ["Python 3 (stdlib only)", "TypeScript", "React", "Tailwind CSS", "Vite"],
    repo: `${gh}/soc-sentinel`,
    cover: {
      src: "/projects/soc-sentinel-dashboard.webp",
      alt: "SOC Sentinel dashboard showing a risk gauge, alert counts and a list of correlated incidents",
      caption: "Triage dashboard: severity profile, top source IPs and incidents sorted by risk score.",
      width: 1697,
      height: 805,
    },
    caseStudy: {
      problem:
        "Raw authentication logs are noisy. An analyst needs related events grouped into incidents and ranked, so the first thing read is the thing most likely to matter.",
      approach: [
        "Normalise CSV logs: ISO 8601 timestamps, booleans, chronological ordering, and tolerant handling of malformed rows.",
        "Run six correlation rules over sliding windows: brute force, brute force followed by success, password spraying, impossible travel, privilege escalation and off-hours logons.",
        "Score each alert from a base severity plus context: attack outcome, admin target, external origin and repeat offenders.",
        "Emit a human-readable incident report and a JSON export, and mirror the same engine in a browser dashboard for exploration.",
      ],
      architecture: [
        { label: "Ingest", nodes: [{ name: "log_parser.py", detail: "CSV → normalised, time-sorted events" }] },
        { label: "Detect", nodes: [{ name: "threat_detector.py", detail: "Six sliding-window correlation rules" }] },
        { label: "Score", nodes: [{ name: "risk_engine.py", detail: "Base severity + contextual modifiers → 0–100" }] },
        {
          label: "Report",
          nodes: [
            { name: "report_generator.py", detail: "Text incident report + JSON export" },
            { name: "React dashboard", detail: "securityEngine.ts mirrors the rules in the browser" },
          ],
        },
      ],
      architectureNote: "main.py orchestrates the four stages from the command line.",
      screenshots: [
        {
          src: "/projects/soc-sentinel-dashboard.webp",
          alt: "SOC Sentinel dashboard showing a risk gauge, alert counts and a list of correlated incidents",
          caption: "Dashboard view against the bundled sample log set.",
          width: 1697,
          height: 805,
        },
      ],
      storyboard: [
        { title: "Load logs", description: "Open the Security Log Viewer; the bundled sample CSV is parsed and listed chronologically." },
        { title: "Run the scan", description: "Trigger the scan. Correlation rules fire and alerts appear with their rule ID and actor." },
        { title: "Triage by risk", description: "The dashboard sorts incidents by score — an impossible-travel event leads, off-hours logons trail." },
        { title: "Tune a rule", description: "Change a threshold in the Rule Configurator and watch alert counts respond." },
        { title: "Export the report", description: "Open the Triage Incident Report for the written summary and remediation steps." },
      ],
      limitations: [
        "A simulation: it analyses a bundled sample CSV, not live telemetry or a SIEM feed.",
        "Rules are deterministic heuristics. There is no machine learning and no measured detection rate.",
        "The repository ships a CI workflow that runs pytest, but no test suite exists yet.",
      ],
    },
  },
  {
    slug: "home-security-lab",
    title: "Home security lab",
    summary:
      "A virtualised practice environment — Kali Linux, Windows Server and Active Directory — for attack-and-detect exercises.",
    category: "security",
    status: "in-progress",
    stack: ["Kali Linux", "Windows Server", "Active Directory", "Virtual machines"],
  },
  {
    slug: "villainous-agenda",
    title: "Villainous Agenda",
    summary:
      "A to-do app that sends each chore to Gemini and gets it back rewritten as a supervillain master plan, as structured JSON.",
    category: "ai",
    status: "prototype",
    year: "2026",
    stack: ["TypeScript", "React", "Express", "Gemini API", "Tailwind CSS", "Vite"],
    repo: `${gh}/Supervillain-To-Do-List-App`,
    cover: {
      src: "/projects/supervillain-agenda.webp",
      alt: "Villainous Agenda interface with a chore input, three malice levels and a monologue panel",
      caption: "The agenda: chore input, three complexity levels and a generated monologue panel.",
      width: 2000,
      height: 890,
    },
    caseStudy: {
      problem:
        "A small, complete exercise in putting a language model behind a product surface: the model has to return data the UI can trust, and the API key must never reach the browser.",
      approach: [
        "Keep the Gemini key server-side behind two Express endpoints, /api/diabolize and /api/monologue.",
        "Fix the persona in a system instruction and require JSON responses so the client renders typed fields rather than free text.",
        "Let the user pick one of three complexity levels — petty, grand, cosmic — which shape the prompt.",
        "Persist tasks in localStorage so the list survives a reload without a database.",
      ],
      architecture: [
        { label: "Client", nodes: [{ name: "React app", detail: "Task list, complexity selector, audio cues" }] },
        {
          label: "API",
          nodes: [
            { name: "POST /api/diabolize", detail: "Chore + complexity → rewritten plan" },
            { name: "POST /api/monologue", detail: "Task list → monologue + threat level" },
          ],
        },
        { label: "Model", nodes: [{ name: "Gemini", detail: "System-instructed persona, JSON-only output" }] },
        { label: "State", nodes: [{ name: "localStorage", detail: "Tasks persisted in the browser" }] },
      ],
      screenshots: [
        {
          src: "/projects/supervillain-agenda.webp",
          alt: "Villainous Agenda interface with a chore input, three malice levels and a monologue panel",
          caption: "Empty state of the agenda before the first chore is submitted.",
          width: 2000,
          height: 890,
        },
      ],
      storyboard: [
        { title: "Enter a chore", description: "Type something ordinary — “pay the electricity bill”." },
        { title: "Choose the malice", description: "Select Petty Revenge, Grand Malice or Cosmic Chaos." },
        { title: "Diabolize", description: "The server calls Gemini; the chore returns as a scheme with a villain's comment." },
        { title: "Request a monologue", description: "The current task list is summarised into a monologue with a threat level and plan phase." },
        { title: "Complete objectives", description: "Tick tasks off and watch the “evil achieved” percentage climb." },
      ],
      limitations: [
        "Scaffolded in Google AI Studio and extended from there.",
        "Requires your own GEMINI_API_KEY; there is no hosted demo.",
        "No authentication, rate limiting or automated tests.",
      ],
    },
  },
  {
    slug: "shadow-zero",
    title: "Shadow Zero: Katana Protocol",
    summary:
      "A browser combat sandbox for a 2D ninja fighter, paired with the C# scripts intended for a Unity build.",
    category: "games",
    status: "prototype",
    year: "2026",
    stack: ["TypeScript", "React", "HTML Canvas", "C# (Unity reference scripts)", "Vite"],
    repo: `${gh}/ninja-shadow-fight-game`,
    cover: {
      src: "/projects/shadow-zero-boss.webp",
      alt: "Two stylised ninja characters facing each other in a boss battle, with health bars and touch controls",
      caption: "Boss battle in the gameplay sandbox, with on-screen touch controls.",
      width: 887,
      height: 612,
    },
    caseStudy: {
      problem:
        "Combat feel — input buffering, hit-stop, knockback — is hard to judge on paper. The sandbox makes those values playable in a browser before committing them to engine code.",
      approach: [
        "Build a playable simulator with a dojo mode and a multi-phase boss encounter.",
        "Wire an upgrade store to the simulator so stat changes are felt immediately.",
        "Keep ten C# reference scripts alongside it — player controller, combat, enemy and boss AI, camera, effects — each mapped to one responsibility.",
        "Include a setup guide covering Unity project configuration and mobile export.",
      ],
      architecture: [
        { label: "Play", nodes: [{ name: "GameSimulator.tsx", detail: "Canvas loop: movement, combos, block, boss phases" }] },
        { label: "Progress", nodes: [{ name: "UpgradeStore.tsx", detail: "Health, speed, damage, combo multiplier" }] },
        {
          label: "Engine reference",
          nodes: [
            { name: "UnityScripts.ts", detail: "10 C# scripts: PlayerController, CombatSystem, EnemyAI, BossAI…" },
            { name: "SetupGuide.tsx", detail: "Unity configuration and Android / iOS export steps" },
          ],
        },
      ],
      screenshots: [
        {
          src: "/projects/shadow-zero-boss.webp",
          alt: "Two stylised ninja characters facing each other in a boss battle, with health bars and touch controls",
          caption: "Boss battle mode with virtual joystick and action buttons.",
          width: 887,
          height: 612,
        },
        {
          src: "/projects/shadow-zero-upgrades.webp",
          alt: "Upgrade screen listing four stat upgrades with coin costs",
          caption: "Upgrade sandbox — purchases apply to the simulator immediately.",
          width: 1251,
          height: 657,
        },
        {
          src: "/projects/shadow-zero-hub.webp",
          alt: "Setup guide page describing Android and iOS export steps",
          caption: "Setup blueprint: export steps for Android and iOS.",
          width: 950,
          height: 467,
        },
      ],
      storyboard: [
        { title: "Enter the dojo", description: "Move with the virtual joystick; chain light attacks into a three-hit combo." },
        { title: "Feel the weight", description: "Land a heavy attack — note the knockback and screen feedback. Block an incoming hit." },
        { title: "Start the boss battle", description: "Switch to Boss Battle; the boss has a larger health pool and a second, more aggressive phase." },
        { title: "Upgrade", description: "Spend earned coins in the Upgrade Sandbox and return to the fight with new stats." },
        { title: "Read the scripts", description: "Open Unity C# Scripts to see how each system maps to a component." },
      ],
      limitations: [
        "The playable part is a web simulator. The repository contains C# reference scripts, not a Unity project or a compiled mobile build.",
        "Scaffolded in Google AI Studio and extended from there.",
        "It is 2D. No 3D or hardware work is represented here yet.",
      ],
    },
  },
  {
    slug: "tahoo",
    title: "Tahoo",
    summary:
      "A quiz game for Malaysian classrooms, in Malay. Live rooms for up to 40 students with a six-digit code, solo practice, and 2,428 questions in 90 sets.",
    category: "games",
    status: "shipped",
    year: "2026",
    stack: ["JavaScript", "Node.js", "PostgreSQL", "WebSocket", "Vercel"],
    privateSource: true,
    demo: "https://tahoo.vercel.app",
    demoLabel: "Play now",
    cover: {
      src: "/board/show-tahoo.webp",
      alt: "The Tahoo front page: the line Tahoo ke tak Tahoo, Olli the blue owl and a yellow quiz pad with four answer buttons",
      caption: "Olli and the answer pad.",
      width: 1280,
      height: 800,
    },
  },
  {
    slug: "the-case-files",
    title: "The Case Files",
    summary:
      "A detective game on a 3D evidence wall, searched by torchlight, in English and Malay. Case 001, The Thirteenth Bed, is open; nine more are locked.",
    category: "games",
    status: "in-progress",
    year: "2026",
    stack: ["Three.js", "JavaScript", "WebGL"],
    privateSource: true,
    demo: "https://claude.ai/artifact/1kNrM9Pc2oy6RTqkcRXY6H",
    demoLabel: "Open the case",
    cover: {
      src: "/board/show-case.webp",
      alt: "An abandoned school dormitory with rows of rusted beds",
      caption: "The dormitory from Case 001.",
      width: 900,
      height: 506,
    },
  },
  {
    slug: "medin-fragrance",
    title: "MÉDIN Fragrance",
    summary:
      "A website and online shop for a Malaysian perfume brand: spin the wheel of illustrated bottles, browse by scent, fill a bag. English and Malay.",
    category: "websites",
    status: "shipped",
    year: "2026",
    stack: ["HTML", "CSS", "JavaScript", "Vercel"],
    privateSource: true,
    demo: "https://medin-fragrance.vercel.app",
    demoLabel: "Visit the shop",
    cover: {
      src: "/board/show-medin.webp",
      alt: "MÉDIN Harimau perfume bottle and tube in front of a tiger illustration",
      caption: "Harimau, one of the MÉDIN scents.",
      width: 700,
      height: 700,
    },
  },
  {
    slug: "nexus-command-center",
    title: "Nexus Command Center",
    summary: "The dashboard I use to plan and track work on Nexus Body Chronicles.",
    category: "websites",
    status: "in-progress",
    year: "2026",
    stack: ["HTML", "CSS", "JavaScript"],
    privateSource: true,
    demo: "https://claude.ai/artifact/PKAxbcVnaBqTTQL9FUELZF",
    demoLabel: "Open the dashboard",
  },
];

export const caseStudyProjects = projects.filter((p) => p.caseStudy);

export const getProject = (slug: string) => caseStudyProjects.find((p) => p.slug === slug);
