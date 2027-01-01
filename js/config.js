/* 設定：分類、圖示、開發類別、共用文字與小工具 */

const $ = id => document.getElementById(id);

/* ---------- 分類 ---------- */

const CAREER_CATS = ["工作經歷", "學歷證照"];
const cats = [...Object.keys(arrays), ...CAREER_CATS];

// 資料保留、但不在網站上顯示的分類
const hiddenCats = new Set(["產品設計", "品牌設計", "品牌經營", "教育培訓", "運動推廣"]);
const visibleCats = cats.filter(c => !hiddenCats.has(c));

const STATUSES = ["已完成", "進行中", "概念提案", "原型", "籌備中", "規劃中", "待確認"];
const SORTS = ["預設順序", "名稱排序", "日期由新到舊"];

// 鍵值同時是可用的頁面名稱（網址 # 之後的文字）
const icons = {
  "總覽": "◈",
  "個人介紹": "◎",
  "工作經歷": "▤",
  "學歷證照": "◇",
  "所有作品": "▦",
  "3D 創作": "◐",
  "數位開發": "⌘",
  "學術研究": "▧",
  "歷史作品": "▧",
  "技能工具": "⚙"
};

const navGroups = [
  ["個人檔案", ["總覽", "個人介紹", "工作經歷", "學歷證照"]],
  ["創作與事業", ["所有作品", "歷史作品", "3D 創作", "數位開發", "學術研究", "技能工具"]]
];

// 手機底部分頁列：[頁面名稱, 短標籤]
const tabs = [
  ["總覽", "總覽"],
  ["所有作品", "作品"],
  ["數位開發", "開發"],
  ["工作經歷", "經歷"],
  ["個人介紹", "關於"]
];

/* ---------- 數位開發類別（類別 → 紀錄 id） ---------- */

const UNSORTED_GROUP = "待確認用途";

const digitalGroups = {
  "教育與學習系統": [
    "p61", "p64", "p65", "p66", "p69", "p71", "p73",
    "gh-635Creative-Method", "gh-chinese-education", "gh-Introduction-to-3D-Printing",
    "gh-Pre-press-Class-C", "gh-Prepress-process", "gh-Training-System-3D",
    "gh-webC-test", "gh-work-student"
  ],
  "運動與賽事系統": [
    "p60", "p67", "p76", "p77", "p78", "p79",
    "gh-176-dink", "gh-pickleball-attack", "gh-pickleball-attack-app",
    "gh-pickleball-line-bot", "gh-pickleball-wheel-draw", "gh-PRF", "gh-Rokuj--d-PickleBall"
  ],
  "3D 與數位製造": [
    "p68", "p74", "p82",
    "gh-print3D_studio", "gh-printer3D-record-App", "gh-printing-3D-calculator",
    "gh-selection-place-3D"
  ],
  "商業與營運管理": ["p62", "p72", "gh-Dried-Fish-Brunch", "gh-dried-fish-brunch-core"],
  "AI 與數位工具": [
    "gh-AI-tool", "gh-DDSD", "gh-Digital-Information-Integration", "gh-Drawing-software",
    "gh-road-design", "gh-Table-generator", "gh-web-testing"
  ],
  "生活與個人管理": ["p75", "p81", "gh-Buddhism", "gh-money"],
  "影像與視覺創作": ["p80", "gh-Photo-collage", "gh-photo-studio-mobile"],
  "網站與研究展示": ["p63", "p70", "gh-Helun_Personal", "gh-The-Power-of-Visual-Communication"],
  [UNSORTED_GROUP]: ["gh-asset-MD", "gh-mountain"]
};
const digitalGroupNames = Object.keys(digitalGroups);
const digitalById = Object.fromEntries(
  Object.entries(digitalGroups).flatMap(([group, ids]) => ids.map(id => [id, group]))
);

/* ---------- 首頁與個人介紹內容 ---------- */

const featuredTitles = [
  "移動之城｜未來速克達",
  "選物所｜3D 線上預覽平台",
  "暗房｜手機修圖",
  "p5.js 幾何重構與浮雕生成",
  "小魚乾早餐店顧客端點餐系統",
  "Webnest｜網頁小宇宙"
];

const expertise = [
  ["數位藝術創作", "3D 建模、數位美術與視覺創作"],
  ["創作教育培訓", "高中職教學、大學人才培訓、教材開發"],
  ["AI 與科技應用", "生成式 AI、網頁程式、數位製造"],
  ["運動教育推廣", "匹克球教學、活動企劃、社群經營"]
];

const bio = "我是杜赫倫（HELUN），一位結合 3D 美術、視覺設計、數位科技與教育培訓的跨領域創作者。具遊戲產業 3D 建模、平面設計與高中職多媒體教學經驗，目前於國立高雄師範大學碩士在職專班進修，並發展 AI 應用整合、3D 列印產品、網站系統及匹克球運動推廣，持有匹克球丙級教練證與丙級裁判證。相信設計不只創造作品，更能將技術轉化為教育、服務與生活的可能。";

const HISTORY_PAGE_SIZE = 24;
const MAX_IMAGE_BYTES = 2000000;

/* ---------- 安全處理 ---------- */

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ESCAPES[c]);

// 只接受 http／https 連結
function validUrl(s) {
  try {
    const u = new URL(s);
    return ["http:", "https:"].includes(u.protocol) ? u.href : "";
  } catch {
    return "";
  }
}

// 只接受本站圖片或使用者上傳的圖片
const imgSrc = s =>
  typeof s === "string" && (s.startsWith("media/") || s.startsWith("data:image/")) ? s : "";
