/* ==========================================================================
   VNDC × NAM KHÁNH HÒA — EDITORIAL ENHANCEMENT LAYER (v4 Official)
   - Full-width curated Hero Editorial Photograph per day (01–05, 07–09)
   - Early Hero Preload (fetchpriority="high") + Adjacent-Day Idle Prefetch
   - Extension-agnostic Hero/Body Deduplication
   - Architectural Minimalist Diamond Diagram SVG
   - Refined Magazine CTA on Deep Documents
   ========================================================================== */
(function () {
  "use strict";

  /* 1. Curated Full-Width Hero Editorial Photograph per Day */
  var DAY_HERO_MAP = {
    "01": {
      src: "./media/days/day-01/02-thiet-ke-kts-nguyen-quy-thien.webp",
      caption: "Không gian điểm đến ven sông trong ngày khởi hành đầu tiên, đặt nền móng cho chuỗi khảo sát thực địa Nam Khánh Hòa."
    },
    "02": {
      src: "./media/days/day-07/day07-tranh-vuon-dieu-van-tam.webp",
      caption: "Không gian vườn điều Nam Khánh Hòa — hình ảnh khởi nguồn cho tư duy tổ chức lại chuỗi giá trị nông sản bản địa."
    },
    "03": {
      src: "./media/days/day-03/00-panorama-song-cai.webp",
      caption: "Toàn cảnh dải cảnh quan Sông Dinh nhìn từ trên cao, kết nối trục không gian từ vùng đệm rừng đến dải ven biển."
    },
    "04": {
      src: "./media/days/day-04/day04-hero-truc-ven-bien-phan-rang.webp",
      caption: "Toàn cảnh trục ven biển và tổ hợp đô thị – nghỉ dưỡng ven vịnh Phan Rang nhìn từ trên cao trong ngày khảo sát thứ tư."
    },
    "05": {
      src: "./media/days/day-05/20261213_155455.webp",
      caption: "Khung cảnh thực địa ghi nhận trong chặng khảo sát ngày thứ năm, bổ sung dữ liệu trực quan cho hồ sơ địa phương."
    },
    "07": {
      src: "./media/days/day-07/day07-ky-ket-dem-htx-thu-3.webp",
      caption: "Khoảnh khắc hoàn thiện dấu đỏ thứ ba trong chiều tối ngày 15/12, khép lại bộ hồ sơ sáng lập ba hợp tác xã nòng cốt."
    },
    "08": {
      src: "./media/days/day-08/day08-20-rac-thai-ke-bien.webp",
      caption: "Hiện trạng rác thải và ngư cụ dọc bờ kè ven biển ghi nhận trực tiếp trong ngày khảo sát thứ tám — câu hỏi thực địa về bảo tồn không gian biển."
    },
    "09": {
      src: "./media/days/day-09/hanh-trinh/ht-09-flycam-ban-dao-giua-long-ho-tan-giang.webp",
      caption: "Toàn cảnh hồ Tân Giang xanh biếc ôm lấy dải bán đảo và dãy núi phía sau nhìn từ trên cao trong chuỗi hành trình điền dã."
    }
  };

  var DAY_ORDER = ["00", "01", "02", "03", "04", "05", "06", "07", "08", "09"];
  var PREFETCHED = {};

  function preloadHeroImage(dayNum, highPriority) {
    var cfg = dayNum ? DAY_HERO_MAP[dayNum] : null;
    if (!cfg || PREFETCHED[cfg.src]) return;
    PREFETCHED[cfg.src] = true;
    try {
      if (highPriority && document.head) {
        var link = document.createElement("link");
        link.rel = "preload";
        link.as = "image";
        link.href = cfg.src;
        link.setAttribute("fetchpriority", "high");
        document.head.appendChild(link);
      } else {
        var img = new Image();
        img.decoding = "async";
        img.src = cfg.src;
      }
    } catch (e) {}
  }

  /* Early preload right when script runs if URL already has #day-XX */
  (function earlyHashPreload() {
    var m = (window.location.hash || "").match(/#day-(\d{1,2})/i);
    if (m) {
      preloadHeroImage(m[1].padStart(2, "0"), true);
    }
  })();

  function prefetchAdjacentDays(dayNum) {
    var idx = DAY_ORDER.indexOf(dayNum);
    if (idx < 0) return;
    var run = function () {
      if (idx + 1 < DAY_ORDER.length) preloadHeroImage(DAY_ORDER[idx + 1], false);
      if (idx - 1 >= 0) preloadHeroImage(DAY_ORDER[idx - 1], false);
    };
    if (window.requestIdleCallback) {
      window.requestIdleCallback(run, { timeout: 1500 });
    } else {
      setTimeout(run, 1000);
    }
  }

  /* 2. Upgrade Diamond Diagram to Architectural Magazine SVG */
  if (window.VNDCComponents) {
    var C = window.VNDCComponents;
    C.renderDiamondDiagram = function (code) {
      var d = {};
      try {
        if (window.jsyaml) d = window.jsyaml.load(code) || {};
      } catch (e) {
        d = {};
      }
      var esc = C.escapeHtml || function (s) { return String(s || ""); };
      var center = esc(d.center || "VNDC");
      var left = esc(d.left || "Nhà đầu tư");
      var right = esc(d.right || "Địa phương");
      var top = esc(d.top || "Nguồn lực kinh tế");
      var bottom = esc(d.bottom || "Bộ giải pháp thiết kế danh mục đầu tư");
      var caption = esc(d.caption || "");

      var bottomLine1 = bottom;
      var bottomLine2 = "";
      if (bottom.length > 26) {
        var idx = bottom.lastIndexOf(" ", 24);
        if (idx > 8) {
          bottomLine1 = bottom.slice(0, idx);
          bottomLine2 = bottom.slice(idx + 1);
        }
      }

      return [
        '<div class="diamond-card ed-diamond-card">',
        '  <div class="ed-diamond-kicker">CẤU TRÚC LIÊN KẾT · SƠ ĐỒ HỆ THỐNG</div>',
        '  <div class="diamond-svg-wrap">',
        '    <svg viewBox="0 0 700 440" role="img" aria-label="Sơ đồ Liên kết Kim cương ' + center + '">',
        '      <polygon points="350,74 580,220 350,366 120,220" fill="#FAF9F6" stroke="#D8D4CC" stroke-width="1.2" />',
        '      <polygon points="350,90 554,220 350,350 146,220" fill="none" stroke="#8E6E43" stroke-width="0.9" stroke-dasharray="3 4" />',
        '      <line x1="158" y1="220" x2="542" y2="220" stroke="#141414" stroke-width="1.15" />',
        '      <line x1="350" y1="92" x2="350" y2="348" stroke="#8E6E43" stroke-width="1.15" />',
        '      <rect x="196" y="196" width="96" height="18" rx="0" fill="#FFFFFF" stroke="#E5E2DC" stroke-width="0.9" />',
        '      <text x="244" y="208" text-anchor="middle" font-size="9.5" font-weight="600" letter-spacing="1.1" fill="#141414" font-family="Be Vietnam Pro, sans-serif">TRỤC ĐỐI TÁC</text>',
        '      <rect x="362" y="132" width="90" height="18" rx="0" fill="#FFFFFF" stroke="#E5E2DC" stroke-width="0.9" />',
        '      <text x="407" y="144" text-anchor="middle" font-size="9.5" font-weight="600" letter-spacing="1.1" fill="#8E6E43" font-family="Be Vietnam Pro, sans-serif">TRỤC GIÁ TRỊ</text>',
        '      <rect x="225" y="20" width="250" height="46" rx="0" fill="#FFFFFF" stroke="#8E6E43" stroke-width="1.2" />',
        '      <text x="350" y="48" text-anchor="middle" font-size="13.5" font-weight="600" letter-spacing="0.4" fill="#141414" font-family="Be Vietnam Pro, sans-serif">' + top + '</text>',
        '      <rect x="14" y="195" width="160" height="50" rx="0" fill="#FFFFFF" stroke="#141414" stroke-width="1.2" />',
        '      <text x="94" y="225" text-anchor="middle" font-size="13.5" font-weight="600" letter-spacing="0.4" fill="#141414" font-family="Be Vietnam Pro, sans-serif">' + left + '</text>',
        '      <rect x="526" y="195" width="160" height="50" rx="0" fill="#FFFFFF" stroke="#141414" stroke-width="1.2" />',
        '      <text x="606" y="225" text-anchor="middle" font-size="13.5" font-weight="600" letter-spacing="0.4" fill="#141414" font-family="Be Vietnam Pro, sans-serif">' + right + '</text>',
        '      <rect x="172" y="362" width="356" height="58" rx="0" fill="#FFFFFF" stroke="#8E6E43" stroke-width="1.2" />',
        bottomLine2
          ? '      <text x="350" y="387" text-anchor="middle" font-size="13" font-weight="600" fill="#141414" font-family="Be Vietnam Pro, sans-serif">' + bottomLine1 + '</text>' +
            '      <text x="350" y="406" text-anchor="middle" font-size="13" font-weight="600" fill="#141414" font-family="Be Vietnam Pro, sans-serif">' + bottomLine2 + '</text>'
          : '      <text x="350" y="396" text-anchor="middle" font-size="13.5" font-weight="600" fill="#141414" font-family="Be Vietnam Pro, sans-serif">' + bottomLine1 + '</text>',
        '      <polygon points="350,164 418,220 350,276 282,220" fill="#163C30" stroke="#8E6E43" stroke-width="1.5" />',
        '      <polygon points="350,172 409,220 350,268 291,220" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="0.9" />',
        '      <text x="350" y="226" text-anchor="middle" font-size="20" font-weight="600" letter-spacing="2.4" fill="#FFFFFF" font-family="Cormorant Garamond, Georgia, serif">' + center + '</text>',
        '    </svg>',
        '  </div>',
        caption ? '  <div class="diamond-caption">' + caption + '</div>' : "",
        '</div>'
      ].join("\n");
    };
  }

  /* 3. Determine Active Day Number (00–10) */
  function detectDayNumber() {
    var activeBtn = document.querySelector(".vtl-btn.is-active[data-day], .tl-pill.is-active[data-day], .is-active[data-day]");
    if (activeBtn && activeBtn.getAttribute("data-day")) {
      return activeBtn.getAttribute("data-day").padStart(2, "0");
    }
    var m = (window.location.hash || "").match(/#day-(\d{1,2})/i);
    if (m) return m[1].padStart(2, "0");
    var kicker = (document.getElementById("day-kicker") || {}).textContent || "";
    var km = kicker.match(/NGÀY\s*(\d{1,2})/i);
    if (km) return km[1].padStart(2, "0");
    if (/TỔNG QUAN|DỰ ÁN/i.test(kicker)) return "00";
    return null;
  }

  /* 4. Open existing Lightbox when clicking Hero Photograph */
  function openHeroLightbox(src, cap) {
    var lb = document.getElementById("lightbox");
    var img = document.getElementById("lightboxImg");
    var capEl = document.getElementById("lightboxCap");
    if (!lb || !img) return;
    img.src = src;
    img.alt = cap || "";
    if (capEl) capEl.textContent = cap || "";
    lb.classList.add("open");
  }

  /* 5. Inject / Update Full-Width Hero Editorial Photograph */
  function syncHeroPhoto() {
    var header = document.getElementById("day-header");
    var article = document.getElementById("day-article");
    if (!header || !article) return;

    var existing = document.getElementById("ed-hero-figure");
    var isEditing = !!document.querySelector(".editing-status-card");
    var dayNum = detectDayNumber();
    var cfg = dayNum ? DAY_HERO_MAP[dayNum] : null;

    if (dayNum) prefetchAdjacentDays(dayNum);

    if (isEditing || !cfg) {
      if (existing) existing.remove();
      return;
    }

    if (existing && existing.getAttribute("data-hero-day") === dayNum) {
      return;
    }

    if (!existing) {
      existing = document.createElement("figure");
      existing.id = "ed-hero-figure";
      existing.className = "ed-hero-figure";
      header.insertAdjacentElement("afterend", existing);
    }

    existing.setAttribute("data-hero-day", dayNum);
    existing.innerHTML = [
      '<div class="ed-hero-frame" role="button" tabindex="0" aria-label="Phóng to ảnh đại diện">',
      '  <img src="' + cfg.src + '" alt="' + cfg.caption.replace(/"/g, "&quot;") + '" loading="eager" fetchpriority="high" decoding="async" />',
      '</div>',
      '<figcaption class="ed-hero-cap">',
      '  <span class="ed-hero-text">' + cfg.caption + '</span>',
      '</figcaption>'
    ].join("\n");

    var frame = existing.querySelector(".ed-hero-frame");
    var img = frame ? frame.querySelector("img") : null;
    if (frame && img) {
      var markLoaded = function () { frame.classList.add("is-loaded"); };
      if (img.complete && img.naturalWidth > 0) {
        markLoaded();
      } else {
        img.addEventListener("load", markLoaded, { once: true });
        img.addEventListener("error", markLoaded, { once: true });
      }
      frame.onclick = function () { openHeroLightbox(cfg.src, cfg.caption); };
      frame.onkeydown = function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openHeroLightbox(cfg.src, cfg.caption);
        }
      };
    }
  }

  /* 6. Extension-agnostic Stem Helper & Hero/Body Deduplication */
  function fileStem(src) {
    var base = String(src || "").split("/").pop().split("?")[0].toLowerCase();
    return base.replace(/\.[^.]+$/, "");
  }

  function dedupBodyHeroImage() {
    var prev = document.querySelectorAll(".ed-dedup-hidden");
    for (var p = 0; p < prev.length; p++) prev[p].classList.remove("ed-dedup-hidden");
    var hero = document.getElementById("ed-hero-figure");
    if (!hero) return;
    var heroImg = hero.querySelector("img");
    if (!heroImg) return;
    var heroStem = fileStem(heroImg.getAttribute("src"));
    if (!heroStem) return;
    var figs = document.querySelectorAll(
      "#body-du-khao figure.md-figure, #body-goc-nhin figure.md-figure, " +
      "#body-du-khao figure.gallery-card, #body-goc-nhin figure.gallery-card, " +
      "#body-du-khao figure.gallery-swipe-item, #body-goc-nhin figure.gallery-swipe-item"
    );
    for (var i = 0; i < figs.length; i++) {
      var img = figs[i].querySelector("img");
      if (!img) continue;
      var stem = fileStem(img.getAttribute("src"));
      if (stem && stem === heroStem) {
        figs[i].classList.add("ed-dedup-hidden");
      }
    }
  }

  /* 7. Upgrade Deep Document CTAs ("Mở ↗" -> "Đọc tài liệu →") */
  function upgradeDocCtas() {
    var ctas = document.querySelectorAll("#body-tai-lieu .doc-cta");
    for (var i = 0; i < ctas.length; i++) {
      var el = ctas[i];
      if (!el.getAttribute("data-ed-upgraded")) {
        el.innerHTML = '<span>Đọc tài liệu</span><span class="ed-cta-arrow" aria-hidden="true">→</span>';
        el.setAttribute("data-ed-upgraded", "1");
      }
    }
  }

  /* 8. Observe Day Switches & Content Updates */

  /* ==================== v8 MASTER AUTO-SYNC PHOTO HUB (DAY 09) ==================== */
  var _masterGalleryPromise = null;
  var EXT_PATH_RE = /(oxfam|ban-do-ve-tinh|ban-do-tam-giac|nguon-ngoai|suu-tam|external|stock|reference)/i;
  var EXT_CAP_RE = /(ngu\u1ed3n ngo\u00e0i|s\u01b0u t\u1ea7m|t\u01b0 li\u1ec7u oxfam|\u1ea3nh oxfam)/i;

  function isExternalPhoto(src, cap) {
    return EXT_PATH_RE.test(src || "") || EXT_CAP_RE.test(cap || "");
  }

  function extractDayFieldPhotos(md, dayNum, dateShort) {
    var out = [];
    var seen = {};
    function add(src, cap) {
      if (!src) return;
      src = String(src).trim().replace(/^\.\//, "");
      if (!/^media\/days\/.+\.(webp|jpe?g|png)$/i.test(src)) return;
      if (src.indexOf("day-09/hanh-trinh/") !== -1) return;
      var key = src.replace(/\.[^.]+$/, "").toLowerCase();
      if (seen[key]) return;
      cap = String(cap || "").trim().replace(/^["']|["']$/g, "");
      if (isExternalPhoto(src, cap)) return;
      seen[key] = true;
      out.push({
        src: "./" + src,
        group: "day-" + dayNum,
        date: dateShort,
        caption: cap || ("Th\u1ef1c \u0111\u1ecba Ng\u00e0y " + dayNum)
      });
    }

    var hero = HERO_BY_DAY[dayNum];
    if (hero && hero.src && hero.src.indexOf("day-09/hanh-trinh/") === -1 && hero.src.indexOf("day-" + dayNum + "/") !== -1) {
      add(hero.src, hero.caption || "");
    }

    var mdRe = /!\[([^\]]*)\]\(([^)\s]+)\)/g;
    var m;
    while ((m = mdRe.exec(md)) !== null) {
      add(m[2], m[1]);
    }

    var lines = md.split(/\r?\n/);
    for (var i = 0; i < lines.length; i++) {
      var sm = lines[i].match(/^\s*(?:-\s*)?(?:src|before|after)\s*:\s*["']?([^"'\s]+)["']?/);
      if (sm) {
        var cap = "";
        for (var j = i + 1; j < Math.min(i + 5, lines.length); j++) {
          if (/^\s*-\s*(?:src|before|after)\s*:/.test(lines[j])) break;
          var cm = lines[j].match(/^\s*(?:caption|title|before_label|after_label)\s*:\s*(.+)$/);
          if (cm) { cap = cm[1].trim(); break; }
        }
        add(sm[1], cap);
      }
    }
    return out;
  }

  function loadAllDaysPhotos() {
    if (_masterGalleryPromise) return _masterGalleryPromise;
    _masterGalleryPromise = fetch("./content/days/manifest.json")
      .then(function (r) { return r.json(); })
      .then(function (manifest) {
        var list = Array.isArray(manifest) ? manifest : (manifest.days || []);
        var pubDays = list.filter(function (d) {
          var num = String(d.day_number || d.day || "").padStart(2, "0");
          return num && num !== "00" && d.status !== "editing" && d.file;
        });
        return Promise.all(pubDays.map(function (d) {
          var num = String(d.day_number || d.day || "").padStart(2, "0");
          var rawDt = String(d.date || "");
          var dt = /^\d{4}-\d{2}-\d{2}$/.test(rawDt) ? (rawDt.slice(8, 10) + "/" + rawDt.slice(5, 7)) : String(d.date_short || "").replace(/\/20\d\d$/, "");
          var filePath = String(d.file || "").replace(/^\.\//, "");
          var url = filePath.indexOf("content/days/") === -1 ? ("./content/days/" + filePath) : ("./" + filePath);
          return fetch(url)
            .then(function (r) { return r.ok ? r.text() : ""; })
            .then(function (md) {
              return {
                day: num,
                label: "N" + num + (dt ? " \u00b7 " + dt : ""),
                photos: md ? extractDayFieldPhotos(md, num, dt || ("N" + num)) : []
              };
            })
            .catch(function () { return { day: num, label: "N" + num, photos: [] }; });
        }));
      })
      .then(function (dayGroups) {
        dayGroups.sort(function (a, b) { return parseInt(b.day, 10) - parseInt(a.day, 10); });
        return dayGroups.filter(function (g) { return g.photos.length > 0; });
      })
      .catch(function () { return []; });
    return _masterGalleryPromise;
  }

  function enhanceDay09MasterGallery() {
    if (getActiveDayNumber() !== "09") return;
    var card = document.querySelector("#day-article .vms-card");
    if (!card || card.dataset.vmsMaster === "1" || card.dataset.vmsMaster === "loading") return;
    card.dataset.vmsMaster = "loading";

    var basePhotos = Array.prototype.slice.call(card.querySelectorAll(".vms-tile")).map(function (t) {
      return {
        src: t.dataset.vmsSrc || "",
        group: "t46",
        date: t.dataset.vmsDate || "",
        caption: t.dataset.vmsCap || ""
      };
    });

    loadAllDaysPhotos().then(function (dayGroups) {
      var curCard = document.querySelector("#day-article .vms-card");
      if (!curCard || curCard.dataset.vmsMaster === "1") return;
      if (!dayGroups.length) { curCard.dataset.vmsMaster = "1"; return; }

      var C = window.VNDCComponents;
      if (!C) return;
      var esc = C.escapeHtml;

      var allItems = [];
      var groups = [];
      dayGroups.forEach(function (g) {
        groups.push({ id: "day-" + g.day, label: g.label, count: g.photos.length });
        g.photos.forEach(function (p) { allItems.push(p); });
      });
      if (basePhotos.length) {
        groups.push({ id: "t46", label: "\u0110i\u1ec1n d\u00e3 T4\u20136", count: basePhotos.length });
        basePhotos.forEach(function (p) { allItems.push(p); });
      }

      var filterBtns = [
        '<button type="button" class="vms-pill active" data-vms-filter="all">T\u1ea5t c\u1ea3 <span>' + allItems.length + '</span></button>'
      ].concat(groups.map(function (g) {
        return '<button type="button" class="vms-pill" data-vms-filter="' + esc(g.id) + '">' + esc(g.label) + ' <span>' + g.count + '</span></button>';
      })).join("\n");

      var tiles = allItems.map(function (it, idx) {
        return [
          '<button type="button" class="vms-tile" data-vms-idx="' + idx + '" data-vms-group="' + esc(it.group) + '" data-vms-src="' + esc(it.src) + '" data-vms-date="' + esc(it.date) + '" data-vms-cap="' + esc(it.caption) + '" aria-label="' + esc((it.date ? it.date + ": " : "") + it.caption) + '">',
          '  <img src="' + esc(it.src) + '" alt="' + esc(it.caption || it.date) + '" loading="lazy" decoding="async" />',
          it.date ? '  <span class="vms-date-tag">' + esc(it.date) + '</span>' : "",
          '</button>'
        ].filter(Boolean).join("\n");
      }).join("\n");

      var html = [
        '<div class="vms-card" data-vms-preview="12" data-vms-master="1">',
        '  <div class="vms-head">',
        '    <span class="vms-title">Kho l\u1ecdc \u1ea3nh h\u00e0nh tr\u00ecnh th\u1ef1c \u0111\u1ecba \u00b7 To\u00e0n b\u1ed9 c\u00e1c ng\u00e0y</span>',
        '    <span class="vms-count" data-vms-count>' + allItems.length + ' \u1ea3nh</span>',
        '  </div>',
        '  <div class="vms-filters" role="tablist" aria-label="L\u1ecdc \u1ea3nh theo ng\u00e0y">' + filterBtns + '</div>',
        '  <div class="vms-grid-wrap"><div class="vms-grid">' + tiles + '</div></div>',
        '  <div class="vms-more-wrap" hidden><button type="button" class="vms-more-btn" data-vms-toggle>Xem to\u00e0n b\u1ed9 ' + allItems.length + ' \u1ea3nh \u2193</button></div>',
        '</div>'
      ].join("\n");

      var wrap = document.createElement("div");
      wrap.innerHTML = html;
      var newCard = wrap.firstElementChild;
      curCard.parentNode.replaceChild(newCard, curCard);
      C.hydrateComponents(newCard.parentNode, function () {});
    });
  }

  function initEditorialObserver() {
    var scheduled = false;
    function runAll() {
      scheduled = false;
      syncHeroPhoto();
      dedupBodyHeroImage();
      upgradeDocCtas();
      enhanceDay09MasterGallery();
    }
    function schedule() {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(runAll);
    }

    var article = document.getElementById("day-article");
    if (article && window.MutationObserver) {
      var obs = new MutationObserver(schedule);
      obs.observe(article, { childList: true, subtree: true, characterData: true });
    }
    window.addEventListener("hashchange", schedule);
    document.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest(".vtl-btn, .tl-pill, .tl-item, .mobile-tl-pill, .pager-btn")) {
        setTimeout(schedule, 60);
      }
    });
    setTimeout(runAll, 120);
    setTimeout(runAll, 500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initEditorialObserver);
  } else {
    initEditorialObserver();
  }
})();
