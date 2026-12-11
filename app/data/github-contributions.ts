/** One day of the GitHub contribution graph. Level runs 0 (none) to 4 (most). */
export type ContributionDay = {
    date: string;
    count: number;
    level: number;
};

export type Contributions = {
    /** Contributions in the last year, or null if the API did not say. */
    total: number | null;
    /** One entry per day for the last year, oldest first, ending today. */
    days: ContributionDay[];
};

/** How long Next keeps a response before fetching again, in seconds. */
const REVALIDATE = 600;

/**
 * The last year of contributions. Every caller makes the same request, so
 * Next fetches it once per render and all graphs on the page agree.
 * Returns no days if the request fails.
 */
export async function fetchContributions(
    username: string,
): Promise<Contributions> {
    try {
        const res = await fetch(
            `https://github-contributions-api.jogruber.de/v4/${username}?y=last`,
            {
                // The API keeps its own copy for hours. This asks it to
                // read GitHub again, so we never get its old copy.
                headers: { "Cache-Control": "no-cache" },
                next: { revalidate: REVALIDATE },
                signal: AbortSignal.timeout(6000),
            },
        );
        if (!res.ok) return { total: null, days: [] };
        const data = await res.json();
        return {
            total:
                typeof data.total?.lastYear === "number"
                    ? data.total.lastYear
                    : null,
            days: data.contributions ?? [],
        };
    } catch {
        return { total: null, days: [] };
    }
}
