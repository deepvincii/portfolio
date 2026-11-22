import type { NextConfig } from "next";

const config: NextConfig = {
    // lets the wall subdomain be opened in development as wall.localhost
    allowedDevOrigins: ["wall.localhost"],
    async rewrites() {
        return {
            // wall.<any domain> serves the wall at its root. beforeFiles,
            // because the home page would otherwise win for "/".
            beforeFiles: [
                {
                    source: "/",
                    has: [{ type: "host", value: "wall\\..+" }],
                    destination: "/wall",
                },
            ],
            afterFiles: [],
            fallback: [],
        };
    },
};

export default config;
