import "./global.css";
import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import localFont from "next/font/local";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { FlickeringGrid } from "./components/flickering-grid";
import { ThemeToggle } from "./components/theme-toggle";
import { LaunchBanner } from "./components/launch-banner";
import { DATA } from "./data/resume";

// Allo by Josh Puckett (SIL OFL 1.1, see fonts/allo/OFL.txt). Variable
// weight and optical size; roundness fixed at the default "Friendly".
const allo = localFont({
    src: "./fonts/allo/AlloVariableFriendly.woff2",
    variable: "--font-allo",
    weight: "100 900",
    display: "swap",
});

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
};

export const metadata: Metadata = {
    metadataBase: new URL(DATA.url),
    title: {
        default: `${DATA.firstName} Portfolio`,
        template: `%s | ${DATA.firstName} Portfolio`,
    },
    description:
        "Software Engineering student obsessed with Backend Systems, Android Apps, and Distributed Services. Building, shipping, and exploring deep engineering.",
    openGraph: {
        title: `${DATA.name} — Portfolio`,
        description:
            "Software Engineering student obsessed with Backend Systems, Android Apps, and Distributed Services.",
        url: DATA.url,
        siteName: `${DATA.firstName} Portfolio`,
        locale: "en_US",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: `${DATA.name} — Portfolio`,
        description:
            "Software Engineering student obsessed with Backend Systems, Android Apps, and Distributed Services.",
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
        },
    },
};

const themeInitScript = `((a,b,c,d,e,f,g,h)=>{let i=document.documentElement,j=["light","dark"];function k(b){var c;(Array.isArray(a)?a:[a]).forEach(a=>{let c="class"===a,d=c&&f?e.map(a=>f[a]||a):e;c?(i.classList.remove(...d),i.classList.add(f&&f[b]?f[b]:b)):i.setAttribute(a,b)}),c=b,h&&j.includes(c)&&(i.style.colorScheme=c)}if(d)k(d);else try{let a=localStorage.getItem(b)||c,d=g&&"system"===a?window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light":a;k(d)}catch(a){k(c)}})("class","theme","dark",null,["light","dark"],null,true,true)`;

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className="dark" style={{ colorScheme: "dark" }} suppressHydrationWarning>
            <body
                className={`min-h-screen bg-background font-sans antialiased relative ${GeistSans.variable} ${GeistMono.variable} ${allo.variable}`}
            >
                <script
                    dangerouslySetInnerHTML={{ __html: themeInitScript }}
                />
                <div className="absolute inset-0 top-0 left-0 right-0 h-[200px] overflow-hidden z-0">
                    <FlickeringGrid
                        className="h-full w-full"
                        squareSize={3}
                        gridGap={3}
                        maxOpacity={0.45}
                        interactive
                        style={{
                            maskImage:
                                "linear-gradient(to bottom, black, transparent)",
                            WebkitMaskImage:
                                "linear-gradient(to bottom, black, transparent)",
                        }}
                    />
                </div>
                <div className="relative z-10 max-w-2xl mx-auto py-12 sm:py-24 px-6">
                    {children}
                </div>
                <ThemeToggle />
                <LaunchBanner />
                <Analytics />
                <SpeedInsights />
                {/* Cloudflare Web Analytics */}
                <Script
                    src="https://static.cloudflareinsights.com/beacon.min.js"
                    data-cf-beacon='{"token": "50aa45cfe34a4f8a999121ef67a46b2c"}'
                    strategy="afterInteractive"
                />
            </body>
        </html>
    );
}
