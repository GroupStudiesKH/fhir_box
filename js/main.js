// FHIR Box 12/29 活動頁面
// ★ 祝賀影片：在此填入影片連結即可自動換成播放器（留空則顯示「即將登場」佔位畫面）
//   YouTube 範例："https://www.youtube.com/embed/影片ID"
//   影片檔範例："assets/congrats.mp4"（將檔案放入 assets/ 資料夾）
const CONGRATS_VIDEO_URL = "";

(function () {
  // 手機抽屜選單
  const toggle = document.getElementById("mobileMenuToggle");
  const overlay = document.getElementById("mobileDrawerOverlay");
  const closeBtn = document.getElementById("mobileDrawerClose");
  function setDrawer(open) {
    overlay.classList.toggle("active", open);
    toggle.classList.toggle("is-active", open);
    toggle.setAttribute("aria-expanded", String(open));
  }
  toggle.addEventListener("click", () => setDrawer(!overlay.classList.contains("active")));
  closeBtn.addEventListener("click", () => setDrawer(false));
  overlay.addEventListener("click", (e) => { if (e.target === overlay) setDrawer(false); });
  overlay.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setDrawer(false)));

  // 倒數至 2026-12-29 發表會（台北時間）
  const value = document.getElementById("countdownValue");
  const label = document.querySelector(".countdown-label");
  const target = new Date("2026-12-29T00:00:00+08:00");
  function tick() {
    const diff = target - new Date();
    if (diff <= 0) {
      const end = new Date("2026-12-30T00:00:00+08:00");
      label.textContent = new Date() < end ? "發表會" : "發表會已圓滿舉行";
      value.textContent = new Date() < end ? "今天登場" : "2026.12.29";
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor(diff / 3600000) % 24;
    const m = Math.floor(diff / 60000) % 60;
    value.textContent = d > 0 ? `${d} 天 ${h} 小時` : `${h} 小時 ${m} 分`;
  }
  tick(); setInterval(tick, 60000);

  // 祝賀影片嵌入
  if (CONGRATS_VIDEO_URL) {
    const frame = document.getElementById("videoFrame");
    frame.innerHTML = /\.(mp4|webm)$/i.test(CONGRATS_VIDEO_URL)
      ? `<video src="${CONGRATS_VIDEO_URL}" controls playsinline preload="metadata"></video>`
      : `<iframe src="${CONGRATS_VIDEO_URL}" title="祝賀影片" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  }

  // 大事紀篩選
  const items = [...document.querySelectorAll(".tl-item")];
  const empty = document.getElementById("tlEmpty");
  document.querySelectorAll(".tl-filter").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tl-filter").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const f = btn.dataset.filter;
      let shown = 0;
      items.forEach((item) => {
        const ok = f === "all" || item.dataset.year === f ||
          (f === "milestone" && item.dataset.milestone === "1");
        item.hidden = !ok;
        if (ok) shown++;
      });
      empty.hidden = shown > 0;
    });
  });
})();
