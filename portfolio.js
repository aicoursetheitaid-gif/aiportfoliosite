(function () {
  "use strict";

  const navbarShell = document.getElementById("navbar-shell");
  const navMenu = document.getElementById("nav-menu");
  const navIndicator = document.getElementById("nav-indicator");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const menuToggle = document.getElementById("menu-toggle");
  const scrollProgress = document.getElementById("scroll-progress");

  function moveIndicator(targetLink) {
    if (!navIndicator || !targetLink || window.innerWidth <= 900) return;

    const menuRect = navMenu.getBoundingClientRect();
    const linkRect = targetLink.getBoundingClientRect();
    const offsetX = linkRect.left - menuRect.left;

    navIndicator.style.width = linkRect.width + "px";
    navIndicator.style.transform = "translateX(" + offsetX + "px)";
    navIndicator.classList.add("is-ready");
  }

  function setActiveLink(activeLink) {
    if (!activeLink) return;

    navLinks.forEach(function (link) {
      const isActive = link === activeLink;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    moveIndicator(activeLink);
  }

  function closeMobileMenu() {
    if (!navMenu || !menuToggle) return;
    navMenu.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  }

  function getActiveLink() {
    return navLinks.find(function (link) {
      return link.classList.contains("is-active");
    });
  }

  // Click, hover, and keyboard navigation
  navLinks.forEach(function (link, index) {
    link.addEventListener("mouseenter", function () {
      if (navMenu) {
        navMenu.classList.add("is-hovering");
      }
      moveIndicator(link);
    });

    link.addEventListener("focus", function () {
      if (navMenu) {
        navMenu.classList.add("is-hovering");
      }
      moveIndicator(link);
    });

    link.addEventListener("click", function () {
      setActiveLink(link);
      closeMobileMenu();
    });

    link.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        navLinks[(index + 1) % navLinks.length].focus();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        navLinks[(index - 1 + navLinks.length) % navLinks.length].focus();
      }
    });
  });

  if (navMenu) {
    navMenu.addEventListener("mouseleave", function () {
      navMenu.classList.remove("is-hovering");
      const currentActive = getActiveLink();
      if (currentActive) {
        moveIndicator(currentActive);
      }
    });

    navMenu.addEventListener("focusout", function (event) {
      if (!navMenu.contains(event.relatedTarget)) {
        navMenu.classList.remove("is-hovering");
        const currentActive = getActiveLink();
        if (currentActive) {
          moveIndicator(currentActive);
        }
      }
    });
  }

  // Mobile menu toggle
  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", function () {
      const isOpen = navMenu.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("click", function (event) {
      if (!navbarShell.contains(event.target)) {
        closeMobileMenu();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeMobileMenu();
      }
    });
  }

  // Scroll-aware navbar state and progress bar (activates automatically when sections are added)
  function handleScroll() {
    if (navbarShell) {
      navbarShell.classList.toggle("is-scrolled", window.scrollY > 24);
    }

    if (scrollProgress) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;
      scrollProgress.style.transform = "scaleX(" + ratio + ")";
    }
  }

  window.addEventListener("scroll", handleScroll, { passive: true });

  // Auto-detect matching sections (#home, #about, #services, #contact, #blog) whenever added
  const targetSections = navLinks
    .map(function (link) {
      const selector = link.getAttribute("href");
      return selector && selector.startsWith("#") ? document.querySelector(selector) : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && targetSections.length > 0) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          const matchingLink = navLinks.find(function (link) {
            return link.getAttribute("href") === "#" + id;
          });
          if (matchingLink) {
            setActiveLink(matchingLink);
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0
      }
    );

    targetSections.forEach(function (section) {
      observer.observe(section);
    });
  }

  // Keep sliding indicator aligned on resize
  window.addEventListener("resize", function () {
    const currentActive = navLinks.find(function (link) {
      return link.classList.contains("is-active");
    });
    if (currentActive) {
      moveIndicator(currentActive);
    }
  });

  // Initial sync
  handleScroll();
  const initialActive = navLinks.find(function (link) {
    return link.classList.contains("is-active");
  });
  if (initialActive) {
    moveIndicator(initialActive);
  }

  // ==========================================================================
  // Hero Section — GSAP + ScrollTrigger Split Name & Bottom Designation Reveal
  // ==========================================================================
  const hero = document.querySelector(".hero");
  const heroTitle = document.getElementById("hero-title");
  const heroChars = Array.from(document.querySelectorAll(".hero-char"));
  const wordLeft = document.getElementById("hero-word-left");
  const wordRight = document.getElementById("hero-word-right");
  const scrollCue = document.getElementById("hero-scroll-cue");
  const revealItems = Array.from(document.querySelectorAll(".hero-reveal-item"));

  if (hero) {
    function syncHeroNavOffset() {
      if (!navbarShell) return;
      hero.style.setProperty("--hero-nav-offset", navbarShell.offsetHeight + "px");
    }

    syncHeroNavOffset();
    window.addEventListener("resize", syncHeroNavOffset);

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hasGsap =
      typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";

    if (hasGsap && !prefersReducedMotion && wordLeft && wordRight && revealItems.length > 0) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      hero.classList.add("hero--gsap-ready");

      // Hover Wave Animation on Name: letters bounce up & down one-by-one, settle back on mouseleave
      let nameHoverTween = null;

      function resetNameChars() {
        if (nameHoverTween) {
          nameHoverTween.kill();
          nameHoverTween = null;
        }
        if (heroChars.length > 0) {
          window.gsap.to(heroChars, {
            y: 0,
            duration: 0.45,
            ease: "power3.out",
            overwrite: "auto"
          });
        }
      }

      if (heroTitle && heroChars.length > 0) {
        heroTitle.addEventListener("mouseenter", function () {
          if (hero.classList.contains("hero--details-active")) return;

          if (nameHoverTween) {
            nameHoverTween.kill();
          }
          window.gsap.killTweensOf(heroChars);

          nameHoverTween = window.gsap.timeline();
          heroChars.forEach(function (charEl, index) {
            const charTl = window.gsap.timeline({ repeat: -1 });
            charTl
              .to(charEl, { y: -20, duration: 0.3, ease: "sine.out" })
              .to(charEl, { y: 12, duration: 0.45, ease: "sine.inOut" })
              .to(charEl, { y: 0, duration: 0.3, ease: "sine.in" });
            nameHoverTween.add(charTl, index * 0.065);
          });
        });

        heroTitle.addEventListener("mouseleave", resetNameChars);
      }

      // Hide designations below the fold initially; they rise up on scroll
      window.gsap.set(revealItems, {
        y: 72,
        opacity: 0
      });

      const heroTl = window.gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "+=140%",
          pin: true,
          scrub: 0.85,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: function (self) {
            hero.classList.toggle("hero--details-active", self.progress > 0.25);
            if (self.progress > 0.05 && nameHoverTween) {
              resetNameChars();
            }
          }
        }
      });

      // Fade out scroll cue as soon as user starts scrolling
      if (scrollCue) {
        heroTl.to(
          scrollCue,
          {
            opacity: 0,
            y: 16,
            duration: 0.22,
            ease: "power2.out"
          },
          0
        );
      }

      // Split name: Left word glides left, Right word glides right
      heroTl.to(
        wordLeft,
        {
          x: function () {
            return -Math.round(window.innerWidth * 0.55);
          },
          opacity: 0,
          duration: 0.65,
          ease: "power3.inOut"
        },
        0
      );

      heroTl.to(
        wordRight,
        {
          x: function () {
            return Math.round(window.innerWidth * 0.55);
          },
          opacity: 0,
          duration: 0.65,
          ease: "power3.inOut"
        },
        0
      );

      // Rise designations and info cleanly from bottom
      heroTl.to(
        revealItems,
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.08,
          ease: "power3.out"
        },
        0.28
      );

      // Short hold so user can comfortably read designations before unpinning
      heroTl.to({}, { duration: 0.22 });

      window.addEventListener("resize", function () {
        window.ScrollTrigger.refresh();
      });
    }
  }

  // ==========================================================================
  // Interactive Focus Pill Detail Section Modal
  // ==========================================================================
  const focusLinks = Array.from(document.querySelectorAll(".hero-focus-link"));
  const focusModal = document.getElementById("focus-modal");
  const focusDialog = focusModal ? focusModal.querySelector(".focus-modal-dialog") : null;
  const focusPanels = Array.from(document.querySelectorAll(".focus-panel"));
  const focusTabs = Array.from(document.querySelectorAll(".focus-tab"));
  const focusClosers = Array.from(document.querySelectorAll("[data-focus-close]"));

  if (focusModal && focusPanels.length > 0) {
    let lastFocusedTrigger = null;

    function showFocusPanel(targetId) {
      focusPanels.forEach(function (panel) {
        const isMatch = panel.id === targetId;
        panel.hidden = !isMatch;
        const heading = panel.querySelector(".focus-panel-title");
        if (heading) {
          if (isMatch) {
            heading.id = "focus-modal-title";
          } else if (heading.id === "focus-modal-title") {
            heading.removeAttribute("id");
          }
        }
      });

      focusTabs.forEach(function (tab) {
        const isMatch = tab.getAttribute("data-focus-switch") === targetId;
        tab.classList.toggle("is-active", isMatch);
        tab.setAttribute("aria-selected", String(isMatch));
      });
    }

    function openFocusModal(targetId, trigger) {
      lastFocusedTrigger = trigger || null;
      showFocusPanel(targetId);
      focusModal.hidden = false;
      document.body.style.overflow = "hidden";
      if (focusDialog) {
        focusDialog.focus();
      }
    }

    function closeFocusModal() {
      if (focusModal.hidden) return;
      focusModal.hidden = true;
      document.body.style.overflow = "";
      if (lastFocusedTrigger) {
        lastFocusedTrigger.focus();
        lastFocusedTrigger = null;
      }
    }

    focusLinks.forEach(function (link) {
      link.addEventListener("click", function (event) {
        const targetId = link.getAttribute("data-focus-target");
        if (!targetId) return;
        event.preventDefault();
        openFocusModal(targetId, link);
      });
    });

    focusTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        const targetId = tab.getAttribute("data-focus-switch");
        if (targetId) {
          showFocusPanel(targetId);
        }
      });
    });

    focusClosers.forEach(function (el) {
      el.addEventListener("click", closeFocusModal);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !focusModal.hidden) {
        closeFocusModal();
      }
    });
  }

  // ==========================================================================
  // About Section — Scroll-Driven Sticky Card Stack (Vanilla JS Only)
  // ==========================================================================
  const aboutSection = document.getElementById("about");
  const aboutDeck = document.getElementById("about-deck");
  const aboutCards = Array.from(document.querySelectorAll(".about-card"));
  const aboutRoleTokens = Array.from(document.querySelectorAll(".about-role-token"));
  const aboutCounter = document.getElementById("about-counter");
  const aboutPrevBtn = document.getElementById("about-prev");
  const aboutNextBtn = document.getElementById("about-next");

  if (aboutSection && aboutDeck && aboutCards.length > 0) {
    const prefersReducedMotionAbout = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const totalCards = aboutCards.length;
    const maxCardIndex = totalCards - 1;

    function syncAboutNavOffset() {
      if (!navbarShell) return;
      aboutSection.style.setProperty("--about-nav-offset", navbarShell.offsetHeight + "px");
    }

    syncAboutNavOffset();
    window.addEventListener("resize", syncAboutNavOffset);

    if (!prefersReducedMotionAbout) {
      aboutSection.classList.add("about--interactive");

      let currentActiveIndex = 0;
      let dragOffsetX = 0;
      let isDraggingCard = false;
      let activeDragPointerId = null;
      let dragAxis = null;
      let dragStartX = 0;
      let dragStartY = 0;
      let springTimer = null;

      function getScrollRange() {
        const rect = aboutSection.getBoundingClientRect();
        const startY = rect.top + window.scrollY;
        const scrollable = Math.max(1, aboutSection.offsetHeight - window.innerHeight);
        return { startY: startY, scrollable: scrollable };
      }

      function getScrollProgress() {
        const range = getScrollRange();
        const raw = (window.scrollY - range.startY) / range.scrollable;
        return Math.min(1, Math.max(0, raw));
      }

      function scrollToCardIndex(targetIndex) {
        const clampedIndex = Math.min(maxCardIndex, Math.max(0, targetIndex));
        const range = getScrollRange();
        const targetY = Math.round(range.startY + (clampedIndex / maxCardIndex) * range.scrollable);
        window.scrollTo({ top: targetY, behavior: "smooth" });
      }

      function triggerTitleReveal(cardIndex) {
        const card = aboutCards[cardIndex];
        if (!card) return;
        const titleEl = card.querySelector(".about-card-title");
        if (!titleEl) return;

        titleEl.classList.remove("is-title-revealing");
        void titleEl.offsetWidth;
        titleEl.classList.add("is-title-revealing");
      }

      function updateMetaUI(activeIndex) {
        if (aboutCounter) {
          aboutCounter.textContent = activeIndex + 1 + " / " + totalCards;
        }

        aboutRoleTokens.forEach(function (token, idx) {
          token.classList.toggle("is-active", idx === activeIndex);
        });

        if (aboutPrevBtn) {
          aboutPrevBtn.disabled = activeIndex <= 0;
        }
        if (aboutNextBtn) {
          aboutNextBtn.disabled = activeIndex >= maxCardIndex;
        }
      }

      function renderCards() {
        const progress = getScrollProgress();
        const cardFloat = progress * maxCardIndex;
        const activeIndex = Math.min(maxCardIndex, Math.max(0, Math.round(cardFloat)));

        if (activeIndex !== currentActiveIndex) {
          currentActiveIndex = activeIndex;
          updateMetaUI(activeIndex);
          triggerTitleReveal(activeIndex);
        }

        const isCompact = window.innerWidth <= 520;
        const stepX = isCompact ? 10 : 14;
        const stepY = isCompact ? 10 : 14;
        const deckWidth = aboutDeck.offsetWidth || 320;
        const dragRatio = isDraggingCard ? dragOffsetX / deckWidth : 0;

        aboutCards.forEach(function (card, index) {
          const delta = index - cardFloat;
          card.style.zIndex = String(totalCards - index);

          if (delta < 0) {
            // Card sliding off to the left as scroll advances
            const exitAmount = Math.min(1, -delta);
            const dragPct = index === currentActiveIndex ? dragRatio * 100 : 0;
            const translateX = -exitAmount * 115 + dragPct;
            const opacity = Math.max(0, 1 - exitAmount * 1.15);
            card.style.transform = "translate3d(" + translateX.toFixed(2) + "%, 0, 0)";
            card.style.opacity = opacity.toFixed(3);
            card.style.pointerEvents = index === currentActiveIndex ? "auto" : "none";
          } else {
            // Front card (delta ~ 0) and peeking stacked cards behind (delta > 0)
            const depth = delta;
            let shiftX = depth * stepX;
            const shiftY = depth * stepY;
            const scale = Math.max(0.92, 1 - depth * 0.03);
            let opacity = depth <= 0.01 ? 1 : Math.max(0.4, 1 - depth * 0.28);

            // Apply live horizontal drag feedback directly to the active front card
            if (index === currentActiveIndex && dragOffsetX !== 0) {
              shiftX += dragOffsetX;
              opacity = Math.max(0.35, 1 - Math.abs(dragRatio) * 0.55);
            }

            card.style.transform =
              "translate3d(" + shiftX.toFixed(2) + "px, " + shiftY.toFixed(2) + "px, 0) scale(" + scale.toFixed(4) + ")";
            card.style.opacity = opacity.toFixed(3);
            card.style.pointerEvents = index === currentActiveIndex ? "auto" : "none";
          }
        });
      }

      // Passive scroll listener (single source of truth — never calls preventDefault)
      window.addEventListener("scroll", renderCards, { passive: true });
      window.addEventListener("resize", renderCards);

      // Button controls update scroll position directly
      if (aboutPrevBtn) {
        aboutPrevBtn.addEventListener("click", function () {
          scrollToCardIndex(currentActiveIndex - 1);
        });
      }

      if (aboutNextBtn) {
        aboutNextBtn.addEventListener("click", function () {
          scrollToCardIndex(currentActiveIndex + 1);
        });
      }

      // Keyboard ArrowLeft / ArrowRight when focused inside About section
      aboutSection.addEventListener("keydown", function (event) {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          scrollToCardIndex(currentActiveIndex + 1);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          scrollToCardIndex(currentActiveIndex - 1);
        }
      });

      // Pointer Events horizontal drag / swipe (touch-action: pan-y keeps vertical scroll free)
      function clearSpringClass() {
        if (springTimer) {
          window.clearTimeout(springTimer);
          springTimer = null;
        }
        aboutCards.forEach(function (card) {
          card.classList.remove("is-springing");
        });
      }

      aboutDeck.addEventListener("pointerdown", function (event) {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        clearSpringClass();
        activeDragPointerId = event.pointerId;
        dragStartX = event.clientX;
        dragStartY = event.clientY;
        dragOffsetX = 0;
        dragAxis = null;
        isDraggingCard = false;
      });

      aboutDeck.addEventListener("pointermove", function (event) {
        if (event.pointerId !== activeDragPointerId) return;

        const dx = event.clientX - dragStartX;
        const dy = event.clientY - dragStartY;

        if (dragAxis === null) {
          if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
          if (Math.abs(dx) > Math.abs(dy)) {
            dragAxis = "x";
            isDraggingCard = true;
            aboutDeck.classList.add("is-dragging");
            try {
              aboutDeck.setPointerCapture(activeDragPointerId);
            } catch (error) {
              // Ignore if capture is not supported
            }
          } else {
            // Vertical scroll intent: let the page scroll naturally
            dragAxis = "y";
            activeDragPointerId = null;
            return;
          }
        }

        if (dragAxis === "x" && isDraggingCard) {
          // Soft resistance at boundaries (first card dragging right, last card dragging left)
          const atStart = currentActiveIndex === 0 && dx > 0;
          const atEnd = currentActiveIndex === maxCardIndex && dx < 0;
          dragOffsetX = atStart || atEnd ? dx * 0.28 : dx;
          renderCards();
        }
      });

      function finishCardDrag(event) {
        if (event.pointerId !== activeDragPointerId) return;

        const wasDragging = isDraggingCard;
        const finalDx = dragOffsetX;

        isDraggingCard = false;
        dragAxis = null;
        activeDragPointerId = null;
        dragOffsetX = 0;
        aboutDeck.classList.remove("is-dragging");

        if (!wasDragging) return;

        const threshold = Math.min(80, Math.max(48, (aboutDeck.offsetWidth || 300) * 0.16));

        if (finalDx <= -threshold && currentActiveIndex < maxCardIndex) {
          renderCards();
          scrollToCardIndex(currentActiveIndex + 1);
        } else if (finalDx >= threshold && currentActiveIndex > 0) {
          renderCards();
          scrollToCardIndex(currentActiveIndex - 1);
        } else {
          // Small drag: smoothly spring card back to resting position
          const activeCard = aboutCards[currentActiveIndex];
          if (activeCard) {
            activeCard.classList.add("is-springing");
            renderCards();
            springTimer = window.setTimeout(function () {
              activeCard.classList.remove("is-springing");
              springTimer = null;
            }, 320);
          }
        }
      }

      aboutDeck.addEventListener("pointerup", finishCardDrag);
      aboutDeck.addEventListener("pointercancel", finishCardDrag);

      // Initial render sync
      updateMetaUI(0);
      renderCards();
    }
  }

  // ==========================================================================
  // Projects Category Filter
  // ==========================================================================
  const projectFilterBtns = Array.from(document.querySelectorAll("[data-project-filter]"));
  const projectCards = Array.from(document.querySelectorAll("[data-project-category]"));

  if (projectFilterBtns.length > 0 && projectCards.length > 0) {
    projectFilterBtns.forEach(function (button) {
      button.addEventListener("click", function () {
        const selected = button.getAttribute("data-project-filter");

        projectFilterBtns.forEach(function (btn) {
          const isMatch = btn === button;
          btn.classList.toggle("is-active", isMatch);
          btn.setAttribute("aria-pressed", String(isMatch));
        });

        projectCards.forEach(function (card) {
          const category = card.getAttribute("data-project-category");
          const show = selected === "all" || category === selected;
          card.classList.toggle("is-hidden", !show);
        });
      });
    });
  }

  // ==========================================================================
  // Blog Inline Note Toggle
  // ==========================================================================
  const blogToggles = Array.from(document.querySelectorAll(".blog-toggle"));

  blogToggles.forEach(function (button) {
    button.addEventListener("click", function () {
      const targetId = button.getAttribute("aria-controls");
      const note = targetId ? document.getElementById(targetId) : null;
      if (!note) return;

      const willOpen = note.hidden;
      note.hidden = !willOpen;
      button.setAttribute("aria-expanded", String(willOpen));
      button.textContent = willOpen ? "Close note" : "Read note";
    });
  });

  // ==========================================================================
  // Contact Email Copy & Form Validation
  // ==========================================================================
  const copyEmailBtn = document.getElementById("copy-email-btn");
  const contactEmailLink = document.getElementById("contact-email-link");

  if (copyEmailBtn && contactEmailLink) {
    copyEmailBtn.addEventListener("click", function () {
      const email = contactEmailLink.textContent.trim();

      function markCopied() {
        copyEmailBtn.textContent = "Copied";
        window.setTimeout(function () {
          copyEmailBtn.textContent = "Copy";
        }, 1800);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(markCopied).catch(function () {
          fallbackCopyText(email, markCopied);
        });
      } else {
        fallbackCopyText(email, markCopied);
      }
    });
  }

  function fallbackCopyText(text, onDone) {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.setAttribute("readonly", "");
    temp.style.position = "absolute";
    temp.style.left = "-9999px";
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand("copy");
      onDone();
    } catch (error) {
      // Ignore copy failure silently
    }
    document.body.removeChild(temp);
  }

  const contactForm = document.getElementById("contact-form");
  const contactStatus = document.getElementById("contact-status");

  if (contactForm && contactStatus) {
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();

      const nameField = document.getElementById("contact-name");
      const emailField = document.getElementById("contact-email");
      const topicField = document.getElementById("contact-topic");
      const msgField = document.getElementById("contact-message");

      const nameVal = nameField ? nameField.value.trim() : "";
      const emailVal = emailField ? emailField.value.trim() : "";
      const topicVal = topicField ? topicField.value : "Portfolio Inquiry";
      const msgVal = msgField ? msgField.value.trim() : "";
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      contactStatus.classList.remove("is-error");

      if (!nameVal) {
        contactStatus.textContent = "Please enter your name.";
        contactStatus.classList.add("is-error");
        if (nameField) nameField.focus();
        return;
      }

      if (!emailRegex.test(emailVal)) {
        contactStatus.textContent = "Please enter a valid email address.";
        contactStatus.classList.add("is-error");
        if (emailField) emailField.focus();
        return;
      }

      if (msgVal.length < 10) {
        contactStatus.textContent = "Please write a message of at least 10 characters.";
        contactStatus.classList.add("is-error");
        if (msgField) msgField.focus();
        return;
      }

      const recipient = contactEmailLink ? contactEmailLink.textContent.trim() : "";
      const subject = encodeURIComponent(topicVal + " — " + nameVal);
      const body = encodeURIComponent(
        "Name: " + nameVal + "\nEmail: " + emailVal + "\nTopic: " + topicVal + "\n\n" + msgVal
      );

      contactStatus.textContent = "Message ready. Opening your email client...";
      contactForm.reset();

      if (recipient) {
        window.location.href = "mailto:" + recipient + "?subject=" + subject + "&body=" + body;
      }
    });
  }

  // Dynamic Footer Year
  const footerYear = document.getElementById("footer-year");
  if (footerYear) {
    footerYear.textContent = String(new Date().getFullYear());
  }
})();
