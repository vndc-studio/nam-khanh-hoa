(function () {
  "use strict";

  var C = window.VNDCComponents;
  var state = {
    site: {},
    days: [],
    currentDay: null
  };

  /* Configure marked.js with custom fenced components, normalized image paths, and .table-scroll */
  function renderMarkdown(mdText) {
    if (!mdText || !String(mdText).trim()) return "";

    var renderer = new marked.Renderer();
    var defaultCode = renderer.code.bind(renderer);
    var defaultTable = renderer.table.bind(renderer);

    renderer.code = function (code, infostring, escaped) {
      // marked v12 may pass token object or (code, lang)
      var rawCode = typeof code === "object" && code !== null ? code.text : code;
      var lang = typeof code === "object" && code !== null ? (code.lang || "") : (infostring || "");
      lang = String(lang).trim().toLowerCase();

      if (lang === "diamond-diagram") return C.renderDiamondDiagram(rawCode);
      if (lang === "before-after") return C.renderBeforeAfter(rawCode);
      if (lang === "gallery") return C.renderGallery(rawCode);
      if (lang === "tree") return C.renderTree(rawCode);
      if (lang === "kpis") return C.renderKpis(rawCode);
      if (lang === "timeline") return C.renderTimeline(rawCode);
      if (lang === "mosaic") return C.renderMosaic(rawCode);

      // v19 fallback: Pages CMS rich-text editor may strip language tag from fenced blocks
      if (!lang || lang === "yaml" || lang === "yml" || lang === "text" || lang === "plaintext") {
        var txt = String(rawCode || "");
        if (/^\s*items\s*:/m.test(txt) && (/^\s*layout\s*:\s*(single|swipe|grid|cols-3)\b/m.test(txt) || (/\bsrc\s*:/m.test(txt) && /(media\/|\.(webp|jpe?g|png))/i.test(txt)))) {
          return C.renderGallery(rawCode);
        }
        if (/^\s*before\s*:/m.test(txt) && /^\s*after\s*:/m.test(txt)) {
          return C.renderBeforeAfter(rawCode);
        }
      }
      return defaultCode(code, infostring, escaped);
    };

    renderer.table = function (header, body) {
      var html = defaultTable(header, body);
      return '<div class="table-scroll">' + html + '</div>';
    };

    function decodeEntities(str) {
      if (!str) return "";
      var ta = document.createElement("textarea");
      ta.innerHTML = String(str);
      return ta.value;
    }

    renderer.image = function (href, title, text) {
      var src = typeof href === "object" && href !== null ? href.href : href;
      var rawAlt = typeof href === "object" && href !== null ? (href.text || "") : (text || "");
      var alt = decodeEntities(rawAlt);
      var norm = C.normalizeMediaPath(src);
      return [
        '<figure class="md-figure" data-zoom-src="' + C.escapeHtml(norm) + '" data-zoom-cap="' + C.escapeHtml(alt) + '">',
        '  <img src="' + C.escapeHtml(norm) + '" alt="' + C.escapeHtml(alt) + '" loading="lazy" decoding="async" />',
        alt ? '  <figcaption>' + C.escapeHtml(alt) + '</figcaption>' : "",
        '</figure>'
      ].join("\n");
    };

    var cleanMd = String(mdText).replace(/^([ \t]*\|[^\n]*\|)[ \t]*\r?\n(?:[ \t]*\r?\n)+(?=[ \t]*\|)/gm, "$1\n");
    return marked.parse(cleanMd, {
      gfm: true,
      breaks: false,
      renderer: renderer
    });
  }

  function parseFrontmatter(raw) {
    var m = raw.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/);
    if (!m) return { meta: {}, body: raw };
    var meta = {};
    try {
      meta = jsyaml.load(m[1]) || {};
    } catch (e) {
      console.error("Frontmatter parse error:", e);
    }
    return { meta: meta, body: raw.slice(m[0].length) };
  }

  function formatDateVN(val) {
    if (!val) return "";
    if (val instanceof Date && !isNaN(val.getTime())) {
      // js-yaml doc "2026-12-21" thanh 00:00 UTC: phai doc lai theo UTC, neu khong may o mui gio am se lui 1 ngay
      return String(val.getUTCDate()).padStart(2, "0") + "/" + String(val.getUTCMonth() + 1).padStart(2, "0") + "/" + val.getUTCFullYear();
    }
    var s = String(val).trim();
    var m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return m[3] + "/" + m[2] + "/" + m[1];
    var dt = new Date(s);
    if (!isNaN(dt.getTime())) {
      return String(dt.getDate()).padStart(2, "0") + "/" + String(dt.getMonth() + 1).padStart(2, "0") + "/" + dt.getFullYear();
    }
    return s;
  }

  function formatShortDate(val) {
    var full = formatDateVN(val);
    var p = full.split("/");
    return p.length >= 2 ? p[0] + "/" + p[1] : full;
  }

  /* Lightbox */
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  var lightboxCap = document.getElementById("lightboxCap");
  var lightboxClose = document.getElementById("lightboxClose");

  var lightboxReturnFocus = null;

  function openLightbox(src, cap) {
    lightboxReturnFocus = document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = cap || "";
    lightboxCap.textContent = cap || "";
    lightbox.classList.add("open");
    lightboxClose.focus({ preventScroll: true });
  }
  function closeLightbox() {
    if (!lightbox.classList.contains("open")) return;
    lightbox.classList.remove("open");
    if (lightboxReturnFocus && lightboxReturnFocus.focus) lightboxReturnFocus.focus({ preventScroll: true });
    lightboxReturnFocus = null;
  }
  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeLightbox();
  });

  /* Mobile Info Drawer */
  var infoBtn = document.getElementById("infoToggleBtn");
  var infoDrawer = document.getElementById("mobileInfoDrawer");
  if (infoBtn && infoDrawer) {
    infoBtn.addEventListener("click", function () {
      var open = infoDrawer.classList.toggle("open");
      infoBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* Hydrate Site Config into Sidebar & Mobile Drawer */
  function renderSiteConfig(site) {
    document.title = (site.project_title || "Nhật ký hành trình") + " — " + (site.brand_name || "VNDC");
    var set = function (id, val) {
      var el = document.getElementById(id);
      if (el) el.textContent = val || "";
    };

    set("sb-brand", site.brand_name);
    set("sb-title", site.project_title);
    set("sb-org", site.org_name);
    set("sb-desc", site.subtitle);
    set("sb-footer", site.footer_note);

    set("drawer-brand", site.brand_name);
    set("drawer-title", site.project_title);
    set("drawer-org", site.org_name);
    set("drawer-desc", site.subtitle);
    set("mobile-footer", site.footer_note);

    var mobBrand = document.getElementById("mobile-brand-title");
    if (mobBrand) {
      mobBrand.innerHTML = C.escapeHtml(site.project_title || "Nhật ký hành trình") +
        ' <span>· ' + C.escapeHtml(site.brand_name || "VNDC") + '</span>';
    }

    var metaHtml = [
      site.location ? '<span>Địa bàn: <strong>' + C.escapeHtml(site.location) + '</strong></span>' : "",
      site.start_date ? '<span>Khởi điểm: <strong>' + C.escapeHtml(site.start_date) + '</strong></span>' : ""
    ].join("");
    ["sb-meta", "drawer-meta"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.innerHTML = metaHtml;
    });
  }

  /* Render Timelines (Always sorted ascending by day_number, Ngày 00 first) */
  function renderTimelines(days) {
    var dNav = document.getElementById("desktop-timeline");
    var mNav = document.getElementById("mobile-timeline");

    dNav.innerHTML = days.map(function (d) {
      var isDay0 = d.day_number === "00";
      var isEditing = d.status === "editing";
      var dayTag = isDay0 ? "Ngày 00" : (d.date ? ("Ngày " + d.day_number + " · " + formatShortDate(d.date)) : ("Ngày " + d.day_number));
      var badge = (!isEditing && d.is_latest) ? '<span class="badge-new">Mới</span>' : "";
      var shortLabel = isEditing ? (d.title || "Đang biên tập") : ((d.nav_label && d.nav_label.trim()) ? d.nav_label.trim() : (d.kicker ? d.kicker.replace(/^NGÀY\s*\d+\s*·\s*/i, "") : d.title));
      var cls = isEditing ? "vtl-btn is-editing" : "vtl-btn";
      return [
        '<button type="button" class="' + cls + '" data-day="' + C.escapeHtml(d.day_number) + '" role="tab">',
        '  <span class="vtl-top"><span>' + C.escapeHtml(dayTag) + '</span>' + badge + '</span>',
        '  <span class="vtl-label">' + C.escapeHtml(shortLabel) + '</span>',
        '</button>'
      ].join("\n");
    }).join("\n");

    mNav.innerHTML = days.map(function (d) {
      var isDay0 = d.day_number === "00";
      var isEditing = d.status === "editing";
      var pillText = isEditing
        ? ("Ngày " + d.day_number + " · " + (d.title || "Đang biên tập"))
        : (isDay0 ? "Ngày 00 · Dự án" : ("Ngày " + d.day_number + " · " + formatShortDate(d.date)));
      var badge = (!isEditing && d.is_latest) ? '<span class="badge-new">Mới</span>' : "";
      var cls = isEditing ? "tl-pill is-editing" : "tl-pill";
      return '<button type="button" class="' + cls + '" data-day="' + C.escapeHtml(d.day_number) + '" role="tab">' +
        '<span>' + C.escapeHtml(pillText) + '</span>' + badge + '</button>';
    }).join("\n");

    document.querySelectorAll("[data-day]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        loadDay(btn.dataset.day, true);
      });
    });
  }

  function highlightActiveDay(dayNumber) {
    document.querySelectorAll("[data-day]").forEach(function (btn) {
      var active = btn.dataset.day === dayNumber;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
      if (active && btn.classList.contains("tl-pill")) {
        btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    });
  }

  function renderPager(dayNumber) {
    var pager = document.getElementById("day-pager");
    var idx = state.days.findIndex(function (d) { return d.day_number === dayNumber; });
    var prev = idx > 0 ? state.days[idx - 1] : null;
    var next = idx >= 0 && idx < state.days.length - 1 ? state.days[idx + 1] : null;

    var html = "";
    if (prev) {
      html += '<button type="button" class="pager-btn" data-nav-day="' + prev.day_number + '">← Ngày ' + prev.day_number + '</button>';
    } else {
      html += '<span></span>';
    }
    if (next) {
      html += '<button type="button" class="pager-btn" data-nav-day="' + next.day_number + '">Tiếp theo: Ngày ' + next.day_number + ' →</button>';
    }
    pager.innerHTML = html;
    pager.querySelectorAll("[data-nav-day]").forEach(function (btn) {
      btn.addEventListener("click", function () { loadDay(btn.dataset.navDay, true); });
    });
  }

  /* Tai noi dung mot ngay (dung chung cache voi Kho anh trong editorial.js) */
  function fetchDayText(file) {
    if (!window.__dayCache) window.__dayCache = Object.create(null);
    if (window.__dayCache[file]) return Promise.resolve(window.__dayCache[file]);
    return fetch("./content/days/" + file).then(function (res) {
      if (!res.ok) throw new Error("Không tải được bài viết " + file);
      return res.text();
    }).then(function (text) {
      window.__dayCache[file] = text;
      return text;
    });
  }

  function clearSections() {
    [["sec-du-khao", "body-du-khao"], ["sec-goc-nhin", "body-goc-nhin"], ["sec-tai-lieu", "body-tai-lieu"]].forEach(function (p) {
      document.getElementById(p[1]).innerHTML = "";
      document.getElementById(p[0]).hidden = true;
    });
    document.getElementById("jump-bar").hidden = true;
  }

  function renderLoadError(entry) {
    clearSections();
    document.getElementById("day-kicker").textContent = "NGÀY " + entry.day_number;
    document.getElementById("day-title").textContent = entry.title || "";
    document.getElementById("day-sapo").textContent = "Chưa tải được nội dung ngày này. Vui lòng kiểm tra kết nối mạng rồi thử lại.";
    renderPager(entry.day_number);
    var retry = document.createElement("button");
    retry.type = "button";
    retry.className = "pager-btn";
    retry.textContent = "Thử lại";
    retry.addEventListener("click", function () { loadDay(entry.day_number, false); });
    document.getElementById("day-pager").appendChild(retry);
  }

  function safeDocUrl(url) {
    var u = String(url || "").trim();
    return /^[a-z][a-z0-9+.-]*:/i.test(u) && !/^(https?|mailto|tel):/i.test(u) ? "#" : u;
  }

  async function loadDay(dayNumber, updateHash) {
    var entry = state.days.find(function (d) { return d.day_number === dayNumber; }) || state.days[0];
    if (!entry) return;

    state.currentDay = entry.day_number;
    highlightActiveDay(entry.day_number);
    if (updateHash) {
      history.replaceState(null, "", "#day-" + entry.day_number);
    }

    var isOverview = entry.day_number === "00";
    document.getElementById("day-article").classList.toggle("is-overview", isOverview);
    var secDK = document.getElementById("sec-du-khao");
    var secGN = document.getElementById("sec-goc-nhin");
    var secTL = document.getElementById("sec-tai-lieu");

    if (entry.status === "editing") {
      var editLabel = entry.title || "Đang biên tập";
      var editKicker = "NGÀY " + entry.day_number + " · " + editLabel.toUpperCase();
      if (entry.date) editKicker += " · " + formatDateVN(entry.date);
      document.getElementById("day-kicker").textContent = editKicker;
      document.getElementById("day-title").textContent = "Chặng hành trình Ngày " + entry.day_number + " đang được hoàn thiện";
      document.getElementById("day-sapo").textContent = "";
      document.getElementById("body-du-khao").innerHTML = [
        '<div class="editing-status-card">',
        '  <div class="editing-status-badge">' + C.escapeHtml(editLabel) + '</div>',
        '  <p>Tư liệu thực địa và phân tích chuyên môn cho chặng này đang được nhóm công tác hoàn thiện và sẽ sớm cập nhật.</p>',
        '</div>'
      ].join("\n");
      secDK.hidden = false;
      document.getElementById("body-goc-nhin").innerHTML = "";
      secGN.hidden = true;
      document.getElementById("body-tai-lieu").innerHTML = "";
      secTL.hidden = true;
      document.getElementById("jump-bar").hidden = true;
      renderPager(entry.day_number);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    var raw;
    try {
      raw = await fetchDayText(entry.file);
    } catch (err) {
      console.error(err);
      if (state.currentDay === entry.day_number) renderLoadError(entry);
      return;
    }
    // Nguoi doc da chuyen sang ngay khac trong luc cho mang: bo ket qua den muon
    if (state.currentDay !== entry.day_number) return;
    var parsed = parseFrontmatter(raw);
    var meta = parsed.meta || {};
    var body = parsed.body || "";

    // Header
    var kickerText = meta.kicker || ("NGÀY " + entry.day_number);
    if (meta.date && entry.day_number !== "00") {
      kickerText += " · " + formatDateVN(meta.date);
    }
    document.getElementById("day-kicker").textContent = kickerText;
    document.getElementById("day-title").textContent = meta.title || entry.title || "";
    document.getElementById("day-sapo").textContent = meta.sapo || "";

    // 3 sections & auto-hide empty sections + Jump Bar pills
    var duKhaoText = typeof meta.du_khao === "string" ? meta.du_khao.trim() : "";
    var gocNhinText = String(body || "").trim();
    var docs = Array.isArray(meta.tai_lieu_chuyen_sau) ? meta.tai_lieu_chuyen_sau.filter(function (x) { return x && x.title && x.url; }) : [];

    if (duKhaoText) {
      document.getElementById("body-du-khao").innerHTML = renderMarkdown(duKhaoText);
      secDK.hidden = false;
    } else {
      document.getElementById("body-du-khao").innerHTML = "";
      secDK.hidden = true;
    }

    if (gocNhinText) {
      document.getElementById("body-goc-nhin").innerHTML = renderMarkdown(gocNhinText);
      secGN.hidden = false;
    } else {
      document.getElementById("body-goc-nhin").innerHTML = "";
      secGN.hidden = true;
    }

    if (docs.length > 0) {
      document.getElementById("body-tai-lieu").innerHTML = docs.map(function (doc) {
        return [
          '<a class="doc-card" href="' + C.escapeHtml(safeDocUrl(doc.url)) + '" target="_blank" rel="noopener">',
          '  <div class="doc-main">',
          doc.tag ? '    <span class="doc-tag">' + C.escapeHtml(doc.tag) + '</span>' : "",
          '    <div class="doc-title">' + C.escapeHtml(doc.title) + '</div>',
          doc.summary ? '    <div class="doc-summary">' + C.escapeHtml(doc.summary) + '</div>' : "",
          '  </div>',
          '  <span class="doc-cta">Mở ↗</span>',
          '</a>'
        ].join("\n");
      }).join("\n");
      secTL.hidden = false;
    } else {
      document.getElementById("body-tai-lieu").innerHTML = "";
      secTL.hidden = true;
    }

    // Toggle Jump Bar pills cleanly
    var visibleCount = 0;
    var visMap = {
      "sec-du-khao": !secDK.hidden,
      "sec-goc-nhin": !secGN.hidden,
      "sec-tai-lieu": !secTL.hidden
    };
    document.querySelectorAll(".jump-pill").forEach(function (pill) {
      var show = !!visMap[pill.dataset.jumpSec];
      pill.hidden = !show;
      if (show) visibleCount++;
    });
    document.getElementById("jump-bar").hidden = isOverview || visibleCount <= 1;

    // Hydrate interactive components (Before/After, Tree, Lightbox)
    C.hydrateComponents(document.getElementById("day-article"), openLightbox);
    setupScrollSpy();
    renderPager(entry.day_number);
    // Tai san 2 ngay lien ke de bam Truoc / Tiep theo mo ngay
    setTimeout(function () {
      var idx = state.days.indexOf(entry);
      [state.days[idx + 1], state.days[idx - 1]].forEach(function (nb) {
        if (nb && nb.file) fetchDayText(nb.file).catch(function () {});
      });
    }, 250);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  var sectionObserver = null;
  function setActiveJumpPill(secId) {
    document.querySelectorAll(".jump-pill").forEach(function (pill) {
      pill.classList.toggle("active", pill.dataset.jumpSec === secId);
    });
  }

  function setupScrollSpy() {
    if (sectionObserver) {
      sectionObserver.disconnect();
      sectionObserver = null;
    }
    var visibleSecs = Array.prototype.slice.call(document.querySelectorAll(".content-section")).filter(function (s) {
      return !s.hidden;
    });
    if (!visibleSecs.length) return;
    setActiveJumpPill(visibleSecs[0].id);

    if ("IntersectionObserver" in window) {
      sectionObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (ent) {
          if (ent.isIntersecting) {
            setActiveJumpPill(ent.target.id);
          }
        });
      }, { rootMargin: "-140px 0px -55% 0px", threshold: 0 });
      visibleSecs.forEach(function (sec) { sectionObserver.observe(sec); });
    }
  }

  function updateStickyHeaderOffset() {
    var mh = document.querySelector(".mobile-header");
    var h = (mh && window.getComputedStyle(mh).display !== "none") ? mh.offsetHeight : 0;
    document.documentElement.style.setProperty("--mobile-header-h", h + "px");
  }

  document.querySelectorAll(".jump-pill").forEach(function (pill) {
    pill.addEventListener("click", function () {
      setActiveJumpPill(pill.dataset.jumpSec);
    });
  });
  window.addEventListener("resize", updateStickyHeaderOffset);
  updateStickyHeaderOffset();

  async function init() {
    try {
      var results = await Promise.all([
        fetch("./content/site.json").then(function (r) { return r.json(); }),
        fetch("./content/days/manifest.json").then(function (r) { return r.json(); })
      ]);
      state.site = results[0] || {};
      var days = (results[1] && results[1].days) || [];
      days.sort(function (a, b) {
        return parseInt(a.day_number, 10) - parseInt(b.day_number, 10);
      });
      state.days = days;

      renderSiteConfig(state.site);
      renderTimelines(state.days);

      var hashMatch = window.location.hash.match(/^#day-(\d{2})$/);
      var initialDay = hashMatch ? hashMatch[1] : (state.days[0] ? state.days[0].day_number : "00");
      await loadDay(initialDay, false);

      window.addEventListener("hashchange", function () {
        var hm = window.location.hash.match(/^#day-(\d{2})$/);
        if (hm && hm[1] !== state.currentDay) loadDay(hm[1], false);
      });
    } catch (err) {
      console.error(err);
      document.getElementById("day-title").textContent = "Đang khởi tạo dữ liệu Nhật ký...";
      document.getElementById("day-sapo").textContent = "Vui lòng mở trang qua máy chủ web hoặc GitHub Pages để tải tệp nội dung.";
    }
  }

  init();
})();
