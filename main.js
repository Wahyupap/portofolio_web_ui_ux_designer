(function () {
  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // =====================================================================
  // 1. Mobile Navigation Drawer
  // =====================================================================
  const menuBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-nav-drawer");
  const menuIconOpen = document.getElementById("menu-icon-open");
  const menuIconClose = document.getElementById("menu-icon-close");

  function setMobileMenuState(isOpen) {
    if (!menuBtn || !mobileDrawer) return;
    mobileDrawer.classList.toggle("is-hidden", !isOpen);
    menuBtn.setAttribute("aria-expanded", String(isOpen));
    menuBtn.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu",
    );
    if (menuIconOpen) menuIconOpen.classList.toggle("is-hidden", isOpen);
    if (menuIconClose) menuIconClose.classList.toggle("is-hidden", !isOpen);
  }

  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener("click", function () {
      const isOpen = mobileDrawer.classList.contains("is-hidden");
      setMobileMenuState(isOpen);
    });

    document
      .querySelectorAll(".mobile-nav-link, .mobile-nav-cta")
      .forEach(function (link) {
        link.addEventListener("click", function () {
          setMobileMenuState(false);
        });
      });
  }

  // =====================================================================
  // 2. Subtle Hero Sky Parallax (respects prefers-reduced-motion)
  // =====================================================================
  const heroBg = document.getElementById("hero-parallax-bg");
  if (heroBg && !prefersReducedMotion) {
    let rafId = 0;
    window.addEventListener(
      "scroll",
      function () {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(function () {
          const offset = Math.min(window.scrollY * 0.14, 56);
          heroBg.style.transform = "scale(1.05) translateY(" + offset + "px)";
        });
      },
      { passive: true },
    );
  }

  // =====================================================================
  // 3. Project Category Filtering
  // =====================================================================
  const filterTabs = document.querySelectorAll(".filter-tab");
  const projectCards = document.querySelectorAll(".project-card");

  filterTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      const filter = tab.getAttribute("data-filter");

      filterTabs.forEach(function (otherTab) {
        const isActive = otherTab === tab;
        otherTab.setAttribute("aria-pressed", String(isActive));
        otherTab.classList.toggle("is-active", isActive);
      });

      projectCards.forEach(function (card) {
        const matches =
          filter === "all" || card.getAttribute("data-category") === filter;
        card.classList.toggle("is-hidden", !matches);
      });
    });
  });

  // =====================================================================
  // 4. Case Study Right-Side Drawer
  // =====================================================================
  const modal = document.getElementById("project-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalRole = document.getElementById("modal-role");
  const modalSummary = document.getElementById("modal-summary");
  const modalOutcome = document.getElementById("modal-outcome");
  const modalDeliverables = document.getElementById("modal-deliverables");
  const modalTools = document.getElementById("modal-tools");
  const modalImage = document.getElementById("modal-image");
  const closeModalBtn = document.getElementById("close-modal-btn");
  const modalDoneBtn = document.getElementById("modal-done-btn");
  let lastFocusedElement = null;

  function closeModal() {
    if (!modal || modal.classList.contains("is-hidden")) return;
    modal.classList.add("is-hidden");
    document.body.style.overflow = "";
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function openModalForCard(card) {
    if (!card || !modal) return;
    lastFocusedElement = document.activeElement;

    if (modalTitle)
      modalTitle.textContent = card.getAttribute("data-project-title") || "";
    if (modalRole)
      modalRole.textContent = card.getAttribute("data-project-role") || "";
    if (modalSummary)
      modalSummary.textContent =
        card.getAttribute("data-project-summary") || "";
    if (modalOutcome)
      modalOutcome.textContent =
        card.getAttribute("data-project-outcome") || "";
    if (modalDeliverables) {
      modalDeliverables.textContent =
        card.getAttribute("data-project-deliverables") || "";
    }
    if (modalTools)
      modalTools.textContent = card.getAttribute("data-project-tools") || "";
    if (modalImage) {
      const existingFallback =
        modalImage.parentElement?.querySelector(".image-fallback");
      if (existingFallback) existingFallback.remove();
      modalImage.dataset.fallbackApplied = "false";
      modalImage.src = card.getAttribute("data-project-image") || "";
      modalImage.alt = card.getAttribute("data-project-alt") || "";
      modalImage.setAttribute(
        "data-fallback-title",
        card.getAttribute("data-project-title") || "",
      );
      modalImage.classList.remove("is-hidden");
    }

    modal.classList.remove("is-hidden");
    document.body.style.overflow = "hidden";
    if (closeModalBtn) closeModalBtn.focus();
  }

  document
    .querySelectorAll(".open-project-trigger")
    .forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        const card = trigger.closest(".project-card");
        openModalForCard(card);
      });
    });

  if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
  if (modalDoneBtn) modalDoneBtn.addEventListener("click", closeModal);

  if (modal) {
    // Click on the dark backdrop (outside the sidebar) closes the drawer
    modal.addEventListener("click", function (event) {
      if (event.target === modal) closeModal();
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeModal();
    }
  });

  // =====================================================================
  // 5. Contact Form Validation & Accessible Status Feedback
  // =====================================================================
  const contactForm = document.getElementById("contact-form");
  const formFeedback = document.getElementById("form-feedback");
  const nameInput = document.getElementById("contact-name");
  const emailInput = document.getElementById("contact-email");
  const messageInput = document.getElementById("contact-message");

  function renderFeedback(type, text) {
    if (!formFeedback) return;
    formFeedback.className =
      "form-feedback " + (type === "error" ? "is-error" : "is-success");
    formFeedback.textContent = "";

    const svgNS = "http://www.w3.org/2000/svg";
    const icon = document.createElementNS(svgNS, "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("fill", "none");
    icon.setAttribute("stroke", "currentColor");
    icon.setAttribute("stroke-width", "2");
    icon.setAttribute("stroke-linecap", "round");
    icon.setAttribute("stroke-linejoin", "round");
    icon.setAttribute("aria-hidden", "true");
    icon.classList.add("icon-sm");

    if (type === "error") {
      const circle = document.createElementNS(svgNS, "circle");
      circle.setAttribute("cx", "12");
      circle.setAttribute("cy", "12");
      circle.setAttribute("r", "10");
      const line1 = document.createElementNS(svgNS, "line");
      line1.setAttribute("x1", "12");
      line1.setAttribute("y1", "8");
      line1.setAttribute("x2", "12");
      line1.setAttribute("y2", "12");
      const line2 = document.createElementNS(svgNS, "line");
      line2.setAttribute("x1", "12");
      line2.setAttribute("y1", "16");
      line2.setAttribute("x2", "12.01");
      line2.setAttribute("y2", "16");
      icon.append(circle, line1, line2);
    } else {
      const path1 = document.createElementNS(svgNS, "path");
      path1.setAttribute("d", "M22 11.08V12a10 10 0 1 1-5.93-9.14");
      const path2 = document.createElementNS(svgNS, "polyline");
      path2.setAttribute("points", "22 4 12 14.01 9 11.01");
      icon.append(path1, path2);
    }

    const span = document.createElement("span");
    span.textContent = text;
    formFeedback.append(icon, span);
  }

  if (contactForm && nameInput && emailInput && messageInput) {
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const message = messageInput.value.trim();
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!name || !emailPattern.test(email) || !message) {
        renderFeedback(
          "error",
          "Please complete your name, a valid email, and a short message.",
        );
        return;
      }

      renderFeedback(
        "success",
        "Thank you, " + name + " — your message is on its way!",
      );
      contactForm.reset();
    });
  }

  // =====================================================================
  // 6. Back to Top Smooth Scroll
  // =====================================================================
  const backToTopBtn = document.getElementById("back-to-top-btn");
  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", function () {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  }

  // =====================================================================
  // 7. Resilient Image Fallback
  // =====================================================================
  document.querySelectorAll("img").forEach(function (img) {
    img.addEventListener("error", function () {
      if (img.dataset.fallbackApplied === "true") return;
      img.dataset.fallbackApplied = "true";

      const parent = img.parentElement;
      if (!parent) return;

      const fallback = document.createElement("div");
      fallback.className = "image-fallback";
      fallback.setAttribute("role", "img");
      fallback.setAttribute(
        "aria-label",
        img.alt || img.dataset.fallbackTitle || "Portfolio visual",
      );

      const titleText = img.dataset.fallbackTitle;
      if (titleText) {
        const label = document.createElement("span");
        label.className = "image-fallback-title";
        label.textContent = titleText;
        fallback.appendChild(label);
      }

      img.classList.add("is-hidden");
      parent.appendChild(fallback);
    });
  });
})();
