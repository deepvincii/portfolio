import type React from "react";
import Image from "next/image";
import Link from "next/link";
import { DATA, type AchievementItem } from "../data/resume";
import { BlurFade } from "./blur-fade";

function TrophyIcon() {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-[11px]"
            aria-hidden="true"
        >
            <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
            <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
            <path d="M4 22h16" />
            <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
            <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
            <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
        </svg>
    );
}

function CalendarIcon() {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-3.5"
            aria-hidden="true"
        >
            <rect width="18" height="18" x="3" y="4" rx="2" />
            <path d="M16 2v4" />
            <path d="M8 2v4" />
            <path d="M3 10h18" />
        </svg>
    );
}

function ArrowIcon() {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-3"
            aria-hidden="true"
        >
            <path d="M7 7h10v10" />
            <path d="M7 17 17 7" />
        </svg>
    );
}

/** Internal paths use the router; everything else opens in a new tab. */
function SmartLink({
    href,
    className,
    children,
    ...rest
}: {
    href: string;
    className?: string;
    children: React.ReactNode;
    tabIndex?: number;
    "aria-hidden"?: boolean;
    "aria-label"?: string;
}) {
    if (href.startsWith("http")) {
        return (
            <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={className}
                {...rest}
            >
                {children}
            </a>
        );
    }
    return (
        <Link href={href} className={className} {...rest}>
            {children}
        </Link>
    );
}

// Striped sunburst revealed behind the preview on hover.
const SUNBURST =
    "radial-gradient(at 50% 60%, transparent 35%, rgba(0,0,0,0.35) 100%), repeating-conic-gradient(at 50% 62%, rgb(224,83,63) 0deg 5deg, rgb(243,233,210) 5deg 10deg, rgb(240,154,54) 10deg 15deg, rgb(243,233,210) 15deg 20deg, rgb(242,207,74) 20deg 25deg, rgb(243,233,210) 25deg 30deg, rgb(95,179,138) 30deg 35deg, rgb(243,233,210) 35deg 40deg, rgb(74,143,208) 40deg 45deg, rgb(243,233,210) 45deg 50deg, rgb(140,100,196) 50deg 55deg, rgb(243,233,210) 55deg 60deg)";

function PrizeCheque({ item }: { item: AchievementItem }) {
    return (
        <span className="flex size-full flex-col justify-between bg-card bg-[repeating-linear-gradient(0deg,transparent,transparent_5px,color-mix(in_oklab,var(--color-foreground)_3%,transparent)_5px,color-mix(in_oklab,var(--color-foreground)_3%,transparent)_6px)] px-3.5 pt-3 pb-2 text-left select-none">
            <span className="flex items-center justify-between border-b border-dashed border-border pb-1 font-mono text-[8px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                <span>SOL &apos;26</span>
                <span className="tabular-nums text-foreground/65">#01</span>
            </span>

            <span className="flex flex-1 flex-col items-center justify-center py-0.5">
                <span className="font-mono text-[26px] font-bold leading-none tracking-[-0.04em] tabular-nums text-foreground">
                    {item.prize}
                </span>
                <span className="mt-1.5 flex w-full items-center gap-1.5">
                    <span className="h-px flex-1 bg-border" />
                    <span className="font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                        {item.badge}
                    </span>
                    <span className="h-px flex-1 bg-border" />
                </span>
            </span>

            <span className="flex items-center justify-between font-mono text-[7.5px] uppercase tracking-[0.1em] text-muted-foreground/70">
                <span>Parul &middot; Geneva</span>
                <span className="tabular-nums">{item.date}</span>
            </span>
        </span>
    );
}

const TICKET_MASK: React.CSSProperties = {
    maskImage:
        "radial-gradient(circle 6.5px at 0 50%, transparent 6.2px, #000 6.6px), radial-gradient(circle 6.5px at 100% 50%, transparent 6.2px, #000 6.6px)",
    maskSize: "51% 100%, 51% 100%",
    maskPosition: "left center, right center",
    maskRepeat: "no-repeat",
    WebkitMaskImage:
        "radial-gradient(circle 6.5px at 0 50%, transparent 6.2px, #000 6.6px), radial-gradient(circle 6.5px at 100% 50%, transparent 6.2px, #000 6.6px)",
    WebkitMaskSize: "51% 100%, 51% 100%",
    WebkitMaskPosition: "left center, right center",
    WebkitMaskRepeat: "no-repeat",
};

function PrizeTicket({
    stub = "Win",
    value,
    caption,
    label,
    href,
}: {
    stub?: React.ReactNode;
    value: React.ReactNode;
    caption?: string;
    label: string;
    href?: string;
}) {
    const ticket = (
        <span
            style={TICKET_MASK}
            className="inline-flex items-stretch rounded-[6px] bg-[#141414] text-[#faf8f3] select-none dark:bg-white dark:text-[#141414]"
        >
            <span className="flex items-center pl-3 pr-2 py-1.5 font-mono text-[8.5px] font-bold uppercase tracking-[0.12em] text-[#fbbf24] sm:pl-3.5 sm:pr-2.5 sm:py-2 sm:text-[10px] dark:text-[#b45309]">
                {stub}
            </span>
            <span
                aria-hidden="true"
                className="my-1.5 border-l border-dashed border-white/25 dark:border-black/20"
            />
            <span className="flex flex-col justify-center pl-2 pr-3 py-1.5 text-left sm:pl-2.5 sm:pr-3.5 sm:py-2">
                <span className="font-mono text-[14px] font-bold leading-none tracking-[-0.03em] tabular-nums sm:text-[17px]">
                    {value}
                </span>
                {caption && (
                    <span className="mt-1 text-[9px] font-medium leading-none opacity-60">
                        {caption}
                    </span>
                )}
            </span>
        </span>
    );

    const wrapperClass =
        "absolute top-3.5 right-0 sm:-top-1 sm:-right-6 md:-right-8 z-20 origin-center will-change-transform rotate-[6deg] sm:rotate-[8deg] drop-shadow-[0_4px_10px_rgba(0,0,0,0.2)] transition-transform duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-0 group-hover:-translate-y-1 group-hover:scale-[1.03] hover:rotate-0 dark:drop-shadow-[0_5px_14px_rgba(0,0,0,0.58)] motion-reduce:transition-none";

    if (href) {
        return (
            <SmartLink
                href={href}
                aria-label={label}
                className={wrapperClass}
            >
                {ticket}
            </SmartLink>
        );
    }

    return <span className={wrapperClass}>{ticket}</span>;
}

const PHONE_SLOTS = [
    "z-[3] -translate-x-1/2 group-hover:-translate-y-[3%]",
    "z-[2] -translate-x-[128%] translate-y-[7%] -rotate-[7deg] scale-[0.9] group-hover:-translate-x-[136%] group-hover:-rotate-[9deg]",
    "z-[1] translate-x-[28%] translate-y-[7%] rotate-[7deg] scale-[0.9] group-hover:translate-x-[36%] group-hover:rotate-[9deg]",
] as const;

function screenName(src: string) {
    const base = src.split("/").pop()?.replace(/\.\w+$/, "") ?? "";
    return base.replace(/[-_]+/g, " ");
}

function PhoneFan({
    screenshots,
    title,
}: {
    screenshots: string[];
    title: string;
}) {
    const shots = screenshots.slice(0, 3);
    return (
        <span className="relative block size-full @container">
            <span
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(60%_75%_at_50%_100%,color-mix(in_oklab,var(--color-foreground)_7%,transparent),transparent)]"
            />
            {shots.map((src, idx) => {
                const label = screenName(src);
                return (
                    <span
                        key={src}
                        className={`absolute left-1/2 top-[11%] w-[31%] origin-bottom transition-[translate,rotate,scale] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${PHONE_SLOTS[idx]}`}
                    >
                        <span className="block rounded-[4cqw] bg-neutral-950 p-[0.8cqw] ring-1 ring-black/15 shadow-[0_1px_1px_rgba(0,0,0,0.08),0_6px_12px_-4px_rgba(0,0,0,0.18),0_14px_24px_-8px_rgba(0,0,0,0.3)] dark:ring-white/15 dark:shadow-[0_1px_2px_rgba(0,0,0,0.55),0_8px_16px_-4px_rgba(0,0,0,0.65)]">
                            <span className="block overflow-hidden rounded-[3.2cqw] bg-black">
                                <Image
                                    src={src}
                                    alt={`${title}${label ? `, ${label} screen` : ` screen ${idx + 1}`}`}
                                    width={1104}
                                    height={2400}
                                    sizes="(min-width: 640px) 72px, 28vw"
                                    className="block h-auto w-full"
                                />
                            </span>
                        </span>
                    </span>
                );
            })}
        </span>
    );
}

function Preview({
    item,
    className = "aspect-[1.4/1] w-[244px]",
}: {
    item: AchievementItem;
    className?: string;
}) {
    const hasPhones = Boolean(item.mobileScreenshots?.length);
    const shot = item.screenshot;

    return (
        <div
            className={`relative overflow-hidden rounded-[10px] border border-border/70 shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-[border-color,box-shadow] duration-200 group-hover:border-border group-hover:shadow-[0_4px_6px_-1px_rgba(0,0,0,0.15)] ${
                hasPhones ? "bg-muted/40" : "bg-card"
            } ${className}`}
        >
            <span
                aria-hidden="true"
                className="absolute inset-0 opacity-0 transition-[opacity,transform] duration-200 ease-out group-hover:scale-[1.03] group-hover:opacity-100"
                style={{ background: SUNBURST }}
            />
            {hasPhones ? (
                <span className="relative z-[2] block size-full">
                    <PhoneFan
                        screenshots={item.mobileScreenshots!}
                        title={item.title}
                    />
                </span>
            ) : (
                <span
                    className={`absolute bottom-0 left-1/2 z-[2] ${shot ? "h-[86%] w-[88%]" : "h-[78%] w-[85%]"} origin-bottom -translate-x-1/2 rounded-t-[7px] border border-b-0 border-border bg-background shadow-[0_-4px_16px_rgba(0,0,0,0.12)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        item.prize
                            ? "group-hover:translate-y-0.5 group-hover:-rotate-[2deg] group-hover:scale-[0.96]"
                            : "group-hover:translate-y-1 group-hover:scale-[0.94]"
                    }`}
                >
                    <span className="flex size-full items-center justify-center overflow-hidden rounded-t-[6px] bg-muted/40">
                        {item.prize ? (
                            <PrizeCheque item={item} />
                        ) : shot ? (
                            <img
                                src={shot}
                                alt={item.screenshotAlt ?? `${item.title} preview`}
                                loading="lazy"
                                className="size-full object-cover object-left-top"
                            />
                        ) : item.image ? (
                            <img
                                src={item.image}
                                alt={`${item.title} preview`}
                                loading="lazy"
                                className="size-16 object-contain"
                            />
                        ) : (
                            <span className="text-lg font-semibold text-muted-foreground">
                                {item.monogram}
                            </span>
                        )}
                    </span>
                </span>
            )}
            {item.href && (
                <SmartLink
                    href={item.href}
                    aria-label={`Open ${item.title}`}
                    className="absolute inset-0 z-[4] rounded-[inherit]"
                >
                    <span className="sr-only">Open {item.title}</span>
                </SmartLink>
            )}
        </div>
    );
}

function AchievementRow({ item }: { item: AchievementItem }) {
    const award = (
        <>
            <TrophyIcon />
            {item.badge}
        </>
    );
    const awardClass =
        "inline-flex items-center gap-[5px] rounded px-2 py-0.5 text-[11px] font-medium text-amber-700 bg-amber-500/15 dark:bg-[#1d1509] dark:text-[#ffaa00]";
    const footerLinks = item.links?.length
        ? item.links
        : item.href && item.linkLabel
          ? [{ label: item.linkLabel, href: item.href }]
          : [];

    return (
        <div className="group relative flex items-start gap-4 border-b border-dashed border-border px-0.5 py-4">
            {item.prize ? (
                <PrizeTicket
                    value={item.prize}
                    label={`${item.prize} cash prize`}
                    href={item.href}
                />
            ) : item.rating ? (
                <PrizeTicket
                    stub="Rated"
                    value={
                        <>
                            {item.rating.score}
                            <span className="ml-0.5 text-[#fbbf24] dark:text-[#b45309]">
                                ★
                            </span>
                        </>
                    }
                    label={`Rated ${item.rating.score} out of 5 from ${item.rating.reviews} reviews`}
                    href={item.href}
                />
            ) : null}
            <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                <div
                    className={`flex flex-col gap-1.5 ${
                        item.prize || item.rating ? "pr-[118px] sm:pr-0" : ""
                    }`}
                >
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
                        {item.href ? (
                            <SmartLink
                                href={item.href}
                                className="block text-[15px] font-bold leading-[21px] text-foreground hover:underline underline-offset-4"
                            >
                                {item.title}
                            </SmartLink>
                        ) : (
                            <span className="block text-[15px] font-bold leading-[21px] text-foreground">
                                {item.title}
                            </span>
                        )}
                        {item.href ? (
                            <SmartLink href={item.href} className={awardClass}>
                                {award}
                            </SmartLink>
                        ) : (
                            <span className={awardClass}>{award}</span>
                        )}
                    </div>
                    {item.subtitle && (
                        <p className="text-[11px] text-muted-foreground">
                            {item.subtitle}
                        </p>
                    )}
                </div>

                {item.mobileScreenshots?.length ? (
                    <div className="sm:hidden">
                        <Preview
                            item={item}
                            className="aspect-[16/9] w-full"
                        />
                    </div>
                ) : null}

                <p className="text-[13px] leading-[1.6] text-muted-foreground">
                    {item.description}
                </p>

                {item.technologies && item.technologies.length > 0 && (
                    <div
                        className="flex flex-wrap gap-1.5"
                        aria-label="Technology stack"
                    >
                        {item.technologies.slice(0, 3).map((tech) => (
                            <span
                                key={tech}
                                className="rounded border border-border bg-background px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground"
                            >
                                {tech}
                            </span>
                        ))}
                        {item.technologies.length > 3 && (
                            <span className="self-center text-[10.5px] text-muted-foreground">
                                +{item.technologies.length - 3}
                            </span>
                        )}
                    </div>
                )}

                <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                        <CalendarIcon />
                        <span className="tabular-nums">{item.date}</span>
                    </span>
                    {footerLinks.map((link) => (
                        <span
                            key={link.href}
                            className="inline-flex items-center gap-3.5"
                        >
                            <span
                                aria-hidden="true"
                                className="h-3 w-px bg-border"
                            />
                            <SmartLink
                                href={link.href}
                                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                            >
                                {link.label}
                                <ArrowIcon />
                            </SmartLink>
                        </span>
                    ))}
                </div>
            </div>

            <div className="hidden shrink-0 sm:block">
                <Preview item={item} />
            </div>
        </div>
    );
}

export function AchievementsSection() {
    return (
        <div className="flex flex-col gap-y-4">
            <BlurFade delay={0.36}>
                <h2 className="text-xl font-bold">Hackathons &amp; Achievements</h2>
            </BlurFade>
            <div className="flex flex-col border-t border-dashed border-border">
                {DATA.achievements.map((item, idx) => (
                    <BlurFade key={item.title} delay={0.4 + idx * 0.05}>
                        <AchievementRow item={item} />
                    </BlurFade>
                ))}
            </div>
        </div>
    );
}
