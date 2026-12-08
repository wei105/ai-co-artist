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
    // #01 金色絲綢光帶 (Golden Silk) — Classical Symphony Baton & Flowing Silk Ribbons
    // =========================================================================
    {
      id: "gen0-01",
      slotLabel: "#01",
      generation: 0,
      name: "金色絲綢光帶",
      subtitle: "Golden Silk",
      slug: "golden-silk",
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

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  vec2 suv = gl_FragCoord.xy / iResolution.xy;
  float audio = clamp(u_audio, 0.0, 1.0);
  float t = iTime * 0.72;

  // Rich, pure deep midnight-blue concert hall backdrop
  vec3 midnightEdge = vec3(0.014, 0.032, 0.105);
  vec3 midnightCenter = vec3(0.038, 0.088, 0.245);
  float radial = clamp(length(uv) * 1.22, 0.0, 1.0);
  vec3 col = mix(midnightCenter, midnightEdge, radial * radial);
  col += vec3(0.012, 0.032, 0.085) * (1.0 - suv.y) * (0.8 + audio * 0.4);

  vec3 richGold = vec3(1.00, 0.71, 0.18);
  vec3 deepAmber = vec3(0.88, 0.48, 0.09);
  vec3 ivoryWhite = vec3(1.00, 0.96, 0.84);

  // 5 Flowing silk ribbons undulating gracefully like a conductor's baton trail
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float normIdx = fi / 4.0;

    float angle = -0.20 + fi * 0.095 + 0.055 * sin(t * 0.42 + fi * 1.15);
    vec2 p = rot(angle) * uv;
    p.y += (normIdx - 0.5) * 0.30;

    float amp = (0.10 + 0.024 * fi) * (1.0 + audio * 0.68);
    float wave = amp * sin(p.x * (2.3 + fi * 0.25) - t * (1.02 + fi * 0.12) + fi * 1.35);
    wave += amp * 0.45 * cos(p.x * (3.8 - fi * 0.20) + t * 0.76 + audio * 1.75 + fi);
    wave += audio * 0.040 * sin(p.x * 6.0 - t * 2.6 + fi * 2.1);

    float dy = p.y - wave;
    float ady = abs(dy);

    // 3D silk twist modulates ribbon width & specular satin sheen
    float twist = 0.50 + 0.50 * sin(p.x * 2.8 - t * 1.15 + fi * 1.85 + audio * 1.05);
    float halfW = (0.015 + 0.044 * twist) * (1.0 + audio * 0.30);
    float normD = ady / max(halfW, 0.004);

    float silkBody = 1.0 - smoothstep(0.10, 1.02, normD);
    float threads = 0.85 + 0.15 * sin(dy * 230.0 + p.x * 8.0 - t * 1.4);
    float foldSheen = 0.52 + 0.48 * cos(normD * 2.5 - twist * 2.3);

    float edgeDist = abs(normD - 0.84);
    float silkRim = exp(-edgeDist * edgeDist * 30.0) * (1.0 - smoothstep(0.75, 1.22, normD));

    // Traveling baton highlight gliding smoothly along each ribbon spine
    float batonPulse = 0.55 + 0.45 * sin(p.x * 3.4 - t * 2.3 + fi * 1.6 - audio * 1.8);
    float batonCore = exp(-ady * (210.0 - audio * 55.0)) * (0.65 + 0.55 * batonPulse + audio * 0.45);
    float tightAura = exp(-ady * (24.0 - audio * 5.0)) * (0.14 + audio * 0.18);

    vec3 ribbonTint = mix(deepAmber, richGold, foldSheen);
    ribbonTint = mix(ribbonTint, ivoryWhite, 0.22 * (1.0 - twist) * batonPulse);

    float layerWeight = 0.72 + 0.28 * sin(fi * 1.7 + 0.8);
    vec3 layerCol = silkBody * threads * ribbonTint * (0.46 + audio * 0.32);
    layerCol += silkRim * mix(richGold, ivoryWhite, 0.55) * (0.58 + audio * 0.48);
    layerCol += batonCore * mix(richGold, ivoryWhite, 0.76);
    layerCol += tightAura * richGold;

    col += layerCol * layerWeight;
  }

  col = 1.0 - exp(-col * (1.12 + audio * 0.16));
  col *= 1.0 - 0.16 * dot(uv, uv);
  gl_FragColor = vec4(col, 1.0);
}`
    },

    // =========================================================================
    // #02 普普幾何跳動 (Pop Shapes) — Playful Pastel & Bouncy Macaron SDF Shapes
    // =========================================================================
    {
      id: "gen0-02",
      slotLabel: "#02",
      generation: 0,
      name: "普普幾何跳動",
      subtitle: "Pop Shapes",
      slug: "pop-shapes",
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

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float sdEqTri(vec2 p, float r) {
  const float k = 1.7320508;
  p.x = abs(p.x) - r;
  p.y = p.y + r / k;
  if (p.x + k * p.y > 0.0) {
    p = vec2(p.x - k * p.y, -k * p.x - p.y) * 0.5;
  }
  p.x -= clamp(p.x, -2.0 * r, 0.0);
  return -length(p) * sign(p.y);
}

float shapeSDF(int idx, vec2 p, float s) {
  if (idx == 0) {
    return sdRoundBox(p, vec2(s * 0.58), s * 0.34);
  }
  if (idx == 1) {
    return abs(length(p) - s * 0.68) - s * 0.28;
  }
  if (idx == 2) {
    return sdEqTri(p, s * 0.66) - s * 0.24;
  }
  if (idx == 3) {
    float hBar = sdRoundBox(p, vec2(s * 0.64, s * 0.14), s * 0.20);
    float vBar = sdRoundBox(p, vec2(s * 0.14, s * 0.64), s * 0.20);
    return min(hBar, vBar);
  }
  if (idx == 4) {
    return sdRoundBox(p, vec2(s * 0.74, s * 0.20), s * 0.28);
  }
  if (idx == 5) {
    return length(p) - s * 0.82;
  }
  if (idx == 6) {
    return length(p) - s * 0.80;
  }
  return sdRoundBox(p, vec2(s * 0.68, s * 0.22), s * 0.25);
}

vec2 shapeAnchor(int idx) {
  if (idx == 0) return vec2(-0.29,  0.24);
  if (idx == 1) return vec2(-0.22, -0.19);
  if (idx == 2) return vec2( 0.22,  0.25);
  if (idx == 3) return vec2( 0.28, -0.17);
  if (idx == 4) return vec2(-0.01,  0.03);
  if (idx == 5) return vec2(-0.34, -0.01);
  if (idx == 6) return vec2( 0.33,  0.06);
  return vec2(0.03, -0.31);
}

vec3 macaronColor(int idx) {
  if (idx == 0) return vec3(0.16, 0.86, 0.73);
  if (idx == 1) return vec3(1.00, 0.39, 0.57);
  if (idx == 2) return vec3(1.00, 0.79, 0.20);
  if (idx == 3) return vec3(0.29, 0.66, 1.00);
  if (idx == 4) return vec3(1.00, 0.53, 0.33);
  if (idx == 5) return vec3(0.70, 0.45, 0.98);
  if (idx == 6) return vec3(1.00, 0.47, 0.72);
  return vec3(0.45, 0.87, 0.47);
}

void main() {
  float minRes = max(min(iResolution.x, iResolution.y), 1.0);
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / minRes;
  vec2 suv = gl_FragCoord.xy / iResolution.xy;
  float audio = clamp(u_audio, 0.0, 1.0);
  float aa = 1.6 / minRes;

  // Bright cheerful pastel backdrop with playful polka-dot pattern
  vec3 col = mix(vec3(1.00, 0.95, 0.89), vec3(0.90, 0.96, 1.00), clamp(suv.x * 0.55 + (1.0 - suv.y) * 0.45, 0.0, 1.0));
  col = mix(col, vec3(0.99, 0.91, 0.96), 0.32 * (0.5 + 0.5 * sin(uv.x * 2.4 + iTime * 0.6)));

  vec2 bgUv = rot(0.24) * uv * (6.8 - audio * 0.45) + vec2(iTime * 0.14, -iTime * 0.10);
  vec2 bgId = floor(bgUv);
  vec2 bgGv = fract(bgUv) - 0.5;
  float checker = mod(bgId.x + bgId.y, 2.0);
  float dotR = 0.10 + audio * 0.045;
  float bgDot = 1.0 - smoothstep(dotR - 0.025, dotR + 0.025, length(bgGv));
  vec3 bgDotCol = mix(vec3(1.00, 0.80, 0.86), vec3(0.76, 0.91, 1.00), checker);
  col = mix(col, bgDotCol, bgDot * 0.46);

  // 6 Orbiting macaron confetti dots popping radially on beat
  for (int c = 0; c < 6; c++) {
    float fc = float(c);
    float ang = fc * 1.0471975 + iTime * 0.42;
    float rad = (0.35 + 0.04 * sin(iTime * 1.8 + fc * 2.1)) * (1.0 + audio * 0.16);
    vec2 cPos = vec2(cos(ang), sin(ang)) * rad;
    cPos.y += audio * 0.038 * sin(iTime * 7.0 + fc);
    float rDot = (0.024 + 0.005 * sin(fc * 3.1)) * (1.0 + audio * 0.34);

    float dDot = length(uv - cPos) - rDot;
    float dDotSh = length(uv - cPos - vec2(0.010, -0.013)) - rDot;
    col = mix(col, col * vec3(0.86, 0.82, 0.92), (1.0 - smoothstep(-aa, aa * 2.0, dDotSh)) * 0.35);
    col = mix(col, vec3(1.00, 0.99, 0.98), 1.0 - smoothstep(0.007 - aa, 0.007 + aa, dDot));
    col = mix(col, macaronColor(c), 1.0 - smoothstep(-aa, aa, dDot));
  }

  // 8 Hero chubby rounded geometric shapes with elastic Q-bounce & squash-and-stretch
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float baseSize = (i >= 5) ? 0.088 : 0.122;

    vec2 drift = vec2(
      0.024 * sin(iTime * (1.05 + fi * 0.07) + fi * 1.9),
      0.028 * cos(iTime * (1.20 + fi * 0.06) + fi * 1.4)
    );
    float bounceWave = sin(iTime * 6.5 + fi * 1.15);
    float hopY = audio * (0.056 + 0.030 * bounceWave);
    vec2 center = shapeAnchor(i) + drift + vec2(0.0, hopY);

    float popScale = 1.0 + audio * (0.26 + 0.09 * cos(iTime * 5.6 + fi * 1.6)) + 0.030 * sin(iTime * 2.4 + fi * 1.3);
    float jelly = (0.030 + audio * 0.145) * sin(iTime * 7.2 + fi * 1.75);
    vec2 jellyScale = vec2(1.0 - jelly, 1.0 + jelly);
    float rotAng = 0.24 * sin(iTime * (1.0 + fi * 0.08) + fi * 1.5) + audio * 0.26 * sin(iTime * 4.4 + fi);

    // Pop drop shadow lifts further as shape hops on u_audio
    vec2 shOff = vec2(0.018, -0.024) * (1.0 + audio * 0.60);
    vec2 pSh = (rot(rotAng) * ((uv - center - shOff) / popScale)) * jellyScale;
    float dSh = shapeSDF(i, pSh, baseSize);
    float shMask = 1.0 - smoothstep(-aa, aa * 2.5, dSh);
    col = mix(col, col * vec3(0.83, 0.79, 0.90), shMask * 0.44);

    // Crisp cream-white sticker outline + vibrant macaron fill + candy gloss
    vec2 pLocal = (rot(rotAng) * ((uv - center) / popScale)) * jellyScale;
    float d = shapeSDF(i, pLocal, baseSize);

    float borderW = 0.011;
    float stickerMask = 1.0 - smoothstep(borderW - aa, borderW + aa, d);
    col = mix(col, vec3(1.00, 0.99, 0.97), stickerMask);

    vec3 baseCol = macaronColor(i);
    float shade = clamp((-pLocal.x + pLocal.y) * 3.6, -0.35, 0.55);
    vec3 fillCol = mix(baseCol, vec3(1.0), max(shade, 0.0) * 0.22);
    fillCol *= 1.0 + min(shade, 0.0) * 0.18;

    // Cartoon candy specular rim highlight on upper-left contour
    vec2 dir = normalize(pLocal + vec2(0.0001, 0.0001));
    float topLeft = smoothstep(0.15, 0.75, dir.y * 0.75 - dir.x * 0.65);
    float innerBand = smoothstep(-0.036, -0.020, d) * (1.0 - smoothstep(-0.018, -0.006, d));
    fillCol = mix(fillCol, vec3(1.00, 0.99, 0.97), innerBand * topLeft * 0.68);

    float bodyMask = 1.0 - smoothstep(-aa, aa, d);
    col = mix(col, fillCol, bodyMask);
  }

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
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
    // #05 暖陽散景光斑 (Warm Bokeh) — Layered Peach & Cream Optical Bokeh Orbs
    // =========================================================================
    {
      id: "gen0-05",
      slotLabel: "#05",
      generation: 0,
      name: "暖陽散景光斑",
      subtitle: "Warm Bokeh",
      slug: "warm-bokeh",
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

vec3 bokehPalette(float h) {
  vec3 orangePink = vec3(1.00, 0.56, 0.50);
  vec3 softPeach = vec3(1.00, 0.73, 0.54);
  vec3 warmCream = vec3(1.00, 0.95, 0.82);
  vec3 apricotGlow = vec3(1.00, 0.82, 0.56);
  vec3 c1 = mix(orangePink, softPeach, smoothstep(0.0, 0.42, h));
  vec3 c2 = mix(c1, warmCream, smoothstep(0.32, 0.76, h));
  return mix(c2, apricotGlow, smoothstep(0.70, 1.0, h));
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  vec2 suv = gl_FragCoord.xy / iResolution.xy;
  float audio = clamp(u_audio, 0.0, 1.0);
  float t = iTime * 0.34;

  // Clean, soothing golden-hour rose-peach & sunlit apricot backdrop
  vec3 topSun = vec3(0.74, 0.42, 0.35);
  vec3 midRose = vec3(0.50, 0.25, 0.27);
  vec3 botWarm = vec3(0.30, 0.15, 0.20);
  float diag = clamp((1.0 - suv.x) * 0.48 + suv.y * 0.62, 0.0, 1.0);
  vec3 col = mix(botWarm, midRose, smoothstep(0.0, 0.58, diag));
  col = mix(col, topSun, smoothstep(0.35, 1.0, diag));

  float sunWash = exp(-1.65 * length(uv - vec2(-0.36, 0.34)));
  col += sunWash * vec3(0.32, 0.20, 0.13) * (0.78 + audio * 0.48);

  // Layer 1: Far out-of-focus dreamy creamy-peach bokeh clouds (5 orbs)
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float h1 = hash11(fi * 17.3 + 1.1);
    float h2 = hash11(fi * 29.7 + 4.5);

    float xPos = (h1 - 0.5) * 0.78 + 0.08 * sin(t * (0.5 + 0.2 * h2) + fi * 1.9);
    float yCycle = fract(h2 + t * (0.06 + 0.02 * h1));
    float yPos = mix(-0.56, 0.56, yCycle);
    float edgeFade = smoothstep(0.0, 0.16, yCycle) * (1.0 - smoothstep(0.84, 1.0, yCycle));

    float r = (0.18 + 0.07 * h1) * (1.0 + audio * 0.12);
    float d = length(uv - vec2(xPos, yPos));
    float orb = 1.0 - smoothstep(r * 0.20, r * 1.12, d);

    float shimmer = (0.78 + 0.22 * sin(iTime * 1.2 + fi * 2.1)) * (0.22 + audio * 0.20);
    vec3 orbLight = bokehPalette(fract(h1 + 0.15)) * orb * shimmer * edgeFade;
    col = 1.0 - (1.0 - col) * (1.0 - clamp(orbLight, 0.0, 0.85));
  }

  // Layer 2: Mid-plane optical bokeh discs with delicate soft-focus rims (9 orbs)
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    float h1 = hash11(fi * 31.7 + 9.2);
    float h2 = hash11(fi * 47.3 + 2.8);
    float h3 = hash11(fi * 13.9 + 6.4);

    float xPos = (h1 - 0.5) * 0.82 + 0.07 * sin(t * (0.8 + 0.35 * h2) + fi * 1.7);
    float yCycle = fract(h2 + t * (0.10 + 0.04 * h3));
    float yPos = mix(-0.56, 0.56, yCycle);
    float edgeFade = smoothstep(0.0, 0.14, yCycle) * (1.0 - smoothstep(0.86, 1.0, yCycle));

    float r = (0.068 + 0.056 * h3) * (1.0 + audio * 0.16);
    float blur = 0.015;
    float d = length(uv - vec2(xPos, yPos));

    float disc = 1.0 - smoothstep(r - blur * 0.5, r + blur, d);
    float rim = smoothstep(r * 0.42, r * 0.95, d) * disc;
    float shape = disc * (0.58 + 0.56 * rim);

    float idlePulse = 0.72 + 0.28 * sin(iTime * (1.5 + 0.5 * h1) + fi * 2.3);
    float audioFlash = 1.0 + audio * (0.95 + 0.60 * sin(iTime * 5.8 + fi * 1.85));
    float intensity = 0.44 * idlePulse * audioFlash * edgeFade;

    vec3 orbCol = bokehPalette(h3);
    vec3 orbLight = mix(orbCol, vec3(1.00, 0.97, 0.89), rim * 0.48) * shape * intensity;
    col = 1.0 - (1.0 - col) * (1.0 - clamp(orbLight, 0.0, 0.95));
  }

  // Layer 3: Foreground crisp-soft sunlit cream & peach glints twinkling on u_audio (7 orbs)
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float h1 = hash11(fi * 53.1 + 15.7);
    float h2 = hash11(fi * 71.9 + 8.3);

    float xPos = (h1 - 0.5) * 0.78 + 0.06 * cos(t * (1.1 + 0.4 * h2) + fi * 2.2);
    float yCycle = fract(h2 + t * (0.14 + 0.05 * h1));
    float yPos = mix(-0.54, 0.54, yCycle);
    float edgeFade = smoothstep(0.0, 0.14, yCycle) * (1.0 - smoothstep(0.86, 1.0, yCycle));

    float r = (0.026 + 0.024 * h2) * (1.0 + audio * 0.22);
    float d = length(uv - vec2(xPos, yPos));

    float disc = 1.0 - smoothstep(r - 0.005, r + 0.008, d);
    float softHalo = exp(-d * 20.0) * (0.20 + audio * 0.34);

    float twinkle = (0.65 + 0.35 * sin(iTime * (2.2 + 0.7 * h1) + fi * 3.1)) * (0.55 + audio * 0.92);
    vec3 glintCol = mix(vec3(1.00, 0.76, 0.64), vec3(1.00, 0.97, 0.88), 0.62 + 0.38 * h1);
    vec3 orbLight = glintCol * (disc + softHalo) * twinkle * edgeFade;
    col = 1.0 - (1.0 - col) * (1.0 - clamp(orbLight, 0.0, 0.96));
  }

  col *= 1.0 - 0.12 * dot(uv, uv);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`
    },

    // =========================================================================
    // #06 流動水墨聲波 (Ink Waves) — Minimalist Xuan Paper, Sumi Ink & Vermilion Waves
    // =========================================================================
    {
      id: "gen0-06",
      slotLabel: "#06",
      generation: 0,
      name: "流動水墨聲波",
      subtitle: "Ink Waves",
      slug: "ink-waves",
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
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.23);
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

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float audio = clamp(u_audio, 0.0, 1.0);
  float t = iTime * 0.65;

  // Seamless rotated multi-scale Xuan rice-paper fiber texture
  float f1 = noise(rot(0.58) * uv * 34.0);
  float f2 = noise(rot(-0.42) * uv * 78.0 + vec2(5.3, 2.7));
  float fiber = f1 * 0.55 + f2 * 0.45;

  vec3 paperLight = vec3(0.958, 0.938, 0.892);
  vec3 paperWarm = vec3(0.930, 0.904, 0.850);
  vec3 paper = mix(paperWarm, paperLight, fiber);
  paper -= 0.048 * dot(uv, uv);
  vec3 col = paper;

  vec3 deepInk = vec3(0.072, 0.078, 0.090);
  vec3 midInk = vec3(0.32, 0.34, 0.36);
  vec3 vermilion = vec3(0.80, 0.20, 0.15);

  // Minimalist vermilion ink sun / seal accent in upper-right negative space
  vec2 sunPos = vec2(0.27, 0.25 + audio * 0.016);
  float sunBleed = (fiber - 0.5) * (0.008 + audio * 0.010);
  float dSun = length(uv - sunPos) + sunBleed;
  float rSun = 0.068 + audio * 0.014;
  float sunDisc = 1.0 - smoothstep(rSun - 0.006, rSun + 0.011 + audio * 0.010, dSun);
  float sunHalo = exp(-max(dSun - rSun, 0.0) * 26.0) * (0.08 + audio * 0.18);
  float sunInk = clamp(sunDisc * (0.85 + 0.15 * fiber) + sunHalo, 0.0, 0.92);
  col = mix(col, vermilion, sunInk * (0.86 + audio * 0.14));

  float waveEnv = exp(-1.25 * uv.x * uv.x);

  // 5 Minimalist Shan-Shui ink wave ridges (distant pale wash -> foreground bold sumi)
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float depth = fi / 4.0;

    float ridge = 0.075 * sin(uv.x * (2.1 + fi * 0.42) - t * (0.52 + fi * 0.14) + fi * 1.45);
    ridge += 0.038 * cos(uv.x * (4.2 - fi * 0.28) + t * 0.44 + fi * 2.25);
    float organic = (noise(vec2(uv.x * (3.0 + fi * 0.55) - t * 0.22, fi * 4.7)) - 0.5) * 0.056;

    float soundWave = audio * (0.062 + 0.046 * depth) * waveEnv *
      sin(uv.x * (9.2 + fi * 2.4) - iTime * (5.4 + fi * 0.85) + fi * 1.3);

    float yBase = 0.12 - fi * 0.102;
    float yWave = yBase + ridge + organic + soundWave;
    float dy = uv.y - yWave;

    float inkConc = mix(0.28, 0.93, depth) * (0.76 + audio * 0.42);
    vec3 layerInkCol = mix(midInk, deepInk, 0.28 + 0.72 * depth);

    // Misty white-space occlusion & downward ink-wash diffusion below ridge
    float belowMask = 1.0 - smoothstep(-0.004, 0.004, dy);
    float mistClear = exp(min(dy, 0.0) * 5.2);
    col = mix(col, paper, belowMask * mistClear * (0.64 + 0.22 * depth));

    float washNoise = 0.82 + 0.34 * noise(rot(0.45) * uv * 16.0 + vec2(fi * 3.3, -t * 0.12));
    float washGrad = exp(min(dy, 0.0) * (14.5 - depth * 3.5 - audio * 4.5));
    float washAlpha = belowMask * washGrad * washNoise * inkConc * (0.34 + audio * 0.30);
    col = mix(col, layerInkCol, clamp(washAlpha, 0.0, 0.84));

    // Calligraphy brushstroke crest with pressure variation & wet-ink bleed
    float pressure = 0.54 + 0.46 * sin(uv.x * (3.2 + fi * 0.65) - t * 0.75 + fi * 1.9);
    float strokeW = (0.0032 + 0.0072 * pressure * (0.55 + 0.65 * depth)) * (1.0 + audio * 0.78);
    float bleedDist = abs(dy + (fiber - 0.5) * (0.0042 + audio * 0.0062));

    float coreStroke = 1.0 - smoothstep(strokeW * 0.42, strokeW + 0.0032, bleedDist);
    float wetBleed = exp(-bleedDist / max(strokeW * (2.1 + audio * 2.0), 0.0025)) * (0.22 + audio * 0.36);
    float dryBrush = smoothstep(0.16, 0.60, fiber + 0.32 * pressure + audio * 0.26);

    float strokeAlpha = clamp((coreStroke * dryBrush + wetBleed) * inkConc * 1.12, 0.0, 0.96);
    col = mix(col, layerInkCol, strokeAlpha);

    // Dramatic vermilion acoustic thread woven through the mid-foreground wave
    if (i == 3) {
      float redWave = yWave + 0.026 + (0.016 + audio * 0.052) * waveEnv *
        cos(uv.x * 11.5 - iTime * 6.4);
      float dRed = abs(uv.y - redWave + (fiber - 0.5) * 0.0028);
      float redW = 0.0022 + audio * 0.0036;
      float redLine = 1.0 - smoothstep(redW * 0.4, redW + 0.0028, dRed);
      float redBleed = exp(-dRed / max(redW * (2.4 + audio * 2.2), 0.002)) * (0.18 + audio * 0.35);
      float redAlpha = clamp((redLine + redBleed) * (0.64 + audio * 0.36), 0.0, 0.92);
      col = mix(col, vermilion, redAlpha);
    }
  }

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`
    }
  ];

  window.AICoArtist.GEN0_SHADERS = GEN0_SHADERS;
})();
