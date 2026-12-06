/**
 * AI Co-Artist — Independent WebGL Fragment Shader Renderer
 *
 * Key Guarantees:
 * 1. Fixed Uniform Interface Injection:
 *      - uniform float iTime;
 *      - uniform vec2 iResolution;
 *      - uniform float u_audio;
 * 2. Non-Disruptive Atomic Hot-Swap (`compileAndLoad`):
 *      - Compiles & links into a candidate WebGLProgram first.
 *      - If compilation or linking fails, deletes ONLY the candidate objects,
 *        keeps the previously running ShaderProgram alive without interruption (zero black frames),
 *        and returns `{ ok: false, error: "<compiler log>" }` for Phase 2 LLM error recovery.
 */
(function () {
  "use strict";

  window.AICoArtist = window.AICoArtist || {};

  const FULLSCREEN_VERTEX_SHADER = `
    attribute vec2 a_position;
    void main() {
      gl_Position = vec4(a_position, 0.0, 1.0);
    }
  `;

  class ShaderCanvasRenderer {
    /**
     * @param {HTMLCanvasElement} canvas
     * @param {{ maxDpr?: number }} [options]
     */
    constructor(canvas, options) {
      this.canvas = canvas;
      this.maxDpr = (options && options.maxDpr) || 1.75;

      this.gl = null;
      this.vertexShader = null;
      this.vertexBuffer = null;

      // Currently running program state (preserved across failed compileAndLoad calls)
      this.activeProgram = null;
      this.activeFragShader = null;
      this.posAttribLoc = -1;
      this.activeUniforms = null;
      this.currentFragmentSource = "";
      this.lastError = null;

      this._initContext();
      this._bindContextEvents();
    }

    _initContext() {
      const attrs = {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        preserveDrawingBuffer: false,
        powerPreference: "high-performance"
      };

      const gl =
        this.canvas.getContext("webgl", attrs) ||
        this.canvas.getContext("experimental-webgl", attrs);

      if (!gl) {
        this.lastError = "WebGL is not supported on this browser/device.";
        return;
      }

      this.gl = gl;

      // Compile reusable fullscreen vertex shader
      const vs = gl.createShader(gl.VERTEX_SHADER);
      gl.shaderSource(vs, FULLSCREEN_VERTEX_SHADER);
      gl.compileShader(vs);
      if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) {
        this.lastError = gl.getShaderInfoLog(vs) || "Vertex shader compilation failed.";
        gl.deleteShader(vs);
        return;
      }
      this.vertexShader = vs;

      // Single oversized triangle covering [-1, 1] clip space cleanly without diagonal seam
      const triangleVertices = new Float32Array([
        -1.0, -1.0,
         3.0, -1.0,
        -1.0,  3.0
      ]);
      const vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, triangleVertices, gl.STATIC_DRAW);
      this.vertexBuffer = vbo;
    }

    _bindContextEvents() {
      this.canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });

      this.canvas.addEventListener("webglcontextrestored", () => {
        this.activeProgram = null;
        this.activeFragShader = null;
        this._initContext();
        if (this.currentFragmentSource) {
          this.compileAndLoad(this.currentFragmentSource);
        }
      });
    }

    /**
     * Atomically compiles and loads a new Fragment Shader.
     * On failure, preserves the currently running ShaderProgram uninterrupted (no black screen)
     * and returns `{ ok: false, error }`.
     *
     * @param {string} fragmentSource
     * @returns {{ ok: boolean, error: string | null }}
     */
    compileAndLoad(fragmentSource) {
      if (!this.gl || !this.vertexShader) {
        const msg = this.lastError || "WebGL context unavailable.";
        return { ok: false, error: msg };
      }

      if (typeof fragmentSource !== "string" || !fragmentSource.trim()) {
        const msg = "Fragment shader source must be a non-empty string.";
        this.lastError = msg;
        return { ok: false, error: msg };
      }

      const gl = this.gl;

      // Step 1: Compile candidate fragment shader without touching activeProgram
      const candidateFrag = gl.createShader(gl.FRAGMENT_SHADER);
      if (!candidateFrag) {
        const msg = "Unable to allocate WebGLShader object.";
        this.lastError = msg;
        return { ok: false, error: msg };
      }

      gl.shaderSource(candidateFrag, fragmentSource);
      gl.compileShader(candidateFrag);

      if (!gl.getShaderParameter(candidateFrag, gl.COMPILE_STATUS)) {
        const compileLog = (gl.getShaderInfoLog(candidateFrag) || "Unknown GLSL compile error.").trim();
        gl.deleteShader(candidateFrag);
        this.lastError = compileLog;
        return { ok: false, error: compileLog };
      }

      // Step 2: Link candidate program without touching activeProgram
      const candidateProgram = gl.createProgram();
      if (!candidateProgram) {
        gl.deleteShader(candidateFrag);
        const msg = "Unable to allocate WebGLProgram object.";
        this.lastError = msg;
        return { ok: false, error: msg };
      }

      gl.attachShader(candidateProgram, this.vertexShader);
      gl.attachShader(candidateProgram, candidateFrag);
      gl.linkProgram(candidateProgram);

      if (!gl.getProgramParameter(candidateProgram, gl.LINK_STATUS)) {
        const linkLog = (gl.getProgramInfoLog(candidateProgram) || "Unknown WebGL program link error.").trim();
        gl.deleteProgram(candidateProgram);
        gl.deleteShader(candidateFrag);
        this.lastError = linkLog;
        return { ok: false, error: linkLog };
      }

      // Step 3: Cache attribute & required uniform locations
      const posLoc = gl.getAttribLocation(candidateProgram, "a_position");
      const uniforms = {
        iTime: gl.getUniformLocation(candidateProgram, "iTime"),
        iResolution: gl.getUniformLocation(candidateProgram, "iResolution"),
        u_audio: gl.getUniformLocation(candidateProgram, "u_audio")
      };

      // Step 4: Atomic swap — replace active program and clean up previous GPU program
      const prevProgram = this.activeProgram;
      const prevFrag = this.activeFragShader;

      this.activeProgram = candidateProgram;
      this.activeFragShader = candidateFrag;
      this.posAttribLoc = posLoc;
      this.activeUniforms = uniforms;
      this.currentFragmentSource = fragmentSource;
      this.lastError = null;

      if (prevProgram) {
        gl.deleteProgram(prevProgram);
      }
      if (prevFrag) {
        gl.deleteShader(prevFrag);
      }

      return { ok: true, error: null };
    }

    /**
     * Synchronizes internal WebGL drawing buffer dimensions with CSS display size.
     */
    resizeIfNeeded() {
      const displayW = this.canvas.clientWidth;
      const displayH = this.canvas.clientHeight;
      if (displayW <= 0 || displayH <= 0) {
        return false;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, this.maxDpr);
      const targetW = Math.max(1, Math.floor(displayW * dpr));
      const targetH = Math.max(1, Math.floor(displayH * dpr));

      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
      }
      return true;
    }

    /**
     * Renders a single frame with unified uniforms (iTime, iResolution, u_audio).
     *
     * @param {number} elapsedSeconds
     * @param {number} uAudio - Normalized [0.0, 1.0] audio intensity
     */
    render(elapsedSeconds, uAudio) {
      if (!this.gl || !this.activeProgram) return;
      if (!this.resizeIfNeeded()) return;

      const gl = this.gl;
      const w = this.canvas.width;
      const h = this.canvas.height;

      gl.viewport(0, 0, w, h);
      gl.useProgram(this.activeProgram);

      gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
      if (this.posAttribLoc >= 0) {
        gl.enableVertexAttribArray(this.posAttribLoc);
        gl.vertexAttribPointer(this.posAttribLoc, 2, gl.FLOAT, false, 0, 0);
      }

      const u = this.activeUniforms;
      if (u.iTime !== null) {
        gl.uniform1f(u.iTime, elapsedSeconds);
      }
      if (u.iResolution !== null) {
        gl.uniform2f(u.iResolution, w, h);
      }
      if (u.u_audio !== null) {
        gl.uniform1f(u.u_audio, uAudio);
      }

      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }

  /**
   * Dedicated Off-Screen WebGL Sandbox Validator.
   * Compiles, links, test-renders a 64x64 off-screen frame, and checks both
   * uniform contract compliance and non-black visual output before any shader
   * is ever allowed onto a visible workbench canvas.
   */
  class OffscreenShaderSandbox {
    constructor() {
      this.canvas = document.createElement("canvas");
      this.canvas.width = 64;
      this.canvas.height = 64;

      const attrs = {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: true
      };

      this.gl =
        this.canvas.getContext("webgl", attrs) ||
        this.canvas.getContext("experimental-webgl", attrs);

      this.vertexShader = null;
      this.vertexBuffer = null;
      this.pixelBuf = new Uint8Array(64 * 64 * 4);

      if (this.gl) {
        const gl = this.gl;
        const vs = gl.createShader(gl.VERTEX_SHADER);
        gl.shaderSource(vs, FULLSCREEN_VERTEX_SHADER);
        gl.compileShader(vs);
        if (gl.getShaderParameter(vs, gl.COMPILE_STATUS)) {
          this.vertexShader = vs;
        }

        const vbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1.0, -1.0, 3.0, -1.0, -1.0, 3.0]),
          gl.STATIC_DRAW
        );
        this.vertexBuffer = vbo;
      }
    }

    /**
     * Validates a candidate GLSL Fragment Shader in the off-screen WebGL context.
     *
     * @param {string} fragmentSource
     * @returns {{ ok: boolean, error: string | null }}
     */
    validate(fragmentSource) {
      if (typeof fragmentSource !== "string" || !fragmentSource.trim()) {
        return { ok: false, error: "Empty GLSL fragment shader source." };
      }

      // Check forbidden Shadertoy / WebGL 2.0 constructs first for clear retry feedback
      if (/#\s*version\s+300\b/.test(fragmentSource)) {
        return {
          ok: false,
          error: "Unsupported '#version 300 es' (GLSL ES 3.00). Must be raw WebGL 1.0 (GLSL ES 1.00) using 'precision mediump float;', 'void main()', and 'gl_FragColor'."
        };
      }

      if (!/void\s+main\s*\(/.test(fragmentSource)) {
        if (/mainImage\s*\(/.test(fragmentSource)) {
          return {
            ok: false,
            error: "Invalid Shadertoy 'mainImage(out vec4, in vec2)' format. Must use raw WebGL 1.0 'void main()' with 'gl_FragCoord.xy' and 'gl_FragColor'."
          };
        }
        return {
          ok: false,
          error: "Missing entry point 'void main()'. Raw WebGL 1.0 fragment shader requires 'void main()' assigning 'gl_FragColor'."
        };
      }

      if (!/\bgl_FragColor\b/.test(fragmentSource)) {
        return {
          ok: false,
          error: "Missing 'gl_FragColor' assignment in 'void main()'. Do not use 'fragColor' or 'out vec4'; write to 'gl_FragColor = vec4(col, 1.0);'."
        };
      }

      // Check required paper uniform declarations (allowing optional precision qualifiers)
      const missingUniforms = [];
      if (!/uniform\s+(?:(?:lowp|mediump|highp)\s+)?float\s+iTime\s*;/.test(fragmentSource)) {
        missingUniforms.push("uniform float iTime;");
      }
      if (!/uniform\s+(?:(?:lowp|mediump|highp)\s+)?vec2\s+iResolution\s*;/.test(fragmentSource)) {
        missingUniforms.push("uniform vec2 iResolution;");
      }
      if (!/uniform\s+(?:(?:lowp|mediump|highp)\s+)?float\s+u_audio\s*;/.test(fragmentSource)) {
        missingUniforms.push("uniform float u_audio;");
      }
      if (missingUniforms.length > 0) {
        return {
          ok: false,
          error: `Missing required uniform declaration(s): ${missingUniforms.join(" ")}`
        };
      }

      if (!this.gl || !this.vertexShader) {
        return { ok: false, error: "Off-screen WebGL sandbox context is unavailable." };
      }

      const gl = this.gl;
      let frag = null;
      let prog = null;

      try {
        frag = gl.createShader(gl.FRAGMENT_SHADER);
        gl.shaderSource(frag, fragmentSource);
        gl.compileShader(frag);

        if (!gl.getShaderParameter(frag, gl.COMPILE_STATUS)) {
          const log = (gl.getShaderInfoLog(frag) || "Unknown GLSL compilation error.").trim();
          return { ok: false, error: log };
        }

        prog = gl.createProgram();
        gl.attachShader(prog, this.vertexShader);
        gl.attachShader(prog, frag);
        gl.linkProgram(prog);

        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          const linkLog = (gl.getProgramInfoLog(prog) || "Unknown WebGL program link error.").trim();
          return { ok: false, error: linkLog };
        }

        // Perform off-screen 64x64 probe render to catch runtime black-screen shaders
        gl.viewport(0, 0, 64, 64);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(prog);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
        const posLoc = gl.getAttribLocation(prog, "a_position");
        if (posLoc >= 0) {
          gl.enableVertexAttribArray(posLoc);
          gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
        }

        const uTime = gl.getUniformLocation(prog, "iTime");
        const uRes = gl.getUniformLocation(prog, "iResolution");
        const uAud = gl.getUniformLocation(prog, "u_audio");
        if (uTime !== null) gl.uniform1f(uTime, 2.35);
        if (uRes !== null) gl.uniform2f(uRes, 64.0, 64.0);
        if (uAud !== null) gl.uniform1f(uAud, 0.65);

        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.readPixels(0, 0, 64, 64, gl.RGBA, gl.UNSIGNED_BYTE, this.pixelBuf);

        let maxChannel = 0;
        for (let i = 0; i < this.pixelBuf.length; i += 4) {
          const m = Math.max(this.pixelBuf[i], this.pixelBuf[i + 1], this.pixelBuf[i + 2]);
          if (m > maxChannel) maxChannel = m;
          if (maxChannel > 8) break;
        }

        if (maxChannel <= 3) {
          return {
            ok: false,
            error: "Shader compiled, but off-screen render produced a solid black frame (all RGB <= 3/255). Check color intensity, division, or exp/pow math."
          };
        }

        return { ok: true, error: null };
      } finally {
        if (prog) gl.deleteProgram(prog);
        if (frag) gl.deleteShader(frag);
      }
    }
  }

  window.AICoArtist.ShaderCanvasRenderer = ShaderCanvasRenderer;
  window.AICoArtist.OffscreenShaderSandbox = OffscreenShaderSandbox;
})();
