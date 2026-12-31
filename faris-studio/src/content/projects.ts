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
  { id: "games", title: "Games", summary: "Play most of them right now, on a phone or a laptop." },
  { id: "websites", title: "Websites", summary: "Real pages for real people." },
  { id: "security", title: "Security", summary: "Finding trouble in logs and in labs." },
  { id: "inventions", title: "Inventions", summary: "Drawn on paper first, then built for real." },
];

const gh = "https://github.com/frsxizwan";

export const projects: Project[] = [
  {
    slug: "nexus-body-chronicles",
    title: "Nexus Body Chronicles",
    summary:
      "An independent game I design, code and ship alone: a mobile-first anime fighting and adventure game for ages 9 to 14, in which Guardians of the human body fight germs and players pick up everyday health habits.",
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
      "A rule-based security log analyzer that correlates authentication events, scores risk from 0 to 100 and writes incident reports.",
    category: "security",
    status: "prototype",
    year: "2026",
    stack: ["Python 3 (stdlib only)", "TypeScript", "React", "Tailwind CSS", "Vite"],
    demo: "/soc-sentinel",
    demoLabel: "Try it",
    repo: `${gh}/soc-sentinel`,
    cover: {
      src: "/projects/soc-sentinel-dashboard.webp",
      alt: "SOC Sentinel dashboard: a risk score of 100, 7 alerts from 30 log lines, and the addresses behind them",
      caption: "One made-up day: 30 log lines, 7 alerts, and the worst one scores 100.",
      width: 1600,
      height: 1000,
    },
    caseStudy: {
      problem:
        "Raw authentication logs are noisy. An analyst needs related events grouped into incidents and ranked, so the first thing read is the thing most likely to matter.",
      approach: [
        "Normalise CSV logs: ISO 8601 timestamps, booleans, chronological ordering, and tolerant handling of malformed rows.",
        "Run six correlation rules over sliding windows: brute force, brute force followed by success, password spraying, impossible travel, privilege escalation and off-hours logons.",
        "Score each alert from a base severity plus context: attack outcome, admin target, external origin and repeat offenders.",
        "Emit a human-readable incident report and a JSON export, and mirror the same engine in a browser dashboard for exploration.",
        "Test both versions against the same list of expected alerts, so the Python tool and the browser one always agree.",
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
          alt: "SOC Sentinel dashboard: a risk score of 100, 7 alerts from 30 log lines, and the addresses behind them",
          caption: "The dashboard on the sample day: 30 log lines, 7 alerts.",
          width: 1600,
          height: 1000,
        },
        {
          src: "/projects/soc-sentinel-incident.webp",
          alt: "One opened incident: a brute force attack that got into the admin account, with its log lines and what to do next",
          caption: "One opened incident: the log lines behind it, and what to do first.",
          width: 1600,
          height: 1000,
        },
        {
          src: "/projects/soc-sentinel-rules.webp",
          alt: "The rule page with three sliders, for failed logins, their time window and impossible travel, next to a count of active alarms",
          caption: "The rules. Move a slider and the number of alarms changes.",
          width: 1600,
          height: 1000,
        },
      ],
      storyboard: [
        { title: "Load logs", description: "Open the Security Log Viewer; the bundled sample CSV is parsed and listed chronologically." },
        { title: "Run the scan", description: "Trigger the scan. Correlation rules fire and alerts appear with their rule ID and actor." },
        { title: "Triage by risk", description: "The dashboard sorts incidents by score. A brute-force break-in into the admin account leads with 100." },
        { title: "Tune a rule", description: "Change a threshold in the Rule Configurator and watch alert counts respond." },
        { title: "Export the report", description: "Open the Triage Incident Report for the written summary and remediation steps." },
      ],
      limitations: [
        "A simulation: it analyses a bundled sample CSV, not live telemetry or a SIEM feed.",
        "Rules are deterministic heuristics, with no measured detection rate.",
        "The tests cover the parser, every rule, the scoring and the sample day. They show the rules do what they say, not how many real attacks they would catch.",
      ],
    },
  },
  {
    slug: "home-security-lab",
    title: "Home security lab",
    summary:
      "A few virtual machines at home, with Kali Linux, Windows Server and Active Directory, where I practise attacking and detecting.",
    category: "security",
    status: "in-progress",
    stack: ["Kali Linux", "Windows Server", "Active Directory", "Virtual machines"],
  },
  {
    slug: "vienyx",
    title: "Vienyx",
    summary:
      "A rat trap for restaurant kitchens. I drew it, built it and wrote its manual for Reka Cipta, the invention subject in SPM, and got an A+.",
    category: "inventions",
    status: "built",
    year: "2018",
    stack: ["Wood", "Wire mesh", "L-shaped plastic edging", "Metal rod", "Glue board", "Two wheels", "AutoCAD 2016"],
    cover: {
      src: "/projects/vienyx-cover.webp",
      alt: "Coloured pencil drawing of the Vienyx rat trap: a long wooden box with a wire mesh top, a rod inside and a small ramp with steps",
      caption: "The presentation drawing, coloured by hand.",
      width: 1600,
      height: 1000,
    },
    caseStudy: {
      words: {
        stack: "Made with",
        parts: ["Inside the box", "How the parts connect"],
        pictures: ["The folio", "From pencil to wood"],
        steps: ["The trick", "How it catches a rat"],
      },
      problem:
        "Rats love restaurant kitchens, and they carry leptospirosis, a disease that spreads through their urine. The theme we were given was Haiwan Perosak, animals that are pests, so I went after the rat.",
      approach: [
        "Sketched the box three times. A spring door came first, then a spinning rod took over, and by the third sketch it had a mesh roof and a ramp.",
        "Sketched the glue board three times too: just paper, then paper on wood, then wood with wheels and a handle so nobody has to reach inside.",
        "Put the two best sketches together into one trap.",
        "Drew the final trap in colour, then designed it in AutoCAD 2016 with real measurements: three views, one isometric and one with every part pulled apart.",
        "Built it out of wood and wire mesh, then made the brochure and the user manual to go with it.",
      ],
      architecture: [
        { label: "Way in", nodes: [{ name: "Ramp", detail: "Folds down, with four small steps to climb" }, { name: "Mesh front", detail: "Open in the middle, right at the rod" }] },
        { label: "The trick", nodes: [{ name: "Spinning rod", detail: "The only way to the food, and it rolls" }, { name: "Bait shelf", detail: "Peanut butter at the far end, filled through a door in the roof" }] },
        { label: "Below", nodes: [{ name: "Glue board", detail: "Catches whatever falls, up to 10 rats" }, { name: "Wheels and handle", detail: "The board rolls out to be changed" }] },
      ],
      architectureNote: "The box is 620 mm long, 370 mm high and 320 mm wide.",
      screenshots: [
        { src: "/projects/vienyx-ideas.webp", alt: "Three pencil sketches of the box, marked A, A1 and A2, each one closer to the final trap", caption: "The box, three tries: A, A1 and A2.", width: 2000, height: 856, zoom: true, wide: true },
        { src: "/projects/vienyx-glue.webp", alt: "Three pencil sketches of the glue board, marked B, B1 and B2; the last one has wheels and a handle", caption: "The glue board, three tries: B, B1 and B2.", width: 2000, height: 1120, zoom: true, wide: true },
        { src: "/projects/vienyx-final.webp", alt: "Pencil drawing that adds sketch A2 to sketch B2 to get sketch C, the whole trap with every part labelled in Malay", caption: "A2 plus B2 makes C, the trap I built.", width: 2000, height: 1229, zoom: true, wide: true },
        { src: "/projects/vienyx-show.webp", alt: "Coloured pencil drawing of the trap with its shadow, the title The Vienyx, the line Adios Raton, goodbye rat, and the red Vienyx bird logo", caption: "The presentation drawing. Adios raton means goodbye rat.", width: 2000, height: 1477, zoom: true, wide: true },
        { src: "/projects/vienyx-ortho.webp", alt: "AutoCAD drawing of the trap from the top, the front and the side, with measurements of 620, 370 and 320 millimetres", caption: "Top, front and side in AutoCAD, measured in millimetres.", width: 2000, height: 1725, zoom: true },
        { src: "/projects/vienyx-iso.webp", alt: "Isometric AutoCAD drawing of the trap with its measurements and a ramp 200 millimetres long", caption: "The whole trap, with a 200 mm ramp.", width: 2000, height: 1893, zoom: true },
        { src: "/projects/vienyx-exploded.webp", alt: "Exploded AutoCAD drawing of the trap: boards, mesh, rod, glue board, ramp and door pulled apart and labelled in Malay", caption: "Every part, pulled apart.", width: 2000, height: 1500, zoom: true },
        { src: "/projects/vienyx-product.webp", alt: "Photo of the finished trap: a wooden box with a mesh roof and its ramp folded down on the left", caption: "The real one, finished.", width: 2000, height: 1036, zoom: true },
        { src: "/projects/vienyx-brochure.webp", alt: "Inside of the Vienyx brochure in Malay: what it does, its size, how many rats it holds and how to use it", caption: "The brochure. I even gave it a price, RM 93.60.", width: 2000, height: 1574, zoom: true },
        { src: "/projects/vienyx-manual.webp", alt: "Vienyx user manual in Malay: how to set it up, how to use it, safety tips and how to clean it", caption: "The user manual, safety tips included.", width: 2000, height: 1585, zoom: true },
      ],
      storyboard: [
        { title: "Smell the food", description: "Peanut butter waits on a shelf at the far end of the box." },
        { title: "Climb the ramp", description: "The rat walks up the steps and through the gap in the mesh." },
        { title: "Step on the rod", description: "The rod is the only way across, and it spins as soon as there is weight on it." },
        { title: "Adiós, ratón", description: "The rat loses its balance and drops onto the glue board." },
        { title: "Roll it out", description: "Open the maintenance door, pull the board out by its handle and put in new glue." },
      ],
      limitations: [
        "A school project and a one-off. It was never sold, and the price is only the one on the brochure.",
        "The limit of 10 rats comes from my own brochure. I have no numbers on how many it caught.",
        "The folio is in Malay. These are cleaned-up photos of the pages, with the small print typed again so you can read it.",
      ],
    },
  },
  {
    slug: "villainous-agenda",
    title: "Villainous Agenda",
    summary:
      "A to-do app that sends each chore to a text generator and gets it back rewritten as a supervillain master plan, as structured JSON.",
    category: "websites",
    status: "prototype",
    year: "2026",
    stack: ["TypeScript", "React", "Express", "Tailwind CSS", "Vite"],
    repo: `${gh}/Supervillain-To-Do-List-App`,
    cover: {
      src: "/projects/supervillain-agenda.webp",
      alt: "Villainous Agenda interface with a chore input, three malice levels and a monologue panel",
      caption: "The agenda: chore input, three complexity levels and a generated monologue panel.",
      width: 2000,
      height: 890,
      focus: "left",
    },
    caseStudy: {
      problem:
        "A small, complete exercise in putting a text generator behind a product surface: it has to return data the UI can trust, and the API key must never reach the browser.",
      approach: [
        "Keep the API key server-side behind two Express endpoints, /api/diabolize and /api/monologue.",
        "Fix the villain's voice in one set of instructions and require JSON responses so the client renders typed fields rather than free text.",
        "Let the user pick one of three complexity levels, petty, grand or cosmic, which shapes the rewrite.",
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
        { label: "Generator", nodes: [{ name: "Text generator", detail: "Fixed villain voice, JSON-only output" }] },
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
        { title: "Enter a chore", description: "Type something ordinary, like “pay the electricity bill”." },
        { title: "Choose the malice", description: "Select Petty Revenge, Grand Malice or Cosmic Chaos." },
        { title: "Diabolize", description: "The server calls the text generator; the chore returns as a scheme with a villain's comment." },
        { title: "Request a monologue", description: "The current task list is summarised into a monologue with a threat level and plan phase." },
        { title: "Complete objectives", description: "Tick tasks off and watch the “evil achieved” percentage climb." },
      ],
      limitations: [
        "Scaffolded in an online app builder and extended from there.",
        "Requires your own API key; there is no hosted demo.",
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
        "Combat feel (input buffering, hit-stop, knockback) is hard to judge on paper. The sandbox makes those values playable in a browser before committing them to engine code.",
      approach: [
        "Build a playable simulator with a dojo mode and a multi-phase boss encounter.",
        "Wire an upgrade store to the simulator so stat changes are felt immediately.",
        "Keep ten C# reference scripts alongside it, for the player controller, combat, enemy and boss behaviour, camera and effects, each with one job.",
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
          caption: "Upgrade sandbox: purchases apply to the simulator immediately.",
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
        { title: "Feel the weight", description: "Land a heavy attack and note the knockback and screen feedback. Block an incoming hit." },
        { title: "Start the boss battle", description: "Switch to Boss Battle; the boss has a larger health pool and a second, more aggressive phase." },
        { title: "Upgrade", description: "Spend earned coins in the Upgrade Sandbox and return to the fight with new stats." },
        { title: "Read the scripts", description: "Open Unity C# Scripts to see how each system maps to a component." },
      ],
      limitations: [
        "The playable part is a web simulator. The repository contains C# reference scripts, not a Unity project or a compiled mobile build.",
        "Scaffolded in an online app builder and extended from there.",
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
    caseStudy: {
      words: {
        stack: "Made with",
        parts: ["Behind the game", "How the parts connect"],
        pictures: ["Pictures", "What it looks like"],
        steps: ["One class", "How a game goes"],
      },
      problem:
        "Most class quiz games are not in Malay and not about our subjects. I also remember how hard it was to revise for SPM, so I wanted a fun way to practise with real papers. I made it for someone I know. And honestly, I just love quiz games and wanted to see if I could build a live one alone.",
      approach: [
        "The server keeps the time, the answers and the points. No phone gets the right answer before the question closes, so nobody can peek.",
        "If a student loses connection, they come back as the same student with the same points.",
        "I test it with a full class first: 40 pretend students play 20 questions together, and one of them drops out on purpose.",
        "There are 2,428 questions in 90 sets, from preschool to SPM. Every wrong choice has its own explanation, so a wrong answer still teaches you something.",
        "Olli the owl is my own character. Every subject has its own colour and its own animal friend, all with a pixel look.",
        "Preschool plays differently: big pictures, no timer, and after each answer a short guide for the parent or teacher.",
      ],
      architecture: [
        {
          label: "Screens",
          nodes: [
            { name: "public/app.js", detail: "The teacher's big screen, the student's phone and solo play" },
            { name: "public/live.js", detail: "Stays connected to the class, and reconnects when the line drops" },
          ],
        },
        {
          label: "Class",
          nodes: [
            { name: "api/room.js", detail: "Opens a class and lets students in with the six-digit code" },
            { name: "src/room.js", detail: "The rules of one class: time, points and places" },
          ],
        },
        { label: "Questions", nodes: [{ name: "public/soalan/", detail: "90 sets, one file each, with a reason for every wrong choice" }] },
        { label: "Database", nodes: [{ name: "src/db.js", detail: "Classes that are open now. A daily clean-up deletes the old ones and their answers" }] },
      ],
      architectureNote: "Students need no account, only a nickname. Teachers get in with an invitation link, and no email is stored.",
      screenshots: [
        { src: "/projects/tahoo-class.webp", alt: "The teacher's screen with a big six-digit code and forty nicknames, all of them fruits", caption: "A full class of 40. This one is a test, so everybody is a fruit.", width: 1600, height: 1000 },
        { src: "/projects/tahoo-question.webp", alt: "A Form 5 History question in Malay with four answers, a pixel clock and Bibi the mousedeer", caption: "A Form 5 History question. Bibi the mousedeer looks after History.", width: 1600, height: 1000 },
        { src: "/projects/tahoo-phones.webp", alt: "Three phones: a question, the choice between four levels of being sure, and the explanation after a wrong answer", caption: "On the phone: answer, say how sure you are, then see why.", width: 1600, height: 1000 },
        { src: "/projects/tahoo-preschool.webp", alt: "A preschool question with five apples, two of them eaten, and a yellow guide for parents and teachers", caption: "Preschool: big pictures, and a guide for the adult.", width: 1600, height: 1000 },
        { src: "/projects/tahoo-friends.webp", alt: "Olli the owl and eighteen Malaysian animals, each with a name and a subject", caption: "Olli and all the friends.", width: 1600, height: 1000 },
      ],
      storyboard: [
        { title: "Open a class", description: "The teacher picks a level, a subject and a topic, and a six-digit code comes up on the big screen." },
        { title: "Join", description: "Students type the code and a nickname. One class fits 40." },
        { title: "Answer", description: "Everyone gets the same question at the same time. Pick an answer, then say how sure you are." },
        { title: "See why", description: "The right answer lights up, and the subject's friend explains what went wrong with the others." },
        { title: "Who's on top", description: "The top five go on the big screen. Everyone else sees their own place on their own phone." },
      ],
      limitations: [
        "No teacher has checked the questions yet. The game says so under every answer.",
        "Real exam papers are there for only two subjects so far, History Paper 1 and Mathematics Paper 1. Those questions belong to the Government of Malaysia.",
        "Not there yet: Arabic, Chinese and Tamil, English for secondary school, and written answers.",
      ],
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
    slug: "night-shift",
    title: "Night Shift",
    summary:
      "A short game about being the only one awake in the security team. Read the log, spot the attack and say what it is before six in the morning. The rules are the real ones from SOC Sentinel.",
    category: "games",
    status: "shipped",
    year: "2026",
    stack: ["JavaScript", "HTML Canvas", "CSS"],
    repo: `${gh}/frsxizwan/tree/main/faris-studio/public/games/night-shift`,
    demo: "/#pc/night-shift",
    demoLabel: "Play now",
    cover: {
      src: "/board/shot-night-2.webp",
      alt: "An analyst with headphones in front of two screens, with Penang at night outside the window",
      caption: "Penang, eleven at night.",
      width: 720,
      height: 540,
    },
  },
  {
    slug: "kancil",
    title: "Kancil",
    summary:
      "A small game for the NES, the console from the 80s. Sang Kancil the mousedeer crosses the river on the backs of the crocodiles, and you count them.",
    category: "games",
    status: "shipped",
    year: "2026",
    stack: ["C", "6502 assembly", "Python (art)"],
    repo: `${gh}/frsxizwan/tree/main/faris-studio/games/kancil`,
    demo: "/#pc/kancil",
    demoLabel: "Play now",
    cover: {
      src: "/board/shot-kancil-1.webp",
      alt: "Kancil running along a crocodile's back at sunset, with five crocs counted",
      caption: "Five crocs so far.",
      width: 720,
      height: 540,
    },
  },
  {
    slug: "medin-fragrance",
    title: "MÉDIN Fragrance",
    summary:
      "My own idea for the online shop of a Malaysian perfume brand I know well. Spin the bottles, find a scent and see its art, in English and Malay. It is not the official shop.",
    category: "websites",
    status: "prototype",
    year: "2026",
    stack: ["HTML", "CSS", "JavaScript", "GSAP", "Matter.js", "Vercel"],
    privateSource: true,
    demo: "https://medin-fragrance.vercel.app",
    demoLabel: "Look around",
    cover: {
      src: "/board/show-medin.webp",
      alt: "MÉDIN Harimau perfume bottle and tube in front of a tiger illustration",
      caption: "Harimau, one of the MÉDIN scents.",
      width: 700,
      height: 700,
    },
    caseStudy: {
      words: {
        stack: "Made with",
        parts: ["Behind the shop", "How the parts connect"],
        pictures: ["Pictures", "What it looks like"],
        steps: ["Shopping", "From the wheel to the bottle"],
      },
      problem:
        "Nobody asked me to make this one. I know the brand, and I had my own idea of how its shop could feel online. So I built it. It is not the official shop. Not yet, anyway.",
      approach: [
        "The bottles come first. You spin them like a wheel, the way you pick one up and look around in a real shop.",
        "Every scent has its own art, like the tiger on Harimau. So I kept the page quiet and let the bottle be the loud one.",
        "It has to be easy on a phone. Search a name or a note, tap a series, and the price stays at the bottom where your thumb is.",
        "Prices and delivery fees are shown early, before you type anything about yourself.",
        "Everything is in English and Malay. All the words and prices sit in one file, so changing them is easy.",
      ],
      architecture: [
        { label: "Words", nodes: [{ name: "content.js", detail: "60 scents with their notes, stories and prices, in two languages" }] },
        { label: "Rules", nodes: [{ name: "rules.js", detail: "Offers, delivery fees and postcodes. The page and the server use the same file" }] },
        {
          label: "Page",
          nodes: [
            { name: "shop.js", detail: "Search, series, sizes, the bag and the checkout" },
            { name: "main.js", detail: "The wheel of bottles, and a pile of bottles you can throw around on the contact page" },
          ],
        },
        { label: "Sound", nodes: [{ name: "sound.js", detail: "A small clink of glass when the bottles turn" }] },
      ],
      screenshots: [
        { src: "/projects/medin-wheel.webp", alt: "Illustrated perfume bottles and tubes standing around a big red hibiscus, with Harimau in the middle", caption: "The wheel of bottles. Drag it, scroll it or use the arrow keys.", width: 1600, height: 1000 },
        { src: "/projects/medin-harimau.webp", alt: "The Harimau page: a tilted bottle with a tiger in a flowered shirt on its label", caption: "Harimau, a tiger in a flowered shirt.", width: 1600, height: 1000 },
        { src: "/projects/medin-zoo.webp", alt: "The shop with the Zoo Malaya series chosen: a tiger, an elephant, a horse and a civet on their bottles", caption: "The Zoo Malaya series. Point at a bottle and its art fills the card.", width: 1600, height: 1000 },
        { src: "/projects/medin-phones.webp", alt: "Three phones: the wheel of bottles, the shop, and a scent with its price at the bottom of the screen", caption: "The same three steps on a phone.", width: 1600, height: 1000 },
      ],
      storyboard: [
        { title: "Spin", description: "Turn the wheel until a bottle catches your eye." },
        { title: "Look closer", description: "Each scent opens on its own page, with its art, its notes and a short story." },
        { title: "Search", description: "Looking for something? Type a name or a note, like jasmine, or tap a series." },
        { title: "Pick a size", description: "Choose a size and the price changes with it." },
      ],
      limitations: [
        "It is my own idea and not the official MÉDIN shop.",
        "The MÉDIN name, the logo, the photos and the art on the bottles belong to the brand, not to me.",
        "Ordering is switched off. The bag and the checkout are built, but for now the button takes you to the brand's TikTok Shop.",
      ],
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
