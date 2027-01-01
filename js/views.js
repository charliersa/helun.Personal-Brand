/* 畫面：依目前狀態產生各頁 HTML（不處理事件） */

const state = {
  view: "總覽",
  query: "",
  category: "全部",
  status: "全部",
  sort: "預設順序",
  digital: "全部",
  histCat: "全部",
  histYear: "全部",
  histPage: 1
};

function resetFilters() {
  state.category = "全部";
  state.status = "全部";
  state.digital = "全部";
}

/* ---------- 共用元件 ---------- */

const STATUS_CLASS = { "已完成": "done", "進行中": "progress" };
const badge = s => `<span class="pill ${STATUS_CLASS[s] || "plan"}">${esc(s)}</span>`;
const tag = s => `<span class="tag">${esc(s)}</span>`;
const pageHead = (title, intro) =>
  `<h1 class="profile-title">${esc(title)}</h1><p class="intro">${esc(intro)}</p>`;
const section = (title, button = "") =>
  `<div class="section-head"><h2>${esc(title)}</h2>${button}</div>`;
const go = (label, view) =>
  `<button class="linkbtn" data-view="${esc(view)}">${esc(label)}</button>`;
const stat = (value, title, note) =>
  `<div class="stat"><strong>${esc(value)}</strong><span>${esc(title)}</span><small>${esc(note)}</small></div>`;
const options = (values, selected) =>
  values.map(v => `<option ${v === selected ? "selected" : ""}>${esc(v)}</option>`).join("");
const cardGrid = rs => `<div class="projects">${rs.map(card).join("")}</div>`;

function card(r) {
  const image = recordImage(r);
  const media = image
    ? `<div class="project-img"><img loading="lazy" src="${esc(image)}" alt="${esc(r.title)}">${
        conceptCover(r) ? '<span class="cover-label">概念封面</span>' : ""}</div>`
    : `<div class="project-img project-placeholder"><span class="symbol">${icons[r.cat] || "◈"}</span>${esc(r.cat)}</div>`;
  const repo = r.github ? (r.githubName || "GitHub").replace("charliersa/", "") : "";
  const meta = [r.period, repo].filter(Boolean).join(" · ");

  return `<article tabindex="0" role="button" class="project" data-record="${esc(r.id)}" aria-label="${esc(r.title)}">
    ${media}
    <div class="project-body">
      <div class="project-top"><span class="cat">${esc(labelOf(r))}</span>${badge(r.status)}</div>
      <h3>${esc(r.title)}</h3>
      <p>${esc(r.desc)}</p>
      <time>${esc(meta)}</time>
    </div>
  </article>`;
}

function timeline(rs) {
  return `<div class="timeline">${rs.map(r => `
    <article role="button" tabindex="0" class="timeline-item" data-record="${esc(r.id)}">
      <time>${esc(r.period || "未填日期")}</time>
      <div><h3>${esc(r.title)}</h3><p>${esc(r.desc)}</p></div>
      ${badge(r.status)}
    </article>`).join("")}</div>`;
}

function skillGroups() {
  return Object.entries(skills).map(([group, items]) => `
    <div class="skill-group"><strong>${esc(group)}</strong><div class="tags">${items.map(tag).join("")}</div></div>`).join("");
}

function navMenu() {
  return navGroups.map(([label, views]) => `<div class="nav-label">${label}</div>${views.map(v => `
    <button class="navlink ${state.view === v ? "active" : ""}" data-view="${esc(v)}"${
      state.view === v ? ' aria-current="page"' : ""}><span class="ico" aria-hidden="true">${icons[v] || "•"}</span>${esc(v)}</button>`).join("")}`).join("");
}

function tabBar() {
  return tabs.map(([view, label]) => {
    const active = state.view === view;
    return `<button class="tab ${active ? "active" : ""}" data-view="${esc(view)}"${
      active ? ' aria-current="page"' : ""}><span class="ico" aria-hidden="true">${icons[view]}</span>${esc(label)}</button>`;
  }).join("");
}

/* ---------- 總覽 ---------- */

function overviewPage() {
  const picks = featuredTitles
    .map(title => records.find(r => r.title === title && isVisibleRecord(r)))
    .filter(Boolean);
  const largest = Math.max(...gallery.map(([, count]) => count));
  const bars = gallery.map(([name, count]) => `
    <div class="barrow">
      <div class="barlabel"><span>${name}</span><b>${count} 件</b></div>
      <div class="track"><div class="fill" style="width:${100 * count / largest}%"></div></div>
    </div>`).join("");
  const recentJobs = records.filter(r => r.cat === "工作經歷").slice(-5).reverse();

  return `
  <section class="hero">
    <div class="hero-copy">
      <span class="eyebrow">CREATIVE PORTFOLIO</span>
      <h1>HELUN<em>.</em><br>杜赫倫</h1>
      <h2>跨領域數位設計創作者</h2>
      <p>讓創意成為技術，讓技術成為教育，讓教育創造更多可能。</p>
      <div class="hero-actions">
        <button class="primary" data-view="所有作品">探索作品集</button>
        <button class="secondary" data-view="個人介紹">查看個人履歷</button>
      </div>
    </div>
    <div class="hero-art">
      <img src="media/scooter.webp" alt="杜赫倫速克達造型設計渲染">
      <span class="hero-caption">移動之城 · 速克達 3D 渲染</span>
    </div>
  </section>
  <div class="stats">
    ${stat(403, "歷史藝術作品", "2026.10 履歷統計")}
    ${stat(records.filter(r => r.cat === "數位開發").length, "數位開發專案", "依用途分類")}
    ${stat(records.filter(isVisibleRecord).length, "整理紀錄", "作品、經歷及計畫")}
    ${stat("碩士在學", "學習與專業", "高師大・匹克球丙級教練／丙級裁判")}
  </div>
  ${section("代表性創作", go("查看全部", "所有作品"))}
  ${cardGrid(picks)}
  ${section("創作累積與專業能力", go("瀏覽 403 件歷史作品", "歷史作品"))}
  <div class="split">
    <div class="panel"><h3>歷史作品分布</h3>${bars}<p class="hint">403 件以 2026 年 10 月履歷統計為基準，未把近期概念圖與版本重複加總。</p></div>
    <div class="panel"><h3>技術工具</h3>${skillGroups()}</div>
  </div>
  ${section("近期職涯", go("完整工作經歷", "工作經歷"))}
  ${timeline(recentJobs)}
  <div class="source">資料來自個人履歷、保存檔案與歷史專案整理。概念提案並非得獎或客戶正式採用；「已完成」表示已有作品或紀錄，不等同商業交付。教師證、教練證發證資訊與獎項仍待補充。</div>`;
}

/* ---------- 個人介紹、技能工具 ---------- */

function profilePage() {
  const certs = records.filter(r => r.cat === "學歷證照").reverse();
  return `
  ${pageHead("關於杜赫倫", "HELUN · Design. Create. Educate. Innovate.")}
  <div class="profile-grid">
    <div class="panel bio">
      <h3>跨領域數位設計創作者</h3>
      <p>${esc(bio)}</p>
      <div class="actions">
        <button class="primary" data-action="copy">複製自我介紹</button>
        <button class="secondary" data-action="print">列印個人資料</button>
      </div>
    </div>
    <div class="panel">
      <h3>四大專業領域</h3>
      <div class="areas">${expertise.map(([name, desc]) =>
        `<div class="area"><strong>${name}</strong><p>${desc}</p></div>`).join("")}</div>
    </div>
  </div>
  ${section("學歷與證照", go("查看詳細", "學歷證照"))}
  ${timeline(certs)}
  <div class="source">原始履歷：<a href="https://chatgpt.com/library?file_id=libfile_f2dce9e4290c8191b2e9df64991f0c05&amp;account_id=personal" target="_blank" rel="noopener">杜赫倫 · Helun.pdf</a>。姓名、學位正式名稱、證照詳細資料及任職現況可隨時更新。</div>`;
}

const skillsPage = () =>
  pageHead("技能與工具", "依專業應用領域整理的技術清單，不代表正式證照。") +
  `<div class="panel">${skillGroups()}</div>`;

/* ---------- 列表頁（作品、經歷、搜尋結果） ---------- */

function matchesView(r) {
  if (state.view === "搜尋結果") return true;
  if (state.view === "所有作品") return !CAREER_CATS.includes(r.cat);
  return r.cat === state.view;
}

function matchesQuery(r, q) {
  if (!q) return true;
  const fields = [
    r.title, r.desc, r.period, r.cat, r.status, r.githubName, r.group, r.stack,
    r.cat === "數位開發" ? digitalGroupOf(r) : ""
  ];
  return fields.some(v => String(v ?? "").toLowerCase().includes(q));
}

function filteredRecords() {
  const q = state.query.trim().toLowerCase();
  const rs = records.filter(r =>
    isVisibleRecord(r) &&
    matchesView(r) &&
    (state.category === "全部" || r.cat === state.category) &&
    (state.status === "全部" || r.status === state.status) &&
    (state.view !== "數位開發" || state.digital === "全部" || digitalGroupOf(r) === state.digital) &&
    matchesQuery(r, q));
  if (state.sort === "名稱排序") rs.sort((a, b) => a.title.localeCompare(b.title, "zh-Hant"));
  if (state.sort === "日期由新到舊") {
    rs.sort((a, b) => String(b.period || "").localeCompare(String(a.period || "")));
  }
  return rs;
}

function categoryChips() {
  const choices = ["全部", ...visibleCats]
    .filter(c => state.view === "搜尋結果" || !CAREER_CATS.includes(c));
  return `<div class="chips">${choices.map(c =>
    `<button class="chip ${state.category === c ? "active" : ""}" data-category="${esc(c)}">${esc(c)}</button>`).join("")}</div>`;
}

function digitalChips() {
  const all = records.filter(r => isVisibleRecord(r) && r.cat === "數位開發");
  const chips = ["全部", ...digitalGroupNames].map(g => {
    const count = g === "全部" ? all.length : all.filter(r => digitalGroupOf(r) === g).length;
    const active = state.digital === g;
    return `<button class="chip digital-chip ${active ? "active" : ""}" data-digital="${esc(g)}" aria-pressed="${active}">${esc(g)} <span>${count}</span></button>`;
  });
  return `<div class="chips digital-filter" role="group" aria-label="開發類別篩選">${chips.join("")}</div>`;
}

function digitalSections(rs) {
  if (state.digital !== "全部") return cardGrid(rs);
  return digitalGroupNames.map(g => {
    const items = rs.filter(r => digitalGroupOf(r) === g);
    if (!items.length) return "";
    return `<section class="digital-section">
      <div class="digital-section-head"><h2>${esc(g)}</h2><span>${items.length} 項專案</span></div>
      ${cardGrid(items)}
    </section>`;
  }).join("");
}

function listPage() {
  const { view, sort } = state;
  const rs = filteredRecords();
  const isCareer = CAREER_CATS.includes(view);
  const isDigital = view === "數位開發";
  const hasCategoryFilter = ["所有作品", "搜尋結果"].includes(view);

  let intro = "查看作品與專案狀態；點選任一項目可查看詳細資料。";
  if (isDigital) intro = "依開發用途分類；點選任一項目查看詳細資料。";
  if (isCareer) intro = "點選經歷查看詳細資訊，亦可新增或編輯。";

  let list;
  if (!rs.length) list = '<div class="empty">找不到符合的紀錄。請調整搜尋或篩選條件。</div>';
  else if (isCareer) list = timeline(sort === "預設順序" ? rs.slice().reverse() : rs);
  else if (isDigital) list = digitalSections(rs);
  else list = cardGrid(rs);

  return `
  ${pageHead(view, intro)}
  ${hasCategoryFilter ? categoryChips() : ""}
  ${isDigital ? digitalChips() : ""}
  <div class="filterbar">
    <select id="status" aria-label="進度篩選">${options(["全部", ...STATUSES], state.status)}</select>
    <select id="sort" aria-label="排序">${options(SORTS, sort)}</select>
    <span class="filtercount">共有 ${rs.length} 筆紀錄</span>
  </div>
  ${list}
  ${isDigital ? '<div class="source">GitHub 收錄的是本次擷取的儲存庫中繼資料；不表示每個 repository 已公開發佈、完成或由本人獨立開發。</div>' : ""}`;
}

/* ---------- 歷史作品 ---------- */

function historyPage() {
  const { histCat, histYear } = state;
  const inCategory = g => histCat === "全部" || g.cat === histCat;
  const years = [...new Set(historicalGallery.filter(inCategory).map(g => g.year))].sort().reverse();
  const results = historicalGallery
    .map((g, index) => ({ ...g, index }))
    .filter(g => inCategory(g) && (histYear === "全部" || g.year === histYear));

  const lastPage = Math.max(1, Math.ceil(results.length / HISTORY_PAGE_SIZE));
  const page = state.histPage = Math.max(1, Math.min(state.histPage, lastPage));
  const shown = results.slice((page - 1) * HISTORY_PAGE_SIZE, page * HISTORY_PAGE_SIZE);

  const chips = ["全部", ...gallery.map(([name]) => name)].map(name => {
    const count = name === "全部" ? 403 : historicalGallery.filter(g => g.cat === name).length;
    return `<button class="chip ${histCat === name ? "active" : ""}" data-hist-cat="${esc(name)}">${esc(name)} ${count}</button>`;
  }).join("");

  return `
  ${pageHead("歷史作品展覽", "來自 GitHub 個人作品集的 403 件歷史作品，依原始類別與年份整理。")}
  <div class="chips">${chips}</div>
  <div class="filterbar">
    <select id="histYear" aria-label="年份篩選">${options(["全部", ...years], histYear)}</select>
    <span class="filtercount">共 ${results.length} 件 · 第 ${page} / ${lastPage} 頁</span>
  </div>
  <div class="historical-grid">${shown.map(g => `
    <button class="history-card" data-hist-index="${g.index}">
      <div class="history-img"><img loading="lazy" src="${esc(g.url)}" alt="${esc(g.title)}"></div>
      <div class="history-meta"><strong>${esc(g.cat)}</strong><span>${esc(g.year)}</span></div>
    </button>`).join("")}</div>
  <div class="pagination">
    <button class="secondary" data-hist-page="${page - 1}" ${page === 1 ? "disabled" : ""}>上一頁</button>
    <span>${page} / ${lastPage}</span>
    <button class="secondary" data-hist-page="${page + 1}" ${page === lastPage ? "disabled" : ""}>下一頁</button>
  </div>
  <div class="source">圖片來源：<a href="https://github.com/charliersa/Helun_Personal" target="_blank" rel="noopener">Helun_Personal</a> 中原本的作品圖庫連結。圖片仍由原有的外部圖床提供；個別圖片如失效，仍保留其資料及連結。</div>`;
}

/* ---------- 詳情視窗內容 ---------- */

const externalLink = (url, label) =>
  `<a class="secondary" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;

function recordDetail(r) {
  const image = recordImage(r);
  const url = validUrl(r.url);
  const repoUrl = validUrl(r.repoUrl);
  const links = [
    r.githubName && repoUrl ? externalLink(repoUrl, "GitHub 原始碼") : "",
    url ? externalLink(url, "開啟專案連結") : ""
  ].join("");

  return `
  ${image ? `<img class="dialog-img" src="${esc(image)}" alt="${esc(r.title)}">` : ""}
  ${conceptCover(r) ? '<p class="cover-note">AI 輔助概念封面，非實際網站截圖。</p>' : ""}
  <div class="tags">${tag(labelOf(r))}${badge(r.status)}${
    r.github ? tag("GitHub" + (r.visibility ? " · " + r.visibility : "")) : ""}</div>
  <p class="hint">${esc(r.period || "日期待補")}</p>
  <p class="details-text">${esc(r.desc || "尚未填寫內容")}</p>
  ${r.githubName ? `<p class="hint">Repository：${esc(r.githubName)} · ${esc(r.branch || "")} · ${esc(r.group || "")} ${esc(r.stack || "")}</p>` : ""}
  ${links ? `<div class="actions">${links}</div>` : ""}
  <div class="dialog-actions">
    <button class="danger" data-delete="${esc(r.id)}">刪除</button>
    <button class="primary" data-edit="${esc(r.id)}">編輯紀錄</button>
  </div>`;
}

const historyDetail = g => `
  <img class="dialog-img" src="${esc(g.url)}" alt="${esc(g.title)}">
  <p class="hint">原始作品資料 · ${esc(g.cat)} · ${esc(g.year)}</p>
  <div class="actions">${externalLink(g.url, "開啟原圖")}</div>`;
