# xiudan — Austin Huang (黃脩淳) Official Bilingual Portfolio

專為**國際接案（Freelance / Remote）**打造的中英雙語官方作品集網站，可直接部署於 **GitHub Pages**（純靜態 HTML / CSS / JS，無須任何建置工具或後端伺服器）。

- **GitHub 帳號**：`austin1997511`
- **預期公開網址**：`https://austin1997511.github.io`
- **品牌標準色**：`#FC3232`
- **品牌 Logo**：`assets/brand/xiudan-logo.png`

---

## 網站特色

- **中英雙語即時切換 (`EN / 繁中`)**：預設以英文呈現給國外客戶，支援透過網址參數分享指定語言（`?lang=en` 或 `?lang=zh`），並記憶使用者偏好。
- **獨立官方網站架構**：已移除舊有 Adobe Portfolio 外部連結，所有作品詳細頁皆配備「洽談類似設計專案」按鈕，直接引導至聯絡需求表單。
- **品牌紅標準色與 Logo 場景應用**：已將 `#FC3232` 設為全站主識別色，並將 `xiudan` 手寫標誌應用於頁首、頁尾、Hero 浮水印、聯絡簽名、名片與工作室識別案例畫面。
- **為 Mac 本機管理後台預留擴充結構**：所有作品資料集中於 `js/projects.js`，每筆專案皆含 `coverImage` 與 `gallery: []` 欄位，方便日後透過本機工具快速增修作品與多圖畫廊。

---

## 放置大頭照與作品圖片

- **工作室 Logo（已實裝）**：`assets/brand/xiudan-logo.png`
- **關於我大頭照**：`assets/profile/portrait.jpg`
- **各專案封面圖**：`assets/projects/<專案ID>/cover.jpg`
- **各專案多圖畫廊**：在 `js/projects.js` 對應專案的 `gallery: []` 陣列中加入圖片路徑（例如 `"assets/projects/redesign-2020/01.jpg"`），彈窗即會自動顯示雙欄畫廊。

---

## 推送並部署到 GitHub Pages（`austin1997511`）

1. 登入 GitHub 後，建立一個名為 **`austin1997511.github.io`** 的公開 Repository（不要勾選自動建立 README）。
2. 在本資料夾終端機執行：

```bash
git push -u origin main
```

（本機 Git 已經初始化好 `main` 分支、`origin` 遠端與初始 Commit，如果之後有改動只要 `git add . && git commit -m "Update portfolio" && git push` 即可。）

3. 前往 GitHub Repository 的 **Settings → Pages**：
   - **Source** 選擇 `Deploy from a branch`
   - **Branch** 選擇 `main` / `/ (root)`，點擊 **Save**。
4. 等待約 1–2 分鐘，即可透過 `https://austin1997511.github.io` 正式瀏覽！
