# AI Co-Artist — Interactive GLSL Shader Animation Evolution

🔗 **線上展示網址（Live Demo）**：[https://wei105.github.io/ai-co-artist/](https://wei105.github.io/ai-co-artist/)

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
