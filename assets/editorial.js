/* ==========================================================================
   VNDC × NAM KHÁNH HÒA — EDITORIAL ENHANCEMENT LAYER (v2, preview.html ONLY)
   - Full-width curated Hero Editorial Photograph per day (00–09)
   - Architectural Minimalist Diamond Diagram SVG (overrides legacy pill SVG)
   - Refined Magazine CTA on Deep Documents (replaces "Mở ↗" emoji)
   ========================================================================== */
(function () {
  "use strict";

  /* 1. Curated Full-Width Hero Editorial Photograph per Day */
  var DAY_HERO_MAP = {
    "00": {
      src: "./media/days/day-03/00-panorama-song-cai.webp",
      kicker: "ẢNH BÌA · TỔNG QUAN HÀNH TRÌNH",
      caption: "Toàn cảnh không gian Sông Dinh – Nam Khánh Hòa, nơi định hình cấu trúc hành trình thực địa và thiết kế hệ thống của đội ngũ VNDC."
    },
    "01": {
      src: "./media/days/day-01/02-thiet-ke-kts-nguyen-quy-thien.webp",
      kicker: "ẢNH ĐẠI DIỆN · NGÀY 01",
      caption: "Không gian điểm đến ven sông trong ngày khởi hành đầu tiên, đặt nền móng cho chuỗi khảo sát thực địa Nam Khánh Hòa."
    },
    "02": {
      src: "./media/days/day-02/01-ban-ve-tay-chien-luoc-10-12-2026.webp",
      kicker: "ẢNH ĐẠI DIỆN · NGÀY 02",
      caption: "Bản phác thảo tay cấu trúc chiến lược và kiến trúc hồ sơ Nam Khánh Hòa được xác lập trong ngày làm việc thứ hai."
    },
    "03": {
      src: "./media/days/day-03/00-panorama-song-cai.webp",
      kicker: "ẢNH ĐẠI DIỆN · NGÀY 03",
      caption: "Toàn cảnh dải cảnh quan Sông Dinh nhìn từ trên cao, kết nối trục không gian từ vùng đệm rừng đến dải ven biển."
    },
    "04": {
      src: "./media/days/day-04/20261212_flycam-con-cuoi_hien-trang.webp",
      kicker: "ẢNH ĐẠI DIỆN · NGÀY 04",
      caption: "Góc nhìn flycam hiện trạng khu vực khảo sát thực địa trong ngày làm việc thứ tư."
    },
    "05": {
      src: "./media/days/day-05/20261213_155455.webp",
      kicker: "ẢNH ĐẠI DIỆN · NGÀY 05",
      caption: "Khung cảnh thực địa ghi nhận trong chặng khảo sát ngày thứ năm, bổ sung dữ liệu trực quan cho hồ sơ địa phương."
    },
    "06": {
      src: "./media/days/day-06/day06-khanh-hoa-skyline.webp",
      kicker: "ẢNH ĐẠI DIỆN · NGÀY 06",
      caption: "Toàn cảnh đô thị Khánh Hòa trong ngày hoàn thiện trọn bộ hồ sơ pháp lý và khung chương trình phát triển kinh tế địa phương."
    },
    "07": {
      src: "./media/days/day-07/day07-ky-ket-can-canh-to-trinh.webp",
      kicker: "ẢNH ĐẠI DIỆN · NGÀY 07",
      caption: "Cận cảnh thời khắc ký kết tờ trình và bàn giao hồ sơ làm việc chính thức cùng đại diện các hợp tác xã sáng lập."
    },
    "08": {
      src: "./media/days/day-08/day08-01-cung-duong-ven-bien-ca-na.webp",
      kicker: "ẢNH ĐẠI DIỆN · NGÀY 08",
      caption: "Cung đường ven biển Cà Ná mở ra trục khảo sát phía Nam, kết nối cảnh quan biển – muối – làng nghề."
    },
    "09": {
      src: "./media/days/day-09/hanh-trinh/ht-06-flycam-canh-dong-lua-chan-nui-tan-giang.webp",
      kicker: "ẢNH ĐẠI DIỆN · NGÀY 09",
      caption: "Cánh đồng lúa dưới chân núi khu vực Tân Giang nhìn từ trên cao, khép lại chuỗi điền dã dài hơi từ tháng 4 đến tháng 12."
    }
  };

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
        '      <!-- Architectural Outer Diamond -->',
        '      <polygon points="350,74 580,220 350,366 120,220" fill="#FAF9F6" stroke="#D8D4CC" stroke-width="1.2" />',
        '      <polygon points="350,90 554,220 350,350 146,220" fill="none" stroke="#8E6E43" stroke-width="0.9" stroke-dasharray="3 4" />',
        '      <!-- Axes -->',
        '      <line x1="158" y1="220" x2="542" y2="220" stroke="#141414" stroke-width="1.15" />',
        '      <line x1="350" y1="92" x2="350" y2="348" stroke="#8E6E43" stroke-width="1.15" />',
        '      <!-- Axis Micro Labels -->',
        '      <rect x="196" y="196" width="96" height="18" rx="0" fill="#FFFFFF" stroke="#E5E2DC" stroke-width="0.9" />',
        '      <text x="244" y="208" text-anchor="middle" font-size="9.5" font-weight="600" letter-spacing="1.1" fill="#141414" font-family="Be Vietnam Pro, sans-serif">TRỤC ĐỐI TÁC</text>',
        '      <rect x="362" y="132" width="90" height="18" rx="0" fill="#FFFFFF" stroke="#E5E2DC" stroke-width="0.9" />',
        '      <text x="407" y="144" text-anchor="middle" font-size="9.5" font-weight="600" letter-spacing="1.1" fill="#8E6E43" font-family="Be Vietnam Pro, sans-serif">TRỤC GIÁ TRỊ</text>',
        '      <!-- Top Vertex -->',
        '      <rect x="225" y="20" width="250" height="46" rx="0" fill="#FFFFFF" stroke="#8E6E43" stroke-width="1.2" />',
        '      <text x="350" y="48" text-anchor="middle" font-size="13.5" font-weight="600" letter-spacing="0.4" fill="#141414" font-family="Be Vietnam Pro, sans-serif">' + top + '</text>',
        '      <!-- Left Vertex -->',
        '      <rect x="14" y="195" width="160" height="50" rx="0" fill="#FFFFFF" stroke="#141414" stroke-width="1.2" />',
        '      <text x="94" y="225" text-anchor="middle" font-size="13.5" font-weight="600" letter-spacing="0.4" fill="#141414" font-family="Be Vietnam Pro, sans-serif">' + left + '</text>',
        '      <!-- Right Vertex -->',
        '      <rect x="526" y="195" width="160" height="50" rx="0" fill="#FFFFFF" stroke="#141414" stroke-width="1.2" />',
        '      <text x="606" y="225" text-anchor="middle" font-size="13.5" font-weight="600" letter-spacing="0.4" fill="#141414" font-family="Be Vietnam Pro, sans-serif">' + right + '</text>',
        '      <!-- Bottom Vertex -->',
        '      <rect x="172" y="362" width="356" height="58" rx="0" fill="#FFFFFF" stroke="#8E6E43" stroke-width="1.2" />',
        bottomLine2
          ? '      <text x="350" y="387" text-anchor="middle" font-size="13" font-weight="600" fill="#141414" font-family="Be Vietnam Pro, sans-serif">' + bottomLine1 + '</text>' +
            '      <text x="350" y="406" text-anchor="middle" font-size="13" font-weight="600" fill="#141414" font-family="Be Vietnam Pro, sans-serif">' + bottomLine2 + '</text>'
          : '      <text x="350" y="396" text-anchor="middle" font-size="13.5" font-weight="600" fill="#141414" font-family="Be Vietnam Pro, sans-serif">' + bottomLine1 + '</text>',
        '      <!-- Center VNDC Core -->',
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
    var activeBtn = document.querySelector(".tl-item.active[data-day], .mobile-tl-pill.active[data-day]");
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
      '  <img src="' + cfg.src + '" alt="' + cfg.caption.replace(/"/g, "&quot;") + '" loading="eager" decoding="async" />',
      '</div>',
      '<figcaption class="ed-hero-cap">',
      '  <span class="ed-hero-tag">' + cfg.kicker + '</span>',
      '  <span class="ed-hero-text">' + cfg.caption + '</span>',
      '</figcaption>'
    ].join("\n");

    var frame = existing.querySelector(".ed-hero-frame");
    if (frame) {
      frame.onclick = function () { openHeroLightbox(cfg.src, cfg.caption); };
      frame.onkeydown = function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openHeroLightbox(cfg.src, cfg.caption);
        }
      };
    }
  }

  /* 6. Upgrade Deep Document CTAs ("Mở ↗" -> "Đọc tài liệu →") */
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

  /* 7. Observe Day Switches & Content Updates */
  function initEditorialObserver() {
    var scheduled = false;
    function runAll() {
      scheduled = false;
      syncHeroPhoto();
      upgradeDocCtas();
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
      if (e.target && e.target.closest && e.target.closest(".tl-item, .mobile-tl-pill, .pager-btn")) {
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
