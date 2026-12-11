export type WorkItem = {
    company: string;
    href?: string;
    badges: string[];
    badgeVariant?: "ongoing" | "contract" | "default";
    location: string;
    title: string;
    logoUrl?: string;
    logoImageClassName?: string;
    logoMonogram?: string;
    logoBg?: string;
    start: string;
    end: string;
    /** Show last month (e.g. "Nov 2026") instead of `end`. Updates with each page rebuild. */
    endIsLastMonth?: boolean;
    description: string;
    highlights?: string[];
    /** What the work was about, shown as plain pills above the stack. */
    topics?: string[];
    technologies?: string[];
};

export type EducationItem = {
    school: string;
    href?: string;
    degree: string;
    logoUrl?: string;
    logoImageClassName?: string;
    logoMonogram?: string;
    start: string;
    end: string;
};

export type SkillItem = {
    name: string;
    icon: string;
    invertInDark?: boolean;
};

export type ProjectLink = {
    type: "Website" | "Source";
    href: string;
};

export type ProjectItem = {
    title: string;
    href?: string;
    dates: string;
    category: "Systems" | "Web" | "Mobile" | "AI";
    featured?: boolean;
    /** One scannable line shown on the home page. */
    tagline: string;
    description: string;
    technologies: string[];
    links: ProjectLink[];
    image?: string;
    /** Describes what the cover image shows; defaults to a generic screenshot label. */
    imageAlt?: string;
    mobileScreenshots?: string[];
    diagram?: "lsm" | "rag" | "pointer";
};

export type AchievementItem = {
    title: string;
    subtitle?: string;
    badge: string;
    prize?: string;
    /** Audience rating, shown as a ticket like the prize. */
    rating?: { score: string; reviews: number };
    date: string;
    location: string;
    description: string;
    technologies?: string[];
    mobileScreenshots?: string[];
    image?: string;
    /** A product screenshot shown in a window, instead of the logo. */
    screenshot?: string;
    screenshotAlt?: string;
    monogram?: string;
    href?: string;
    linkLabel?: string;
    links?: { label: string; href: string }[];
};

export const DATA = {
    name: "Deepak Jha",
    firstName: "Deepak",
    initials: "DJ",
    handle: "deepvinci",
    githubUsername: "deepvincii",
    url: "https://dvinci.tech",
    location: "Vadodara, Gujarat, India",
    phone: "+91 63538 08695",
    email: "deepakworkpc@gmail.com",
    avatarUrl: "/pfp.jpg",
    resumeUrl: "/Deepak_Jha_Resume.pdf",
    heroBio: {
        prefix: "Software Engineering student obsessed with",
        highlights: ["Backend Systems", "Android Apps", "Distributed Services"],
        suffix: "Building, shipping, and exploring deep engineering.",
    },
    aboutParagraphs: [
        [
            { text: "CS (AI & ML) undergrad at " },
            { text: "Parul University", bold: true },
            { text: " ('28). Currently " },
            { text: "Fullstack Intern", bold: true },
            { text: " at " },
            { text: "Cracktier Technologies", bold: true },
            { text: " (SaaS, realtime and LLM tools); previously shipped a " },
            { text: "React Native", bold: true },
            { text: " app for " },
            { text: "ISRAD Sports", bold: true },
            { text: " and " },
            { text: "ARCore / HLOC", bold: true },
            { text: " pipelines at " },
            { text: "Tinkering Hub", bold: true },
            { text: "." },
        ],
        [
            { text: "Built " },
            { text: "FlushDB", bold: true },
            { text: " (Java LSM-Tree engine) and " },
            { text: "NamasteSetu", bold: true },
            { text: " (<100ms RAG microservice). " },
            { text: "Won " },
            { text: "1st Place (₹25,000)", bold: true },
            { text: " at the " },
            { text: "Sustainability Olympiad '26", bold: true },
            { text: " university qualifier and reached " },
            { text: "SIH Finalist", bold: true },
            { text: " (Top 45/730)." },
        ],
    ],
    social: {
        github: {
            name: "GitHub",
            url: "https://github.com/deepvincii",
        },
        linkedin: {
            name: "LinkedIn",
            url: "https://www.linkedin.com/in/deepakwork/",
        },
        medium: {
            name: "Medium",
            url: "https://medium.com/@deepakworkpc",
        },
        email: {
            name: "Send Email",
            url: "mailto:deepakworkpc@gmail.com",
        },
    },
    work: [
        {
            company: "Cracktier Technologies",
            badges: ["Ongoing"],
            badgeVariant: "ongoing",
            location: "Vadodara, Gujarat",
            title: "Fullstack Developer Intern",
            logoUrl: "/logos/cracktier.png",
            start: "May 2026",
            end: "Present",
            description:
                "Building full-stack products: a CPU-hosted LLM, a delivery backend, a multi-tenant SaaS and live dashboards.",
            highlights: [
                "Ran an LLM on plain CPUs, with no GPU, using llama.cpp. Grounding checks and auto-retries get 98.7% of users a usable draft.",
                "Built a delivery backend that matches orders to H3 map zones, estimates arrival times and takes UPI payments (PostGIS).",
                "Built a multi-tenant SaaS and real-time booking, billing and stock dashboards (NestJS, PostgreSQL, Socket.IO).",
                "Built an AI pipeline that writes and voices narration for videos (LLM, local TTS, ffmpeg).",
            ],
            topics: ["Multi-tenant SaaS", "Real-time systems", "Geospatial", "Self-hosted LLMs"],
            technologies: [
                "TypeScript",
                "NestJS",
                "Next.js",
                "React",
                "PostgreSQL",
                "Redis",
                "Socket.IO",
                "BullMQ",
                "PostGIS",
                "llama.cpp",
                "Docker",
            ],
        },
        {
            // The real company name is kept private on purpose. Title is a
            // placeholder until the real contract title is confirmed.
            company: "Stealth Company",
            badges: ["Contract"],
            badgeVariant: "contract",
            location: "Remote",
            title: "AI Training Engineer, Agentic Coding Evaluation (Contract)",
            logoUrl: "/logos/stealth.png",
            start: "Jun 2026",
            end: "Present",
            endIsLastMonth: true,
            description:
                "Designed hard evaluation tasks for frontier AI coding agents.",
            highlights: [
                "Designed hard evaluation tasks for frontier AI coding agents, where the agent has to fix deep bugs, build missing features or speed up slow code on its own.",
                "Turned open-source libraries and purpose-built codebases into sealed, offline Docker benchmarks with hidden automated grading.",
                "Built pytest suites that accept any correct solution and reject partial or overfit ones.",
                "Calibrated difficulty against frontier models (Claude, Gemini) through agent rollouts and trajectory analysis, and ran cheat trials so graders can't be gamed.",
                "Example tasks: restoring a payments ledger after split-brain failovers, and recovering rows from crashed SQLite WAL files.",
                "Worked across Python, Go, C and Kotlin codebases.",
            ],
            topics: [
                "AI agent evals",
                "Benchmark design",
                "Crash recovery",
                "Distributed systems",
                "Database internals",
                "Performance",
            ],
            technologies: ["Python", "Go", "C", "Kotlin", "SQLite", "PostgreSQL", "Docker", "pytest", "Bash"],
        },
        {
            company: "ISRAD Sports LLP",
            badges: ["Contract"],
            badgeVariant: "contract",
            location: "Vadodara, Gujarat",
            title: "Android Developer (Contract)",
            logoUrl: "/logos/israd.png",
            logoImageClassName: "scale-125",
            start: "Jan 2026",
            end: "Feb 2026",
            description:
                "Built a pickleball club's mobile app in React Native, with live scoring, leaderboards and GPU court animations.",
            highlights: [
                "Built a pickleball club's mobile app in React Native, with live match scoring and player leaderboards.",
                "Drew smooth, GPU-powered court animations with Skia and Reanimated.",
            ],
            topics: ["Mobile apps", "Live scoring", "GPU animation"],
            technologies: ["React Native", "Skia", "Reanimated"],
        },
        {
            company: "Tinkering Hub, Parul University",
            href: "https://paruluniversity.ac.in/",
            badges: [],
            location: "Vadodara, Gujarat",
            title: "Backend & Android Developer Intern",
            logoUrl: "/logos/tinkering-hub.png",
            logoImageClassName: "object-contain p-0.5",
            start: "Nov 2025",
            end: "Dec 2025",
            description:
                "Built AR indoor navigation for Android and the backend for an AR/VR platform.",
            highlights: [
                "Built AR indoor navigation for Android that pins 3D routes onto real surfaces through the camera (ARCore, SceneView, Kotlin).",
                "Compared COLMAP and HLOC for locating a phone indoors from its camera.",
                "Built the platform's backend: REST APIs, fast image streaming and an automatic 360° panorama pipeline (Hugin).",
            ],
            topics: ["Augmented reality", "Indoor navigation", "Visual localization", "Image processing"],
            technologies: ["Kotlin", "ARCore", "SceneView", "Hugin", "COLMAP", "HLOC"],
        },
    ] as WorkItem[],
    education: [
        {
            school: "Parul University",
            href: "https://paruluniversity.ac.in/",
            degree: "B.Tech in Computer Science & Engineering (AI & ML)",
            logoUrl: "/uni.png",
            logoImageClassName: "scale-110",
            start: "Aug 2024",
            end: "May 2028",
        },
    ] as EducationItem[],
    skills: [
        { name: "TypeScript", icon: "typescript" },
        { name: "JavaScript", icon: "javascript" },
        { name: "Kotlin", icon: "kotlin" },
        { name: "Python", icon: "python" },
        { name: "Java", icon: "java" },
        { name: "C++", icon: "cplusplus" },
        { name: "C", icon: "c" },
        { name: "Node.js", icon: "nodejs" },
        { name: "Express.js", icon: "express", invertInDark: true },
        { name: "React", icon: "react" },
        { name: "React Native", icon: "react" },
        { name: "Next.js", icon: "nextjs", invertInDark: true },
        { name: "Jetpack Compose", icon: "jetpackcompose" },
        { name: "PostgreSQL", icon: "postgresql" },
        { name: "MongoDB", icon: "mongodb" },
        { name: "Supabase", icon: "supabase" },
        { name: "Firebase", icon: "firebase" },
        { name: "Docker", icon: "docker" },
        { name: "Linux", icon: "linux" },
        { name: "Git", icon: "git" },
        { name: "Postman", icon: "postman" },
        { name: "QGIS / OSM", icon: "qgis" },
    ] as SkillItem[],
    projects: [
        {
            title: "howsystems.work",
            href: "https://howsystems.work/",
            dates: "2026",
            category: "Web",
            featured: true,
            tagline: "System design, DevOps and AI, taught by animation in 60-second lessons",
            description:
                "Three tracks, system design, DevOps and how AI works, where every concept is a short hand-drawn animation. Each lesson plays like a reel: a few beats, one caption each, ending with one real control you change to see the effect. Built on Next.js with a custom Canvas 2D beat engine and an ink-and-riso drawing style.",
            technologies: [
                "Next.js",
                "React",
                "TypeScript",
                "Canvas 2D",
                "Vercel",
            ],
            links: [{ type: "Website", href: "https://howsystems.work/" }],
            image: "/proj-img/howsystems-lesson.jpg",
            imageAlt:
                "A howsystems.work lesson, REST vs GraphQL: an animated phone fetching a profile in one GraphQL trip instead of four REST trips, with the topics on the left and notes on the right",
        },
        {
            title: "NamasteSetu",
            href: "https://namastesetu.dvinci.tech/",
            dates: "2025",
            category: "AI",
            featured: true,
            tagline: "Maps WHO traditional medicine to ICD-11 · RAG over 40K+ records, <100ms",
            description:
                "AI-driven dual medicine coding microservice for EMR systems using Node.js. Bridges WHO traditional medicine records with ICD-11 standards via 25+ RESTful APIs, a RAG pipeline with fuzzy search and vector embeddings across 40K+ records (<100ms latency), containerized with Docker and PostgreSQL.",
            technologies: [
                "Node.js",
                "RAG",
                "PostgreSQL",
                "Docker",
                "Tailwind CSS",
                "shadcn/ui",
            ],
            links: [{ type: "Website", href: "https://namastesetu.dvinci.tech/" }],
            image: "/proj-img/namastesetu.png",
            imageAlt:
                "NamasteSetu translating the Ayurveda code AAE-01 Amavata to ICD-11 FA20, Rheumatoid arthritis, marked as an equivalent mapping",
            diagram: "rag",
        },
        {
            title: "CampusFind",
            href: "https://paruluniversity-map.vercel.app/",
            dates: "2025",
            category: "Web",
            featured: true,
            tagline: "Campus navigation PWA with Dijkstra routing and AR directions",
            description:
                "Full-stack campus navigation PWA built with Next.js, MapLibre GL, and Supabase. Implements GPU-accelerated OpenStreetMap/GeoJSON rendering, weighted Dijkstra & K-shortest paths routing, real-time AR directional guidance via device orientation sensors, and ImageKit CDN asset delivery.",
            technologies: [
                "Next.js",
                "MapLibre GL",
                "Supabase",
                "OpenStreetMap",
                "Dijkstra",
                "PWA",
            ],
            links: [
                { type: "Website", href: "https://paruluniversity-map.vercel.app/" },
            ],
            image: "/proj-img/campusmap.png",
        },
        {
            title: "Medical Emergency Service",
            dates: "2025",
            category: "Mobile",
            featured: true,
            tagline: "Android app routing patients to the right one of 200K+ hospitals in India",
            description:
                "React Native Android app providing real-time medical emergency assistance and location-aware routing to PHC, CHC, or District Hospitals. Queries and renders 200,000+ hospitals across India with MapLibre, Valhalla routing engine, and Google Maps APIs.",
            technologies: [
                "React Native",
                "MapLibre",
                "Valhalla",
                "Google Maps API",
                "Android",
            ],
            links: [],
            mobileScreenshots: [
                "/work-ss/medical-emergency-service/Screenshot_20260317_013342.jpg",
                "/work-ss/medical-emergency-service/Screenshot_20260317_013350.jpg",
                "/work-ss/medical-emergency-service/Screenshot_20260317_013414.jpg",
            ],
        },
        {
            title: "FlushDB (LSM-Tree Database)",
            href: "https://github.com/deepvincii/FlushDB",
            dates: "2025",
            category: "Systems",
            featured: true,
            tagline: "LSM-tree storage engine built from scratch in Java: WAL, MemTable, SSTable",
            description:
                "Custom Log-Structured Merge (LSM) Tree storage engine written from scratch in Java. Implements a Write-Ahead Log (WAL) for crash durability, in-memory MemTables, and immutable on-disk SSTables for high-throughput sequential writes.",
            technologies: ["Java", "LSM-Tree", "WAL", "MemTable", "SSTable"],
            links: [
                { type: "Source", href: "https://github.com/deepvincii/FlushDB" },
            ],
            image: "/proj-img/flushdb.jpg",
            imageAlt:
                "FlushDB REPL session writing, reading and flushing keys, beside the WAL to MemTable to SSTable to Bloom filter pipeline",
            diagram: "lsm",
        },
        {
            title: "Gitview",
            href: "https://gitview.dvinci.tech/",
            dates: "2025",
            category: "Web",
            featured: true,
            tagline: "Turns any GitHub contribution graph into explorable 3D terrain",
            description:
                "Interactive 3D visualization tool that transforms any GitHub contribution graph into an explorable WebGL terrain experience powered by Three.js and the GitHub API.",
            technologies: ["Three.js", "WebGL", "GitHub API", "TypeScript"],
            links: [{ type: "Website", href: "https://gitview.dvinci.tech/" }],
            image: "/proj-img/gitview.png",
        },
        {
            title: "The Hundred",
            href: "https://the-hundred-nine.vercel.app",
            dates: "2025",
            category: "Web",
            featured: true,
            tagline: "Habit tracker that scores each day out of 100 on a contribution graph",
            description:
                "GitHub-style contribution graph web app that tracks daily habits, assigns weighted scores out of 100 to tasks, and visualizes long-term daily consistency.",
            technologies: ["React", "TypeScript", "Data Viz", "Gamification"],
            links: [
                { type: "Website", href: "https://the-hundred-nine.vercel.app" },
            ],
            image: "/proj-img/thehundred.png",
        },
        {
            title: "Humanoid Defense Robot (UI)",
            href: "https://web-worriers.vercel.app/",
            dates: "2025",
            category: "Web",
            featured: false,
            tagline: "3D defense-robot portal with live telemetry and scroll storytelling",
            description:
                "Immersive defense platform portal UI for India's indigenous humanoid army robot featuring an interactive 3D robot model, live telemetry readouts, globe tracking, and scroll-driven storytelling.",
            technologies: ["Next.js", "Three.js", "3D", "Telemetry UI"],
            links: [
                { type: "Website", href: "https://web-worriers.vercel.app/" },
            ],
            image: "/work-ss/robot-website/Screenshot 2026-03-17 025016.png",
        },
        {
            title: "Pickleball Club & 2D Engine",
            dates: "2026",
            category: "Mobile",
            featured: false,
            tagline: "60fps 2D pickleball game on Skia with scores and leaderboards",
            description:
                "Fast-paced 2D pickleball mobile experience built with React Native, React Native Skia, and Reanimated for GPU-accelerated 60fps canvas rendering, real-time score tracking, and player leaderboards.",
            technologies: ["React Native", "Skia", "Reanimated", "Mobile"],
            links: [],
            mobileScreenshots: [
                "/work-ss/pickleball-game/Screenshot_20260317_015904.jpg",
                "/work-ss/pickleball-game/Screenshot_20260317_015910.jpg",
                "/work-ss/pickleball-game/Screenshot_20260317_015915.jpg",
            ],
        },
        {
            title: "APOD App",
            href: "https://github.com/deepvincii/Apod-app",
            dates: "2025",
            category: "Mobile",
            featured: false,
            tagline: "Native Kotlin app for NASA's Astronomy Picture of the Day",
            description:
                "Native Android application built with Kotlin to explore NASA's Astronomy Picture of the Day with high-resolution cosmic imagery and astronomical context.",
            technologies: ["Kotlin", "Android", "NASA API"],
            links: [
                { type: "Source", href: "https://github.com/deepvincii/Apod-app" },
            ],
            mobileScreenshots: [
                "/work-ss/apod-app/Screenshot_20260317_020325.jpg",
                "/work-ss/apod-app/Screenshot_20260317_020329.jpg",
                "/work-ss/apod-app/Screenshot_20260317_020334.jpg",
            ],
        },
        {
            title: "C From Scratch",
            href: "https://github.com/deepvincii/C-from-scratch",
            dates: "2025",
            category: "Systems",
            featured: false,
            tagline: "Standard C library routines rebuilt from scratch",
            description:
                "Deep dive into system-level programming—reimplementing standard C library routines from scratch to master memory layout, pointer arithmetic, and low-level execution semantics.",
            technologies: ["C", "Systems", "Memory", "Low-level"],
            links: [
                {
                    type: "Source",
                    href: "https://github.com/deepvincii/C-from-scratch",
                },
            ],
            image: "/proj-img/c-from-scratch.jpg",
            imageAlt:
                "structure_coalescing.c printing 12, 6 and 4, beside byte layouts of a padded 12-byte struct and a packed 6-byte struct",
            diagram: "pointer",
        },
    ] as ProjectItem[],
    achievements: [
        {
            title: "Sustainability Olympiad '26",
            subtitle: "Parul University qualifier · Geneva",
            badge: "1st Place",
            prize: "₹25,000",
            date: "2026",
            location: "Parul University · Geneva Qualifier",
            description:
                "Ranked #1 of 50+ teams with EcoSathi, a crowd-sourced eco map for India with live conditions and voice search.",
            technologies: [
                "React Native",
                "Expo",
                "Firebase",
                "MapLibre",
                "MapTiler",
            ],
            mobileScreenshots: [
                "/work-ss/ecosathi/map.jpg",
                "/work-ss/ecosathi/feed.jpg",
                "/work-ss/ecosathi/marketplace.jpg",
            ],
            href: "https://www.linkedin.com/feed/update/urn:li:activity:7471729453610573824/",
            links: [
                {
                    label: "LinkedIn Post",
                    href: "https://www.linkedin.com/feed/update/urn:li:activity:7471729453610573824/",
                },
            ],
        },
        {
            title: "Tech Expo '26",
            subtitle: "AR campus navigation for Android",
            badge: "341 Reviews",
            rating: { score: "4.55", reviews: 341 },
            date: "2026",
            location: "Parul University",
            description:
                "Received overwhelmingly positive feedback across 341 reviews for shipped project architecture, real-time performance, and user experience.",
            technologies: ["Kotlin", "ARCore", "SceneView", "Google Maps"],
            mobileScreenshots: [
                "/work-ss/ar-nav/turn-right.jpg",
                "/work-ss/ar-nav/head-straight.jpg",
                "/work-ss/ar-nav/arrived.jpg",
            ],
            image: "/logos/tech-expo.svg",
            href: "https://www.linkedin.com/posts/deepakwork_techexpo2026-androidapp-development-activity-7425721838833385472-Kbjt",
            linkLabel: "LinkedIn Post",
        },
        {
            title: "Smart India Hackathon (SIH)",
            badge: "University Finalist · Top 45 / 730",
            date: "2024 – 2025",
            location: "Parul University · National Round",
            description:
                "Ranked 3rd in the second round, placed Top 10 college-wide, and finished in the Top 45 out of 730 competing university teams in the national final round.",
            image: "/sih.png",
            screenshot: "/proj-img/namastesetu-sih.png",
            screenshotAlt:
                "NamasteSetu matching the symptom search “joint pain and swelling in the morning” to Janushula and ICD-11 ME92.0, with the Fast local AI banner",
            href: "/certificates/sih-25",
            linkLabel: "View Certificate",
            links: [
                { label: "View Certificate", href: "/certificates/sih-25" },
                { label: "NamasteSetu", href: "https://namastesetu.dvinci.tech/" },
            ],
        },
    ] as AchievementItem[],
} as const;
