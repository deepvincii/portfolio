"use client";

import Image from "next/image";
import { useRef, useState } from "react";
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

function ChevronDown({ className = "" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/**
 * Opens the rest of the projects. The next row peeks out from under a fade,
 * and a pill filled with a live halftone sits over it. The dots are always
 * on, thin out behind the label, and swell towards the pointer wherever it is
 * on the page.
 */
function MoreProjects({
  hidden,
  onOpen,
}: {
  hidden: ProjectItem[];
  onOpen: () => void;
}) {
  return (
    // The whole strip opens the list, not just the button.
    <div onClick={onOpen} className="group/peek relative -mt-2 cursor-pointer">
      <div
        // React 18's types lack `inert`; it keeps the peeking cards' links
        // out of the tab order.
        {...{ inert: true }}
        aria-hidden="true"
        className="pointer-events-none grid max-h-[136px] grid-cols-1 gap-3 overflow-hidden opacity-80 transition-opacity duration-300 group-hover/peek:opacity-100 sm:grid-cols-2 [mask-image:linear-gradient(to_bottom,black_10%,transparent_95%)]"
      >
        {hidden.slice(0, 2).map((project) => (
          <ProjectCard key={project.title} project={project} />
        ))}
      </div>

      <div className="absolute inset-x-0 bottom-4 flex justify-center">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
          aria-expanded={false}
          className="group/more relative isolate inline-flex h-10 items-center gap-2 overflow-hidden rounded-full border border-border bg-card px-12 text-sm font-medium text-foreground shadow-md transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/peek:-translate-y-0.5 group-hover/peek:shadow-lg active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background cursor-pointer motion-reduce:transition-none"
        >
          <span aria-hidden="true" className="absolute inset-0 -z-10">
            <HalftoneField active revealFrom="left" quiet={[0.3, 0.9]} trackPage />
          </span>
          Show {hidden.length} more projects
          <ChevronDown className="size-4 animate-[nudge_1.6s_ease-in-out_infinite] group-hover/peek:animate-none motion-reduce:animate-none" />
        </button>
      </div>
    </div>
  );
}

export function ProjectsSection() {
  const [showAll, setShowAll] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);
  const hidden = DATA.projects.slice(INITIAL_COUNT);
  const visible = showAll ? DATA.projects : DATA.projects.slice(0, INITIAL_COUNT);

  const collapse = () => {
    setShowAll(false);
    // Don't strand the reader below a list that just got shorter.
    const top = sectionRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) sectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div ref={sectionRef} className="flex flex-col gap-y-5 scroll-mt-8">
      <h2 className="text-xl font-bold">Projects</h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {visible.map((project, idx) => (
          <BlurFade key={project.title} delay={0.03 * (idx % INITIAL_COUNT)}>
            <ProjectCard project={project} />
          </BlurFade>
        ))}
      </div>

      {hidden.length > 0 && !showAll && (
        <MoreProjects hidden={hidden} onOpen={() => setShowAll(true)} />
      )}

      {hidden.length > 0 && showAll && (
        <button
          type="button"
          onClick={collapse}
          aria-expanded={true}
          className="self-center inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-card px-6 text-sm font-medium text-muted-foreground shadow-xs transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
        >
          Show fewer
          <ChevronDown className="size-4 rotate-180" />
        </button>
      )}
    </div>
  );
}
