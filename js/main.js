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

  // 歷年活動紀錄影片章節節點快取
  const videoChapterBtns = [...document.querySelectorAll(".video-chapter-btn")];
  const videoChapters = videoChapterBtns.map((btn) => {
    const titleEl = btn.querySelector(".vc-title");
    const timeEl = btn.querySelector(".vc-time");
    const durEl = btn.querySelector(".vc-dur");
    const start = Number(btn.dataset.start);
    const end = btn.dataset.end !== "" ? Number(btn.dataset.end) : null;
    return {
      index: Number(btn.dataset.chapterIndex),
      btn,
      titleEl,
      timeEl,
      durEl,
      start,
      end,
      date: btn.dataset.date || "",
      zh: {
        title: titleEl ? titleEl.textContent : "",
        range: btn.dataset.range || "",
        dur: btn.dataset.dur || ""
      }
    };
  });
  let activeVideoIndex = 0;

  function formatMmSs(totalSeconds) {
    const s = Math.max(0, Math.round(totalSeconds));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function formatDurationShort(totalSeconds) {
    const s = Math.max(0, Math.round(totalSeconds));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, "0")}`;
  }

  function getChapterDisplay(ch) {
    const isEn = currentLang === "en" && EN && Array.isArray(EN.videoChapters);
    const enItem = isEn ? EN.videoChapters[ch.index] : null;
    return {
      title: (enItem && enItem.title) || ch.zh.title,
      range: (enItem && enItem.range) || ch.zh.range,
      dur: (enItem && enItem.dur) || ch.zh.dur
    };
  }

  function syncVideoNowPlayingUI() {
    const ch = videoChapters[activeVideoIndex];
    if (!ch) return;
    const disp = getChapterDisplay(ch);
    const dateEl = document.getElementById("videoNowDate");
    const rangeEl = document.getElementById("videoNowRange");
    const durEl = document.getElementById("videoNowDur");
    const titleEl = document.getElementById("videoNowTitle");
    const prevBtn = document.getElementById("videoPrevBtn");
    const nextBtn = document.getElementById("videoNextBtn");
    if (dateEl) dateEl.textContent = ch.date;
    if (rangeEl) rangeEl.textContent = disp.range;
    if (durEl) durEl.textContent = disp.dur;
    if (titleEl) titleEl.textContent = disp.title;
    if (prevBtn) prevBtn.disabled = activeVideoIndex <= 0;
    if (nextBtn) nextBtn.disabled = activeVideoIndex >= videoChapters.length - 1;
  }

  function syncVideoChaptersLang() {
    videoChapters.forEach((ch) => {
      const disp = getChapterDisplay(ch);
      if (ch.titleEl) ch.titleEl.textContent = disp.title;
      if (ch.timeEl) ch.timeEl.textContent = disp.range;
      if (ch.durEl) ch.durEl.textContent = disp.dur;
    });
    syncVideoNowPlayingUI();
  }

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
    syncVideoChaptersLang();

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

  // 大事紀篩選（預設顯示 2026）
  const empty = document.getElementById("tlEmpty");
  const tlFilterBtns = [...document.querySelectorAll(".tl-filter")];
  function applyTimelineFilter(f) {
    tlFilterBtns.forEach((b) => b.classList.toggle("active", b.dataset.filter === f));
    let shown = 0;
    tlItems.forEach((item) => {
      const ok = f === "all" || item.dataset.year === f ||
        (f === "milestone" && item.dataset.milestone === "1");
      item.hidden = !ok;
      if (ok) shown++;
    });
    if (empty) empty.hidden = shown > 0;
  }
  tlFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => applyTimelineFilter(btn.dataset.filter));
  });
  applyTimelineFilter("2026");

  // 03 歷年活動紀錄影片：Vimeo 分段播放器控制
  const vimeoIframe = document.getElementById("archiveVimeoPlayer");
  const segmentLockInput = document.getElementById("videoSegmentLock");
  const prevChapterBtn = document.getElementById("videoPrevBtn");
  const nextChapterBtn = document.getElementById("videoNextBtn");

  if (vimeoIframe && videoChapters.length > 0) {
    const baseVimeoSrc = vimeoIframe.getAttribute("src") || "";
    let vimeoPlayer = null;
    let lockedChapterIndex = null;
    let isSeeking = false;
    let seekGuardTimer = null;
    let playRequestId = 0;

    function setActiveChapterUI(index, scrollIntoView) {
      activeVideoIndex = index;
      videoChapters.forEach((ch, idx) => {
        const active = idx === index;
        ch.btn.classList.toggle("is-active", active);
        if (active) ch.btn.setAttribute("aria-current", "true");
        else ch.btn.removeAttribute("aria-current");
      });
      syncVideoNowPlayingUI();
      if (scrollIntoView) {
        const activeBtn = videoChapters[index] && videoChapters[index].btn;
        if (activeBtn) activeBtn.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    }

    function disableCaptions(player) {
      if (!player || typeof player.disableTextTrack !== "function") return;
      player.disableTextTrack().catch(() => {});
    }

    function ensurePlayer() {
      if (vimeoPlayer) return vimeoPlayer;
      if (typeof window.Vimeo !== "undefined" && window.Vimeo.Player) {
        vimeoPlayer = new window.Vimeo.Player(vimeoIframe);

        // 關閉 CC 字幕軌
        vimeoPlayer.ready().then(() => disableCaptions(vimeoPlayer)).catch(() => {});
        vimeoPlayer.on("loaded", () => disableCaptions(vimeoPlayer));

        // 讀取完整片長，自動補齊最後一段的精確結束時間與長度
        vimeoPlayer.getDuration().then((duration) => {
          const last = videoChapters[videoChapters.length - 1];
          if (last && duration > last.start) {
            last.end = Math.floor(duration);
            const rangeText = `${formatMmSs(last.start)} – ${formatMmSs(duration)}`;
            const durText = formatDurationShort(duration - last.start);
            last.zh.range = rangeText;
            last.zh.dur = durText;
            if (EN && Array.isArray(EN.videoChapters) && EN.videoChapters[last.index]) {
              EN.videoChapters[last.index].range = rangeText;
              EN.videoChapters[last.index].dur = durText;
            }
            syncVideoChaptersLang();
          }
        }).catch(() => {});

        vimeoPlayer.on("timeupdate", (data) => {
          if (isSeeking || typeof data.seconds !== "number") return;
          const sec = data.seconds;

          // 若開啟單段播放鎖定，抵達該區段結束時間即自動暫停
          if (
            segmentLockInput &&
            segmentLockInput.checked &&
            lockedChapterIndex !== null
          ) {
            const lockedCh = videoChapters[lockedChapterIndex];
            if (
              lockedCh &&
              lockedCh.end !== null &&
              sec >= lockedCh.end - 0.15 &&
              sec < lockedCh.end + 3
            ) {
              lockedChapterIndex = null;
              vimeoPlayer.pause().catch(() => {});
              return;
            }
          }

          // 連續播放或使用者自行拖拉進度條時，即時同步目前章節高亮
          let matched = 0;
          for (let i = 0; i < videoChapters.length; i++) {
            if (sec >= videoChapters[i].start - 0.2) matched = i;
            else break;
          }
          if (matched !== activeVideoIndex) {
            setActiveChapterUI(matched, false);
          }
        });
      }
      return vimeoPlayer;
    }

    function playChapter(index, scrollIntoView) {
      if (index < 0 || index >= videoChapters.length) return;
      const ch = videoChapters[index];
      const reqId = ++playRequestId;

      setActiveChapterUI(index, scrollIntoView);
      lockedChapterIndex = segmentLockInput && segmentLockInput.checked ? index : null;

      const player = ensurePlayer();
      if (player) {
        isSeeking = true;
        clearTimeout(seekGuardTimer);
        seekGuardTimer = setTimeout(() => {
          if (reqId === playRequestId) isSeeking = false;
        }, 1500);

        // 1. 即刻暫停播放 -> 2. 切換時間點到該區段 -> 3. 再開始播放
        player
          .ready()
          .then(() => {
            if (reqId !== playRequestId) return;
            disableCaptions(player);
            return player.pause().catch(() => {});
          })
          .then(() => {
            if (reqId !== playRequestId) return;
            return player.setCurrentTime(ch.start);
          })
          .then(() => {
            if (reqId !== playRequestId) return;
            return player.play();
          })
          .then(() => {
            if (reqId === playRequestId) {
              isSeeking = false;
              clearTimeout(seekGuardTimer);
            }
          })
          .catch(() => {
            if (reqId !== playRequestId) return;
            // 若瀏覽器政策阻擋未靜音自動播放，改以靜音啟動並跳轉至該區段
            player
              .setMuted(true)
              .then(() => player.setCurrentTime(ch.start))
              .then(() => player.play())
              .catch(() => {})
              .finally(() => {
                if (reqId === playRequestId) {
                  isSeeking = false;
                  clearTimeout(seekGuardTimer);
                }
              });
          });
      } else if (baseVimeoSrc) {
        // 離線或 SDK 尚未載入時，退回以 Vimeo URL hash 時間戳跳轉並自動播放
        const sep = baseVimeoSrc.includes("?") ? "&" : "?";
        vimeoIframe.src = `${baseVimeoSrc}${sep}autoplay=1#t=${ch.start}s`;
      }
    }

    const videoPlayerCol = vimeoIframe.closest(".video-player-col");
    const mobileVideoQuery = window.matchMedia("(max-width: 960px)");
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    videoChapters.forEach((ch) => {
      ch.btn.addEventListener("click", () => {
        playChapter(ch.index, false);
        if (mobileVideoQuery.matches && videoPlayerCol) {
          videoPlayerCol.scrollIntoView({
            behavior: reducedMotionQuery.matches ? "auto" : "smooth",
            block: "start"
          });
        }
      });
    });

    if (prevChapterBtn) {
      prevChapterBtn.addEventListener("click", () => {
        if (activeVideoIndex > 0) playChapter(activeVideoIndex - 1, true);
      });
    }
    if (nextChapterBtn) {
      nextChapterBtn.addEventListener("click", () => {
        if (activeVideoIndex < videoChapters.length - 1) playChapter(activeVideoIndex + 1, true);
      });
    }
    if (segmentLockInput) {
      segmentLockInput.addEventListener("change", () => {
        lockedChapterIndex = segmentLockInput.checked ? activeVideoIndex : null;
      });
    }

    setActiveChapterUI(0, false);
    ensurePlayer();
  }
})();
