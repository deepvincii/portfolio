import { BlurFade, BlurFadeText } from "./components/blur-fade";
import { FlickeringGrid } from "./components/flickering-grid";
import { WorkSection } from "./components/work-section";
import { EducationSection } from "./components/education-section";
import { SkillsSection } from "./components/skills-section";
import { ProjectsSection } from "./components/projects-section";
import { AchievementsSection } from "./components/achievements-section";
import { GitHubActivity } from "./components/github-activity";
// Newsletter hidden for now: it doesn't save sign-ups yet.
// import { NewsletterSection } from "./components/newsletter-section";
import { SectionIndex } from "./components/section-index";
import { SocialLinks } from "./components/social-links";
import { DATA } from "./data/resume";
import { getSocialProfiles } from "./data/social-profiles";
import { lastMonthLabel } from "./lib/dates";

export const revalidate = 3600;

const BLUR_FADE_DELAY = 0.04;
/** Temporary: set back to true to show the About section again. */
const SHOW_ABOUT = false;

export default async function Page() {
    const profiles = await getSocialProfiles();

    return (
        <main className="min-h-dvh flex flex-col gap-14 relative">
            <SectionIndex />
            {/* Hero */}
            <section id="hero">
                <div className="mx-auto w-full max-w-2xl space-y-8">
                    <div className="gap-x-10 gap-y-6 flex flex-col md:flex-row justify-between">
                        <div className="gap-2 flex flex-col order-2 md:order-1">
                            <BlurFadeText
                                delay={BLUR_FADE_DELAY}
                                className="text-3xl font-semibold tracking-[-0.02em] sm:text-4xl lg:text-5xl"
                                yOffset={8}
                            >
                                Hi, I&apos;m {DATA.firstName}
                            </BlurFadeText>
                            <BlurFadeText
                                delay={BLUR_FADE_DELAY * 2}
                                className="text-muted-foreground max-w-[600px] md:text-lg lg:text-xl"
                                yOffset={8}
                            >
                                {DATA.heroBio.prefix}{" "}
                                <strong className="font-semibold text-foreground">
                                    {DATA.heroBio.highlights[0]}
                                </strong>
                                ,{" "}
                                <strong className="font-semibold text-foreground">
                                    {DATA.heroBio.highlights[1]}
                                </strong>
                                , and{" "}
                                <strong className="font-semibold text-foreground">
                                    {DATA.heroBio.highlights[2]}
                                </strong>
                                . {DATA.heroBio.suffix}
                            </BlurFadeText>
                            <BlurFade delay={BLUR_FADE_DELAY * 3} yOffset={8}>
                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                    <a
                                        href={DATA.resumeUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group inline-flex h-9 w-fit items-center gap-2 rounded-lg border border-border bg-background px-3.5 text-sm font-medium text-foreground shadow-xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="size-4 text-muted-foreground transition-colors group-hover:text-foreground"
                                            aria-hidden="true"
                                        >
                                            <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
                                            <path d="M14 2v4a2 2 0 0 0 2 2h4" />
                                            <path d="M10 9H8" />
                                            <path d="M16 13H8" />
                                            <path d="M16 17H8" />
                                        </svg>
                                        Resume
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                            aria-hidden="true"
                                        >
                                            <path d="M7 7h10v10" />
                                            <path d="M7 17 17 7" />
                                        </svg>
                                    </a>
                                    <SocialLinks profiles={profiles} />
                                </div>
                            </BlurFade>
                        </div>

                        <BlurFade
                            delay={BLUR_FADE_DELAY}
                            className="order-1 md:order-2"
                        >
                            <span className="relative flex shrink-0 overflow-hidden size-24 md:size-32 border rounded-full shadow-lg ring-4 ring-muted bg-muted">
                                <img
                                    src={DATA.avatarUrl}
                                    alt={DATA.name}
                                    className="aspect-square size-full object-cover"
                                />
                            </span>
                        </BlurFade>
                    </div>
                </div>
            </section>

            {/* About (hidden temporarily to test a layout without it) */}
            {SHOW_ABOUT && (
                <section id="about">
                    <div className="flex min-h-0 flex-col gap-y-4">
                        <BlurFade delay={BLUR_FADE_DELAY * 3}>
                            <h2 className="text-xl font-bold">About</h2>
                        </BlurFade>
                        <BlurFade delay={BLUR_FADE_DELAY * 4}>
                            <div className="prose max-w-full text-pretty font-sans leading-relaxed text-muted-foreground dark:prose-invert">
                                {DATA.aboutParagraphs.map((paragraph, pIdx) => (
                                    <p key={pIdx}>
                                        {paragraph.map((seg, sIdx) =>
                                            seg.bold ? (
                                                <strong key={sIdx}>
                                                    {seg.text}
                                                </strong>
                                            ) : (
                                                <span key={sIdx}>
                                                    {seg.text}
                                                </span>
                                            ),
                                        )}
                                    </p>
                                ))}
                            </div>
                        </BlurFade>
                    </div>
                </section>
            )}

            {/* Experience */}
            <section id="work">
                <div className="flex min-h-0 flex-col gap-y-4">
                    <BlurFade delay={BLUR_FADE_DELAY * 5}>
                        <h2 className="text-xl font-bold">Experience</h2>
                    </BlurFade>
                    <BlurFade delay={BLUR_FADE_DELAY * 6}>
                        <WorkSection lastMonth={lastMonthLabel()} />
                    </BlurFade>
                </div>
            </section>

            {/* Hackathons & Achievements */}
            <section id="achievements">
                <AchievementsSection />
            </section>

            {/* Projects */}
            <section id="projects">
                <ProjectsSection />
            </section>

            {/* GitHub Activity */}
            <section id="github-activity">
                <div className="flex min-h-0 flex-col gap-y-4">
                    <BlurFade delay={BLUR_FADE_DELAY * 12}>
                        <h2 className="text-xl font-bold">GitHub Activity</h2>
                    </BlurFade>
                    <BlurFade delay={BLUR_FADE_DELAY * 13}>
                        <GitHubActivity />
                    </BlurFade>
                </div>
            </section>

            {/* Skills */}
            <section id="skills">
                <div className="flex min-h-0 flex-col gap-y-4">
                    <BlurFade delay={BLUR_FADE_DELAY * 9}>
                        <h2 className="text-xl font-bold">Skills</h2>
                    </BlurFade>
                    <SkillsSection />
                </div>
            </section>

            {/* Education */}
            <section id="education">
                <div className="flex min-h-0 flex-col gap-y-4">
                    <BlurFade delay={BLUR_FADE_DELAY * 7}>
                        <h2 className="text-xl font-bold">Education</h2>
                    </BlurFade>
                    <BlurFade delay={BLUR_FADE_DELAY * 8}>
                        <EducationSection />
                    </BlurFade>
                </div>
            </section>

            {/*
            Stay Updated: hidden until the newsletter saves sign-ups.
            <section id="newsletter">
                <BlurFade delay={BLUR_FADE_DELAY * 14}>
                    <NewsletterSection />
                </BlurFade>
            </section>
            */}

            {/* Contact */}
            <section id="contact">
                <BlurFade delay={BLUR_FADE_DELAY * 16}>
                    <div className="border rounded-xl p-10 relative">
                        <div className="absolute -top-4 border bg-primary z-10 rounded-xl px-4 py-1 left-1/2 -translate-x-1/2">
                            <span className="text-background text-sm font-medium">
                                Contact
                            </span>
                        </div>
                        <div className="absolute inset-0 top-0 left-0 right-0 h-1/2 rounded-xl overflow-hidden">
                            <FlickeringGrid
                                className="h-full w-full"
                                squareSize={2}
                                gridGap={2}
                                style={{
                                    maskImage:
                                        "linear-gradient(to bottom, black, transparent)",
                                    WebkitMaskImage:
                                        "linear-gradient(to bottom, black, transparent)",
                                }}
                            />
                        </div>
                        <div className="relative flex flex-col items-center gap-4 text-center">
                            <h2 className="text-3xl font-bold tracking-[-0.02em] sm:text-5xl">
                                Get in Touch
                            </h2>
                            <p className="mx-auto max-w-lg text-muted-foreground text-balance">
                                Want to chat? Just shoot me a message{" "}
                                <a
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-500 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm"
                                    href={DATA.social.linkedin.url}
                                >
                                    with a direct question on LinkedIn
                                </a>{" "}
                                or email{" "}
                                <a
                                    className="text-blue-500 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm"
                                    href={DATA.social.email.url}
                                >
                                    {DATA.email}
                                </a>{" "}
                                and I&apos;ll respond whenever I can.
                            </p>
                        </div>
                    </div>
                </BlurFade>
            </section>
        </main>
    );
}
