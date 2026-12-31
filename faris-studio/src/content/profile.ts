import type { SkillGroup, SkillLevel } from "./types";

/**
 * Skills and resume content.
 * SOURCE: Faris's resume, GitHub profile README (github.com/frsxizwan), the linked repositories, and Faris directly.
 * Nothing here was inferred beyond those sources. Fields that the sources do not
 * state are null and render as "to be added" — fill them in, do not guess.
 */

export const skillLevels: Record<SkillLevel, { label: string; description: string; steps: 1 | 2 | 3 }> = {
  demonstrated: {
    label: "Demonstrated",
    description: "Used in a project you can open from this site.",
    steps: 3,
  },
  practiced: {
    label: "Practised",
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
      { name: "API integration · structured JSON", level: "demonstrated", evidence: "Villainous Agenda" },
      { name: "SQL · Java · C++ · PHP", level: "practiced" },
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
      { name: "AutoCAD", level: "demonstrated", evidence: "Vienyx" },
      { name: "Canvas game loops & interaction", level: "demonstrated", evidence: "Shadow Zero" },
      { name: "Three.js", level: "demonstrated", evidence: "Nexus Body Chronicles, The Case Files" },
      { name: "Unity · C#", level: "learning" },
    ],
  },
];

export const resume = {
  education: [
    {
      title: "Bachelor's Degree in Cybersecurity",
      institution: "National Defence University of Malaysia (UPNM), Kuala Lumpur" as string | null,
      period: "2024" as string | null,
      detail: "Kuala Lumpur",
    },
    {
      title: "Diploma in Computer Science",
      institution: "Universiti Teknologi MARA (UiTM), Merbok, Kedah" as string | null,
      period: "2022" as string | null,
      detail: "Merbok, Kedah",
    },
  ],
  experience: [
    {
      title: "Business Solution and Operations Executive",
      organisation: "COEXRT.AI, Malaysia's Centre of Excellence for Extended Reality and AI",
      period: "Sep 2026 – Dec 2026" as string | null,
      points: [
        "For Sihat AI, the company's AI health kiosk for preventive screening, live consultation and VR mental wellness, bridged business strategy and technical execution so product work stayed aligned with company goals",
        "Turned AI evaluation outcomes and content-operations data into leadership-ready recommendations, giving management a clear basis for product decisions",
      ],
    },
    {
      title: "Information Technology Associate",
      organisation: "Spark Capital Development Berhad (contract, concurrent with COEXRT.AI)",
      period: "Sep 2026 – Dec 2026" as string | null,
      points: ["Provided on-site computer assistance and IT infrastructure support for staff, resolving issues so daily operations kept running"],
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
      title: "Sales Advisor",
      organisation: "Proton e.MAS 7",
      period: "Dec 2024 – Feb 2025" as string | null,
      points: ["Turned EV and combustion engine specifications into clear buying advice for customers"],
    },
    {
      title: "Executive Manager",
      organisation: "MÉDIN Fragrance",
      period: "Nov 2023 – Nov 2024" as string | null,
      points: [
        "Led a team of 10, reworked workflow bottlenecks to cut operating costs by 15% and improve delivery efficiency by 20%",
        "Built supplier partnerships that contributed to a 10% increase in revenue",
      ],
    },
    {
      title: "IT Administrator",
      organisation: "Sophic Automation, on site at Intel, Bayan Lepas",
      period: "Jun 2023 – Nov 2023" as string | null,
      points: [
        "Based at Intel as a contingent worker, supporting Intel engineers across Asia and other clients around the world",
        "Facing system inefficiencies, worked with technical teams on improvements and internal process automation, raising operational efficiency by 15%",
        "Administered IT systems and network resources, monitoring performance and resolving issues promptly to maintain uptime",
      ],
    },
  ],
  certifications: [
    "Google Cybersecurity Professional Certificate (2026)",
    "BBVA — Data & Cybersecurity (2026)",
    "Edureka — Software Testing Life Cycle (2026)",
  ],
  recognition: [
    { title: "Best Computer Science Student, MRSM", detail: "High school award", href: "/#start" },
    { title: "A+ in Reka Cipta (invention), SPM", detail: "High school exam", href: "/projects/vienyx" },
  ],
};
