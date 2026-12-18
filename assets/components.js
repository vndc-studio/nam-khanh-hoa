(function (global) {
  "use strict";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Chuẩn hóa mọi đường dẫn media/... -> ./media/...
   * để chạy ổn định trên GitHub Pages subpath (vndc-studio.github.io/nam-khanh-hoa/)
   */
  function normalizeMediaPath(src) {
    if (!src) return "";
    var s = String(src).trim();
    if (/^(https?:|data:|blob:|\.\.?\/)/i.test(s)) return s;
    s = s.replace(/(media\/days\/day-\d+\/)+/gi, function (_, first) { return first; });
    if (s.startsWith("/media/")) return "." + s;
    if (s.startsWith("media/")) return "./" + s;
    return "./" + s.replace(/^\/+/, "");
  }

  function parseYamlSafe(code) {
    try {
      return global.jsyaml ? global.jsyaml.load(code) : null;
    } catch (e) {
      console.warn("YAML parse error in component block:", e);
      return null;
    }
  }

  /* 1. SVG Liên kết Kim cương VNDC (Responsive Desktop & Mobile) */
  function renderDiamondDiagram(code) {
    var d = parseYamlSafe(code) || {};
    var center = escapeHtml(d.center || "VNDC");
    var left = escapeHtml(d.left || "Nhà đầu tư");
    var right = escapeHtml(d.right || "Địa phương");
    var top = escapeHtml(d.top || "Nguồn lực kinh tế");
    var bottom = escapeHtml(d.bottom || "Bộ giải pháp thiết kế danh mục đầu tư");
    var caption = escapeHtml(d.caption || "");

    // Split long bottom label cleanly into 2 lines inside SVG
    var bottomLine1 = bottom;
    var bottomLine2 = "";
    if (bottom.length > 26) {
      var idx = bottom.lastIndexOf(" ", 24);
      if (idx > 8) {
        bottomLine1 = bottom.slice(0, idx);
        bottomLine2 = bottom.slice(idx + 1);
      }
    }

    var svg = [
      '<div class="diamond-card">',
      '  <div class="diamond-svg-wrap">',
      '    <svg viewBox="0 0 680 430" role="img" aria-label="Sơ đồ Liên kết Kim cương ' + center + '">',
      '      <defs>',
      '        <linearGradient id="vndcGrad" x1="0%" y1="0%" x2="100%" y2="100%">',
      '          <stop offset="0%" stop-color="#163C30" />',
      '          <stop offset="100%" stop-color="#255B4A" />',
      '        </linearGradient>',
      '      </defs>',
      '      <!-- Outer diamond perimeter -->',
      '      <polygon points="340,72 566,215 340,358 114,215" fill="#F6F9F7" stroke="#A27842" stroke-width="1.8" stroke-dasharray="6 5" />',
      '      <!-- Horizontal Partner Axis & Vertical Value Axis -->',
      '      <line x1="138" y1="215" x2="542" y2="215" stroke="#163C30" stroke-width="2" />',
      '      <line x1="340" y1="92" x2="340" y2="338" stroke="#A27842" stroke-width="2" />',
      '      <!-- Axis Labels -->',
      '      <rect x="195" y="191" width="84" height="18" rx="9" fill="#FFFFFF" stroke="#D5E2DA" />',
      '      <text x="237" y="203" text-anchor="middle" font-size="10.5" font-weight="600" fill="#163C30" font-family="Be Vietnam Pro, sans-serif">Trục đối tác</text>',
      '      <rect x="352" y="132" width="76" height="18" rx="9" fill="#FFFFFF" stroke="#E5DFD3" />',
      '      <text x="390" y="144" text-anchor="middle" font-size="10.5" font-weight="600" fill="#A27842" font-family="Be Vietnam Pro, sans-serif">Trục giá trị</text>',
      '      <!-- Top Vertex -->',
      '      <rect x="220" y="22" width="240" height="48" rx="24" fill="#FFFFFF" stroke="#A27842" stroke-width="1.8" />',
      '      <text x="340" y="51" text-anchor="middle" font-size="14.5" font-weight="700" fill="#163C30" font-family="Be Vietnam Pro, sans-serif">' + top + '</text>',
      '      <!-- Left Vertex -->',
      '      <rect x="14" y="189" width="164" height="52" rx="26" fill="#FFFFFF" stroke="#163C30" stroke-width="1.8" />',
      '      <text x="96" y="220" text-anchor="middle" font-size="14.5" font-weight="700" fill="#163C30" font-family="Be Vietnam Pro, sans-serif">' + left + '</text>',
      '      <!-- Right Vertex -->',
      '      <rect x="502" y="189" width="164" height="52" rx="26" fill="#FFFFFF" stroke="#163C30" stroke-width="1.8" />',
      '      <text x="584" y="220" text-anchor="middle" font-size="14.5" font-weight="700" fill="#163C30" font-family="Be Vietnam Pro, sans-serif">' + right + '</text>',
      '      <!-- Bottom Vertex -->',
      '      <rect x="170" y="352" width="340" height="60" rx="28" fill="#FFFFFF" stroke="#A27842" stroke-width="1.8" />',
      bottomLine2
        ? '      <text x="340" y="377" text-anchor="middle" font-size="13.5" font-weight="700" fill="#163C30" font-family="Be Vietnam Pro, sans-serif">' + bottomLine1 + '</text>' +
          '      <text x="340" y="397" text-anchor="middle" font-size="13.5" font-weight="700" fill="#163C30" font-family="Be Vietnam Pro, sans-serif">' + bottomLine2 + '</text>'
        : '      <text x="340" y="387" text-anchor="middle" font-size="14" font-weight="700" fill="#163C30" font-family="Be Vietnam Pro, sans-serif">' + bottomLine1 + '</text>',
      '      <!-- Center VNDC Core -->',
      '      <polygon points="340,162 406,215 340,268 274,215" fill="url(#vndcGrad)" stroke="#E2C598" stroke-width="2.5" />',
      '      <text x="340" y="221" text-anchor="middle" font-size="19" font-weight="700" letter-spacing="1.5" fill="#FFFFFF" font-family="Playfair Display, Georgia, serif">' + center + '</text>',
      '    </svg>',
      '  </div>',
      caption ? '  <div class="diamond-caption">' + caption + '</div>' : "",
      '</div>'
    ].join("\n");
    return svg;
  }

  /* 2. Before / After Interactive Slider */
  function renderBeforeAfter(code) {
    var d = parseYamlSafe(code) || {};
    var beforeSrc = normalizeMediaPath(d.before);
    var afterSrc = normalizeMediaPath(d.after);
    var beforeLabel = escapeHtml(d.before_label || "Hiện trạng");
    var afterLabel = escapeHtml(d.after_label || "Thiết kế mới nhất");
    var caption = escapeHtml(d.caption || "");
    var initial = typeof d.initial === "number" ? d.initial : 100;

    return [
      '<div class="ba-card" data-ba-initial="' + initial + '">',
      '  <div class="ba-wrapper" role="region" aria-label="So sánh trước và sau">',
      '    <img src="' + escapeHtml(beforeSrc) + '" alt="' + beforeLabel + '" loading="lazy" decoding="async" />',
      '    <div class="ba-after-layer">',
      '      <img src="' + escapeHtml(afterSrc) + '" alt="' + afterLabel + '" loading="lazy" decoding="async" />',
      '    </div>',
      '    <div class="ba-divider"><div class="ba-handle" aria-hidden="true">↔</div></div>',
      '    <span class="ba-badge left">' + afterLabel + '</span>',
      '    <span class="ba-badge right">' + beforeLabel + '</span>',
      '  </div>',
      '  <div class="ba-toolbar">',
      '    <div class="ba-caption">' + caption + '</div>',
      '    <div class="ba-presets">',
      '      <button type="button" class="preset-btn active" data-split="100">Thiết kế mới</button>',
      '      <button type="button" class="preset-btn" data-split="50">So sánh 50/50</button>',
      '      <button type="button" class="preset-btn" data-split="0">Hiện trạng</button>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join("\n");
  }

  /* 3. Photo Gallery (Grid / 3-col / Horizontal Swipe + Lightbox) */
  function renderGallery(code) {
    var parsed = parseYamlSafe(code);
    var layout = "grid";
    var title = "";
    var items = [];

    if (Array.isArray(parsed)) {
      items = parsed;
    } else if (parsed && typeof parsed === "object") {
      layout = parsed.layout || "grid";
      title = parsed.title || "";
      items = Array.isArray(parsed.items) ? parsed.items : [];
    }

    if (!items.length) return "";

    if (layout === "swipe") {
      var cards = items.map(function (it) {
        var src = normalizeMediaPath(it.src);
        var capTitle = it.title ? '<strong>' + escapeHtml(it.title) + '</strong>' : "";
        var capText = escapeHtml(it.caption || "");
        var fullCap = (it.title ? it.title + " — " : "") + (it.caption || "");
        return [
          '<figure class="gallery-swipe-item" data-zoom-src="' + escapeHtml(src) + '" data-zoom-cap="' + escapeHtml(fullCap) + '">',
          '  <img src="' + escapeHtml(src) + '" alt="' + escapeHtml(it.title || it.caption || "") + '" loading="lazy" decoding="async" />',
          '  <figcaption>' + capTitle + capText + '</figcaption>',
          '</figure>'
        ].join("\n");
      }).join("\n");

      return [
        '<div class="gallery-block gallery-swipe-wrap">',
        '  <div class="gallery-swipe-head">',
        '    <span class="gallery-swipe-title">' + escapeHtml(title || "Tư liệu ảnh thực địa") + '</span>',
        '    <span class="gallery-swipe-hint">Quẹt ngang · Chạm để phóng to</span>',
        '  </div>',
        '  <div class="gallery-swipe-track">' + cards + '</div>',
        '</div>'
      ].join("\n");
    }

    var gridCls = layout === "cols-3" ? "gallery-grid cols-3" : "gallery-grid";
    var gridCards = items.map(function (it) {
      var src = normalizeMediaPath(it.src);
      var capTitle = it.title ? '<strong>' + escapeHtml(it.title) + '</strong>' : "";
      var capText = escapeHtml(it.caption || "");
      var fullCap = (it.title ? it.title + " — " : "") + (it.caption || "");
      return [
        '<figure class="gallery-card" data-zoom-src="' + escapeHtml(src) + '" data-zoom-cap="' + escapeHtml(fullCap) + '">',
        '  <img src="' + escapeHtml(src) + '" alt="' + escapeHtml(it.title || it.caption || "") + '" loading="lazy" decoding="async" />',
        '  <figcaption>' + capTitle + capText + '</figcaption>',
        '</figure>'
      ].join("\n");
    }).join("\n");

    return '<div class="gallery-block"><div class="' + gridCls + '">' + gridCards + '</div></div>';
  }

  /* 4. Collapsible Folder Tree with Search & Expand/Collapse */
  function countLeafFiles(items) {
    if (!Array.isArray(items)) return 0;
    return items.reduce(function (acc, it) {
      if (typeof it === "string") return acc + 1;
      if (it && Array.isArray(it.items)) return acc + countLeafFiles(it.items);
      return acc;
    }, 0);
  }

  function renderTreeNodes(items) {
    if (!Array.isArray(items)) return "";
    return items.map(function (it) {
      if (typeof it === "string") {
        return '<div class="tree-file" data-tree-text="' + escapeHtml(it.toLowerCase()) + '">' + escapeHtml(it) + '</div>';
      }
      if (it && it.folder) {
        var cnt = countLeafFiles(it.items || []);
        var openAttr = it.open ? " open" : "";
        return [
          '<details class="tree-details"' + openAttr + ' data-tree-folder="true">',
          '  <summary class="tree-summary">',
          '    <span class="tree-chev" aria-hidden="true">▸</span>',
          '    <span>' + escapeHtml(it.folder) + '</span>',
          '    <span class="tree-count">' + cnt + ' mục</span>',
          '  </summary>',
          '  <div class="tree-children">' + renderTreeNodes(it.items || []) + '</div>',
          '</details>'
        ].join("\n");
      }
      return "";
    }).join("\n");
  }

  function renderTree(code) {
    var parsed = parseYamlSafe(code);
    var nodes = Array.isArray(parsed) ? parsed : (parsed && parsed.items ? parsed.items : []);
    if (!nodes.length) return "";
    return [
      '<div class="tree-shell">',
      '  <div class="tree-toolbar">',
      '    <input type="search" class="tree-search" placeholder="Tìm nhanh mã hoặc tên hồ sơ..." aria-label="Tìm trong cây thư mục" />',
      '    <div class="tree-controls">',
      '      <button type="button" class="tree-btn" data-tree-action="expand">Mở tất cả</button>',
      '      <button type="button" class="tree-btn" data-tree-action="collapse">Thu gọn</button>',
      '    </div>',
      '  </div>',
      '  <div class="tree-body">' + renderTreeNodes(nodes) + '</div>',
      '</div>'
    ].join("\n");
  }

  /* Extra Helper: KPI Strip */
  function renderKpis(code) {
    var items = parseYamlSafe(code);
    if (!Array.isArray(items) || !items.length) return "";
    var cards = items.map(function (k) {
      var cls = k.featured ? "kpi-card featured" : "kpi-card";
      return [
        '<div class="' + cls + '">',
        '  <div class="kpi-label">' + escapeHtml(k.label) + '</div>',
        '  <div class="kpi-value">' + escapeHtml(k.value) + '</div>',
        k.sub ? '  <div class="kpi-sub">' + escapeHtml(k.sub) + '</div>' : "",
        '</div>'
      ].join("\n");
    }).join("\n");
    return '<div class="kpi-grid">' + cards + '</div>';
  }

  /* 5. Compact Vertical Timeline (isolated .vtl-* classes) */
  function renderTimeline(code) {
    var parsed = parseYamlSafe(code);
    var title = "";
    var badge = "";
    var items = [];

    if (Array.isArray(parsed)) {
      items = parsed;
    } else if (parsed && typeof parsed === "object") {
      title = parsed.title || "";
      badge = parsed.badge || "";
      items = Array.isArray(parsed.items) ? parsed.items : [];
    }
    if (!items.length) return "";

    function formatInline(str) {
      return escapeHtml(str || "").replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    }

    var rows = items.map(function (it, idx) {
      var num = it.step ? String(it.step) : String(idx + 1).padStart(2, "0");
      var cls = it.highlight ? "vtl-item is-highlight" : "vtl-item";
      return [
        '<li class="' + cls + '">',
        '  <span class="vtl-node" aria-hidden="true">' + escapeHtml(num) + '</span>',
        '  <div class="vtl-content">',
        it.date ? '    <span class="vtl-date">' + escapeHtml(it.date) + '</span>' : "",
        '    <div class="vtl-text">' + formatInline(it.text || "") + '</div>',
        '  </div>',
        '</li>'
      ].filter(Boolean).join("\n");
    }).join("\n");

    var headHtml = (title || badge)
      ? [
          '<div class="vtl-head">',
          '  <span class="vtl-title">' + escapeHtml(title || "Lộ trình mốc sự kiện") + '</span>',
          badge ? '  <span class="vtl-badge">' + escapeHtml(badge) + '</span>' : "",
          '</div>'
        ].filter(Boolean).join("\n")
      : "";

    return [
      '<div class="vtl-card">',
      headHtml,
      '  <ol class="vtl-list">' + rows + '</ol>',
      '</div>'
    ].filter(Boolean).join("\n");
  }

  /* Wire interactive behaviors after DOM injection */
  function hydrateComponents(container, openLightbox) {
    // Before / After sliders
    container.querySelectorAll(".ba-card").forEach(function (card) {
      var slider = card.querySelector(".ba-wrapper");
      var afterLayer = card.querySelector(".ba-after-layer");
      var divider = card.querySelector(".ba-divider");
      var btns = card.querySelectorAll(".preset-btn[data-split]");
      var isDragging = false;

      function setSplit(pct) {
        var c = Math.max(0, Math.min(100, pct));
        afterLayer.style.clipPath = "inset(0 " + (100 - c) + "% 0 0)";
        divider.style.left = c + "%";
        divider.style.opacity = (c === 0 || c === 100) ? "0" : "1";
        btns.forEach(function (b) {
          b.classList.toggle("active", Number(b.dataset.split) === c);
        });
      }

      function fromX(clientX) {
        var rect = slider.getBoundingClientRect();
        var pct = ((clientX - rect.left) / rect.width) * 100;
        setSplit(Math.round(pct));
      }

      slider.addEventListener("pointerdown", function (e) {
        isDragging = true;
        slider.setPointerCapture(e.pointerId);
        fromX(e.clientX);
      });
      slider.addEventListener("pointermove", function (e) {
        if (isDragging) fromX(e.clientX);
      });
      slider.addEventListener("pointerup", function () { isDragging = false; });
      slider.addEventListener("pointercancel", function () { isDragging = false; });
      btns.forEach(function (b) {
        b.addEventListener("click", function () { setSplit(Number(b.dataset.split)); });
      });

      setSplit(Number(card.dataset.baInitial || 100));
    });

    // Tree Search & Expand/Collapse
    container.querySelectorAll(".tree-shell").forEach(function (shell) {
      var searchInput = shell.querySelector(".tree-search");
      var detailsList = shell.querySelectorAll("details.tree-details");
      var files = shell.querySelectorAll(".tree-file");

      shell.querySelectorAll("[data-tree-action]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var open = btn.dataset.treeAction === "expand";
          detailsList.forEach(function (d) { d.open = open; });
        });
      });

      if (searchInput) {
        searchInput.addEventListener("input", function () {
          var q = searchInput.value.trim().toLowerCase();
          if (!q) {
            files.forEach(function (f) { f.classList.remove("tree-hidden"); });
            detailsList.forEach(function (d) { d.classList.remove("tree-hidden"); });
            return;
          }
          files.forEach(function (f) {
            var hit = (f.dataset.treeText || "").indexOf(q) !== -1;
            f.classList.toggle("tree-hidden", !hit);
          });
          // Show folders that contain at least 1 visible file (bottom-up)
          Array.from(detailsList).reverse().forEach(function (d) {
            var hasVisible = d.querySelector(".tree-file:not(.tree-hidden)") !== null;
            d.classList.toggle("tree-hidden", !hasVisible);
            if (hasVisible) d.open = true;
          });
        });
      }
    });

    // Lightbox clicks for Gallery & Markdown figures
    container.querySelectorAll("[data-zoom-src]").forEach(function (el) {
      el.addEventListener("click", function () {
        openLightbox(el.dataset.zoomSrc, el.dataset.zoomCap || "");
      });
    });
  }

  global.VNDCComponents = {
    normalizeMediaPath: normalizeMediaPath,
    renderDiamondDiagram: renderDiamondDiagram,
    renderBeforeAfter: renderBeforeAfter,
    renderGallery: renderGallery,
    renderTree: renderTree,
    renderKpis: renderKpis,
    renderTimeline: renderTimeline,
    hydrateComponents: hydrateComponents,
    escapeHtml: escapeHtml
  };
})(window);
