/* 資料：合併初始資料、讀寫瀏覽器儲存空間、紀錄判斷 */

/* ---------- 合併 GitHub 專案至初始資料 ---------- */

for (const repo of githubRepos) {
  let r = repo.match ? seed.find(x => x.title === repo.match) : null;
  if (!r) {
    r = {
      id: "gh-" + repo.name, title: repo.title, desc: repo.desc, cat: "數位開發",
      status: "待確認", period: "", img: "", url: ""
    };
    seed.push(r);
  }
  Object.assign(r, {
    github: true,
    githubName: repo.full,
    repoUrl: repo.url,
    visibility: repo.visibility,
    branch: repo.branch,
    group: repo.group,
    stack: repo.stack,
    demo: repo.demo
  });
  if (!r.url && repo.demo) r.url = repo.demo;
}

const privatePrograms = { "self-studio": "Self Studio 3D 網站", "PMS": "PMS 專案管理軟體" };
for (const p of originalPrograms) {
  const r = seed.find(x => x.title === privatePrograms[p.desc]);
  if (r) {
    r.stack = p.stack;
    r.desc += " · 履歷標示為 Private，未納入本次公開 GitHub 儲存庫掃描。";
  }
}

const training = seed.find(x => x.cat === "工作經歷" && x.title === "南臺科技大學");
if (training) training.status = "進行中";

/* ---------- 讀取與寫入 ---------- */

// 請勿更改：改名會讓既有使用者的本機紀錄無法讀取
const STORAGE_KEY = "helun-portfolio-v2";

let records;
try {
  records = JSON.parse(localStorage.getItem(STORAGE_KEY)) || seed.slice();
} catch {
  records = seed.slice();
}

function persist(next) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    records = next;
    return true;
  } catch {
    toast("儲存空間不足，請縮小圖片或匯出備份。");
    return false;
  }
}

/* ---------- 一次性資料更新（每項只執行一次，不覆蓋使用者其他修改） ---------- */

function migrateOnce(flag, update) {
  try {
    if (localStorage.getItem(flag)) return;
    records = update(records);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    localStorage.setItem(flag, "1");
  } catch {
    // 瀏覽器停用儲存空間時仍可正常瀏覽
  }
}

// 補上匹克球丙級裁判證
migrateOnce("helun-cert-c-referee-v1", rs => {
  const id = "cert-pickleball-c-referee";
  const exists = rs.some(r => r.id === id || r.title === "匹克球丙級裁判證");
  return exists ? rs : [...rs, seed.find(r => r.id === id)];
});

// 教育培訓項目改為規劃中
migrateOnce("helun-education-planning-v1", rs => rs.map(r =>
  r.cat === "教育培訓" ? { ...r, status: r.id === "p44" ? "進行中" : "規劃中" } : r));

// 3D 人才養成計畫維持進行中
migrateOnce("helun-3d-training-progress-v1", rs => rs.map(r =>
  r.cat === "教育培訓" && r.id === "p44" ? { ...r, status: "進行中" } : r));

// 更正教練證名稱
migrateOnce("helun-coach-c-cert-v1", rs => rs.map(r => {
  if (r.cat !== "學歷證照" || r.title !== "匹克球教練證") return r;
  const desc = r.desc === "取得教練資格；正式發證單位與名稱待補"
    ? "取得匹克球丙級教練資格；正式發證單位待補"
    : r.desc;
  return { ...r, title: "匹克球丙級教練證", desc };
}));

// 更正加泓鋼鐵職稱
migrateOnce("helun-graphic-design-role-v1", rs => rs.map(r =>
  r.cat === "工作經歷" && r.title === "加泓鋼鐵" && r.desc === "CAD 繪圖人員"
    ? { ...r, desc: "平面設計人員" } : r));

// 補上丙級裁判證日期（已自行填寫者不變更）
migrateOnce("helun-c-referee-date-v1", rs => rs.map(r => {
  if (r.id !== "cert-pickleball-c-referee") return r;
  const desc = r.desc === "已取得匹克球丙級裁判資格；發證日期及發證單位待補。"
    ? "已取得匹克球丙級裁判資格；發證單位待補。"
    : r.desc;
  return { ...r, period: r.period || "2026.08", desc };
}));

// 移除高師大碩士學分班，只保留碩士在職專班
migrateOnce("helun-nknu-credit-removed-v1", rs => rs.filter(r =>
  !(r.cat === "學歷證照" && r.title === "國立高雄師範大學" && r.desc === "碩士學分班，取得學分證書")));

/* ---------- 紀錄判斷 ---------- */

const findRecord = id => records.find(r => r.id === id);

// 3D 創作目前只展示機車相關作品
const SCOOTER_PATTERN = /機車|速克達|摩托車|重機|motorcycle|scooter/i;
const isVisibleRecord = r =>
  !hiddenCats.has(r.cat) &&
  (r.cat !== "3D 創作" || r.id === "p1" || SCOOTER_PATTERN.test(r.title || ""));

const digitalGroupOf = r =>
  digitalGroupNames.includes(r.digitalGroup) ? r.digitalGroup : (digitalById[r.id] || UNSORTED_GROUP);

// 卡片與詳情上顯示的分類名稱
const labelOf = r =>
  r.cat === "數位開發" ? digitalGroupOf(r) : r.github ? (r.group || "GitHub") : r.cat;

// 沒有圖片的初始作品使用 media/covers 內的概念封面
const coverIds = new Set(
  seed.filter(r => ["數位開發", "教育培訓"].includes(r.cat)).map(r => r.id)
);
const conceptCover = r => !imgSrc(r.img) && coverIds.has(r.id);
const recordImage = r =>
  imgSrc(r.img) || (conceptCover(r) ? `media/covers/${encodeURIComponent(r.id)}.webp` : "");
