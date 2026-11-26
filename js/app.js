(() => {
  let I18N = window.PORTFOLIO_I18N || { en: {}, zh: {} };
  try {
    const override = localStorage.getItem("xiudan_i18n_override");
    if (override) {
      const parsed = JSON.parse(override);
      I18N = {
        en: { ...(I18N.en || {}), ...(parsed.en || {}) },
        zh: { ...(I18N.zh || {}), ...(parsed.zh || {}) }
      };
    }
  } catch (e) {}

  const PROJECTS = window.PORTFOLIO_PROJECTS;

  const state = {
    lang: "en",
    filter: "all",
    activeProjectIndex: -1
  };

  const els = {
    html: document.documentElement,
    header: document.querySelector(".site-header"),
    navLinks: document.querySelectorAll(".site-nav a"),
    mainContent: document.getElementById("main-content"),
    themeSelect: document.getElementById("themeSelect"),
    featuredGrid: document.getElementById("featuredGrid"),
    projectsGrid: document.getElementById("projectsGrid"),
    filterBar: document.getElementById("filterBar"),
    clientsLogoGrid: document.getElementById("clientsLogoGrid"),
    clientsList: document.getElementById("clientsList"),
    aboutPortraitImg: document.getElementById("aboutPortraitImg"),
    heroBackdrop: document.getElementById("heroBackdrop"),
    langButtons: document.querySelectorAll("[data-set-lang]"),
    mobileMenuBtn: document.getElementById("mobileMenuBtn"),
    mobileDrawer: document.getElementById("mobileDrawer"),
    modal: document.getElementById("projectModal"),
    modalVisual: document.getElementById("modalVisual"),
    modalCategory: document.getElementById("modalCategory"),
    modalYear: document.getElementById("modalYear"),
    modalTitle: document.getElementById("modalTitle"),
    modalSubtitle: document.getElementById("modalSubtitle"),
    modalDesc: document.getElementById("modalDesc"),
    modalHighlights: document.getElementById("modalHighlights"),
    modalClient: document.getElementById("modalClient"),
    modalRole: document.getElementById("modalRole"),
    modalDeliverables: document.getElementById("modalDeliverables"),
    modalInquireBtn: document.getElementById("modalInquireBtn"),
    modalGallery: document.getElementById("modalGallery"),
    modalCounter: document.getElementById("modalCounter"),
    modalPrev: document.getElementById("modalPrev"),
    modalNext: document.getElementById("modalNext"),
    modalClose: document.getElementById("modalClose"),
    copyEmailBtn: document.getElementById("copyEmailBtn"),
    copyBriefBtn: document.getElementById("copyBriefBtn"),
    inquiryForm: document.getElementById("inquiryForm"),
    toast: document.getElementById("toast")
  };

  let toastTimer = null;

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 3200);
  }

  function detectInitialLanguage() {
    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get("lang");
    if (paramLang === "zh" || paramLang === "en") return paramLang;

    const saved = localStorage.getItem("xiudan_lang");
    if (saved === "zh" || saved === "en") return saved;

    return "en";
  }

  // --- Dynamic Typography & Theme Loader ---
  const loadedGoogleFonts = new Set(["Instrument Serif", "Plus Jakarta Sans", "Noto Sans TC"]);

  function ensureGoogleFont(fontName) {
    if (!fontName || loadedGoogleFonts.has(fontName)) return;
    const cleanName = fontName.replace(/["']/g, "").trim();
    if (!cleanName || cleanName.toLowerCase().includes("sans-serif") || cleanName.toLowerCase().includes("serif")) return;

    const link = document.createElement("link");
    link.rel = "stylesheet";
    const encoded = cleanName.replace(/\s+/g, "+");
    link.href = `https://fonts.googleapis.com/css2?family=${encoded}:ital,wght@0,300..800;1,300..800&display=swap`;
    document.head.appendChild(link);
    loadedGoogleFonts.add(cleanName);
  }

  function applyTypographyConfig() {
    const baseConfig = window.PORTFOLIO_CONFIG || {};
    let savedConfig = {};
    try {
      const stored = localStorage.getItem("xiudan_site_config");
      if (stored) savedConfig = JSON.parse(stored);
    } catch (e) {
      console.warn("Could not parse saved site config:", e);
    }

    const config = {
      layoutTheme: savedConfig.layoutTheme || baseConfig.layoutTheme || "atelier",
      heroBackdrop: { ...(baseConfig.heroBackdrop || {}), ...(savedConfig.heroBackdrop || {}) },
      typography: { ...(baseConfig.typography || {}), ...(savedConfig.typography || {}) },
      theme: { ...(baseConfig.theme || {}), ...(savedConfig.theme || {}) },
      profile: { ...(baseConfig.profile || {}), ...(savedConfig.profile || {}) }
    };

    const typo = config.typography || {};
    const theme = config.theme || {};
    const backdrop = config.heroBackdrop || {};
    const profile = config.profile || {};

    const root = document.documentElement;

    // Apply layout theme (atelier, monolith, swiss, horizon)
    root.dataset.theme = config.layoutTheme || "atelier";
    if (els.themeSelect) {
      els.themeSelect.value = config.layoutTheme || "atelier";
    }

    // Apply hero background image / preset textures
    if (backdrop.image) {
      root.style.setProperty("--hero-bg-image", `url("${backdrop.image}")`);
    } else if (backdrop.presetTexture === "studio") {
      root.style.setProperty("--hero-bg-image", `radial-gradient(circle at 80% 20%, rgba(252,50,50,0.18), transparent 60%), radial-gradient(circle at 15% 85%, rgba(20,20,19,0.06), transparent 50%)`);
    } else if (backdrop.presetTexture === "noise") {
      root.style.setProperty("--hero-bg-image", `radial-gradient(circle at 50% 50%, rgba(252,50,50,0.12), transparent 70%)`);
    } else if (backdrop.presetTexture === "none") {
      root.style.setProperty("--hero-bg-image", "none");
    } else {
      root.style.setProperty("--hero-bg-image", `radial-gradient(circle at 80% 20%, rgba(252, 50, 50, 0.08), transparent 60%)`);
    }

    if (backdrop.opacity !== undefined) {
      root.style.setProperty("--hero-bg-opacity", backdrop.opacity);
    }

    // Apply profile photo and style
    if (els.aboutPortraitImg && profile.photoUrl) {
      els.aboutPortraitImg.src = profile.photoUrl;
    }
    const portraitFig = document.querySelector(".portrait-figure");
    if (portraitFig && profile.style) {
      portraitFig.dataset.style = profile.style;
    }

    if (typo.headingFontEn) ensureGoogleFont(typo.headingFontEn);
    if (typo.headingFontZh) ensureGoogleFont(typo.headingFontZh);
    if (typo.bodyFont) ensureGoogleFont(typo.bodyFont);

    if (typo.headingFontEn) {
      root.style.setProperty("--font-serif", `"${typo.headingFontEn}", "Noto Sans TC", Georgia, serif`);
      root.style.setProperty("--font-heading", `"${typo.headingFontEn}", "Noto Sans TC", Georgia, serif`);
    }
    if (typo.headingFontZh) {
      root.style.setProperty("--font-heading-zh", `"${typo.headingFontZh}", "Noto Sans TC", sans-serif`);
    }
    if (typo.bodyFont) {
      root.style.setProperty("--font-sans", `"${typo.bodyFont}", "Noto Sans TC", -apple-system, sans-serif`);
    }
    if (typo.headingLetterSpacing) {
      root.style.setProperty("--hero-letter-spacing", typo.headingLetterSpacing);
    }
    if (typo.headingLineHeight) {
      root.style.setProperty("--hero-line-height", typo.headingLineHeight);
    }
    if (typo.headingWeight) {
      root.style.setProperty("--hero-weight", typo.headingWeight);
    }
    if (typo.headingTransform) {
      root.style.setProperty("--hero-transform", typo.headingTransform);
    }

    if (theme.accentColor) {
      root.style.setProperty("--accent", theme.accentColor);
      root.style.setProperty("--accent-soft", theme.accentColor + "1a");
    }
    if (theme.bgColor) {
      root.style.setProperty("--bg", theme.bgColor);
    }
  }

  function getMotifSvg(motif, accent, fg) {
    const stroke = accent || fg;
    switch (motif) {
      case "butterfly":
        return `<svg class="svg-cover-pattern" viewBox="0 0 400 260" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M200 130C155 45 55 30 40 105C28 165 110 185 200 130Z" stroke="${stroke}" stroke-width="1.6"/>
          <path d="M200 130C245 45 345 30 360 105C372 165 290 185 200 130Z" stroke="${stroke}" stroke-width="1.6"/>
          <path d="M200 130C160 165 95 225 130 240C165 255 190 205 200 130Z" stroke="${stroke}" stroke-width="1.4"/>
          <path d="M200 130C240 165 305 225 270 240C235 255 210 205 200 130Z" stroke="${stroke}" stroke-width="1.4"/>
        </svg>`;
      case "horizon":
        return `<svg class="svg-cover-pattern" viewBox="0 0 400 260" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="200" cy="190" r="115" stroke="${stroke}" stroke-width="1.5"/>
          <circle cx="200" cy="190" r="80" stroke="${stroke}" stroke-width="1.2"/>
          <line x1="20" y1="190" x2="380" y2="190" stroke="${fg}" stroke-width="1.2"/>
        </svg>`;
      case "clover":
        return `<svg class="svg-cover-pattern" viewBox="0 0 400 260" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="290" cy="95" r="34" stroke="${stroke}" stroke-width="1.5"/>
          <circle cx="335" cy="95" r="34" stroke="${stroke}" stroke-width="1.5"/>
          <circle cx="290" cy="140" r="34" stroke="${stroke}" stroke-width="1.5"/>
          <circle cx="335" cy="140" r="34" stroke="${stroke}" stroke-width="1.5"/>
        </svg>`;
      case "pixel":
        return `<svg class="svg-cover-pattern" viewBox="0 0 400 260" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="260" y="36" width="24" height="24" fill="${stroke}"/>
          <rect x="292" y="36" width="24" height="24" fill="${stroke}"/>
          <rect x="324" y="68" width="24" height="24" fill="${stroke}"/>
          <rect x="260" y="100" width="24" height="24" fill="${stroke}"/>
          <rect x="292" y="132" width="24" height="24" fill="${stroke}"/>
        </svg>`;
      case "polka":
        return `<svg class="svg-cover-pattern" viewBox="0 0 400 260" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="290" cy="70" r="18" fill="${stroke}"/>
          <circle cx="345" cy="95" r="12" fill="${stroke}"/>
          <circle cx="315" cy="140" r="24" fill="${stroke}"/>
          <circle cx="265" cy="160" r="10" fill="${stroke}"/>
        </svg>`;
      default:
        return `<svg class="svg-cover-pattern" viewBox="0 0 400 260" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="24" y="24" width="352" height="212" rx="14" stroke="${fg}" stroke-width="1" stroke-dasharray="4 6"/>
          <circle cx="320" cy="130" r="78" stroke="${stroke}" stroke-width="1.4"/>
        </svg>`;
    }
  }

  function buildVisualHtml(project, isModal = false) {
    const content = project[state.lang] || project.en;
    const catLabel = I18N[state.lang]?.categoryLabels?.[project.category] || project.category;
    const fallbackHtml = `
      <div class="svg-cover" style="background:${project.bg}; color:${project.fg};">
        ${getMotifSvg(project.motif, project.accent, project.fg)}
        <div class="svg-cover-top">
          <span>${catLabel}</span>
          <span>${project.year}</span>
        </div>
        <div class="svg-cover-center">
          ${project.motif === "brush" ? '<img src="assets/brand/xiudan-logo.png" alt="xiudan" class="svg-cover-brand-logo" />' : ""}
          <div class="svg-cover-title">${content.title}</div>
          <div class="svg-cover-sub">${content.client}</div>
        </div>
      </div>
    `;

    return `
      <img
        src="${project.coverImage}"
        alt="${content.title}"
        loading="${isModal ? "eager" : "lazy"}"
        onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
      />
      <div style="display:none; width:100%; height:100%;">${fallbackHtml}</div>
    `;
  }

  function renderFeatured() {
    const dict = I18N[state.lang] || I18N.en;
    const featured = PROJECTS.filter((p) => p.featured);

    els.featuredGrid.innerHTML = featured
      .map((project) => {
        const content = project[state.lang] || project.en;
        const catLabel = dict.categoryLabels?.[project.category] || project.category;
        return `
          <article class="featured-card" tabindex="0" data-open-project="${project.id}">
            <div class="card-visual">
              ${buildVisualHtml(project)}
              <span class="card-badge">${dict.featuredBadge || "Featured Case"}</span>
            </div>
            <div class="featured-body">
              <div class="card-meta">
                <span>${catLabel}</span>
                <span>${project.year}</span>
              </div>
              <h3>${content.title}</h3>
              <p>${content.summary}</p>
              <span class="card-footer-cta">${dict.viewCaseCta || "Read Case Study →"}</span>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function getFilteredProjects() {
    if (state.filter === "all") return PROJECTS;
    return PROJECTS.filter((p) => p.category === state.filter);
  }

  function renderArchive() {
    const dict = I18N[state.lang] || I18N.en;
    const list = getFilteredProjects();

    els.projectsGrid.innerHTML = list
      .map((project) => {
        const content = project[state.lang] || project.en;
        const catLabel = dict.categoryLabels?.[project.category] || project.category;
        return `
          <article class="project-card" tabindex="0" data-open-project="${project.id}">
            <div class="card-visual">
              ${buildVisualHtml(project)}
            </div>
            <div class="project-body">
              <div class="card-meta">
                <span>${catLabel}</span>
                <span>${project.year}</span>
              </div>
              <h3>${content.title}</h3>
              <p>${content.subtitle}</p>
            </div>
          </article>
        `;
      })
      .join("");
  }

  const CLIENT_LOGOS = [
    { id: "taipei-city", name: "Taipei City 臺北市政府", file: "assets/clients/taipei-city.svg" },
    { id: "hsinchu-county", name: "Hsinchu County 新竹縣政府", file: "assets/clients/hsinchu-county.svg" },
    { id: "ministry-education", name: "Ministry of Education 教育部", file: "assets/clients/ministry-education.svg" },
    { id: "united-daily-news", name: "United Daily News 聯合報系", file: "assets/clients/united-daily-news.svg" },
    { id: "dtaa-award", name: "Taiwan Top Star 視覺設計獎", file: "assets/clients/dtaa-award.svg" },
    { id: "shi-de", name: "Shi-De Architecture 拾得建築", file: "assets/clients/shi-de.svg" },
    { id: "3min", name: "3.5 Min Coffee 三分半咖啡", file: "assets/clients/3min.svg" },
    { id: "mandab", name: "MANDAB Coffee 曼達布", file: "assets/clients/mandab.svg" },
    { id: "thalia", name: "Thalia Flower 塔莉雅花藝", file: "assets/clients/thalia.svg" },
    { id: "hyolo", name: "HYOLO Studio 空間設計", file: "assets/clients/hyolo.svg" },
    { id: "tongwei", name: "Tong Wei 通偉營造", file: "assets/clients/tongwei.svg" },
    { id: "laimama", name: "Lai Mama 賴媽媽手工坊", file: "assets/clients/laimama.svg" }
  ];

  function renderClientsList() {
    if (els.clientsLogoGrid) {
      els.clientsLogoGrid.innerHTML = CLIENT_LOGOS.map((item) => `
        <div class="client-logo-item" title="${item.name}">
          <img src="${item.file}" alt="${item.name}" loading="lazy" />
        </div>
      `).join("");
    }
    if (els.clientsList) {
      const dict = I18N[state.lang] || I18N.en;
      const items = dict.clientsItems;
      if (Array.isArray(items) && items.length > 0) {
        els.clientsList.innerHTML = items.map((name) => `<li>${name}</li>`).join("");
      }
    }
  }

  function applyTranslations() {
    const dict = I18N[state.lang] || I18N.en;
    els.html.lang = state.lang === "zh" ? "zh-Hant" : "en";
    els.html.dataset.lang = state.lang;

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      if (dict[key] !== undefined) {
        node.textContent = dict[key];
      }
    });

    // Form placeholders
    const nameInput = document.getElementById("clientName");
    const emailInput = document.getElementById("clientEmail");
    const timelineInput = document.getElementById("projectTimeline");
    const msgInput = document.getElementById("projectMessage");

    if (nameInput && emailInput && timelineInput && msgInput) {
      if (state.lang === "zh") {
        nameInput.placeholder = "王小明 / 品牌公司名稱";
        emailInput.placeholder = "name@company.com";
        timelineInput.placeholder = "例如：4–6 週 / 預計明年 1 月上線";
        msgInput.placeholder = "請簡述您的品牌背景、需要的設計項目與目標市場⋯";
      } else {
        nameInput.placeholder = "Alex Rivera / Studio Co.";
        emailInput.placeholder = "alex@company.com";
        timelineInput.placeholder = "e.g. 4–6 weeks / Jan 2027";
        msgInput.placeholder = "Tell me about your brand, deliverables, and target market...";
      }
    }

    els.langButtons.forEach((btn) => {
      const active = btn.dataset.setLang === state.lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    renderFeatured();
    renderArchive();
    renderClientsList();

    if (state.activeProjectIndex >= 0) {
      renderModalContent(PROJECTS[state.activeProjectIndex]);
    }
  }

  // Smooth language switch with transition
  function switchLanguage(targetLang) {
    if (state.lang === targetLang) return;
    if (els.mainContent) {
      els.mainContent.classList.add("lang-changing");
      setTimeout(() => {
        state.lang = targetLang;
        localStorage.setItem("xiudan_lang", state.lang);
        applyTranslations();
        setTimeout(() => {
          els.mainContent.classList.remove("lang-changing");
        }, 50);
      }, 150);
    } else {
      state.lang = targetLang;
      localStorage.setItem("xiudan_lang", state.lang);
      applyTranslations();
    }
  }

  function renderModalContent(project) {
    const dict = I18N[state.lang] || I18N.en;
    const content = project[state.lang] || project.en;
    const catLabel = dict.categoryLabels?.[project.category] || project.category;

    els.modalCounter.textContent = `${String(state.activeProjectIndex + 1).padStart(2, "0")} / ${PROJECTS.length}`;
    els.modalVisual.innerHTML = buildVisualHtml(project, true);
    els.modalCategory.textContent = catLabel;
    els.modalYear.textContent = project.year;
    els.modalTitle.textContent = content.title;
    els.modalSubtitle.textContent = content.subtitle;
    els.modalDesc.textContent = content.summary;
    els.modalClient.textContent = content.client;
    els.modalRole.textContent = content.role;
    els.modalDeliverables.textContent = content.deliverables;

    // Apply project brand tint to header
    const header = document.getElementById("modalBrandedHeader");
    if (header) {
      header.style.background = `linear-gradient(135deg, ${project.bg}08, ${project.bg}04)`;
    }

    els.modalHighlights.innerHTML = (content.highlights || [])
      .map((item) => `<span>${item}</span>`)
      .join("");

    const gallery = Array.isArray(project.gallery) ? project.gallery : [];
    if (gallery.length > 0) {
      els.modalGallery.hidden = false;
      els.modalGallery.innerHTML = gallery
        .map(
          (src, i) =>
            `<img src="${src}" alt="${content.title} — ${i + 1}" loading="lazy" onerror="this.remove();" />`
        )
        .join("");
    } else {
      els.modalGallery.hidden = true;
      els.modalGallery.innerHTML = "";
    }

    const body = document.getElementById("modalBody");
    if (body) body.scrollTop = 0;
  }

  function openProjectModal(projectId) {
    const idx = PROJECTS.findIndex((p) => p.id === projectId);
    if (idx === -1) return;

    state.activeProjectIndex = idx;
    renderModalContent(PROJECTS[idx]);
    els.modal.hidden = false;
    document.body.style.overflow = "hidden";
    history.replaceState(null, "", `#project=${projectId}`);
    els.modalClose.focus();
  }

  function closeProjectModal() {
    els.modal.hidden = true;
    state.activeProjectIndex = -1;
    document.body.style.overflow = "";
    if (window.location.hash.startsWith("#project=")) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }

  function stepModal(delta) {
    if (state.activeProjectIndex < 0) return;
    const nextIdx = (state.activeProjectIndex + delta + PROJECTS.length) % PROJECTS.length;
    openProjectModal(PROJECTS[nextIdx].id);
  }

  function buildBriefText() {
    const name = document.getElementById("clientName").value.trim();
    const email = document.getElementById("clientEmail").value.trim();
    const scope = document.getElementById("projectScope").value;
    const timeline = document.getElementById("projectTimeline").value.trim() || "Flexible";
    const message = document.getElementById("projectMessage").value.trim();

    if (!name || !email || !message) {
      return null;
    }

    return [
      `Client Name: ${name}`,
      `Reply Email: ${email}`,
      `Project Scope: ${scope}`,
      `Target Timeline: ${timeline}`,
      "",
      "Project Brief:",
      message
    ].join("\n");
  }

  // --- Smooth Scroll & Active Navigation Spy ---
  function initSmoothNavigation() {
    // Intercept in-page hash links for smooth easing with exact header offset
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", function (e) {
        const href = this.getAttribute("href");
        if (!href || href === "#") return;
        if (href.startsWith("#project=")) return;

        const targetId = href.slice(1);
        const targetEl = document.getElementById(targetId);
        if (targetEl) {
          e.preventDefault();
          const headerHeight = els.header ? els.header.offsetHeight : 76;
          const targetY = targetEl.getBoundingClientRect().top + window.pageYOffset - (headerHeight - 4);
          window.scrollTo({
            top: targetY,
            behavior: "smooth"
          });
          history.pushState(null, "", href);
        }
      });
    });

    // Scroll spy for sticky header shadow and active link highlighting
    const sections = ["work", "services", "about", "contact"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    let scrollTick = false;
    window.addEventListener("scroll", () => {
      if (!scrollTick) {
        window.requestAnimationFrame(() => {
          const scrollY = window.pageYOffset;

          // Header shadow
          if (els.header) {
            els.header.classList.toggle("is-scrolled", scrollY > 24);
          }

          // Nav highlight
          const headerHeight = els.header ? els.header.offsetHeight : 76;
          let currentSectionId = "";
          sections.forEach((sec) => {
            const top = sec.offsetTop - headerHeight - 120;
            const bottom = top + sec.offsetHeight;
            if (scrollY >= top && scrollY < bottom) {
              currentSectionId = sec.id;
            }
          });

          els.navLinks.forEach((link) => {
            const target = link.getAttribute("href")?.replace("#", "");
            link.classList.toggle("is-active", target === currentSectionId);
          });

          scrollTick = false;
        });
        scrollTick = true;
      }
    });
  }

  // --- Event Listeners ---
  if (els.themeSelect) {
    els.themeSelect.addEventListener("change", (e) => {
      const selected = e.target.value;
      document.documentElement.dataset.theme = selected;
      try {
        const stored = localStorage.getItem("xiudan_site_config");
        const cfg = stored ? JSON.parse(stored) : { ...(window.PORTFOLIO_CONFIG || {}) };
        cfg.layoutTheme = selected;
        localStorage.setItem("xiudan_site_config", JSON.stringify(cfg));
      } catch (err) {}
    });
  }

  els.langButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      switchLanguage(btn.dataset.setLang);
    });
  });

  els.filterBar.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-filter]");
    if (!btn) return;
    state.filter = btn.dataset.filter;
    els.filterBar.querySelectorAll(".filter-btn").forEach((b) => {
      const isActive = b === btn;
      b.classList.toggle("is-active", isActive);
      b.setAttribute("aria-selected", String(isActive));
    });
    renderArchive();
  });

  document.addEventListener("click", (e) => {
    const card = e.target.closest("[data-open-project]");
    if (card) {
      openProjectModal(card.dataset.openProject);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && document.activeElement?.dataset?.openProject) {
      openProjectModal(document.activeElement.dataset.openProject);
    }
    if (!els.modal.hidden) {
      if (e.key === "Escape") closeProjectModal();
      if (e.key === "ArrowLeft") stepModal(-1);
      if (e.key === "ArrowRight") stepModal(1);
    }
  });

  els.modalClose.addEventListener("click", closeProjectModal);
  els.modalPrev.addEventListener("click", () => stepModal(-1));
  els.modalNext.addEventListener("click", () => stepModal(1));
  els.modal.addEventListener("click", (e) => {
    if (e.target === els.modal) closeProjectModal();
  });

  els.modalInquireBtn.addEventListener("click", () => {
    const project = PROJECTS[state.activeProjectIndex];
    const scopeMap = {
      branding: "Brand Identity",
      packaging: "Packaging Design",
      "key-visual": "Key Visual & Campaign",
      web: "Web Visual Design"
    };
    const scopeSelect = document.getElementById("projectScope");
    if (project && scopeMap[project.category]) {
      scopeSelect.value = scopeMap[project.category];
    }
    closeProjectModal();
    const contactSection = document.getElementById("contact");
    if (contactSection) {
      const headerHeight = els.header ? els.header.offsetHeight : 76;
      const targetY = contactSection.getBoundingClientRect().top + window.pageYOffset - (headerHeight - 4);
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
    setTimeout(() => document.getElementById("clientName")?.focus(), 400);
  });

  els.mobileMenuBtn.addEventListener("click", () => {
    const isOpen = !els.mobileDrawer.hidden;
    els.mobileDrawer.hidden = isOpen;
    els.mobileMenuBtn.setAttribute("aria-expanded", String(!isOpen));
  });

  els.mobileDrawer.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      els.mobileDrawer.hidden = true;
      els.mobileMenuBtn.setAttribute("aria-expanded", "false");
    }
  });

  els.copyEmailBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("ysesst92013@gmail.com");
      showToast(I18N[state.lang].toastCopiedEmail);
    } catch {
      showToast("ysesst92013@gmail.com");
    }
  });

  els.copyBriefBtn.addEventListener("click", async () => {
    const brief = buildBriefText();
    if (!brief) {
      showToast(I18N[state.lang].toastFillRequired);
      return;
    }
    try {
      await navigator.clipboard.writeText(brief);
      showToast(I18N[state.lang].toastCopiedBrief);
    } catch {
      showToast(I18N[state.lang].toastFillRequired);
    }
  });

  els.inquiryForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const brief = buildBriefText();
    if (!brief) {
      showToast(I18N[state.lang].toastFillRequired);
      return;
    }
    const scope = document.getElementById("projectScope").value;
    const name = document.getElementById("clientName").value.trim();
    const subject = encodeURIComponent(`[Portfolio Inquiry] ${scope} — ${name}`);
    const body = encodeURIComponent(brief);
    showToast(I18N[state.lang].toastMailOpened);
    window.location.href = `mailto:ysesst92013@gmail.com?subject=${subject}&body=${body}`;
  });

  // --- Initialize ---
  applyTypographyConfig();
  state.lang = detectInitialLanguage();
  applyTranslations();
  initSmoothNavigation();

  if (window.location.hash.startsWith("#project=")) {
    const hashId = window.location.hash.replace("#project=", "");
    openProjectModal(hashId);
  }
})();
