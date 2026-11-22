/* The wall is computed, not photographed. One unit of space is one course
   (a brick plus its bed joint), and a standard 215 x 65 mm brick with 10 mm
   joints comes out at exactly 3 x 1 units, so the proportions are real.

   BAKE runs twice when the canvas is sized: once for colour, once for
   relief (normal, cast shadow, occlusion). LIGHT then relights those two
   textures every frame, which keeps a moving lamp cheap. */

export const VERT = /* glsl */ `
attribute vec2 aPos;
void main() {
    gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const NOISE = /* glsl */ `
float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
}

float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
        mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
        mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
        u.y
    );
}

float fbm(vec2 p) {
    float a = 0.5;
    float s = 0.0;
    for (int i = 0; i < 5; i++) {
        s += a * vnoise(p);
        p = p * 2.03 + vec2(17.1, 9.7);
        a *= 0.5;
    }
    return s / 0.96875;
}
`;

export const BAKE = /* glsl */ `
precision highp float;

uniform float uCourse; // device pixels per course
uniform float uPass;   // 0 = colour, 1 = relief
uniform vec2 uRes;

${NOISE}

const float JOINT = 0.1333;  // 10 mm of mortar
const float RELIEF = 0.06;   // how far the joints sit behind the brick face
const vec3 MORTAR = vec3(0.40, 0.375, 0.33);

// Signed distance to the edge of the brick under p (negative inside), in
// running bond. Every brick is laid a little off: nudged, a hair rotated,
// not quite the same size, with edges that wander and the odd chipped arris.
float brick(vec2 p, out vec2 id, out vec2 c) {
    float row = floor(p.y);
    float lap = mod(row, 2.0) * 1.5 + (hash12(vec2(row, 7.0)) - 0.5) * 0.10;
    float x = p.x + lap;
    float col = floor(x / 3.0);
    id = vec2(col, row);
    c = vec2(x - (col + 0.5) * 3.0, p.y - (row + 0.5));

    vec2 r1 = hash22(id + 3.7);
    vec2 r2 = hash22(id + 91.3);
    c -= (r1 - 0.5) * vec2(0.04, 0.03);
    float a = (hash12(id + 55.5) - 0.5) * 0.018;
    c = vec2(c.x + a * c.y, c.y - a * c.x);

    vec2 size = vec2(1.5, 0.5) - 0.5 * JOINT - r2 * vec2(0.022, 0.012);
    const float rad = 0.028;
    vec2 q = abs(c) - size + rad;
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - rad;

    d += (vnoise(p * 4.0 + 11.0) - 0.5) * 0.022;
    d += (vnoise(p * 21.0) - 0.5) * 0.012;
    d += smoothstep(0.80, 0.96, vnoise(p * 5.3 + 40.0)) * 0.07;
    return d;
}

float faceOf(float d) {
    return 1.0 - smoothstep(-0.06, 0.02, d);
}

float faceAt(vec2 p) {
    vec2 id;
    vec2 c;
    return faceOf(brick(p, id, c));
}

// Height of the surface, in course units.
float height(vec2 p) {
    vec2 id;
    vec2 c;
    float face = faceOf(brick(p, id, c));
    vec2 r = hash22(id + 17.0);

    // some bricks came out of the kiln smooth, some sandy and pitted
    float rough = 0.35 + 0.65 * hash12(id + 201.0);
    float grain = fbm(p * vec2(7.0, 9.0) + id * 13.0);
    // wire-cut bricks carry fine horizontal drag marks
    float drag = vnoise(vec2(p.x * 3.0 + id.y * 7.0, p.y * 55.0));
    float pits = smoothstep(0.70, 0.86, vnoise(p * 21.0 + 5.0));
    float tilt = dot(c, (r - 0.5) * vec2(0.035, 0.10));
    float bh = RELIEF + (grain - 0.5) * 0.016 * rough + (drag - 0.5) * 0.003
        - pits * 0.009 * rough + tilt;

    float mh = (vnoise(p * 40.0) - 0.5) * 0.007 + (vnoise(p * 11.0) - 0.5) * 0.010;
    return mix(mh, bh, face);
}

vec3 colour(vec2 p, vec2 uv) {
    vec2 id;
    vec2 c;
    float d = brick(p, id, c);
    float face = faceOf(d);

    // a mixed batch: reds and oranges, some browns, the odd clinker and buff
    float t1 = hash12(id + 0.5);
    float t2 = hash12(id + 31.7);
    vec3 col = mix(vec3(0.33, 0.105, 0.07), vec3(0.47, 0.19, 0.10), t1);
    col = mix(col, vec3(0.19, 0.08, 0.06), smoothstep(0.50, 1.0, t2) * 0.8);
    col = mix(col, vec3(0.075, 0.055, 0.06), step(0.93, hash12(id + 77.1)) * 0.85);
    col = mix(col, vec3(0.48, 0.30, 0.18), step(0.955, hash12(id + 113.9)) * 0.7);
    col *= 0.82 + 0.36 * hash12(id + 151.0);

    // firing never colours a brick evenly
    col *= 0.76 + 0.48 * fbm(p * 2.3 + id * 5.0);
    col *= 1.0 - 0.10 * (vnoise(vec2(p.x * 3.0 + id.y * 7.0, p.y * 55.0)) - 0.5);
    col *= 1.0 - 0.30 * smoothstep(0.72, 0.90, vnoise(p * 60.0));
    col = mix(col, vec3(0.55, 0.43, 0.32), 0.22 * smoothstep(0.78, 0.95, vnoise(p * 45.0 + 9.0)));

    vec3 mortar = MORTAR * (0.80 + 0.30 * vnoise(p * 34.0)) * (0.90 + 0.20 * fbm(p * 1.7 + 60.0));
    mortar *= 1.0 - 0.25 * smoothstep(0.70, 0.90, vnoise(p * 70.0 + 3.0));

    // mortar smeared over the edges of the face by the bricklayer
    float smear = smoothstep(-0.14, 0.0, d) * smoothstep(0.45, 0.72, fbm(p * 3.0 + 50.0));
    col = mix(col, mortar * 0.92, smear * 0.5);

    // salts blooming out of the brick as it dries
    float bloom = smoothstep(0.52, 0.78, fbm(p * 0.45 + 100.0)) * (0.5 + 0.5 * vnoise(p * 9.0));
    col = mix(col, vec3(0.58, 0.55, 0.50), bloom * 0.30);

    col = mix(mortar, col, face);

    // decades of weather: broad stains, rain streaks, damp rising from the ground
    col *= 0.80 + 0.32 * fbm(p * 0.35 + 7.0);
    float streak = smoothstep(0.50, 0.85, fbm(vec2(p.x * 2.6, p.y * 0.09) + 20.0));
    col *= 1.0 - 0.20 * streak * smoothstep(0.35, 0.65, fbm(p * 0.22 + 70.0));
    float damp = (1.0 - smoothstep(0.0, 0.34, uv.y)) * (0.45 + 0.55 * fbm(p * 0.9 + 33.0));
    col *= 1.0 - 0.68 * damp;
    col = mix(col, vec3(0.09, 0.12, 0.05), 0.45 * damp * smoothstep(0.40, 0.70, fbm(p * 2.1 + 5.0)));

    return col;
}

void main() {
    vec2 p = gl_FragCoord.xy / uCourse;
    vec2 uv = gl_FragCoord.xy / uRes;

    if (uPass < 0.5) {
        gl_FragColor = vec4(sqrt(clamp(colour(p, uv), 0.0, 1.0)), 1.0);
        return;
    }

    float e = 1.0 / uCourse;
    float h = height(p);
    vec3 n = normalize(vec3(
        (h - height(p + vec2(e, 0.0))) / e,
        (h - height(p + vec2(0.0, e))) / e,
        1.0
    ));

    vec2 id;
    vec2 c;
    float d = brick(p, id, c);
    float face = faceOf(d);

    // shadow thrown into the joints by the sun, which is fixed: walk towards
    // it across the height field and see whether anything stands in the way
    const vec2 SUN = vec2(-0.5608, 0.8279); // matches SUN in the light pass
    const float RISE = 0.88;
    float h0 = RELIEF * face;
    float shade = 0.0;
    for (int i = 1; i <= 7; i++) {
        float t = float(i) * 0.020;
        float hs = RELIEF * faceAt(p + SUN * t);
        shade = max(shade, smoothstep(0.0, 0.02, hs - (h0 + RISE * t)));
    }

    // joints and pits see less of the sky
    float ao = mix(0.74 + 0.26 * smoothstep(0.0, 0.07, d), 1.0, face);
    ao *= 1.0 - 0.25 * face * smoothstep(0.70, 0.86, vnoise(p * 21.0 + 5.0));

    gl_FragColor = vec4(n.xy * 0.5 + 0.5, 1.0 - shade, ao);
}
`;

export const LIGHT = /* glsl */ `
precision highp float;

uniform sampler2D uColour;
uniform sampler2D uRelief;
uniform vec2 uRes;
uniform float uCourse;
uniform vec3 uLamp; // xy in device pixels, z = distance off the wall in courses

float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}

void main() {
    vec2 uv = gl_FragCoord.xy / uRes;
    vec4 A = texture2D(uColour, uv);
    vec4 R = texture2D(uRelief, uv);

    vec3 albedo = A.rgb * A.rgb;
    vec3 n;
    n.xy = R.rg * 2.0 - 1.0;
    n.z = sqrt(max(0.0, 1.0 - dot(n.xy, n.xy)));
    float shadow = R.b;
    float ao = R.a;

    // afternoon sun from the upper left
    const vec3 SUN = vec3(-0.4208, 0.6211, 0.6612);
    vec3 light = vec3(1.00, 0.90, 0.76) * 1.2 * max(dot(n, SUN), 0.0) * (0.12 + 0.88 * shadow);

    // sky fill, cooler, mostly from above
    light += vec3(0.55, 0.63, 0.78) * 0.42 * (0.65 + 0.35 * n.y) * ao;

    // a lamp held near the wall, wherever the pointer is
    vec3 toLamp = vec3((uLamp.xy - gl_FragCoord.xy) / uCourse, uLamp.z);
    float d2 = dot(toLamp, toLamp);
    float fall = 1.0 / (1.0 + d2 / 22.0);
    light += vec3(1.00, 0.72, 0.42) * 2.6 * max(dot(n, toLamp * inversesqrt(d2)), 0.0)
        * fall * fall * mix(1.0, ao, 0.6);

    vec3 col = albedo * light;

    vec2 v = uv - 0.5;
    col *= 1.0 - 0.55 * dot(v, v);

    // filmic shoulder, then to display
    col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
    col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
    col += (hash12(gl_FragCoord.xy) - 0.5) / 255.0;

    gl_FragColor = vec4(col, 1.0);
}
`;
