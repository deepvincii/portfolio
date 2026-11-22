"use client";

import { useEffect, useRef } from "react";
import { BAKE, LIGHT, VERT } from "./shaders";

const MAX_DPR = 2;
const LAMP_OFF_WALL = 3.2; // courses
const REST = { x: 0.62, y: 0.6 }; // where the lamp sits until someone moves it

/* CSS pixels per course: about 24 courses across, within sane limits. */
function courseSize(width: number) {
    return Math.min(58, Math.max(30, width / 24));
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("wall: could not create shader");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        throw new Error(`wall: shader failed to compile: ${log}`);
    }
    return shader;
}

function link(gl: WebGLRenderingContext, fragment: string) {
    const program = gl.createProgram();
    if (!program) throw new Error("wall: could not create program");
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, fragment);
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.bindAttribLocation(program, 0, "aPos");
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        const log = gl.getProgramInfoLog(program);
        gl.deleteProgram(program);
        throw new Error(`wall: program failed to link: ${log}`);
    }
    return program;
}

function target(gl: WebGLRenderingContext) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { texture, framebuffer };
}

/* Sets the wall up on a canvas and returns its teardown. Throws if the
   browser cannot do it, so the caller can fall back to the CSS wall. */
function build(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false });
    if (!gl) throw new Error("wall: no WebGL");
    const precision = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
    if (!precision || precision.precision === 0) throw new Error("wall: no highp float");

    const bake = link(gl, BAKE);
    const light = link(gl, LIGHT);
    const u = {
        bakeCourse: gl.getUniformLocation(bake, "uCourse"),
        bakePass: gl.getUniformLocation(bake, "uPass"),
        bakeRes: gl.getUniformLocation(bake, "uRes"),
        colour: gl.getUniformLocation(light, "uColour"),
        relief: gl.getUniformLocation(light, "uRelief"),
        res: gl.getUniformLocation(light, "uRes"),
        course: gl.getUniformLocation(light, "uCourse"),
        lamp: gl.getUniformLocation(light, "uLamp"),
    };

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const colour = target(gl);
    const relief = target(gl);
    const maxSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    let dpr = 1;
    let course = 1; // device pixels
    let frame = 0;
    let moved = false;
    const lamp = { x: 0, y: 0 }; // CSS pixels from the top left
    const aim = { x: 0, y: 0 };

    function draw() {
        gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
        gl!.useProgram(light);
        gl!.activeTexture(gl!.TEXTURE0);
        gl!.bindTexture(gl!.TEXTURE_2D, colour.texture);
        gl!.activeTexture(gl!.TEXTURE1);
        gl!.bindTexture(gl!.TEXTURE_2D, relief.texture);
        gl!.uniform1i(u.colour, 0);
        gl!.uniform1i(u.relief, 1);
        gl!.uniform2f(u.res, canvas.width, canvas.height);
        gl!.uniform1f(u.course, course);
        gl!.uniform3f(u.lamp, lamp.x * dpr, canvas.height - lamp.y * dpr, LAMP_OFF_WALL);
        gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    }

    function size() {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        if (!width || !height) return;
        dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR, maxSize / Math.max(width, height));
        const w = Math.round(width * dpr);
        const h = Math.round(height * dpr);
        if (!moved) {
            aim.x = lamp.x = width * REST.x;
            aim.y = lamp.y = height * (1 - REST.y);
        }
        if (w === canvas.width && h === canvas.height && course === courseSize(width) * dpr) return;
        canvas.width = w;
        canvas.height = h;
        course = courseSize(width) * dpr;

        gl!.viewport(0, 0, w, h);
        gl!.useProgram(bake);
        gl!.uniform1f(u.bakeCourse, course);
        gl!.uniform2f(u.bakeRes, w, h);
        [colour, relief].forEach((t, pass) => {
            gl!.bindTexture(gl!.TEXTURE_2D, t.texture);
            gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, w, h, 0, gl!.RGBA, gl!.UNSIGNED_BYTE, null);
            gl!.bindFramebuffer(gl!.FRAMEBUFFER, t.framebuffer);
            gl!.uniform1f(u.bakePass, pass);
            gl!.drawArrays(gl!.TRIANGLES, 0, 3);
        });
        draw();
    }

    /* The lamp trails the pointer a little, like something carried. */
    function follow() {
        frame = 0;
        const ease = still.matches ? 1 : 0.2;
        lamp.x += (aim.x - lamp.x) * ease;
        lamp.y += (aim.y - lamp.y) * ease;
        if (Math.abs(aim.x - lamp.x) + Math.abs(aim.y - lamp.y) < 0.3) {
            lamp.x = aim.x;
            lamp.y = aim.y;
        } else {
            frame = requestAnimationFrame(follow);
        }
        draw();
    }

    function onPointer(event: PointerEvent) {
        const box = canvas.getBoundingClientRect();
        aim.x = event.clientX - box.left;
        aim.y = event.clientY - box.top;
        moved = true;
        if (!frame) frame = requestAnimationFrame(follow);
    }

    const observer = new ResizeObserver(size);
    observer.observe(canvas);
    window.addEventListener("pointermove", onPointer);
    window.addEventListener("pointerdown", onPointer);
    size();

    return () => {
        observer.disconnect();
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("pointerdown", onPointer);
        cancelAnimationFrame(frame);
        gl.deleteProgram(bake);
        gl.deleteProgram(light);
        gl.deleteBuffer(quad);
        [colour, relief].forEach((t) => {
            gl.deleteTexture(t.texture);
            gl.deleteFramebuffer(t.framebuffer);
        });
    };
}

export default function Wall() {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        if (!canvas) return;
        let teardown: (() => void) | undefined;

        const start = () => {
            try {
                teardown = build(canvas);
                canvas.dataset.ready = "";
            } catch (error) {
                // the CSS wall behind the canvas stays in view
                console.warn(error);
            }
        };
        const onLost = (event: Event) => {
            event.preventDefault();
            teardown?.();
            teardown = undefined;
            delete canvas.dataset.ready;
        };

        canvas.addEventListener("webglcontextlost", onLost);
        canvas.addEventListener("webglcontextrestored", start);
        start();

        return () => {
            canvas.removeEventListener("webglcontextlost", onLost);
            canvas.removeEventListener("webglcontextrestored", start);
            teardown?.();
        };
    }, []);

    return <canvas ref={ref} className="wall-canvas" role="img" aria-label="A weathered red brick wall, lit by a low sun and a lamp that follows the pointer" />;
}
