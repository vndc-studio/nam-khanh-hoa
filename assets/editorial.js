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

  /* v14 Service Worker registration (Cache-First for /media/*) */
  if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js").catch(function () {});
    });
  }

  function toThumbSrc(src) {
    if (!src) return "";
    var s = String(src).trim();
    if (/media\/thumbs\//i.test(s)) return s;
    return s.replace(/^(\.?\/?)media\/(days\/.+)\.(webp|jpe?g|png)$/i, "$1media/thumbs/$2.webp");
  }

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
    },
    "10": {
      src: "./media/days/day-10/01-hop-team-2-hang-non.webp",
      caption: "Các thành viên team VNDC hội quân tại số 2 Hàng Nón (Hà Nội) ngay sau chuyến công tác để bàn luận định hướng thành lập Công ty Cổ phần."
    },
    "11": {
      src: "./media/days/day-11/01-highlight-nghi-dinh-440-2026-nd-cp.webp",
      caption: "Ba nhóm quy định trọng yếu của Nghị định 440/2026/NĐ-CP khớp nối trực tiếp với định vị sản phẩm di sản sống, trụ sở công và cấu trúc Liên hiệp HTX song hành cùng Công ty Cổ phần."
    }
  };

  var DAY_ORDER = ["00", "01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11"];

  /* v15 Dynamic CMS Hero Hydration: auto-read hero_image/hero_caption & new days from manifest.json */
  (function hydrateDynamicHeroesFromManifest() {
    if (typeof fetch !== "function") return;
    fetch("./content/days/manifest.json")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (manifest) {
        if (!manifest) return;
        var list = Array.isArray(manifest) ? manifest : (manifest.days || []);
        var changed = false;
        list.forEach(function (d) {
          var num = String(d.day_number || d.day || "").padStart(2, "0");
          if (!num || d.status === "editing") return;
          if (DAY_ORDER.indexOf(num) === -1) {
            DAY_ORDER.push(num);
          }
          var hi = String(d.hero_image || "").trim();
          if (hi) {
            var normSrc = /^https?:\/\//i.test(hi) ? hi : ("./" + hi.replace(/^\.?\//, ""));
            var cap = String(d.hero_caption || "").trim();
            if (!DAY_HERO_MAP[num] || DAY_HERO_MAP[num].src !== normSrc || (cap && DAY_HERO_MAP[num].caption !== cap)) {
              DAY_HERO_MAP[num] = {
                src: normSrc,
                caption: cap || (DAY_HERO_MAP[num] && DAY_HERO_MAP[num].caption) || ""
              };
              changed = true;
            }
          }
        });
        DAY_ORDER.sort();
        if (changed && typeof syncHeroPhoto === "function") {
          var oldFig = document.getElementById("ed-hero-figure");
          if (oldFig) oldFig.remove();
          syncHeroPhoto();
        }
      })
      .catch(function () {});
  })();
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
      '<div class="ed-hero-frame' + (/(nghi-dinh|highlight|trich-luc|bang-bieu)/i.test(cfg.src || "") ? " is-doc-hero" : "") + '" role="button" tabindex="0" aria-label="Bấm để phóng to đọc rõ ảnh">',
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

  /* ==================== v11 STANDALONE 2-TIER TIMELINE PHOTO HUB ==================== */
  var _hubDataPromise = null;
  var _hubState = { phase: "all", sub: "all", sort: "desc" };
  var EXT_PATH_RE = /(oxfam|ban-do-ve-tinh|ban-do-tam-giac|nguon-ngoai|suu-tam|external|stock|reference)/i;
  var EXT_CAP_RE = /(ngu\u1ed3n ngo\u00e0i|s\u01b0u t\u1ea7m|t\u01b0 li\u1ec7u oxfam|\u1ea3nh oxfam)/i;

  function isExternalPhoto(src, cap) {
    return EXT_PATH_RE.test(src || "") || EXT_CAP_RE.test(cap || "");
  }

  function escHtml(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function extractBaseT46Photos(day09Md) {
    var m = day09Md.match(/```mosaic([\s\S]*?)```/);
    if (!m) return [];
    var lines = m[1].split(/\r?\n/);
    var out = [];
    var cur = null;
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i];
      var sm = ln.match(/^\s*-\s*src\s*:\s*["']?([^"'\s]+)["']?/);
      if (sm) {
        if (cur) out.push(cur);
        cur = { src: "./" + sm[1].replace(/^\.\//, ""), sub: "t4-1", date: "", caption: "" };
      } else if (cur) {
        var gm = ln.match(/^\s*group\s*:\s*["']?([^"'\s]+)["']?/);
        var dm = ln.match(/^\s*date\s*:\s*["']?([^"'\n]+)["']?/);
        var cm = ln.match(/^\s*caption\s*:\s*(.+)$/);
        if (gm) cur.sub = gm[1].trim();
        if (dm) cur.date = dm[1].trim().replace(/^["']|["']$/g, "");
        if (cm) cur.caption = cm[1].trim().replace(/^["']|["']$/g, "");
      }
    }
    if (cur) out.push(cur);
    var subLabels = { "t4-1": "15\u201317/4", "t4-2": "19\u201320/4", "t6": "02\u201303/6" };
    var subSort = { "t4-1": 20260417, "t4-2": 20260420, "t6": 20260603 };
    var bySub = {};
    out.forEach(function (it) {
      if (!bySub[it.sub]) bySub[it.sub] = [];
      bySub[it.sub].push(it);
    });
    return ["t4-1", "t4-2", "t6"].filter(function (k) { return bySub[k] && bySub[k].length; }).map(function (k) {
      return {
        id: "t46-" + k,
        phaseId: "t46",
        label: subLabels[k],
        heading: subLabels[k] + "/2026 \u00b7 \u0110i\u1ec1n d\u00e3 kh\u1ea3o s\u00e1t",
        sortKey: subSort[k],
        photos: bySub[k]
      };
    });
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
        date: dateShort,
        caption: cap || ("Th\u1ef1c \u0111\u1ecba Ng\u00e0y " + dayNum)
      });
    }

    var hero = DAY_HERO_MAP[dayNum];
    if (hero && hero.src && hero.src.indexOf("day-09/hanh-trinh/") === -1 && hero.src.indexOf("day-" + dayNum + "/") !== -1) {
      add(hero.src, hero.caption || "");
    }
    var mdRe = /!\[([^\]]*)\]\(([^)\s]+)\)/g;
    var m;
    while ((m = mdRe.exec(md)) !== null) add(m[2], m[1]);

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

  function loadPhotoHubData() {
    if (_hubDataPromise) return _hubDataPromise;
    _hubDataPromise = fetch("./content/days/manifest.json")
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
          var mDt = rawDt.match(/^(\d{4})-(\d{2})-(\d{2})$/);
          var dtShort = mDt ? (mDt[3] + "/" + mDt[2]) : ("N" + num);
          var phaseId = mDt ? ("m-" + mDt[1] + "-" + mDt[2]) : "m-other";
          var phaseLabel = mDt ? ("T" + parseInt(mDt[2], 10) + "/" + mDt[1]) : "C\u00e1c ng\u00e0y kh\u00e1c";
          var sortKey = mDt ? parseInt(mDt[1] + mDt[2] + mDt[3], 10) : (20261200 + parseInt(num, 10));
          var filePath = String(d.file || "").replace(/^\.\//, "");
          var url = filePath.indexOf("content/days/") === -1 ? ("./content/days/" + filePath) : ("./" + filePath);
          return fetch(url)
            .then(function (r) { return r.ok ? r.text() : ""; })
            .then(function (md) {
              return {
                num: num,
                rawDt: rawDt,
                dtShort: dtShort,
                phaseId: phaseId,
                phaseLabel: phaseLabel,
                sortKey: sortKey,
                md: md,
                photos: md ? extractDayFieldPhotos(md, num, dtShort) : []
              };
            })
            .catch(function () { return { num: num, photos: [], md: "" }; });
        }));
      })
      .then(function (days) {
        var sections = [];
        var phasesMap = {};

        var day09 = days.find(function (d) { return d.num === "09" && d.md; });
        if (day09) {
          var t46Secs = extractBaseT46Photos(day09.md);
          if (t46Secs.length) {
            phasesMap["t46"] = { id: "t46", label: "T4\u20136/2026 \u00b7 \u0110i\u1ec1n d\u00e3", sortKey: 20260401, count: 0 };
            t46Secs.forEach(function (s) {
              phasesMap["t46"].count += s.photos.length;
              sections.push(s);
            });
          }
        }

        days.forEach(function (d) {
          if (!d.photos || !d.photos.length) return;
          if (!phasesMap[d.phaseId]) {
            phasesMap[d.phaseId] = {
              id: d.phaseId,
              label: d.phaseLabel + " \u00b7 Th\u1ef1c \u0111\u1ecba",
              sortKey: d.sortKey,
              count: 0
            };
          }
          phasesMap[d.phaseId].count += d.photos.length;
          sections.push({
            id: "day-" + d.num,
            phaseId: d.phaseId,
            label: "N" + d.num + " \u00b7 " + d.dtShort,
            heading: d.dtShort + " \u00b7 Ng\u00e0y " + d.num,
            sortKey: d.sortKey,
            photos: d.photos
          });
        });

        var phases = Object.keys(phasesMap).map(function (k) { return phasesMap[k]; })
          .sort(function (a, b) { return a.sortKey - b.sortKey; });
        sections.sort(function (a, b) { return a.sortKey - b.sortKey; });
        var total = sections.reduce(function (acc, s) { return acc + s.photos.length; }, 0);
        return { phases: phases, sections: sections, total: total };
      })
      .catch(function () { return { phases: [], sections: [], total: 0 }; });
    return _hubDataPromise;
  }

  function openHubLightbox(list, startIdx) {
    var cur = startIdx || 0;
    var lb = document.getElementById("vms-lightbox");
    if (!lb) {
      lb = document.createElement("div");
      lb.id = "vms-lightbox";
      lb.className = "vms-lb";
      lb.setAttribute("role", "dialog");
      lb.setAttribute("aria-modal", "true");
      lb.innerHTML = [
        '<div class="vms-lb-top">',
        '  <span class="vms-lb-counter"></span>',
        '  <button type="button" class="vms-lb-close" aria-label="\u0110\u00f3ng">\u00d7</button>',
        '</div>',
        '<div class="vms-lb-stage">',
        '  <button type="button" class="vms-lb-nav vms-lb-prev" aria-label="\u1ea2nh tr\u01b0\u1edbc">\u2039</button>',
        '  <img class="vms-lb-img" alt="" />',
        '  <button type="button" class="vms-lb-nav vms-lb-next" aria-label="\u1ea2nh sau">\u203a</button>',
        '</div>',
        '<div class="vms-lb-foot">',
        '  <span class="vms-lb-date"></span>',
        '  <p class="vms-lb-cap"></p>',
        '</div>'
      ].join("");
      document.body.appendChild(lb);
    }

    var imgEl = lb.querySelector(".vms-lb-img");
    var counterEl = lb.querySelector(".vms-lb-counter");
    var dateEl = lb.querySelector(".vms-lb-date");
    var capEl = lb.querySelector(".vms-lb-cap");
    var prevBtn = lb.querySelector(".vms-lb-prev");
    var nextBtn = lb.querySelector(".vms-lb-next");
    var closeBtn = lb.querySelector(".vms-lb-close");

    function renderSlide() {
      var it = list[cur];
      if (!it) return;
      imgEl.src = it.src;
      imgEl.alt = it.caption || "";
      counterEl.textContent = (cur + 1) + " / " + list.length;
      dateEl.textContent = it.date || "";
      dateEl.style.display = it.date ? "inline-block" : "none";
      capEl.textContent = it.caption || "";
      /* v14 hub lightbox prefetch */
      if (list.length > 1) {
        [1, -1].forEach(function (d) {
          var nxt = list[(cur + d + list.length) % list.length];
          if (nxt && nxt.src) { var pre = new Image(); pre.src = nxt.src; }
        });
      }
    }
    function step(d) { cur = (cur + d + list.length) % list.length; renderSlide(); }
    function closeLb() {
      lb.classList.remove("open");
      document.removeEventListener("keydown", onKey);
    }
    function onKey(e) {
      if (e.key === "Escape") { e.stopPropagation(); closeLb(); }
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
    }
    prevBtn.onclick = function (e) { e.stopPropagation(); step(-1); };
    nextBtn.onclick = function (e) { e.stopPropagation(); step(1); };
    closeBtn.onclick = closeLb;
    lb.onclick = function (e) { if (e.target === lb) closeLb(); };

    var sx = 0;
    lb.ontouchstart = function (e) { sx = e.touches[0].clientX; };
    lb.ontouchend = function (e) {
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 45) step(dx > 0 ? -1 : 1);
    };

    renderSlide();
    lb.classList.add("open");
    document.addEventListener("keydown", onKey);
  }

  function renderPhotoHubModal(data) {
    var modal = document.getElementById("vndc-photo-hub-modal");
    if (!modal) return;
    var tier1El = modal.querySelector("[data-phub-tier1]");
    var tier2El = modal.querySelector("[data-phub-tier2]");
    var bodyEl = modal.querySelector("[data-phub-body]");
    var countEl = modal.querySelector("[data-phub-count]");
    var sortBtn = modal.querySelector("[data-phub-sort]");

    // Tier 1: Phases (chronological)
    var t1Html = '<button type="button" class="phub-tab' + (_hubState.phase === "all" ? " is-active" : "") + '" data-phase="all">T\u1ea5t c\u1ea3 <span>' + data.total + '</span></button>';
    data.phases.forEach(function (ph) {
      t1Html += '<button type="button" class="phub-tab' + (_hubState.phase === ph.id ? " is-active" : "") + '" data-phase="' + escHtml(ph.id) + '">' + escHtml(ph.label) + ' <span>' + ph.count + '</span></button>';
    });
    tier1El.innerHTML = t1Html;

    // Tier 2: Sub-timeline for selected phase (chronological)
    if (_hubState.phase === "all") {
      tier2El.hidden = true;
      tier2El.innerHTML = "";
    } else {
      var phaseSecs = data.sections.filter(function (s) { return s.phaseId === _hubState.phase; });
      var phTotal = phaseSecs.reduce(function (a, s) { return a + s.photos.length; }, 0);
      var t2Html = '<button type="button" class="phub-pill' + (_hubState.sub === "all" ? " is-active" : "") + '" data-sub="all">C\u1ea3 \u0111\u1ee3t <span>' + phTotal + '</span></button>';
      phaseSecs.forEach(function (s) {
        t2Html += '<button type="button" class="phub-pill' + (_hubState.sub === s.id ? " is-active" : "") + '" data-sub="' + escHtml(s.id) + '">' + escHtml(s.label) + ' <span>' + s.photos.length + '</span></button>';
      });
      tier2El.innerHTML = t2Html;
      tier2El.hidden = false;
    }

    // Filter + Sort sections
    var activeSecs = data.sections.filter(function (s) {
      if (_hubState.phase !== "all" && s.phaseId !== _hubState.phase) return false;
      if (_hubState.sub !== "all" && s.id !== _hubState.sub) return false;
      return true;
    }).slice();
    activeSecs.sort(function (a, b) {
      return _hubState.sort === "desc" ? (b.sortKey - a.sortKey) : (a.sortKey - b.sortKey);
    });

    var flatPhotos = [];
    var sectionsHtml = activeSecs.map(function (s) {
      var tilesHtml = s.photos.map(function (p) {
        var idx = flatPhotos.length;
        flatPhotos.push(p);
        return (
          '<button type="button" class="phub-tile" data-idx="' + idx + '" aria-label="' + escHtml((p.date ? p.date + ": " : "") + p.caption) + '">' +
          '<img src="' + escHtml(toThumbSrc(p.src)) + '" data-full-src="' + escHtml(p.src) + '" onerror="if(this.dataset.fullSrc&&this.src!==this.dataset.fullSrc){this.onerror=null;this.src=this.dataset.fullSrc;}" alt="' + escHtml(p.caption || p.date) + '" loading="lazy" decoding="async" />' +
          (p.date ? '<span class="phub-date-tag">' + escHtml(p.date) + '</span>' : '') +
          '</button>'
        );
      }).join("");
      return (
        '<section class="phub-section">' +
        '  <div class="phub-sec-head">' +
        '    <span class="phub-sec-title">' + escHtml(s.heading) + '</span>' +
        '    <span class="phub-sec-count">' + s.photos.length + ' \u1ea3nh</span>' +
        '  </div>' +
        '  <div class="phub-grid">' + tilesHtml + '</div>' +
        '</section>'
      );
    }).join("");

    countEl.textContent = flatPhotos.length + " \u1ea3nh";
    sortBtn.textContent = _hubState.sort === "desc" ? "M\u1edbi nh\u1ea5t \u2193" : "C\u0169 nh\u1ea5t \u2191";
    bodyEl.innerHTML = sectionsHtml || '<p class="phub-empty">Ch\u01b0a c\u00f3 \u1ea3nh trong m\u1ee5c n\u00e0y.</p>';
    bodyEl.scrollTop = 0;

    tier1El.querySelectorAll(".phub-tab").forEach(function (btn) {
      btn.onclick = function () {
        _hubState.phase = btn.dataset.phase || "all";
        _hubState.sub = "all";
        renderPhotoHubModal(data);
      };
    });
    tier2El.querySelectorAll(".phub-pill").forEach(function (btn) {
      btn.onclick = function () {
        _hubState.sub = btn.dataset.sub || "all";
        renderPhotoHubModal(data);
      };
    });
    bodyEl.querySelectorAll(".phub-tile").forEach(function (tile) {
      tile.onclick = function () {
        openHubLightbox(flatPhotos, parseInt(tile.dataset.idx, 10) || 0);
      };
    });
  }

  function closePhotoHub() {
    var modal = document.getElementById("vndc-photo-hub-modal");
    if (modal) modal.classList.remove("open");
    document.body.classList.remove("phub-scroll-lock");
  }

  function openPhotoHub() {
    var infoDrawer = document.getElementById("mobileInfoDrawer");
    var infoBtn = document.getElementById("infoToggleBtn");
    if (infoDrawer && infoDrawer.classList.contains("open")) {
      infoDrawer.classList.remove("open");
      if (infoBtn) infoBtn.setAttribute("aria-expanded", "false");
    }

    var modal = document.getElementById("vndc-photo-hub-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "vndc-photo-hub-modal";
      modal.className = "phub-modal";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-label", "Kho \u1ea3nh th\u1ef1c \u0111\u1ecba");
      modal.innerHTML = [
        '<div class="phub-header">',
        '  <div class="phub-head-top">',
        '    <div class="phub-title-wrap">',
        '      <span class="phub-title">Kho \u1ea3nh th\u1ef1c \u0111\u1ecba</span>',
        '      <span class="phub-count" data-phub-count>\u0110ang t\u1ea3i...</span>',
        '    </div>',
        '    <div class="phub-head-actions">',
        '      <button type="button" class="phub-sort-btn" data-phub-sort>M\u1edbi nh\u1ea5t \u2193</button>',
        '      <button type="button" class="phub-close-btn" data-phub-close aria-label="\u0110\u00f3ng kho \u1ea3nh">\u00d7</button>',
        '    </div>',
        '  </div>',
        '  <div class="phub-tier1" data-phub-tier1 role="tablist"></div>',
        '  <div class="phub-tier2" data-phub-tier2 role="tablist" hidden></div>',
        '</div>',
        '<div class="phub-body" data-phub-body><p class="phub-empty">\u0110ang t\u1ed5ng h\u1ee3p \u1ea3nh th\u1ef1c \u0111\u1ecba...</p></div>'
      ].join("");
      document.body.appendChild(modal);

      modal.querySelector("[data-phub-close]").onclick = closePhotoHub;
      modal.querySelector("[data-phub-sort]").onclick = function () {
        _hubState.sort = _hubState.sort === "desc" ? "asc" : "desc";
        loadPhotoHubData().then(renderPhotoHubModal);
      };
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && modal.classList.contains("open")) {
          var lb = document.getElementById("vms-lightbox");
          if (!lb || !lb.classList.contains("open")) closePhotoHub();
        }
      });
    }

    modal.classList.add("open");
    document.body.classList.add("phub-scroll-lock");
    loadPhotoHubData().then(renderPhotoHubModal);
  }

  function initPhotoHubTriggers() {
    ["mobilePhotoHubBtn", "desktopPhotoHubBtn"].forEach(function (id) {
      var btn = document.getElementById(id);
      if (btn && !btn.dataset.phubBound) {
        btn.dataset.phubBound = "1";
        btn.addEventListener("click", openPhotoHub);
      }
    });
  }

  function initEditorialObserver() {
    var scheduled = false;
    function runAll() {
      scheduled = false;
      syncHeroPhoto();
      dedupBodyHeroImage();
      upgradeDocCtas();
      initPhotoHubTriggers();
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

  /* ==================== v19 SMART AUTO / LIGHT / DARK THEME CONTROLLER ==================== */
  (function initThemeController() {
    var STORAGE_KEY = "vndc_theme";
    var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

    function isSysDark() {
      return !!(mq && mq.matches);
    }

    function getSavedMode() {
      try {
        var v = localStorage.getItem(STORAGE_KEY);
        if (v === "light" || v === "dark") return v;
      } catch (e) {}
      return "auto";
    }

    function applyTheme(mode) {
      var resolved = mode === "auto" ? (isSysDark() ? "dark" : "light") : mode;
      var root = document.documentElement;
      root.setAttribute("data-theme", resolved);
      root.setAttribute("data-theme-mode", mode);
      root.style.colorScheme = resolved === "dark" ? "dark" : "only light";

      var mc = document.getElementById("meta-color-scheme");
      if (mc) mc.setAttribute("content", resolved === "dark" ? "dark" : "only light");
      var mt = document.getElementById("meta-theme-color");
      if (mt) mt.setAttribute("content", resolved === "dark" ? "#141414" : "#FFFFFF");

      var glyph = resolved === "dark" ? "☾" : "☀";
      var text = mode === "auto"
        ? (resolved === "dark" ? "Tối · Tự động" : "Sáng · Tự động")
        : (resolved === "dark" ? "Tối" : "Sáng");
      var label = resolved === "dark"
        ? "Đang ở chế độ Tối — bấm để chuyển sang Sáng"
        : "Đang ở chế độ Sáng — bấm để chuyển sang Tối";

      ["desktopThemeToggle", "mobileThemeToggle"].forEach(function (id) {
        var btn = document.getElementById(id);
        if (!btn) return;
        btn.setAttribute("aria-label", label);
        btn.setAttribute("title", label);
        btn.setAttribute("data-mode", mode);
        btn.setAttribute("data-resolved", resolved);
        var g = btn.querySelector(".theme-toggle-glyph");
        if (g) g.textContent = glyph;
        var t = btn.querySelector(".theme-toggle-text");
        if (t) t.textContent = text;
      });
    }

    function toggleTheme() {
      var curMode = getSavedMode();
      var sysDark = isSysDark();
      var curResolved = curMode === "auto" ? (sysDark ? "dark" : "light") : curMode;
      var target = curResolved === "dark" ? "light" : "dark";
      // If target matches OS theme, return to 'auto' so future OS changes track seamlessly
      var nextMode = ((target === "dark" && sysDark) || (target === "light" && !sysDark)) ? "auto" : target;
      try {
        if (nextMode === "auto") localStorage.removeItem(STORAGE_KEY);
        else localStorage.setItem(STORAGE_KEY, nextMode);
      } catch (e) {}
      applyTheme(nextMode);
    }

    function bindButtons() {
      applyTheme(getSavedMode());
      ["desktopThemeToggle", "mobileThemeToggle"].forEach(function (id) {
        var btn = document.getElementById(id);
        if (btn && !btn.dataset.themeBound) {
          btn.dataset.themeBound = "1";
          btn.addEventListener("click", function (e) {
            e.preventDefault();
            toggleTheme();
          });
        }
      });
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", bindButtons);
    } else {
      bindButtons();
    }

    if (mq) {
      var onSysChange = function () {
        if (getSavedMode() === "auto") applyTheme("auto");
      };
      if (mq.addEventListener) mq.addEventListener("change", onSysChange);
      else if (mq.addListener) mq.addListener(onSysChange);
    }
  })();

})();
