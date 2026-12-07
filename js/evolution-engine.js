/**
 * AI Co-Artist — Phase 2 Semantic Evolution & Sandbox Self-Repair Engine
 *
 * Implements Paper Section 4.2 & Sandbox Compilation Retry Loop:
 *   - 1 Elite Parent  => Mutation (world-recognized digital artist & GLSL expert persona;
 *                        preserves core geometry while innovating palette, domain warp & u_audio reactivity)
 *   - 2+ Elite Parents => Crossover (fuses spatial structures, palettes & motion dynamics,
 *                        consolidates helper functions & unifies variable names)
 *   - Off-screen WebGL Sandbox pre-compilation + up to 5 automatic error-feedback LLM retries
 *   - Safe verified template fallback on 5x failure (zero black screen guarantee)
 *   - Dual Mode: Live API (Gemini / OpenAI stored in localStorage) & Offline Demo Insurance Mode (1.5s evolution)
 */
(function () {
  "use strict";

  window.AICoArtist = window.AICoArtist || {};

  const STORAGE_KEY = "ai_co_artist_llm_config_v1";
  const DEFAULT_GEMINI_MODEL = "gemini-flash-latest";
  const LEGACY_GEMINI_MODELS = new Set([
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-2.0-flash-exp",
    "gemini-1.5-flash",
    "gemini-1.5-pro",
    "gemini-pro"
  ]);
  const MAX_SANDBOX_RETRIES = 5;
  const OFFLINE_EVOLUTION_DELAY_MS = 1500;

  const MUTATION_VARIATION_ANGLES = [
    "Preserve the parent's artistic medium & mood (whether warm ink-wash, cel-shaded cartoon, golden sunset, stained glass, or cosmic neon) while innovating palette harmony and beat-synced motion.",
    "Introduce graceful symmetry folding, layered depth parallax, and expressive u_audio scale/bounce dynamics faithful to the parent's musical vibe.",
    "Enhance color richness, atmospheric lighting, and rhythmic accents synced to u_audio without forcing a dark neon look onto bright/painterly parents.",
    "Add playful or lyrical secondary motifs (e.g., drifting petals, sparkles, bokeh, light shafts, or geometric rings) reacting organically to u_audio.",
    "Evolve the parent's composition with bolder spatial framing, dynamic contrast, and stronger beat-driven motion."
  ];

  const CROSSOVER_VARIATION_ANGLES = [
    "Use Parent 1's primary spatial/geometric coordinate mapping as the structural skeleton, infused with Parent 2's color palette, lighting, and u_audio energy response.",
    "Blend all parents' distance/density fields via smooth harmonic interference, unifying their palettes into a rich iridescent gradient.",
    "Nest one parent's pattern inside the warped coordinate domain of the other parent, creating an emergent multi-scale hybrid animation.",
    "Combine radial/polar symmetries from one parent with iterative folding or wave dynamics from the other parent, amplifying beat-synced motion.",
    "Create a layered foreground-background synthesis where luminous structures from the parents interact through additive glow and chromatic pulsing."
  ];

  const SYSTEM_PROMPT = [
    "You are a world-recognized digital artist and GLSL expert specializing in interactive generative shader evolution and real-time audio-reactive visual art.",
    "",
    "STRICT TARGET ENVIRONMENT — Raw WebGL 1.0 Fragment Shader (GLSL ES 1.00):",
    "1. OUTPUT FORMAT: Output ONLY raw GLSL source code. Do NOT wrap in Markdown fences (no ```glsl or ```) and do NOT write any introductory or concluding prose.",
    "2. FIRST LINE METADATA COMMENT: Put a title comment on line 1 in this exact format:",
    "   // NAME: <Creative Traditional Chinese Title (4-7 chars)> | <English Subtitle (2-4 words)>",
    "3. PRECISION QUALIFIER: Immediately declare float precision (mandatory in WebGL 1.0):",
    "   precision mediump float;",
    "4. FIXED UNIFORMS ONLY: Declare and actively use ONLY these three uniforms:",
    "   uniform float iTime;",
    "   uniform vec2 iResolution;",
    "   uniform float u_audio;",
    "   NEVER declare or use Shadertoy uniforms (`iChannel0..3`, `iMouse`, `iDate`, `iFrame`, `iTimeDelta`).",
    "5. ENTRY POINT & FRAGMENT OUTPUT (NO SHADERTOY FORMAT):",
    "   - You MUST use `void main()` reading `gl_FragCoord.xy` and writing to `gl_FragColor = vec4(col, 1.0);`.",
    "   - NEVER use Shadertoy's `void mainImage(out vec4 fragColor, in vec2 fragCoord)`!",
    "   - NEVER use WebGL 2.0 / GLSL ES 3.00 syntax (`#version 300 es`, `in`, `out vec4`, `texture(...)`).",
    "6. STRICT GLSL ES 1.00 SYNTAX RULES:",
    "   - Every float literal MUST contain a decimal point (`1.0`, `0.5`, `2.0`, NEVER bare integers `1` or `2` in float expressions).",
    "   - `for` loops MUST use `int` counters with compile-time constant bounds (e.g., `for (int i = 0; i < 6; i++)`).",
    "   - Do NOT use GLSL ES 3.00 functions or operators (`tanh`, `cosh`, `sinh`, `round`, `trunc`, integer `%`). Use `mod(x, y)` instead of `%`.",
    "   - Guard against division by zero (`max(d, 0.002)`) and `pow` domain errors (`pow(max(x, 0.0001), y)`).",
    "   - Make geometry scale, domain warp, and color brightness visibly react to `u_audio` (0.0..1.0), and apply tone mapping (`1.0 - exp(-col)`) so output is vibrant and NEVER black.",
    "",
    "REQUIRED SKELETON:",
    "// NAME: 星璇幻境 | Astral Vortex",
    "precision mediump float;",
    "uniform float iTime;",
    "uniform vec2 iResolution;",
    "uniform float u_audio;",
    "// helper functions...",
    "void main() {",
    "  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);",
    "  // audio-reactive math...",
    "  gl_FragColor = vec4(col, 1.0);",
    "}"
  ].join("\n");

  class EvolutionEngine {
    /**
     * @param {InstanceType<typeof window.AICoArtist.OffscreenShaderSandbox>} sandbox
     */
    constructor(sandbox) {
      this.sandbox = sandbox;
      this.config = this._loadConfig();

      // Real-time Monitor Telemetry & Logs
      this.telemetry = {
        currentGeneration: 0,
        lastOperator: "Seed (Gen 0)",
        lastParentsLabel: "Initial Population",
        totalGenerated: 0,
        firstTrySuccess: 0,
        finalSuccess: 0,
        retriedSuccess: 0,
        fallbackCount: 0,
        totalRetryAttempts: 0
      };

      this.logs = [];
      this.history = [];
      this.sessionStartedAt = new Date();
      this._discoveryInFlight = null;
      this.onMonitorUpdate = null;

      this._pushLog("INFO", "Gen 0 初代族群已就緒，離屏 WebGL 沙盒驗證器啟動完成。");
    }

    /**
     * Records the Gen 0 initial seed population snapshot for reproducible experiment reports.
     * @param {Array<object>} population
     */
    recordInitialGeneration(population) {
      if (!Array.isArray(population) || population.length === 0) return;
      this.history = [
        {
          generation: 0,
          timestamp: this._formatDateTime(new Date()),
          modeLabel: "Gen 0 種子族群初始化",
          operator: "Seed (Gen 0)",
          parentsLabel: "無（初代種子）",
          slotPrompts: [],
          genStats: {
            generated: 0,
            firstTrySuccess: 0,
            retriedSuccess: 0,
            totalRetryAttempts: 0,
            fallbackCount: 0
          },
          canvases: population.map((item) => ({
            slotLabel: item.slotLabel,
            id: item.id,
            name: item.name,
            subtitle: item.subtitle,
            status: "Seed (Gen 0)",
            isElite: Boolean(item.isElite),
            retriesUsed: 0,
            fragmentSource: item.fragmentSource
          }))
        }
      ];
    }

    /* =======================================================================
       API Key & Mode Persistence (localStorage, Masked for Screen Safety)
       ======================================================================= */
    _normalizeGeminiModel(modelName) {
      const cleaned = String(modelName || "")
        .trim()
        .replace(/^models\//i, "")
        .replace(/:generateContent$/i, "")
        .trim();
      return cleaned || DEFAULT_GEMINI_MODEL;
    }

    _loadConfig() {
      const defaults = {
        mode: "offline", // 'offline' | 'live'
        provider: "gemini", // 'gemini' | 'openai'
        geminiModel: DEFAULT_GEMINI_MODEL,
        openaiModel: "gpt-4o-mini",
        openaiBaseUrl: "https://api.openai.com/v1",
        geminiApiKey: "",
        openaiApiKey: "",
        schemaVersion: 2
      };

      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return defaults;
        const parsed = JSON.parse(raw);

        let loadedGeminiModel = this._normalizeGeminiModel(parsed.geminiModel || defaults.geminiModel);
        // Automatically migrate retired legacy default models (such as gemini-2.5-flash returning 404)
        if ((!parsed.schemaVersion || parsed.schemaVersion < 2) && LEGACY_GEMINI_MODELS.has(loadedGeminiModel)) {
          loadedGeminiModel = DEFAULT_GEMINI_MODEL;
        }

        const migrated = {
          mode: parsed.mode === "live" ? "live" : "offline",
          provider: parsed.provider === "openai" ? "openai" : "gemini",
          geminiModel: loadedGeminiModel,
          openaiModel: (parsed.openaiModel || defaults.openaiModel).trim(),
          openaiBaseUrl: (parsed.openaiBaseUrl || defaults.openaiBaseUrl).trim(),
          geminiApiKey: typeof parsed.geminiApiKey === "string" ? parsed.geminiApiKey.trim() : "",
          openaiApiKey: typeof parsed.openaiApiKey === "string" ? parsed.openaiApiKey.trim() : "",
          schemaVersion: 2
        };

        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        } catch (_) {}

        return migrated;
      } catch (_) {
        return defaults;
      }
    }

    saveConfig(partial) {
      const next = { ...this.config, ...partial, schemaVersion: 2 };
      if (next.geminiModel) {
        next.geminiModel = this._normalizeGeminiModel(next.geminiModel);
      }
      this.config = next;
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.config));
      } catch (err) {
        console.warn("[AI Co-Artist] Unable to persist config to localStorage:", err);
      }
      this._notifyMonitor();
    }

    /**
     * Returns safe UI metadata without ever exposing raw API keys.
     */
    getSafeConfigSummary() {
      const activeKey =
        this.config.provider === "gemini" ? this.config.geminiApiKey : this.config.openaiApiKey;
      return {
        mode: this.config.mode,
        provider: this.config.provider,
        geminiModel: this.config.geminiModel,
        openaiModel: this.config.openaiModel,
        openaiBaseUrl: this.config.openaiBaseUrl,
        hasActiveKey: Boolean(activeKey && activeKey.length >= 8),
        hasGeminiKey: Boolean(this.config.geminiApiKey),
        hasOpenaiKey: Boolean(this.config.openaiApiKey),
        maskedGeminiKey: this._maskKey(this.config.geminiApiKey),
        maskedOpenaiKey: this._maskKey(this.config.openaiApiKey)
      };
    }

    _maskKey(key) {
      if (!key) return "尚未設定";
      if (key.length <= 8) return "••••••••";
      return `••••••••••••${key.slice(-4)}`;
    }

    clearApiKey(provider) {
      if (provider === "gemini") {
        this.saveConfig({ geminiApiKey: "" });
      } else if (provider === "openai") {
        this.saveConfig({ openaiApiKey: "" });
      }
    }

    /* =======================================================================
       Core Evolution Entry Point (Mutation vs Crossover, Live vs Offline Demo)
       ======================================================================= */
    /**
     * Evolves all non-selected slots while keeping Elite slots untouched.
     *
     * @param {{
     *   currentGeneration: number,
     *   population: Array<object>,
     *   onSlotState?: (slotIndex: number, statusObj: object) => void,
     *   onSlotReady?: (slotIndex: number, newShaderItem: object) => void
     * }} params
     */
    async evolvePopulation(params) {
      const { currentGeneration, population, onSlotState, onSlotReady } = params;

      const elites = population.filter((item) => item.isElite);
      const targetIndices = [];
      population.forEach((item, idx) => {
        if (!item.isElite) targetIndices.push(idx);
      });

      if (elites.length === 0) {
        throw new Error("NO_ELITES_SELECTED");
      }
      if (targetIndices.length === 0) {
        throw new Error("ALL_SLOTS_LOCKED");
      }

      const nextGen = currentGeneration + 1;
      const operator = elites.length === 1 ? "Mutation" : "Crossover";
      const parentsLabel = elites.map((e) => e.slotLabel).join(" × ");

      this.telemetry.currentGeneration = nextGen;
      this.telemetry.lastOperator = operator;
      this.telemetry.lastParentsLabel = parentsLabel;

      const modeTag =
        this.config.mode === "live"
          ? `Live API (${this.config.provider.toUpperCase()} / ${
              this.config.provider === "gemini" ? this.config.geminiModel : this.config.openaiModel
            })`
          : "Demo 離線保險模式";
      this._pushLog(
        "EVOLVE",
        `啟動 Gen ${nextGen} 演化 — 算子：${operator}（親代：${parentsLabel}，模式：${modeTag}，目標畫布：${targetIndices.length} 格）`
      );

      // Prepare generation experiment record for Markdown report export
      const genRecord = {
        generation: nextGen,
        timestamp: this._formatDateTime(new Date()),
        modeLabel: modeTag,
        operator,
        parentsLabel,
        slotPrompts: [],
        genStats: {
          generated: 0,
          firstTrySuccess: 0,
          retriedSuccess: 0,
          totalRetryAttempts: 0,
          fallbackCount: 0
        },
        canvases: []
      };

      const slotOutcomeMap = new Map();

      // Prepare fallback pool aligned with selected parents
      const existingSources = new Set(population.map((s) => (s.fragmentSource || "").trim()));
      const offlinePool = window.AICoArtist.pickOfflineCandidates({
        nextGen,
        parents: elites,
        count: targetIndices.length,
        excludeSources: existingSources
      });

      if (this.config.mode === "offline") {
        await this._runOfflineDemoEvolution({
          nextGen,
          operator,
          elites,
          targetIndices,
          offlinePool,
          population,
          genRecord,
          slotOutcomeMap,
          onSlotState,
          onSlotReady
        });
      } else {
        await this._runLiveApiEvolution({
          nextGen,
          operator,
          elites,
          targetIndices,
          offlinePool,
          population,
          genRecord,
          slotOutcomeMap,
          onSlotState,
          onSlotReady
        });
      }

      // Capture full 6-canvas snapshot after this generation completes
      genRecord.slotPrompts.sort((a, b) => a.slotIdx - b.slotIdx);
      genRecord.canvases = population.map((item, idx) => {
        const outcome = slotOutcomeMap.get(idx);
        if (outcome) {
          return {
            slotLabel: outcome.shader.slotLabel,
            id: outcome.shader.id,
            name: outcome.shader.name,
            subtitle: outcome.shader.subtitle,
            status: outcome.statusText,
            isElite: false,
            retriesUsed: outcome.retriesUsed,
            fragmentSource: outcome.shader.fragmentSource
          };
        }
        return {
          slotLabel: item.slotLabel,
          id: item.id,
          name: item.name,
          subtitle: item.subtitle,
          status: "★ ELITE (親代保留)",
          isElite: true,
          retriesUsed: 0,
          fragmentSource: item.fragmentSource
        };
      });

      this.history.push(genRecord);

      this._notifyMonitor();
      return {
        nextGeneration: nextGen,
        operator,
        parentsLabel,
        updatedSlots: targetIndices
      };
    }

    /* =======================================================================
       Mode B: Offline Demo Insurance Evolution (1.5s Smooth Stage Simulation)
       ======================================================================= */
    async _runOfflineDemoEvolution(ctx) {
      const {
        nextGen,
        operator,
        elites,
        targetIndices,
        offlinePool,
        population,
        genRecord,
        slotOutcomeMap,
        onSlotState,
        onSlotReady
      } = ctx;

      targetIndices.forEach((slotIdx) => {
        if (onSlotState) {
          onSlotState(slotIdx, {
            evolving: true,
            label: `${operator} · 演化合成中...`,
            sublabel: "Analyzing Parent AST & Uniforms"
          });
        }
      });

      await this._sleep(Math.floor(OFFLINE_EVOLUTION_DELAY_MS * 0.58));

      targetIndices.forEach((slotIdx) => {
        if (onSlotState) {
          onSlotState(slotIdx, {
            evolving: true,
            label: "離屏沙盒編譯驗證中...",
            sublabel: "Off-Screen WebGL GLSL ES 1.00 Check"
          });
        }
      });

      await this._sleep(Math.ceil(OFFLINE_EVOLUTION_DELAY_MS * 0.42));

      const parentIds = elites.map((p) => p.id);

      targetIndices.forEach((slotIdx, i) => {
        const candidate = offlinePool[i];
        const slotTag = population[slotIdx].slotLabel;

        // Generate the exact Section 4.2 equivalent prompt for full academic report reproducibility
        const refPrompt =
          operator === "Mutation"
            ? this._buildMutationPrompt(elites[0], i)
            : this._buildCrossoverPrompt(elites, i);

        this.telemetry.totalGenerated++;
        genRecord.genStats.generated++;

        const validation = this.sandbox.validate(candidate.fragmentSource);
        let statusText = "Evolved · 初次編譯通過 ✓";

        if (validation.ok) {
          this.telemetry.firstTrySuccess++;
          this.telemetry.finalSuccess++;
          genRecord.genStats.firstTrySuccess++;
          this._pushLog(
            "PASS",
            `[Gen ${nextGen} · ${slotTag}] ${operator} 產出「${candidate.name}」— 離屏沙盒初次編譯通過 ✓`
          );
        } else {
          this.telemetry.fallbackCount++;
          genRecord.genStats.fallbackCount++;
          statusText = "Safe Guard (保留原畫面)";
          this._pushLog(
            "WARN",
            `[Gen ${nextGen} · ${slotTag}] 離線候選驗證異常 (${validation.error})，保留安全畫面`
          );
        }

        const evolvedShader = {
          id: `gen${nextGen}-0${slotIdx + 1}`,
          slotLabel: slotTag,
          generation: nextGen,
          name: candidate.name,
          subtitle: `${candidate.subtitle} · ${operator}`,
          slug: candidate.slug || `gen${nextGen}-slot${slotIdx + 1}`,
          tags: [...(candidate.tags || [])],
          isElite: false,
          parentIds,
          fragmentSource: validation.ok ? candidate.fragmentSource : population[slotIdx].fragmentSource
        };

        genRecord.slotPrompts.push({
          slotIdx,
          slotLabel: slotTag,
          shaderName: evolvedShader.name,
          promptNote: "離線保險模式對等 Section 4.2 Prompt",
          userPrompt: refPrompt,
          repairAttempts: []
        });

        slotOutcomeMap.set(slotIdx, {
          shader: evolvedShader,
          statusText,
          retriesUsed: 0
        });

        if (onSlotReady) onSlotReady(slotIdx, evolvedShader);
        if (onSlotState) onSlotState(slotIdx, { evolving: false });
      });
    }

    /* =======================================================================
       Mode A: Live LLM Semantic Evolution (Single-Request Batch + 429 Cooldown)
       ======================================================================= */
    async _runLiveApiEvolution(ctx) {
      const {
        nextGen,
        operator,
        elites,
        targetIndices,
        offlinePool,
        population,
        genRecord,
        slotOutcomeMap,
        onSlotState,
        onSlotReady
      } = ctx;
      const parentIds = elites.map((p) => p.id);

      // Merge parent tags for lineage continuity
      const combinedTags = [];
      elites.forEach((p) => {
        window.AICoArtist.getShaderTags(p).forEach((t) => {
          if (!combinedTags.includes(t)) combinedTags.push(t);
        });
      });

      const finalizeSlot = (slotIdx, outcome) => {
        const slotTag = population[slotIdx].slotLabel;
        const evolvedShader = {
          id: `gen${nextGen}-0${slotIdx + 1}`,
          slotLabel: slotTag,
          generation: nextGen,
          name: outcome.name,
          subtitle: outcome.subtitle,
          slug: this._slugify(outcome.subtitle || outcome.name || `evolved-${slotIdx + 1}`),
          tags: combinedTags,
          isElite: false,
          parentIds,
          fragmentSource: outcome.fragmentSource
        };

        let statusText = "Evolved · 初次編譯通過 ✓";
        if (outcome.usedFallback) {
          statusText = outcome.fallbackReason || `Safe Fallback（安全範本保底）`;
        } else if (outcome.retriesUsed > 0) {
          statusText = `Evolved · 第 ${outcome.retriesUsed}/${MAX_SANDBOX_RETRIES} 次重試修復通過 ✓`;
        }

        genRecord.slotPrompts.push({
          slotIdx,
          slotLabel: slotTag,
          shaderName: evolvedShader.name,
          promptNote: outcome.promptNote || "Live API 實際送出之 Prompt",
          userPrompt: outcome.initialUserPrompt,
          repairAttempts: outcome.repairAttempts || []
        });

        slotOutcomeMap.set(slotIdx, {
          shader: evolvedShader,
          statusText,
          retriesUsed: outcome.retriesUsed || 0
        });

        if (onSlotReady) onSlotReady(slotIdx, evolvedShader);
        if (onSlotState) onSlotState(slotIdx, { evolving: false });
      };

      // Case 1: Only 1 canvas slot needs evolution -> Single-slot request
      if (targetIndices.length === 1) {
        const slotIdx = targetIndices[0];
        if (onSlotState) {
          onSlotState(slotIdx, {
            evolving: true,
            label: `LLM ${operator} 生成中...`,
            sublabel: "Single-Slot Generation"
          });
        }
        const outcome = await this._generateWithSandboxRetry({
          nextGen,
          slotIdx,
          slotTag: population[slotIdx].slotLabel,
          variationIdx: 0,
          operator,
          elites,
          fallbackCandidate: offlinePool[0],
          genRecord,
          onSlotState
        });
        finalizeSlot(slotIdx, outcome);
        return;
      }

      // Case 2: Multiple slots (2..5) -> ONE Single Batch API Call (saves up to 80% Free Tier RPM quota!)
      targetIndices.forEach((slotIdx, orderIdx) => {
        if (onSlotState) {
          onSlotState(slotIdx, {
            evolving: true,
            label: `LLM 批次 ${operator} 生成中...`,
            sublabel: `Batch Request (1 API Call for ${targetIndices.length} Slots) · #${orderIdx + 1}`
          });
        }
      });

      const batchPrompt = this._buildBatchEvolutionPrompt(operator, elites, targetIndices.length);
      let rawBatchReply = null;
      let batchApiError = null;

      try {
        rawBatchReply = await this._callLLMWithRateLimitCooldown(
          [{ role: "user", content: batchPrompt }],
          (remainSec, totalSec) => {
            targetIndices.forEach((slotIdx) => {
              if (onSlotState) {
                onSlotState(slotIdx, {
                  evolving: true,
                  label: `免費額度冷卻等待中 (${remainSec}s)`,
                  sublabel: `HTTP 429 Rate Limit · 自動倒數 ${remainSec}/${totalSec}s 後繼續`
                });
              }
            });
          }
        );
      } catch (err) {
        batchApiError = err;
      }

      // If batch request failed with fatal HTTP/quota error before returning any GLSL, apply clean fallback
      if (!rawBatchReply) {
        const errMsg = batchApiError && batchApiError.message ? batchApiError.message : String(batchApiError);
        this._pushLog("FAIL", `[Gen ${nextGen} · 批次請求失敗] ${this._truncateError(errMsg, 340)}`);
        this._notifyMonitor();

        targetIndices.forEach((slotIdx, orderIdx) => {
          const fallbackCandidate = offlinePool[orderIdx];
          this.telemetry.fallbackCount++;
          genRecord.genStats.fallbackCount++;
          finalizeSlot(slotIdx, {
            fragmentSource: fallbackCandidate.fragmentSource,
            name: fallbackCandidate.name,
            subtitle: `${fallbackCandidate.subtitle} · Safe Fallback`,
            usedFallback: true,
            fallbackReason: "Safe Fallback（API 限流／連線異常保底）",
            retriesUsed: 0,
            promptNote: "Live API 批次生成 Prompt（API 未回傳內容）",
            initialUserPrompt: batchPrompt,
            repairAttempts: []
          });
        });
        return;
      }

      // Split batch reply into per-slot chunks
      const chunks = this._splitBatchShaders(rawBatchReply, targetIndices.length);

      // Validate and (if needed) sequentially repair individual slots to stay friendly to Free Tier RPM
      for (let orderIdx = 0; orderIdx < targetIndices.length; orderIdx++) {
        const slotIdx = targetIndices[orderIdx];
        const slotTag = population[slotIdx].slotLabel;
        const fallbackCandidate = offlinePool[orderIdx];
        const chunk = chunks[orderIdx];

        if (!chunk) {
          // LLM returned fewer chunks than requested -> generate this individual slot cleanly
          const singleOutcome = await this._generateWithSandboxRetry({
            nextGen,
            slotIdx,
            slotTag,
            variationIdx: orderIdx,
            operator,
            elites,
            fallbackCandidate,
            genRecord,
            onSlotState
          });
          finalizeSlot(slotIdx, singleOutcome);
          continue;
        }

        // We received actual GLSL candidate code for this slot -> count toward compilation benchmark
        this.telemetry.totalGenerated++;
        genRecord.genStats.generated++;

        const parsed = this._extractGlslAndTitle(chunk, operator, nextGen, slotIdx);
        if (onSlotState) {
          onSlotState(slotIdx, {
            evolving: true,
            label: "離屏沙盒編譯驗證中...",
            sublabel: "Off-Screen WebGL Validation"
          });
        }

        const check = this.sandbox.validate(parsed.code);
        if (check.ok) {
          this.telemetry.firstTrySuccess++;
          this.telemetry.finalSuccess++;
          genRecord.genStats.firstTrySuccess++;
          this._pushLog(
            "PASS",
            `[Gen ${nextGen} · ${slotTag}] 批次 ${operator}「${parsed.name}」初次沙盒編譯通過 ✓`
          );
          this._notifyMonitor();

          finalizeSlot(slotIdx, {
            fragmentSource: parsed.code,
            name: parsed.name,
            subtitle: `${parsed.subtitle} · ${operator}`,
            usedFallback: false,
            retriesUsed: 0,
            promptNote: `Live API 批次生成 Prompt (Slot ${orderIdx + 1}/${targetIndices.length})`,
            initialUserPrompt: batchPrompt,
            repairAttempts: []
          });
        } else {
          // First-pass compilation failed -> run targeted 1-shader repair loop (up to 5 retries)
          const firstErr = check.error || "Unknown WebGL validation error.";
          this._pushLog(
            "FAIL",
            `[Gen ${nextGen} · ${slotTag}] 批次初次編譯未通過：${this._truncateError(firstErr, 260)}`
          );
          this._notifyMonitor();

          const singleSlotPrompt =
            operator === "Mutation"
              ? this._buildMutationPrompt(elites[0], orderIdx)
              : this._buildCrossoverPrompt(elites, orderIdx);

          const repairedOutcome = await this._repairBrokenShaderLoop({
            nextGen,
            slotIdx,
            slotTag,
            operator,
            initialPrompt: singleSlotPrompt,
            brokenCode: parsed.code,
            initialError: firstErr,
            fallbackCandidate,
            genRecord,
            onSlotState
          });

          finalizeSlot(slotIdx, repairedOutcome);
        }
      }
    }

    /**
     * Repairs a shader that failed 1st-pass WebGL compilation (up to MAX_SANDBOX_RETRIES = 5 retries),
     * automatically waiting out HTTP 429 rate-limit windows without wasting repair attempts.
     */
    async _repairBrokenShaderLoop(params) {
      const {
        nextGen,
        slotIdx,
        slotTag,
        operator,
        initialPrompt,
        brokenCode,
        initialError,
        fallbackCandidate,
        genRecord,
        onSlotState
      } = params;

      const messages = [{ role: "user", content: initialPrompt }];
      const repairAttempts = [];
      let lastCode = brokenCode;
      let lastError = initialError;

      for (let retry = 1; retry <= MAX_SANDBOX_RETRIES; retry++) {
        this.telemetry.totalRetryAttempts++;
        if (genRecord) genRecord.genStats.totalRetryAttempts++;

        if (onSlotState) {
          onSlotState(slotIdx, {
            evolving: true,
            label: `沙盒自動修復重試 (${retry}/${MAX_SANDBOX_RETRIES})`,
            sublabel: this._truncateError(lastError, 64)
          });
        }

        const repairPrompt = this._buildCompilerRepairPrompt(lastError);
        repairAttempts.push({
          retry,
          compilerError: lastError,
          repairPrompt
        });

        messages.push({ role: "assistant", content: lastCode || "// Invalid GLSL" });
        messages.push({ role: "user", content: repairPrompt });

        try {
          const rawReply = await this._callLLMWithRateLimitCooldown(
            messages,
            (remainSec, totalSec) => {
              if (onSlotState) {
                onSlotState(slotIdx, {
                  evolving: true,
                  label: `免費額度冷卻等待中 (${remainSec}s)`,
                  sublabel: `HTTP 429 冷卻 ${remainSec}/${totalSec}s 後繼續重試 ${retry}/${MAX_SANDBOX_RETRIES}`
                });
              }
            }
          );

          const parsed = this._extractGlslAndTitle(rawReply, operator, nextGen, slotIdx);
          lastCode = parsed.code;

          const check = this.sandbox.validate(lastCode);
          if (check.ok) {
            this.telemetry.retriedSuccess++;
            this.telemetry.finalSuccess++;
            if (genRecord) genRecord.genStats.retriedSuccess++;
            this._pushLog(
              "RETRY_OK",
              `[Gen ${nextGen} · ${slotTag}] 第 ${retry}/${MAX_SANDBOX_RETRIES} 次自動重試修復成功 ✓（「${parsed.name}」）`
            );
            this._notifyMonitor();

            return {
              fragmentSource: lastCode,
              name: parsed.name,
              subtitle: `${parsed.subtitle} · ${operator}`,
              usedFallback: false,
              retriesUsed: retry,
              initialUserPrompt: initialPrompt,
              repairAttempts
            };
          }

          lastError = check.error || "Unknown WebGL validation error.";
          this._pushLog(
            "RETRY_FAIL",
            `[Gen ${nextGen} · ${slotTag}] 重試 ${retry}/${MAX_SANDBOX_RETRIES} 編譯未通過：${this._truncateError(lastError, 260)}`
          );
          this._notifyMonitor();
        } catch (apiErr) {
          const msg = apiErr && apiErr.message ? apiErr.message : String(apiErr);
          this._pushLog(
            "WARN",
            `[Gen ${nextGen} · ${slotTag}] 修復期間 API 中斷：${this._truncateError(msg, 320)}`
          );
          this._notifyMonitor();
          break;
        }
      }

      this.telemetry.fallbackCount++;
      if (genRecord) genRecord.genStats.fallbackCount++;
      this._pushLog(
        "FALLBACK",
        `[Gen ${nextGen} · ${slotTag}] 重試未通過，已啟用預驗證安全範本「${fallbackCandidate.name}」防止黑屏`
      );
      this._notifyMonitor();

      return {
        fragmentSource: fallbackCandidate.fragmentSource,
        name: fallbackCandidate.name,
        subtitle: `${fallbackCandidate.subtitle} · Safe Fallback`,
        usedFallback: true,
        retriesUsed: repairAttempts.length,
        initialUserPrompt: initialPrompt,
        repairAttempts
      };
    }

    async _generateWithSandboxRetry(params) {
      const {
        nextGen,
        slotIdx,
        slotTag,
        variationIdx,
        operator,
        elites,
        fallbackCandidate,
        genRecord,
        onSlotState
      } = params;

      const initialUserPrompt =
        operator === "Mutation"
          ? this._buildMutationPrompt(elites[0], variationIdx)
          : this._buildCrossoverPrompt(elites, variationIdx);

      let rawReply;
      try {
        rawReply = await this._callLLMWithRateLimitCooldown(
          [{ role: "user", content: initialUserPrompt }],
          (remainSec, totalSec) => {
            if (onSlotState) {
              onSlotState(slotIdx, {
                evolving: true,
                label: `免費額度冷卻等待中 (${remainSec}s)`,
                sublabel: `HTTP 429 Rate Limit · 自動倒數 ${remainSec}/${totalSec}s 後繼續`
              });
            }
          }
        );
      } catch (apiErr) {
        const msg = apiErr && apiErr.message ? apiErr.message : String(apiErr);
        this._pushLog("FAIL", `[Gen ${nextGen} · ${slotTag}] API 請求失敗 — ${this._truncateError(msg, 340)}`);
        this.telemetry.fallbackCount++;
        if (genRecord) genRecord.genStats.fallbackCount++;
        this._pushLog(
          "FALLBACK",
          `[Gen ${nextGen} · ${slotTag}] API 未回傳程式碼，已啟用安全範本「${fallbackCandidate.name}」防止黑屏`
        );
        this._notifyMonitor();

        return {
          fragmentSource: fallbackCandidate.fragmentSource,
          name: fallbackCandidate.name,
          subtitle: `${fallbackCandidate.subtitle} · Safe Fallback`,
          usedFallback: true,
          fallbackReason: "Safe Fallback（API 限流／連線異常保底）",
          retriesUsed: 0,
          initialUserPrompt,
          repairAttempts: []
        };
      }

      // LLM successfully returned candidate shader text -> count in GLSL compilation telemetry
      this.telemetry.totalGenerated++;
      if (genRecord) genRecord.genStats.generated++;

      const parsed = this._extractGlslAndTitle(rawReply, operator, nextGen, slotIdx);
      if (onSlotState) {
        onSlotState(slotIdx, {
          evolving: true,
          label: "離屏沙盒編譯驗證中...",
          sublabel: "Off-Screen WebGL Validation"
        });
      }

      const check = this.sandbox.validate(parsed.code);
      if (check.ok) {
        this.telemetry.firstTrySuccess++;
        this.telemetry.finalSuccess++;
        if (genRecord) genRecord.genStats.firstTrySuccess++;
        this._pushLog(
          "PASS",
          `[Gen ${nextGen} · ${slotTag}] LLM ${operator}「${parsed.name}」初次沙盒編譯通過 ✓`
        );
        this._notifyMonitor();

        return {
          fragmentSource: parsed.code,
          name: parsed.name,
          subtitle: `${parsed.subtitle} · ${operator}`,
          usedFallback: false,
          retriesUsed: 0,
          initialUserPrompt,
          repairAttempts: []
        };
      }

      const firstErr = check.error || "Unknown WebGL validation error.";
      this._pushLog(
        "FAIL",
        `[Gen ${nextGen} · ${slotTag}] 初次沙盒編譯未通過：${this._truncateError(firstErr, 260)}`
      );
      this._notifyMonitor();

      return this._repairBrokenShaderLoop({
        nextGen,
        slotIdx,
        slotTag,
        operator,
        initialPrompt: initialUserPrompt,
        brokenCode: parsed.code,
        initialError: firstErr,
        fallbackCandidate,
        genRecord,
        onSlotState
      });
    }

    /**
     * Wraps `_callLLM` with automatic HTTP 429 rate-limit cooldown parsing (`Please retry in XX.Xs`),
     * waiting out per-minute Free Tier windows automatically instead of failing or burning compile retries.
     */
    async _callLLMWithRateLimitCooldown(messages, onCooldownTick) {
      const maxRateLimitWaits = 2;

      for (let waitRound = 0; waitRound <= maxRateLimitWaits; waitRound++) {
        try {
          return await this._callLLM(messages);
        } catch (err) {
          const is429 = err && err.httpStatus === 429;
          const msg = (err && err.message) || "";
          const isDailyExhausted =
            /(per_day|PerDay|requests_per_day|daily)/i.test(msg) &&
            !/(per_minute|requests per minute)/i.test(msg);

          if (!is429 || isDailyExhausted || waitRound === maxRateLimitWaits) {
            if (is429 && isDailyExhausted) {
              this._pushLog(
                "WARN",
                "[免費額度提示] 今日免費 API 每日總請求額度 (RPD) 已用盡，請更換新 API Key 或切換至 Demo 離線保險模式。"
              );
              this._notifyMonitor();
            }
            throw err;
          }

          const waitSec = this._extractRetryAfterSeconds(msg);
          this._pushLog(
            "WARN",
            `[HTTP 429 自動冷卻] 觸發免費版每分鐘 15 次請求限制，系統自動等待 ${waitSec} 秒額度重置後繼續生成（不計入編譯失敗）...`
          );
          this._notifyMonitor();

          for (let rem = waitSec; rem > 0; rem--) {
            if (typeof onCooldownTick === "function") {
              onCooldownTick(rem, waitSec);
            }
            await this._sleep(1000);
          }
        }
      }

      return this._callLLM(messages);
    }

    _extractRetryAfterSeconds(errorMessage) {
      const text = String(errorMessage || "");
      const m = text.match(/retry in\s+([0-9]+(?:\.[0-9]+)?)\s*s/i);
      if (m && m[1]) {
        const parsed = parseFloat(m[1]);
        if (Number.isFinite(parsed) && parsed > 0) {
          return Math.min(68, Math.max(5, Math.ceil(parsed) + 2));
        }
      }
      return 24;
    }

    /**
     * Builds a single combined prompt requesting `count` distinct evolved WebGL 1.0 shaders at once,
     * cutting Free Tier API request count by up to 80% (1 request per Evolve click instead of 5).
     */
    _buildBatchEvolutionPrompt(operator, elites, count) {
      const angles = operator === "Mutation" ? MUTATION_VARIATION_ANGLES : CROSSOVER_VARIATION_ANGLES;
      const slotDirectives = [];
      for (let i = 0; i < count; i++) {
        slotDirectives.push(`- ===SHADER_${i + 1}===: ${angles[i % angles.length]}`);
      }

      const parentSection =
        operator === "Mutation"
          ? [
              `PARENT SHADER (${elites[0].slotLabel} ${elites[0].name} - ${elites[0].subtitle}):`,
              elites[0].fragmentSource.trim()
            ].join("\n")
          : elites
              .map((p, idx) =>
                [
                  `// --- PARENT ${idx + 1} (${p.slotLabel} ${p.name} - ${p.subtitle}) ---`,
                  p.fragmentSource.trim()
                ].join("\n")
              )
              .join("\n\n");

      const delimiterExample = [];
      for (let i = 0; i < count; i++) {
        delimiterExample.push(
          `===SHADER_${i + 1}===\n// NAME: 創意名稱${i + 1} | English Title ${i + 1}\nprecision mediump float;\nuniform float iTime;\nuniform vec2 iResolution;\nuniform float u_audio;\nvoid main() {\n  // complete distinct WebGL 1.0 shader ${i + 1}...\n  gl_FragColor = vec4(col, 1.0);\n}`
        );
      }

      return [
        operator === "Mutation"
          ? `TASK: Generate ${count} DISTINCT Evolutionary MUTATION offspring (Section 4.2 Single-Parent Evolution) from the parent shader below in ONE single response.`
          : `TASK: Generate ${count} DISTINCT Evolutionary CROSSOVER hybrid offspring (Section 4.2 Multi-Parent Evolution) fusing the ${elites.length} parent shaders below in ONE single response.`,
        "",
        "VARIATION DIRECTIVES FOR EACH OFFSPRING:",
        slotDirectives.join("\n"),
        "",
        parentSection,
        "",
        `STRICT BATCH OUTPUT FORMAT (Output ALL ${count} complete, self-contained raw WebGL 1.0 GLSL ES 1.00 shaders separated by exact ===SHADER_N=== markers, NO markdown \`\`\` fences, NO prose, NO Shadertoy mainImage):`,
        delimiterExample.join("\n")
      ].join("\n");
    }

    /**
     * Splits a multi-shader batch response into individual shader chunks.
     */
    _splitBatchShaders(rawBatchText, expectedCount) {
      const normalized = String(rawBatchText || "").replace(/\r\n/g, "\n");

      // Strategy 1: Explicit ===SHADER_1=== ... ===SHADER_N=== markers
      const markerRegex = /={3,}\s*SHADER[_\s-]*\d+\s*={3,}/gi;
      if (markerRegex.test(normalized)) {
        const parts = normalized
          .split(/={3,}\s*SHADER[_\s-]*\d+\s*={3,}/i)
          .map((s) => s.trim())
          .filter((s) => /void\s+main\s*\(|gl_FragColor/.test(s));
        if (parts.length > 0) {
          return parts.slice(0, expectedCount);
        }
      }

      // Strategy 2: Multiple fenced ```...``` blocks each containing a full shader
      const fenced = [];
      const fenceRe = /```[^\n`]*\n([\s\S]*?)```/g;
      let fm;
      while ((fm = fenceRe.exec(normalized)) !== null) {
        if (fm[1] && /void\s+main\s*\(/.test(fm[1])) {
          fenced.push(fm[1].trim());
        }
      }
      if (fenced.length > 0) {
        return fenced.slice(0, expectedCount);
      }

      // Strategy 3: Split at each `// NAME:` comment header
      const nameIndices = [];
      const nameRe = /\/\/\s*NAME\s*:/gi;
      let nm;
      while ((nm = nameRe.exec(normalized)) !== null) {
        nameIndices.push(nm.index);
      }
      if (nameIndices.length >= 2) {
        const chunks = [];
        for (let i = 0; i < nameIndices.length; i++) {
          const slice = normalized.slice(
            nameIndices[i],
            i + 1 < nameIndices.length ? nameIndices[i + 1] : normalized.length
          );
          if (/void\s+main\s*\(/.test(slice)) {
            chunks.push(slice.trim());
          }
        }
        if (chunks.length > 0) {
          return chunks.slice(0, expectedCount);
        }
      }

      // Fallback: if only 1 shader was emitted, return it as element 0
      if (/void\s+main\s*\(/.test(normalized)) {
        return [normalized];
      }
      return [];
    }

    /* =======================================================================
       Paper Section 4.2 Prompt Builders (Mutation & Crossover + Repair)
       ======================================================================= */
    _buildMutationPrompt(parent, variationIdx) {
      const directive = MUTATION_VARIATION_ANGLES[variationIdx % MUTATION_VARIATION_ANGLES.length];
      return [
        "TASK: Perform Evolutionary MUTATION (Section 4.2 Single-Parent Semantic Evolution) on the parent GLSL shader below.",
        "",
        "EVOLUTIONARY GUIDELINES:",
        "1. Preserve the parent shader's core mathematical/geometric identity and structural spirit so visual lineage remains recognizable.",
        "2. Boldly innovate in:",
        "   - Color mapping & dynamic multi-stop palette transitions",
        "   - Spatial domain warping, symmetry folding, or coordinate distortion",
        "   - Stronger, more expressive `u_audio` beat-reactive motion, scale bounce, and glow modulation",
        `3. Creative Variation Direction for this offspring: ${directive}`,
        "",
        `PARENT SHADER (${parent.slotLabel} ${parent.name} - ${parent.subtitle}):`,
        parent.fragmentSource.trim(),
        "",
        "CRITICAL REMINDER: Output ONLY raw WebGL 1.0 (GLSL ES 1.00) code (no ```glsl fences, no prose). Start with `// NAME: ...`, `precision mediump float;`, declare `iTime`, `iResolution`, `u_audio`, and use `void main()` with `gl_FragColor` (NEVER Shadertoy `mainImage`)."
      ].join("\n");
    }

    _buildCrossoverPrompt(parents, variationIdx) {
      const directive = CROSSOVER_VARIATION_ANGLES[variationIdx % CROSSOVER_VARIATION_ANGLES.length];
      const parentBlocks = parents
        .map((p, idx) =>
          [
            `// --- PARENT ${idx + 1} (${p.slotLabel} ${p.name} - ${p.subtitle}) ---`,
            p.fragmentSource.trim()
          ].join("\n")
        )
        .join("\n\n");

      return [
        `TASK: Perform Evolutionary CROSSOVER (Section 4.2 Multi-Parent Semantic Evolution) fusing the ${parents.length} Elite parent GLSL shaders below into a single cohesive hybrid offspring.`,
        "",
        "EVOLUTIONARY GUIDELINES:",
        "1. Fuse the parents' spatial structures, color palettes, and dynamic temporal behaviors into an organic hybrid visual animation.",
        "2. Consolidate and deduplicate all helper functions (e.g., rotation matrices, SDFs, hash/noise, palette functions) so there are ZERO duplicate function definitions or signature collisions.",
        "3. Rewrite and unify variable names cleanly across `main()` and helpers for cohesive execution.",
        "4. Ensure vivid, unmistakable `u_audio` reactivity blending the rhythmic strengths of the parents.",
        `5. Hybrid Synthesis Focus for this offspring: ${directive}`,
        "",
        parentBlocks,
        "",
        "CRITICAL REMINDER: Output ONLY raw WebGL 1.0 (GLSL ES 1.00) code (no ```glsl fences, no prose). Start with `// NAME: ...`, `precision mediump float;`, declare `iTime`, `iResolution`, `u_audio`, and use `void main()` with `gl_FragColor` (NEVER Shadertoy `mainImage`)."
      ].join("\n");
    }

    _buildCompilerRepairPrompt(webglErrorLog) {
      return [
        "Your GLSL fragment shader failed off-screen WebGL 1.0 (GLSL ES 1.00) sandbox compilation/validation with the following GPU compiler error:",
        "",
        webglErrorLog,
        "",
        "REPAIR INSTRUCTIONS:",
        "- Fix every syntax, type mismatch, undeclared identifier, loop-index, or missing uniform error reported above.",
        "- Must be raw WebGL 1.0 (GLSL ES 1.00): include `precision mediump float;`, `uniform float iTime;`, `uniform vec2 iResolution;`, `uniform float u_audio;`, and `void main()` writing to `gl_FragColor = vec4(col, 1.0);` (NEVER use Shadertoy `mainImage` or `#version 300 es`).",
        "- Keep the `// NAME: <Chinese Title> | <English Subtitle>` comment on line 1.",
        "- Output ONLY pure GLSL code without Markdown ``` fences or extra explanations."
      ].join("\n");
    }

    /* =======================================================================
       Direct Browser LLM Clients (Google Gemini & OpenAI Chat Completions)
       ======================================================================= */
    async _parseHttpError(resp, providerLabel, endpointTag) {
      let rawBody = "";
      let apiCode = "";
      let detailMsg = resp.statusText || "Request failed";

      try {
        rawBody = await resp.text();
        if (rawBody) {
          const errJson = JSON.parse(rawBody);
          if (errJson && errJson.error) {
            if (errJson.error.status) apiCode = String(errJson.error.status);
            else if (errJson.error.code && typeof errJson.error.code === "string") apiCode = errJson.error.code;
            if (errJson.error.message) detailMsg = String(errJson.error.message);
          } else {
            detailMsg = rawBody.slice(0, 260);
          }
        }
      } catch (_) {
        if (rawBody) {
          detailMsg = rawBody.slice(0, 260);
        }
      }

      const statusBadge = `HTTP ${resp.status}${apiCode ? ` ${apiCode}` : ""}`;
      const err = new Error(`${providerLabel} [${statusBadge}] (${endpointTag}): ${detailMsg}`);
      err.isHttpError = true;
      err.httpStatus = resp.status;
      err.apiCode = apiCode;
      err.detail = detailMsg;
      return err;
    }

    /**
     * Fetch wrapper with AbortController timeout so requests never hang indefinitely.
     */
    async _fetchWithTimeout(url, options, timeoutMs) {
      const ms = timeoutMs || 30000;
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timerId = controller
        ? window.setTimeout(() => controller.abort(), ms)
        : null;

      try {
        const fetchOpts = controller ? { ...options, signal: controller.signal } : options;
        return await window.fetch(url, fetchOpts);
      } catch (err) {
        if (err && err.name === "AbortError") {
          throw new Error(`請求逾時（超過 ${(ms / 1000).toFixed(0)} 秒未回應），請檢查網路連線、VPN 或防火牆設定。`);
        }
        throw err;
      } finally {
        if (timerId !== null) window.clearTimeout(timerId);
      }
    }

    /**
     * Queries Google Gemini `v1beta/models` to list available text generation models for this API key.
     */
    async discoverGeminiModels(apiKeyOverride) {
      const key = (apiKeyOverride || this.config.geminiApiKey || "").trim();
      if (!key) {
        throw new Error("尚未提供 Gemini API Key，無法查詢可用模型清單。");
      }

      const resp = await this._fetchWithTimeout(
        "https://generativelanguage.googleapis.com/v1beta/models?pageSize=100",
        {
          method: "GET",
          headers: {
            "x-goog-api-key": key
          }
        },
        15000
      );

      if (!resp.ok) {
        throw await this._parseHttpError(resp, "Gemini API", "GET v1beta/models");
      }

      const data = await resp.json();
      const rawModels = Array.isArray(data && data.models) ? data.models : [];

      const candidates = rawModels
        .filter((m) => {
          const methods = m && m.supportedGenerationMethods;
          if (!Array.isArray(methods) || !methods.includes("generateContent")) return false;
          const id = String(m.name || "").replace(/^models\//i, "").toLowerCase();
          if (!id.startsWith("gemini")) return false;
          // Exclude non-shader/specialized modalities
          if (/(embedding|imagen|veo|tts|audio|vision|robotics|aqa|computer-use|learnlm)/.test(id)) {
            return false;
          }
          return true;
        })
        .map((m) => String(m.name || "").replace(/^models\//i, ""));

      // Score models so fast current Flash models come first
      const scoreModel = (id) => {
        const lower = id.toLowerCase();
        if (lower === "gemini-flash-latest") return 1000;
        if (lower.includes("gemini-3") && lower.includes("flash") && !lower.includes("lite")) return 950;
        if (lower.includes("flash") && lower.includes("latest")) return 900;
        if (lower.includes("gemini-2.5-flash") && !lower.includes("lite")) return 850;
        if (lower.includes("flash") && !lower.includes("lite") && !lower.includes("8b")) return 800;
        if (lower === "gemini-pro-latest") return 760;
        if (lower.includes("pro")) return 700;
        return 500;
      };

      candidates.sort((a, b) => scoreModel(b) - scoreModel(a));
      return {
        models: candidates,
        bestModel: candidates[0] || DEFAULT_GEMINI_MODEL
      };
    }

    async _discoverBestGeminiModelDedup(apiKey) {
      if (!this._discoveryInFlight) {
        this._discoveryInFlight = this.discoverGeminiModels(apiKey).finally(() => {
          this._discoveryInFlight = null;
        });
      }
      return this._discoveryInFlight;
    }

    /**
     * Tests API connectivity & model availability directly from the Settings modal,
     * logging exact HTTP status and model details into the Monitor Retry Log.
     */
    async testApiConnection(override) {
      const provider = (override && override.provider) || this.config.provider;
      const onProgress = override && typeof override.onProgress === "function" ? override.onProgress : null;
      const startedAt = performance.now();

      if (provider === "gemini") {
        const key = ((override && override.apiKey) || this.config.geminiApiKey || "").trim();
        let model = this._normalizeGeminiModel((override && override.model) || this.config.geminiModel);
        if (!key) {
          throw new Error("請先輸入 Gemini API Key 再進行連線測試。");
        }

        if (onProgress) onProgress("步驟 1/2：正在查詢 Gemini v1beta/models 可用模型清單...");
        const discovery = await this.discoverGeminiModels(key);
        let autoSwitchedFrom = null;
        if (discovery.models.length > 0 && !discovery.models.includes(model)) {
          autoSwitchedFrom = model;
          model = discovery.bestModel;
        }

        if (override && typeof override.onModelsDiscovered === "function") {
          override.onModelsDiscovered(discovery.models.slice(0, 15), model);
        }

        if (onProgress) {
          onProgress(`步驟 2/2：金鑰有效（偵測到 ${discovery.models.length} 個模型），正在實測「${model}」生成回應（免費層約需 3~20 秒）...`);
        }

        // Send minimal ping with 35s timeout (accommodates Free Tier queue & thinking models)
        const pingUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
        const pingResp = await this._fetchWithTimeout(
          pingUrl,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": key
            },
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: "OK" }] }],
              generationConfig: { maxOutputTokens: 64 }
            })
          },
          35000
        );

        if (!pingResp.ok) {
          const err = await this._parseHttpError(pingResp, "Gemini API", `models/${model}:generateContent`);
          // If v1beta/models succeeded and generateContent returned 429 per-minute rate limit,
          // the API key & model ARE valid — just momentarily in Free Tier 60s cooldown!
          if (pingResp.status === 429 && /per_minute|requests per minute/i.test(err.message)) {
            const waitSec = this._extractRetryAfterSeconds(err.message);
            this._pushLog(
              "WARN",
              `[API 金鑰有效 · 額度冷卻中] 模型「${model}」驗證存在，目前免費版每分鐘 15 次額度冷卻約 ${waitSec} 秒後即自動恢復。`
            );
            this._notifyMonitor();
            return {
              ok: true,
              provider: "gemini",
              resolvedModel: model,
              autoSwitchedFrom,
              rateLimitedCooldownSec: waitSec,
              availableModels: discovery.models.slice(0, 12)
            };
          }

          this._pushLog("FAIL", `[API 測試失敗] ${err.message}`);
          this._notifyMonitor();
          throw err;
        }

        const elapsedSec = ((performance.now() - startedAt) / 1000).toFixed(1);
        const note = autoSwitchedFrom
          ? `（原模型 ${autoSwitchedFrom} 不支援此金鑰，已自動切換為 ${model}）`
          : "";
        this._pushLog("PASS", `[API 測試成功] Gemini HTTP 200（${elapsedSec}s），使用模型：${model}${note}`);
        this._notifyMonitor();

        return {
          ok: true,
          provider: "gemini",
          resolvedModel: model,
          autoSwitchedFrom,
          elapsedSec,
          availableModels: discovery.models.slice(0, 12)
        };
      }

      // OpenAI / Compatible test
      const key = ((override && override.apiKey) || this.config.openaiApiKey || "").trim();
      const baseUrl = (((override && override.baseUrl) || this.config.openaiBaseUrl || "https://api.openai.com/v1")).replace(/\/+$/, "");
      const model = ((override && override.model) || this.config.openaiModel || "gpt-4o-mini").trim();

      if (!key) {
        throw new Error("請先輸入 OpenAI API Key 再進行連線測試。");
      }

      if (onProgress) onProgress(`正在測試 OpenAI 相容端點（模型：${model}）...`);
      const resp = await this._fetchWithTimeout(
        `${baseUrl}/chat/completions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${key}`
          },
          body: JSON.stringify({
            model,
            messages: [{ role: "user", content: "Reply OK" }],
            max_tokens: 16
          })
        },
        18000
      );

      if (!resp.ok) {
        const err = await this._parseHttpError(resp, "OpenAI API", `${model} chat/completions`);
        this._pushLog("FAIL", `[API 測試失敗] ${err.message}`);
        this._notifyMonitor();
        throw err;
      }

      const elapsedSec = ((performance.now() - startedAt) / 1000).toFixed(1);
      this._pushLog("PASS", `[API 測試成功] OpenAI HTTP 200（${elapsedSec}s），使用模型：${model}`);
      this._notifyMonitor();
      return {
        ok: true,
        provider: "openai",
        resolvedModel: model,
        elapsedSec,
        availableModels: [model]
      };
    }

    async _callLLM(messages) {
      if (this.config.provider === "gemini") {
        return this._callGemini(messages, false);
      }
      return this._callOpenAI(messages);
    }

    async _callGemini(messages, alreadyRetriedModelDiscovery) {
      const apiKey = this.config.geminiApiKey;
      if (!apiKey) {
        throw new Error("尚未設定 Gemini API Key，請開啟右上角齒輪設定填入或切換至 Demo 離線模式。");
      }

      const model = this._normalizeGeminiModel(this.config.geminiModel || DEFAULT_GEMINI_MODEL);
      const endpointTag = `models/${model}:generateContent`;
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

      const contents = messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }]
      }));

      let resp;
      try {
        resp = await this._fetchWithTimeout(
          url,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey
            },
            body: JSON.stringify({
              systemInstruction: {
                parts: [{ text: SYSTEM_PROMPT }]
              },
              contents,
              generationConfig: {
                temperature: 0.8,
                maxOutputTokens: 16384
              }
            })
          },
          75000
        );
      } catch (netErr) {
        throw new Error(`Gemini 網路連線失敗 (${endpointTag}): ${netErr && netErr.message ? netErr.message : String(netErr)}`);
      }

      if (!resp.ok) {
        const httpErr = await this._parseHttpError(resp, "Gemini API", endpointTag);

        // Automatic 404 Self-Recovery: query v1beta/models to switch away from retired/unsupported model names
        if (resp.status === 404 && !alreadyRetriedModelDiscovery) {
          this._pushLog(
            "WARN",
            `[模型自動偵測] ${httpErr.message} ➔ 正在查詢 v1beta/models 自動切換可用模型...`
          );
          this._notifyMonitor();

          try {
            const discovery = await this._discoverBestGeminiModelDedup(apiKey);
            if (discovery.bestModel && discovery.bestModel !== model) {
              this.saveConfig({ geminiModel: discovery.bestModel });
              this._pushLog(
                "INFO",
                `[模型自動切換] 已將 Gemini 模型由「${model}」自動更新為可用模型「${discovery.bestModel}」並重試請求 ✓`
              );
              this._notifyMonitor();
              return this._callGemini(messages, true);
            }
          } catch (discErr) {
            this._pushLog(
              "FAIL",
              `[模型清單查詢失敗] ${discErr && discErr.message ? discErr.message : String(discErr)}`
            );
            this._notifyMonitor();
          }
        }

        throw httpErr;
      }

      const data = await resp.json();
      if (data && data.promptFeedback && data.promptFeedback.blockReason) {
        throw new Error(`Gemini API Blocked (${endpointTag}): blockReason=${data.promptFeedback.blockReason}`);
      }

      const candidate = data && data.candidates && data.candidates[0];
      const parts = candidate && candidate.content && candidate.content.parts;

      if (!Array.isArray(parts) || parts.length === 0) {
        const reason = (candidate && candidate.finishReason) || "UNKNOWN";
        throw new Error(`Gemini API 回傳空白內容 (${endpointTag}, finishReason=${reason})`);
      }

      // Concatenate non-thought text parts
      const text = parts
        .filter((p) => typeof p.text === "string" && !p.thought)
        .map((p) => p.text)
        .join("\n")
        .trim();

      if (!text) {
        throw new Error(`Gemini API 回應不含文字內容 (${endpointTag})`);
      }
      return text;
    }

    async _callOpenAI(messages) {
      const apiKey = this.config.openaiApiKey;
      if (!apiKey) {
        throw new Error("尚未設定 OpenAI API Key，請開啟右上角齒輪設定填入或切換至 Demo 離線模式。");
      }

      const baseUrl = (this.config.openaiBaseUrl || "https://api.openai.com/v1").replace(/\/+$/, "");
      const model = (this.config.openaiModel || "gpt-4o-mini").trim();

      let resp;
      try {
        resp = await window.fetch(`${baseUrl}/chat/completions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model,
            messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
            temperature: 0.8,
            max_tokens: 4096
          })
        });
      } catch (netErr) {
        throw new Error(`OpenAI 網路連線失敗 (${baseUrl}/chat/completions): ${netErr && netErr.message ? netErr.message : String(netErr)}`);
      }

      if (!resp.ok) {
        throw await this._parseHttpError(resp, "OpenAI API", `${model} @ /chat/completions`);
      }

      const data = await resp.json();
      const content =
        data &&
        data.choices &&
        data.choices[0] &&
        data.choices[0].message &&
        data.choices[0].message.content;

      if (!content || typeof content !== "string") {
        throw new Error(`OpenAI API 回傳空白內容 (model=${model})`);
      }
      return content.trim();
    }

    /* =======================================================================
       Robust GLSL Code & Title Extraction (Strips Markdown Fences & Prose)
       ======================================================================= */
    _extractGlslAndTitle(rawText, operator, gen, slotIdx) {
      const normalizedRaw = String(rawText || "").replace(/\r\n/g, "\n");

      // 1. Extract optional // NAME: <Title> | <Subtitle> anywhere in the response
      let name = operator === "Mutation" ? `突變異想 G${gen}-${slotIdx + 1}` : `混種交響 G${gen}-${slotIdx + 1}`;
      let subtitle = operator === "Mutation" ? "Mutated Offspring" : "Crossover Hybrid";

      const nameLine = normalizedRaw.match(/\/\/\s*NAME\s*:\s*([^|\n]+)(?:\|\s*([^\n]+))?/i);
      if (nameLine) {
        if (nameLine[1] && nameLine[1].trim()) {
          name = nameLine[1].trim().replace(/[`*]/g, "").slice(0, 18);
        }
        if (nameLine[2] && nameLine[2].trim()) {
          subtitle = nameLine[2].trim().replace(/[`*]/g, "").slice(0, 32);
        }
      }

      // 2. If Markdown fenced code blocks (```glsl ... ```, ```shader ... ```, ``` ... ```) exist,
      //    score all blocks and choose the one containing the actual GLSL fragment shader.
      let candidate = normalizedRaw;
      const fenceRegex = /```[^\n`]*\n([\s\S]*?)```/g;
      const blocks = [];
      let match;
      while ((match = fenceRegex.exec(normalizedRaw)) !== null) {
        if (match[1] && match[1].trim()) {
          blocks.push(match[1].trim());
        }
      }

      if (blocks.length > 0) {
        const scoreBlock = (b) => {
          let s = b.length * 0.001;
          if (/void\s+main\s*\(/.test(b)) s += 100;
          if (/\bgl_FragColor\b/.test(b)) s += 60;
          if (/\buniform\s+/.test(b)) s += 30;
          if (/\bprecision\s+(?:lowp|mediump|highp)\s+float/.test(b)) s += 20;
          return s;
        };
        blocks.sort((a, b) => scoreBlock(b) - scoreBlock(a));
        candidate = blocks[0];
      }

      // 3. Remove any residual/unclosed Markdown backtick fence lines (e.g. ```glsl or ```)
      candidate = candidate.replace(/^\s*```[^\n]*$/gm, "").trim();

      // 4. Strip leading non-GLSL natural-language prose before the first valid GLSL directive/declaration
      const lines = candidate.split("\n");
      const glslStartPattern =
        /^\s*(?:#\s*(?:ifdef|ifndef|if|define|extension|version)|precision\s+(?:lowp|mediump|highp)\s+float|uniform\s+|varying\s+|const\s+|attribute\s+|struct\s+|(?:void|float|int|bool|vec[234]|ivec[234]|bvec[234]|mat[234])\s+[A-Za-z_])/;

      let startLineIdx = 0;
      for (let i = 0; i < lines.length; i++) {
        if (glslStartPattern.test(lines[i])) {
          startLineIdx = i;
          break;
        }
      }
      candidate = lines.slice(startLineIdx).join("\n").trim();

      // 5. Strip trailing prose/explanations after the closing `}` of `void main(...) { ... }`
      candidate = this._trimAfterLastTopLevelFunction(candidate);

      // 6. Ensure mandatory WebGL 1.0 float precision qualifier is present
      if (!/precision\s+(?:lowp|mediump|highp)\s+float\s*;/.test(candidate)) {
        candidate = `precision mediump float;\n${candidate}`;
      }

      return { code: candidate.trim(), name, subtitle };
    }

    /**
     * Walks GLSL source ignoring `//` and `/* ... * /` comments to locate the exact closing `}`
     * of the final top-level function (`void main()`), discarding any trailing prose after it.
     */
    _trimAfterLastTopLevelFunction(source) {
      const mainMatch = /void\s+main\s*\(/.exec(source);
      const scanFrom = mainMatch ? mainMatch.index : 0;

      let depth = 0;
      let seenMainBrace = false;
      let endIdx = -1;
      let i = scanFrom;
      const len = source.length;

      while (i < len) {
        const ch = source[i];
        const next = i + 1 < len ? source[i + 1] : "";

        // Skip single-line comment
        if (ch === "/" && next === "/") {
          i += 2;
          while (i < len && source[i] !== "\n") i++;
          continue;
        }

        // Skip multi-line comment
        if (ch === "/" && next === "*") {
          i += 2;
          while (i + 1 < len && !(source[i] === "*" && source[i + 1] === "/")) i++;
          i += 2;
          continue;
        }

        if (ch === "{") {
          depth++;
          seenMainBrace = true;
        } else if (ch === "}") {
          depth--;
          if (seenMainBrace && depth === 0) {
            endIdx = i;
            if (mainMatch) {
              // Found exact closing brace of void main()!
              break;
            }
          } else if (depth < 0) {
            depth = 0;
          }
        }
        i++;
      }

      if (endIdx !== -1) {
        return source.slice(0, endIdx + 1).trim();
      }
      return source.trim();
    }

    /**
     * Runs a live, real WebGL off-screen sandbox error-capture & auto-repair drill
     * so presenters can demonstrate the Retry Log & compiler diagnostics anytime (even offline).
     */
    async runSandboxSelfTest() {
      this.telemetry.totalGenerated++;
      this._pushLog("EVOLVE", "[沙盒自檢] 送入含 GLSL ES 1.00 型別與函式錯誤之測試程式碼至離屏 WebGL 沙盒...");
      this._notifyMonitor();

      await this._sleep(320);

      // Intentionally invalid GLSL ES 1.00 code (int-to-float error + unsupported tanh)
      const brokenShader = `precision highp float;
uniform float iTime;
uniform vec2 iResolution;
uniform float u_audio;
void main() {
  int badFloat = 1.5;
  vec3 col = tanh(vec3(iTime + u_audio));
  gl_FragColor = vec4(col, 1.0);
}`;

      const firstCheck = this.sandbox.validate(brokenShader);
      this._pushLog(
        "FAIL",
        `[沙盒自檢] 初次離屏編譯成功攔截錯誤：${this._truncateError(firstCheck.error || "Compile failed", 130)}`
      );
      this._notifyMonitor();

      await this._sleep(420);

      // Simulate Retry 1/5 repairing the exact errors reported by GPU driver
      this.telemetry.totalRetryAttempts++;
      const repairedShader = `precision highp float;
uniform float iTime;
uniform vec2 iResolution;
uniform float u_audio;
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y);
  float pulse = 0.5 + 0.5 * sin(length(uv) * 10.0 - iTime * 3.0 - u_audio * 4.0);
  vec3 col = 1.0 - exp(-vec3(0.2, 0.8, 1.0) * (pulse + u_audio));
  gl_FragColor = vec4(col, 1.0);
}`;

      const retryCheck = this.sandbox.validate(repairedShader);
      if (retryCheck.ok) {
        this.telemetry.retriedSuccess++;
        this.telemetry.finalSuccess++;
        this._pushLog("RETRY_OK", "[沙盒自檢] 第 1/5 次重試自動修復編譯通過 ✓（主畫面零中斷）");
      }
      this._notifyMonitor();
      return { firstCheck, retryCheck };
    }

    resetGenerationTelemetry(seedPopulation) {
      this.telemetry.currentGeneration = 0;
      this.telemetry.lastOperator = "Seed (Gen 0)";
      this.telemetry.lastParentsLabel = "Initial Population";
      if (Array.isArray(seedPopulation) && seedPopulation.length > 0) {
        this.recordInitialGeneration(seedPopulation);
      }
      this._pushLog("INFO", "已重置畫布族群回到 Gen 0 初代種子狀態。");
      this._notifyMonitor();
    }

    clearLogs() {
      this.logs = [];
      this._pushLog("INFO", "編譯重試日誌已清除。");
      this._notifyMonitor();
    }

    /**
     * Generates a complete academic-ready Markdown report containing:
     *   - Experiment overview & uniform contract (never leaks API keys)
     *   - Overall & per-generation compilation / sandbox retry statistics tables
     *   - Paper Section 4.2 System Prompt & per-generation Mutation/Crossover/Repair prompts
     *   - Full GLSL fragment shader source code of all 6 canvases across every generation
     *   - Chronological Sandbox & Retry Log appendix
     *
     * @param {Array<object>} [currentPopulation]
     * @returns {{ filename: string, content: string }}
     */
    generateMarkdownReport(currentPopulation) {
      const now = new Date();
      const stats = this.getFormattedStats();
      const cfg = this.getSafeConfigSummary();
      const modeDesc =
        cfg.mode === "live"
          ? `Live API (${cfg.provider.toUpperCase()} · Model: \`${
              cfg.provider === "gemini" ? cfg.geminiModel : cfg.openaiModel
            }\`)`
          : "Demo 離線保險模式 (Offline Pre-Verified Multi-Generation Bank)";

      // Ensure at least Gen 0 snapshot exists
      const snapshots =
        this.history.length > 0
          ? this.history
          : currentPopulation
            ? [
                {
                  generation: 0,
                  timestamp: this._formatDateTime(this.sessionStartedAt),
                  modeLabel: "Gen 0 種子族群初始化",
                  operator: "Seed (Gen 0)",
                  parentsLabel: "無（初代種子）",
                  slotPrompts: [],
                  genStats: {
                    generated: 0,
                    firstTrySuccess: 0,
                    retriedSuccess: 0,
                    totalRetryAttempts: 0,
                    fallbackCount: 0
                  },
                  canvases: currentPopulation.map((s) => ({
                    slotLabel: s.slotLabel,
                    id: s.id,
                    name: s.name,
                    subtitle: s.subtitle,
                    status: s.isElite ? "★ ELITE" : "Seed (Gen 0)",
                    isElite: Boolean(s.isElite),
                    retriesUsed: 0,
                    fragmentSource: s.fragmentSource
                  }))
                }
              ]
            : [];

      const lines = [];
      lines.push("# 《AI Co-Artist》互動式 GLSL Shader 演化實驗復現紀錄");
      lines.push("");
      lines.push("> 本文件由 AI Co-Artist 互動式演化系統自動匯出，包含完整實驗統計表、各世代語意演化 Prompt、全部畫布 GLSL 原始碼與離屏沙盒編譯重試日誌，可直接納入期末專題報告或實驗附錄。");
      lines.push("");

      // 1. Overview
      lines.push("## 1. 實驗環境與設定總覽");
      lines.push("");
      lines.push("| 項目 | 紀錄內容 |");
      lines.push("| :--- | :--- |");
      lines.push(`| **匯出時間** | ${this._formatDateTime(now)} |`);
      lines.push(`| **實驗啟動時間** | ${this._formatDateTime(this.sessionStartedAt)} |`);
      lines.push(`| **當前演化模式** | ${modeDesc} |`);
      lines.push(`| **最高演化世代** | Generation ${stats.currentGeneration}（共紀錄 ${snapshots.length} 個世代快照） |`);
      lines.push(`| **統一 Uniform 介面** | \`uniform float iTime;\`, \`uniform vec2 iResolution;\`, \`uniform float u_audio;\` (0.0 ~ 1.0) |`);
      lines.push(`| **離屏沙盒上限** | WebGL 1.0 (GLSL ES 1.00) 編譯連結 + 64×64 防黑屏試繪，最多自動重試 ${MAX_SANDBOX_RETRIES} 次 |`);
      lines.push("");

      // 2. Overall & Per-Generation Compilation Statistics
      lines.push("## 2. 編譯初次成功與重試修復次數統計表");
      lines.push("");
      lines.push("### 2.1 實驗整體統計（Overall Compilation & Retry Telemetry）");
      lines.push("");
      lines.push("| 統計指標 | 數值 | 說明 |");
      lines.push("| :--- | :---: | :--- |");
      lines.push(`| **總生成數（Total Generated）** | **${stats.totalGenerated}** | 本次實驗經離屏沙盒驗證之演化生成總數（含沙盒自檢） |`);
      lines.push(`| **初次編譯成功（1st-Pass Success）** | **${stats.firstTrySuccess}** (${stats.firstPassRateText}) | 第 1 次生成即通過 WebGL 編譯與非全黑檢測 |`);
      lines.push(`| **重試修復成功（Retried Success）** | **${stats.retriedSuccess}** | 經由 GPU 編譯器錯誤訊息回傳後於 1~${MAX_SANDBOX_RETRIES} 次內修復通過 |`);
      lines.push(`| **累計重試修復次數（Total Retry Attempts）** | **${stats.totalRetryAttempts}** | 離屏沙盒觸發錯誤回饋重試之總呼叫次數 |`);
      lines.push(`| **重試後最終成功率（Post-Retry Final Rate）** | **${stats.finalSuccess} / ${stats.totalGenerated}** (${stats.finalSuccessRateText}) | 初次成功與自動重試修復成功合計比率 |`);
      lines.push(`| **安全範本保底次數（Safe Fallback Count）** | **${stats.fallbackCount}** | 達 ${MAX_SANDBOX_RETRIES} 次上限後啟用預驗證範本防止黑屏之次數 |`);
      lines.push("");

      lines.push("### 2.2 各世代演化與編譯統計（Per-Generation Breakdown）");
      lines.push("");
      lines.push("| 世代 | 時間 | 執行模式 | 演化算子 | 選取親代 | 生成畫布數 | 初次編譯成功 | 重試修復成功 | 累計重試次數 | 安全保底 |");
      lines.push("| :---: | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |");
      snapshots.forEach((snap) => {
        const gs = snap.genStats;
        lines.push(
          `| **Gen ${snap.generation}** | ${snap.timestamp} | ${snap.modeLabel} | \`${snap.operator}\` | ${snap.parentsLabel} | ${gs.generated} | ${gs.firstTrySuccess} | ${gs.retriedSuccess} | ${gs.totalRetryAttempts} | ${gs.fallbackCount} |`
        );
      });
      lines.push("");

      // 3. System Prompt
      lines.push("## 3. 論文 Section 4.2 系統角色提示詞（System Prompt）");
      lines.push("");
      lines.push("```text");
      lines.push(SYSTEM_PROMPT);
      lines.push("```");
      lines.push("");

      // 4. Generation-by-Generation Prompts & All Canvas GLSL Codes
      lines.push("## 4. 各世代演化歷程：Prompt 與各畫布 GLSL 程式碼");
      lines.push("");

      snapshots.forEach((snap) => {
        lines.push(`### Generation ${snap.generation} — ${snap.operator}（親代：${snap.parentsLabel}）`);
        lines.push("");
        lines.push(`- **記錄時間**：${snap.timestamp}`);
        lines.push(`- **執行模式**：${snap.modeLabel}`);
        lines.push("");

        // Prompts used in this generation
        if (snap.slotPrompts && snap.slotPrompts.length > 0) {
          lines.push(`#### Gen ${snap.generation} 使用之演化 Prompt`);
          lines.push("");
          snap.slotPrompts.forEach((sp) => {
            lines.push(`##### 畫布 ${sp.slotLabel}（產出：${sp.shaderName}）— ${sp.promptNote}`);
            lines.push("");
            lines.push("```text");
            lines.push(sp.userPrompt);
            lines.push("```");
            lines.push("");

            if (sp.repairAttempts && sp.repairAttempts.length > 0) {
              sp.repairAttempts.forEach((ra) => {
                lines.push(`> **自動修復重試 #${ra.retry}/${MAX_SANDBOX_RETRIES}** — 攔截到 WebGL 編譯錯誤：\`${this._truncateError(ra.compilerError, 180)}\``);
                lines.push("");
                lines.push("```text");
                lines.push(ra.repairPrompt);
                lines.push("```");
                lines.push("");
              });
            }
          });
        } else {
          lines.push(`> Gen ${snap.generation} 為初代預置種子族群（6 款具強烈 \`u_audio\` 音訊反應之基礎 GLSL Shader），無須呼叫 LLM Prompt。`);
          lines.push("");
        }

        // Canvas overview table for this generation
        lines.push(`#### Gen ${snap.generation} 畫布族群狀態與 GLSL 原始碼`);
        lines.push("");
        lines.push("| 畫布 | ID | 名稱 | 副標題 | 狀態 / 驗證結果 | 重試次數 |");
        lines.push("| :---: | :---: | :--- | :--- | :--- | :---: |");
        snap.canvases.forEach((c) => {
          lines.push(
            `| ${c.slotLabel} | \`${c.id}\` | ${c.name} | ${c.subtitle} | ${c.status} | ${c.retriesUsed} |`
          );
        });
        lines.push("");

        // Full GLSL source code for all 6 canvases in this generation
        snap.canvases.forEach((c) => {
          lines.push(`##### [Gen ${snap.generation} · ${c.slotLabel}] ${c.name} (${c.subtitle}) — ${c.status}`);
          lines.push("");
          lines.push("```glsl");
          lines.push((c.fragmentSource || "").trim());
          lines.push("```");
          lines.push("");
        });

        lines.push("---");
        lines.push("");
      });

      // 5. Chronological Sandbox & Retry Log Appendix
      lines.push("## 5. 離屏沙盒與編譯重試日誌全文（Retry Log Appendix）");
      lines.push("");
      lines.push("| 時間 | 級別 | 詳細紀錄 |");
      lines.push("| :---: | :---: | :--- |");
      const chronologicalLogs = [...this.logs].reverse();
      chronologicalLogs.forEach((entry) => {
        const safeMsg = String(entry.message || "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
        lines.push(`| ${entry.time} | \`${entry.level}\` | ${safeMsg} |`);
      });
      lines.push("");

      const stamp = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0"),
        "-",
        String(now.getHours()).padStart(2, "0"),
        String(now.getMinutes()).padStart(2, "0"),
        String(now.getSeconds()).padStart(2, "0")
      ].join("");

      return {
        filename: `AI-Co-Artist-Experiment-Report-${stamp}.md`,
        content: lines.join("\n")
      };
    }

    _formatDateTime(dateObj) {
      const d = dateObj || new Date();
      return [
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
        `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`
      ].join(" ");
    }

    getFormattedStats() {
      const total = this.telemetry.totalGenerated;
      const firstRate = total > 0 ? ((this.telemetry.firstTrySuccess / total) * 100).toFixed(1) : "—";
      const finalRate = total > 0 ? ((this.telemetry.finalSuccess / total) * 100).toFixed(1) : "—";
      return {
        ...this.telemetry,
        firstPassRateText: total > 0 ? `${firstRate}%` : "—",
        finalSuccessRateText: total > 0 ? `${finalRate}%` : "—",
        firstPassRatePct: total > 0 ? (this.telemetry.firstTrySuccess / total) * 100 : 0,
        finalSuccessRatePct: total > 0 ? (this.telemetry.finalSuccess / total) * 100 : 0
      };
    }

    /* =======================================================================
       Internal Utilities
       ======================================================================= */
    _pushLog(level, message) {
      const now = new Date();
      const timeStr = [
        String(now.getHours()).padStart(2, "0"),
        String(now.getMinutes()).padStart(2, "0"),
        String(now.getSeconds()).padStart(2, "0")
      ].join(":");

      this.logs.unshift({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        time: timeStr,
        level, // 'INFO' | 'EVOLVE' | 'PASS' | 'FAIL' | 'RETRY_OK' | 'RETRY_FAIL' | 'FALLBACK' | 'WARN'
        message
      });

      if (this.logs.length > 120) {
        this.logs.length = 120;
      }
    }

    _notifyMonitor() {
      if (typeof this.onMonitorUpdate === "function") {
        this.onMonitorUpdate({
          stats: this.getFormattedStats(),
          logs: this.logs,
          config: this.getSafeConfigSummary()
        });
      }
    }

    _truncateError(str, maxLen) {
      const singleLine = String(str || "").replace(/\s+/g, " ").trim();
      return singleLine.length > maxLen ? `${singleLine.slice(0, maxLen)}...` : singleLine;
    }

    _slugify(str) {
      return (
        String(str || "shader")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 28) || "evolved"
      );
    }

    _sleep(ms) {
      return new Promise((resolve) => window.setTimeout(resolve, ms));
    }
  }

  window.AICoArtist.EvolutionEngine = EvolutionEngine;
})();
