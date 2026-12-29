// FHIR Box 12/29 活動頁面（支援繁體中文 / English 切換 + Vimeo 分段控制）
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

  let currentLang = "zh-TW";
  let activeVideoIndex = 0;

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, "0");
  }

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

  // 倒數至 2026-12-29 09:30 發表會（台北時間）
  const countdownLabel = document.querySelector(".countdown-label");
  const countdownDigits = document.getElementById("countdownDigits");
  const countdownPrimary = document.getElementById("countdownPrimary");
  const countdownPrimaryUnit = document.getElementById("countdownPrimaryUnit");
  const countdownColon = document.getElementById("countdownColon");
  const countdownSecondaryWrap = document.getElementById("countdownSecondaryWrap");
  const countdownSecondary = document.getElementById("countdownSecondary");
  const countdownSecondaryUnit = document.getElementById("countdownSecondaryUnit");

  const target = new Date("2026-12-29T09:30:00+08:00");
  const targetEnd = new Date("2026-12-30T00:00:00+08:00");

  function renderCountdown() {
    if (!countdownLabel || !countdownPrimary) return;
    const isEn = currentLang === "en" && EN;
    const now = new Date();
    const diff = target - now;

    if (diff <= 0) {
      const isToday = now < targetEnd;
      if (countdownDigits) countdownDigits.classList.add("is-single");
      if (countdownColon) countdownColon.hidden = true;
      if (countdownSecondaryWrap) countdownSecondaryWrap.hidden = true;
      if (countdownPrimaryUnit) countdownPrimaryUnit.hidden = true;
      if (isEn) {
        countdownLabel.textContent = isToday ? EN.countdown.todayLabel : EN.countdown.endedLabel;
        countdownPrimary.textContent = isToday ? EN.countdown.todayValue : EN.countdown.endedValue;
      } else {
        countdownLabel.textContent = isToday ? "發表會" : "發表會已圓滿舉行";
        countdownPrimary.textContent = isToday ? "今天登場" : "2026.12.29";
      }
      return;
    }

    if (countdownDigits) countdownDigits.classList.remove("is-single");
    if (countdownColon) countdownColon.hidden = false;
    if (countdownSecondaryWrap) countdownSecondaryWrap.hidden = false;
    if (countdownPrimaryUnit) countdownPrimaryUnit.hidden = false;

    const d = Math.floor(diff / 86400000);
    const h = Math.floor(diff / 3600000) % 24;
    const m = Math.floor(diff / 60000) % 60;

    countdownLabel.textContent = isEn ? EN.countdown.beforeLabel : "距離發表會";
    if (d > 0) {
      countdownPrimary.textContent = pad2(d);
      if (countdownPrimaryUnit) countdownPrimaryUnit.textContent = isEn ? EN.countdown.daysUnit : "DAYS";
      if (countdownSecondary) countdownSecondary.textContent = pad2(h);
      if (countdownSecondaryUnit) countdownSecondaryUnit.textContent = isEn ? EN.countdown.hoursUnit : "HOURS";
    } else {
      countdownPrimary.textContent = pad2(h);
      if (countdownPrimaryUnit) countdownPrimaryUnit.textContent = isEn ? EN.countdown.hoursUnit : "HOURS";
      if (countdownSecondary) countdownSecondary.textContent = pad2(m);
      if (countdownSecondaryUnit) countdownSecondaryUnit.textContent = isEn ? EN.countdown.minutesUnit : "MINUTES";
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
    } else {
      document.title = defaultMeta.title;
      if (metaDesc) metaDesc.setAttribute("content", defaultMeta.description);
      textNodes.forEach(({ el, zh }) => { el.textContent = zh; });
      htmlNodes.forEach(({ el, zh }) => { el.innerHTML = zh; });
      ariaNodes.forEach(({ el, zh }) => { el.setAttribute("aria-label", zh); });
      altNodes.forEach(({ el, zh }) => { el.setAttribute("alt", zh); });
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

  // 三大生態系卡片選單與介紹影片 Modal
  const ecoVideos = {
    thrs: {
      src: "https://player.vimeo.com/video/1258462421?h=934bddbcb9&autopause=0&player_id=0&app_id=58479",
      ratio: "16/9",
      titleZh: "台灣健康規則空間（THRS）介紹影片",
      titleEn: "TW Health Rule Space (THRS) Intro Video",
      iframeTitle: "THRS"
    },
    thas: {
      src: "https://player.vimeo.com/video/1258462412?h=d505a64975&autopause=0&player_id=0&app_id=58479",
      ratio: "16/9",
      titleZh: "台灣健康應用空間（THAS）介紹影片",
      titleEn: "TW Health App Space (THAS) Intro Video",
      iframeTitle: "THAS"
    },
    thds: {
      src: "https://player.vimeo.com/video/1258463344?h=d6ab6b02cd&autopause=0&player_id=0&app_id=58479",
      ratio: "4/3",
      titleZh: "台灣健康資料空間（THDS）介紹影片",
      titleEn: "TW Health Data Space (THDS) Intro Video",
      iframeTitle: "THDS已馬賽克"
    }
  };

  const ecoMenuWraps = Array.from(document.querySelectorAll(".eco-menu-wrap"));
  const ecoModal = document.getElementById("ecoVideoModal");
  const ecoModalTitle = document.getElementById("ecoVideoModalTitle");
  const ecoModalVideoWrap = document.getElementById("ecoModalVideoWrap");
  const ecoModalIframe = document.getElementById("ecoModalIframe");

  function closeAllEcoMenus(restoreFocusTrigger) {
    ecoMenuWraps.forEach((wrap) => {
      const trigger = wrap.querySelector(".eco-menu-trigger");
      const menu = wrap.querySelector(".eco-menu");
      const card = wrap.closest(".eco-card");
      const wasOpen = trigger && trigger.getAttribute("aria-expanded") === "true";
      if (trigger) trigger.setAttribute("aria-expanded", "false");
      if (menu) menu.hidden = true;
      if (card) card.classList.remove("is-menu-open");
      if (restoreFocusTrigger && wasOpen && trigger) trigger.focus();
    });
  }

  ecoMenuWraps.forEach((wrap) => {
    const trigger = wrap.querySelector(".eco-menu-trigger");
    const menu = wrap.querySelector(".eco-menu");
    const card = wrap.closest(".eco-card");
    if (!trigger || !menu) return;

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = trigger.getAttribute("aria-expanded") !== "true";
      closeAllEcoMenus(false);
      if (willOpen) {
        trigger.setAttribute("aria-expanded", "true");
        menu.hidden = false;
        if (card) card.classList.add("is-menu-open");
      }
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".eco-menu-wrap")) {
      closeAllEcoMenus(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeAllEcoMenus(true);
    }
  });

  document.querySelectorAll("[data-eco-video]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-eco-video");
      const cfg = ecoVideos[key];
      closeAllEcoMenus(false);
      if (!cfg || !ecoModal || !ecoModalIframe) return;

      if (ecoModalTitle) {
        ecoModalTitle.textContent = currentLang === "en" ? cfg.titleEn : cfg.titleZh;
      }
      if (ecoModalVideoWrap) {
        ecoModalVideoWrap.setAttribute("data-ratio", cfg.ratio);
      }
      ecoModalIframe.title = cfg.iframeTitle;
      ecoModalIframe.src = `${cfg.src}&autoplay=1`;
      ecoModal.showModal();
    });
  });

  if (ecoModal) {
    ecoModal.addEventListener("close", () => {
      ecoModal.returnValue = "";
      if (ecoModalIframe) {
        ecoModalIframe.src = "about:blank";
      }
    });

    // Fallback for browsers without <dialog closedby="any"> support (e.g., Safari)
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const isOutsideDialog = (e) => {
        const r = ecoModal.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      ecoModal.addEventListener("pointerdown", (e) => {
        pressedOutside = isOutsideDialog(e);
      });
      ecoModal.addEventListener("pointerup", (e) => {
        if (pressedOutside && isOutsideDialog(e)) ecoModal.close();
      });
    }
  }

  // 手機版主視覺：將倒數計時移入藍色主視覺左下角，桌面版放回活動資訊列
  const countdownEl = document.getElementById("countdown");
  const heroCountdownSlot = document.getElementById("heroCountdownSlot");
  const eventStripInner = document.querySelector(".event-strip-inner");
  if (countdownEl && heroCountdownSlot && eventStripInner) {
    const mobileHeroQuery = window.matchMedia("(max-width: 768px)");
    function syncCountdownPlacement(e) {
      const target = e.matches ? heroCountdownSlot : eventStripInner;
      if (countdownEl.parentElement !== target) {
        target.appendChild(countdownEl);
      }
    }
    syncCountdownPlacement(mobileHeroQuery);
    if (typeof mobileHeroQuery.addEventListener === "function") {
      mobileHeroQuery.addEventListener("change", syncCountdownPlacement);
    } else if (typeof mobileHeroQuery.addListener === "function") {
      mobileHeroQuery.addListener(syncCountdownPlacement);
    }
  }

  // 手機抽屜選單
  const toggle = document.getElementById("mobileMenuToggle");
  const overlay = document.getElementById("mobileDrawerOverlay");
  const closeBtn = document.getElementById("mobileDrawerClose");
  function setDrawer(open) {
    if (!overlay || !toggle) return;
    overlay.classList.toggle("active", open);
    toggle.classList.toggle("is-active", open);
    toggle.setAttribute("aria-expanded", String(open));
  }
  if (toggle && overlay && closeBtn) {
    toggle.addEventListener("click", () => setDrawer(!overlay.classList.contains("active")));
    closeBtn.addEventListener("click", () => setDrawer(false));
    overlay.addEventListener("click", (e) => { if (e.target === overlay) setDrawer(false); });
    overlay.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setDrawer(false)));
  }

  // 導覽列 tab 選中狀態：依滑動區塊與點擊即時同步
  const navSectionIds = ["launch-videos", "director-article", "event-videos"];
  const navSections = navSectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const navTabLinks = Array.from(
    document.querySelectorAll(".nav-links-list .nav-link, .mobile-quick-tabs-track .quick-tab-pill, .mobile-drawer-link")
  );

  if (navSections.length > 0 && navTabLinks.length > 0) {
    let activeSectionId = navSections[0].id;
    let navClickLockUntil = 0;
    let scrollSpyRaf = null;

    function setActiveNavTab(targetId) {
      activeSectionId = targetId;
      navTabLinks.forEach((link) => {
        const href = link.getAttribute("href") || "";
        const matched = href === `#${targetId}`;
        link.classList.toggle("is-active", matched);
        if (matched) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    }

    function updateActiveNavFromScroll() {
      scrollSpyRaf = null;
      if (Date.now() < navClickLockUntil) return;

      const docEl = document.documentElement;
      const atBottom = window.innerHeight + window.scrollY >= docEl.scrollHeight - 4;
      if (atBottom) {
        const lastId = navSections[navSections.length - 1].id;
        if (lastId !== activeSectionId) setActiveNavTab(lastId);
        return;
      }

      const navbar = document.getElementById("main-navbar");
      const navHeight = navbar ? navbar.getBoundingClientRect().height : 72;
      const triggerY = navHeight + Math.min(120, window.innerHeight * 0.25);

      let currentId = navSections[0].id;
      for (const sec of navSections) {
        if (sec.getBoundingClientRect().top <= triggerY) {
          currentId = sec.id;
        }
      }
      if (currentId !== activeSectionId) {
        setActiveNavTab(currentId);
      }
    }

    navTabLinks.forEach((link) => {
      link.addEventListener("click", () => {
        const href = link.getAttribute("href") || "";
        const targetId = href.startsWith("#") ? href.slice(1) : "";
        if (navSectionIds.includes(targetId)) {
          navClickLockUntil = Date.now() + 700;
          setActiveNavTab(targetId);
        }
      });
    });

    window.addEventListener("scroll", () => {
      if (scrollSpyRaf === null) {
        scrollSpyRaf = window.requestAnimationFrame(updateActiveNavFromScroll);
      }
    }, { passive: true });

    window.addEventListener("hashchange", () => {
      const hashId = window.location.hash.replace(/^#/, "");
      if (navSectionIds.includes(hashId)) {
        navClickLockUntil = Date.now() + 700;
        setActiveNavTab(hashId);
      }
    });

    const initialHash = window.location.hash.replace(/^#/, "");
    if (navSectionIds.includes(initialHash)) {
      setActiveNavTab(initialHash);
    } else {
      updateActiveNavFromScroll();
    }
  }

  // 歷年活動紀錄影片：Vimeo 分段播放器控制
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
