/**
 * Main UI & Motion Controller for Md. Tanzil Hossen's Portfolio.
 * Implements Cody Brown-style transitions (preloader, morphing pill nav,
 * letter-roll links, scroll-driven background shifts, hover hue tinting,
 * 3D card tilt, magnetic radial buttons, accordion, and career progress)
 * alongside DIU CSE content hydration.
 */
(function () {
  "use strict";

  var data = window.PORTFOLIO_DATA;
  if (!data) return;

  var reducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer =
    window.matchMedia &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function escapeHtml(val) {
    return String(val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ========================================================================
     1. Preloader Choreography
     ======================================================================== */
  function runPreloader() {
    var preloader = document.getElementById("preloader");
    var fill = document.getElementById("preloader-fill");
    if (!preloader) {
      document.body.classList.remove("is-loading");
      return;
    }

    if (reducedMotion) {
      preloader.classList.add("is-done");
      document.body.classList.remove("is-loading");
      return;
    }

    requestAnimationFrame(function () {
      if (fill) fill.style.width = "100%";
    });

    setTimeout(function () {
      preloader.classList.add("is-done");
      document.body.classList.remove("is-loading");
    }, 700);
  }

  /* ========================================================================
     2. Live Dhaka Clock
     ======================================================================== */
  function updateDhakaClock() {
    var text = "Dhaka, BD";
    try {
      var now = new Date();
      var formatted = now.toLocaleTimeString("en-US", {
        timeZone: "Asia/Dhaka",
        hour: "numeric",
        minute: "2-digit",
        hour12: true
      });
      text = "Dhaka, BD · " + formatted;
    } catch (e) {
      text = "Dhaka, BD";
    }
    var navClock = document.getElementById("dhaka-clock");
    var footClock = document.getElementById("footer-clock");
    if (navClock) navClock.textContent = text;
    if (footClock) footClock.textContent = text;
  }

  /* ========================================================================
     3. Letter-by-Letter Masked Vertical Roll Links (.roll)
     ======================================================================== */
  function initRollLinks() {
    document.querySelectorAll(".nav-link.roll").forEach(function (link) {
      var text = link.textContent.trim();
      var charsHtml = Array.from(text)
        .map(function (ch, idx) {
          var safe = ch === " " ? "&nbsp;" : escapeHtml(ch);
          return (
            '<span class="roll-char" style="--i:' +
            idx +
            '">' +
            '<span class="roll-orig">' +
            safe +
            "</span>" +
            '<span class="roll-clone" aria-hidden="true">' +
            safe +
            "</span>" +
            "</span>"
          );
        })
        .join("");
      link.setAttribute("aria-label", text);
      link.innerHTML = charsHtml;
    });
  }

  /* ========================================================================
     4. Hydrate Sections from PORTFOLIO_DATA
     ======================================================================== */
  function renderHero() {
    var introEl = document.getElementById("hero-intro");
    if (introEl) introEl.textContent = data.profile.heroIntro;
  }

  function renderAbout() {
    var paraEl = document.getElementById("about-paragraphs");
    if (paraEl) {
      paraEl.innerHTML = data.about.paragraphs
        .map(function (p) {
          return "<p>" + escapeHtml(p) + "</p>";
        })
        .join("");
    }

    var interestsEl = document.getElementById("about-interests");
    if (interestsEl) {
      interestsEl.innerHTML = data.about.interests
        .map(function (item) {
          return '<li class="chip-item">' + escapeHtml(item) + "</li>";
        })
        .join("");
    }

    var factsEl = document.getElementById("about-facts");
    if (factsEl) {
      factsEl.innerHTML = data.about.facts
        .map(function (fact) {
          return [
            '<div class="fact-card">',
            '  <span class="fact-label">' + escapeHtml(fact.label) + "</span>",
            '  <div class="fact-value">' + escapeHtml(fact.value) + "</div>",
            "</div>"
          ].join("");
        })
        .join("");
    }
  }

  function renderSkills() {
    var track = document.getElementById("skills-marquee-track");
    if (track) {
      var cells = data.skills.marqueeItems
        .map(function (item) {
          return '<div class="marquee-cell">' + escapeHtml(item) + "</div>";
        })
        .join("");
      track.innerHTML = cells + cells; // Seamless loop
    }

    var acc = document.getElementById("skills-accordion");
    if (!acc) return;

    acc.innerHTML = data.skills.categories
      .map(function (cat, idx) {
        var isOpen = idx === 0;
        var pillsHtml = cat.items
          .map(function (item) {
            return '<span class="acc-pill">' + escapeHtml(item) + "</span>";
          })
          .join("");

        return [
          '<div class="acc-row' +
            (isOpen ? " is-open" : "") +
            '" data-acc-id="' +
            escapeHtml(cat.id) +
            '">',
          '  <button class="acc-trigger" type="button" aria-expanded="' +
            (isOpen ? "true" : "false") +
            '">',
          '    <span class="acc-num">' + escapeHtml(cat.number) + "</span>",
          '    <span class="acc-title">' + escapeHtml(cat.title) + "</span>",
          '    <span class="acc-badge">' + escapeHtml(cat.badge) + "</span>",
          '    <span class="acc-plus" aria-hidden="true">+</span>',
          "  </button>",
          '  <div class="acc-panel">',
          '    <div class="acc-panel-inner">',
          '      <p class="acc-summary">' + escapeHtml(cat.summary) + "</p>",
          '      <div class="acc-pills">' + pillsHtml + "</div>",
          "    </div>",
          "  </div>",
          "</div>"
        ].join("");
      })
      .join("");

    acc.addEventListener("click", function (e) {
      var trigger = e.target.closest(".acc-trigger");
      if (!trigger) return;
      var row = trigger.closest(".acc-row");
      var wasOpen = row.classList.contains("is-open");

      acc.querySelectorAll(".acc-row").forEach(function (r) {
        r.classList.remove("is-open");
        var btn = r.querySelector(".acc-trigger");
        if (btn) btn.setAttribute("aria-expanded", "false");
      });

      if (!wasOpen) {
        row.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  }

  var currentFilter = "all";

  function renderProjects(filterKey) {
    var grid = document.getElementById("projects-grid");
    if (!grid) return;

    var filtered =
      filterKey === "all"
        ? data.projects
        : data.projects.filter(function (p) {
            return p.filterGroup === filterKey;
          });

    grid.innerHTML = filtered
      .map(function (project) {
        var tagsHtml = project.tags
          .map(function (t) {
            return '<span class="tag-pill">' + escapeHtml(t) + "</span>";
          })
          .join("");

        return [
          '<article class="proj-card" data-project-id="' +
            escapeHtml(project.id) +
            '">',
          '  <div class="proj-thumb" data-open-modal="' +
            escapeHtml(project.id) +
            '">',
          '    <span class="proj-index">' + escapeHtml(project.index) + "</span>",
          '    <img class="proj-img" src="' +
            escapeHtml(project.image) +
            '" alt="' +
            escapeHtml(project.imageAlt || project.title) +
            '" loading="lazy" />',
          "  </div>",
          "  <div>",
          '    <span class="proj-cat">' + escapeHtml(project.category) + "</span>",
          '    <h3 class="proj-title">' + escapeHtml(project.title) + "</h3>",
          '    <p class="proj-desc">' + escapeHtml(project.description) + "</p>",
          '    <div class="tag-row">' + tagsHtml + "</div>",
          "  </div>",
          '  <div class="proj-actions">',
          '    <a class="link-inline" href="' +
            escapeHtml(project.githubUrl) +
            '" target="_blank" rel="noopener noreferrer">',
          "      <span>View on GitHub</span>",
          '      <span aria-hidden="true">↗</span>',
          "    </a>",
          '    <button class="btn-case-detail" type="button" data-open-modal="' +
            escapeHtml(project.id) +
            '">Case Details</button>',
          "  </div>",
          "</article>"
        ].join("");
      })
      .join("");

    attachProjectInteractions();
  }

  function attachProjectInteractions() {
    var caseCursor = document.getElementById("case-cursor");
    var cards = document.querySelectorAll(".proj-card");

    cards.forEach(function (card) {
      var thumb = card.querySelector(".proj-thumb");

      card.addEventListener("mouseleave", function () {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });

      if (finePointer && !reducedMotion) {
        card.addEventListener("mousemove", function (e) {
          var rect = card.getBoundingClientRect();
          var px = (e.clientX - rect.left) / rect.width - 0.5;
          var py = (e.clientY - rect.top) / rect.height - 0.5;
          card.style.setProperty("--rx", (-py * 4.2).toFixed(2) + "deg");
          card.style.setProperty("--ry", (px * 4.8).toFixed(2) + "deg");
        });

        if (thumb && caseCursor) {
          thumb.addEventListener("mouseenter", function () {
            caseCursor.classList.add("is-active");
          });
          thumb.addEventListener("mouseleave", function () {
            caseCursor.classList.remove("is-active");
          });
          thumb.addEventListener("mousemove", function (e) {
            caseCursor.style.left = e.clientX + "px";
            caseCursor.style.top = e.clientY + "px";
          });
        }
      }
    });
  }

  function setupFilters() {
    var buttons = document.querySelectorAll(".filter-pill");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var next = btn.getAttribute("data-filter") || "all";
        if (next === currentFilter) return;
        currentFilter = next;
        buttons.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", active ? "true" : "false");
        });
        renderProjects(currentFilter);
      });
    });
  }

  function renderCareer() {
    var stepsEl = document.getElementById("career-steps");
    if (!stepsEl) return;

    stepsEl.innerHTML = data.career.milestones
      .map(function (m, idx) {
        var bulletsHtml = m.items
          .map(function (item) {
            return "<li>" + escapeHtml(item) + "</li>";
          })
          .join("");

        return [
          '<article class="career-step rv-up' +
            (idx === 0 ? " on" : "") +
            '">',
          '  <div class="step-num">' + escapeHtml(m.number) + "</div>",
          '  <div class="step-card">',
          '    <div class="step-card-top">',
          '      <span class="step-timeline">' +
            escapeHtml(m.timeline) +
            "</span>",
          '      <span class="status-badge status-badge--' +
            escapeHtml(m.statusTone) +
            '">' +
            escapeHtml(m.status) +
            "</span>",
          "    </div>",
          '    <h3 class="step-title">' + escapeHtml(m.title) + "</h3>",
          '    <ul class="step-bullets">' + bulletsHtml + "</ul>",
          "  </div>",
          "</article>"
        ].join("");
      })
      .join("");
  }

  /* ========================================================================
     5. Scroll Controller (Morphing Nav + Color Shifts + Career Progress)
     ======================================================================== */
  function syncLiquidTone() {
    if (!window.LiquidBackground) return;
    var root = document.documentElement;
    var isDarkTone =
      root.classList.contains("night") ||
      root.classList.contains("bg-deep");
    window.LiquidBackground.setTone(isDarkTone ? "dark" : "light");
  }

  function setupScrollEffects() {
    var topNav = document.getElementById("top-nav");
    var scrollBar = document.getElementById("scroll-progress-bar");
    var aboutSec = document.getElementById("about");
    var skillsSec = document.getElementById("skills");
    var careerStepsEl = document.getElementById("career-steps");
    var careerStepNodes = document.querySelectorAll(".career-step");
    var navLinks = document.querySelectorAll(".nav-link");
    var sections = document.querySelectorAll("main section[id]");

    var ticking = false;

    function onScrollFrame() {
      ticking = false;
      var sy = window.scrollY || window.pageYOffset;
      var vh = window.innerHeight || 800;
      var root = document.documentElement;

      // Top horizontal scroll progress bar
      if (scrollBar) {
        var maxScroll = Math.max(1, root.scrollHeight - vh);
        var ratio = Math.max(0, Math.min(1, sy / maxScroll));
        scrollBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
      }

      // Morph sticky nav into floating centered dark pill
      if (topNav) {
        topNav.classList.toggle("scrolled", sy > 40);
      }

      // Scroll-reactive page background color shifts
      var deepActive = false;
      var sageActive = false;
      if (aboutSec) {
        var rAbout = aboutSec.getBoundingClientRect();
        deepActive = rAbout.top < vh * 0.58 && rAbout.bottom > vh * 0.3;
      }
      if (!deepActive && skillsSec) {
        var rSkills = skillsSec.getBoundingClientRect();
        sageActive = rSkills.top < vh * 0.58 && rSkills.bottom > vh * 0.3;
      }

      root.classList.toggle("bg-deep", deepActive);
      root.classList.toggle("bg-sage", sageActive);
      syncLiquidTone();

      // Career progress track & hollow-to-filled numerals
      if (careerStepsEl && careerStepNodes.length > 0) {
        var cr = careerStepsEl.getBoundingClientRect();
        var rawProg = (vh * 0.65 - cr.top) / Math.max(1, cr.height);
        var pct = Math.max(0, Math.min(1, rawProg)) * 100;
        careerStepsEl.style.setProperty("--progress", pct.toFixed(1) + "%");

        careerStepNodes.forEach(function (step, idx) {
          var sr = step.getBoundingClientRect();
          var active = idx === 0 || sr.top < vh * 0.68;
          step.classList.toggle("on", active);
        });
      }

      // Active navigation link scroll-spy
      var activeId = "home";
      sections.forEach(function (sec) {
        var rect = sec.getBoundingClientRect();
        if (rect.top <= vh * 0.42) {
          activeId = sec.getAttribute("id");
        }
      });
      navLinks.forEach(function (link) {
        link.classList.toggle(
          "is-active",
          link.getAttribute("href") === "#" + activeId
        );
      });
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(onScrollFrame);
        }
      },
      { passive: true }
    );

    onScrollFrame();

    // IntersectionObserver for reveal animations
    var targets = document.querySelectorAll(
      ".rv-up, .rv-line, .rv-media, .sec-head"
    );
    if ("IntersectionObserver" in window && !reducedMotion) {
      var obs = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
      );
      targets.forEach(function (el) {
        if (!el.classList.contains("is-in")) {
          obs.observe(el);
        }
      });
    } else {
      targets.forEach(function (el) {
        el.classList.add("is-in");
      });
    }
  }

  /* ========================================================================
     6. Magnetic Radial-Fill Pill Buttons & Spinning Patch
     ======================================================================== */
  function setupMagneticButtons() {
    if (!finePointer || reducedMotion) return;

    document.querySelectorAll(".btn-cb").forEach(function (btn) {
      btn.addEventListener("mousemove", function (e) {
        var rect = btn.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        btn.style.setProperty("--x", x + "px");
        btn.style.setProperty("--y", y + "px");

        if (btn.classList.contains("magnetic-btn")) {
          var mx = (x - rect.width / 2) * 0.14;
          var my = (y - rect.height / 2) * 0.2;
          btn.style.setProperty("--mx", mx.toFixed(1) + "px");
          btn.style.setProperty("--my", my.toFixed(1) + "px");
        }
      });

      btn.addEventListener("mouseleave", function () {
        btn.style.setProperty("--mx", "0px");
        btn.style.setProperty("--my", "0px");
      });
    });
  }

  /* ========================================================================
     7. Project Case Study Modal
     ======================================================================== */
  var modalEl = document.getElementById("project-modal");
  var lastFocusedEl = null;

  function openProjectModal(projectId) {
    if (!modalEl) return;
    var project = data.projects.find(function (p) {
      return p.id === projectId;
    });
    if (!project) return;

    lastFocusedEl = document.activeElement;
    document.getElementById("modal-category").textContent =
      project.index + " · " + project.category;
    document.getElementById("modal-title").textContent = project.title;
    document.getElementById("modal-subtitle").textContent = project.subtitle;
    document.getElementById("modal-summary").textContent =
      project.extendedSummary;

    document.getElementById("modal-tags").innerHTML = project.tags
      .map(function (t) {
        return '<span class="tag-pill">' + escapeHtml(t) + "</span>";
      })
      .join("");

    document.getElementById("modal-highlights").innerHTML = project.highlights
      .map(function (h) {
        return "<li>" + escapeHtml(h) + "</li>";
      })
      .join("");

    document
      .getElementById("modal-github-link")
      .setAttribute("href", project.githubUrl);

    modalEl.hidden = false;
    requestAnimationFrame(function () {
      modalEl.classList.add("is-open");
    });
    document.body.classList.add("modal-open");
    document.getElementById("modal-close-btn").focus();
  }

  function closeProjectModal() {
    if (!modalEl || modalEl.hidden) return;
    modalEl.classList.remove("is-open");
    document.body.classList.remove("modal-open");
    setTimeout(function () {
      modalEl.hidden = true;
      if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
        lastFocusedEl.focus();
      }
    }, 220);
  }

  function setupModal() {
    var grid = document.getElementById("projects-grid");
    if (grid) {
      grid.addEventListener("click", function (e) {
        var trigger = e.target.closest("[data-open-modal]");
        if (trigger) {
          openProjectModal(trigger.getAttribute("data-open-modal"));
        }
      });
    }

    var closeBtn = document.getElementById("modal-close-btn");
    var dismissBtn = document.getElementById("modal-dismiss-btn");
    if (closeBtn) closeBtn.addEventListener("click", closeProjectModal);
    if (dismissBtn) dismissBtn.addEventListener("click", closeProjectModal);

    if (modalEl) {
      modalEl.addEventListener("click", function (e) {
        if (e.target === modalEl) closeProjectModal();
      });
    }

    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeProjectModal();
        closeMobileDrawer();
      }
    });
  }

  /* ========================================================================
     8. Day / Night Theme Toggle, Mobile Drawer & Copy Email Toast
     ======================================================================== */
  function setupThemeToggle() {
    var btn = document.getElementById("theme-toggle");
    var label = document.getElementById("theme-label");
    if (!btn) return;

    function refreshLabel() {
      var isNight = document.documentElement.classList.contains("night");
      if (label) label.textContent = isNight ? "Day" : "Night";
    }
    refreshLabel();

    btn.addEventListener("click", function () {
      var isNight = document.documentElement.classList.toggle("night");
      refreshLabel();
      try {
        localStorage.setItem("tanzil-night", isNight ? "1" : "0");
      } catch (e) {}
      syncLiquidTone();
      if (window.LiquidBackground) {
        window.LiquidBackground.pulse(0.84, 0.9);
      }
    });
  }

  var drawerEl = document.getElementById("mobile-drawer");
  var menuOpenBtn = document.getElementById("mobile-menu-open");
  var menuCloseBtn = document.getElementById("mobile-menu-close");

  function openMobileDrawer() {
    if (!drawerEl) return;
    drawerEl.classList.add("is-open");
    document.body.classList.add("menu-open");
    if (menuOpenBtn) menuOpenBtn.setAttribute("aria-expanded", "true");
  }

  function closeMobileDrawer() {
    if (!drawerEl) return;
    drawerEl.classList.remove("is-open");
    document.body.classList.remove("menu-open");
    if (menuOpenBtn) menuOpenBtn.setAttribute("aria-expanded", "false");
  }

  function setupMobileDrawer() {
    if (menuOpenBtn) menuOpenBtn.addEventListener("click", openMobileDrawer);
    if (menuCloseBtn) menuCloseBtn.addEventListener("click", closeMobileDrawer);
    if (drawerEl) {
      drawerEl.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", closeMobileDrawer);
      });
    }
  }

  var toastTimer = null;
  function showToast(msg) {
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  function setupCopyEmail() {
    var btn = document.getElementById("copy-email-btn");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var email = btn.getAttribute("data-email") || data.profile.email;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(email)
          .then(function () {
            showToast("Copied " + email);
          })
          .catch(function () {
            showToast("Email: " + email);
          });
      } else {
        showToast("Email: " + email);
      }
    });
  }

  /* ========================================================================
     Initialize
     ======================================================================== */
  window.addEventListener("DOMContentLoaded", function () {
    initRollLinks();
    renderHero();
    renderAbout();
    renderSkills();
    renderProjects("all");
    renderCareer();
    setupFilters();
    setupModal();
    setupThemeToggle();
    setupMobileDrawer();
    setupMagneticButtons();
    setupCopyEmail();
    setupScrollEffects();
    updateDhakaClock();
    setInterval(updateDhakaClock, 30000);
    runPreloader();
  });
})();
