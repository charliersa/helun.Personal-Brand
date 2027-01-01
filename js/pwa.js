/* App 模式：離線支援、安裝按鈕、連線狀態 */

const isInstalled = () =>
  window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

/* ---------- 離線支援（需 https 或 localhost，直接點開檔案時略過） ---------- */

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js")
    .catch(error => console.warn("離線功能無法啟用：", error));
}

// 安裝後請瀏覽器不要自動清除本機紀錄
if (isInstalled()) navigator.storage?.persist?.().catch(() => {});

window.addEventListener("offline", () => toast("目前離線，仍可瀏覽已儲存的內容。"));
window.addEventListener("online", () => toast("已恢復連線"));

/* ---------- 安裝 ---------- */

let installPrompt = null;

function installGuide() {
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (!window.isSecureContext || !location.protocol.startsWith("http")) {
    return ["將網站上傳至 https 網址（例如 GitHub Pages）。", "用手機或電腦開啟該網址。", "再按一次「安裝 App」。"];
  }
  if (isIOS) {
    return ["使用 Safari 開啟本網站。", "點選「分享」按鈕。", "選擇「加入主畫面」，再按「加入」。"];
  }
  if (/Android/.test(ua)) {
    return ["使用 Chrome 開啟本網站。", "點選右上角「⋮」選單。", "選擇「加到主畫面」或「安裝應用程式」。"];
  }
  return ["使用 Chrome 或 Edge 開啟本網站。", "點選網址列右側的安裝圖示。", "按下「安裝」。若已安裝，可直接從桌面或開始選單開啟。"];
}

async function installApp() {
  closeMenu();
  if (installPrompt) {
    const prompt = installPrompt;
    installPrompt = null; // 瀏覽器規定每個提示只能使用一次
    await prompt.prompt();
    return;
  }
  $("installSteps").innerHTML = installGuide().map(step => `<li>${step}</li>`).join("");
  $("installDialog").showModal();
}

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event;
});
window.addEventListener("appinstalled", () => {
  installPrompt = null;
  $("install").hidden = true;
  toast("已安裝 HELUN App");
});

$("install").hidden = isInstalled();
$("install").addEventListener("click", installApp);
