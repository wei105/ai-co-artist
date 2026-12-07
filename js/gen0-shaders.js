/**
 * AI Co-Artist — Generation 0 Seed Population (6 Multi-Genre Audio-Reactive Fragment Shaders)
 * Designed to cover diverse musical genres:
 *   #01 金箔水墨韻 (Ink & Gold Symphony)    — Classical / Piano / Traditional / Acoustic
 *   #02 普普糖果泡泡 (Pop-Art Candy Bounce) — Cartoon / Anime / Chiptune / Upbeat Pop
 *   #03 粒子星雲 (Particle Nebula)          — Ambient / Cinematic / Dreamy (Kept)
 *   #04 霓虹隧道 (Neon Tunnel)              — Electronic / EDM / Synthwave (Kept)
 *   #05 暖陽日落海 (Sunset Lo-Fi Horizon)   — Jazz / Lo-Fi / Chill / Ballad
 *   #06 巴洛克彩繪玻璃 (Baroque Stained Glass) — Orchestral / Opera / Epic / Choral
 *
 * Strictly compliant with WebGL 1.0 (GLSL ES 1.00) with fixed uniforms:
 *   - uniform float iTime;
 *   - uniform vec2 iResolution;
 *   - uniform float u_audio;
 */
(function () {
  "use strict";

  window.AICoArtist = window.AICoArtist || {};

  const GEN0_SHADERS = [
    // =========================================================================
    // #01 金箔水墨韻 (Ink & Gold Symphony) — Classical / Piano / Traditional
    // =========================================================================
    {
      id: "gen0-01",
      slotLabel: "#01",
      generation: 0,
      name: "金箔水墨韻",
      subtitle: "Ink & Gold Symphony",
      slug: "ink-gold-symphony",
      tags: ["classical", "ink"],
      isElite: false,
      parentIds: [],
      fragmentSource: `precision highp float;
uniform float iTime;
uniform vec2 iResolution;
uniform float u_audio;

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.5);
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
  for (int i = 0; i < 4; i++) {
    v += amp * noise(p);
    p = p * 2.05 + vec2(1.9, 3.3);
    amp *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);
  float t = iTime * 0.25;

  // Warm rice-paper parchment backdrop with subtle fibrous paper grain
  float paperGrain = fbm(uv * 16.0) * 0.05;
  vec3 ricePaper = vec3(0.95, 0.91, 0.84) - paperGrain;
  vec3 warmWash = vec3(0.92, 0.85, 0.74);
  vec3 col = mix(ricePaper, warmWash, smoothstep(-0.5, 0.55, uv.y));

  // Soft vermilion / sunlit moon disc behind distant misty mountains
  vec2 sunPos = vec2(0.28, 0.22 + audio * 0.04);
  float sunDist = length(uv - sunPos);
  float sunRadius = 0.14 + audio * 0.035;
  float sunMask = smoothstep(sunRadius + 0.015, sunRadius - 0.01, sunDist);
  vec3 sunCol = mix(vec3(0.88, 0.36, 0.24), vec3(0.98, 0.72, 0.28), audio * 0.65);
  col = mix(col, sunCol, sunMask * 0.82);

  // Subtle concentric watercolor sound ripples radiating from the sun
  float ripple = sin(sunDist * 28.0 - iTime * 3.0) * exp(-sunDist * 3.5);
  col += vec3(0.14, 0.09, 0.02) * max(ripple, 0.0) * (0.25 + audio * 0.9);

  // 4 Layered Traditional Ink-Wash Mountain Ranges (Distant -> Foreground)
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float speed = 0.08 + fi * 0.045;
    float baseLine = 0.14 - fi * 0.145;
    float ridge = fbm(vec2(uv.x * (1.8 + fi * 0.75) + t * speed + fi * 5.2, fi * 2.1));
    float height = baseLine + ridge * (0.26 - fi * 0.025) + audio * 0.035 * sin(uv.x * 3.0 + fi);

    float mtnMask = smoothstep(height + 0.012, height - 0.008, uv.y);
    float mistFade = smoothstep(height - 0.22, height + 0.01, uv.y);

    // Indigo-charcoal ink palette deepening toward foreground
    vec3 inkCol = mix(vec3(0.46, 0.52, 0.56), vec3(0.10, 0.13, 0.18), fi / 3.0);
    // Mist between mountain layers
    vec3 layerCol = mix(ricePaper * 0.96, inkCol, 0.38 + 0.62 * mistFade);
    col = mix(col, layerCol, mtnMask * (0.58 + fi * 0.13));

    // Delicate shimmering gold-leaf ridge highlight reacting to music
    float goldEdge = smoothstep(0.018, 0.0, abs(uv.y - height));
    col += goldEdge * vec3(0.95, 0.76, 0.28) * (0.18 + audio * 0.85);
  }

  // Flowing golden silk ribbon gliding across the ink landscape
  float ribbonY = -0.05 + 0.16 * sin(uv.x * 3.2 - iTime * 0.85) + 0.06 * cos(uv.x * 6.5 + iTime * 1.2);
  float ribbonDist = abs(uv.y - ribbonY);
  float silk = (0.006 + audio * 0.012) / (ribbonDist + 0.008);
  col += silk * vec3(0.96, 0.76, 0.25) * (0.32 + audio * 0.55);

  // Drifting golden firefly / sakura-gold motes
  vec2 gUv = uv * 6.5 + vec2(-t * 0.8, -t * 0.45);
  vec2 gId = floor(gUv);
  vec2 gF = fract(gUv) - 0.5;
  float rnd = hash21(gId);
  vec2 motePos = 0.3 * vec2(sin(iTime + rnd * 12.0), cos(iTime * 0.8 + rnd * 9.0));
  float mote = smoothstep(0.08 + audio * 0.06, 0.0, length(gF - motePos));
  col += mote * vec3(1.0, 0.82, 0.34) * step(0.55, rnd) * (0.55 + audio * 0.85);

  // Soft scroll vignette
  col *= 1.0 - 0.12 * dot(uv, uv);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`
    },

    // =========================================================================
    // #02 普普糖果泡泡 (Pop-Art Candy Bounce) — Cartoon / Anime / Upbeat Pop
    // =========================================================================
    {
      id: "gen0-02",
      slotLabel: "#02",
      generation: 0,
      name: "普普糖果泡泡",
      subtitle: "Pop-Art Candy Bounce",
      slug: "pop-art-candy-bounce",
      tags: ["cartoon", "pop"],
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

// 5-Pointed Cartoon Star SDF
float sdStar5(vec2 p, float r, float rf) {
  const vec2 k1 = vec2(0.809016994375, -0.587785252292);
  const vec2 k2 = vec2(-k1.x, k1.y);
  p.x = abs(p.x);
  p -= 2.0 * max(dot(k1, p), 0.0) * k1;
  p -= 2.0 * max(dot(k2, p), 0.0) * k2;
  p.x = abs(p.x);
  p.y -= r;
  vec2 ba = rf * vec2(-k1.y, k1.x) - vec2(0.0, 1.0);
  float h = clamp(dot(p, ba) / dot(ba, ba), 0.0, r);
  return length(p - ba * h) * sign(p.y * ba.x - p.x * ba.y);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);

  // 1. Cheerful Rotating Pop-Art Comic Sunburst Backdrop
  float angle = atan(uv.y, uv.x);
  float r = length(uv);
  float rays = smoothstep(-0.08, 0.08, sin(angle * 10.0 + iTime * 0.9 + audio * 0.5));
  vec3 skyMint = vec3(0.42, 0.88, 0.96);
  vec3 skyButter = vec3(1.0, 0.94, 0.62);
  vec3 bgA = mix(skyMint, vec3(1.0, 0.62, 0.82), audio * 0.55);
  vec3 bgB = mix(skyButter, vec3(0.68, 0.96, 0.78), 0.5 + 0.5 * sin(iTime * 0.5));
  vec3 col = mix(bgA, bgB, rays);

  // Comic Halftone Polka-Dot Overlay
  vec2 dotGrid = fract(uv * 13.0) - 0.5;
  float dotRadius = 0.14 + 0.10 * sin(r * 6.0 - iTime * 3.0) + audio * 0.08;
  float halftone = smoothstep(dotRadius + 0.03, dotRadius - 0.03, length(dotGrid));
  col = mix(col, col * 1.12 + vec3(0.08), halftone * 0.25);

  vec3 inkOutline = vec3(0.12, 0.10, 0.22);

  // 2. Bouncing Cel-Shaded Candy Bubbles orbiting around center
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float orbitAng = fi * 1.0471975 + iTime * 0.75;
    float orbitR = 0.34 + 0.06 * sin(iTime * 2.2 + fi * 1.7) + audio * 0.09;
    vec2 bPos = orbitR * vec2(cos(orbitAng), sin(orbitAng));

    // Cartoon squash & stretch on beat
    vec2 bp = uv - bPos;
    float squash = 1.0 + audio * 0.24 * sin(iTime * 7.0 + fi);
    bp.x *= squash;
    bp.y /= squash;

    float bRad = 0.072 + 0.015 * sin(fi * 2.1 + iTime * 2.0) + audio * 0.025;
    float dB = length(bp) - bRad;

    vec3 candyCol = 0.62 + 0.36 * cos(6.28318 * (fi / 6.0 + iTime * 0.08 + vec3(0.0, 0.33, 0.67)));
    // Glossy specular cartoon highlight dot
    float gloss = smoothstep(0.024, 0.012, length(bp - vec2(-bRad * 0.34, bRad * 0.34)));
    vec3 fillCol = mix(candyCol, vec3(1.0), gloss * 0.85);

    float fillMask = smoothstep(0.005, -0.005, dB);
    float outlineMask = smoothstep(0.014, 0.006, abs(dB));
    col = mix(col, fillCol, fillMask);
    col = mix(col, inkOutline, outlineMask);
  }

  // 3. Center Bouncing Cel-Shaded Cartoon Star with Bold Comic Outline
  float bounce = 1.0 + audio * 0.38 + 0.06 * sin(iTime * 4.0);
  vec2 sp = rot(sin(iTime * 1.8) * 0.35 + audio * 0.3) * uv / bounce;
  float dStar = sdStar5(sp, 0.19, 0.48);

  // Drop shadow for crisp 2D cartoon sticker pop
  float dShadow = sdStar5(sp - vec2(0.025, -0.028), 0.19, 0.48);
  col = mix(col, inkOutline, smoothstep(0.012, -0.008, dShadow) * 0.28);

  vec3 starYellow = mix(vec3(1.0, 0.84, 0.18), vec3(1.0, 0.42, 0.64), audio * 0.65);
  float starHighlight = smoothstep(0.05, -0.05, sp.y - 0.02);
  vec3 starFill = mix(starYellow * 0.92, starYellow + vec3(0.14, 0.12, 0.08), starHighlight);

  col = mix(col, starFill, smoothstep(0.005, -0.005, dStar));
  col = mix(col, inkOutline, smoothstep(0.015, 0.006, abs(dStar)));

  // Cute kawaii eyes on the center bouncing star!
  float eyeL = length(sp - vec2(-0.045, 0.015)) - 0.016;
  float eyeR = length(sp - vec2(0.045, 0.015)) - 0.016;
  float blushL = length((sp - vec2(-0.072, -0.015)) * vec2(1.0, 1.5)) - 0.018;
  float blushR = length((sp - vec2(0.072, -0.015)) * vec2(1.0, 1.5)) - 0.018;
  col = mix(col, vec3(1.0, 0.42, 0.56), smoothstep(0.006, -0.004, min(blushL, blushR)) * 0.7);
  col = mix(col, inkOutline, smoothstep(0.004, -0.004, min(eyeL, eyeR)));

  // Tiny white eye sparkle
  float sparkL = length(sp - vec2(-0.050, 0.021)) - 0.005;
  float sparkR = length(sp - vec2(0.040, 0.021)) - 0.005;
  col = mix(col, vec3(1.0), smoothstep(0.003, -0.002, min(sparkL, sparkR)));

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`
    },

    // =========================================================================
    // #03 粒子星雲 (Particle Nebula) — Ambient / Cinematic (KEPT)
    // =========================================================================
    {
      id: "gen0-03",
      slotLabel: "#03",
      generation: 0,
      name: "粒子星雲",
      subtitle: "Particle Nebula",
      slug: "particle-nebula",
      tags: ["particle", "ambient"],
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
    // #04 霓虹隧道 (Neon Tunnel) — Electronic / EDM / Synthwave (KEPT)
    // =========================================================================
    {
      id: "gen0-04",
      slotLabel: "#04",
      generation: 0,
      name: "霓虹隧道",
      subtitle: "Neon Tunnel",
      slug: "neon-tunnel",
      tags: ["tunnel", "electronic"],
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
    // #05 暖陽日落海 (Sunset Lo-Fi Horizon) — Jazz / Lo-Fi / Chill / Ballad
    // =========================================================================
    {
      id: "gen0-05",
      slotLabel: "#05",
      generation: 0,
      name: "暖陽日落海",
      subtitle: "Sunset Lo-Fi Horizon",
      slug: "sunset-lofi-horizon",
      tags: ["lofi", "sunset"],
      isElite: false,
      parentIds: [],
      fragmentSource: `precision highp float;
uniform float iTime;
uniform vec2 iResolution;
uniform float u_audio;

float hash21(vec2 p) {
  p = fract(p * vec2(233.34, 851.73));
  p += dot(p, p + 23.45);
  return fract(p.x * p.y);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);

  float horizon = -0.06;

  // Warm Golden-Hour Sky Gradient (Twilight Plum -> Coral Peach -> Warm Amber)
  float skyT = clamp((uv.y - horizon) / 0.62, 0.0, 1.0);
  vec3 skyBottom = mix(vec3(1.0, 0.68, 0.38), vec3(1.0, 0.52, 0.42), audio * 0.45);
  vec3 skyMid = vec3(0.86, 0.40, 0.48);
  vec3 skyTop = vec3(0.18, 0.14, 0.34);

  vec3 skyCol = mix(skyBottom, skyMid, smoothstep(0.0, 0.48, skyT));
  skyCol = mix(skyCol, skyTop, smoothstep(0.42, 1.0, skyT));

  // Soft Drifting Golden-Hour Clouds
  float cloudWave = sin(uv.x * 3.8 + iTime * 0.18) * cos(uv.y * 9.0 - iTime * 0.12);
  float cloudBand = smoothstep(0.15, 0.55, cloudWave) * smoothstep(0.02, 0.25, skyT) * smoothstep(0.85, 0.3, skyT);
  skyCol += cloudBand * vec3(0.28, 0.15, 0.12) * (0.55 + audio * 0.5);

  // Large Warm Sunset Sun with Stylized Lo-Fi Horizontal Slices
  vec2 sunCenter = vec2(0.0, 0.16 + audio * 0.025);
  float sunR = 0.21 + audio * 0.04;
  float dSun = length(uv - sunCenter);
  float sunDisc = smoothstep(sunR + 0.008, sunR - 0.008, dSun);

  // Gentle warm slice bars near the bottom half of the sun
  float sliceZone = smoothstep(0.22, -0.02, uv.y);
  float slices = smoothstep(0.18, 0.28, fract((uv.y - horizon) * 18.0 - iTime * 0.35));
  float sunShape = sunDisc * mix(1.0, slices, sliceZone * 0.65);

  vec3 sunGrad = mix(vec3(1.0, 0.36, 0.32), vec3(1.0, 0.92, 0.54), clamp((uv.y - horizon) / 0.36, 0.0, 1.0));
  skyCol = mix(skyCol, sunGrad, sunShape);

  // Warm atmospheric sun halo
  float halo = (0.06 + audio * 0.07) / (dSun + 0.18);
  skyCol += halo * vec3(1.0, 0.58, 0.28) * 0.45;

  // Calm Twilight Ocean Reflection below the horizon
  vec3 col = skyCol;
  if (uv.y < horizon) {
    float depth = max(horizon - uv.y, 0.002);
    float persp = 0.14 / depth;

    // Shimmering horizontal water waves reacting gently to u_audio
    float waveX = sin(uv.x * 16.0 + persp * 2.4 + iTime * 1.9) * (0.014 + audio * 0.024);
    float shimmer = 0.5 + 0.5 * sin(persp * 6.5 - iTime * 2.8 + sin(uv.x * 12.0) * 1.5);

    vec3 seaBase = mix(vec3(0.45, 0.22, 0.36), vec3(0.11, 0.10, 0.22), smoothstep(0.0, 0.42, depth));
    // Golden sun reflection column across the water
    float colWidth = 0.16 + depth * 0.55 + audio * 0.08;
    float sunPath = exp(-pow(max(abs(uv.x + waveX) / colWidth, 0.0001), 2.2));
    float sparkle = smoothstep(0.35, 0.92, shimmer) * sunPath;

    vec3 reflectCol = mix(vec3(1.0, 0.56, 0.28), vec3(1.0, 0.92, 0.62), shimmer);
    col = seaBase + reflectCol * sparkle * (0.75 + audio * 0.95);
    col += sunPath * vec3(0.32, 0.14, 0.10) * 0.55;
  }

  // Horizon golden rim glow
  float horizonGlow = exp(-abs(uv.y - horizon) * 28.0);
  col += horizonGlow * vec3(1.0, 0.72, 0.42) * (0.35 + audio * 0.55);

  // Warm floating Lo-Fi bokeh lights
  vec2 bUv = uv * 5.0 + vec2(0.0, -iTime * 0.16);
  vec2 bId = floor(bUv);
  vec2 bGv = fract(bUv) - 0.5;
  float h = hash21(bId);
  vec2 bOff = 0.3 * vec2(sin(iTime * 0.8 + h * 10.0), cos(iTime * 0.6 + h * 8.0));
  float bokeh = smoothstep(0.11 + audio * 0.06, 0.04, length(bGv - bOff));
  col += bokeh * step(0.65, h) * vec3(1.0, 0.84, 0.55) * (0.28 + audio * 0.45);

  col = 1.0 - exp(-col * 1.15);
  gl_FragColor = vec4(col, 1.0);
}`
    },

    // =========================================================================
    // #06 巴洛克彩繪玻璃 (Baroque Stained Glass) — Orchestral / Opera / Epic
    // =========================================================================
    {
      id: "gen0-06",
      slotLabel: "#06",
      generation: 0,
      name: "巴洛克彩繪玻璃",
      subtitle: "Baroque Stained Glass",
      slug: "baroque-stained-glass",
      tags: ["classical", "stainedglass"],
      isElite: false,
      parentIds: [],
      fragmentSource: `precision highp float;
uniform float iTime;
uniform vec2 iResolution;
uniform float u_audio;

vec3 jewelPalette(float idx, float audio) {
  vec3 ruby     = vec3(0.88, 0.14, 0.26);
  vec3 sapphire = vec3(0.14, 0.42, 0.92);
  vec3 emerald  = vec3(0.12, 0.72, 0.48);
  vec3 amber    = vec3(0.98, 0.72, 0.16);
  vec3 amethyst = vec3(0.58, 0.22, 0.86);

  float m = mod(idx, 5.0);
  vec3 c = ruby;
  if (m < 1.0) c = mix(ruby, amber, audio * 0.4);
  else if (m < 2.0) c = mix(sapphire, vec3(0.22, 0.82, 0.96), audio * 0.35);
  else if (m < 3.0) c = mix(amber, vec3(1.0, 0.92, 0.52), audio * 0.45);
  else if (m < 4.0) c = mix(emerald, amber, audio * 0.3);
  else c = mix(amethyst, ruby, audio * 0.4);
  return c;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);

  float r = length(uv);
  float a = atan(uv.y, uv.x);

  // Cathedral Rose Window 12-Fold Symmetry with gentle majestic rotation
  float rotA = a + iTime * 0.09;
  float sectors = 12.0;
  float sectorSize = 6.2831853 / sectors;
  float sectorIdx = floor((rotA + 3.14159265) / sectorSize);
  float localA = mod(rotA + 3.14159265, sectorSize) - 0.5 * sectorSize;

  // Radial concentric gothic arches & petal medallions
  float scaledR = r * (1.0 - audio * 0.12);
  float petalCurve = 0.045 * cos(localA * sectors);
  float ringCoord = (scaledR + petalCurve) * 5.2;
  float ringIdx = floor(ringCoord);
  float ringFrac = fract(ringCoord);

  // Gothic pointed-arch leadwork (dark stained-glass cames)
  float radialLead = abs(localA) * max(r, 0.08);
  float ringLead = min(ringFrac, 1.0 - ringFrac) / 5.2;
  float archWave = abs(scaledR - (0.24 + 0.08 * abs(sin(rotA * 6.0))));
  float outerFrame = abs(r - 0.48);

  float leadDist = min(min(radialLead, ringLead), min(archWave * 0.75, outerFrame));
  float leadMask = smoothstep(0.011, 0.004, leadDist);

  // Jewel-toned glass fill per pane with artisanal glass texture & internal bevel glow
  float paneId = sectorIdx + ringIdx * 2.0 + floor(iTime * 0.25);
  vec3 glassCol = jewelPalette(paneId, audio);

  // Subtle cathedral glass texture (cathedral seeded glass shimmer)
  float glassGrain = 0.90 + 0.10 * sin(uv.x * 42.0 + sin(uv.y * 36.0)) * cos(uv.y * 38.0);
  glassCol *= glassGrain;

  // Inner luminous bevel glow inside each pane (brighter near center & on orchestral swells)
  float paneBevel = smoothstep(0.004, 0.032, leadDist);
  float sunbeam = 0.65 + 0.55 * cos(a * 3.0 - iTime * 0.5) * exp(-r * 1.4);
  float centerRose = (0.14 + audio * 0.26) / (r + 0.22);

  vec3 col = glassCol * (0.42 + 0.58 * paneBevel) * (sunbeam + centerRose * (0.7 + audio * 1.1));

  // Warm golden cathedral sunlight sweeping across the rose window on beat
  float godRay = pow(max(0.5 + 0.5 * cos(a * 6.0 - iTime * 0.8), 0.0001), 3.0);
  col += godRay * exp(-r * 2.2) * vec3(1.0, 0.88, 0.56) * (0.22 + audio * 0.75);

  // Dark wrought-iron & lead tracery lines
  vec3 leadColor = vec3(0.06, 0.06, 0.09);
  col = mix(col, leadColor, leadMask);

  // Soft golden halo around the dark outer rose frame
  float outerDim = smoothstep(0.56, 0.47, r);
  col *= mix(0.28, 1.0, outerDim);

  col = 1.0 - exp(-col * 1.18);
  gl_FragColor = vec4(col, 1.0);
}`
    }
  ];

  window.AICoArtist.GEN0_SHADERS = GEN0_SHADERS;
})();
