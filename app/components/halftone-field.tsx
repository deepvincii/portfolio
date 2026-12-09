"use client";

import { useEffect, useRef } from "react";

const VERTEX = `attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

// A fixed grid of dots whose sizes follow a slow noise field. Near the
// pointer the dots swell and brighten like a lens; moving quickly sends a
// faint ripple out from it. Dots never move, only grow and shrink, so it
// stays calm.
const FRAGMENT = `
precision highp float;
uniform vec2 r;      // canvas size, device px
uniform float t;     // seconds
uniform float dpr;
uniform vec2 m;      // pointer, device px (origin bottom-left)
uniform float mi;    // pointer presence 0..1
uniform float mv;    // pointer speed 0..1
uniform float hv;    // card hover 0..1
uniform vec2 o;      // reveal origin, device px
uniform float rv;    // reveal progress 0..1 (eased)
uniform vec3 c0, c1, c2, c3;
uniform vec2 qz;     // quiet zone half-size, as a fraction of the canvas (0 = off)

float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x),
               mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y);
}
float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * n(p); p = p * 2.03 + 17.0; a *= 0.5; }
    return v;
}

void main() {
    float s = 6.0 * dpr;                       // cell pitch
    vec2 g = gl_FragCoord.xy / s;
    vec2 cell = (floor(g) + 0.5) * s;          // this dot's centre
    float d = length(fract(g) - 0.5) * s;      // px from centre

    // Base field: slow, large-scale noise.
    vec2 q = cell / r.y;
    float v = fbm(q * 1.8 + vec2(t * 0.05, -t * 0.035));
    v = smoothstep(0.38, 0.72, v);             // clusters with quiet gaps

    // Pointer lens and ripple.
    float dc = length(cell - m);
    float R = 85.0 * dpr;
    float lens = mi * exp(-(dc * dc) / (R * R));
    float ripple = mv * sin(dc / (9.0 * dpr) - t * 7.0) * exp(-dc / (120.0 * dpr));

    // Circular reveal from where the pointer came in: dots exist only inside
    // the growing circle, and swell briefly as its edge passes over them.
    float dO = length(cell - o);
    float RR = rv * length(r) * 1.05;
    float soft = 46.0 * dpr;
    float reveal = 1.0 - smoothstep(RR - soft, RR, dO);
    float front = exp(-pow((dO - RR + soft * 0.5) / (16.0 * dpr), 2.0)) * (1.0 - rv * rv) * smoothstep(0.0, 0.06, rv);

    float rad = (0.035 + 0.34 * v) * reveal;
    rad += (0.22 * lens + 0.07 * ripple * mi) * reveal + 0.16 * front;
    // Quiet zone: dots thin out towards the centre so text on top stays
    // readable. Each dot gets its own random cut-off, so the edge scatters
    // instead of drawing a shape.
    if (qz.x > 0.0) {
        float e = length((cell - 0.5 * r) / (qz * r));
        float jitter = h(floor(g) + 3.7) - 0.5;
        rad *= mix(0.06, 1.0, smoothstep(0.35, 1.45, e + jitter * 0.6));
    }
    rad = clamp(rad, 0.0, 0.47) * s;

    float mask = 1.0 - smoothstep(rad - 0.9, rad + 0.3, d);

    // Colour runs across the card and leans to c2 near the pointer.
    // Deep accent in the quiet parts, warm tone where the field is strong,
    // and a lifted warm highlight under the pointer.
    vec3 dotc = mix(c2, c1, clamp(v * 0.8 + cell.x / r.x * 0.35, 0.0, 1.0));
    dotc = mix(dotc, c3, lens * 0.75);
    float alpha = ((0.35 + 0.55 * v) + 0.5 * lens) * reveal + 0.6 * front;
    vec3 col = mix(c0, dotc, mask * clamp(alpha, 0.0, 1.0));
    gl_FragColor = vec4(col, 1.0);
}
`;

type Palette = [string, string, string, string];

const PALETTES: { dark: Palette; light: Palette } = {
    // ground, warm tone, deep accent, pointer highlight
    dark: ["#0e0c0b", "#c2410c", "#9f1239", "#f59e0b"],
    light: ["#f6f4f1", "#c2410c", "#9f1239", "#7c2d12"],
};

function hexToRgb(hex: string): [number, number, number] {
    const v = parseInt(hex.replace("#", ""), 16);
    return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}

/**
 * Interactive halftone background. Place it in a positioned box; `active`
 * says whether the card is hovered. The pointer is tracked over the whole
 * window, so it keeps responding while the cursor is over content on top.
 */
export function HalftoneField({
    active,
    palettes = PALETTES,
    revealFrom = "pointer",
    quiet,
    trackPage = false,
    className,
}: {
    active: boolean;
    palettes?: { dark: Palette; light: Palette };
    /** Where the reveal circle grows from: the pointer, or the left edge. */
    revealFrom?: "pointer" | "left";
    /** Thin the dots around the centre, for text on top: half-width and
     * half-height as fractions of the canvas. */
    quiet?: [number, number];
    /** Follow the pointer anywhere on the page, pinned to the canvas edge,
     * instead of only while it is over the canvas. */
    trackPage?: boolean;
    className?: string;
}) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const activeRef = useRef(active);
    activeRef.current = active;
    const revealFromRef = useRef(revealFrom);
    revealFromRef.current = revealFrom;
    const quietRef = useRef(quiet);
    quietRef.current = quiet;
    const trackPageRef = useRef(trackPage);
    trackPageRef.current = trackPage;

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const gl = canvas.getContext("webgl", { antialias: false });
        if (!gl) return;

        const compile = (type: number, src: string) => {
            const sh = gl.createShader(type)!;
            gl.shaderSource(sh, src);
            gl.compileShader(sh);
            return sh;
        };
        const prog = gl.createProgram()!;
        gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERTEX));
        gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAGMENT));
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
        gl.useProgram(prog);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, "a");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

        const u = (name: string) => gl.getUniformLocation(prog, name);
        const uR = u("r"), uT = u("t"), uDpr = u("dpr"), uM = u("m");
        const uMi = u("mi"), uMv = u("mv"), uHv = u("hv");
        const uO = u("o"), uRv = u("rv"), uQz = u("qz");

        // Follow the site theme (the html element's "dark" class).
        const applyPalette = () => {
            const dark = document.documentElement.classList.contains("dark");
            const pal = dark ? palettes.dark : palettes.light;
            ["c0", "c1", "c2", "c3"].forEach((name, i) => gl.uniform3fv(u(name), hexToRgb(pal[i])));
        };
        applyPalette();
        const themeObserver = new MutationObserver(applyPalette);
        themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

        // Pointer, in CSS px relative to the canvas; smoothed each frame.
        const target = { x: -9999, y: -9999, inside: false };
        const pos = { x: -9999, y: -9999 };
        let presence = 0, speed = 0, hover = 0;
        // Reveal: progress runs 0..1 in ~0.9s on enter, back in ~0.6s on leave,
        // centred on wherever the pointer crossed the edge.
        let reveal = 0;
        let wasActive = false;
        const origin = { x: 0, y: 0 };
        const onMove = (e: PointerEvent) => {
            const rect = canvas.getBoundingClientRect();
            target.x = e.clientX - rect.left;
            target.y = e.clientY - rect.top;
            if (trackPageRef.current) {
                target.x = Math.min(Math.max(target.x, 0), rect.width);
                target.y = Math.min(Math.max(target.y, 0), rect.height);
                target.inside = true;
            } else {
                target.inside =
                    target.x >= -40 && target.y >= -40 &&
                    target.x <= rect.width + 40 && target.y <= rect.height + 40;
            }
            if (pos.x < -9000) { pos.x = target.x; pos.y = target.y; }
        };
        const onLeave = () => { target.inside = false; };
        window.addEventListener("pointermove", onMove, { passive: true });
        document.documentElement.addEventListener("pointerleave", onLeave);

        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let time = Math.random() * 40;
        let last = performance.now();
        let frame = 0;
        let running = false;

        const draw = (dt: number) => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
            const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
            if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }

            const k = 1 - Math.exp(-dt * 12);       // pointer follow
            const px = pos.x, py = pos.y;
            pos.x += (target.x - pos.x) * k;
            pos.y += (target.y - pos.y) * k;
            const moved = Math.hypot(pos.x - px, pos.y - py) / Math.max(dt, 1e-3);
            speed += (Math.min(moved / 900, 1) - speed) * (1 - Math.exp(-dt * 4));
            presence += ((target.inside ? 1 : 0) - presence) * (1 - Math.exp(-dt * 6));
            hover += ((activeRef.current ? 1 : 0) - hover) * (1 - Math.exp(-dt * 5));
            const isActive = activeRef.current;
            if (isActive !== wasActive) {
                const fromLeft = revealFromRef.current === "left";
                origin.x = fromLeft ? 0 : target.x;
                origin.y = fromLeft ? canvas.clientHeight / 2 : target.y;
                wasActive = isActive;
            }
            reveal = isActive
                ? Math.min(1, reveal + dt / 0.9)
                : Math.max(0, reveal - dt / 0.6);
            const eased = reduce ? (isActive ? 1 : 0) : 1 - Math.pow(1 - reveal, 3);

            gl.viewport(0, 0, w, h);
            gl.uniform2f(uR, w, h);
            gl.uniform1f(uT, time);
            gl.uniform1f(uDpr, dpr);
            gl.uniform2f(uM, pos.x * dpr, h - pos.y * dpr);
            gl.uniform1f(uMi, presence);
            gl.uniform1f(uMv, reduce ? 0 : speed);
            gl.uniform1f(uHv, hover);
            gl.uniform2f(uO, origin.x * dpr, h - origin.y * dpr);
            gl.uniform1f(uRv, eased);
            const qz = quietRef.current ?? [0, 0];
            gl.uniform2f(uQz, qz[0], qz[1]);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        };
        const loop = (now: number) => {
            const dt = Math.min(now - last, 50) / 1000;
            last = now;
            if (!reduce) time += dt;
            draw(dt);
            frame = requestAnimationFrame(loop);
        };
        const start = () => {
            if (running) return;
            running = true;
            last = performance.now();
            frame = requestAnimationFrame(loop);
        };
        const stop = () => { running = false; cancelAnimationFrame(frame); };

        // Only animate while on screen.
        const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
        io.observe(canvas);

        return () => {
            stop();
            io.disconnect();
            themeObserver.disconnect();
            window.removeEventListener("pointermove", onMove);
            document.documentElement.removeEventListener("pointerleave", onLeave);
        };
    }, [palettes]);

    return <canvas ref={canvasRef} aria-hidden="true" className={`size-full ${className ?? ""}`} />;
}
