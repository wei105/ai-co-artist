/**
 * AI Co-Artist — Offline Demo Insurance & Safe Fallback Evolution Shader Database
 *
 * Provides pre-verified GLSL ES 1.00 Fragment Shaders across multiple generations
 * (Gen 0 -> Gen 1 -> Gen 2 -> Gen 3+) with parent lineage affinity tags so both:
 *   1. Offline Demo Insurance Mode (1.5s simulated evolution, stage-safe without internet)
 *   2. Live API 5-Retry Exhaustion Safety Fallback
 * always produce lush, distinct, beat-reactive animations with zero black screens.
 */
(function () {
  "use strict";

  window.AICoArtist = window.AICoArtist || {};

  // Map Gen 0 IDs to semantic music-genre & art-medium lineages
  const LINEAGE_BY_ID = {
    "gen0-01": ["classical", "ink"],
    "gen0-02": ["cartoon", "pop"],
    "gen0-03": ["particle", "ambient"],
    "gen0-04": ["tunnel", "electronic"],
    "gen0-05": ["lofi", "sunset"],
    "gen0-06": ["classical", "stainedglass"]
  };

  const OFFLINE_EVOLUTION_SHADERS = [
    /* =======================================================================
       GENERATION 1 — Evolved Mutation & Crossover Variants (6 Shaders)
       ======================================================================= */
    {
      id: "gen1-01",
      targetGen: 1,
      name: "稜鏡萬花星陣",
      subtitle: "Prismatic Hex-Mandala",
      slug: "prismatic-hex-mandala",
      tags: ["geometric", "fractal"],
      fragmentSource: `precision highp float;
uniform float iTime;
uniform vec2 iResolution;
uniform float u_audio;

mat2 rot(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}

vec3 prismPal(float t) {
  return 0.52 + 0.48 * cos(6.2831853 * (t + vec3(0.05, 0.38, 0.72)));
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);
  vec2 uv0 = uv;

  // Kaleidoscopic 6-fold polar mirror
  float ang = atan(uv.y, uv.x);
  float rad = length(uv);
  float sector = 1.04719755;
  ang = abs(mod(ang + iTime * 0.25, sector) - 0.5 * sector);
  vec2 p = vec2(cos(ang), sin(ang)) * rad * (1.35 - audio * 0.28);

  vec3 col = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    p = abs(p) - vec2(0.20 + audio * 0.08, 0.14 + 0.04 * sin(iTime + fi));
    p *= rot(iTime * 0.30 + fi * 0.45 + audio * 0.55);

    float box = abs(max(abs(p.x), abs(p.y)) - (0.12 + 0.03 * fi));
    float ring = abs(length(p) - (0.18 + audio * 0.12));
    float d = min(box, ring);

    float glow = (0.0065 + audio * 0.015) / (d + 0.0045);
    col += glow * prismPal(rad * 1.2 + fi * 0.21 - iTime * 0.28 + audio * 0.45);
  }

  float shock = (0.012 + audio * 0.04) / (abs(rad - fract(iTime * 0.45 + audio * 0.3) * 0.95) + 0.02);
  col += shock * vec3(0.25, 0.90, 1.0) * (0.35 + audio * 0.75);

  col = 1.0 - exp(-col * 0.78);
  col *= 1.0 - 0.22 * dot(uv0, uv0);
  gl_FragColor = vec4(col, 1.0);
}`
    },

    {
      id: "gen1-02",
      targetGen: 1,
      name: "水墨飛櫻",
      subtitle: "Ink Sakura Breeze",
      slug: "ink-sakura-breeze",
      tags: ["classical", "ink", "lofi"],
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
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 41.3);
  return fract(p.x * p.y);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);

  // Soft warm parchment & pale sakura dawn wash
  vec3 topCol = vec3(0.96, 0.90, 0.91);
  vec3 botCol = vec3(0.95, 0.92, 0.85);
  vec3 col = mix(botCol, topCol, smoothstep(-0.5, 0.5, uv.y));

  // Soft sumi-e ink brush arc sweeping diagonally
  float branch = abs(uv.y - (0.18 * sin(uv.x * 2.6 + 0.6) - 0.08 + 0.04 * cos(uv.x * 6.0)));
  float inkStroke = smoothstep(0.032 + 0.01 * sin(uv.x * 8.0), 0.008, branch);
  col = mix(col, vec3(0.18, 0.16, 0.20), inkStroke * 0.72);

  // Gentle watercolor ink-blossom rings pulsing with music
  float ringD = abs(length(uv - vec2(-0.15, 0.10)) - (0.24 + audio * 0.14));
  col = mix(col, vec3(0.94, 0.62, 0.72), smoothstep(0.06, 0.0, ringD) * (0.25 + audio * 0.45));

  // Drifting Sakura Petals across 2 parallax wind layers
  for (int layer = 0; layer < 2; layer++) {
    float fl = float(layer);
    vec2 pUv = uv * (4.5 + fl * 3.0) + vec2(-iTime * (0.55 + fl * 0.25), iTime * (0.35 + fl * 0.18));
    vec2 id = floor(pUv);
    vec2 gv = fract(pUv) - 0.5;
    float rnd = hash21(id + fl * 17.3);

    vec2 petalPos = gv - 0.28 * vec2(sin(iTime * 1.4 + rnd * 10.0), cos(iTime * 1.1 + rnd * 8.0));
    petalPos *= rot(iTime * (1.2 + rnd) + rnd * 6.28);
    // Elongated teardrop sakura petal SDF
    vec2 q = petalPos * vec2(1.0, 1.85);
    float dPetal = length(q) - (0.09 + audio * 0.045) * (0.65 + 0.5 * fract(rnd * 9.1));
    float mask = smoothstep(0.015, -0.005, dPetal) * step(0.32, rnd);

    vec3 petalCol = mix(vec3(0.99, 0.72, 0.80), vec3(0.96, 0.44, 0.58), fract(rnd * 5.3) * (0.6 + audio * 0.4));
    col = mix(col, petalCol, mask * 0.9);
  }

  col *= 1.0 - 0.10 * dot(uv, uv);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`
    },

    {
      id: "gen1-03",
      targetGen: 1,
      name: "漩渦星塵海",
      subtitle: "Vortex Stardust Sea",
      slug: "vortex-stardust-sea",
      tags: ["particle", "fluid"],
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
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);

  float r = length(uv);
  float swirlAngle = -r * (4.2 + audio * 2.8) + iTime * 0.55;
  vec2 sp = rot(swirlAngle) * uv;

  // Spiral arm fluid density
  float arms = 0.5 + 0.5 * sin(atan(sp.y, sp.x) * 3.0 + r * 8.0 - iTime * 2.2);
  float ribbon = pow(max(arms, 0.0001), 2.2) * exp(-r * 1.45);

  vec3 col = mix(vec3(0.02, 0.05, 0.16), vec3(0.08, 0.72, 0.95), ribbon);
  col = mix(col, vec3(1.0, 0.36, 0.68), ribbon * audio * 0.85);

  // Orbiting stardust particles along vortex streams
  for (int k = 0; k < 3; k++) {
    float fk = float(k);
    vec2 gridUv = rot(iTime * (0.12 + fk * 0.07)) * sp * (5.5 + fk * 3.2);
    vec2 id = floor(gridUv);
    vec2 gv = fract(gridUv) - 0.5;

    float h = hash21(id + fk * 27.1);
    vec2 offset = 0.32 * vec2(sin(iTime * 1.6 + h * 12.0), cos(iTime * 1.3 + h * 9.0));
    float d = length(gv - offset);

    float spark = (0.0028 + audio * 0.0085) / (d * d + 0.0022);
    vec3 pCol = 0.55 + 0.45 * cos(6.28318 * (h + audio * 0.35 + vec3(0.0, 0.33, 0.67)));
    col += spark * pCol * (0.35 + 0.65 * arms) * 0.52;
  }

  float core = (0.045 + audio * 0.12) / (r + 0.11);
  col += core * mix(vec3(0.35, 0.82, 1.0), vec3(1.0, 0.78, 0.42), audio);

  col = 1.0 - exp(-col * 1.15);
  gl_FragColor = vec4(col, 1.0);
}`
    },

    {
      id: "gen1-04",
      targetGen: 1,
      name: "超空間幾何迴廊",
      subtitle: "Hyperspace Cyber-Gate",
      slug: "hyperspace-cyber-gate",
      tags: ["tunnel", "geometric"],
      fragmentSource: `precision highp float;
uniform float iTime;
uniform vec2 iResolution;
uniform float u_audio;

mat2 rot(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}

float sdOctagon(vec2 p, float r) {
  const vec3 k = vec3(-0.9238795325, 0.3826834323, 0.4142135623);
  p = abs(p);
  p -= 2.0 * min(dot(vec2(k.x, k.y), p), 0.0) * vec2(k.x, k.y);
  p -= 2.0 * min(dot(vec2(-k.x, k.y), p), 0.0) * vec2(-k.x, k.y);
  p -= vec2(clamp(p.x, -k.z * r, k.z * r), r);
  return length(p) * sign(p.y);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);

  uv *= 1.06 - audio * 0.24;
  vec3 col = vec3(0.0);

  // Receding perspective octagonal gates
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float z = fract(fi / 8.0 - iTime * 0.32 - audio * 0.08);
    float scale = mix(1.85, 0.06, z);
    float fade = sin(z * 3.1415926);

    vec2 p = rot(z * 1.6 + iTime * 0.35 + audio * 0.4 * sin(fi)) * uv;
    float dGate = abs(sdOctagon(p, scale));
    float dInner = abs(sdOctagon(rot(0.392699) * p, scale * (0.78 + audio * 0.14)));

    float d = min(dGate, dInner * 1.15);
    float glow = (0.0038 + audio * 0.0085) / (d + 0.0035);

    vec3 gateCol = 0.52 + 0.48 * cos(6.28318 * (z + fi * 0.09 - iTime * 0.15 + audio * 0.42 + vec3(0.0, 0.32, 0.65)));
    col += glow * gateCol * fade;
  }

  float centerBeam = (0.018 + audio * 0.065) / (length(uv) + 0.06);
  col += centerBeam * vec3(0.22, 0.88, 1.0);

  col = 1.0 - exp(-col * 0.92);
  gl_FragColor = vec4(col, 1.0);
}`
    },

    {
      id: "gen1-05",
      targetGen: 1,
      name: "漫畫彩虹雲朵",
      subtitle: "Comic Rainbow Pop",
      slug: "comic-rainbow-pop",
      tags: ["cartoon", "pop", "sunset"],
      fragmentSource: `precision highp float;
uniform float iTime;
uniform vec2 iResolution;
uniform float u_audio;

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);

  // Bright pastel cartoon sky
  vec3 col = mix(vec3(0.62, 0.92, 1.0), vec3(0.36, 0.76, 0.99), smoothstep(-0.4, 0.5, uv.y));
  vec3 ink = vec3(0.14, 0.12, 0.24);

  // Bouncing Cel-Shaded Rainbow Arches
  vec2 arcUv = uv - vec2(0.0, -0.24 + audio * 0.06);
  float r = length(arcUv);
  if (arcUv.y > -0.02) {
    float bandWidth = 0.052 + audio * 0.012;
    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      float outerR = 0.56 - fi * bandWidth;
      float innerR = outerR - bandWidth;
      float inBand = smoothstep(outerR + 0.005, outerR - 0.004, r) * smoothstep(innerR - 0.004, innerR + 0.005, r);
      vec3 rCol = 0.58 + 0.40 * cos(6.28318 * (fi * 0.16 + iTime * 0.06 + vec3(0.0, 0.33, 0.67)));
      col = mix(col, rCol, inBand);
      col = mix(col, ink, smoothstep(0.008, 0.002, abs(r - outerR)));
    }
    col = mix(col, ink, smoothstep(0.008, 0.002, abs(r - (0.56 - 5.0 * bandWidth))));
  }

  // Fluffy Bouncing Cartoon Clouds with Bold Ink Outlines
  for (int c = 0; c < 2; c++) {
    float fc = float(c);
    float side = fc == 0.0 ? -1.0 : 1.0;
    vec2 base = vec2(side * 0.34, -0.20 + 0.04 * sin(iTime * 2.5 + fc * 3.1) + audio * 0.07);
    float dCloud = length(uv - base) - (0.11 + audio * 0.02);
    dCloud = min(dCloud, length(uv - (base + vec2(-0.085, -0.025))) - 0.085);
    dCloud = min(dCloud, length(uv - (base + vec2(0.085, -0.025))) - 0.085);

    col = mix(col, vec3(1.0, 0.99, 0.97), smoothstep(0.006, -0.005, dCloud));
    col = mix(col, ink, smoothstep(0.013, 0.005, abs(dCloud)));
  }

  // Twinkling Comic Sparkles in the Sky
  vec2 sUv = uv * 6.0;
  vec2 sGv = fract(sUv) - 0.5;
  float crossStar = min(length(sGv * vec2(1.0, 4.0)), length(sGv * vec2(4.0, 1.0))) - (0.08 + audio * 0.06);
  float showSpark = step(0.15, uv.y);
  col = mix(col, vec3(1.0, 0.96, 0.45), smoothstep(0.01, -0.01, crossStar) * showSpark * 0.85);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`
    },

    {
      id: "gen1-06",
      targetGen: 1,
      name: "雙星電漿共振",
      subtitle: "Binary Plasma Resonance",
      slug: "binary-plasma-resonance",
      tags: ["plasma", "tunnel"],
      fragmentSource: `precision highp float;
uniform float iTime;
uniform vec2 iResolution;
uniform float u_audio;

float boltNoise(float x, float t, float audio) {
  float v = sin(x * 9.0 + t * 4.5) * 0.5;
  v += sin(x * 19.0 - t * 7.2) * 0.28;
  v += cos(x * 33.0 + t * 11.0 + audio * 7.0) * 0.15;
  return v * (0.035 + audio * 0.095);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);

  float orbit = 0.22 + 0.06 * sin(iTime * 1.2) + audio * 0.08;
  vec2 c1 = orbit * vec2(cos(iTime * 1.15), sin(iTime * 1.15));
  vec2 c2 = -c1;

  float rad = 0.15 + audio * 0.065;
  float a1 = atan(uv.y - c1.y, uv.x - c1.x);
  float a2 = atan(uv.y - c2.y, uv.x - c2.x);

  float r1 = abs(length(uv - c1) - (rad + boltNoise(a1, iTime, audio) * 0.55));
  float r2 = abs(length(uv - c2) - (rad + boltNoise(a2, -iTime * 1.1, audio) * 0.55));

  // Lightning bridge connecting the binary cores
  vec2 axis = normalize(c2 - c1);
  vec2 perp = vec2(-axis.y, axis.x);
  float proj = dot(uv - c1, axis);
  float bridgeLen = length(c2 - c1);
  float clampedProj = clamp(proj, 0.0, bridgeLen);
  float arcDisp = boltNoise(clampedProj * 2.8, iTime * 1.4, audio) * sin(3.1415926 * clampedProj / max(bridgeLen, 0.001));
  float dBridge = length((uv - c1) - axis * clampedProj - perp * arcDisp);

  vec3 col = vec3(0.0);
  col += ((0.008 + audio * 0.018) / (r1 + 0.005)) * mix(vec3(0.12, 0.78, 1.0), vec3(1.0, 0.65, 0.20), audio);
  col += ((0.008 + audio * 0.018) / (r2 + 0.005)) * mix(vec3(0.85, 0.22, 1.0), vec3(0.25, 1.0, 0.78), audio);
  col += ((0.005 + audio * 0.019) / (dBridge + 0.004)) * vec3(0.85, 0.92, 1.0) * (0.55 + audio * 1.25);

  // Outer resonance wave rings
  float field = sin(length(uv - c1) * 24.0 - iTime * 4.0) + sin(length(uv - c2) * 24.0 - iTime * 4.0);
  col += max(0.0, field) * 0.035 * (0.4 + audio * 1.2) * vec3(0.28, 0.52, 1.0);

  col = 1.0 - exp(-col * 0.95);
  gl_FragColor = vec4(col, 1.0);
}`
    },

    /* =======================================================================
       GENERATION 2 — Advanced Multi-Trait Hybrid Shaders (6 Shaders)
       ======================================================================= */
    {
      id: "gen2-01",
      targetGen: 2,
      name: "超維神聖陀螺儀",
      subtitle: "Hyper-Sacred Gyroscope",
      slug: "hyper-sacred-gyroscope",
      tags: ["geometric", "plasma", "tunnel"],
      fragmentSource: `precision highp float;
uniform float iTime;
uniform vec2 iResolution;
uniform float u_audio;

mat2 rot(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);

  uv *= 1.08 - audio * 0.22;
  vec3 col = vec3(0.0);

  // 6 Tilted 3D-projected gimbal energy rings
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    vec2 p = rot(iTime * (0.35 + fi * 0.09) + fi * 0.52 + audio * 0.4) * uv;
    float tilt = 0.28 + 0.72 * abs(sin(iTime * (0.6 + fi * 0.13) + fi * 1.1));
    p.y /= max(tilt, 0.14);

    float ringR = (0.18 + fi * 0.062) * (1.0 + audio * 0.24);
    float harmonic = 0.012 * audio * sin(atan(p.y, p.x) * 12.0 + iTime * 5.0);
    float d = abs(length(p) - (ringR + harmonic));

    float glow = (0.0042 + audio * 0.010) / (d + 0.0038);
    vec3 ringCol = 0.52 + 0.48 * cos(6.28318 * (fi * 0.15 - iTime * 0.22 + audio * 0.45 + vec3(0.02, 0.36, 0.68)));
    col += glow * ringCol;
  }

  // Sacred core diamond & flare
  vec2 cp = rot(-iTime * 0.9) * uv;
  float coreDiamond = abs(cp.x) + abs(cp.y) - (0.075 + audio * 0.065);
  col += ((0.009 + audio * 0.024) / (abs(coreDiamond) + 0.006)) * vec3(1.0, 0.86, 0.52);

  col = 1.0 - exp(-col * 0.85);
  gl_FragColor = vec4(col, 1.0);
}`
    },

    {
      id: "gen2-02",
      targetGen: 2,
      name: "莫內睡蓮晨霧",
      subtitle: "Monet Waterlily Mist",
      slug: "monet-waterlily-mist",
      tags: ["classical", "ink", "lofi", "sunset"],
      fragmentSource: `precision highp float;
uniform float iTime;
uniform vec2 iResolution;
uniform float u_audio;

float hash21(vec2 p) {
  p = fract(p * vec2(443.897, 441.423));
  p += dot(p, p + 19.19);
  return fract(p.x * p.y);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);
  float t = iTime * 0.45;

  // Impressionist Pond Brushstrokes (Pastel Teal, Periwinkle, Warm Rose)
  float stroke = sin(uv.x * 18.0 + sin(uv.y * 10.0 + t)) * cos(uv.y * 24.0 - t * 0.7);
  vec3 pondBlue = vec3(0.28, 0.48, 0.58);
  vec3 pondLavender = vec3(0.56, 0.52, 0.72);
  vec3 sunriseGold = vec3(0.98, 0.82, 0.56);

  vec3 col = mix(pondBlue, pondLavender, 0.5 + 0.5 * sin(uv.y * 3.0 + stroke * 0.7));
  col = mix(col, sunriseGold, smoothstep(0.1, 0.85, stroke) * (0.28 + audio * 0.42));

  // Floating Painterly Waterlily Pads & Blooming Pink Lilies
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    vec2 center = vec2(
      sin(fi * 2.1 + t * 0.25) * 0.36,
      cos(fi * 1.7 - t * 0.2) * 0.26
    );
    vec2 p = uv - center;
    float r = length(p);
    float a = atan(p.y, p.x);

    // Notched lily pad
    float padR = 0.105 + 0.012 * fi + audio * 0.025;
    float notch = smoothstep(0.18, 0.32, abs(a - fi * 1.1));
    float padMask = smoothstep(padR + 0.008, padR - 0.008, r) * notch;
    vec3 padCol = mix(vec3(0.22, 0.52, 0.36), vec3(0.42, 0.68, 0.42), r / padR);
    col = mix(col, padCol, padMask * 0.88);

    // Blooming lotus petals in center of pad
    float petalR = (0.045 + audio * 0.022) * (0.75 + 0.25 * cos(a * 7.0 + iTime));
    float flowerMask = smoothstep(petalR + 0.006, petalR - 0.006, r);
    vec3 flowerCol = mix(vec3(1.0, 0.92, 0.72), vec3(0.98, 0.66, 0.78), smoothstep(0.01, petalR, r));
    col = mix(col, flowerCol, flowerMask);
  }

  col *= 1.0 - 0.12 * dot(uv, uv);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`
    },

    {
      id: "gen2-03",
      targetGen: 2,
      name: "量子重力透鏡星雲",
      subtitle: "Quantum Lensing Nebula",
      slug: "quantum-lensing-nebula",
      tags: ["particle", "plasma", "geometric"],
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
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 43.7);
  return fract(p.x * p.y);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);

  float r = length(uv);
  float einsteinR = 0.22 + audio * 0.075;

  // Gravitational Einstein lensing deflection
  vec2 lensedUv = uv * (1.0 - (einsteinR * einsteinR) / (r * r + 0.018));
  lensedUv = rot(iTime * 0.12 + 0.18 / (r + 0.12)) * lensedUv;

  // Background lensed starfield
  vec3 col = vec3(0.02, 0.03, 0.09);
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    vec2 g = lensedUv * (9.0 + fi * 6.0) + fi * 13.7;
    vec2 id = floor(g);
    vec2 f = fract(g) - 0.5;
    float h = hash21(id);
    float d = length(f - 0.28 * vec2(sin(h * 15.0 + iTime), cos(h * 21.0 - iTime)));
    float star = (0.0022 + audio * 0.006) / (d * d + 0.002);
    col += star * (0.55 + 0.45 * cos(6.283 * (h + vec3(0.0, 0.3, 0.6))));
  }

  // Relativistic tilted accretion disk + photon ring
  vec2 diskUv = rot(0.32 + 0.08 * sin(iTime * 0.5)) * uv;
  diskUv.y *= 3.4;
  float diskR = length(diskUv);
  float doppler = 0.65 + 0.35 * (diskUv.x / (diskR + 0.05));
  float swirl = 0.55 + 0.45 * sin(diskR * 28.0 - iTime * 5.5 + atan(diskUv.y, diskUv.x) * 3.0);

  float diskMask = smoothstep(0.14, 0.24, diskR) * exp(-4.2 * max(0.0, diskR - 0.24));
  vec3 plasma = mix(vec3(1.0, 0.38, 0.12), vec3(0.38, 0.82, 1.0), audio * 0.65 + 0.2);
  col += diskMask * swirl * doppler * plasma * (1.6 + audio * 2.2);

  // Photon sphere halo & event horizon shadow
  float photonRing = (0.0075 + audio * 0.019) / (abs(r - einsteinR) + 0.005);
  col += photonRing * mix(vec3(1.0, 0.72, 0.35), vec3(0.65, 0.92, 1.0), audio);
  col *= smoothstep(einsteinR * 0.72, einsteinR * 0.94, r);

  col = 1.0 - exp(-col * 1.05);
  gl_FragColor = vec4(col, 1.0);
}`
    },

    {
      id: "gen2-04",
      targetGen: 2,
      name: "碎形霓虹無限神殿",
      subtitle: "Fractal Neon Cathedral",
      slug: "fractal-neon-cathedral",
      tags: ["tunnel", "fractal"],
      fragmentSource: `precision highp float;
uniform float iTime;
uniform vec2 iResolution;
uniform float u_audio;

mat2 rot(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}

float mapCathedral(vec3 p, float audio) {
  p.xy *= rot(p.z * 0.12 + audio * 0.25);
  vec3 q = mod(p + vec3(1.5, 1.5, 1.0), vec3(3.0, 3.0, 2.0)) - vec3(1.5, 1.5, 1.0);

  for (int i = 0; i < 3; i++) {
    q.xy = abs(q.xy) - vec2(0.42 - audio * 0.08);
    q.xy *= rot(0.785398 + audio * 0.22);
  }

  float pillar = length(q.xy) - (0.08 + audio * 0.045);
  float beam = length(q.xz) - 0.055;
  return min(pillar, beam);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);

  vec3 ro = vec3(0.0, 0.0, iTime * 2.4 + audio * 0.65);
  vec3 rd = normalize(vec3(uv * (1.15 - audio * 0.25), 1.0));

  float t = 0.0;
  vec3 glowAcc = vec3(0.0);

  for (int i = 0; i < 34; i++) {
    vec3 p = ro + rd * t;
    float d = mapCathedral(p, audio);
    float g = (0.012 + audio * 0.024) / (abs(d) + 0.025);
    vec3 pal = 0.52 + 0.48 * cos(6.28318 * (p.z * 0.07 - iTime * 0.2 + audio * 0.4 + vec3(0.0, 0.34, 0.67)));
    glowAcc += g * pal * exp(-t * 0.14);
    t += max(abs(d) * 0.65, 0.04);
    if (t > 16.0) break;
  }

  vec3 col = 1.0 - exp(-glowAcc * 0.095);
  gl_FragColor = vec4(col, 1.0);
}`
    },

    {
      id: "gen2-05",
      targetGen: 2,
      name: "黃金螺旋音波花",
      subtitle: "Golden Phyllotaxis Bloom",
      slug: "golden-phyllotaxis-bloom",
      tags: ["geometric", "particle", "fluid"],
      fragmentSource: `precision highp float;
uniform float iTime;
uniform vec2 iResolution;
uniform float u_audio;

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);

  uv *= 1.12 - audio * 0.22;
  vec3 col = vec3(0.015, 0.02, 0.06);

  // Golden angle 137.508 deg = 2.39996323 rad
  const float goldenAngle = 2.39996323;
  float spin = iTime * 0.35;

  for (int i = 1; i <= 56; i++) {
    float fi = float(i);
    float normIdx = fi / 56.0;
    float r = sqrt(normIdx) * (0.46 + audio * 0.12 + 0.03 * sin(iTime * 2.4 - fi * 0.25));
    float theta = fi * goldenAngle + spin + audio * 0.45 * sin(normIdx * 6.28);

    vec2 seedPos = r * vec2(cos(theta), sin(theta));
    float d = length(uv - seedPos);

    float pulse = 0.6 + 0.4 * sin(iTime * 4.0 - fi * 0.35 + audio * 5.0);
    float glow = (0.0014 + audio * 0.0036) * pulse / (d * d + 0.0009);

    vec3 seedCol = 0.54 + 0.46 * cos(6.28318 * (normIdx * 0.85 - iTime * 0.22 + audio * 0.45 + vec3(0.05, 0.36, 0.68)));
    col += glow * seedCol;
  }

  float aura = (0.025 + audio * 0.065) / (length(uv) + 0.22);
  col += aura * vec3(0.14, 0.62, 0.95) * 0.45;

  col = 1.0 - exp(-col * 1.05);
  gl_FragColor = vec4(col, 1.0);
}`
    },

    {
      id: "gen2-06",
      targetGen: 2,
      name: "太陽閃焰超新星",
      subtitle: "Solar Flare Supernova",
      slug: "solar-flare-supernova",
      tags: ["plasma", "fluid", "fractal"],
      fragmentSource: `precision highp float;
uniform float iTime;
uniform vec2 iResolution;
uniform float u_audio;

mat2 rot(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}

float plasmaFbm(vec2 p, float t) {
  float sum = 0.0;
  float amp = 0.52;
  for (int i = 0; i < 5; i++) {
    float fi = float(i) + 1.0;
    sum += amp * abs(sin(p.x * 2.2 + t * 0.9) * cos(p.y * 2.2 - t * 0.7));
    p = rot(0.75) * p * 1.92 + vec2(t * 0.18 * fi, -t * 0.14);
    amp *= 0.54;
  }
  return sum;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);

  float r = length(uv);
  float a = atan(uv.y, uv.x);

  // Polar-mapped radial plasma eruption
  vec2 polar = vec2(a * 1.4, log(r + 0.08) * 2.4 - iTime * 0.95 - audio * 0.65);
  float flare = plasmaFbm(polar, iTime);

  float starRadius = 0.17 + audio * 0.075;
  float shell = (0.016 + audio * 0.042) / (abs(r - starRadius) + 0.015);
  float corona = exp(-3.4 * max(0.0, r - starRadius)) * (0.45 + flare * (1.35 + audio * 1.85));

  vec3 col = vec3(0.0);
  vec3 hotCore = mix(vec3(1.0, 0.35, 0.08), vec3(1.0, 0.88, 0.42), clamp(flare * 1.2 + audio * 0.5, 0.0, 1.0));
  vec3 ultraviolet = vec3(0.45, 0.25, 1.0);

  col += corona * mix(hotCore, ultraviolet, smoothstep(0.25, 0.62, r) * (1.0 - audio * 0.5));
  col += shell * vec3(1.0, 0.94, 0.82);

  // Expanding supernova shockwave ring
  float waveR = mod(iTime * 0.38 + audio * 0.25, 0.85);
  float shock = (0.008 + audio * 0.025) / (abs(r - waveR) + 0.018) * (1.0 - waveR / 0.85);
  col += shock * vec3(0.32, 0.86, 1.0);

  col = 1.0 - exp(-col * 1.05);
  gl_FragColor = vec4(col, 1.0);
}`
    },

    /* =======================================================================
       GENERATION 3+ & UNIVERSAL SAFE FALLBACK SHADERS
       ======================================================================= */
    {
      id: "gen3-01",
      targetGen: 3,
      name: "全息音波交響曲",
      subtitle: "Holographic Sonic Symphony",
      slug: "holographic-sonic-symphony",
      tags: ["geometric", "fluid", "fractal", "plasma"],
      fragmentSource: `precision highp float;
uniform float iTime;
uniform vec2 iResolution;
uniform float u_audio;

mat2 rot(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);
  vec2 uv0 = uv;

  vec3 col = vec3(0.0);
  vec2 p = uv * (1.5 - audio * 0.28);

  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    p *= rot(iTime * 0.16 + fi * 0.6283 + audio * 0.32);
    float wave = sin(p.x * (6.0 + fi * 2.0) + sin(p.y * 5.0 + iTime * 1.8) * (1.2 + audio * 1.8));
    float holo = (0.016 + audio * 0.032) / (abs(wave) + 0.035);
    vec3 tint = 0.52 + 0.48 * cos(6.28318 * (length(uv0) + fi * 0.18 - iTime * 0.24 + audio * 0.48 + vec3(0.0, 0.33, 0.67)));
    col += holo * tint * 0.48;
  }

  col = 1.0 - exp(-col * 0.92);
  col *= 1.0 - 0.22 * dot(uv0, uv0);
  gl_FragColor = vec4(col, 1.0);
}`
    },

    {
      id: "gen3-02",
      targetGen: 3,
      name: "星際曲速奇點",
      subtitle: "Warp Singularity Matrix",
      slug: "warp-singularity-matrix",
      tags: ["tunnel", "particle", "plasma"],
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

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);

  float r = length(uv) + 0.001;
  float a = atan(uv.y, uv.x);

  float sectorId = floor((a + 3.14159265) / 6.2831853 * 72.0);
  float rnd = hash11(sectorId * 13.7 + 1.9);

  float streakPos = fract(1.0 / (r * 3.2 + 0.12) + iTime * (0.9 + rnd * 1.4) + audio * 0.55 + rnd);
  float angularDist = abs(fract((a + 3.14159265) / 6.2831853 * 72.0) - 0.5);

  float streak = smoothstep(0.45, 0.04, angularDist) * pow(max(streakPos, 0.0001), 4.5) * smoothstep(0.03, 0.22, r);
  vec3 streakCol = 0.55 + 0.45 * cos(6.28318 * (rnd + audio * 0.42 + vec3(0.05, 0.38, 0.72)));

  vec3 col = vec3(0.01, 0.02, 0.06);
  col += streak * streakCol * (1.35 + audio * 2.4);

  // Singularity pulsing ring & core
  float ring = (0.009 + audio * 0.025) / (abs(r - (0.14 + audio * 0.06)) + 0.008);
  col += ring * mix(vec3(0.18, 0.85, 1.0), vec3(1.0, 0.42, 0.78), audio);

  col = 1.0 - exp(-col * 1.05);
  gl_FragColor = vec4(col, 1.0);
}`
    }
  ];

  /**
   * Resolves semantic lineage tags for any shader object (Gen 0 or already-evolved child).
   */
  function getShaderTags(shaderItem) {
    if (!shaderItem) return [];
    if (Array.isArray(shaderItem.tags) && shaderItem.tags.length > 0) {
      return shaderItem.tags;
    }
    if (LINEAGE_BY_ID[shaderItem.id]) {
      return LINEAGE_BY_ID[shaderItem.id];
    }
    return ["geometric", "plasma"];
  }

  /**
   * Selects `count` distinct, parent-aligned pre-verified evolved shaders for a target generation.
   * Avoids repeating shaders currently visible on screen whenever possible.
   *
   * @param {{
   *   nextGen: number,
   *   parents: Array<object>,
   *   count: number,
   *   excludeSources: Set<string>
   * }} params
   */
  function pickOfflineCandidates(params) {
    const { nextGen, parents, count, excludeSources } = params;

    // Collect combined lineage tags from selected Elite parents
    const parentTagWeights = {};
    parents.forEach((p) => {
      getShaderTags(p).forEach((tag) => {
        parentTagWeights[tag] = (parentTagWeights[tag] || 0) + 1;
      });
    });

    // Score each candidate shader by generation match + parent tag overlap + freshness
    const scored = OFFLINE_EVOLUTION_SHADERS.map((cand, idx) => {
      let score = 0;

      // Prefer shaders authored for this generation tier (Gen 1 -> targetGen 1, Gen 2 -> targetGen 2, Gen >=3 -> targetGen 3/2)
      const desiredTier = Math.min(3, Math.max(1, nextGen));
      if (cand.targetGen === desiredTier) {
        score += 30;
      } else if (Math.abs(cand.targetGen - desiredTier) === 1) {
        score += 14;
      }

      // Parent lineage affinity (Mutation matches single parent's style; Crossover favors multi-tag hybrids!)
      let matchedTags = 0;
      (cand.tags || []).forEach((t) => {
        if (parentTagWeights[t]) {
          score += 12 * parentTagWeights[t];
          matchedTags++;
        }
      });
      if (parents.length >= 2 && matchedTags >= 2) {
        score += 18; // Crossover hybrid bonus
      }

      // Deprioritize shaders already currently displayed on the 2x3 grid
      if (excludeSources && excludeSources.has(cand.fragmentSource.trim())) {
        score -= 100;
      }

      // Small deterministic jitter based on generation & index for variety
      score += ((idx * 7 + nextGen * 13) % 5) * 0.5;

      return { cand, score };
    });

    scored.sort((a, b) => b.score - a.score);

    const results = [];
    for (let i = 0; i < count; i++) {
      const picked = scored[i % scored.length].cand;
      results.push({ ...picked, tags: [...(picked.tags || [])] });
    }
    return results;
  }

  window.AICoArtist.OFFLINE_EVOLUTION_SHADERS = OFFLINE_EVOLUTION_SHADERS;
  window.AICoArtist.getShaderTags = getShaderTags;
  window.AICoArtist.pickOfflineCandidates = pickOfflineCandidates;
})();
