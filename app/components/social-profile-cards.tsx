"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { DATA } from "../data/resume";
import type { ContributionDay } from "../data/github-contributions";
import type {
    GitHubProfile,
    MediumPost,
    SocialProfiles,
} from "../data/social-profiles";

/**
 * Small profile previews shown when hovering the hero's social icons.
 * One plain layout for every platform, in the site's own colours.
 * The frame (border, background, shadow) belongs to the popover in social-links.tsx.
 */

export const CARD_WIDTH = 300;

function monthYear(iso: string | null) {
    if (!iso) return null;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return d.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });
}

function monthDay(dateStr: string) {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
    });
}

const buttonClass =
    "inline-flex h-8 flex-1 items-center justify-center rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted";

/** Shared frame: banner, avatar overlapping it, name and handle, then content. */
function Shell({
    avatar,
    name,
    handle,
    children,
}: {
    avatar: string;
    name: string;
    handle: string;
    children: ReactNode;
}) {
    return (
        <div>
            <div className="h-14 border-b border-border bg-muted/40" />
            <div className="px-4 pb-4">
                <img
                    src={avatar}
                    alt=""
                    className="-mt-8 size-16 rounded-full border-4 border-background bg-muted object-cover"
                />
                <div className="mt-2 font-semibold leading-tight">{name}</div>
                <div className="text-sm text-muted-foreground">{handle}</div>
                {children}
            </div>
        </div>
    );
}

function ListLink({
    href,
    title,
    meta,
}: {
    href: string;
    title: string;
    meta?: string | null;
}) {
    return (
        <li>
            <a
                href={href}
                {...(href.startsWith("mailto:")
                    ? {}
                    : { target: "_blank", rel: "noopener noreferrer" })}
                className="-mx-2 block rounded-md px-2 py-1.5 transition-colors hover:bg-muted/60"
            >
                <div className="truncate text-sm">{title}</div>
                {meta && (
                    <div className="truncate text-xs text-muted-foreground">
                        {meta}
                    </div>
                )}
            </a>
        </li>
    );
}

function Section({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="mt-3 border-t border-border pt-2.5">
            <div className="mb-1 text-xs text-muted-foreground">{label}</div>
            <ul>{children}</ul>
        </div>
    );
}

/** Height of the heatmap, in boxes. */
const ROWS = 4;

/** GitHub's own greens, light theme then dark. Empty days stay neutral. */
const LEVEL_CLASSES = [
    "bg-muted",
    "bg-[#9be9a8] dark:bg-[#0e4429]",
    "bg-[#40c463] dark:bg-[#006d32]",
    "bg-[#30a14e] dark:bg-[#26a641]",
    "bg-[#216e39] dark:bg-[#39d353]",
] as const;

/** The last two months of contributions, four days to a column, oldest first. */
function Heatmap({ days }: { days: ContributionDay[] }) {
    if (days.length === 0) return null;
    const total = days.reduce((sum, d) => sum + d.count, 0);

    return (
        <div className="mt-3 border-t border-border pt-2.5">
            <div className="mb-2.5 flex items-baseline justify-between text-xs text-muted-foreground">
                <span>Last 2 months</span>
                <span>
                    {total.toLocaleString("en-US")}{" "}
                    {total === 1 ? "contribution" : "contributions"}
                </span>
            </div>
            <div
                role="img"
                aria-label={`${total} GitHub contributions in the last 2 months`}
                className="grid grid-flow-col gap-[5px]"
                style={{
                    gridTemplateColumns: `repeat(${Math.ceil(days.length / ROWS)}, minmax(0, 1fr))`,
                    gridTemplateRows: `repeat(${ROWS}, auto)`,
                }}
            >
                {days.map((d) => (
                    <div
                        key={d.date}
                        title={`${d.count} on ${monthDay(d.date)}`}
                        className={`aspect-square rounded-[4px] ${LEVEL_CLASSES[Math.min(Math.max(d.level, 0), 4)]}`}
                    />
                ))}
            </div>
        </div>
    );
}

function GitHubCard({
    profile,
    activity,
}: {
    profile: GitHubProfile | null;
    activity: ContributionDay[];
}) {
    const joined = monthYear(profile?.createdAt ?? null);
    const stats = profile
        ? [
              `${profile.followers} followers`,
              `${profile.publicRepos} repos`,
              joined && `joined ${joined}`,
          ].filter(Boolean)
        : [];

    return (
        <Shell
            avatar={profile?.avatarUrl ?? DATA.avatarUrl}
            name={profile?.name ?? DATA.name}
            handle={`@${profile?.login ?? DATA.githubUsername}`}
        >
            {profile?.bio && <p className="mt-2 text-sm">{profile.bio}</p>}
            {stats.length > 0 && (
                <p className="mt-2 text-xs text-muted-foreground">
                    {stats.join(" · ")}
                </p>
            )}
            <Heatmap days={activity} />
            <div className="mt-3 flex">
                <a
                    href={DATA.social.github.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClass}
                >
                    View on GitHub
                </a>
            </div>
        </Shell>
    );
}

function LinkedInCard() {
    const job = DATA.work[0];
    const school = DATA.education[0];
    const handle = DATA.social.linkedin.url.match(/\/in\/([^/?#]+)/)?.[1] ?? "";

    return (
        <Shell avatar={DATA.avatarUrl} name={DATA.name} handle={`in/${handle}`}>
            {job && (
                <p className="mt-2 text-sm">
                    {job.title} at {job.company}
                </p>
            )}
            <p className="mt-1 text-xs text-muted-foreground">
                {DATA.location}
            </p>
            <div className="mt-3 space-y-2 border-t border-border pt-3">
                {job && (
                    <Row
                        logo={job.logoUrl}
                        title={job.company}
                        meta={`${job.start} – ${job.end}`}
                    />
                )}
                {school && (
                    <Row
                        logo={school.logoUrl}
                        title={school.school}
                        meta={`${school.start} – ${school.end}`}
                    />
                )}
            </div>
            <div className="mt-3 flex">
                <a
                    href={DATA.social.linkedin.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClass}
                >
                    View on LinkedIn
                </a>
            </div>
        </Shell>
    );
}

function Row({
    logo,
    title,
    meta,
}: {
    logo?: string;
    title: string;
    meta: string;
}) {
    return (
        <div className="flex items-center gap-2.5">
            {logo ? (
                <img
                    src={logo}
                    alt=""
                    className="size-8 shrink-0 rounded-md border border-border bg-white object-contain p-0.5"
                />
            ) : (
                <div className="size-8 shrink-0 rounded-md border border-border bg-muted" />
            )}
            <div className="min-w-0 leading-tight">
                <div className="truncate text-sm">{title}</div>
                <div className="truncate text-xs text-muted-foreground">
                    {meta}
                </div>
            </div>
        </div>
    );
}

function MediumCard({ posts }: { posts: MediumPost[] }) {
    const handle =
        DATA.social.medium.url.match(/medium\.com\/(@[^/?#]+)/)?.[1] ?? "";

    return (
        <Shell avatar={DATA.avatarUrl} name={DATA.name} handle={handle}>
            {posts.length > 0 && (
                <Section label="Latest posts">
                    {posts.map((post) => (
                        <ListLink
                            key={post.url}
                            href={post.url}
                            title={post.title}
                            meta={monthDay(post.publishedAt) || null}
                        />
                    ))}
                </Section>
            )}
            <div className="mt-3 flex">
                <a
                    href={DATA.social.medium.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClass}
                >
                    View on Medium
                </a>
            </div>
        </Shell>
    );
}

/** Mail links with the subject filled in, one per common reason to write. */
const EMAIL_TOPICS = [
    { title: "A role or internship", subject: "Opportunity for you" },
    { title: "A project or collaboration", subject: "Project idea" },
    { title: "Just saying hi", subject: "Hello from your portfolio" },
];

function EmailCard() {
    const [copied, setCopied] = useState(false);
    const resetTimer = useRef<ReturnType<typeof setTimeout>>();
    useEffect(() => () => clearTimeout(resetTimer.current), []);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(DATA.email);
            setCopied(true);
            clearTimeout(resetTimer.current);
            resetTimer.current = setTimeout(() => setCopied(false), 1500);
        } catch {
            /* clipboard blocked: the mail link still works */
        }
    };

    return (
        <Shell avatar={DATA.avatarUrl} name={DATA.name} handle={DATA.email}>
            <p className="mt-2 text-xs text-muted-foreground">
                {DATA.location}
            </p>
            <Section label="Write about">
                {EMAIL_TOPICS.map((t) => (
                    <ListLink
                        key={t.title}
                        href={`mailto:${DATA.email}?subject=${encodeURIComponent(t.subject)}`}
                        title={t.title}
                    />
                ))}
            </Section>
            <div className="mt-3 flex gap-2">
                <a href={DATA.social.email.url} className={buttonClass}>
                    Send email
                </a>
                <button type="button" onClick={copy} className={buttonClass}>
                    {copied ? "Copied" : "Copy address"}
                </button>
            </div>
        </Shell>
    );
}

export function ProfileCard({
    id,
    profiles,
}: {
    id: string;
    profiles: SocialProfiles;
}) {
    switch (id) {
        case "github":
            return (
                <GitHubCard
                    profile={profiles.github}
                    activity={profiles.githubActivity}
                />
            );
        case "linkedin":
            return <LinkedInCard />;
        case "medium":
            return <MediumCard posts={profiles.medium} />;
        case "email":
            return <EmailCard />;
        default:
            return null;
    }
}
