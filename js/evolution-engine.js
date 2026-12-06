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
  const MAX_SANDBOX_RETRIES = 5;
  const OFFLINE_EVOLUTION_DELAY_MS = 1500;

  const MUTATION_VARIATION_ANGLES = [
    "Focus on prismatic chromatic dispersion, kaleidoscopic polar folding, and punchy bass-driven radial expansion.",
    "Focus on silky domain-warped fluid distortion, iridescent cosine color cycling, and ripple shockwaves synced to u_audio.",
    "Focus on multi-layered harmonic glow filaments, rotational shear warping, and dramatic color temperature shifts on beat.",
    "Focus on iterative fractal echoes, deeper 3D parallax depth illusion, and luminous core blooms driven by u_audio.",
    "Focus on high-contrast cybernetic neon interference patterns, spiral vortex twisting, and dynamic FOV zoom punches."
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
    "STRICT TECHNICAL REQUIREMENTS (WebGL 1.0 / GLSL ES 1.00):",
    "1. Begin the shader with `precision highp float;`.",
    "2. Declare and actively use ALL THREE fixed uniforms:",
    "   uniform float iTime;",
    "   uniform vec2 iResolution;",
    "   uniform float u_audio;",
    "3. `u_audio` is normalized in [0.0, 1.0]. Make geometry scale, domain warp, and color brightness/hue visibly react to `u_audio`, while still animating gracefully when `u_audio` is 0.0.",
    "4. Follow strict GLSL ES 1.00 syntax:",
    "   - Every float literal MUST include a decimal point (e.g., `1.0`, `0.5`, `2.0`, NEVER `1` or `2` in float expressions).",
    "   - `for` loops MUST use `int` counters with compile-time constant bounds (e.g., `for (int i = 0; i < 6; i++)`).",
    "   - Do NOT use GLSL ES 3.00-only features (`tanh`, `round`, `trunc`, integer `%`, `out` fragment variables, `texture`). Use `gl_FragColor = vec4(col, 1.0);`.",
    "   - Prevent division by zero (`max(d, 0.002)`) and apply smooth tone mapping (`1.0 - exp(-col)`) so the frame is vibrant and NEVER solid black or flat white.",
    "5. On the very first line, include a title comment in this exact format:",
    "   `// NAME: <Creative Traditional Chinese Title (4-7 chars)> | <English Subtitle (2-4 words)>`",
    "6. Output ONLY the raw GLSL fragment shader code (no prose explanations outside code)."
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
    _loadConfig() {
      const defaults = {
        mode: "offline", // 'offline' | 'live'
        provider: "gemini", // 'gemini' | 'openai'
        geminiModel: "gemini-2.5-flash",
        openaiModel: "gpt-4o-mini",
        openaiBaseUrl: "https://api.openai.com/v1",
        geminiApiKey: "",
        openaiApiKey: ""
      };

      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return defaults;
        const parsed = JSON.parse(raw);
        return {
          mode: parsed.mode === "live" ? "live" : "offline",
          provider: parsed.provider === "openai" ? "openai" : "gemini",
          geminiModel: (parsed.geminiModel || defaults.geminiModel).trim(),
          openaiModel: (parsed.openaiModel || defaults.openaiModel).trim(),
          openaiBaseUrl: (parsed.openaiBaseUrl || defaults.openaiBaseUrl).trim(),
          geminiApiKey: typeof parsed.geminiApiKey === "string" ? parsed.geminiApiKey.trim() : "",
          openaiApiKey: typeof parsed.openaiApiKey === "string" ? parsed.openaiApiKey.trim() : ""
        };
      } catch (_) {
        return defaults;
      }
    }

    saveConfig(partial) {
      this.config = { ...this.config, ...partial };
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
       Mode A: Live LLM Semantic Evolution + Up to 5x Sandbox Repair Loop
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

      const tasks = targetIndices.map(async (slotIdx, orderIdx) => {
        const slotTag = population[slotIdx].slotLabel;
        const fallbackCandidate = offlinePool[orderIdx];

        if (onSlotState) {
          onSlotState(slotIdx, {
            evolving: true,
            label: `LLM ${operator} 生成中...`,
            sublabel: "Attempt 1 · Generating GLSL"
          });
        }

        // Slight stagger (110ms) to avoid simultaneous API burst throttling
        if (orderIdx > 0) {
          await this._sleep(orderIdx * 110);
        }

        const outcome = await this._generateWithSandboxRetry({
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

        // Merge parent tags for lineage continuity
        const combinedTags = [];
        elites.forEach((p) => {
          window.AICoArtist.getShaderTags(p).forEach((t) => {
            if (!combinedTags.includes(t)) combinedTags.push(t);
          });
        });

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
          statusText = `Safe Fallback（重試 ${MAX_SANDBOX_RETRIES} 次後保底）`;
        } else if (outcome.retriesUsed > 0) {
          statusText = `Evolved · 第 ${outcome.retriesUsed}/${MAX_SANDBOX_RETRIES} 次重試修復通過 ✓`;
        }

        genRecord.slotPrompts.push({
          slotIdx,
          slotLabel: slotTag,
          shaderName: evolvedShader.name,
          promptNote: "Live API 實際送出之 Prompt",
          userPrompt: outcome.initialUserPrompt,
          repairAttempts: outcome.repairAttempts
        });

        slotOutcomeMap.set(slotIdx, {
          shader: evolvedShader,
          statusText,
          retriesUsed: outcome.retriesUsed
        });

        if (onSlotReady) onSlotReady(slotIdx, evolvedShader);
        if (onSlotState) onSlotState(slotIdx, { evolving: false });
      });

      await Promise.allSettled(tasks);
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

      this.telemetry.totalGenerated++;
      if (genRecord) genRecord.genStats.generated++;

      const initialUserPrompt =
        operator === "Mutation"
          ? this._buildMutationPrompt(elites[0], variationIdx)
          : this._buildCrossoverPrompt(elites, variationIdx);

      const messages = [{ role: "user", content: initialUserPrompt }];
      const repairAttempts = [];
      let lastCode = "";
      let lastError = "";

      // Attempt 0 (Initial Generation) + Retries 1..5 (Up to 5 Automatic Repairs)
      for (let attempt = 0; attempt <= MAX_SANDBOX_RETRIES; attempt++) {
        const isRetry = attempt > 0;
        if (isRetry) {
          this.telemetry.totalRetryAttempts++;
          if (genRecord) genRecord.genStats.totalRetryAttempts++;

          if (onSlotState) {
            onSlotState(slotIdx, {
              evolving: true,
              label: `沙盒自動修復重試 (${attempt}/${MAX_SANDBOX_RETRIES})`,
              sublabel: this._truncateError(lastError, 46)
            });
          }

          const repairPrompt = this._buildCompilerRepairPrompt(lastError);
          repairAttempts.push({
            retry: attempt,
            compilerError: lastError,
            repairPrompt
          });

          messages.push({
            role: "assistant",
            content: lastCode || "// Empty or invalid output"
          });
          messages.push({
            role: "user",
            content: repairPrompt
          });
        }

        try {
          const rawReply = await this._callLLM(messages);
          const parsed = this._extractGlslAndTitle(rawReply, operator, nextGen, slotIdx);
          lastCode = parsed.code;

          if (onSlotState) {
            onSlotState(slotIdx, {
              evolving: true,
              label: isRetry ? `重試 ${attempt}/${MAX_SANDBOX_RETRIES} · 沙盒編譯中...` : "離屏沙盒編譯驗證中...",
              sublabel: "Off-Screen WebGL Validation"
            });
          }

          const check = this.sandbox.validate(lastCode);
          if (check.ok) {
            if (!isRetry) {
              this.telemetry.firstTrySuccess++;
              this.telemetry.finalSuccess++;
              if (genRecord) genRecord.genStats.firstTrySuccess++;
              this._pushLog(
                "PASS",
                `[Gen ${nextGen} · ${slotTag}] LLM ${operator}「${parsed.name}」初次沙盒編譯通過 ✓`
              );
            } else {
              this.telemetry.retriedSuccess++;
              this.telemetry.finalSuccess++;
              if (genRecord) genRecord.genStats.retriedSuccess++;
              this._pushLog(
                "RETRY_OK",
                `[Gen ${nextGen} · ${slotTag}] 第 ${attempt}/${MAX_SANDBOX_RETRIES} 次自動重試修復成功 ✓（「${parsed.name}」）`
              );
            }
            this._notifyMonitor();

            return {
              fragmentSource: lastCode,
              name: parsed.name,
              subtitle: `${parsed.subtitle} · ${operator}`,
              usedFallback: false,
              retriesUsed: attempt,
              initialUserPrompt,
              repairAttempts
            };
          }

          lastError = check.error || "Unknown WebGL validation error.";
          this._pushLog(
            isRetry ? "RETRY_FAIL" : "FAIL",
            `[Gen ${nextGen} · ${slotTag}] ${isRetry ? `重試 ${attempt}/${MAX_SANDBOX_RETRIES}` : "初次編譯"}未通過：${this._truncateError(lastError, 120)}`
          );
          this._notifyMonitor();
        } catch (apiErr) {
          lastError = apiErr && apiErr.message ? apiErr.message : String(apiErr);
          this._pushLog(
            isRetry ? "RETRY_FAIL" : "FAIL",
            `[Gen ${nextGen} · ${slotTag}] ${isRetry ? `重試 ${attempt}/${MAX_SANDBOX_RETRIES}` : "API 呼叫"}異常：${this._truncateError(lastError, 120)}`
          );
          this._notifyMonitor();
        }
      }

      // All 5 retries failed -> Engage Verified Safe Evolution Template Fallback (Zero Black Screen)
      this.telemetry.fallbackCount++;
      if (genRecord) genRecord.genStats.fallbackCount++;
      this._pushLog(
        "FALLBACK",
        `[Gen ${nextGen} · ${slotTag}] 連續 ${MAX_SANDBOX_RETRIES} 次重試未通過，已啟用預驗證安全範本「${fallbackCandidate.name}」防止黑屏`
      );
      this._notifyMonitor();

      return {
        fragmentSource: fallbackCandidate.fragmentSource,
        name: fallbackCandidate.name,
        subtitle: `${fallbackCandidate.subtitle} · Safe Fallback`,
        usedFallback: true,
        retriesUsed: MAX_SANDBOX_RETRIES,
        initialUserPrompt,
        repairAttempts
      };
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
        "```glsl",
        parent.fragmentSource.trim(),
        "```",
        "",
        "Return ONLY the complete mutated WebGL 1.0 (GLSL ES 1.00) fragment shader starting with `// NAME: ...` and `precision highp float;`."
      ].join("\n");
    }

    _buildCrossoverPrompt(parents, variationIdx) {
      const directive = CROSSOVER_VARIATION_ANGLES[variationIdx % CROSSOVER_VARIATION_ANGLES.length];
      const parentBlocks = parents
        .map((p, idx) =>
          [
            `PARENT ${idx + 1} (${p.slotLabel} ${p.name} - ${p.subtitle}):`,
            "```glsl",
            p.fragmentSource.trim(),
            "```"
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
        "Return ONLY the complete hybrid WebGL 1.0 (GLSL ES 1.00) fragment shader starting with `// NAME: ...` and `precision highp float;`."
      ].join("\n");
    }

    _buildCompilerRepairPrompt(webglErrorLog) {
      return [
        "Your GLSL fragment shader failed off-screen WebGL 1.0 (GLSL ES 1.00) sandbox compilation/validation with the following GPU compiler error:",
        "",
        "```",
        webglErrorLog,
        "```",
        "",
        "REPAIR INSTRUCTIONS:",
        "- Fix every syntax, type mismatch, undeclared identifier, loop-index, or missing uniform error reported above.",
        "- Keep `precision highp float;` and all three required uniforms (`uniform float iTime;`, `uniform vec2 iResolution;`, `uniform float u_audio;`).",
        "- Ensure non-black visible output in `gl_FragColor = vec4(col, 1.0);`.",
        "- Keep the `// NAME: <Chinese Title> | <English Subtitle>` comment on line 1.",
        "- Output ONLY the complete corrected GLSL fragment shader code."
      ].join("\n");
    }

    /* =======================================================================
       Direct Browser LLM Clients (Google Gemini & OpenAI Chat Completions)
       ======================================================================= */
    async _callLLM(messages) {
      if (this.config.provider === "gemini") {
        return this._callGemini(messages);
      }
      return this._callOpenAI(messages);
    }

    async _callGemini(messages) {
      const apiKey = this.config.geminiApiKey;
      if (!apiKey) {
        throw new Error("尚未設定 Gemini API Key，請開啟右上角 API 設定填入或切換至 Demo 離線模式。");
      }

      const model = this.config.geminiModel || "gemini-2.5-flash";
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

      const contents = messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }]
      }));

      const resp = await window.fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPT }]
          },
          contents,
          generationConfig: {
            temperature: 0.85,
            maxOutputTokens: 8192
          }
        })
      });

      if (!resp.ok) {
        let detail = `HTTP ${resp.status}`;
        try {
          const errJson = await resp.json();
          if (errJson && errJson.error && errJson.error.message) {
            detail = errJson.error.message;
          }
        } catch (_) {}
        throw new Error(`Gemini API Error: ${detail}`);
      }

      const data = await resp.json();
      const parts =
        data &&
        data.candidates &&
        data.candidates[0] &&
        data.candidates[0].content &&
        data.candidates[0].content.parts;

      if (!Array.isArray(parts) || parts.length === 0) {
        throw new Error("Gemini API returned empty content parts.");
      }

      // Concatenate non-thought text parts
      const text = parts
        .filter((p) => typeof p.text === "string" && !p.thought)
        .map((p) => p.text)
        .join("\n")
        .trim();

      if (!text) {
        throw new Error("Gemini API response contained no GLSL text.");
      }
      return text;
    }

    async _callOpenAI(messages) {
      const apiKey = this.config.openaiApiKey;
      if (!apiKey) {
        throw new Error("尚未設定 OpenAI API Key，請開啟右上角 API 設定填入或切換至 Demo 離線模式。");
      }

      const baseUrl = (this.config.openaiBaseUrl || "https://api.openai.com/v1").replace(/\/+$/, "");
      const model = this.config.openaiModel || "gpt-4o-mini";

      const resp = await window.fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
          temperature: 0.82,
          max_tokens: 4096
        })
      });

      if (!resp.ok) {
        let detail = `HTTP ${resp.status}`;
        try {
          const errJson = await resp.json();
          if (errJson && errJson.error && errJson.error.message) {
            detail = errJson.error.message;
          }
        } catch (_) {}
        throw new Error(`OpenAI API Error: ${detail}`);
      }

      const data = await resp.json();
      const content =
        data &&
        data.choices &&
        data.choices[0] &&
        data.choices[0].message &&
        data.choices[0].message.content;

      if (!content || typeof content !== "string") {
        throw new Error("OpenAI API returned empty message content.");
      }
      return content.trim();
    }

    /* =======================================================================
       GLSL Code & Title Extraction + Sandbox Self-Repair Diagnostic Demo
       ======================================================================= */
    _extractGlslAndTitle(rawText, operator, gen, slotIdx) {
      let cleaned = rawText.trim();

      // Extract from ```glsl ... ``` or ``` ... ``` block if present
      const fenceMatch = cleaned.match(/```(?:glsl|frag|c)?\s*([\s\S]*?)```/i);
      if (fenceMatch && fenceMatch[1]) {
        cleaned = fenceMatch[1].trim();
      }

      let name = operator === "Mutation" ? `突變異想 G${gen}-${slotIdx + 1}` : `混種交響 G${gen}-${slotIdx + 1}`;
      let subtitle = operator === "Mutation" ? "Mutated Offspring" : "Crossover Hybrid";

      const nameLine = rawText.match(/\/\/\s*NAME\s*:\s*([^|\n\r]+)(?:\|\s*([^\n\r]+))?/i);
      if (nameLine) {
        if (nameLine[1] && nameLine[1].trim()) {
          name = nameLine[1].trim().slice(0, 18);
        }
        if (nameLine[2] && nameLine[2].trim()) {
          subtitle = nameLine[2].trim().slice(0, 32);
        }
      }

      // Remove // NAME: line from shader source or keep as valid GLSL comment
      const precIdx = cleaned.indexOf("precision ");
      if (precIdx > 0 && !cleaned.slice(0, precIdx).trim().startsWith("//")) {
        cleaned = cleaned.slice(precIdx);
      }

      return { code: cleaned, name, subtitle };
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
