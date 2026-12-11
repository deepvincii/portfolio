/** Last month as "Nov 2026", counted in India time. */
export function lastMonthLabel(now: Date = new Date()): string {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "numeric",
    }).formatToParts(now);
    const year = Number(parts.find((p) => p.type === "year")?.value);
    const month = Number(parts.find((p) => p.type === "month")?.value);
    // month is 1-12 and Date.UTC wants 0-11, so month - 2 is last month.
    // January gives -1, which Date.UTC rolls back to December of last year.
    return new Date(Date.UTC(year, month - 2, 1)).toLocaleString("en-US", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });
}
