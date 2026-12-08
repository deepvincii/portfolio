import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
    title: "Resume",
    description:
        "Resume of Deepak Jha — Software Engineering student, Backend & Android Developer.",
};

export default function ResumePage() {
    redirect("/Deepak_Jha_Resume.pdf");
}
