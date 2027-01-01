/* 主程式：頁面切換、選單、視窗、表單與事件 */

/* ---------- 頁面繪製與切換 ---------- */

const pages = {
  "總覽": overviewPage,
  "個人介紹": profilePage,
  "歷史作品": historyPage,
  "技能工具": skillsPage
};

function render() {
  $("nav").innerHTML = navMenu();
  $("tabbar").innerHTML = tabBar();
  $("headerTitle").textContent = state.view;
  $("main").innerHTML = (pages[state.view] || listPage)();
  revealActiveChip();
}

// 手機版篩選列可左右滑動，重新繪製後讓選取項目保持在畫面內
function revealActiveChip() {
  document.querySelectorAll(".chips").forEach(row => {
    const active = row.querySelector(".active");
    if (!active || row.scrollWidth <= row.clientWidth) return;
    row.scrollLeft = active.offsetLeft - row.offsetLeft - (row.clientWidth - active.offsetWidth) / 2;
  });
}

const scrollToTop = () => window.scrollTo({ top: 0, behavior: "instant" });

function showView(view) {
  state.view = view;
  state.query = "";
  resetFilters();
  $("globalSearch").value = "";
  render();
}

function setView(view) {
  state.sort = "預設順序";
  showView(view);
  location.hash = encodeURIComponent(view);
  closeMenu();
  scrollToTop();
}

// 由網址 # 取得頁面名稱；無效時回傳空字串
function viewFromHash() {
  try {
    const raw = decodeURIComponent(location.hash.slice(1));
    const view = raw === "GitHub 專案" ? "數位開發" : raw; // 相容舊連結
    return Object.hasOwn(icons, view) ? view : "";
  } catch {
    return "";
  }
}

/* ---------- 抽屜選單（平板與手機） ---------- */

const desktop = window.matchMedia("(min-width: 1024px)");
const menuIsOpen = () => document.body.classList.contains("menu-open");

function openMenu() {
  document.body.classList.add("menu-open");
  $("menuOpen").setAttribute("aria-expanded", "true");
  $("content").inert = true;
  $("menuClose").focus();
}

function closeMenu() {
  if (!menuIsOpen()) return;
  document.body.classList.remove("menu-open");
  $("menuOpen").setAttribute("aria-expanded", "false");
  $("content").inert = false;
  $("menuOpen").focus({ preventScroll: true });
}

$("menuOpen").addEventListener("click", openMenu);
$("menuClose").addEventListener("click", closeMenu);
$("scrim").addEventListener("click", closeMenu);
desktop.addEventListener("change", closeMenu);

/* ---------- 提示訊息與視窗 ---------- */

let toastTimer;
function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.style.display = "block";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.style.display = "none"; }, 2800);
}

function openDetail(title, html) {
  $("detailTitle").textContent = title;
  $("detailBody").innerHTML = html;
  $("detail").showModal();
  $("detail").scrollTop = 0;
}

function showRecord(id) {
  const r = findRecord(id);
  if (r) openDetail(r.title, recordDetail(r));
}

function showHistory(index) {
  const g = historicalGallery[index];
  if (g) openDetail(g.title, historyDetail(g));
}

/* ---------- 新增／編輯 ---------- */

let editing = null;

function syncDigitalField() {
  const { cat, digitalGroup } = $("editForm").elements;
  const isDigital = cat.value === "數位開發";
  $("digitalGroupField").hidden = !isDigital;
  digitalGroup.disabled = !isDigital;
}

function openEditor(r = null) {
  editing = r;
  const form = $("editForm");
  const fields = form.elements;

  $("editTitle").textContent = r ? "編輯紀錄" : "新增紀錄";
  fields.cat.innerHTML = options(visibleCats);
  fields.status.innerHTML = options(STATUSES);
  fields.digitalGroup.innerHTML = options(digitalGroupNames);
  form.reset();

  if (r) {
    for (const name of ["title", "cat", "desc", "period", "url", "status"]) {
      fields[name].value = r[name] || "";
    }
    // 匯入的資料可能有自訂狀態，保留原值
    if (!fields.status.value) fields.status.add(new Option(r.status, r.status, true, true));
  } else if (visibleCats.includes(state.view)) {
    fields.cat.value = state.view;
  }

  if (r?.cat === "數位開發") fields.digitalGroup.value = digitalGroupOf(r);
  else if (state.view === "數位開發" && state.digital !== "全部") fields.digitalGroup.value = state.digital;
  else fields.digitalGroup.value = UNSORTED_GROUP;

  syncDigitalField();
  $("editor").showModal();
  $("editor").scrollTop = 0;
}

const readAsDataUrl = file => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(file);
});

async function saveRecord(event) {
  event.preventDefault();
  const original = editing;
  const values = Object.fromEntries(new FormData(event.target));
  const title = values.title.trim();
  if (!title) return toast("請輸入名稱。");

  let img = original?.img || "";
  if (values.image?.size) {
    if (values.image.size > MAX_IMAGE_BYTES || !values.image.type.startsWith("image/")) {
      return toast("請使用 2MB 以下的圖片。");
    }
    try {
      img = await readAsDataUrl(values.image);
    } catch {
      return toast("無法讀取圖片，請重新選擇。");
    }
  }

  const next = {
    ...original,
    id: original?.id || "u" + Date.now(),
    title,
    desc: values.desc.trim(),
    cat: values.cat,
    digitalGroup: values.cat === "數位開發" ? values.digitalGroup : undefined,
    status: values.status,
    period: values.period.trim(),
    url: values.url.trim(),
    img
  };
  const updated = original
    ? records.map(r => (r.id === original.id ? next : r))
    : [...records, next];

  if (persist(updated)) {
    $("editor").close();
    render();
    toast("已儲存紀錄");
  }
}

function deleteRecord(id) {
  if (!confirm("確定刪除此紀錄？")) return;
  if (persist(records.filter(r => r.id !== id))) {
    $("detail").close();
    render();
    toast("已刪除紀錄");
  }
}

$("editForm").addEventListener("submit", saveRecord);
$("catSelect").addEventListener("change", syncDigitalField);
$("add").addEventListener("click", () => openEditor());

/* ---------- 備份／還原 ---------- */

function exportBackup() {
  const blob = new Blob([JSON.stringify({ version: 1, records }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "HELUN-portfolio-backup.json";
  link.click();
  URL.revokeObjectURL(url);
  toast("已匯出備份");
}

const isValidRecord = r =>
  r && typeof r.id === "string" && typeof r.title === "string" &&
  cats.includes(r.cat) && typeof r.status === "string";

async function importBackup(event) {
  const input = event.target;
  const file = input.files[0];
  if (!file) return;
  try {
    const { records: imported } = JSON.parse(await file.text());
    if (!Array.isArray(imported) || imported.length > 10000 || !imported.every(isValidRecord)) {
      throw new Error("invalid backup");
    }
    if (confirm("匯入後將取代目前資料，確定繼續？") && persist(imported)) {
      render();
      $("backupDialog").close();
      toast("已匯入資料");
    }
  } catch {
    toast("檔案格式錯誤或超過儲存容量");
  }
  input.value = "";
}

function resetRecords() {
  if (confirm("確定清除本機修改並還原初始資料？") && persist(seed.slice())) {
    render();
    $("backupDialog").close();
    toast("已還原初始資料");
  }
}

$("export").addEventListener("click", exportBackup);
$("importBtn").addEventListener("click", () => $("importFile").click());
$("importFile").addEventListener("change", importBackup);
$("reset").addEventListener("click", resetRecords);

/* ---------- 全站點擊（事件委派） ---------- */

const actions = {
  copy() {
    // 非安全連線時 navigator.clipboard 不存在，以 async 統一處理失敗
    (async () => navigator.clipboard.writeText(bio))()
      .then(() => toast("已複製個人介紹"))
      .catch(() => toast("無法自動複製，請手動選取文字。"));
  },
  print() {
    closeMenu();
    window.print();
  },
  backup() {
    closeMenu();
    $("backupDialog").showModal();
  }
};

// 由上而下比對，第一個符合的項目生效
const clickHandlers = [
  ["[data-hist-cat]", el => {
    Object.assign(state, { histCat: el.dataset.histCat, histYear: "全部", histPage: 1 });
    render();
  }],
  ["[data-hist-page]", el => {
    state.histPage = Number(el.dataset.histPage);
    render();
    scrollToTop();
  }],
  ["[data-hist-index]", el => showHistory(Number(el.dataset.histIndex))],
  ["[data-digital]", el => { state.digital = el.dataset.digital; render(); }],
  ["[data-view]", (el, event) => { event.preventDefault(); setView(el.dataset.view); }],
  ["[data-category]", el => { state.category = el.dataset.category; render(); }],
  ["[data-action]", el => actions[el.dataset.action]?.()],
  ["[data-record]", el => showRecord(el.dataset.record)],
  ["[data-edit]", el => { $("detail").close(); openEditor(findRecord(el.dataset.edit)); }],
  ["[data-delete]", el => deleteRecord(el.dataset.delete)],
  [".close, .cancel", el => el.closest("dialog").close()]
];

document.addEventListener("click", event => {
  for (const [selector, handle] of clickHandlers) {
    const el = event.target.closest(selector);
    if (el) return handle(el, event);
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeMenu();
  if ((event.key === "Enter" || event.key === " ") && event.target.matches("[data-record]")) {
    event.preventDefault();
    showRecord(event.target.dataset.record);
  }
});

/* ---------- 篩選、搜尋、網址 ---------- */

$("main").addEventListener("change", event => {
  const { id, value } = event.target;
  if (id === "status") state.status = value;
  else if (id === "sort") state.sort = value;
  else if (id === "histYear") Object.assign(state, { histYear: value, histPage: 1 });
  else return;
  render();
});

$("globalSearch").addEventListener("input", event => {
  state.query = event.target.value;
  if (state.query.trim()) {
    state.view = "搜尋結果";
    resetFilters();
  } else {
    state.view = "總覽";
  }
  render();
});

window.addEventListener("hashchange", () => {
  // 按「返回」回到沒有 # 的起始網址時，顯示總覽
  const view = location.hash ? viewFromHash() : "總覽";
  closeMenu();
  if (view && view !== state.view) {
    showView(view);
    scrollToTop();
  }
});

// 外部圖床的圖片失效時顯示替代文字
document.addEventListener("error", event => {
  if (event.target.matches?.(".history-img img")) {
    event.target.hidden = true;
    event.target.parentElement.classList.add("unavailable");
  }
}, true);

/* ---------- 啟動 ---------- */

state.view = viewFromHash() || state.view;
render();
