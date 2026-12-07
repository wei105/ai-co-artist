/**
 * AI Co-Artist — Phase 1 + Phase 2 Full Workbench Controller
 * Coordinates:
 *   - 2x3 Independent WebGL Fragment Shader Canvases & Atomic Hot-Swap
 *   - Web Audio API 32-Band Pre-Fader FFT, MP3 Decoder, Built-in Beat Synth & Post-Analyser Volume/Mute
 *   - Paper Section 4.2 Semantic Evolution (Mutation / Crossover)
 *   - Dual Mode Switch (Live API with localStorage Masked Keys vs Offline Demo Insurance Mode)
 *   - Off-screen WebGL Sandbox Pre-Validation + Up to 5x Auto-Repair Retry Loop
 *   - Collapsible Real-Time Evolution & Sandbox Retry Monitor Sidebar
 */
(function () {
  "use strict";

  window.AICoArtist = window.AICoArtist || {};

  const LONG_PRESS_DURATION_MS = 1500;
  const HOLD_RING_SHOW_DELAY_MS = 130;
  const HOLD_RING_CIRCUMFERENCE = 2 * Math.PI * 12;
  const POINTER_MOVE_TOLERANCE_PX = 14;

  const {
    GEN0_SHADERS,
    AudioEngine,
    ShaderCanvasRenderer,
    OffscreenShaderSandbox,
    EvolutionEngine
  } = window.AICoArtist;

  const state = {
    generation: 0,
    isEvolving: false,
    population: GEN0_SHADERS.map((s) => ({ ...s, parentIds: [...(s.parentIds || [])] })),
    fullscreenIndex: null,
    monitorOpen: true,
    modalSelectedProvider: "gemini",
    startTimeMs: performance.now()
  };

  const audioEngine = new AudioEngine();
  const sandbox = new OffscreenShaderSandbox();
  const evolutionEngine = new EvolutionEngine(sandbox);

  const gridRenderers = [];
  const cardElements = [];
  let fullscreenRenderer = null;
  let toastTimer = null;

  // DOM References
  const dom = {
    genBadge: document.getElementById("gen-badge"),
    eliteCounter: document.getElementById("elite-counter"),
    eliteCount: document.getElementById("elite-count"),
    clearElitesBtn: document.getElementById("clear-elites-btn"),

    beatToggleBtn: document.getElementById("beat-toggle-btn"),
    uploadMp3Btn: document.getElementById("upload-mp3-btn"),
    mp3FileInput: document.getElementById("mp3-file-input"),
    mp3TrackPill: document.getElementById("mp3-track-pill"),
    mp3PlayToggleBtn: document.getElementById("mp3-play-toggle-btn"),
    mp3PlayIcon: document.getElementById("mp3-play-icon"),
    mp3PauseIcon: document.getElementById("mp3-pause-icon"),
    mp3TrackName: document.getElementById("mp3-track-name"),

    fftCanvas: document.getElementById("fft-spectrum-canvas"),
    uAudioValue: document.getElementById("u-audio-value"),
    uAudioMeterFill: document.getElementById("u-audio-meter-fill"),

    muteToggleBtn: document.getElementById("mute-toggle-btn"),
    volOnIcon: document.getElementById("vol-on-icon"),
    volMuteIcon: document.getElementById("vol-mute-icon"),
    volumeSlider: document.getElementById("master-volume-slider"),
    volumeLabel: document.getElementById("master-volume-label"),

    // Phase 2 Header Controls
    modeOfflineBtn: document.getElementById("mode-offline-btn"),
    modeLiveBtn: document.getElementById("mode-live-btn"),
    liveKeyDot: document.getElementById("live-key-dot"),
    apiSettingsBtn: document.getElementById("api-settings-btn"),
    evolveBtn: document.getElementById("evolve-btn"),
    evolveSparkIcon: document.getElementById("evolve-spark-icon"),
    evolveSpinner: document.getElementById("evolve-spinner"),
    evolveBtnLabel: document.getElementById("evolve-btn-label"),
    evolveOpPill: document.getElementById("evolve-op-pill"),
    resetGen0Btn: document.getElementById("reset-gen0-btn"),
    monitorToggleBtn: document.getElementById("monitor-toggle-btn"),

    // Grid & Monitor Sidebar
    shaderGrid: document.getElementById("shader-grid"),
    monitorSidebar: document.getElementById("monitor-sidebar"),
    monitorCloseBtn: document.getElementById("monitor-close-btn"),
    monGenVal: document.getElementById("mon-gen-val"),
    monModeBadge: document.getElementById("mon-mode-badge"),
    monLastOp: document.getElementById("mon-last-op"),
    monLastParents: document.getElementById("mon-last-parents"),
    statTotalGen: document.getElementById("stat-total-gen"),
    statFirstRate: document.getElementById("stat-first-rate"),
    statFinalRate: document.getElementById("stat-final-rate"),
    statFirstBar: document.getElementById("stat-first-bar"),
    statFinalBar: document.getElementById("stat-final-bar"),
    statSubline: document.getElementById("stat-subline"),
    sandboxSelftestBtn: document.getElementById("sandbox-selftest-btn"),
    clearLogsBtn: document.getElementById("clear-logs-btn"),
    retryLogList: document.getElementById("retry-log-list"),
    exportReportBtn: document.getElementById("export-report-btn"),

    // API Settings Modal
    apiModal: document.getElementById("api-settings-modal"),
    apiModalCloseBtn: document.getElementById("api-modal-close-btn"),
    apiModalCancelBtn: document.getElementById("api-modal-cancel-btn"),
    apiModalSaveBtn: document.getElementById("api-modal-save-btn"),
    apiTestBtn: document.getElementById("api-test-btn"),
    apiTestFeedback: document.getElementById("api-test-feedback"),
    provGeminiBtn: document.getElementById("prov-gemini-btn"),
    provOpenaiBtn: document.getElementById("prov-openai-btn"),
    geminiPane: document.getElementById("gemini-settings-pane"),
    openaiPane: document.getElementById("openai-settings-pane"),
    geminiModelInput: document.getElementById("gemini-model-input"),
    geminiModelPresets: document.getElementById("gemini-model-presets"),
    geminiKeyInput: document.getElementById("gemini-key-input"),
    geminiSavedStatus: document.getElementById("gemini-saved-status"),
    clearGeminiKeyBtn: document.getElementById("clear-gemini-key-btn"),
    openaiModelInput: document.getElementById("openai-model-input"),
    openaiBaseUrlInput: document.getElementById("openai-baseurl-input"),
    openaiKeyInput: document.getElementById("openai-key-input"),
    openaiSavedStatus: document.getElementById("openai-saved-status"),
    clearOpenaiKeyBtn: document.getElementById("clear-openai-key-btn"),

    // Fullscreen Modal
    fsModal: document.getElementById("fullscreen-modal"),
    fsCanvas: document.getElementById("fullscreen-canvas"),
    fsShaderId: document.getElementById("fs-shader-id"),
    fsShaderName: document.getElementById("fs-shader-name"),
    fsShaderSubtitle: document.getElementById("fs-shader-subtitle"),
    fsEliteToggleBtn: document.getElementById("fs-elite-toggle-btn"),
    fsEliteBtnText: document.getElementById("fs-elite-btn-text"),
    fsPrevBtn: document.getElementById("fs-prev-btn"),
    fsNextBtn: document.getElementById("fs-next-btn"),
    fsUAudioFill: document.getElementById("fs-u-audio-fill"),
    fsUAudioVal: document.getElementById("fs-u-audio-val"),
    fsDownloadBtn: document.getElementById("fs-download-btn"),
    fsCloseBtn: document.getElementById("fs-close-btn"),

    toast: document.getElementById("studio-toast")
  };

  /* =========================================================================
     Build 2x3 Population Grid & Initialize 6 Independent WebGL Renderers
     ========================================================================= */
  function initPopulationGrid() {
    dom.shaderGrid.innerHTML = "";
    cardElements.length = 0;
    gridRenderers.length = 0;

    state.population.forEach((item, index) => {
      const card = document.createElement("article");
      card.className = "shader-card";
      card.dataset.index = String(index);
      card.dataset.shaderId = item.id;

      card.innerHTML = `
        <div class="canvas-stage" data-stage-index="${index}" aria-label="${item.slotLabel} ${item.name} (${item.subtitle}) - 短按選取 Elite，長按 1.5 秒進入全螢幕預覽">
          <canvas class="shader-canvas" id="shader-canvas-${index}"></canvas>

          <div class="card-top-overlay">
            <div class="card-badges">
              <span class="slot-chip">${item.slotLabel}</span>
              <span class="gen-chip" data-gen-chip>G${item.generation}</span>
              <span class="elite-badge">★ ELITE</span>
            </div>

            <div class="card-top-actions">
              <div class="hold-ring-wrap" aria-hidden="true">
                <svg class="hold-ring-svg" viewBox="0 0 30 30">
                  <circle class="hold-ring-track" cx="15" cy="15" r="12"></circle>
                  <circle class="hold-ring-progress" cx="15" cy="15" r="12"></circle>
                </svg>
              </div>
              <button type="button" class="expand-btn" data-expand-index="${index}" title="全螢幕沉浸預覽 (或長按畫布 1.5 秒)" aria-label="放大預覽 ${item.name}">
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M4 8V4h4M16 8V4h-4M4 12v4h4M16 12v4h-4" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
            </div>
          </div>

          <div class="card-evolve-overlay" data-evolve-overlay hidden>
            <div class="evolve-ring-loader" aria-hidden="true"></div>
            <div class="evolve-overlay-title" data-evolve-title>演化合成中...</div>
            <div class="evolve-overlay-sub" data-evolve-sub>Off-Screen Sandbox</div>
          </div>

          <div class="gesture-hint">短按：Elite 選取 · 長按 1.5s：全螢幕</div>
        </div>

        <footer class="card-footer">
          <div class="shader-meta">
            <span class="shader-title">${escapeHtml(item.name)}</span>
            <span class="shader-subtitle">${escapeHtml(item.subtitle)}</span>
          </div>
          <button type="button" class="download-glsl-btn" data-download-index="${index}" title="下載 Fragment Shader 原始碼">
            <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M9 3v8.2m0 0L5.8 8M9 11.2L12.2 8M3.5 14.2h11" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>Download GLSL</span>
          </button>
        </footer>
      `;

      dom.shaderGrid.appendChild(card);
      cardElements.push(card);

      const canvas = card.querySelector(".shader-canvas");
      const renderer = new ShaderCanvasRenderer(canvas, { maxDpr: 1.75 });
      const result = renderer.compileAndLoad(item.fragmentSource);
      if (!result.ok) {
        console.error(`[AI Co-Artist] Failed to compile ${item.id}:`, result.error);
      }
      gridRenderers.push(renderer);

      bindCardInteractions(card, index);
    });

    fullscreenRenderer = new ShaderCanvasRenderer(dom.fsCanvas, { maxDpr: 2.0 });
  }

  /* =========================================================================
     Card Interactions: Short-Press Elite vs 1.5s Hold Fullscreen + Buttons
     ========================================================================= */
  function bindCardInteractions(card, index) {
    const stage = card.querySelector(".canvas-stage");
    const expandBtn = card.querySelector(".expand-btn");
    const downloadBtn = card.querySelector(".download-glsl-btn");
    const holdRingWrap = card.querySelector(".hold-ring-wrap");
    const holdRingCircle = card.querySelector(".hold-ring-progress");

    expandBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
    expandBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openFullscreenPreview(index, true);
    });

    downloadBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      downloadShaderSource(index);
    });

    let activePointerId = null;
    let downTime = 0;
    let startX = 0;
    let startY = 0;
    let holdRafId = null;
    let longPressTriggered = false;
    let gestureCanceled = false;

    const resetHoldVisual = () => {
      if (holdRafId !== null) {
        window.cancelAnimationFrame(holdRafId);
        holdRafId = null;
      }
      holdRingWrap.classList.remove("is-holding");
      holdRingCircle.style.strokeDashoffset = String(HOLD_RING_CIRCUMFERENCE);
    };

    const tickHoldProgress = () => {
      if (activePointerId === null || gestureCanceled || longPressTriggered) return;

      const elapsed = performance.now() - downTime;
      if (elapsed >= HOLD_RING_SHOW_DELAY_MS) {
        holdRingWrap.classList.add("is-holding");
        const progress = Math.min(1.0, elapsed / LONG_PRESS_DURATION_MS);
        const offset = HOLD_RING_CIRCUMFERENCE * (1.0 - progress);
        holdRingCircle.style.strokeDashoffset = offset.toFixed(2);
      }

      if (elapsed >= LONG_PRESS_DURATION_MS) {
        longPressTriggered = true;
        resetHoldVisual();
        openFullscreenPreview(index, false);
        return;
      }

      holdRafId = window.requestAnimationFrame(tickHoldProgress);
    };

    stage.addEventListener("pointerdown", (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      if (e.target.closest("button")) return;

      activePointerId = e.pointerId;
      downTime = performance.now();
      startX = e.clientX;
      startY = e.clientY;
      longPressTriggered = false;
      gestureCanceled = false;

      resetHoldVisual();
      holdRafId = window.requestAnimationFrame(tickHoldProgress);
    });

    stage.addEventListener("pointermove", (e) => {
      if (e.pointerId !== activePointerId || gestureCanceled || longPressTriggered) return;
      const dist = Math.hypot(e.clientX - startX, e.clientY - startY);
      if (dist > POINTER_MOVE_TOLERANCE_PX) {
        gestureCanceled = true;
        resetHoldVisual();
      }
    });

    stage.addEventListener("pointerup", (e) => {
      if (e.pointerId !== activePointerId) return;
      const wasCanceled = gestureCanceled;
      const wasLongPress = longPressTriggered;

      activePointerId = null;
      resetHoldVisual();

      if (!wasCanceled && !wasLongPress) {
        if (state.isEvolving) {
          showToast("演化進行中，請稍候完成再變更親代選取。");
          return;
        }
        toggleElite(index);
      }
    });

    const cancelGesture = (e) => {
      if (activePointerId !== null && e.pointerId === activePointerId) {
        gestureCanceled = true;
        activePointerId = null;
        resetHoldVisual();
      }
    };

    stage.addEventListener("pointerleave", cancelGesture);
    stage.addEventListener("pointercancel", cancelGesture);
    stage.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  /* =========================================================================
     Elite Selection & Operator Indicator Sync
     ========================================================================= */
  function toggleElite(index) {
    const item = state.population[index];
    if (!item) return;

    item.isElite = !item.isElite;
    syncEliteUI();
  }

  function clearElites() {
    if (state.isEvolving) return;
    state.population.forEach((item) => {
      item.isElite = false;
    });
    syncEliteUI();
  }

  function syncEliteUI() {
    let selectedCount = 0;

    state.population.forEach((item, idx) => {
      const card = cardElements[idx];
      if (card) {
        card.classList.toggle("is-elite", item.isElite);
      }
      if (item.isElite) {
        selectedCount++;
      }
    });

    dom.eliteCount.textContent = String(selectedCount);
    dom.eliteCounter.classList.toggle("has-elites", selectedCount > 0);
    dom.clearElitesBtn.hidden = selectedCount === 0;

    // Update Evolve button operator badge dynamically
    if (!state.isEvolving) {
      if (selectedCount === 0) {
        dom.evolveOpPill.textContent = "選取親代";
      } else if (selectedCount === 1) {
        dom.evolveOpPill.textContent = "Mutation";
      } else if (selectedCount < 6) {
        dom.evolveOpPill.textContent = `Crossover (${selectedCount})`;
      } else {
        dom.evolveOpPill.textContent = "全部已鎖定";
      }
    }

    if (state.fullscreenIndex !== null) {
      syncFullscreenHUD();
    }
  }

  /* =========================================================================
     Semantic Evolution Execution (Trigger Evolve & Reset Gen 0)
     ========================================================================= */
  async function handleEvolveClick() {
    if (state.isEvolving) return;

    const elites = state.population.filter((s) => s.isElite);
    if (elites.length === 0) {
      dom.eliteCounter.classList.add("attention-pulse");
      window.setTimeout(() => dom.eliteCounter.classList.remove("attention-pulse"), 900);
      showToast("請先短按選取至少 1 個畫布作為精英親代（1 個 = Mutation，2+ 個 = Crossover）");
      return;
    }

    if (elites.length === state.population.length) {
      showToast("目前已全選 6 個精英畫布，請至少取消選取 1 個畫布以供演化替換！");
      return;
    }

    const cfgSummary = evolutionEngine.getSafeConfigSummary();
    if (cfgSummary.mode === "live" && !cfgSummary.hasActiveKey) {
      openApiSettingsModal();
      showToast("Live API 模式需要設定 API Key（或可切換至 Demo 離線保險模式）");
      return;
    }

    state.isEvolving = true;
    dom.evolveBtn.disabled = true;
    dom.evolveSparkIcon.hidden = true;
    dom.evolveSpinner.hidden = false;
    dom.evolveBtnLabel.textContent = "Evolving";

    try {
      const result = await evolutionEngine.evolvePopulation({
        currentGeneration: state.generation,
        population: state.population,
        onSlotState: (slotIdx, statusObj) => {
          setCardEvolutionOverlay(slotIdx, statusObj);
        },
        onSlotReady: (slotIdx, newShaderItem) => {
          updateShaderSlot(slotIdx, newShaderItem.fragmentSource, newShaderItem);
          triggerCardArrivalFlash(slotIdx);
        }
      });

      state.generation = result.nextGeneration;
      dom.genBadge.textContent = `GEN ${state.generation}`;
      showToast(
        `Gen ${state.generation} ${result.operator} 演化完成！已更新 ${result.updatedSlots.length} 個畫布（保留親代 ${result.parentsLabel}）`
      );
    } catch (err) {
      console.error("[AI Co-Artist] Evolution error:", err);
      showToast(`演化執行中斷：${err && err.message ? err.message : String(err)}`);
    } finally {
      state.isEvolving = false;
      dom.evolveBtn.disabled = false;
      dom.evolveSparkIcon.hidden = false;
      dom.evolveSpinner.hidden = true;
      dom.evolveBtnLabel.textContent = "Evolve";
      syncEliteUI();
    }
  }

  function setCardEvolutionOverlay(slotIdx, statusObj) {
    const card = cardElements[slotIdx];
    if (!card) return;
    const overlay = card.querySelector("[data-evolve-overlay]");
    const titleEl = card.querySelector("[data-evolve-title]");
    const subEl = card.querySelector("[data-evolve-sub]");
    if (!overlay) return;

    if (statusObj && statusObj.evolving) {
      overlay.hidden = false;
      if (titleEl && statusObj.label) titleEl.textContent = statusObj.label;
      if (subEl && statusObj.sublabel !== undefined) subEl.textContent = statusObj.sublabel;
    } else {
      overlay.hidden = true;
    }
  }

  function triggerCardArrivalFlash(slotIdx) {
    const card = cardElements[slotIdx];
    if (!card) return;
    card.classList.remove("just-evolved");
    // Force reflow so consecutive evolutions retrigger animation
    void card.offsetWidth;
    card.classList.add("just-evolved");
  }

  function resetToGenerationZero() {
    if (state.isEvolving) return;

    state.generation = 0;
    dom.genBadge.textContent = "GEN 0";

    GEN0_SHADERS.forEach((seed, idx) => {
      const cloned = { ...seed, isElite: false, parentIds: [] };
      state.population[idx] = cloned;
      updateShaderSlot(idx, cloned.fragmentSource, cloned);
    });

    evolutionEngine.resetGenerationTelemetry(state.population);
    syncEliteUI();
    showToast("已重置回 Gen 0 初代種子族群");
  }

  /**
   * Exports the full reproducible Markdown report (Prompts, GLSL sources, compile/retry tables).
   */
  function exportExperimentReport() {
    const report = evolutionEngine.generateMarkdownReport(state.population);
    const blob = new Blob([report.content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = report.filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    showToast(`已匯出期末報告復現紀錄：${report.filename}`);
    return report;
  }

  /* =========================================================================
     Monitor Sidebar & Dual-Mode / API Settings Modal
     ========================================================================= */
  function toggleMonitorSidebar(forceOpen) {
    state.monitorOpen = typeof forceOpen === "boolean" ? forceOpen : !state.monitorOpen;
    dom.monitorSidebar.classList.toggle("is-collapsed", !state.monitorOpen);
    dom.monitorToggleBtn.classList.toggle("is-open", state.monitorOpen);
    dom.monitorToggleBtn.setAttribute("aria-expanded", String(state.monitorOpen));
  }

  function syncMonitorAndModeUI(payload) {
    const stats = (payload && payload.stats) || evolutionEngine.getFormattedStats();
    const logs = (payload && payload.logs) || evolutionEngine.logs;
    const cfg = (payload && payload.config) || evolutionEngine.getSafeConfigSummary();

    // Header Dual Mode Switch
    const isLive = cfg.mode === "live";
    dom.modeOfflineBtn.classList.toggle("is-active", !isLive);
    dom.modeLiveBtn.classList.toggle("is-active", isLive);
    dom.liveKeyDot.classList.toggle("has-key", cfg.hasActiveKey);

    // Sidebar Top Status Card
    dom.monGenVal.textContent = `GEN ${stats.currentGeneration}`;
    dom.monModeBadge.textContent = isLive
      ? `Live API (${cfg.provider.toUpperCase()})`
      : "Demo 離線保險";
    dom.monModeBadge.classList.toggle("is-live", isLive);
    dom.monLastOp.textContent = stats.lastOperator;
    dom.monLastParents.textContent = stats.lastParentsLabel;

    // Sidebar Compilation Telemetry
    dom.statTotalGen.textContent = String(stats.totalGenerated);
    dom.statFirstRate.textContent = stats.firstPassRateText;
    dom.statFinalRate.textContent = stats.finalSuccessRateText;
    dom.statFirstBar.style.width = `${stats.firstPassRatePct.toFixed(1)}%`;
    dom.statFinalBar.style.width = `${stats.finalSuccessRatePct.toFixed(1)}%`;
    dom.statSubline.textContent = `自動重試修復：${stats.retriedSuccess} 次 · 安全範本保底：${stats.fallbackCount} 次`;

    // Sidebar Retry Log Stream
    dom.retryLogList.innerHTML = logs
      .map(
        (entry) => `
        <div class="log-entry level-${escapeHtml(entry.level)}">
          <div class="log-entry-head">
            <span class="log-tag">${escapeHtml(entry.level)}</span>
            <span class="log-time">${escapeHtml(entry.time)}</span>
          </div>
          <div class="log-msg">${escapeHtml(entry.message)}</div>
        </div>
      `
      )
      .join("");
  }

  function openApiSettingsModal() {
    const cfg = evolutionEngine.getSafeConfigSummary();
    state.modalSelectedProvider = cfg.provider;

    dom.geminiModelInput.value = cfg.geminiModel;
    dom.openaiModelInput.value = cfg.openaiModel;
    dom.openaiBaseUrlInput.value = cfg.openaiBaseUrl;

    // Never populate raw API keys into input.value — keep strictly empty/masked for projector safety
    dom.geminiKeyInput.value = "";
    dom.openaiKeyInput.value = "";
    if (dom.apiTestFeedback) {
      dom.apiTestFeedback.hidden = true;
      dom.apiTestFeedback.textContent = "";
    }

    refreshModalKeyBadges();
    syncModalProviderTabs();
    dom.apiModal.hidden = false;
  }

  function closeApiSettingsModal() {
    dom.geminiKeyInput.value = "";
    dom.openaiKeyInput.value = "";
    dom.apiModal.hidden = true;
  }

  function refreshModalKeyBadges() {
    const cfg = evolutionEngine.getSafeConfigSummary();
    dom.geminiSavedStatus.textContent = cfg.hasGeminiKey
      ? `已儲存 (${cfg.maskedGeminiKey})`
      : "尚未設定";
    dom.geminiSavedStatus.classList.toggle("is-saved", cfg.hasGeminiKey);

    dom.openaiSavedStatus.textContent = cfg.hasOpenaiKey
      ? `已儲存 (${cfg.maskedOpenaiKey})`
      : "尚未設定";
    dom.openaiSavedStatus.classList.toggle("is-saved", cfg.hasOpenaiKey);
  }

  function syncModalProviderTabs() {
    const isGemini = state.modalSelectedProvider === "gemini";
    dom.provGeminiBtn.classList.toggle("is-selected", isGemini);
    dom.provOpenaiBtn.classList.toggle("is-selected", !isGemini);
    dom.geminiPane.hidden = !isGemini;
    dom.openaiPane.hidden = isGemini;
  }

  function saveApiSettingsFromModal() {
    const updates = {
      provider: state.modalSelectedProvider,
      geminiModel: dom.geminiModelInput.value.trim() || "gemini-flash-latest",
      openaiModel: dom.openaiModelInput.value.trim() || "gpt-4o-mini",
      openaiBaseUrl: dom.openaiBaseUrlInput.value.trim() || "https://api.openai.com/v1"
    };

    const newGeminiKey = dom.geminiKeyInput.value.trim();
    const newOpenaiKey = dom.openaiKeyInput.value.trim();

    if (newGeminiKey) {
      updates.geminiApiKey = newGeminiKey;
    }
    if (newOpenaiKey) {
      updates.openaiApiKey = newOpenaiKey;
    }

    // If user entered a key for the active provider, switch into Live API mode automatically
    if (
      (state.modalSelectedProvider === "gemini" && newGeminiKey) ||
      (state.modalSelectedProvider === "openai" && newOpenaiKey)
    ) {
      updates.mode = "live";
    }

    evolutionEngine.saveConfig(updates);
    closeApiSettingsModal();
    showToast("API 設定已安全儲存至 localStorage（金鑰已遮罩保護）");
  }

  /* =========================================================================
     Immersive Fullscreen Preview Mode
     ========================================================================= */
  function openFullscreenPreview(index, requestNativeFullscreen) {
    const item = state.population[index];
    if (!item || !fullscreenRenderer) return;

    state.fullscreenIndex = index;
    dom.fsModal.hidden = false;

    const loadRes = fullscreenRenderer.compileAndLoad(item.fragmentSource);
    if (!loadRes.ok) {
      console.error("[AI Co-Artist] Fullscreen shader compile error:", loadRes.error);
    }

    syncFullscreenHUD();

    if (requestNativeFullscreen && dom.fsModal.requestFullscreen && !document.fullscreenElement) {
      dom.fsModal.requestFullscreen().catch(() => {});
    }
  }

  function closeFullscreenPreview() {
    if (state.fullscreenIndex === null) return;
    state.fullscreenIndex = null;
    dom.fsModal.hidden = true;

    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  function stepFullscreenShader(delta) {
    if (state.fullscreenIndex === null) return;
    const len = state.population.length;
    const nextIdx = (state.fullscreenIndex + delta + len) % len;
    openFullscreenPreview(nextIdx, false);
  }

  function syncFullscreenHUD() {
    if (state.fullscreenIndex === null) return;
    const item = state.population[state.fullscreenIndex];
    if (!item) return;

    dom.fsShaderId.textContent = `${item.slotLabel} · G${item.generation}`;
    dom.fsShaderName.textContent = item.name;
    dom.fsShaderSubtitle.textContent = item.subtitle;

    dom.fsEliteToggleBtn.classList.toggle("is-elite", item.isElite);
    dom.fsEliteBtnText.textContent = item.isElite ? "Elite Selected" : "Select Elite";
  }

  /* =========================================================================
     Download GLSL Source File & Atomic Slot Updater
     ========================================================================= */
  function downloadShaderSource(index) {
    const item = state.population[index];
    const renderer = gridRenderers[index];
    if (!item) return;

    const rawSource = (renderer && renderer.currentFragmentSource) || item.fragmentSource;
    const header = [
      `// =====================================================================`,
      `// AI Co-Artist — Generation ${item.generation} | ${item.slotLabel} ${item.name} (${item.subtitle})`,
      `// Uniforms: iTime (float), iResolution (vec2), u_audio (float 0.0..1.0)`,
      `// =====================================================================`,
      ""
    ].join("\n");

    const blob = new Blob([header + rawSource.trim() + "\n"], {
      type: "text/plain;charset=utf-8"
    });
    const filename = `${item.id}-${item.slug || "shader"}.glsl`;

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    showToast(`已下載 GLSL 原始碼：${filename}`);
  }

  /**
   * Atomically updates a canvas slot; if compilation fails, preserves existing shader uninterrupted.
   */
  function updateShaderSlot(index, fragmentSource, metadata) {
    const renderer = gridRenderers[index];
    const item = state.population[index];
    if (!renderer || !item) {
      return { ok: false, error: `Invalid slot index: ${index}` };
    }

    const res = renderer.compileAndLoad(fragmentSource);
    if (!res.ok) {
      return res;
    }

    item.fragmentSource = fragmentSource;
    if (metadata) {
      if (metadata.id) {
        item.id = metadata.id;
        cardElements[index].dataset.shaderId = metadata.id;
      }
      if (metadata.name) {
        item.name = metadata.name;
        const titleEl = cardElements[index].querySelector(".shader-title");
        if (titleEl) titleEl.textContent = metadata.name;
      }
      if (metadata.subtitle !== undefined) {
        item.subtitle = metadata.subtitle;
        const subEl = cardElements[index].querySelector(".shader-subtitle");
        if (subEl) subEl.textContent = metadata.subtitle;
      }
      if (metadata.slug) item.slug = metadata.slug;
      if (Array.isArray(metadata.tags)) item.tags = [...metadata.tags];
      if (typeof metadata.isElite === "boolean") item.isElite = metadata.isElite;
      if (typeof metadata.generation === "number") {
        item.generation = metadata.generation;
        const genChip = cardElements[index].querySelector("[data-gen-chip]");
        if (genChip) genChip.textContent = `G${metadata.generation}`;
      }
      if (Array.isArray(metadata.parentIds)) item.parentIds = [...metadata.parentIds];
    }

    if (state.fullscreenIndex === index && fullscreenRenderer) {
      fullscreenRenderer.compileAndLoad(fragmentSource);
      syncFullscreenHUD();
    }

    return { ok: true, error: null };
  }

  /* =========================================================================
     Global Controls & Event Listeners
     ========================================================================= */
  function bindGlobalControls() {
    dom.clearElitesBtn.addEventListener("click", clearElites);

    // Audio Hub
    dom.beatToggleBtn.addEventListener("click", () => {
      audioEngine.toggleBuiltInBeat();
    });

    dom.uploadMp3Btn.addEventListener("click", () => {
      dom.mp3FileInput.click();
    });

    dom.mp3FileInput.addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        showToast(`正在解碼音訊：${file.name}...`);
        await audioEngine.loadAudioFile(file);
        showToast(`正在播放：${file.name}`);
      } catch (err) {
        console.error("[AI Co-Artist] Audio decode failed:", err);
        showToast("無法解碼此音訊檔案，請確認格式（MP3 / WAV / OGG）。");
      } finally {
        dom.mp3FileInput.value = "";
      }
    });

    dom.mp3PlayToggleBtn.addEventListener("click", () => {
      audioEngine.toggleMp3Playback();
    });

    dom.volumeSlider.addEventListener("input", (e) => {
      const val = parseFloat(e.target.value);
      if (audioEngine.isMuted && val > 0) {
        audioEngine.setMuted(false);
      }
      audioEngine.setMasterVolume(val);
    });

    dom.muteToggleBtn.addEventListener("click", () => {
      audioEngine.toggleMute();
    });

    audioEngine.onStateChange = (audioState) => {
      dom.beatToggleBtn.classList.toggle("is-active", audioState.beatIsPlaying);
      dom.beatToggleBtn.setAttribute("aria-pressed", String(audioState.beatIsPlaying));

      if (audioState.hasMp3) {
        dom.mp3TrackPill.hidden = false;
        dom.mp3TrackName.textContent = audioState.mp3FileName;
        dom.mp3TrackName.title = audioState.mp3FileName;
        dom.mp3PlayIcon.hidden = audioState.mp3IsPlaying;
        dom.mp3PauseIcon.hidden = !audioState.mp3IsPlaying;
      } else {
        dom.mp3TrackPill.hidden = true;
      }

      const effectiveMuted = audioState.isMuted || audioState.masterVolume === 0;
      dom.muteToggleBtn.classList.toggle("is-muted", effectiveMuted);
      dom.muteToggleBtn.setAttribute("aria-pressed", String(effectiveMuted));
      dom.volOnIcon.hidden = effectiveMuted;
      dom.volMuteIcon.hidden = !effectiveMuted;

      const pct = audioState.isMuted ? 0 : Math.round(audioState.masterVolume * 100);
      dom.volumeLabel.textContent = `${pct}%`;
    };

    // Phase 2 Evolution Toolbar Controls
    dom.modeOfflineBtn.addEventListener("click", () => {
      evolutionEngine.saveConfig({ mode: "offline" });
      showToast("已切換至【Demo 離線保險模式】— 內建多世代預驗證變體，斷網無憂");
    });

    dom.modeLiveBtn.addEventListener("click", () => {
      evolutionEngine.saveConfig({ mode: "live" });
      const cfg = evolutionEngine.getSafeConfigSummary();
      if (!cfg.hasActiveKey) {
        openApiSettingsModal();
        showToast("已切換至【Live API 模式】，請設定 Gemini 或 OpenAI API Key");
      } else {
        showToast(`已切換至【Live API 模式】(${cfg.provider.toUpperCase()})`);
      }
    });

    dom.apiSettingsBtn.addEventListener("click", openApiSettingsModal);
    dom.evolveBtn.addEventListener("click", handleEvolveClick);
    dom.resetGen0Btn.addEventListener("click", resetToGenerationZero);

    // Monitor Sidebar Controls
    dom.monitorToggleBtn.addEventListener("click", () => toggleMonitorSidebar());
    dom.monitorCloseBtn.addEventListener("click", () => toggleMonitorSidebar(false));
    dom.clearLogsBtn.addEventListener("click", () => evolutionEngine.clearLogs());
    dom.exportReportBtn.addEventListener("click", () => exportExperimentReport());
    dom.sandboxSelftestBtn.addEventListener("click", async () => {
      dom.sandboxSelftestBtn.disabled = true;
      try {
        await evolutionEngine.runSandboxSelfTest();
        showToast("離屏沙盒自檢完成：成功攔截錯誤並驗證自動修復！");
      } finally {
        dom.sandboxSelftestBtn.disabled = false;
      }
    });

    evolutionEngine.onMonitorUpdate = syncMonitorAndModeUI;

    // API Settings Modal Controls
    dom.apiModalCloseBtn.addEventListener("click", closeApiSettingsModal);
    dom.apiModalCancelBtn.addEventListener("click", closeApiSettingsModal);
    dom.apiModalSaveBtn.addEventListener("click", saveApiSettingsFromModal);
    dom.apiTestBtn.addEventListener("click", async () => {
      dom.apiTestBtn.disabled = true;
      dom.apiTestFeedback.hidden = false;
      dom.apiTestFeedback.className = "api-test-feedback";
      dom.apiTestFeedback.textContent = "正在測試 API 連線並查詢可用模型...";

      try {
        const isGemini = state.modalSelectedProvider === "gemini";
        const res = await evolutionEngine.testApiConnection({
          provider: state.modalSelectedProvider,
          apiKey: isGemini ? dom.geminiKeyInput.value.trim() : dom.openaiKeyInput.value.trim(),
          model: isGemini ? dom.geminiModelInput.value.trim() : dom.openaiModelInput.value.trim(),
          baseUrl: dom.openaiBaseUrlInput.value.trim(),
          onProgress: (msg) => {
            dom.apiTestFeedback.textContent = msg;
          },
          onModelsDiscovered: (models, resolvedModel) => {
            if (isGemini && Array.isArray(models) && dom.geminiModelPresets) {
              dom.geminiModelPresets.innerHTML = models
                .map((m) => `<option value="${escapeHtml(m)}"></option>`)
                .join("");
            }
            if (isGemini && resolvedModel && !dom.geminiModelInput.value.trim()) {
              dom.geminiModelInput.value = resolvedModel;
            }
          }
        });

        if (isGemini && res.resolvedModel) {
          dom.geminiModelInput.value = res.resolvedModel;
          if (Array.isArray(res.availableModels) && dom.geminiModelPresets) {
            dom.geminiModelPresets.innerHTML = res.availableModels
              .map((m) => `<option value="${escapeHtml(m)}"></option>`)
              .join("");
          }
        }

        dom.apiTestFeedback.className = "api-test-feedback is-ok";
        const switchMsg = res.autoSwitchedFrom
          ? `（原模型 ${res.autoSwitchedFrom} 不適用，已自動改選 ${res.resolvedModel}）`
          : "";
        if (res.rateLimitedCooldownSec) {
          dom.apiTestFeedback.textContent = `✓ 金鑰與模型「${res.resolvedModel}」皆正常可用！剛剛觸發免費版 15 次/分上限，約 ${res.rateLimitedCooldownSec} 秒後即自動恢復（已啟用逐格獨立生成與自動冷卻保護）。`;
        } else {
          const listPreview =
            Array.isArray(res.availableModels) && res.availableModels.length > 0
              ? ` · 偵測到可用模型：${res.availableModels.slice(0, 4).join(", ")}`
              : "";
          const timeTag = res.elapsedSec ? `（耗時 ${res.elapsedSec}s）` : "";
          dom.apiTestFeedback.textContent = `✓ HTTP 200 連線成功${timeTag}！目前驗證模型：${res.resolvedModel}${switchMsg}${listPreview}`;
        }
      } catch (err) {
        dom.apiTestFeedback.className = "api-test-feedback is-err";
        dom.apiTestFeedback.textContent = `✕ ${err && err.message ? err.message : String(err)}`;
      } finally {
        dom.apiTestBtn.disabled = false;
      }
    });
    dom.apiModal.addEventListener("click", (e) => {
      if (e.target === dom.apiModal) closeApiSettingsModal();
    });

    dom.provGeminiBtn.addEventListener("click", () => {
      state.modalSelectedProvider = "gemini";
      syncModalProviderTabs();
    });
    dom.provOpenaiBtn.addEventListener("click", () => {
      state.modalSelectedProvider = "openai";
      syncModalProviderTabs();
    });

    dom.clearGeminiKeyBtn.addEventListener("click", () => {
      evolutionEngine.clearApiKey("gemini");
      dom.geminiKeyInput.value = "";
      refreshModalKeyBadges();
      showToast("已清除本地儲存的 Gemini API Key");
    });

    dom.clearOpenaiKeyBtn.addEventListener("click", () => {
      evolutionEngine.clearApiKey("openai");
      dom.openaiKeyInput.value = "";
      refreshModalKeyBadges();
      showToast("已清除本地儲存的 OpenAI API Key");
    });

    // Fullscreen Modal Controls
    dom.fsCloseBtn.addEventListener("click", closeFullscreenPreview);
    dom.fsPrevBtn.addEventListener("click", () => stepFullscreenShader(-1));
    dom.fsNextBtn.addEventListener("click", () => stepFullscreenShader(1));
    dom.fsEliteToggleBtn.addEventListener("click", () => {
      if (state.fullscreenIndex !== null && !state.isEvolving) {
        toggleElite(state.fullscreenIndex);
      }
    });
    dom.fsDownloadBtn.addEventListener("click", () => {
      if (state.fullscreenIndex !== null) {
        downloadShaderSource(state.fullscreenIndex);
      }
    });

    // Keyboard Shortcuts
    window.addEventListener("keydown", (e) => {
      if (!dom.apiModal.hidden && e.key === "Escape") {
        e.preventDefault();
        closeApiSettingsModal();
        return;
      }
      if (state.fullscreenIndex === null) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeFullscreenPreview();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepFullscreenShader(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepFullscreenShader(1);
      }
    });

    document.addEventListener("fullscreenchange", () => {
      if (!document.fullscreenElement && state.fullscreenIndex !== null) {
        state.fullscreenIndex = null;
        dom.fsModal.hidden = true;
      }
    });
  }

  /* =========================================================================
     Utilities & Master Animation Loop
     ========================================================================= */
  function showToast(message) {
    if (!dom.toast) return;
    dom.toast.textContent = message;
    dom.toast.hidden = false;
    if (toastTimer !== null) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(() => {
      dom.toast.hidden = true;
    }, 2800);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function startMainLoop() {
    const frame = (nowMs) => {
      const elapsedSec = (nowMs - state.startTimeMs) * 0.001;

      const uAudio = audioEngine.update();
      audioEngine.renderSpectrum(dom.fftCanvas);

      const formattedAudio = uAudio.toFixed(2);
      dom.uAudioValue.textContent = formattedAudio;
      dom.uAudioMeterFill.style.width = `${(uAudio * 100).toFixed(1)}%`;

      if (state.fullscreenIndex !== null && fullscreenRenderer) {
        dom.fsUAudioVal.textContent = formattedAudio;
        dom.fsUAudioFill.style.width = `${(uAudio * 100).toFixed(1)}%`;
        fullscreenRenderer.render(elapsedSec, uAudio);
      } else {
        for (let i = 0; i < gridRenderers.length; i++) {
          gridRenderers[i].render(elapsedSec, uAudio);
        }
      }

      window.requestAnimationFrame(frame);
    };

    window.requestAnimationFrame(frame);
  }

  /* =========================================================================
     Bootstrap
     ========================================================================= */
  initPopulationGrid();
  evolutionEngine.recordInitialGeneration(state.population);
  bindGlobalControls();
  syncEliteUI();
  syncMonitorAndModeUI();
  startMainLoop();

  window.AICoArtist.app = {
    state,
    audioEngine,
    sandbox,
    evolutionEngine,
    gridRenderers,
    fullscreenRenderer,
    toggleElite,
    clearElites,
    handleEvolveClick,
    resetToGenerationZero,
    exportExperimentReport,
    openFullscreenPreview,
    closeFullscreenPreview,
    downloadShaderSource,
    updateShaderSlot
  };
})();
