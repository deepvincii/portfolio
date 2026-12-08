"use client";

import Image from "next/image";
import { useState } from "react";
import { DATA, type ProjectItem } from "../data/resume";
import { BlurFade } from "./blur-fade";
import { HalftoneField } from "./halftone-field";

const INITIAL_COUNT = 4;
const MAX_TECH = 4;

// Every preview shares this frame so cards line up with no layout shift.
const FRAME =
  "relative aspect-[16/7] w-full overflow-hidden border-b border-border";
const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

/** "map.jpg" -> "map"; camera-roll names like "Screenshot_2026…" -> null. */
function screenName(src: string) {
  const base =
    src
      .split("/")
      .pop()
      ?.replace(/\.\w+$/, "") ?? "";
  return /^screenshot/i.test(base) ? null : base.replace(/[-_]+/g, " ");
}

// Fan positions: the first shot sits in front, the next two tuck behind it.
const PHONE_SLOTS = [
  "z-[3] -translate-x-1/2 group-hover:-translate-y-[2%]",
  "z-[2] -translate-x-[136%] translate-y-[8%] -rotate-[6deg] scale-[0.9] group-hover:-translate-x-[142%] group-hover:-rotate-[7deg]",
  "z-[1] translate-x-[36%] translate-y-[8%] rotate-[6deg] scale-[0.9] group-hover:translate-x-[42%] group-hover:rotate-[7deg]",
];

function Phone({ src, alt, slot }: { src: string; alt: string; slot: string }) {
  return (
    <div
      className={`absolute left-1/2 top-[10%] w-[24%] origin-bottom transition-[translate,rotate,scale] duration-700 ${EASE} ${slot}`}
    >
      {/* Thin bezel, hairline edge and a soft layered shadow. */}
      <div className="rounded-[3.5cqw] bg-neutral-950 p-[0.5cqw] ring-1 ring-black/10 shadow-[0_1px_1px_rgba(0,0,0,0.06),0_6px_12px_-4px_rgba(0,0,0,0.14),0_18px_32px_-12px_rgba(0,0,0,0.28)] dark:ring-white/15 dark:shadow-[0_1px_1px_rgba(0,0,0,0.5),0_8px_16px_-4px_rgba(0,0,0,0.55),0_22px_40px_-12px_rgba(0,0,0,0.7)]">
        <div className="overflow-hidden rounded-[3cqw] bg-black">
          <Image
            src={src}
            alt={alt}
            width={1104}
            height={2400}
            sizes="(min-width: 640px) 80px, 25vw"
            className="block h-auto w-full"
          />
        </div>
      </div>
    </div>
  );
}

// Window motion on hover: it starts large and settles smaller, uncovering
// the halftone around it.
const SHRINK = `transition-[translate,scale] duration-[650ms] ${EASE}`;

/** The halftone behind every preview: dark at rest, revealed on hover. */
function Field({ active }: { active: boolean }) {
  return (
    <span aria-hidden="true" className="absolute inset-0">
      <HalftoneField active={active} />
    </span>
  );
}

/** A site window or cover seated on the bottom edge of the preview. */
function ShotWindow({
  project,
  active,
}: {
  project: ProjectItem;
  active: boolean;
}) {
  return (
    <div className={FRAME}>
      <Field active={active} />
      <span
        className={`absolute bottom-0 left-1/2 z-[2] h-[86%] w-[90%] origin-bottom -translate-x-1/2 overflow-hidden rounded-t-[8px] border border-b-0 border-border bg-background shadow-[0_-4px_16px_rgba(0,0,0,0.12)] ${SHRINK} ${
          active ? "translate-y-0.5 scale-[0.84]" : ""
        }`}
      >
        <Image
          src={project.image!}
          alt={project.imageAlt ?? `Screenshot of the ${project.title} website`}
          fill
          sizes="(min-width: 640px) 280px, calc(90vw - 40px)"
          className="object-cover object-top"
        />
      </span>
    </div>
  );
}

function Preview({
  project,
  active,
}: {
  project: ProjectItem;
  active: boolean;
}) {
  if (project.image) {
    return <ShotWindow project={project} active={active} />;
  }

  if (project.mobileScreenshots?.length) {
    const shots = project.mobileScreenshots.slice(0, 3);
    return (
      <div className={`${FRAME} @container`}>
        <Field active={active} />
        {/* The whole fan shrinks with the hover, like the site windows. */}
        <div
          className={`absolute inset-0 origin-bottom ${SHRINK} ${
            active ? "scale-[0.86]" : ""
          }`}
        >
          {shots.map((src, idx) => {
            const name = screenName(src);
            return (
              <Phone
                key={src}
                src={src}
                slot={PHONE_SLOTS[idx]}
                alt={
                  name
                    ? `${project.title} app, ${name} screen`
                    : `${project.title} app, screen ${idx + 1}`
                }
              />
            );
          })}
        </div>
      </div>
    );
  }

  const initials = project.title
    .replace(/\(.*\)/, "")
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return (
    <div
      className={`${FRAME} bg-muted/50 flex items-center justify-center font-mono text-2xl font-semibold text-muted-foreground/70`}
    >
      {initials}
    </div>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-3.5">
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
    </svg>
  );
}

function ProjectCard({ project }: { project: ProjectItem }) {
  const extraTech = project.technologies.length - MAX_TECH;
  const isLive = project.links.some((l) => l.type === "Website");
  const primaryHref = project.href ?? project.links[0]?.href;
  const source = project.links.find((l) => l.type === "Source");
  // Drives the shader, which only runs while the card is hovered or focused.
  const [active, setActive] = useState(false);
  return (
    <div
      onPointerEnter={() => setActive(true)}
      onPointerLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setActive(false);
      }}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-md"
    >
      {primaryHref ? (
        <a
          href={primaryHref}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={-1}
          aria-hidden="true"
        >
          <Preview project={project} active={active} />
        </a>
      ) : (
        <Preview project={project} active={active} />
      )}

      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold text-sm leading-snug text-foreground truncate">
            {project.title}
          </h3>
          {isLive && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border/60 bg-secondary px-1.5 py-px text-[10px] font-medium text-secondary-foreground">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Live
            </span>
          )}
        </div>

        {/* flex-1 on a wrapper: on the clamped <p> it would reveal a third line. */}
        <div className="flex-1">
          <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
            {project.tagline}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {project.technologies.slice(0, MAX_TECH).map((tech) => (
            <span
              key={tech}
              className="px-1.5 py-px text-[10px] font-medium rounded bg-secondary text-secondary-foreground border border-border/60"
            >
              {tech}
            </span>
          ))}
          {extraTech > 0 && (
            <span className="text-[10px] text-muted-foreground">
              +{extraTech}
            </span>
          )}
        </div>

        {primaryHref && (
          <div className="flex items-center justify-end gap-3 pt-1">
            {source && source.href !== primaryHref && (
              <a
                href={source.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} source code`}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <GitHubIcon />
              </a>
            )}
            <a
              href={primaryHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              View Project
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-3"
              >
                <path d="M7 7h10v10" />
                <path d="M7 17 17 7" />
              </svg>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export function ProjectsSection() {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll
    ? DATA.projects
    : DATA.projects.slice(0, INITIAL_COUNT);

  return (
    <div className="flex flex-col gap-y-5">
      <h2 className="text-xl font-bold">Projects</h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {visible.map((project, idx) => (
          <BlurFade key={project.title} delay={0.03 * idx}>
            <ProjectCard project={project} />
          </BlurFade>
        ))}
      </div>

      {DATA.projects.length > INITIAL_COUNT && (
        <button
          type="button"
          onClick={() => setShowAll((prev) => !prev)}
          className="self-end inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
        >
          {showAll
            ? "Fewer Projects"
            : `More Projects (${DATA.projects.length - INITIAL_COUNT})`}
        </button>
      )}
    </div>
  );
}
