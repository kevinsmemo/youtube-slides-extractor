# YouTube Slides Extractor

Chrome 擴充套件，用來擷取 YouTube 投影片、在本機排隊，並同步到 Google Drive。

早期 Tampermonkey 腳本仍留在 [kevinsmemo/tampermonkey-scripts](https://github.com/kevinsmemo/tampermonkey-scripts)。這個 repo 只放現行 Chrome 擴充套件。

## 載入自用版

1. 下載 [main ZIP](https://github.com/kevinsmemo/youtube-slides-extractor/archive/refs/heads/main.zip) 並解壓。
2. 打開 `chrome://extensions`，啟用開發人員模式。
3. 載入未封裝項目，選擇解壓後的 `chrome-extension/`。
4. 更新時覆蓋同一資料夾，再按重新載入。不要移除套件，以免清掉本機圖片。

設定頁「檢查更新」讀取 `chrome-extension/manifest.json`。

## 測試

在 `chrome-extension/` 執行：

```sh
node test-reconnect.cjs
node test-daily-slides.cjs
node test-sync.cjs
node test-folders.cjs
node test-jobs.cjs
node test-titles.cjs
node test-pill.cjs
node test-tour.cjs
```

## 公開上架版

`store/` 由自用版產生 SlideShelf。不要提交 `dist/` 或 ZIP。步驟見 [store/README.md](store/README.md)。
