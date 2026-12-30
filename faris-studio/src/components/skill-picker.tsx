"use client";

import Link from "next/link";
import { useState } from "react";
import type { SkillGroup, SkillLevel } from "@/content/types";

type Level = { label: string; description: string };
interface Props {
  groups: SkillGroup[];
  levels: Record<SkillLevel, Level>;
  projects: { title: string; href: string }[];
}

/** Every skill is a button. Tapping one says how well it is known and where it was used. */
export function SkillPicker({ groups, levels, projects }: Props) {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className="grid gap-9 md:grid-cols-2" data-testid="skills">
      {groups.map((g) => {
        const skill = g.skills.find((s) => s.name === picked);
        const used = skill?.evidence?.split(", ").map((name) => ({ name, href: projects.find((p) => p.title.startsWith(name))?.href }));
        return (
          <section key={g.title} aria-label={g.title}>
            <h3 className="text-xl font-bold">{g.title}</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {g.skills.map((s) => (
                <li key={s.name}>
                  <button
                    type="button"
                    data-testid="skill"
                    data-level={s.level}
                    aria-pressed={picked === s.name}
                    onClick={() => setPicked(picked === s.name ? null : s.name)}
                    className="min-h-9 bg-butter px-3 py-1.5 text-left font-semibold transition-colors hover:bg-fg hover:text-ink aria-pressed:bg-fg aria-pressed:text-ink"
                  >
                    {s.name}
                  </button>
                </li>
              ))}
            </ul>
            <p role="status" className="mt-3 leading-snug text-muted">
              {skill ? (
                <>
                  <strong className="text-fg">{levels[skill.level].label}.</strong>{" "}
                  {used ? (
                    <>
                      Used in{" "}
                      {used.map((u, i) => (
                        <span key={u.name}>
                          {i ? ", " : ""}
                          {u.href ? <Link href={u.href} className="font-semibold text-accent underline underline-offset-4">{u.name}</Link> : u.name}
                        </span>
                      ))}
                      .
                    </>
                  ) : (
                    levels[skill.level].description
                  )}
                </>
              ) : null}
            </p>
          </section>
        );
      })}
    </div>
  );
}
