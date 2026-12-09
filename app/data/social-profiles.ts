import { DATA } from "./resume";

/** Live data for the hover cards on the hero's social icons. Every field may be missing if a fetch fails. */

export type GitHubRepo = {
    name: string;
    url: string;
    description: string | null;
    language: string | null;
    stars: number;
};

export type GitHubProfile = {
    login: string;
    name: string | null;
    avatarUrl: string | null;
    bio: string | null;
    followers: number;
    following: number;
    publicRepos: number;
    createdAt: string | null;
    repos: GitHubRepo[];
};

export type MediumPost = {
    title: string;
    url: string;
    publishedAt: string;
};

export type SocialProfiles = {
    github: GitHubProfile | null;
    medium: MediumPost[];
};

const FETCH_OPTS = {
    next: { revalidate: 3600 },
} as const;

async function getJson<T>(url: string): Promise<T | null> {
    try {
        const res = await fetch(url, {
            ...FETCH_OPTS,
            headers: { Accept: "application/vnd.github+json" },
            signal: AbortSignal.timeout(5000),
        });
        if (!res.ok) return null;
        return (await res.json()) as T;
    } catch {
        return null;
    }
}

type ApiUser = {
    login: string;
    name: string | null;
    avatar_url: string | null;
    bio: string | null;
    followers: number;
    following: number;
    public_repos: number;
    created_at: string | null;
};

type ApiRepo = {
    name: string;
    html_url: string;
    description: string | null;
    language: string | null;
    stargazers_count: number;
    fork: boolean;
};

async function fetchGitHub(username: string): Promise<GitHubProfile | null> {
    const [user, repos] = await Promise.all([
        getJson<ApiUser>(`https://api.github.com/users/${username}`),
        getJson<ApiRepo[]>(
            `https://api.github.com/users/${username}/repos?sort=pushed&per_page=10`,
        ),
    ]);
    if (!user) return null;
    return {
        login: user.login,
        name: user.name,
        avatarUrl: user.avatar_url,
        bio: user.bio,
        followers: user.followers,
        following: user.following,
        publicRepos: user.public_repos,
        createdAt: user.created_at,
        repos: (repos ?? [])
            .filter((r) => !r.fork)
            .slice(0, 2)
            .map((r) => ({
                name: r.name,
                url: r.html_url,
                description: r.description,
                language: r.language,
                stars: r.stargazers_count,
            })),
    };
}

function decodeEntities(s: string) {
    return s
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'");
}

async function fetchMedium(profileUrl: string): Promise<MediumPost[]> {
    // https://medium.com/@user -> https://medium.com/feed/@user
    const handle = profileUrl.match(/medium\.com\/(@[^/?#]+)/)?.[1];
    if (!handle) return [];
    try {
        const res = await fetch(`https://medium.com/feed/${handle}`, {
            ...FETCH_OPTS,
            signal: AbortSignal.timeout(5000),
        });
        if (!res.ok) return [];
        const xml = await res.text();
        const posts: MediumPost[] = [];
        for (const [, item] of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
            const title = item.match(
                /<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/,
            )?.[1];
            const link = item.match(/<link>([\s\S]*?)<\/link>/)?.[1];
            const date = item.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1];
            if (!title || !link) continue;
            posts.push({
                title: decodeEntities(title.trim()),
                url: link.trim().split("?")[0],
                publishedAt: date?.trim() ?? "",
            });
            if (posts.length === 3) break;
        }
        return posts;
    } catch {
        return [];
    }
}

export async function getSocialProfiles(): Promise<SocialProfiles> {
    const [github, medium] = await Promise.all([
        fetchGitHub(DATA.githubUsername),
        fetchMedium(DATA.social.medium.url),
    ]);
    return { github, medium };
}
