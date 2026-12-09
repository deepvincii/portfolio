"use client";

import {
    forwardRef,
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import {
    AnimatePresence,
    motion,
    useIsPresent,
    useMotionValue,
    useReducedMotion,
    useSpring,
} from "framer-motion";
import { DATA } from "../data/resume";
import type { SocialProfiles } from "../data/social-profiles";
import { CARD_WIDTH, ProfileCard } from "./social-profile-cards";

type SocialLink = {
    id: string;
    label: string;
    href: string;
    external: boolean;
    icon: ReactNode;
};

const LINKS: SocialLink[] = [
    {
        id: "github",
        label: "GitHub",
        href: DATA.social.github.url,
        external: true,
        icon: (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
            </svg>
        ),
    },
    {
        id: "linkedin",
        label: "LinkedIn",
        href: DATA.social.linkedin.url,
        external: true,
        icon: (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
            </svg>
        ),
    },
    {
        id: "medium",
        label: "Medium",
        href: DATA.social.medium.url,
        external: true,
        icon: (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M13.54 12a6.8 6.8 0 0 1-6.77 6.82A6.8 6.8 0 0 1 0 12a6.8 6.8 0 0 1 6.77-6.82A6.8 6.8 0 0 1 13.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z" />
            </svg>
        ),
    },
    {
        id: "email",
        label: "Email",
        href: DATA.social.email.url,
        external: false,
        icon: (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M2 6.5A2.5 2.5 0 0 1 4.5 4h15A2.5 2.5 0 0 1 22 6.5v.3l-9.06 5.66a1.75 1.75 0 0 1-1.88 0L2 6.8v-.3Z" />
                <path d="M2 8.97v8.53A2.5 2.5 0 0 0 4.5 20h15a2.5 2.5 0 0 0 2.5-2.5V8.97l-8.27 5.17a3.25 3.25 0 0 1-3.46 0L2 8.97Z" />
            </svg>
        ),
    },
];

const OPEN_DELAY = 120;
const CLOSE_DELAY = 180;
const GAP = 10;
/** Rough card height, used only to decide whether to open upwards. */
const EST_CARD_HEIGHT = 380;
/** How far the content slides when moving between icons. */
const SLIDE = 56;

const SPRING = {
    type: "spring",
    stiffness: 380,
    damping: 34,
    mass: 0.9,
} as const;

/** Spring for the card following the cursor sideways. */
const FOLLOW = { stiffness: 260, damping: 30, mass: 0.7 };

type Placement = { top?: number; bottom?: number };

/** Left edge that centres the card on clientX, kept inside the viewport. */
function clampX(clientX: number) {
    return Math.min(
        Math.max(8, clientX - CARD_WIDTH / 2),
        window.innerWidth - CARD_WIDTH - 8,
    );
}

const paneVariants = {
    enter: (dir: number) => ({ x: dir * SLIDE, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: -dir * SLIDE, opacity: 0 }),
};

/**
 * One card's content inside the shared popover. Reports its height so the
 * popover can ease to fit, and slides in from the side the pointer came from.
 */
const Pane = forwardRef<
    HTMLDivElement,
    {
        direction: number;
        reduce: boolean;
        onHeight: (h: number) => void;
        children: ReactNode;
    }
>(function Pane({ direction, reduce, onHeight, children }, ref) {
    const local = useRef<HTMLDivElement | null>(null);
    const isPresent = useIsPresent();

    // Only the incoming pane sets the height; the outgoing one is just fading away.
    useLayoutEffect(() => {
        const el = local.current;
        if (!el || !isPresent) return;
        onHeight(el.offsetHeight);
        const ro = new ResizeObserver(() => onHeight(el.offsetHeight));
        ro.observe(el);
        return () => ro.disconnect();
    }, [isPresent, onHeight]);

    return (
        <motion.div
            ref={(node) => {
                local.current = node;
                if (typeof ref === "function") ref(node);
                else if (ref) ref.current = node;
            }}
            custom={direction}
            variants={paneVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={
                reduce
                    ? { duration: 0 }
                    : {
                          x: SPRING,
                          opacity: { duration: 0.18, ease: "easeOut" },
                      }
            }
            className="w-full"
        >
            {children}
        </motion.div>
    );
});

/**
 * Square icon buttons for profiles and email, styled like the hero Resume button.
 * Hovering one (or focusing it with the keyboard) shows a small profile card.
 * The card follows the cursor sideways while it is over the row, and moving
 * to another icon keeps it open: the content slides over in that direction.
 */
export function SocialLinks({ profiles }: { profiles: SocialProfiles }) {
    const [openId, setOpenId] = useState<string | null>(null);
    const [placement, setPlacement] = useState<Placement | null>(null);
    const [direction, setDirection] = useState(0);
    const [height, setHeight] = useState<number | null>(null);
    const [mounted, setMounted] = useState(false);
    const reduce = useReducedMotion() ?? false;

    // Card's left edge. Pointer moves only update these motion values, so
    // following the cursor never re-renders React.
    const targetX = useMotionValue(0);
    const springX = useSpring(targetX, reduce ? { duration: 0 } : FOLLOW);

    const anchors = useRef<Record<string, HTMLAnchorElement | null>>({});
    const cardRef = useRef<HTMLDivElement | null>(null);
    const openRef = useRef<string | null>(null);
    const openTimer = useRef<ReturnType<typeof setTimeout>>();
    const closeTimer = useRef<ReturnType<typeof setTimeout>>();

    useEffect(() => setMounted(true), []);

    const clearTimers = () => {
        clearTimeout(openTimer.current);
        clearTimeout(closeTimer.current);
    };

    /** Pointer x the card should centre on; the icon's centre when there is none. */
    const lastPointerX = useRef<number | null>(null);

    const show = useCallback(
        (id: string) => {
            const el = anchors.current[id];
            if (!el || openRef.current === id) return;
            const r = el.getBoundingClientRect();
            const prev = openRef.current;
            if (prev) {
                // Already open: keep it where it is; only the content changes.
                const from = LINKS.findIndex((l) => l.id === prev);
                const to = LINKS.findIndex((l) => l.id === id);
                setDirection(Math.sign(to - from));
            } else {
                const x = clampX(lastPointerX.current ?? r.left + r.width / 2);
                targetX.jump(x);
                springX.jump(x);
                const roomBelow = window.innerHeight - r.bottom;
                setDirection(0);
                setPlacement(
                    roomBelow < EST_CARD_HEIGHT && r.top > roomBelow
                        ? { bottom: window.innerHeight - r.top + GAP }
                        : { top: r.bottom + GAP },
                );
            }
            openRef.current = id;
            setOpenId(id);
        },
        [targetX, springX],
    );

    const follow = (clientX: number) => {
        lastPointerX.current = clientX;
        if (openRef.current) targetX.set(clampX(clientX));
    };

    const hide = useCallback(() => {
        clearTimeout(openTimer.current);
        clearTimeout(closeTimer.current);
        openRef.current = null;
        setOpenId(null);
    }, []);

    const scheduleOpen = (id: string) => {
        clearTimers();
        // Already showing a card: switch straight away when moving along the row.
        if (openRef.current) show(id);
        else openTimer.current = setTimeout(() => show(id), OPEN_DELAY);
    };

    const scheduleClose = () => {
        clearTimers();
        closeTimer.current = setTimeout(hide, CLOSE_DELAY);
    };

    const keepOpen = () => clearTimeout(closeTimer.current);

    // Close on Escape, scroll or resize, since the card is fixed in place.
    useEffect(() => {
        if (!openId) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                anchors.current[openId]?.focus();
                hide();
            }
        };
        window.addEventListener("keydown", onKey);
        window.addEventListener("scroll", hide, { passive: true });
        window.addEventListener("resize", hide);
        return () => {
            window.removeEventListener("keydown", onKey);
            window.removeEventListener("scroll", hide);
            window.removeEventListener("resize", hide);
        };
    }, [openId, hide]);

    useEffect(() => clearTimers, []);

    const leavesWidget = (next: EventTarget | null) =>
        !(next instanceof Node) ||
        !(
            cardRef.current?.contains(next) ||
            Object.values(anchors.current).some((a) => a?.contains(next))
        );

    const opensUp = placement?.bottom !== undefined;

    return (
        <>
            <ul
                className="flex flex-wrap gap-2"
                onPointerMove={(e) => {
                    if (e.pointerType === "mouse") follow(e.clientX);
                }}
                onPointerLeave={() => {
                    lastPointerX.current = null;
                }}
            >
                {LINKS.map((link) => (
                    <li key={link.id}>
                        <a
                            ref={(el) => {
                                anchors.current[link.id] = el;
                            }}
                            href={link.href}
                            aria-label={link.label}
                            aria-expanded={openId === link.id}
                            {...(link.external
                                ? {
                                      target: "_blank",
                                      rel: "noopener noreferrer",
                                  }
                                : {})}
                            onPointerEnter={(e) => {
                                // Touch taps should just follow the link.
                                if (e.pointerType === "mouse")
                                    scheduleOpen(link.id);
                            }}
                            onPointerLeave={(e) => {
                                if (e.pointerType === "mouse") scheduleClose();
                            }}
                            onFocus={(e) => {
                                if (e.currentTarget.matches(":focus-visible")) {
                                    const r =
                                        e.currentTarget.getBoundingClientRect();
                                    clearTimers();
                                    lastPointerX.current = null;
                                    targetX.set(clampX(r.left + r.width / 2));
                                    show(link.id);
                                }
                            }}
                            onBlur={(e) => {
                                if (leavesWidget(e.relatedTarget))
                                    scheduleClose();
                            }}
                            className="flex size-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground shadow-xs transition-colors duration-200 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 aria-expanded:bg-muted aria-expanded:text-foreground [&>svg]:size-4"
                        >
                            {link.icon}
                        </a>
                    </li>
                ))}
            </ul>

            {mounted &&
                createPortal(
                    <AnimatePresence onExitComplete={() => setHeight(null)}>
                        {openId && placement && (
                            <motion.div
                                key="profile-popover"
                                ref={cardRef}
                                role="dialog"
                                aria-label={`${LINKS.find((l) => l.id === openId)?.label} profile preview`}
                                initial={{
                                    opacity: 0,
                                    scale: 0.96,
                                    y: opensUp ? 6 : -6,
                                }}
                                animate={{
                                    opacity: 1,
                                    scale: 1,
                                    y: 0,
                                    height: height ?? "auto",
                                }}
                                exit={{
                                    opacity: 0,
                                    scale: 0.97,
                                    y: opensUp ? 4 : -4,
                                    transition: {
                                        duration: 0.14,
                                        ease: "easeIn",
                                    },
                                }}
                                transition={
                                    reduce
                                        ? { duration: 0 }
                                        : {
                                              ...SPRING,
                                              opacity: {
                                                  duration: 0.2,
                                                  ease: "easeOut",
                                              },
                                          }
                                }
                                className="fixed left-0 z-[100] overflow-hidden rounded-xl border border-border bg-background text-foreground shadow-lg shadow-black/50 will-change-transform"
                                style={{
                                    x: springX,
                                    width: CARD_WIDTH,
                                    top: placement.top,
                                    bottom: placement.bottom,
                                    transformOrigin: opensUp
                                        ? "bottom center"
                                        : "top center",
                                }}
                                onPointerEnter={keepOpen}
                                onPointerLeave={(e) => {
                                    if (e.pointerType === "mouse")
                                        scheduleClose();
                                }}
                                onBlur={(e) => {
                                    if (leavesWidget(e.relatedTarget))
                                        scheduleClose();
                                }}
                            >
                                <AnimatePresence
                                    mode="popLayout"
                                    initial={false}
                                    custom={direction}
                                >
                                    <Pane
                                        key={openId}
                                        direction={direction}
                                        reduce={reduce}
                                        onHeight={setHeight}
                                    >
                                        <ProfileCard
                                            id={openId}
                                            profiles={profiles}
                                        />
                                    </Pane>
                                </AnimatePresence>
                            </motion.div>
                        )}
                    </AnimatePresence>,
                    document.body,
                )}
        </>
    );
}
