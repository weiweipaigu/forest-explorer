# Forest SEO 1.0｜正式站搜尋與分享

GitHub Pages 預覽不改。遊戲畫面、操控、素材、圖鑑及儲存方式不變。只有在 Cloudflare Pages 的 main 正式部署，由建置指令寫入搜尋標題、摘要、正式網址及 Open Graph／Twitter 分享資訊；pages.dev 網址由 HTTP X-Robots-Tag 排除搜尋收錄。

## 一次設定（PR 合併後）

1. Cloudflare Dashboard → Workers & Pages → 選 forest-explorer 專案。
2. Settings → Build → Build configuration → Edit。
3. 確認 Production branch 為 main，把 Build command 從 exit 0 改成：

   `node scripts/build-cloudflare-seo.mjs`

4. Build output directory 維持 `preview`、Root directory 維持原設定（repository 根目錄），Framework preset 維持 None。儲存。
5. Deployments → 重新部署 main 的最新正式版本（Retry deployment／重新部署）。

未調整建置指令前，既有部署會安全維持 noindex；不需變更 DNS、GitHub Pages、帳號或付費方案。

## 部署驗收

- https://forest.weiweipaigu.com/ → 瀏覽器檢視原始碼：title「撒野森林探索｜免費生態探索小遊戲」、description、canonical 為正式網址、robots index,follow。
- https://weiweipaigu.github.io/forest-explorer/preview/ → 保留原始 noindex。
- Cloudflare 專案的 pages.dev 網址及各預覽隨機網址，HTTP 回應含 `X-Robots-Tag: noindex`（不是正式網域）。
- https://forest.weiweipaigu.com/assets/social/forest-share.jpg → 打開為已確認的原實景圖。圖為首頁已驗收的 WebP 重新轉存 JPEG（1440 × 683，無裁切），非新增插畫。
- 在 Facebook 或 LINE 實際分享正式網址確認預覽圖；分享服務可能需要重新抓取快取。
- Search Console URL 檢查工具輸入正式網址，檢查即時網址並申請建立索引。允許收錄不代表立即上榜。
- 本地／CI：`node --test tests/forest-seo.test.mjs`。

建置只使用 Node.js 內建函式，不新增套件、Pages Functions、API、追蹤器或帳號。Cloudflare 的正式 main 與預覽分流依據 CF_PAGES 和 CF_PAGES_BRANCH，構建發現非預期標記會停止，避免意外公開預覽。

參考：[Cloudflare Pages 建置環境](https://developers.cloudflare.com/pages/configuration/build-configuration/)、[Cloudflare Pages headers](https://developers.cloudflare.com/pages/configuration/headers/#prevent-your-pagesdev-urls-showing-in-search-results)。
