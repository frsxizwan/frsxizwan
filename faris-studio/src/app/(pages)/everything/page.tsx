import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { SkillPicker } from "@/components/skill-picker";
import { Tag } from "@/components/tag";
import { elsewhere } from "@/content/board";
import { resume, skillGroups, skillLevels } from "@/content/profile";
import { categories, projects } from "@/content/projects";
import { site } from "@/content/site";
import type { Project } from "@/content/types";
import { statusLabel } from "@/lib/status";
import { asset } from "@/lib/asset";

export const metadata: Metadata = {
  title: "Everything",
  description: "Every game, website, security tool, job and skill of Faris Izwan on one page. Tap anything.",
  alternates: { canonical: "/everything" },
};

const caseHref = (p: Project) => (p.caseStudy ? `/projects/${p.slug}` : null);

function Block({ id, title, note, children }: { id: string; title: string; note: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t-2 border-dashed border-line-strong pt-10 md:pt-14">
      <h2 id={`${id}-title`} className="display text-4xl md:text-6xl">{title}</h2>
      <p className="eyebrow mt-1">{note}</p>
      <div className="mt-7">{children}</div>
    </section>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const study = caseHref(project);
  const main = project.demo ?? study ?? project.repo;
  const cover = project.cover ? (
    <Image src={asset(project.cover.src)} alt={project.cover.alt} width={project.cover.width} height={project.cover.height} sizes="(min-width: 768px) 34rem, 100vw" className={`aspect-[16/10] w-full ${project.cover.height / project.cover.width > 0.9 ? "bg-white object-contain" : `object-cover ${project.cover.focus === "left" ? "object-left-top" : "object-top"}`}`} />
  ) : null;
  return (
    <li data-testid="project-card" id={project.slug} className="flex flex-col bg-surface p-3 shadow-[0.35rem_0.45rem_0_rgb(74_32_19/0.28)]">
      {cover && main ? (
        main.startsWith("/") ? <Link href={main} prefetch={main === study ? undefined : false} tabIndex={-1} aria-hidden="true">{cover}</Link> : <a href={main} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true">{cover}</a>
      ) : null}
      <div className="flex flex-1 flex-col p-3 pt-5">
        <h4 className="text-2xl font-bold leading-tight">{project.title}</h4>
        <p className="mt-1 text-sm font-semibold text-faint">{statusLabel[project.status]}{project.year ? `, ${project.year}` : ""}</p>
        <p className="mt-3 leading-snug text-muted">{project.summary}</p>
        <div className="mt-auto flex flex-wrap gap-3 pt-5">
          {project.demo ? <Tag href={project.demo}>{project.demoLabel ?? "Open it"}</Tag> : null}
          {study ? <Tag href={study} quiet={Boolean(project.demo)}>How I built it</Tag> : null}
          {project.repo ? <Tag href={project.repo} quiet>Code</Tag> : null}
          {!main ? <Tag href={`mailto:${site.links.email}?subject=${encodeURIComponent(project.title)}`} quiet>Ask me about it</Tag> : null}
        </div>
      </div>
    </li>
  );
}

const photos = [
  { href: "/#me", src: "/board/faris.webp", label: "Me" },
  { href: "/#work", src: "/photos/sihat-ai.webp", label: "At work" },
  { href: "/#life", src: "/photos/muay-thai.webp", label: "Off the clock" },
  { href: "/#art", src: "/photos/mural-komtar.webp", label: "My art" },
  { href: "/#stickers", src: "/photos/cupboard.webp", label: "My stickers" },
  { href: "/#start", src: "/photos/small-me.webp", label: "How I started" },
];

export default function Everything() {
  return (
    <article className="sheet grid gap-14 md:gap-20">
      <header>
        <h1 className="display text-6xl md:text-9xl">Everything</h1>
        <p className="mt-4 max-w-2xl text-xl text-muted">All my projects, jobs and skills in one place. Everything on this page is clickable, so go wild.</p>
        <p className="mt-5">
          <a href={`mailto:${site.links.email}?subject=${encodeURIComponent("Hi Faris")}`} className="inline-block bg-butter px-4 py-2 text-lg font-bold underline-offset-4 hover:underline">{site.openTo}</a>
        </p>
        <nav aria-label="On this page" className="mt-7">
          <ul className="flex flex-wrap gap-3">
            {[...categories.map((c) => [c.id, c.title]), ["jobs", "Jobs"], ["skills", "Skills"], ["study", "Study"], ["photos", "Photos"], ["find-me", "Find me"]].map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="inline-flex min-h-10 items-center border-2 border-fg px-3.5 font-semibold transition-colors hover:bg-fg hover:text-ink">{label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      {categories.map((c) => (
        <Block key={c.id} id={c.id} title={c.title} note={c.summary}>
          <h3 className="sr-only">{c.title} projects</h3>
          <ul className="grid gap-7 md:grid-cols-2">
            {projects.filter((p) => p.category === c.id).map((p) => <ProjectCard key={p.slug} project={p} />)}
          </ul>
        </Block>
      ))}

      <Block id="jobs" title="Jobs" note="Tap one to see what I did there.">
        <div data-testid="jobs">
          {resume.experience.map((job, i) => (
            <details key={job.organisation} open={i === 0} className="group border-b border-line-strong">
              <summary className="flex cursor-pointer list-none flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4 hover:text-accent [&::-webkit-details-marker]:hidden">
                <span>
                  <span className="text-xl font-bold leading-tight">{job.title}</span>
                  <span className="block text-muted">{job.organisation}</span>
                </span>
                <span className="font-semibold text-faint">{job.period}</span>
              </summary>
              <ul className="max-w-3xl list-disc space-y-2 pb-6 pl-5 leading-snug text-muted">
                {job.points.map((p) => <li key={p}>{p}.</li>)}
              </ul>
            </details>
          ))}
        </div>
      </Block>

      <Block id="skills" title="Skills" note="Tap one to see where I used it.">
        <SkillPicker groups={skillGroups} levels={skillLevels} projects={projects.map((p) => ({ title: p.title, href: caseHref(p) ?? `#${p.slug}` }))} />
      </Block>

      <Block id="study" title="Study" note="Tap one to read more.">
        <ul>
          {[
            ...resume.education.map((e) => ({ title: e.title, detail: [e.institution, e.period].filter(Boolean).join(", ") })),
            ...resume.certifications.map((c) => ({ title: c, detail: "Certificate" })),
          ].map((row) => (
            <li key={row.title} className="border-b border-line-strong">
              <a href={site.resumePdf ?? "#find-me"} target="_blank" rel="noopener noreferrer" className="flex flex-wrap items-baseline justify-between gap-x-6 py-3.5 hover:text-accent">
                <span className="text-lg font-bold">{row.title}</span>
                <span className="text-muted">{row.detail}</span>
                <span className="sr-only"> (opens my resume in a new tab)</span>
              </a>
            </li>
          ))}
          {resume.recognition.map((r) => (
            <li key={r.title} className="border-b border-line-strong">
              <Link href={r.href} className="flex flex-wrap items-baseline justify-between gap-x-6 py-3.5 hover:text-accent">
                <span className="text-lg font-bold">{r.title}</span>
                <span className="text-muted">{r.detail}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Block>

      <Block id="photos" title="Photos" note="These open back on the board.">
        <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3">
          {photos.map((p) => (
            <li key={p.href}>
              <Link href={p.href} className="block bg-surface p-3 shadow-[0.35rem_0.45rem_0_rgb(74_32_19/0.28)] transition-transform hover:-rotate-1 hover:scale-[1.03]">
                <Image src={asset(p.src)} alt="" width={800} height={1000} sizes="(min-width: 640px) 20rem, 50vw" className="aspect-[4/5] w-full object-cover" />
                <span className="eyebrow block pt-3 text-center">{p.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Block>

      <Block id="find-me" title="Find me" note="Pick a door.">
        <div className="flex flex-wrap gap-4">
          {elsewhere.map((l, i) => <Tag key={l.label} href={l.href} quiet={i > 1}>{l.label}</Tag>)}
        </div>
      </Block>
    </article>
  );
}
