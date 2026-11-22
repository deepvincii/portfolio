import "./wall.css";
import Wall from "./wall";

export const metadata = {
    title: { absolute: "Wall" },
    description: "A brick wall.",
    openGraph: { title: "Wall", description: "A brick wall." },
};

export const viewport = {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover" as const,
    themeColor: "#4a2a20",
};

/* Rendered per request, not prerendered: the wall subdomain reaches this page
   through a rewrite from "/", and the layout's navbar reads the pathname. A
   static page would carry "/wall" in its HTML and fail hydration at "/". */
export const dynamic = "force-dynamic";

export default function WallPage() {
    return (
        <div data-wall className="wall">
            <h1 className="wall-title">Wall</h1>
            <Wall />
        </div>
    );
}
