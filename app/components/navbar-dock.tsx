"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
    motion,
    useMotionValue,
    useSpring,
    useTransform,
    type MotionValue,
} from "motion/react";
import { DATA } from "../data/resume";

const DEFAULT_SIZE = 40;
const MAGNIFICATION = 56;
const DISTANCE = 120;

function DockIcon({
    mouseX,
    label,
    children,
}: {
    mouseX: MotionValue<number>;
    label: string;
    children: React.ReactNode;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const [hovered, setHovered] = useState(false);

    const distance = useTransform(mouseX, (val: number) => {
        const bounds = ref.current?.getBoundingClientRect() ?? {
            x: 0,
            width: 0,
        };
        return val - bounds.x - bounds.width / 2;
    });

    const widthSync = useTransform(
        distance,
        [-DISTANCE, 0, DISTANCE],
        [DEFAULT_SIZE, MAGNIFICATION, DEFAULT_SIZE],
    );
    const size = useSpring(widthSync, {
        mass: 0.1,
        stiffness: 180,
        damping: 14,
    });

    return (
        <motion.div
            ref={ref}
            style={{ width: size, height: size }}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className="relative flex aspect-square items-center justify-center shrink-0 rounded-3xl cursor-pointer bg-background p-0 text-muted-foreground hover:text-foreground hover:bg-muted backdrop-blur-3xl border border-border transition-colors"
        >
            {hovered && (
                <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-primary px-2 py-1 text-[11px] font-medium text-primary-foreground shadow-md">
                    {label}
                </span>
            )}
            <div
                className="flex items-center justify-center"
                style={{ width: 20, height: 20 }}
            >
                {children}
            </div>
        </motion.div>
    );
}

function ThemeToggleButton({ mouseX }: { mouseX: MotionValue<number> }) {
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        setIsDark(document.documentElement.classList.contains("dark"));
    }, []);

    const toggleTheme = () => {
        const nextDark = !document.documentElement.classList.contains("dark");
        document.documentElement.classList.remove("light", "dark");
        document.documentElement.classList.add(nextDark ? "dark" : "light");
        document.documentElement.style.colorScheme = nextDark
            ? "dark"
            : "light";
        try {
            localStorage.setItem("theme", nextDark ? "dark" : "light");
        } catch {
            // ignore storage errors
        }
        setIsDark(nextDark);
    };

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="rounded-3xl cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
            <DockIcon mouseX={mouseX} label="Theme">
                {/* Sun icon (shown in light mode) */}
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-full w-full dark:hidden"
                >
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2" />
                    <path d="M12 20v2" />
                    <path d="m4.93 4.93 1.41 1.41" />
                    <path d="m17.66 17.66 1.41 1.41" />
                    <path d="M2 12h2" />
                    <path d="M20 12h2" />
                    <path d="m6.34 17.66-1.41 1.41" />
                    <path d="m19.07 4.93-1.41 1.41" />
                </svg>
                {/* Moon icon (shown in dark mode) */}
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="hidden h-full w-full dark:block"
                >
                    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
            </DockIcon>
        </button>
    );
}

export function NavbarDock() {
    const mouseX = useMotionValue(Infinity);

    return (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30">
            <motion.div
                onMouseMove={(e) => mouseX.set(e.pageX)}
                onMouseLeave={() => mouseX.set(Infinity)}
                className="items-end justify-center overflow-visible rounded-full z-50 pointer-events-auto relative h-14 p-2 w-fit max-w-[calc(100vw-1rem)] mx-auto flex gap-1.5 sm:gap-2 border bg-card/90 backdrop-blur-3xl shadow-[0_0_10px_3px] shadow-primary/5"
            >
                <Link href="/" aria-label="Home">
                    <DockIcon mouseX={mouseX} label="Home">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="size-full rounded-sm overflow-hidden object-contain"
                        >
                            <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
                            <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                        </svg>
                    </DockIcon>
                </Link>

                <a
                    href={DATA.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Resume"
                >
                    <DockIcon mouseX={mouseX} label="Resume">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="size-full rounded-sm overflow-hidden object-contain"
                        >
                            <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
                            <path d="M14 2v4a2 2 0 0 0 2 2h4" />
                            <path d="M10 9H8" />
                            <path d="M16 13H8" />
                            <path d="M16 17H8" />
                        </svg>
                    </DockIcon>
                </a>

                <div
                    role="none"
                    className="shrink-0 h-2/3 m-auto w-px bg-border"
                />

                <a
                    href={DATA.social.github.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                >
                    <DockIcon mouseX={mouseX} label="GitHub">
                        <svg
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            className="size-full rounded-sm overflow-hidden object-contain"
                        >
                            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                        </svg>
                    </DockIcon>
                </a>

                <a
                    href={DATA.social.linkedin.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                >
                    <DockIcon mouseX={mouseX} label="LinkedIn">
                        <svg
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            className="size-full rounded-sm overflow-hidden object-contain"
                        >
                            <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                        </svg>
                    </DockIcon>
                </a>

                <a
                    href={DATA.social.medium.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Medium"
                >
                    <DockIcon mouseX={mouseX} label="Medium">
                        <svg
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            className="size-full rounded-sm overflow-hidden object-contain"
                        >
                            <path d="M13.54 12a6.8 6.8 0 0 1-6.77 6.82A6.8 6.8 0 0 1 0 12a6.8 6.8 0 0 1 6.77-6.82A6.8 6.8 0 0 1 13.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z" />
                        </svg>
                    </DockIcon>
                </a>

                <a href={DATA.social.email.url} aria-label="Email">
                    <DockIcon mouseX={mouseX} label="Email">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="size-full rounded-sm overflow-hidden object-contain"
                        >
                            <rect width="20" height="16" x="2" y="4" rx="2" />
                            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                        </svg>
                    </DockIcon>
                </a>

                <div
                    role="none"
                    className="shrink-0 h-2/3 m-auto w-px bg-border"
                />

                <ThemeToggleButton mouseX={mouseX} />
            </motion.div>
        </div>
    );
}
