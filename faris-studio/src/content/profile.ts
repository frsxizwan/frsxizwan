import type { SkillGroup, SkillLevel } from "./types";

/**
 * About, skills and resume content.
 * SOURCE: the public GitHub profile README (github.com/frsxizwan) and the linked repositories.
 * Nothing here was inferred beyond those sources. Fields that the sources do not
 * state are null and render as "to be added" — fill them in, do not guess.
 */

export const about = {
  lead: "I build security tooling, small AI products and interactive prototypes — and I document how each one works, including where it stops.",
  paragraphs: [
    "My grounding is in cybersecurity: a bachelor's degree in the field, hands-on IT administration, and a current focus on SOC operations, threat detection and response.",
    "The projects here are prototypes and learning builds. Each case study lists its architecture, its stack and its limitations so you can judge the work on what it actually is.",
  ],
  principles: [
    {
      title: "Evidence over adjectives",
      body: "Every project links to its source, or says plainly when the source is private. If a claim cannot be checked against the code, it does not appear on this site.",
    },
    {
      title: "Small, legible systems",
      body: "One module, one responsibility. A parser parses, a detector detects, a scorer scores — so each part can be read and replaced.",
    },
    {
      title: "State the limits",
      body: "A simulation is labelled a simulation. Knowing what a tool does not do is part of knowing the tool.",
    },
  ],
};

export const skillLevels: Record<SkillLevel, { label: string; description: string; steps: 1 | 2 | 3 }> = {
  demonstrated: {
    label: "Demonstrated",
    description: "Used in a public repository linked from this site.",
    steps: 3,
  },
  practiced: {
    label: "Practiced",
    description: "Used in coursework, labs or work. Self-reported; no public artefact.",
    steps: 2,
  },
  learning: {
    label: "Learning",
    description: "Currently studying.",
    steps: 1,
  },
};

export const skillGroups: SkillGroup[] = [
  {
    title: "Security",
    skills: [
      { name: "Log analysis & detection rules", level: "demonstrated", evidence: "SOC Sentinel" },
      { name: "Wireshark · Nmap", level: "practiced" },
      { name: "Burp Suite · Metasploit", level: "practiced" },
      { name: "Vulnerability assessment", level: "practiced" },
      { name: "SOC operations · incident response", level: "learning" },
    ],
  },
  {
    title: "Software",
    skills: [
      { name: "Python", level: "demonstrated", evidence: "SOC Sentinel" },
      { name: "TypeScript · React", level: "demonstrated", evidence: "SOC Sentinel, Villainous Agenda, Shadow Zero" },
      { name: "Tailwind CSS · Vite", level: "demonstrated", evidence: "SOC Sentinel, Villainous Agenda, Shadow Zero" },
      { name: "Node.js · Express", level: "demonstrated", evidence: "Villainous Agenda" },
      { name: "SQL · Java · C++ · PHP", level: "practiced" },
    ],
  },
  {
    title: "AI",
    skills: [
      { name: "LLM API integration (Gemini)", level: "demonstrated", evidence: "Villainous Agenda" },
      { name: "Structured (JSON) model output", level: "demonstrated", evidence: "Villainous Agenda" },
    ],
  },
  {
    title: "Systems & networks",
    skills: [
      { name: "Linux · Kali Linux", level: "practiced" },
      { name: "Windows Server", level: "practiced" },
      { name: "TCP/IP · routing & switching", level: "practiced" },
      { name: "Cloud technologies", level: "learning" },
    ],
  },
  {
    title: "Creative technology",
    skills: [
      { name: "Canvas game loops & interaction", level: "demonstrated", evidence: "Shadow Zero" },
      { name: "Unity · C#", level: "learning" },
    ],
  },
];

export const resume = {
  education: [
    {
      title: "Bachelor's Degree in Cybersecurity",
      institution: "National Defence University of Malaysia (UPNM), Kuala Lumpur" as string | null,
      period: "Jan 2022 – Dec 2024" as string | null,
      detail: "CGPA 3.62",
    },
    {
      title: "Diploma in Computer Science",
      institution: "Universiti Teknologi MARA (UiTM), Merbok, Kedah" as string | null,
      period: "Mar 2019 – Dec 2022" as string | null,
      detail: "CGPA 3.53",
    },
  ],
  experience: [
    {
      title: "Business Solution and Operations Executive",
      organisation: "COEXRT.AI, Malaysia's Centre of Excellence for Extended Reality and AI",
      period: "Sep 2026 – Present" as string | null,
      points: [
        "For Sihat AI, the company's AI health kiosk for preventive screening, live consultation and VR mental wellness, bridge business strategy and technical execution so product work stays aligned with company goals",
        "Turn AI evaluation outcomes and content-operations data into leadership-ready recommendations, giving management a clear basis for product decisions",
      ],
    },
    {
      title: "Information Technology Associate",
      organisation: "Spark Capital Development Berhad (contract, concurrent with COEXRT.AI)",
      period: "Sep 2026 – Present" as string | null,
      points: ["Provide on-site computer assistance and IT infrastructure support for staff, resolving issues so daily operations keep running"],
    },
    {
      title: "Software Engineer",
      organisation: "Haikaitech Solutions (remote)",
      period: "May 2026 – Aug 2026" as string | null,
      points: [
        "On a remote engineering team, developed and maintained software with secure-coding and QA practices built into each stage of the development lifecycle",
        "When functional and performance defects surfaced, isolated them with root-cause analysis and fixed them at the source",
      ],
    },
    {
      title: "Customer Success Specialist",
      organisation: "Teleperformance (Meta)",
      period: "Apr 2025 – Apr 2026" as string | null,
      points: [
        "In a high-volume multinational operation for Meta, investigated complex technical and account-level issues using root-cause analysis, consistently meeting performance and quality benchmarks",
        "To cut repeat cases, worked with cross-functional teams on recurring issues and process gaps, improving service reliability and process efficiency",
      ],
    },
    {
      title: "IT Administrator",
      organisation: "Sophic Automation",
      period: "Jun 2023 – Nov 2023" as string | null,
      points: [
        "Facing system inefficiencies, worked with technical teams on improvements and internal process automation, raising operational efficiency by 15%",
        "Administered IT systems and network resources, monitoring performance and resolving issues promptly to maintain uptime",
      ],
    },
  ],
  certifications: [
    "Google Cybersecurity Professional Certificate, all 8 courses (2026)",
    "BBVA — Data & Cybersecurity (2026)",
    "Edureka — Software Testing Life Cycle (2026)",
    "Cisco Networking Basics (2018)",
    "Cisco Cybersecurity Fundamentals (2017)",
    "Cisco Network Security Fundamentals (2017)",
  ],
  recognition: [
    "Bronze Medal — I-RYSCE, for an IoT smart home security system (2017)",
    "Best Computer Science Student (2018)",
    "Champion — Tunas Saintis Muda Competition, MRSM Transkrian (2018)",
    "AI Smart Perfume Vending Machine — Innovathon Season 2 (2023)",
  ],
};
