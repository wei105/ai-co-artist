/**
 * AI Co-Artist — Generation 0 Seed Population (6 Distinct Audio-Reactive Fragment Shaders)
 * Strictly compliant with WebGL 1.0 (GLSL ES 1.00) for 100% cross-GPU compilation reliability.
 * Every shader declares and actively utilizes:
 *   - uniform float iTime;
 *   - uniform vec2 iResolution;
 *   - uniform float u_audio;
 */
(function () {
  "use strict";

  window.AICoArtist = window.AICoArtist || {};

  const GEN0_SHADERS = [
    // =========================================================================
    // #01 幾何光暈 (Geometric Halo) — Sacred Geometry SDF + Chromatic Beat Glow
    // =========================================================================
    {
      id: "gen0-01",
      slotLabel: "#01",
      generation: 0,
      name: "幾何光暈",
      subtitle: "Geometric Halo",
      slug: "geometric-halo",
      isElite: false,
      parentIds: [],
      fragmentSource: `precision highp float;
uniform float iTime;
uniform vec2 iResolution;
uniform float u_audio;

mat2 rot(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}

float sdHexagon(vec2 p, float r) {
  const vec3 k = vec3(-0.866025404, 0.5, 0.577350269);
  p = abs(p);
  p -= 2.0 * min(dot(k.xy, p), 0.0) * k.xy;
  p -= vec2(clamp(p.x, -k.z * r, k.z * r), r);
  return length(p) * sign(p.y);
}

vec3 palette(float t) {
  vec3 a = vec3(0.52, 0.50, 0.62);
  vec3 b = vec3(0.48, 0.46, 0.42);
  vec3 c = vec3(1.0, 1.0, 1.0);
  vec3 d = vec3(0.02, 0.35, 0.68);
  return a + b * cos(6.2831853 * (c * t + d));
}

float sceneField(vec2 uv, float t, float audio) {
  float pulse = 1.0 + audio * 0.36;
  float r = length(uv);
  float dMin = 10.0;

  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float scale = (0.24 + fi * 0.17) * pulse;
    float dir = mod(fi, 2.0) == 0.0 ? 1.0 : -1.0;
    vec2 p1 = rot(t * (0.32 + fi * 0.11) * dir + audio * 0.45 * dir) * uv;
    vec2 p2 = rot(0.5235988) * p1;

    float h1 = abs(sdHexagon(p1, scale));
    float h2 = abs(sdHexagon(p2, scale));
    float star = min(h1, h2);
    dMin = min(dMin, star);
  }

  float shock = abs(r - mod(t * 0.42 + audio * 0.35, 1.15));
  float haloRing = abs(r - (0.46 + 0.16 * sin(t * 1.4) + audio * 0.22));
  return min(dMin, min(haloRing * 0.85, shock * 1.25));
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);

  // Beat zoom bounce & subtle chromatic dispersion
  uv *= 1.05 - audio * 0.20;
  float chroma = 0.004 + audio * 0.022;

  float dR = sceneField(uv * (1.0 - chroma), iTime, audio);
  float dG = sceneField(uv, iTime, audio);
  float dB = sceneField(uv * (1.0 + chroma), iTime, audio);

  float glowPower = 0.0075 + audio * 0.016;
  vec3 glow = vec3(
    glowPower / (dR + 0.004),
    glowPower / (dG + 0.004),
    glowPower / (dB + 0.004)
  );

  float angle = atan(uv.y, uv.x);
  vec3 tint = palette(length(uv) * 0.85 - iTime * 0.18 + audio * 0.42 + 0.18 * cos(angle * 3.0 + iTime * 0.4));

  vec3 col = glow * tint;
  // Core radial energy bloom on strong beat
  float core = (0.04 + audio * 0.11) / (length(uv) + 0.14);
  col += core * mix(vec3(0.08, 0.65, 0.95), vec3(1.0, 0.32, 0.78), audio);

  // Tone mapping & vignette
  col = 1.0 - exp(-col * (1.15 + audio * 0.45));
  col *= 1.0 - 0.26 * dot(uv, uv);
  gl_FragColor = vec4(pow(max(col, 0.0), vec3(0.92)), 1.0);
}`
    },

    // =========================================================================
    // #02 流體波紋 (Fluid Ripples) — Domain-Warped Silky Interference & Ripples
    // =========================================================================
    {
      id: "gen0-02",
      slotLabel: "#02",
      generation: 0,
      name: "流體波紋",
      subtitle: "Fluid Ripples",
      slug: "fluid-ripples",
      isElite: false,
      parentIds: [],
      fragmentSource: `precision highp float;
uniform float iTime;
uniform vec2 iResolution;
uniform float u_audio;

float fluidField(vec2 p, float t, float audio) {
  vec2 uv = p;
  float acc = 0.0;
  float amp = 1.0 + audio * 0.75;

  for (int i = 0; i < 6; i++) {
    float fi = float(i) + 1.0;
    uv += (0.34 * amp / fi) * vec2(
      sin(fi * uv.y * 1.45 + t * 0.85 + audio * 2.4),
      cos(fi * uv.x * 1.45 - t * 0.72 - audio * 1.9)
    );
    acc += sin(uv.x * 2.1 + uv.y * 1.8 + t * 0.6) / fi;
  }

  float dist = length(p);
  float beatRipple = sin(dist * (14.0 + audio * 10.0) - t * 4.2 - audio * 5.0);
  acc += beatRipple * (0.18 + audio * 0.45) / (1.0 + dist * 1.6);
  return acc;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);

  vec2 p = uv * (2.35 - audio * 0.55);
  float t = iTime * 0.9;

  // Compute height & finite-difference surface normal for liquid sheen
  float eps = 0.012;
  float h = fluidField(p, t, audio);
  float hx = fluidField(p + vec2(eps, 0.0), t, audio);
  float hy = fluidField(p + vec2(0.0, eps), t, audio);

  vec3 normal = normalize(vec3(-(hx - h) / eps * 0.16, -(hy - h) / eps * 0.16, 1.0));
  vec3 lightDir = normalize(vec3(cos(t * 0.7) * 0.6, sin(t * 0.6) * 0.6, 0.85));

  float diff = max(dot(normal, lightDir), 0.0);
  float spec = pow(max(dot(reflect(-lightDir, normal), vec3(0.0, 0.0, 1.0)), 0.0), 22.0);

  vec3 deepSea = vec3(0.02, 0.12, 0.24);
  vec3 cyanSilk = vec3(0.06, 0.76, 0.88);
  vec3 moltenGold = vec3(1.0, 0.52, 0.18);
  vec3 magentaPulse = vec3(0.92, 0.18, 0.62);

  float waveMix = 0.5 + 0.5 * sin(h * 2.4 - audio * 1.8);
  vec3 baseCol = mix(deepSea, cyanSilk, smoothstep(0.12, 0.88, waveMix));
  vec3 beatAccent = mix(moltenGold, magentaPulse, 0.5 + 0.5 * cos(h * 1.7 + t));
  baseCol = mix(baseCol, beatAccent, audio * (0.38 + 0.42 * waveMix));

  vec3 col = baseCol * (0.45 + 0.78 * diff);
  col += spec * mix(vec3(0.55, 0.95, 1.0), vec3(1.0, 0.85, 0.55), audio) * (0.65 + audio * 1.15);

  col = 1.0 - exp(-col * 1.25);
  gl_FragColor = vec4(col, 1.0);
}`
    },

    // =========================================================================
    // #03 粒子星雲 (Particle Nebula) — Multi-Layer Parallax Starfield & Gas Cloud
    // =========================================================================
    {
      id: "gen0-03",
      slotLabel: "#03",
      generation: 0,
      name: "粒子星雲",
      subtitle: "Particle Nebula",
      slug: "particle-nebula",
      isElite: false,
      parentIds: [],
      fragmentSource: `precision highp float;
uniform float iTime;
uniform vec2 iResolution;
uniform float u_audio;

mat2 rot(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 5; i++) {
    v += amp * noise(p);
    p = rot(0.6) * p * 2.03 + vec2(1.7, 3.1);
    amp *= 0.5;
  }
  return v;
}

vec3 starLayer(vec2 uv, float seed, float audio, float t) {
  vec2 gv = fract(uv) - 0.5;
  vec2 id = floor(uv);
  vec3 col = vec3(0.0);

  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 offs = vec2(float(x), float(y));
      float n = hash21(id + offs + seed);
      float size = fract(n * 345.32);

      vec2 drift = vec2(sin(t * (0.8 + n) + n * 6.28), cos(t * (0.7 + size) + n * 12.0)) * 0.34;
      vec2 dVec = gv - offs - drift;
      float d = length(dVec);

      float flareGlow = (0.0022 + audio * 0.0068) / (d * d + 0.0018);
      float rays = max(0.0, 1.0 - abs(dVec.x * dVec.y * 260.0)) * (0.35 + audio * 1.35);
      float star = (flareGlow + rays * smoothstep(0.35, 0.0, d)) * (0.35 + 0.65 * size);

      float twinkle = 0.6 + 0.4 * sin(t * 3.2 + n * 25.0 + audio * 4.5);
      vec3 starCol = 0.55 + 0.45 * cos(vec3(0.15, 0.48, 0.88) * 6.283 + n * 6.283 + audio * 1.9);
      col += star * starCol * twinkle;
    }
  }
  return col;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);
  float t = iTime * 0.45;

  uv *= rot(t * 0.14 + audio * 0.08);
  uv *= 1.0 - audio * 0.16;

  // Volumetric Nebula Cloud Backdrop
  vec2 q = uv * 2.4 + vec2(t * 0.22, -t * 0.15);
  float n1 = fbm(q);
  float n2 = fbm(q * 1.6 - vec2(n1 * 1.8) + audio * 0.45);

  vec3 nebulaA = vec3(0.07, 0.03, 0.20);
  vec3 nebulaB = vec3(0.14, 0.58, 0.92);
  vec3 nebulaC = vec3(0.95, 0.22, 0.64);

  vec3 col = mix(nebulaA, nebulaB, smoothstep(0.22, 0.78, n1));
  col = mix(col, nebulaC, smoothstep(0.35, 0.88, n2) * (0.45 + audio * 0.55));
  col *= 0.65 + audio * 0.85;

  // 3 Depth-Parallax Particle Star Layers
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float depth = fract(fi * 0.333 + iTime * 0.085);
    float scale = mix(10.5, 2.8, depth);
    float fade = depth * smoothstep(1.0, 0.82, depth);
    col += starLayer(uv * scale + fi * 11.7, fi * 19.3, audio, iTime) * fade * 0.62;
  }

  // Central Galactic Core Pulse
  float core = (0.03 + audio * 0.09) / (length(uv) + 0.18);
  col += core * vec3(0.55, 0.72, 1.0);

  col = 1.0 - exp(-col * 1.2);
  gl_FragColor = vec4(col, 1.0);
}`
    },

    // =========================================================================
    // #04 霓虹隧道 (Neon Tunnel) — Infinite Twisting Hexagonal Cyber Tunnel
    // =========================================================================
    {
      id: "gen0-04",
      slotLabel: "#04",
      generation: 0,
      name: "霓虹隧道",
      subtitle: "Neon Tunnel",
      slug: "neon-tunnel",
      isElite: false,
      parentIds: [],
      fragmentSource: `precision highp float;
uniform float iTime;
uniform vec2 iResolution;
uniform float u_audio;

vec3 neonPalette(float t) {
  return 0.52 + 0.48 * cos(6.2831853 * (t + vec3(0.00, 0.33, 0.67)));
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);

  // Subtle camera sway & beat FOV punch
  uv += 0.045 * vec2(cos(iTime * 0.9), sin(iTime * 0.7));
  uv *= 1.08 - audio * 0.28;

  float baseAngle = atan(uv.y, uv.x);
  float rawRadius = length(uv) + 0.001;

  // Hexagonal corridor profile with twist along depth
  float depthApprox = 0.38 / rawRadius;
  float twist = baseAngle + depthApprox * (0.16 + 0.06 * sin(iTime * 0.6)) + iTime * 0.35 + audio * 0.35;
  float polyShape = cos(floor(0.5 + twist / 1.0471975) * 1.0471975 - twist);
  float r = rawRadius * mix(1.0, polyShape, 0.58);

  float z = 0.45 / max(r, 0.002) + iTime * 2.2 + audio * 0.85;

  // Depth rings & longitudinal laser rails
  float ringWave = abs(fract(z * 0.85) - 0.5);
  float railWave = abs(fract(twist / 1.0471975 * 2.0) - 0.5);

  float lineThickness = 0.022 + audio * 0.048;
  float ringGlow = lineThickness / (ringWave + 0.012);
  float railGlow = (lineThickness * 0.65) / (railWave + 0.018);

  // Beat-synchronized traveling energy bands
  float pulseBand = 0.5 + 0.5 * sin(z * 1.5 - iTime * 5.0 - audio * 4.0);
  vec3 colA = neonPalette(z * 0.08 - iTime * 0.22 + audio * 0.40);
  vec3 colB = neonPalette(z * 0.08 - iTime * 0.22 + 0.42);

  vec3 col = ringGlow * colA * (0.45 + 0.85 * pulseBand);
  col += railGlow * colB * (0.38 + audio * 0.95);

  // Distance atmospheric fog & glowing horizon portal
  float fog = exp(-0.14 * max(0.0, 0.45 / max(r, 0.002)));
  col *= fog * (0.8 + audio * 0.55);

  float portal = (0.024 + audio * 0.085) / (rawRadius + 0.045);
  col += portal * mix(vec3(0.10, 0.85, 1.0), vec3(1.0, 0.22, 0.72), audio);

  col = 1.0 - exp(-col * 0.95);
  gl_FragColor = vec4(col, 1.0);
}`
    },

    // =========================================================================
    // #05 碎形波浪 (Fractal Waves) — Iterative KIFS Space-Folding Crystal Waves
    // =========================================================================
    {
      id: "gen0-05",
      slotLabel: "#05",
      generation: 0,
      name: "碎形波浪",
      subtitle: "Fractal Waves",
      slug: "fractal-waves",
      isElite: false,
      parentIds: [],
      fragmentSource: `precision highp float;
uniform float iTime;
uniform vec2 iResolution;
uniform float u_audio;

mat2 rot(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}

vec3 cosinePalette(float t) {
  vec3 a = vec3(0.50, 0.50, 0.55);
  vec3 b = vec3(0.50, 0.48, 0.45);
  vec3 c = vec3(1.00, 1.00, 1.00);
  vec3 d = vec3(0.26, 0.42, 0.68);
  return a + b * cos(6.2831853 * (c * t + d));
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);

  vec2 uv0 = uv;
  vec2 p = uv * (1.55 - audio * 0.35);
  vec3 col = vec3(0.0);

  float foldScale = 1.46 - audio * 0.20;
  float rotAngle = iTime * 0.22 + audio * 0.52;

  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    p = abs(p) * foldScale - vec2(0.58 + 0.08 * sin(iTime * 0.6 + fi), 0.48 + audio * 0.16);
    p *= rot(rotAngle + fi * 0.24);

    // Sinusoidal wave ribbon modulation
    float wave = abs(p.y + 0.22 * sin(p.x * 3.6 + iTime * 1.8 + audio * 3.2));
    float d = min(wave, abs(length(p) - 0.35));

    float glow = (0.011 + audio * 0.020) / (d + 0.008);
    vec3 tint = cosinePalette(length(uv0) * 0.75 + fi * 0.19 - iTime * 0.26 + audio * 0.48);

    col += glow * tint * pow(0.76, fi);
  }

  col = 1.0 - exp(-col * (0.62 + audio * 0.32));
  col *= 1.0 - 0.22 * dot(uv0, uv0);
  gl_FragColor = vec4(pow(max(col, 0.0), vec3(0.94)), 1.0);
}`
    },

    // =========================================================================
    // #06 電漿光環 (Plasma Ring) — Solar Corona & Harmonic Electric Arcs
    // =========================================================================
    {
      id: "gen0-06",
      slotLabel: "#06",
      generation: 0,
      name: "電漿光環",
      subtitle: "Plasma Ring",
      slug: "plasma-ring",
      isElite: false,
      parentIds: [],
      fragmentSource: `precision highp float;
uniform float iTime;
uniform vec2 iResolution;
uniform float u_audio;

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

float arcWave(float a, float t, float seed, float audio) {
  float w = 0.0;
  w += 0.50 * sin(a * 3.0 + t * 2.4 + seed);
  w += 0.28 * sin(a * 7.0 - t * 3.8 + seed * 2.1);
  w += 0.16 * cos(a * 13.0 + t * 5.6 - seed * 1.4);
  w += 0.10 * sin(a * 21.0 - t * 8.2 + audio * 6.0);
  return w * (0.028 + audio * 0.095);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);

  float r = length(uv);
  float angle = atan(uv.y, uv.x);
  float baseRadius = 0.30 + audio * 0.10 + 0.015 * sin(iTime * 2.5);

  vec3 col = vec3(0.0);

  // 4 Intertwined Harmonic Plasma Arc Filaments
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float dir = mod(fi, 2.0) == 0.0 ? 1.0 : -1.0;
    float offset = arcWave(angle, iTime * dir * (0.85 + fi * 0.18), fi * 4.17, audio);
    float arcDist = abs(r - (baseRadius + offset));

    float intensity = (0.0045 + audio * 0.011) / (arcDist + 0.0032);
    vec3 arcCool = mix(vec3(0.18, 0.42, 1.0), vec3(0.68, 0.22, 1.0), fi / 3.0);
    vec3 arcHot = mix(vec3(1.0, 0.72, 0.22), vec3(1.0, 0.25, 0.45), hash11(fi + 1.0));
    col += intensity * mix(arcCool, arcHot, audio * 0.82);
  }

  // Solar Corona Radial Streamers outside the ring
  float rays = 0.5 + 0.5 * sin(angle * 16.0 + sin(r * 12.0 - iTime * 3.5) * 2.2);
  float coronaMask = smoothstep(baseRadius - 0.04, baseRadius + 0.03, r) * exp(-4.8 * max(0.0, r - baseRadius));
  col += coronaMask * rays * (0.35 + audio * 1.45) * mix(vec3(0.15, 0.75, 1.0), vec3(1.0, 0.58, 0.18), audio);

  // Dark eclipse core interior with subtle rim glow
  float innerShadow = smoothstep(baseRadius - 0.06, baseRadius - 0.005, r);
  col *= mix(0.22, 1.0, innerShadow);

  // Superheated inner ring rim
  float coreRim = (0.006 + audio * 0.016) / (abs(r - baseRadius) + 0.012);
  col += coreRim * vec3(0.85, 0.94, 1.0) * (0.45 + audio * 0.85);

  col = 1.0 - exp(-col * 1.05);
  gl_FragColor = vec4(col, 1.0);
}`
    }
  ];

  window.AICoArtist.GEN0_SHADERS = GEN0_SHADERS;
})();
