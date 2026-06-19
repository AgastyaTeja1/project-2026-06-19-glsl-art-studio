import type { ShaderPreset } from '../types';

const HEADER = `precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;
`;

export const PRESETS: ShaderPreset[] = [
  {
    id: 'plasma',
    name: 'Plasma',
    description: 'Classic animated plasma using layered sine waves',
    category: 'effect',
    accentColor: '#ec4899',
    source: `${HEADER}
void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    uv -= 0.5;
    uv.x *= u_resolution.x / u_resolution.y;

    float v = 0.0;
    v += sin(uv.x * 8.0 + u_time * 1.3);
    v += sin(uv.y * 8.0 + u_time);
    v += sin((uv.x + uv.y) * 6.0 + u_time * 0.7);
    v += sin(length(uv) * 12.0 - u_time * 2.0);
    v += sin(uv.x * 3.0 + sin(uv.y * 5.0 + u_time));

    float r = 0.5 + 0.5 * sin(v * 3.14159);
    float g = 0.5 + 0.5 * sin(v * 3.14159 + 2.094);
    float b = 0.5 + 0.5 * sin(v * 3.14159 + 4.189);

    gl_FragColor = vec4(r, g, b, 1.0);
}`,
  },
  {
    id: 'mandelbrot',
    name: 'Mandelbrot',
    description: 'Animated Mandelbrot set with cycling color palette',
    category: 'math',
    accentColor: '#7c3aed',
    source: `${HEADER}
void main() {
    vec2 uv = (gl_FragCoord.xy - u_resolution.xy * 0.5) / min(u_resolution.x, u_resolution.y) * 3.0;

    vec2 c = uv;
    vec2 z = vec2(0.0);
    float iter = 0.0;

    for (int i = 0; i < 100; i++) {
        if (dot(z, z) > 4.0) break;
        z = vec2(z.x * z.x - z.y * z.y + c.x, 2.0 * z.x * z.y + c.y);
        iter += 1.0;
    }

    if (iter >= 100.0) {
        gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
        return;
    }

    float t = iter / 100.0;
    vec3 col;
    col.r = 0.5 + 0.5 * cos(t * 20.0 + u_time * 0.4);
    col.g = 0.5 + 0.5 * cos(t * 20.0 + u_time * 0.4 + 2.094);
    col.b = 0.5 + 0.5 * cos(t * 20.0 + u_time * 0.4 + 4.189);

    gl_FragColor = vec4(col * t, 1.0);
}`,
  },
  {
    id: 'julia',
    name: 'Julia Set',
    description: 'Animated Julia set with smoothly orbiting parameter',
    category: 'math',
    accentColor: '#06b6d4',
    source: `${HEADER}
void main() {
    vec2 uv = (gl_FragCoord.xy - u_resolution.xy * 0.5) / min(u_resolution.x, u_resolution.y) * 3.0;

    vec2 c = vec2(
        0.355 * cos(u_time * 0.15),
        0.355 * sin(u_time * 0.18)
    );

    vec2 z = uv;
    float iter = 0.0;

    for (int i = 0; i < 80; i++) {
        if (dot(z, z) > 4.0) break;
        z = vec2(z.x * z.x - z.y * z.y + c.x, 2.0 * z.x * z.y + c.y);
        iter += 1.0;
    }

    if (iter >= 80.0) {
        gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
        return;
    }

    float smooth_t = iter - log2(log2(dot(z, z))) + 4.0;
    float t = smooth_t / 80.0;

    vec3 col;
    col.r = 0.5 + 0.5 * cos(t * 18.0 + u_time * 0.3);
    col.g = 0.5 + 0.5 * cos(t * 18.0 + u_time * 0.3 + 2.094);
    col.b = 0.5 + 0.5 * cos(t * 18.0 + u_time * 0.3 + 4.189);

    gl_FragColor = vec4(col * (t * 2.0), 1.0);
}`,
  },
  {
    id: 'voronoi',
    name: 'Voronoi',
    description: 'Animated Voronoi cells with glowing edges',
    category: 'procedural',
    accentColor: '#10b981',
    source: `${HEADER}
vec2 hash22(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.y;
    uv *= 4.0;

    vec2 i = floor(uv);
    vec2 f = fract(uv);

    float minDist = 10.0;
    float minDist2 = 10.0;
    vec2 minP = vec2(0.0);

    for (int y = -2; y <= 2; y++) {
        for (int x = -2; x <= 2; x++) {
            vec2 n = vec2(float(x), float(y));
            vec2 p = hash22(i + n) * 0.5 + 0.5;
            p += 0.5 * sin(u_time * 0.5 + 6.28 * (i + n) * 0.1);
            float d = length(n + p - f);
            if (d < minDist) {
                minDist2 = minDist;
                minDist = d;
                minP = i + n + p;
            } else if (d < minDist2) {
                minDist2 = d;
            }
        }
    }

    float edge = minDist2 - minDist;
    float h = hash22(minP).x * 0.5 + 0.5;

    vec3 col = vec3(0.2 + 0.8 * h, 0.1 + 0.4 * h, 0.5 + 0.5 * (1.0 - h));
    col *= 0.6 + 0.4 * minDist;
    col = mix(col, vec3(0.8, 1.0, 0.9), 1.0 - smoothstep(0.0, 0.05, edge));

    gl_FragColor = vec4(col, 1.0);
}`,
  },
  {
    id: 'starfield',
    name: 'Starfield',
    description: 'Warp-speed starfield tunnel with nebula glow',
    category: 'effect',
    accentColor: '#f59e0b',
    source: `${HEADER}
float hash(float n) {
    return fract(sin(n) * 43758.5453123);
}

void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    vec3 col = vec3(0.0);

    float speed = u_time * 0.5;

    for (int i = 0; i < 80; i++) {
        float fi = float(i);
        float z = fract(hash(fi) + speed);
        float px = (hash(fi * 2.0 + 1.0) - 0.5) / z;
        float py = (hash(fi * 3.0 + 2.0) - 0.5) / z;

        vec2 p = vec2(px, py) * 0.5 + 0.5;
        float size = (1.0 - z) * 0.003;
        float brightness = (1.0 - z) * (1.0 - z);

        float d = length(uv - p);
        col += brightness * smoothstep(size, 0.0, d) * vec3(0.8, 0.9, 1.0);
    }

    float nebula = 0.0;
    for (int j = 0; j < 3; j++) {
        float fj = float(j);
        vec2 center = vec2(hash(fj * 7.0), hash(fj * 11.0));
        nebula += 0.03 * exp(-length(uv - center) * 5.0);
    }
    col += vec3(nebula * 0.2, nebula * 0.05, nebula * 0.4);

    gl_FragColor = vec4(col, 1.0);
}`,
  },
  {
    id: 'fire',
    name: 'Fire',
    description: 'Procedural fire using fractal Brownian motion',
    category: 'procedural',
    accentColor: '#ef4444',
    source: `${HEADER}
float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

float fbm(vec2 p) {
    float v = 0.0;
    v += 0.5000 * noise(p); p *= 2.0;
    v += 0.2500 * noise(p); p *= 2.0;
    v += 0.1250 * noise(p); p *= 2.0;
    v += 0.0625 * noise(p);
    return v;
}

void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    uv.x = uv.x * 2.0 - 1.0;

    float t = u_time * 0.8;
    vec2 q = vec2(fbm(uv + t * 0.5), fbm(uv + vec2(1.0)));
    vec2 r = vec2(fbm(uv + q + vec2(1.7, 9.2) + t * 0.15),
                  fbm(uv + q + vec2(8.3, 2.8) + t * 0.126));
    float f = fbm(uv + r);

    float flame = clamp((f - uv.y * 0.6) * 2.5, 0.0, 1.0);

    vec3 col = mix(vec3(0.0), vec3(1.0, 0.6, 0.0), flame);
    col = mix(col, vec3(1.0, 0.2, 0.0), clamp(flame * 1.5 - 0.3, 0.0, 1.0));
    col = mix(col, vec3(1.0, 1.0, 0.8), clamp(flame * 2.0 - 1.0, 0.0, 1.0));

    gl_FragColor = vec4(col, 1.0);
}`,
  },
  {
    id: 'ocean',
    name: 'Ocean',
    description: 'Realistic ocean waves with sky and sun reflection',
    category: 'effect',
    accentColor: '#3b82f6',
    source: `${HEADER}
void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    float t = u_time;

    float wave = 0.0;
    wave += 0.05 * sin(uv.x * 8.0 + t * 1.2);
    wave += 0.03 * sin(uv.x * 13.0 - t * 0.9);
    wave += 0.02 * sin(uv.x * 20.0 + t * 1.5);
    wave += 0.015 * sin(uv.x * 30.0 - t * 2.1);

    float waterLine = 0.5 + wave;
    vec3 sky = mix(vec3(0.4, 0.6, 0.9), vec3(0.85, 0.95, 1.0), uv.y);
    vec3 deepWater = vec3(0.0, 0.05, 0.2);
    vec3 shallowWater = vec3(0.0, 0.3, 0.6);
    float waterDepth = clamp((waterLine - uv.y) * 20.0, 0.0, 1.0);
    vec3 water = mix(shallowWater, deepWater, waterDepth);

    float foam = exp(-abs(uv.y - waterLine) * 60.0);
    water = mix(water, vec3(1.0), foam * 0.8);

    float highlight = 0.5 + 0.5 * sin(uv.x * 25.0 - t * 3.0 + uv.y * 5.0);
    highlight *= smoothstep(0.0, 0.1, waterLine - uv.y);
    highlight *= 1.0 - smoothstep(0.0, 0.3, waterLine - uv.y);
    water += highlight * 0.15;

    vec3 col = uv.y < waterLine ? water : sky;

    vec2 sunPos = vec2(0.7 + u_mouse.x * 0.3, 0.75);
    float sunDist = length(uv - sunPos);
    if (uv.y >= waterLine) col += vec3(1.0, 0.95, 0.8) * exp(-sunDist * 8.0);

    vec2 reflUV = vec2(uv.x, waterLine - (uv.y - waterLine));
    float reflSunDist = length(reflUV - sunPos);
    if (uv.y < waterLine) col += 0.3 * vec3(1.0, 0.9, 0.7) * exp(-reflSunDist * 8.0);

    gl_FragColor = vec4(col, 1.0);
}`,
  },
  {
    id: 'aurora',
    name: 'Aurora',
    description: 'Northern lights with star-filled sky',
    category: 'effect',
    accentColor: '#34d399',
    source: `${HEADER}
float hash(float n) { return fract(sin(n) * 43758.5453); }

float noise1d(float x) {
    float i = floor(x);
    float f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(hash(i), hash(i + 1.0), f);
}

void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    float t = u_time * 0.3;
    vec3 col = vec3(0.0);

    for (int i = 0; i < 30; i++) {
        float fi = float(i);
        vec2 sp = vec2(hash(fi * 3.7), hash(fi * 5.1) * 0.55 + 0.45);
        float twinkle = 0.6 + 0.4 * sin(t * 10.0 + fi);
        col += twinkle * 0.002 / (0.001 + dot(uv - sp, uv - sp));
    }
    col *= vec3(0.8, 0.9, 1.0);

    for (int i = 0; i < 5; i++) {
        float fi = float(i);
        float xOff = fi * 0.2 + 0.1;
        float waveX = noise1d(uv.x * 2.0 + xOff + t * (0.5 + fi * 0.1));
        float curtainY = 0.5 + 0.2 * waveX + fi * 0.04;
        float height = 0.15 + 0.05 * noise1d(uv.x * 3.0 + fi + t * 0.3);
        float mask = exp(-pow((uv.y - curtainY) / height, 2.0));

        float hue = 0.3 + fi * 0.07 + 0.05 * sin(t + fi);
        vec3 aCol;
        aCol.r = 0.2 * sin(hue * 6.28);
        aCol.g = 0.7 + 0.3 * sin(hue * 6.28 + 2.094);
        aCol.b = 0.4 + 0.4 * sin(hue * 6.28 + 4.189);
        col += mask * 0.25 * aCol;
    }

    col += mix(vec3(0.0), vec3(0.0, 0.02, 0.08), uv.y);
    float ground = smoothstep(0.05, 0.1, uv.y);
    col *= ground;
    col += (1.0 - ground) * vec3(0.01, 0.01, 0.02);

    gl_FragColor = vec4(col, 1.0);
}`,
  },
  {
    id: 'kaleidoscope',
    name: 'Kaleidoscope',
    description: 'Rotating symmetrical kaleidoscope pattern',
    category: 'effect',
    accentColor: '#f97316',
    source: `${HEADER}
const float PI = 3.14159265;

void main() {
    vec2 uv = (gl_FragCoord.xy - u_resolution.xy * 0.5) / min(u_resolution.x, u_resolution.y);

    float r = length(uv);
    float a = atan(uv.y, uv.x);
    float segments = 6.0;

    a = mod(a + u_time * 0.1, PI / segments * 2.0);
    a = abs(a - PI / segments);

    vec2 p = vec2(cos(a), sin(a)) * r;
    p += u_time * 0.05;

    float v = 0.0;
    v += sin(p.x * 10.0 + sin(p.y * 8.0 + u_time));
    v += sin(p.y * 10.0 + sin(p.x * 8.0 - u_time * 0.7));
    v += sin((p.x + p.y) * 7.0 + u_time * 0.5);
    v += 0.5 * sin(r * 15.0 - u_time * 2.0);

    vec3 col;
    col.r = 0.5 + 0.5 * sin(v + u_time * 0.2);
    col.g = 0.5 + 0.5 * sin(v + u_time * 0.2 + 2.094);
    col.b = 0.5 + 0.5 * sin(v + u_time * 0.2 + 4.189);
    col *= 1.0 - r * 0.5;

    gl_FragColor = vec4(col, 1.0);
}`,
  },
  {
    id: 'tunnel',
    name: 'Tunnel',
    description: 'Infinite neon tunnel fly-through',
    category: 'procedural',
    accentColor: '#a78bfa',
    source: `${HEADER}
float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
    vec2 uv = (gl_FragCoord.xy - u_resolution.xy * 0.5) / u_resolution.y;

    float r = length(uv);
    float a = atan(uv.y, uv.x);

    float z = 1.0 / (r + 0.001);
    float tunnelX = a / (3.14159 * 2.0);
    float tunnelY = z + u_time * 0.5;

    vec2 tile = vec2(fract(tunnelX * 8.0), fract(tunnelY * 4.0));
    vec2 tilei = vec2(floor(tunnelX * 8.0), floor(tunnelY * 4.0));

    float bri = hash(tilei);
    float gx = step(0.05, tile.x) * step(tile.x, 0.95);
    float gy = step(0.05, tile.y) * step(tile.y, 0.95);
    float grid = gx * gy;

    float depth = clamp(1.0 - r * 1.5, 0.0, 1.0);
    vec3 tileColor = mix(vec3(0.0, 0.4, 0.9), vec3(0.9, 0.0, 0.9), bri);

    vec3 col = tileColor * grid * depth;
    col += (1.0 - grid) * vec3(0.02) * depth;
    col += vec3(0.3, 0.5, 1.0) * exp(-r * 3.0) * 0.5;

    gl_FragColor = vec4(col, 1.0);
}`,
  },
  {
    id: 'neon-grid',
    name: 'Neon Grid',
    description: 'Pulsing neon grid with wave propagation',
    category: 'effect',
    accentColor: '#22d3ee',
    source: `${HEADER}
void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    uv -= 0.5;
    uv.x *= u_resolution.x / u_resolution.y;

    vec3 col = vec3(0.0);
    float cellSize = 0.1;

    vec2 grid = fract(uv / cellSize + 0.5) - 0.5;
    vec2 gridId = floor(uv / cellSize + 0.5);

    float dist = length(gridId);
    float delay = dist * 0.3;
    float pulse = 0.5 + 0.5 * sin(u_time * 2.0 - delay);

    float h = smoothstep(0.04, 0.0, abs(grid.y));
    float v = smoothstep(0.04, 0.0, abs(grid.x));
    float gridLine = max(h, v);

    float angle = atan(gridId.y, gridId.x);
    vec3 lineColor;
    lineColor.r = 0.5 + 0.5 * sin(angle + u_time);
    lineColor.g = 0.5 + 0.5 * sin(angle + u_time + 2.094);
    lineColor.b = 0.5 + 0.5 * sin(angle + u_time + 4.189);

    col += lineColor * gridLine * pulse;
    float dotSize = 0.08;
    col += lineColor * smoothstep(dotSize, 0.0, length(grid)) * (0.5 + 0.5 * pulse);
    col += col * col * 2.0;

    float vignette = 1.0 - length(uv) * 1.2;
    col *= max(vignette, 0.0);

    gl_FragColor = vec4(col, 1.0);
}`,
  },
  {
    id: 'raymarching',
    name: 'Raymarching',
    description: 'Raymarched rotating torus and sphere with lighting',
    category: 'raymarching',
    accentColor: '#f59e0b',
    source: `${HEADER}
float sdSphere(vec3 p, float r) { return length(p) - r; }

float sdTorus(vec3 p, vec2 t) {
    vec2 q = vec2(length(p.xz) - t.x, p.y);
    return length(q) - t.y;
}

float map(vec3 p) {
    float t = u_time * 0.5;
    float c = cos(t), s = sin(t);
    mat2 ry = mat2(c, -s, s, c);
    vec3 q = vec3(ry * p.xz, p.y).xzy;
    c = cos(t * 0.7); s = sin(t * 0.7);
    mat2 rx = mat2(c, -s, s, c);
    q = vec3(q.x, (rx * q.yz));
    return min(sdSphere(q, 0.45), sdTorus(q, vec2(0.7, 0.15)));
}

vec3 calcNormal(vec3 p) {
    const float h = 0.001;
    return normalize(vec3(
        map(p + vec3(h,0,0)) - map(p - vec3(h,0,0)),
        map(p + vec3(0,h,0)) - map(p - vec3(0,h,0)),
        map(p + vec3(0,0,h)) - map(p - vec3(0,0,h))
    ));
}

void main() {
    vec2 uv = (gl_FragCoord.xy - u_resolution.xy * 0.5) / u_resolution.y;
    vec3 ro = vec3(0.0, 0.0, 2.5);
    vec3 rd = normalize(vec3(uv, -1.5));
    vec3 col = vec3(0.04, 0.04, 0.08);
    float t = 0.0;

    for (int i = 0; i < 80; i++) {
        float d = map(ro + rd * t);
        if (d < 0.001 || t > 10.0) break;
        t += d;
    }

    if (t < 10.0) {
        vec3 p = ro + rd * t;
        vec3 n = calcNormal(p);
        vec3 ld = normalize(vec3(1.0, 2.0, 3.0));
        float diff = max(dot(n, ld), 0.0);
        float spec = pow(max(dot(reflect(-ld, n), -rd), 0.0), 32.0);
        vec3 baseCol = vec3(0.5 + 0.5 * n.x, 0.3 + 0.3 * n.y, 0.7 + 0.3 * n.z);
        col = baseCol * (diff + 0.1) + vec3(1.0) * spec * 0.5;
    }

    col = pow(max(col, 0.0), vec3(0.4545));
    gl_FragColor = vec4(col, 1.0);
}`,
  },
];

export function getPresetById(id: string): ShaderPreset | undefined {
  return PRESETS.find(p => p.id === id);
}

export const DEFAULT_SOURCE = PRESETS[0].source;
