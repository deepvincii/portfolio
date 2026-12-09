"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { HalftoneField } from "./halftone-field";

const KEY = "launch:howsystems.work";
const URL = "https://howsystems.work/";
const EASE = [0.22, 1, 0.36, 1] as const;

// howsystems.work's own gold, on a cream or near-black ground.
type Palette = [string, string, string, string];
const PALETTES: { light: Palette; dark: Palette } = {
    light: ["#fbf8f1", "#f5b82e", "#b97f0c", "#ffc94d"],
    dark: ["#14110a", "#f5b82e", "#b97f0c", "#ffc94d"],
};

/**
 * Bottom-left launch card: a live halftone with the product's name over it.
 * Hidden on phones, where it crowds the dock.
 * The whole card opens the site; once dismissed it stays away.
 */
export function LaunchBanner() {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        try {
            if (localStorage.getItem(KEY) === "dismissed") return;
        } catch {
            // storage blocked: still show it
        }
        const t = setTimeout(() => setOpen(true), 900);
        return () => clearTimeout(t);
    }, []);

    const dismiss = () => {
        setOpen(false);
        try {
            localStorage.setItem(KEY, "dismissed");
        } catch {
            // ignore storage errors
        }
    };

    return (
        <AnimatePresence>
            {open && (
                <motion.aside
                    aria-label="howsystems.work has launched"
                    initial={{
                        clipPath: "inset(100% 100% 0% 0% round 12px)",
                        y: 10,
                    }}
                    animate={{
                        clipPath: "inset(0% 0% 0% 0% round 12px)",
                        y: 0,
                    }}
                    exit={{
                        clipPath: "inset(100% 0% 0% 0% round 12px)",
                        transition: { duration: 0.22, ease: EASE },
                    }}
                    transition={{ duration: 0.6, ease: EASE }}
                    className="fixed bottom-4 left-4 z-40 hidden h-36 w-80 overflow-hidden rounded-xl border border-border shadow-lg sm:block"
                >
                    <a
                        href={URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group absolute inset-0 block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                    >
                        <span aria-hidden="true" className="absolute inset-0">
                            <HalftoneField
                                active
                                revealFrom="left"
                                palettes={PALETTES}
                            />
                        </span>
                        {/* Ground-coloured, so the dots only show away from the lettering. */}
                        <span
                            aria-hidden="true"
                            className="absolute inset-0 bg-[linear-gradient(20deg,#fbf8f1_0%,rgba(251,248,241,0.75)_38%,rgba(251,248,241,0)_68%)] dark:bg-[linear-gradient(20deg,#14110a_0%,rgba(20,17,10,0.75)_38%,rgba(20,17,10,0)_68%)]"
                        />
                        <span
                            aria-hidden="true"
                            className="absolute inset-x-0 top-0 h-14 bg-[linear-gradient(180deg,#fbf8f1_20%,rgba(251,248,241,0))] dark:bg-[linear-gradient(180deg,#14110a_20%,rgba(20,17,10,0))]"
                        />

                        <span className="absolute left-4 top-3.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                            Just launched
                        </span>

                        <span className="absolute bottom-4 left-4 right-4">
                            <span className="block text-[26px] font-semibold leading-none tracking-[-0.03em] text-foreground">
                                howsystems.work
                            </span>
                            <span className="mt-2 flex items-center gap-1 text-xs text-muted-foreground transition-colors group-hover:text-foreground">
                                System design, DevOps &amp; AI, animated
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                    className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                >
                                    <path d="M7 17 17 7" />
                                    <path d="M7 7h10v10" />
                                </svg>
                            </span>
                        </span>
                    </a>

                    <button
                        type="button"
                        onClick={dismiss}
                        aria-label="Dismiss"
                        className="absolute right-2 top-2 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                    >
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            aria-hidden="true"
                            className="size-3.5"
                        >
                            <path d="M18 6 6 18" />
                            <path d="m6 6 12 12" />
                        </svg>
                    </button>
                </motion.aside>
            )}
        </AnimatePresence>
    );
}
