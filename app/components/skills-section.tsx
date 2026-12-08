"use client";

import { DATA, type SkillItem } from "../data/resume";
import { BlurFade } from "./blur-fade";
import { TECH_ICONS } from "./tech-badge";



function SkillIcon({ skill }: { skill: SkillItem }) {
    const src = TECH_ICONS[skill.icon]?.src;
    if (src) {
        return (
            <img
                src={src}
                alt={skill.name}
                width={16}
                height={16}
                loading="lazy"
                className={`size-4 rounded overflow-hidden object-contain ${
                    skill.invertInDark ? "dark:invert" : ""
                }`}
            />
        );
    }

    // Crisp monochrome map pin SVG for QGIS / OSM
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4 text-emerald-600 dark:text-emerald-400"
        >
            <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
            <line x1="9" y1="3" x2="9" y2="18" />
            <line x1="15" y1="6" x2="15" y2="21" />
        </svg>
    );
}

export function SkillsSection() {
    return (
        <div className="flex flex-wrap gap-2">
            {DATA.skills.map((skill, idx) => (
                <BlurFade key={skill.name} delay={0.04 * 8 + idx * 0.03}>
                    <div className="border bg-background border-border ring-2 ring-border/20 rounded-xl h-8 w-fit px-4 flex items-center gap-2 transition-colors hover:bg-muted/60">
                        <SkillIcon skill={skill} />
                        <span className="text-foreground text-sm font-medium">
                            {skill.name}
                        </span>
                    </div>
                </BlurFade>
            ))}
        </div>
    );
}
