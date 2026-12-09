import type { Metadata } from "next";

const PDF = "/Deepak_Jha_Resume.pdf";
const DESCRIPTION =
    "Resume of Deepak Jha: Software Engineering student, Backend & Android Developer.";

export const metadata: Metadata = {
    title: "Resume",
    description: DESCRIPTION,
    openGraph: {
        title: "Deepak Jha — Resume",
        description: DESCRIPTION,
        url: "/resume",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Deepak Jha — Resume",
        description: DESCRIPTION,
    },
};

/**
 * A real page rather than a redirect, so link previews (LinkedIn, X, chat
 * apps) can read its image; people are sent straight on to the PDF.
 */
export default function ResumePage() {
    return (
        <>
            <meta httpEquiv="refresh" content={`0;url=${PDF}`} />
            <script
                dangerouslySetInnerHTML={{
                    __html: `location.replace(${JSON.stringify(PDF)})`,
                }}
            />
            <p className="text-sm text-muted-foreground">
                Opening the resume…{" "}
                <a href={PDF} className="underline underline-offset-4">
                    Open the PDF
                </a>
            </p>
        </>
    );
}
