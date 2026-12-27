// FHIR Box 12/29 活動頁面（支援繁體中文 / English 切換）
(function () {
  const LANG_KEY = "fhirbox_lang";
  const EN = window.FHIR_BOX_I18N_EN || null;

  // 快取預設繁體中文 DOM 內容，切換回中文時完整還原
  const metaDesc = document.querySelector('meta[name="description"]');
  const defaultMeta = {
    title: document.title,
    description: metaDesc ? metaDesc.getAttribute("content") : ""
  };

  const textNodes = [...document.querySelectorAll("[data-i18n]")].map((el) => ({
    el,
    key: el.dataset.i18n,
    zh: el.textContent
  }));
  const htmlNodes = [...document.querySelectorAll("[data-i18n-html]")].map((el) => ({
    el,
    key: el.dataset.i18nHtml,
    zh: el.innerHTML
  }));
  const ariaNodes = [...document.querySelectorAll("[data-i18n-aria]")].map((el) => ({
    el,
    key: el.dataset.i18nAria,
    zh: el.getAttribute("aria-label") || ""
  }));
  const altNodes = [...document.querySelectorAll("[data-i18n-alt]")].map((el) => ({
    el,
    key: el.dataset.i18nAlt,
    zh: el.getAttribute("alt") || ""
  }));

  const tlItems = [...document.querySelectorAll(".tl-item")];
  const tlNodes = tlItems.map((item) => {
    const timeEl = item.querySelector("time");
    const badgeEl = item.querySelector(".tl-badge");
    const titleEl = item.querySelector("h3");
    const locEl = item.querySelector(".tl-loc");
    return {
      index: Number(item.dataset.index),
      timeEl,
      badgeEl,
      titleEl,
      locEl,
      zh: {
        date: timeEl ? timeEl.textContent : "",
        badge: badgeEl ? badgeEl.textContent : "",
        title: titleEl ? titleEl.textContent : "",
        loc: locEl ? locEl.textContent : ""
      }
    };
  });

  let currentLang = "zh-TW";

  // 倒數至 2026-12-29 發表會（台北時間）
  const countdownValue = document.getElementById("countdownValue");
  const countdownLabel = document.querySelector(".countdown-label");
  const target = new Date("2026-12-29T00:00:00+08:00");
  const targetEnd = new Date("2026-12-30T00:00:00+08:00");

  function renderCountdown() {
    if (!countdownValue || !countdownLabel) return;
    const isEn = currentLang === "en" && EN;
    const now = new Date();
    const diff = target - now;
    if (diff <= 0) {
      const isToday = now < targetEnd;
      if (isEn) {
        countdownLabel.textContent = isToday ? EN.countdown.todayLabel : EN.countdown.endedLabel;
        countdownValue.textContent = isToday ? EN.countdown.todayValue : EN.countdown.endedValue;
      } else {
        countdownLabel.textContent = isToday ? "發表會" : "發表會已圓滿舉行";
        countdownValue.textContent = isToday ? "今天登場" : "2026.12.29";
      }
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor(diff / 3600000) % 24;
    const m = Math.floor(diff / 60000) % 60;
    if (isEn) {
      countdownLabel.textContent = EN.countdown.beforeLabel;
      countdownValue.textContent = d > 0 ? EN.countdown.daysHours(d, h) : EN.countdown.hoursMins(h, m);
    } else {
      countdownLabel.textContent = "距離發表會";
      countdownValue.textContent = d > 0 ? `${d} 天 ${h} 小時` : `${h} 小時 ${m} 分`;
    }
  }

  function applyLang(lang, persist) {
    const next = lang === "en" && EN ? "en" : "zh-TW";
    currentLang = next;
    document.documentElement.lang = next;

    if (next === "en") {
      document.title = EN.meta.title;
      if (metaDesc) metaDesc.setAttribute("content", EN.meta.description);
      textNodes.forEach(({ el, key, zh }) => {
        el.textContent = EN.text[key] ?? zh;
      });
      htmlNodes.forEach(({ el, key, zh }) => {
        el.innerHTML = EN.html[key] ?? zh;
      });
      ariaNodes.forEach(({ el, key, zh }) => {
        el.setAttribute("aria-label", EN.aria[key] ?? zh);
      });
      altNodes.forEach(({ el, key, zh }) => {
        el.setAttribute("alt", EN.alt[key] ?? zh);
      });
      tlNodes.forEach((node) => {
        const item = EN.timeline[node.index];
        if (!item) return;
        if (node.timeEl && item.date) node.timeEl.textContent = item.date;
        if (node.badgeEl && item.badge) node.badgeEl.textContent = item.badge;
        if (node.titleEl && item.title) node.titleEl.textContent = item.title;
        if (node.locEl && item.loc) node.locEl.textContent = item.loc;
      });
    } else {
      document.title = defaultMeta.title;
      if (metaDesc) metaDesc.setAttribute("content", defaultMeta.description);
      textNodes.forEach(({ el, zh }) => { el.textContent = zh; });
      htmlNodes.forEach(({ el, zh }) => { el.innerHTML = zh; });
      ariaNodes.forEach(({ el, zh }) => { el.setAttribute("aria-label", zh); });
      altNodes.forEach(({ el, zh }) => { el.setAttribute("alt", zh); });
      tlNodes.forEach((node) => {
        if (node.timeEl) node.timeEl.textContent = node.zh.date;
        if (node.badgeEl) node.badgeEl.textContent = node.zh.badge;
        if (node.titleEl) node.titleEl.textContent = node.zh.title;
        if (node.locEl) node.locEl.textContent = node.zh.loc;
      });
    }

    document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
      btn.setAttribute("aria-label", next === "en" ? EN.toggleAria : "切換為英文");
      btn.querySelectorAll("[data-lang-opt]").forEach((opt) => {
        opt.classList.toggle("is-active", opt.dataset.langOpt === next);
      });
    });

    renderCountdown();

    if (persist) {
      try { localStorage.setItem(LANG_KEY, next); } catch (_) {}
      try {
        const url = new URL(window.location.href);
        if (next === "en") url.searchParams.set("lang", "en");
        else url.searchParams.delete("lang");
        window.history.replaceState({}, "", url.toString());
      } catch (_) {}
    }
  }

  document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyLang(currentLang === "en" ? "zh-TW" : "en", true);
    });
  });

  // 初始語言：URL ?lang=en 優先，其次 localStorage
  let initialLang = "zh-TW";
  try {
    const param = new URLSearchParams(window.location.search).get("lang");
    if (param && param.toLowerCase().startsWith("en")) initialLang = "en";
    else if (localStorage.getItem(LANG_KEY) === "en") initialLang = "en";
  } catch (_) {}

  applyLang(initialLang, false);
  setInterval(renderCountdown, 60000);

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

  // 大事紀篩選
  const empty = document.getElementById("tlEmpty");
  document.querySelectorAll(".tl-filter").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tl-filter").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const f = btn.dataset.filter;
      let shown = 0;
      tlItems.forEach((item) => {
        const ok = f === "all" || item.dataset.year === f ||
          (f === "milestone" && item.dataset.milestone === "1");
        item.hidden = !ok;
        if (ok) shown++;
      });
      empty.hidden = shown > 0;
    });
  });
})();
