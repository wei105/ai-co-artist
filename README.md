# AI Co-Artist — Interactive GLSL Shader Animation Evolution

🔗 **線上展示網址（Live Demo）**：[https://wei105.github.io/ai-co-artist/](https://wei105.github.io/ai-co-artist/)

> **非官方學術復現聲明（Unofficial Academic Reproduction）**：本專案為基於公開學術論文方法論所獨立開發之純前端互動式 WebGL 復現工作台，僅供教育學習、課程專題與學術可復現性（Reproducibility）研究展示使用，與原論文作者團隊無官方從屬或背書關係。

復現論文 ***《AI Co-Artist: A LLM-Powered Framework for Interactive GLSL Shader Animation Evolution》*** 之純前端互動式 WebGL 演化工作台。

## 核心功能特色

- **2×3 獨立 WebGL 畫布工作台**：6 個獨立渲染之 `GLSL ES 1.00` Fragment Shader 畫布，統一注入 `iTime`、`iResolution` 與 `u_audio`（`0.0 ~ 1.0`）。
- **Web Audio API 32 頻段即時 FFT 音訊引擎**：
  - 內建 **Built-in Beat**（124 BPM 電子合成節拍器）與 **Upload MP3** 本地音檔解碼播放。
  - `AnalyserNode` 置於主音量 `GainNode` 之前，調整音量或靜音講解時，畫面依然維持完整節拍律動。
- **論文 Section 4.2 語意演化與雙模式切換**：
  - **短按畫布**：選取／取消 `★ ELITE` 精英親代（選取 1 個執行 **Mutation 突變**；選取 2 個以上執行 **Crossover 交配**）。
  - **長按 1.5 秒（或點右上角放大鍵）**：進入全螢幕沉浸預覽。
  - **Live API 模式**：支援 Google Gemini 與 OpenAI API（金鑰僅遮罩儲存於瀏覽器本地 `localStorage`，絕不顯示於畫面或上傳至伺服器）。
  - **Demo 離線保險模式**：內建跨越 Gen 0 → Gen 1 → Gen 2 → Gen 3+ 共 20 款預驗證音訊響應 Shader，斷網環境亦可流暢演示。
- **離屏 WebGL 沙盒驗證與最多 5 次自動重試**：背景測試編譯與防黑屏像素檢測，編譯失敗自動回傳 GPU 錯誤訊息要求 LLM 修復，確保零黑屏。
- **匯出復現紀錄（Export Report Log）**：一鍵匯出包含各世代 Prompt、全畫布 GLSL 原始碼與編譯重試統計表的 Markdown 報告檔。

---

## 非官方學術復現聲明（Disclaimer）

1. **獨立非官方實作**：本儲存庫與線上展示網站為針對原論文系統架構與演化流程之**非官方獨立復現實作（Unofficial Clean-Room Reproduction）**，所有 HTML、CSS、JavaScript、WebGL 渲染沙盒、Web Audio 合成引擎與預設 GLSL Shader 皆由本專案獨立撰寫，並非原論文作者釋出之官方程式碼。
2. **教育與研究用途**：本專案僅供學術研究、教學演示與互動式演化概念驗證使用；儲存庫內不包含或散佈任何受著作權保護之第三方音訊檔案（本地上傳之音檔僅於使用者瀏覽器記憶體內解碼播放，不會上傳至任何伺服器）。

## 學術致謝與文獻引用（Academic Acknowledgment & Citation）

本研究復現實作致謝並參考自 **Kamer Ali Yüksel** 與 **Hassan Sawaf** 所發表之原創論文。若您在學術報告、延伸研究或教學展示中參考此概念與方法，請引用原作者論文：

- **標準文獻引用（APA / IEEE 參考格式）**：
  > Kamer Ali Yüksel and Hassan Sawaf, “AI Co-Artist: A LLM-Powered Framework for Interactive GLSL Shader Animation Evolution,” *arXiv preprint arXiv:2512.08951*, 2025. Available: [https://arxiv.org/abs/2512.08951](https://arxiv.org/abs/2512.08951)

- **BibTeX**：
  ```bibtex
  @misc{yuksel2025aicoartistllmpoweredframeworkinteractive,
    title         = {AI Co-Artist: A LLM-Powered Framework for Interactive GLSL Shader Animation Evolution},
    author        = {Kamer Ali Y{\"u}ksel and Hassan Sawaf},
    year          = {2025},
    eprint        = {2512.08951},
    archivePrefix = {arXiv},
    primaryClass  = {cs.GR},
    url           = {https://arxiv.org/abs/2512.08951}
  }
  ```
