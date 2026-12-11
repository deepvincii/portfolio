import { fetchContributions } from "./github-contributions";
import type { ContributionDay } from "./github-contributions";
import { DATA } from "./resume";

/** Live data for the hover cards on the hero's social icons. Every field may be missing if a fetch fails. */

export type GitHubProfile = {
    login: string;
    name: string | null;
    avatarUrl: string | null;
    bio: string | null;
    followers: number;
    following: number;
    publicRepos: number;
    createdAt: string | null;
};

export type MediumPost = {
    title: string;
    url: string;
    publishedAt: string;
};

export type SocialProfiles = {
    github: GitHubProfile | null;
    /** The last two months of contributions, oldest first. */
    githubActivity: ContributionDay[];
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

async function fetchGitHub(username: string): Promise<GitHubProfile | null> {
    const user = await getJson<ApiUser>(
        `https://api.github.com/users/${username}`,
    );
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
    };
}

/** Days shown in the card: 15 columns of 4, about two months. */
const ACTIVITY_DAYS = 60;

async function fetchGitHubActivity(
    username: string,
): Promise<ContributionDay[]> {
    const { days } = await fetchContributions(username);
    return days
        .slice(-ACTIVITY_DAYS)
        .map(({ date, count, level }) => ({ date, count, level }));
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
    const [github, githubActivity, medium] = await Promise.all([
        fetchGitHub(DATA.githubUsername),
        fetchGitHubActivity(DATA.githubUsername),
        fetchMedium(DATA.social.medium.url),
    ]);
    return { github, githubActivity, medium };
}
