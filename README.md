# breathgym.app 網站

| 資料夾 | 內容 | 誰來改 |
| --- | --- | --- |
| `content/` | 網站文字（首頁、選單；其他頁在 `content/pages/`） | Tina，用 Pages CMS 後台 |
| `screenshots/` | App 截圖 | Tina，用 Pages CMS 後台 |
| `layout/`、`build.mjs` | 版面 | Claude |
| `fonts/` | 字型（Noto Serif TC、Noto Sans TC，SIL OFL 授權） | 不用改 |
| `badges/` | 商店官方圖標 `app-store.svg`、`google-play.svg` | 待補 |

存檔後 Netlify 會自動執行 `npm run build`，把 `dist/` 放上網。內容有問題時會停止，線上維持前一版。

## 小班課的休息畫面 `/quiet-meadow/`

測量共振頻率時，兩組之間休息 2 分鐘用。檔案是 `layout/rest.html`、`rest.css`、`rest.js`。

- 唯一的入口是頁尾的版權文字（外觀看不出可以點），其他地方都不要連到這裡；頁面自帶 noindex，正式上線時也要保留。
- 進來要輸入密碼，做法和換密碼的方式寫在 `layout/rest-gate.js`。
- 畫面裡不可以有固定節拍的起伏（例如規律的海浪），以免學員不自覺跟著呼吸。
