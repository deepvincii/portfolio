import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
    title: "SIH Certificate",
    description:
        "Smart India Hackathon University Finalist certificate — Top 10 college-wide and Top 45 out of 730 university teams.",
};

export default function SihCertificatePage() {
    return (
        <section className="flex flex-col gap-6">
            <div>
                <Link
                    href="/#achievements"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                    ← Back to Portfolio
                </Link>
            </div>
            <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                <div className="bg-muted/40 p-3 sm:p-5">
                    <Image
                        src="/20260805_220507_rotated.jpg"
                        alt="Smart India Hackathon college round certificate"
                        width={4624}
                        height={3280}
                        priority
                        sizes="(max-width: 768px) 100vw, 640px"
                        className="h-auto w-full rounded-lg object-contain"
                    />
                </div>
                <div className="border-t border-border px-5 py-4">
                    <h1 className="text-base font-bold tracking-tight text-foreground sm:text-lg">
                        Smart India Hackathon — University Finalist
                    </h1>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                        Ranked 3rd in Round 2, placed Top 10 college-wide, and
                        finished in the Top 45 out of 730 competing university
                        teams.
                    </p>
                </div>
            </div>
        </section>
    );
}
