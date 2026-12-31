import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArchitectureDiagram } from "@/components/architecture-diagram";
import { ArrowLeft, ArrowRight } from "@/components/icons";
import { Tag } from "@/components/tag";
import { caseStudyProjects, categories, getProject } from "@/content/projects";
import { site } from "@/content/site";
import type { CaseStudyWords } from "@/content/types";
import { statusLabel } from "@/lib/status";
import { asset } from "@/lib/asset";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudyProjects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      type: "article",
      title: `${project.title} | ${site.name}`,
      description: project.summary,
      url: `/projects/${project.slug}`,
      images: project.cover ? [{ url: asset(project.cover.src), width: project.cover.width, height: project.cover.height, alt: project.cover.alt }] : undefined,
    },
  };
}

const software: CaseStudyWords = {
  stack: "Stack",
  parts: ["Architecture", "How the parts connect"],
  pictures: ["Screenshots", "What it looks like"],
  steps: ["Demo", "Storyboard"],
};

function Part({ label, title, children }: { label: string; title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line py-16 md:py-24">
      <div>
        <p className="eyebrow">{label}</p>
        <h2 className="display mt-1 text-4xl md:text-5xl">{title}</h2>
      </div>
      <div className="mt-10 md:mt-14">{children}</div>
    </section>
  );
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project?.caseStudy) notFound();
  const study = project.caseStudy;
  const words = study.words ?? software;
  const category = categories.find((c) => c.id === project.category);
  const index = caseStudyProjects.findIndex((p) => p.slug === project.slug);
  const next = caseStudyProjects[(index + 1) % caseStudyProjects.length];

  return (
    <article className="sheet">
      <Link
        href="/everything"
        data-testid="back-link"
        className="inline-flex min-h-8 items-center gap-2 font-semibold text-muted underline-offset-4 hover:text-fg hover:underline"
      >
        <ArrowLeft /> Everything
      </Link>

      <header className="pb-16 pt-10 md:pb-24">
        <p className="eyebrow">
          {category?.title} · {statusLabel[project.status]}
          {project.year ? ` · ${project.year}` : ""}
        </p>
        <h1 className="display mt-2 max-w-4xl text-5xl md:text-8xl">
          {project.title}
        </h1>
        <p className="mt-8 max-w-2xl text-pretty text-xl leading-relaxed text-muted">{project.summary}</p>

        <div className="mt-10 flex flex-wrap gap-4">
          {project.demo ? <Tag href={project.demo}>{project.demoLabel ?? "Open it"}</Tag> : null}
          {project.repo ? (
            <span data-testid="repo-link"><Tag href={project.repo} quiet={Boolean(project.demo)}>Code</Tag></span>
          ) : project.privateSource ? (
            <p data-testid="private-source" className="self-center text-muted">Source is in a private repository.</p>
          ) : null}
        </div>
      </header>

      <div>
        <section className="grid gap-12 border-t border-line py-16 md:grid-cols-12 md:gap-10 md:py-24">
          <div className="md:col-span-5">
            <p className="eyebrow">Problem</p>
            <p className="mt-5 text-pretty text-2xl leading-snug tracking-tight">{study.problem}</p>
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <h2 className="eyebrow">Approach</h2>
            <ol className="mt-5">
              {study.approach.map((step, i) => (
                <li key={step} className="flex gap-5 border-t border-line py-5 first:border-t-0 first:pt-0">
                  <span className="eyebrow shrink-0">{i + 1}</span>
                  <span className="leading-relaxed text-muted">{step}</span>
                </li>
              ))}
            </ol>
            <h2 className="eyebrow mt-10">{words.stack}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {project.stack.map((s) => (
                <li key={s} className="bg-butter px-3 py-1 text-sm font-semibold">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Part label={words.parts[0]} title={words.parts[1]}>
          <ArchitectureDiagram layers={study.architecture} />
          {study.architectureNote ? <p className="mt-6 text-faint">{study.architectureNote}</p> : null}
        </Part>

        <Part label={words.pictures[0]} title={words.pictures[1]}>
          {study.screenshots.some((s) => s.zoom) ? <p className="-mt-4 mb-8 text-muted md:-mt-6">Tap any picture to see it big.</p> : null}
          <ul className={`grid gap-6 ${study.screenshots.length > 1 ? "md:grid-cols-2" : ""}`}>
            {study.screenshots.map((shot, i) => {
              const wide = shot.wide ?? (study.screenshots.length % 2 === 1 && i === 0);
              const picture = (
                <Image
                  src={asset(shot.src)}
                  alt={shot.alt}
                  width={shot.width}
                  height={shot.height}
                  quality={90}
                  priority={i === 0}
                  sizes={wide ? "(min-width: 1280px) 72rem, 100vw" : "(min-width: 768px) 50vw, 100vw"}
                  className="h-auto w-full"
                />
              );
              return (
                <li key={shot.src} className={wide ? "md:col-span-2" : undefined}>
                  <figure data-testid="screenshot">
                    <div className="overflow-hidden border-8 border-surface bg-surface shadow-[0.35rem_0.45rem_0_rgb(74_32_19/0.3)]">
                      {shot.zoom ? (
                        <a href={asset(shot.src)} target="_blank" rel="noopener noreferrer" className="block cursor-zoom-in">
                          {picture}
                          <span className="sr-only"> (opens full size in a new tab)</span>
                        </a>
                      ) : picture}
                    </div>
                    <figcaption className="mt-3 text-faint">{shot.caption}</figcaption>
                  </figure>
                </li>
              );
            })}
          </ul>
        </Part>

        <Part label={words.steps[0]} title={words.steps[1]}>
          <ol className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3" data-testid="storyboard">
            {study.storyboard.map((step, i) => (
              <li key={step.title}>
                <div className="border-t border-line-strong pt-5">
                  <p className="eyebrow">Step {i + 1}</p>
                  <h3 className="mt-1 text-xl font-bold">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </Part>

        <Part label="Scope" title="Limitations">
          <ul className="max-w-3xl" data-testid="limitations">
            {study.limitations.map((item) => (
              <li key={item} className="flex gap-5 border-t border-line py-5 first:border-t-0 first:pt-0">
                <span aria-hidden="true" className="mt-3 h-px w-4 shrink-0 bg-faint" />
                <span className="leading-relaxed text-muted">{item}</span>
              </li>
            ))}
          </ul>
        </Part>
      </div>

      {next && next.slug !== project.slug ? (
        <Link
          href={`/projects/${next.slug}`}
          data-testid="next-project"
          className="group flex items-center justify-between gap-6 border-t border-line pt-12 md:pt-16"
        >
          <span>
            <span className="eyebrow block">Next case study</span>
            <span className="display mt-2 block text-4xl transition-colors group-hover:text-accent md:text-6xl">
              {next.title}
            </span>
          </span>
          <ArrowRight width={28} height={28} className="shrink-0 text-faint transition-[transform,color] duration-300 group-hover:translate-x-1 group-hover:text-accent" />
        </Link>
      ) : null}
    </article>
  );
}
