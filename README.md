# interactive_vision_CF2026

Comic Fiesta 2026（`Emarque x Voicsky`）展場多人即時互動視覺裝置：透過瀏覽器本地 MediaPipe AI 去背與人形偵測，搭配 WebGL 前景著色器與多套遊戲／動漫風格多人 HUD。

- **線上網址**：https://rnd0110.github.io/interactive_vision_CF2026/
- **AI 開發導覽**：見 [AGENTS.md](./AGENTS.md)

## 功能特色

- **5 種即時前景著色器**：`1-Bit 抖色 (8×8)`、`復古像素 (GB 4色)`、`銳利網點 (Halftone)`、`微粒抖色 (Stipple)`、`ASCII 字符 (ASCII Art)`。
- **7 套遊戲／動漫 HUD（支援多選）**：
  - `RPG 頭頂名牌`、`街機格鬥隊伍`、`像素勇者`、`怪盜精簡標籤`、`戰鬥力偵測鏡`、`星輝魔導頭環`、`經典機甲資料卡 (原版)`。
  - 支援 **同時疊加 (Overlay)** 與 **每人分派 (Mix)** 兩種多人組合模式，並自動錯開頭頂標籤防止重疊。
- **100% 離線運行**：Tailwind、字體、MediaPipe WASM 與 AI 模型皆已本地化於 `vendor/`，透過 `sw.js` 自動離線快取。

## 使用方式

1. 用 Safari 或 Chrome 開啟 GitHub Pages 網址，首次需連網並允許攝影機權限。
2. 等待底部出現 **✓ 下載完成，現在可離線使用** 後，即可斷網開啟（Mac Safari 建議使用「檔案 → 加入 Dock」保留離線快取）。
3. 按鍵盤 `H` 可快速隱藏／顯示控制介面。

### 本機測試

不可直接雙擊 `index.html` 開啟，請先啟動本機 HTTP 伺服器：

```bash
python3 -m http.server 8000
```

再開啟 `http://localhost:8000`（無攝影機時可點「進入模擬預覽模式」測試）。

## 雙螢幕展示

1. 主螢幕開啟網頁，按 **Enable Webcam**，再到 **Settings → Open Display Window**。
2. 把展示視窗拖到第二個螢幕（Chrome / Edge 允許「視窗管理」權限時會自動開過去），按 **Go Fullscreen**。按 `Esc` 離開全螢幕。
3. 主螢幕變成控制台：設定即時同步，並顯示預覽小畫面。兩個視窗都要保持開啟、不要最小化。
4. **Close Display Window** 回到單螢幕；**Exit** 關閉攝影機回到開始畫面。

## 幀率太低時

- Settings 底部的 `GPU:` 應顯示獨立顯卡（例如 NVIDIA）。若顯示 AMD / Intel 內顯：Windows「設定 → 系統 → 顯示器 → 顯示卡」把瀏覽器設為「高效能」，重開瀏覽器，並接上電源。
- 瀏覽器需開啟硬體加速；把 Frame Glow 調到 0 也能減輕負擔。
