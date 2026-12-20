# AGENTS.md — `interactive_vision_CF2026`

> AI 開發者導覽文件：讓任何新加入的 AI（Claude / Gemini / Codex 等）快速掌握本專案架構、硬性約束與修改規範。

## 1. 專案概覽

- **用途**：Comic Fiesta 2026（`Emarque x Voicsky`）展場多人即時互動視覺裝置。透過攝影機＋瀏覽器本地 MediaPipe AI 即時偵測多位觀眾，將前景人物以 WebGL 著色器（1-Bit / 復古像素 / 網點 / ASCII 等）渲染，並疊加 2D Canvas 遊戲／動漫風格多人 HUD。
- **線上網址（GitHub Pages，公開 repo）**：`https://rnd0110.github.io/interactive_vision_CF2026/`
- **Git 邊界**：本資料夾是獨立 Git 倉庫（`origin: rnd0110/interactive_vision_CF2026`），所有 `git` 操作須在本資料夾內執行，勿把父目錄的影片素材帶進來。
- **運作方式**：單檔零建置（Single-file vanilla HTML + ES Module + WebGL 1.0 + Canvas 2D），**不可直接雙擊 `index.html` 開啟**，需透過 HTTP 伺服器或 GitHub Pages。

```text
interactive_vision_CF2026/
├── index.html          # 全部 UI、WebGL 著色器、MediaPipe 推論、追蹤器與 2D HUD
├── sw.js               # Service Worker 離線快取（CACHE = 'sync-vision-v1'）
├── vendor/             # 所有本地化依賴（零外部 CDN）
│   ├── tailwind.js     # Tailwind Play CDN 本地版
│   ├── fonts/          # 本地化字體（JetBrains Mono / Rajdhani / Noto Sans TC 等）
│   ├── mediapipe/      # @mediapipe/tasks-vision@0.10.14 bundle + WASM
│   └── models/         # selfie_segmenter.tflite + efficientdet_lite0.tflite
├── .nojekyll           # 關閉 GitHub Pages Jekyll 處理
├── README.md           # 使用者說明
└── AGENTS.md           # 本文件（AI 協作指南）
```

---

## 2. 硬性規範（改動前必看）

0. **所有畫面文字一律使用英文**：控制面板、啟動畫面、錯誤／載入訊息，以及 HUD 畫布上顯示的任何文字（名稱、技能、播報等）都必須是英文。程式註解與本文件可維持中文。
1. **100% 離線可用**：嚴禁在 `index.html` 引入任何外部 CDN（字體、JS、模型、圖片）。若新增或替換 `vendor/` 內檔案，**必須同步更新 `sw.js` 的 `FILES` 清單並把 `CACHE` 版本號加一**（例如 `sync-vision-v2`）。
2. **WebGL 1.0 相容**：`glCanvas` 使用 `webgl`（非 `webgl2`），片段著色器須保持 WebGL 1.0 GLSL 語法（例如不可用非固定上限迴圈或 `texelFetch`）。
3. **Safari 相容**：`<video id="videoEl">` 必須保留在 DOM 版面中（目前使用 `fixed w-px h-px opacity-0 pointer-events-none`），不可 `display: none`，否則 Safari 會暫停解碼。
4. **多人場景優先**：展場通常同時有 2–6+ 位觀眾站在鏡頭前。新增 HUD 樣式時，**避免在每個人旁邊放大型側邊卡片**；應優先採用「頭頂／頭部寬度以內精簡標記」或「全場共享單一條頂部／底部欄」，並透過 `buildMultiHudItems()` 進行高度錯開防重疊。
5. **所有 HUD 樣式須響應現有控制項**：
   - `CONFIG.frameColorHex`：套用在鎖定框、邊線或外輪廓。
   - `CONFIG.glowIntensity`（`0–100`）：`0` 時不可有 `shadowBlur`。
   - `CONFIG.hudScale`（`0.7–5.0`）：所有座標尺寸乘以 `S = dpr * CONFIG.hudScale`。

---

## 3. `index.html` 程式碼地圖

所有核心邏輯都在 `index.html` 單檔內（關鍵符號與大約行號）：

| 區塊 | 關鍵符號 | 大約行號 | 說明 |
|---|---|---|---|
| 控制面板 UI | `#settingsPanel` / `.shader-mode-btn` / `.hud-style-btn` / `.hud-combine-btn` | ~110–310 | 著色器模式、外框色與發光、背景色與深度、HUD 多選與疊加/分派切換 |
| 全域設定 | `CONFIG` / `HUD_STYLE_LABELS` | ~393 | 含 `shaderMode` (`0–4`)、`hudStyles` (陣列多選)、`hudCombine` (`'overlay' \| 'mix'`) |
| WebGL 著色器 | `FRAGMENT_SHADER_SRC` | ~498 | 5 種前景著色器：`0` 1-Bit 8×8、`1` 復古像素 GB 4 色、`2` Halftone 網點、`3` Stipple 微粒、`4` ASCII 字符（`u_asciiTex` 綁在 `TEXTURE2`，瀏覽器內即時產生字形圖集） |
| 模擬預覽引擎 | `updateSimulationFrame(timeSec)` | ~808 | 無攝影機時產生 2 個移動剪影與遮罩，方便本地開發與測試 |
| 角色與追蹤器 | `rollAnimeProfile` / `updateTracker` / `stepTrackerSmoothing` | ~961 / ~1058 | 跨幀追蹤 `trackedSubjects`，每個人物含 `unitId`, `classTitle`（全名）, `shortClass`（簡稱）；名稱表為 `ANIME_CLASSES`（`{full, short}`）, `level`, `rankInfo`, `statusInfo`, `stats[5]`, `power`, `hp`, `hpLag`, `elementColor`, `skillName`, `motion` (`0–1`), `combo`, `age`, `seed` |
| 多人 HUD 排版 | `buildMultiHudItems(env, tagW, tagH, topFloorY)` | ~1309 | 估算每人頭部位置 `(cx, headY, headR)`，左到右排序並自動垂直錯開 `tagY` |
| 7 套 HUD 渲染器 | `MULTI_HUD_RENDERERS` / `renderHUD` / `renderClassicHudForSubjects` | ~1764–1824 | `mmorpg`（RPG 頭頂名牌）、`versus`（街機格鬥隊伍）、`pixel`（像素勇者＋底部共享對話框）、`phantom`（怪盜精簡標籤）、`scouter`（戰鬥力偵測鏡）、`arcana`（星輝魔導頭環）、`mecha`（原版經典側邊資料卡） |
| 自動錄影 | `updateRecorder` / `startClip` / `stopClip` | ~2500 | 只錄停留且面向鏡頭的人；路過與逗留者不觸發。錄 WebGL＋HUD 合成畫面，下載到本機 |
| 主迴圈 | `renderLoop(now)` | ~2208 | 攝影機／模擬更新 → WebGL 著色器繪製 → `renderHUD(timeSec)` |
| 事件綁定 | `updateHudStyleUI()` | ~2485 | 處理 HUD 多選開關、Overlay/Mix 模式切換、滑桿與快捷鍵 `H` |

---

## 4. 擴充指南

### 新增一個 HUD 樣式
1. 在 `#settingsPanel` 的 `.hud-style-btn` 區塊新增按鈕（`data-style="your_id"`）。
2. 在 `HUD_STYLE_LABELS` 新增顯示名稱。
3. 實作 `renderHudYourStyle(ctx, env)`，用 `buildMultiHudItems(env, tagW, tagH, topFloorY)` 取得已排序且防重疊的 `items`，並註冊進 `MULTI_HUD_RENDERERS`。
4. 若該樣式會畫頭頂標籤，把 `'your_id'` 加入 `OVERHEAD_TAG_STYLES`（讓 Overlay 多選疊加時自動垂直堆疊）。

### 新增一個前景著色器模式
1. 在 `#settingsPanel` 新增 `.shader-mode-btn`（`data-shader="5"`）。
2. 在 `FRAGMENT_SHADER_SRC` 內新增 `else if (u_shaderMode < ...)` 分支；若需要額外貼圖，請使用 `TEXTURE3`（`TEXTURE0` = 影片、`TEXTURE1` = 遮罩、`TEXTURE2` = ASCII 字形圖集）。

---

## 5. 本地測試與驗證

- **啟動本地伺服器**：
  ```bash
  python3 -m http.server 8000 --directory "/Users/j/Google Drive/My Drive/2026/12/Emarque x Voicsky/interactive_vision_CF2026"
  ```
  開啟 `http://localhost:8000`（點「進入模擬預覽模式」即可無攝影機測試）。
- **快速語法檢查（改完 `index.html` 必跑）**：
  ```bash
  node -e 'const fs=require("fs"),vm=require("vm");const s=fs.readFileSync("index.html","utf8").match(/<script type="module">([\s\S]*?)<\/script>/)[1].replace(/import[\s\S]*?from\s*"[^"]+";/,"");new vm.Script(s);console.log("JS OK");'
  ```
- **推送後注意**：Safari / Chrome 若有舊版快取，請按 `Option + Command + R`（或清站點資料）強制刷新 Service Worker。
