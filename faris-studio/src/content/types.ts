export type CategoryId = "games" | "websites" | "security" | "inventions";

export interface Category {
  id: CategoryId;
  title: string;
  summary: string;
}

export interface ArchitectureLayer {
  /** Short label for the layer, e.g. "Ingest". */
  label: string;
  nodes: { name: string; detail: string }[];
}

export interface StoryboardStep {
  title: string;
  description: string;
}

export interface Screenshot {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  /** A drawing with small writing: the picture opens on its own, at full size. */
  zoom?: boolean;
  /** What has to stay in sight where the picture is cut to fit a card. The middle, if this is left out. */
  focus?: "left";
  /** Takes the whole row on the detail page. Without it, only the first of an odd number does. */
  wide?: boolean;
}

/** `built` is for things made by hand rather than released. */
export type ProjectStatus = "shipped" | "prototype" | "in-progress" | "built";

/** Headings of the detail page. The defaults suit software. */
export interface CaseStudyWords {
  stack: string;
  parts: [label: string, title: string];
  pictures: [label: string, title: string];
  steps: [label: string, title: string];
}

export interface Project {
  slug: string;
  title: string;
  /** One-line description used on cards and in metadata. */
  summary: string;
  category: CategoryId;
  status: ProjectStatus;
  year?: string;
  stack: string[];
  repo?: string;
  /** Set when the source is not public. The detail page says so instead of linking. */
  privateSource?: boolean;
  /** Where people can use it. */
  demo?: string;
  /** Button text for `demo`, e.g. "Play now". */
  demoLabel?: string;
  cover?: Screenshot;
  /** Omit to render a card without a detail page (e.g. work in progress). */
  caseStudy?: {
    words?: CaseStudyWords;
    problem: string;
    approach: string[];
    architecture: ArchitectureLayer[];
    architectureNote?: string;
    screenshots: Screenshot[];
    storyboard: StoryboardStep[];
    /** Honest scope notes: what this is not, what is unfinished. */
    limitations: string[];
  };
}

export type SkillLevel = "demonstrated" | "practiced" | "learning";

export interface SkillGroup {
  title: string;
  skills: { name: string; level: SkillLevel; evidence?: string }[];
}
