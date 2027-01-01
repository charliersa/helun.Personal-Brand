HELUN｜個人品牌與創作履歷 APP
最新版網站備份｜2027-01-01

使用方式（Windows／macOS）
1. 將 ZIP 解壓縮至任意資料夾。
2. 開啟 index.html 即可瀏覽；請保留同一資料夾中的 js、css 和 media 目錄。
3. 若瀏覽器限制本機功能，可在 VS Code 開啟資料夾，使用 Live Server；或在安裝 Python 後，從該資料夾執行 python -m http.server 8000，再瀏覽 http://localhost:8000。

安裝成 App（手機／電腦）
1. 將整個資料夾上傳至 https 網址（例如 GitHub Pages）。直接點開 index.html 無法安裝，也沒有離線功能。
2. Android／電腦：用 Chrome 或 Edge 開啟網址，在選單中按「安裝 App」。
   iPhone／iPad：用 Safari 開啟網址，點「分享」→「加入主畫面」。
3. 安裝後可離線開啟；沒看過的作品封面與歷史作品圖片仍需要網路。

檔案：
index.html          網頁入口
css/style.css       版面及視覺樣式（響應式：手機／平板／桌機）
js/data.js          履歷與作品基礎資料（平常更新內容改這裡）
js/github-data.js   數位開發及歷史作品資料
js/config.js        分類、選單、首頁精選、自我介紹文字
js/store.js         資料合併、瀏覽器儲存與一次性資料更新
js/views.js         各頁面的畫面內容
js/app.js           頁面切換、搜尋、編輯、備份等操作
js/pwa.js           App 安裝、離線與連線提示
manifest.json       App 名稱、圖示、顏色設定
sw.js               離線快取（須放在最外層；新增程式檔時要更新其中清單）
icons/              App 圖示
media/              本站本機封面與作品圖片
_backup_原始版/     整理前的程式碼（不含 media；確認無誤後可刪除，不需上傳）

注意：
• 此版本為目前網站的初始資料與程式碼備份，不包含原瀏覽器中另行新增或編輯的本機紀錄。如需轉移，請先在原網站使用「備份／還原資料」匯出 JSON，再於新開啟的版本匯入。
• 歷史作品部分圖片與 GitHub 連結仍使用原本的外部網址，因此需要網路才能正常顯示。
• 不需要安裝其他套件即可使用此靜態網頁。
