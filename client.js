(() => {
  const SECTION_LABELS = {
    home: "Home",
    dashboard: "Dashboard",
    skillpath: "SkillPath AI",
    arena: "Practice Problems",
    "arena-contests": "Contests",
    "arena-playground": "Coding Playground",
    "arena-ai-interview": "AI Mock Interview",
    opportunities: "Opportunities",
    teamforge: "TeamForge",
    progress: "My Progress",
    saved: "Saved",
    notifications: "Notifications",
    settings: "Settings",
    profile: "Profile",
  };

  const PUBLIC_SECTIONS = new Set(["home"]);
  const DASH_PANELS = new Set([
    "dashboard",
    "skillpath",
    "arena",
    "arena-contests",
    "arena-playground",
    "arena-ai-interview",
    "opportunities",
    "teamforge",
    "progress",
    "saved",
    "notifications",
    "settings",
    "profile",
  ]);
  const ARENA_SUBVIEWS = new Set([
    "arena",
    "arena-contests",
    "arena-playground",
    "arena-ai-interview",
  ]);
  const ROUTE_TO_VIEW = {
    "/": "home",
    "/login": "login",
    "/dashboard": "dashboard",
    "/skillpath": "skillpath",
    "/coding-arena": "arena",
    "/coding-arena/practice": "arena",
    "/coding-arena/contests": "arena-contests",
    "/coding-arena/playground": "arena-playground",
    "/coding-arena/ai-interview": "arena-ai-interview",
    "/opportunities": "opportunities",
    "/teamforge": "teamforge",
    "/progress": "progress",
    "/saved": "saved",
    "/notifications": "notifications",
    "/settings": "settings",
    "/profile": "profile",
  };
  const VIEW_TO_ROUTE = {
    home: "/",
    login: "/login",
    dashboard: "/dashboard",
    skillpath: "/skillpath",
    arena: "/coding-arena/practice",
    "arena-contests": "/coding-arena/contests",
    "arena-playground": "/coding-arena/playground",
    "arena-ai-interview": "/coding-arena/ai-interview",
    opportunities: "/opportunities",
    teamforge: "/teamforge",
    progress: "/progress",
    saved: "/saved",
    notifications: "/notifications",
    settings: "/settings",
    profile: "/profile",
  };
  const LAST_VIEW_KEY = "devprep-last-view";
  const TF_TAB_KEY = "devprep-tf-tab";
  const OPP_TAB_KEY = "devprep-opp-tab";
  const ARENA_MODE_KEY = "devprep-arena-mode";

  const state = {
    isFreeUnlocked: false,
    user: null,
    currentView: "home",
    pendingSection: null,
  };

  const appShell = document.getElementById("app-shell");
  const dashShell = document.getElementById("dash-shell");

  // DOM Elements
  const views = {
    home: document.getElementById("view-home"),
    login: document.getElementById("view-login"),
    skillpath: document.getElementById("view-skillpath"),
    arena: document.getElementById("view-arena"),
    "arena-contests": document.getElementById("view-arena-contests"),
    "arena-playground": document.getElementById("view-arena-playground"),
    "arena-ai-interview": document.getElementById("view-arena-ai-interview"),
    opportunities: document.getElementById("view-opportunities"),
    teamforge: document.getElementById("view-teamforge"),
    dashboard: document.getElementById("view-dashboard"),
    progress: document.getElementById("view-progress"),
    saved: document.getElementById("view-saved"),
    notifications: document.getElementById("view-notifications"),
    settings: document.getElementById("view-settings"),
    profile: document.getElementById("view-profile"),
  };

  const arenaNavAccordion = document.getElementById("arena-nav-accordion");
  const arenaMenuToggle = document.getElementById("arena-menu-toggle");

  function setArenaAccordionExpanded(expanded) {
    if (arenaNavAccordion) arenaNavAccordion.classList.toggle("open", expanded);
    if (arenaMenuToggle) arenaMenuToggle.setAttribute("aria-expanded", String(expanded));
  }

  if (arenaMenuToggle) {
    arenaMenuToggle.addEventListener("click", () => {
      const isOpen = arenaNavAccordion ? arenaNavAccordion.classList.contains("open") : false;
      setArenaAccordionExpanded(!isOpen);
    });
  }

  const navButtons = document.querySelectorAll("[data-nav]");
  const scrollButtons = document.querySelectorAll("[data-scroll-target]");
  const landingScrollLinks = document.querySelectorAll(".nav-link[data-scroll-target], .mobile-nav-link[data-scroll-target]");
  const landingBackToTop = document.getElementById("landing-back-to-top");
  const landingBottomStartBtn = document.getElementById("landing-bottom-start-btn");
  const landingBottomLoginBtn = document.getElementById("landing-bottom-login-btn");
  const brandHome = document.getElementById("brand-home");

  // Header action buttons
  const freeStatusPill = document.getElementById("free-status-pill");
  const statusPillText = document.getElementById("status-pill-text");
  const navLoginBtn = document.getElementById("nav-login-btn");
  const navGetStartedBtn = document.getElementById("nav-get-started-btn");
  const navLogoutBtn = document.getElementById("nav-logout-btn");

  // Mobile menu elements
  const mobileMenuToggle = document.getElementById("mobile-menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const iconMenu = mobileMenuToggle.querySelector(".icon-menu");
  const iconClose = mobileMenuToggle.querySelector(".icon-close");
  const mobileFreeBanner = document.getElementById("mobile-free-banner");
  const mobileStatusText = document.getElementById("mobile-status-text");
  const mobileLoginBtn = document.getElementById("mobile-login-btn");
  const mobileGetStartedBtn = document.getElementById("mobile-get-started-btn");
  const mobileLogoutBtn = document.getElementById("mobile-logout-btn");

  // Hero CTAs
  const heroStartBtn = document.getElementById("hero-start-btn");
  const heroOpportunitiesBtn = document.getElementById("hero-opportunities-btn");

  // Auth / Login page elements
  const gateAlert = document.getElementById("gate-alert");
  const gateAlertTitle = document.getElementById("gate-alert-title");
  const gateAlertDesc = document.getElementById("gate-alert-desc");
  const loginBrandHome = document.getElementById("login-brand-home");
  const authHeading = document.getElementById("auth-heading");
  const authSubheading = document.getElementById("auth-subheading");
  const signupNameField = document.getElementById("signup-name-field");
  const signupCollegeField = document.getElementById("signup-college-field");
  const authNameInput = document.getElementById("auth-name");
  const authCollegeInput = document.getElementById("auth-college");
  const authEmailInput = document.getElementById("auth-email");
  const authPasswordInput = document.getElementById("auth-password");
  const togglePasswordBtn = document.getElementById("toggle-password-btn");
  const forgotPasswordBtn = document.getElementById("forgot-password-btn");
  const socialGithubBtn = document.getElementById("social-github-btn");
  const socialGoogleBtn = document.getElementById("social-google-btn");
  const authSwitchPrompt = document.getElementById("auth-switch-prompt");
  const toggleAuthModeBtn = document.getElementById("toggle-auth-mode-btn");
  const authSubmitBtn = document.getElementById("auth-submit-btn");
  const authForm = document.getElementById("auth-form");
  const authFreeExploreBtn = document.getElementById("auth-free-explore-btn");
  const backToHomeFromLogin = document.getElementById("back-to-home-from-login");

  // Top Popup Message elements
  const topLoginPopup = document.getElementById("top-login-popup");
  const topPopupTitle = document.getElementById("top-popup-title");
  const topPopupDesc = document.getElementById("top-popup-desc");
  const popupLoginBtn = document.getElementById("popup-login-btn");
  const popupFreeBtn = document.getElementById("popup-free-btn");
  const popupCloseBtn = document.getElementById("popup-close-btn");

  // Toast & Full-Stack API Client
  const toastBanner = document.getElementById("toast-banner");
  const toastMessage = document.getElementById("toast-message");
  const AUTH_TOKEN_KEY = "devprep_auth_token";
  let authToken = (() => {
    try {
      return localStorage.getItem(AUTH_TOKEN_KEY) || "";
    } catch (_) {
      return "";
    }
  })();

  function saveAuthToken(token) {
    authToken = token || "";
    try {
      if (authToken) localStorage.setItem(AUTH_TOKEN_KEY, authToken);
      else localStorage.removeItem(AUTH_TOKEN_KEY);
    } catch (_) {}
  }

  async function apiRequest(path, { method = "GET", body = null, signal = null, headers: extraHeaders = {} } = {}) {
    try {
      const headers = { ...extraHeaders };
      if (body !== null) headers["Content-Type"] = "application/json";
      if (authToken) headers["Authorization"] = `Bearer ${authToken}`;
      const res = await fetch(path, {
        method,
        headers,
        body: body !== null ? JSON.stringify(body) : undefined,
        signal: signal || undefined,
      });
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok && data.ok !== false, status: res.status, data, aborted: false };
    } catch (err) {
      return {
        ok: false,
        status: 0,
        aborted: err?.name === "AbortError",
        data: { error: err?.name === "AbortError" ? "Execution cancelled by user." : err?.message || "Network unavailable" },
      };
    }
  }

  let toastTimer = null;
  let popupTimer = null;
  let authMode = "login";

  function hasAccess() {
    return state.isFreeUnlocked || state.user !== null;
  }

  function showToast(message) {
    toastMessage.textContent = message;
    toastBanner.classList.remove("hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastBanner.classList.add("hidden");
    }, 3600);
  }

  function hideTopLoginPopup() {
    topLoginPopup.classList.add("hidden");
    if (popupTimer) {
      clearTimeout(popupTimer);
      popupTimer = null;
    }
  }

  function showTopLoginPopup(sectionKey) {
    const sectionName = SECTION_LABELS[sectionKey] || "this section";
    state.pendingSection = sectionKey;
    topPopupTitle.textContent = "Login first";
    topPopupDesc.textContent = `Please login first to open ${sectionName}, or click Get Started Free to create your account.`;
    topLoginPopup.classList.remove("hidden");

    if (popupTimer) clearTimeout(popupTimer);
    popupTimer = setTimeout(() => {
      topLoginPopup.classList.add("hidden");
    }, 6000);
  }

  function closeMobileDrawer() {
    mobileDrawer.classList.add("hidden");
    iconMenu.classList.remove("hidden");
    iconClose.classList.add("hidden");
    mobileMenuToggle.setAttribute("aria-expanded", "false");
  }

  function toggleMobileDrawer() {
    const isHidden = mobileDrawer.classList.contains("hidden");
    if (isHidden) {
      mobileDrawer.classList.remove("hidden");
      iconMenu.classList.add("hidden");
      iconClose.classList.remove("hidden");
      mobileMenuToggle.setAttribute("aria-expanded", "true");
    } else {
      closeMobileDrawer();
    }
  }

  function syncAccessUI() {
    const unlocked = hasAccess();

    if (unlocked) {
      const label = state.user
        ? `Signed in: ${state.user.name}`
        : "Free Access Unlocked";
      statusPillText.textContent = label;
      mobileStatusText.textContent = label;

      freeStatusPill.classList.remove("hidden");
      mobileFreeBanner.classList.remove("hidden");
      navLogoutBtn.classList.remove("hidden");
      mobileLogoutBtn.classList.remove("hidden");

      navLoginBtn.classList.add("hidden");
      navGetStartedBtn.classList.add("hidden");
      mobileLoginBtn.classList.add("hidden");
      mobileGetStartedBtn.classList.add("hidden");
    } else {
      freeStatusPill.classList.add("hidden");
      mobileFreeBanner.classList.add("hidden");
      navLogoutBtn.classList.add("hidden");
      mobileLogoutBtn.classList.add("hidden");

      navLoginBtn.classList.remove("hidden");
      navGetStartedBtn.classList.remove("hidden");
      mobileLoginBtn.classList.remove("hidden");
      mobileGetStartedBtn.classList.remove("hidden");
    }

    syncDashboardUser();
  }

  function renderAvatarSlot(el, initials, avatarUrl) {
    if (!el) return;
    const cleanUrl = String(avatarUrl || "").trim();
    if (cleanUrl && /^https?:\/\//i.test(cleanUrl)) {
      el.innerHTML = `<img src="${escapeHtmlAttr(cleanUrl)}" alt="" />`;
      return;
    }
    el.textContent = initials;
  }

  function escapeHtmlAttr(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function syncDashboardUser() {
    const dashSidebarName = document.getElementById("dash-sidebar-name");
    const dashTopName = document.getElementById("dash-top-name");
    const dashSidebarAvatar = document.getElementById("dash-sidebar-avatar");
    const dashTopAvatar = document.getElementById("dash-top-avatar");
    const mentorGreetingBubble = document.getElementById("mentor-greeting-bubble");

    const savedName = typeof userProfile !== "undefined" && userProfile && userProfile.name ? userProfile.name : "Developer";
    const avatarUrl = typeof userProfile !== "undefined" && userProfile ? userProfile.avatarUrl : "";
    const fullName = state.user ? state.user.name : savedName;
    const firstName = fullName.split(" ")[0] || "Developer";
    const initials = fullName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "RS";

    if (dashSidebarName) dashSidebarName.textContent = fullName;
    if (dashTopName) dashTopName.textContent = fullName;
    renderAvatarSlot(dashSidebarAvatar, initials, avatarUrl);
    renderAvatarSlot(dashTopAvatar, initials, avatarUrl);
    if (mentorGreetingBubble) {
      mentorGreetingBubble.innerHTML = `Hey ${escapeHtmlAttr(firstName)}! &#128075; What would you like to learn today?`;
    }
    if (typeof spState !== "undefined" && !spState.hasGenerated && !spState.pendingTopic && spChatMessages) {
      resetSkillPathChat();
    }
  }

  function setActiveLandingNav(sectionId) {
    landingScrollLinks.forEach((btn) => {
      btn.classList.toggle("active", Boolean(sectionId) && btn.getAttribute("data-scroll-target") === sectionId);
    });
  }

  function scrollToLandingSection(sectionId) {
    closeMobileDrawer();
    closeDashSidebar();
    hideTopLoginPopup();

    const scrollNow = () => {
      const targetEl = document.getElementById(sectionId);
      if (!targetEl) return;
      setActiveLandingNav(sectionId);
      targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    if (state.currentView !== "home") {
      showView("home", { scrollTop: false });
      requestAnimationFrame(() => requestAnimationFrame(scrollNow));
      return;
    }

    scrollNow();
  }

  function showView(viewKey, { syncHistory = true, scrollTop = true } = {}) {
    const isDash = DASH_PANELS.has(viewKey);

    // Toggle top-level sections (home, login, app-shell)
    ["home", "login"].forEach((key) => {
      if (views[key]) {
        views[key].classList.toggle("active-view", key === viewKey);
      }
    });

    if (appShell) {
      appShell.classList.toggle("active-view", isDash);
    }

    if (dashShell) {
      dashShell.classList.toggle("has-right-sidebar", viewKey === "dashboard");
    }

    // Toggle inner dashboard panels
    DASH_PANELS.forEach((panelKey) => {
      if (views[panelKey]) {
        views[panelKey].classList.toggle("active-dash-panel", panelKey === viewKey);
      }
    });

    document.body.classList.toggle("in-dashboard", isDash);

    // Guard against browser password-manager autofill leaking login email into any search bar
    if (isDash) {
      clearAutofilledSearchInputs();
      setTimeout(clearAutofilledSearchInputs, 250);
    }

    navButtons.forEach((btn) => {
      const target = btn.getAttribute("data-nav");
      if (
        btn.classList.contains("nav-link") ||
        btn.classList.contains("mobile-nav-link") ||
        btn.classList.contains("dash-nav-item")
      ) {
        btn.classList.toggle("active", target === viewKey);
      }
    });

    const isArenaChild = ARENA_SUBVIEWS.has(viewKey);
    if (arenaMenuToggle) arenaMenuToggle.classList.toggle("parent-active", isArenaChild);
    if (isArenaChild) setArenaAccordionExpanded(true);

    state.currentView = viewKey;
    if (viewKey === "arena-contests" && typeof renderContestsPanel === "function") renderContestsPanel();
    if (viewKey === "arena-playground" && typeof initPlaygroundIDE === "function") initPlaygroundIDE();
    if (viewKey === "arena-ai-interview" && window.DevPrepInterview) window.DevPrepInterview.onEnter();
    if (viewKey === "progress" && typeof renderProgressPanel === "function") renderProgressPanel();
    if (viewKey === "saved" && typeof renderSavedPanel === "function") renderSavedPanel();
    if (viewKey === "notifications" && typeof renderNotificationsPanel === "function") renderNotificationsPanel();
    if (viewKey === "settings" && typeof syncSettingsPanel === "function") syncSettingsPanel();
    if (viewKey === "profile" && typeof renderProfilePanel === "function") {
      if (typeof setProfileEditMode === "function") setProfileEditMode(false);
      renderProfilePanel();
    }
    if (isDash && views[viewKey]) {
      views[viewKey].scrollTo({ top: 0, behavior: "instant" });
    }
    if (syncHistory && window.location.protocol !== "file:") {
      const nextPath = VIEW_TO_ROUTE[viewKey] || "/";
      if (window.location.pathname !== nextPath) {
        try {
          window.history.pushState({ viewKey }, "", nextPath);
        } catch (_) {}
      }
    }
    try {
      if (viewKey !== "login") sessionStorage.setItem(LAST_VIEW_KEY, viewKey);
    } catch (_) {}
    if (viewKey !== "home") {
      setActiveLandingNav(null);
    }
    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function setAuthMode(mode) {
    authMode = mode;
    const isSignup = mode === "signup";

    signupNameField.classList.toggle("hidden", !isSignup);
    signupCollegeField.classList.toggle("hidden", !isSignup);
    authNameInput.required = isSignup;

    if (isSignup) {
      authHeading.textContent = "Create your account";
      authSubheading.textContent =
        "Sign up free to access roadmaps, coding battles, and hackathon squads.";
      authSubmitBtn.innerHTML = "Create Free Account &rarr;";
      authSwitchPrompt.textContent = "Already have an account?";
      toggleAuthModeBtn.textContent = "Sign in";
    } else {
      authHeading.innerHTML = "Welcome back, Developer! &#128075;";
      authSubheading.textContent =
        "Enter your credentials to continue your dev journey.";
      authSubmitBtn.innerHTML = "Sign In to DevPrep &rarr;";
      authSwitchPrompt.textContent = "New to DevPrep?";
      toggleAuthModeBtn.textContent = "Create an account";
    }
  }

  function openLoginPage({ gatedFromSection = null, defaultMode = "login" } = {}) {
    closeMobileDrawer();
    hideTopLoginPopup();
    setAuthMode(defaultMode);

    if (gatedFromSection) {
      const sectionName = SECTION_LABELS[gatedFromSection] || "this feature";
      state.pendingSection = gatedFromSection;
      gateAlertTitle.textContent = "Login first";
      gateAlertDesc.textContent = `Please log in or create an account to access ${sectionName} — or click "Get Started Free" below to explore the entire website for free.`;
      gateAlert.classList.remove("hidden");
    } else {
      state.pendingSection = null;
      gateAlert.classList.add("hidden");
    }

    const oauthBanner = document.getElementById("oauth-setup-banner");
    if (oauthBanner) oauthBanner.classList.add("hidden");
    fetchOAuthProviders();
    showView("login");
  }

  function navigateTo(sectionKey) {
    closeMobileDrawer();
    closeDashSidebar();

    if (sectionKey === "home" && hasAccess()) {
      hideTopLoginPopup();
      showView("dashboard");
      return;
    }

    if (PUBLIC_SECTIONS.has(sectionKey)) {
      hideTopLoginPopup();
      if (views[sectionKey]) {
        showView(sectionKey);
      }
      return;
    }

    if (!hasAccess()) {
      showTopLoginPopup(sectionKey);
      return;
    }

    hideTopLoginPopup();
    if (views[sectionKey]) {
      showView(sectionKey);
    }
  }

  async function unlockFreeWebsite(destination = "dashboard") {
    closeMobileDrawer();
    hideTopLoginPopup();
    if (!authToken) {
      const res = await apiRequest("/api/auth/demo", { method: "POST", body: {} });
      if (res.ok && res.data?.token) {
        saveAuthToken(res.data.token);
        applyBootstrapData(res.data.bootstrap);
        showToast("Free Access Activated! Welcome to your DevPrep Home.");
        showView(destination);
        return;
      }
    }
    state.isFreeUnlocked = true;
    syncAccessUI();
    showToast("Free Access Activated! Welcome to your DevPrep Home.");
    showView(destination);
  }

  function lockOrSignOut() {
    closeMobileDrawer();
    if (authToken) {
      apiRequest("/api/auth/logout", { method: "POST" });
      saveAuthToken("");
    }
    state.isFreeUnlocked = false;
    state.user = null;
    state.pendingSection = null;
    ARENA_PROBLEMS = BASE_ARENA_PROBLEMS.map((p) => ({ ...p, solved: false }));
    arenaState.stars = {};
    arenaState.submissions = {};
    arenaState.notes = {};
    arenaState.codeDrafts = {};
    oppSavedMap = {};
    oppCustomData.hackathons = [];
    oppCustomData.jobs = [];
    trackedQuestions = [];
    tfListings = [];
    tfInvitesState.received = [];
    tfInvitesState.sent = [];
    Object.keys(tfAppliedMap).forEach((k) => delete tfAppliedMap[k]);
    notifList = [];
    activityAnalytics = { streakDays: 0, weeklyCounts: [], totalActionsLast7Days: 0, interviewsCompleted: 0 };
    userProfile = {
      name: "Developer",
      sub: "",
      email: "",
      track: "",
      skills: "",
      github: "",
      xUrl: "",
      linkedin: "",
      portfolio: "",
      bio: "",
      avatarUrl: "",
      authProvider: "email",
      codingPlatforms: [],
    };
    try {
      [PROFILE_KEY, SAVED_OPP_KEY, NOTIFS_KEY, TF_STORAGE_KEY, TF_APPLIED_KEY, ARENA_STARS_KEY].forEach((k) =>
        localStorage.removeItem(k)
      );
    } catch (_) {}
    syncAccessUI();
    resetSkillPathChat();
    if (typeof resetContestTrackingView === "function") resetContestTrackingView();
    if (typeof resetPlaygroundWorkspaceState === "function") resetPlaygroundWorkspaceState();
    if (window.DevPrepInterview) window.DevPrepInterview.reset();
    renderArenaTable();
    if (typeof renderTrackerList === "function") renderTrackerList();
    renderOpportunities();
    renderTeamForgeListings();
    updateSavedBadge();
    updateNotifBadges();
    renderDashboardHome();
    showView("home");
    showToast("Signed out — visitor view restored.");
  }

  // Wire up navigation links (inner CTAs, dashboard sidebar, etc.)
  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-nav");
      navigateTo(target);
    });
  });

  // Wire up landing page smooth-scroll links (top navbar, mobile drawer, summary cards, footer)
  scrollButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-scroll-target");
      if (targetId) scrollToLandingSection(targetId);
    });
  });

  if (landingBackToTop) {
    landingBackToTop.addEventListener("click", () => {
      setActiveLandingNav(null);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  if (landingBottomStartBtn) {
    landingBottomStartBtn.addEventListener("click", () => {
      if (hasAccess()) {
        navigateTo("dashboard");
      } else {
        openLoginPage({ defaultMode: "signup" });
      }
    });
  }

  if (landingBottomLoginBtn) {
    landingBottomLoginBtn.addEventListener("click", () => openLoginPage({ defaultMode: "login" }));
  }

  // Scroll-spy for top navbar active indicator while browsing the landing page
  const landingSections = Array.from(document.querySelectorAll(".landing-feature-section[id]"));
  if (landingSections.length) {
    const updateLandingScrollSpy = () => {
      if (state.currentView !== "home") return;
      const offset = 140;
      let currentId = null;
      for (const section of landingSections) {
        const rect = section.getBoundingClientRect();
        if (rect.top <= offset && rect.bottom > offset) {
          currentId = section.id;
          break;
        }
      }
      if (!currentId && window.scrollY < 260) {
        setActiveLandingNav(null);
      } else if (currentId) {
        setActiveLandingNav(currentId);
      }
    };
    window.addEventListener("scroll", updateLandingScrollSpy, { passive: true });
  }

  brandHome.addEventListener("click", (e) => {
    e.preventDefault();
    setActiveLandingNav(null);
    navigateTo("home");
  });

  const termsLink = document.getElementById("terms-link");
  const privacyLink = document.getElementById("privacy-link");
  if (termsLink) {
    termsLink.addEventListener("click", (e) => {
      e.preventDefault();
      showToast("Terms of Service: DevPrep is free for student learning and collaboration.");
    });
  }
  if (privacyLink) {
    privacyLink.addEventListener("click", (e) => {
      e.preventDefault();
      showToast("Privacy Policy: Your workspace data is stored locally and securely on this server.");
    });
  }

  // Login buttons
  navLoginBtn.addEventListener("click", () => openLoginPage({ defaultMode: "login" }));
  mobileLoginBtn.addEventListener("click", () => openLoginPage({ defaultMode: "login" }));

  // Get Started Free buttons -> take user directly to Account Creation (Sign Up) page
  navGetStartedBtn.addEventListener("click", () => openLoginPage({ defaultMode: "signup" }));
  mobileGetStartedBtn.addEventListener("click", () => openLoginPage({ defaultMode: "signup" }));
  heroStartBtn.addEventListener("click", () => {
    if (hasAccess()) {
      navigateTo("dashboard");
    } else {
      openLoginPage({ defaultMode: "signup" });
    }
  });
  authFreeExploreBtn.addEventListener("click", () => {
    const dest = state.pendingSection || "dashboard";
    state.pendingSection = null;
    unlockFreeWebsite(dest);
  });

  // Hero secondary CTA ("Explore Opportunities")
  heroOpportunitiesBtn.addEventListener("click", () => navigateTo("opportunities"));

  // Logout / Reset demo button
  navLogoutBtn.addEventListener("click", lockOrSignOut);
  mobileLogoutBtn.addEventListener("click", lockOrSignOut);

  // Mobile menu button
  mobileMenuToggle.addEventListener("click", toggleMobileDrawer);

  // Login / Signup mode toggle & password helpers
  toggleAuthModeBtn.addEventListener("click", () => {
    setAuthMode(authMode === "login" ? "signup" : "login");
  });

  loginBrandHome.addEventListener("click", () => showView("home"));
  backToHomeFromLogin.addEventListener("click", () => showView("home"));

  togglePasswordBtn.addEventListener("click", () => {
    const isHidden = authPasswordInput.type === "password";
    authPasswordInput.type = isHidden ? "text" : "password";
    togglePasswordBtn.setAttribute(
      "aria-label",
      isHidden ? "Hide password" : "Show password"
    );
  });

  forgotPasswordBtn.addEventListener("click", () => {
    showToast("No email service configured — sign in with Google/GitHub or update password in Settings once logged in.");
  });

  let oauthProvidersCache = null;

  async function fetchOAuthProviders(force = false) {
    if (oauthProvidersCache && !force) return oauthProvidersCache;
    if (window.location.protocol === "file:") {
      oauthProvidersCache = { ok: false, google: false, github: false, redirectUris: {} };
      return oauthProvidersCache;
    }
    const res = await apiRequest("/api/auth/providers", { method: "GET" });
    if (res.ok && res.data) {
      oauthProvidersCache = res.data;
    } else {
      oauthProvidersCache = { ok: false, google: false, github: false, redirectUris: {} };
    }
    return oauthProvidersCache;
  }

  function showOAuthBanner({ title, desc, codeText }) {
    const banner = document.getElementById("oauth-setup-banner");
    const titleEl = document.getElementById("oauth-setup-title");
    const descEl = document.getElementById("oauth-setup-desc");
    const codeEl = document.getElementById("oauth-setup-code");
    if (!banner) return;
    if (titleEl) titleEl.textContent = title || "OAuth Setup Required";
    if (descEl) descEl.textContent = desc || "";
    if (codeEl) {
      codeEl.textContent = codeText || "";
      codeEl.style.display = codeText ? "block" : "none";
    }
    banner.classList.remove("hidden");
  }

  function hideOAuthBanner() {
    const banner = document.getElementById("oauth-setup-banner");
    if (banner) banner.classList.add("hidden");
  }

  const oauthSetupCloseEl = document.getElementById("oauth-setup-close");
  if (oauthSetupCloseEl) {
    oauthSetupCloseEl.addEventListener("click", hideOAuthBanner);
  }

  const oauthDemoFallbackEl = document.getElementById("oauth-demo-fallback-btn");
  if (oauthDemoFallbackEl) {
    oauthDemoFallbackEl.addEventListener("click", async () => {
      hideOAuthBanner();
      const res = await apiRequest("/api/auth/demo", { method: "POST", body: {} });
      if (res.ok && res.data?.token) {
        saveAuthToken(res.data.token);
        applyBootstrapData(res.data.bootstrap);
        const destination = state.pendingSection || "dashboard";
        state.pendingSection = null;
        showToast("Signed in with Demo Account (real OAuth keys not configured yet).");
        showView(destination);
      } else {
        showToast("Could not connect to DevPrep backend for Demo sign-in.");
      }
    });
  }

  async function signInWithProvider(providerName) {
    const key = providerName.toLowerCase();
    const providers = await fetchOAuthProviders(true);
    const origin = window.location.protocol === "file:" ? "http://localhost:4173" : window.location.origin;

    if (providers && providers[key] === true) {
      hideOAuthBanner();
      const nextDest = encodeURIComponent(state.pendingSection || "dashboard");
      const targetUrl = `${origin}/api/auth/${key}?next=${nextDest}`;
      (window.top || window).location.href = targetUrl;
      return;
    }

    const callbackUrl =
      providers?.redirectUris?.[key] || `${origin}/api/auth/${key}/callback`;
    const envLines =
      key === "google"
        ? `GOOGLE_CLIENT_ID=your_google_client_id\nGOOGLE_CLIENT_SECRET=your_google_client_secret\nAuthorized redirect URI:\n${callbackUrl}`
        : `GITHUB_CLIENT_ID=your_github_client_id\nGITHUB_CLIENT_SECRET=your_github_client_secret\nAuthorization callback URL:\n${callbackUrl}`;

    showOAuthBanner({
      title: `${providerName} OAuth Not Configured Yet`,
      desc: `To sign in with your real ${providerName} account, add these keys in your .env file and restart the DevPrep server (see .env.example).`,
      codeText: envLines,
    });
    showToast(`${providerName} OAuth requires client keys in .env — see setup details below.`);
  }

  socialGithubBtn.addEventListener("click", () => signInWithProvider("GitHub"));
  socialGoogleBtn.addEventListener("click", () => signInWithProvider("Google"));

  popupLoginBtn.addEventListener("click", () => {
    openLoginPage({ gatedFromSection: state.pendingSection, defaultMode: "login" });
  });

  popupFreeBtn.addEventListener("click", () => {
    openLoginPage({ gatedFromSection: state.pendingSection, defaultMode: "signup" });
  });

  popupCloseBtn.addEventListener("click", hideTopLoginPopup);

  // Handle Login / Create Account form submission
  authForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = authEmailInput.value.trim();
    const password = authPasswordInput ? authPasswordInput.value : "";
    const enteredName = authNameInput.value.trim();
    const college = authCollegeInput ? authCollegeInput.value.trim() : "";
    const displayName =
      enteredName || (email.includes("@") ? email.split("@")[0] : "Developer");

    if (authSubmitBtn) authSubmitBtn.disabled = true;
    const endpoint = authMode === "signup" ? "/api/auth/signup" : "/api/auth/login";
    const payload =
      authMode === "signup"
        ? { name: displayName, email, password, college }
        : { email, password };
    const res = await apiRequest(endpoint, { method: "POST", body: payload });
    if (authSubmitBtn) authSubmitBtn.disabled = false;

    if (res.status >= 400) {
      showToast(res.data?.error || "Authentication failed — check your credentials.");
      return;
    }

    if (res.ok && res.data?.token) {
      saveAuthToken(res.data.token);
      applyBootstrapData(res.data.bootstrap);
      const destination = state.pendingSection || "dashboard";
      state.pendingSection = null;
      showToast(
        authMode === "signup"
          ? `Account created! Welcome to DevPrep, ${res.data.bootstrap?.user?.name || displayName}.`
          : `Welcome back, ${res.data.bootstrap?.user?.name || displayName}!`
      );
      authForm.reset();
      showView(destination);
      return;
    }

    // Offline / static file fallback when API server is unavailable
    state.user = {
      name: displayName,
      email,
    };
    state.isFreeUnlocked = true;
    syncAccessUI();

    const destination = state.pendingSection || "dashboard";
    state.pendingSection = null;

    showToast(
      authMode === "signup"
        ? `Account created! Welcome to DevPrep, ${displayName}.`
        : `Welcome back, ${displayName}!`
    );

    authForm.reset();
    showView(destination);
  });

  // ==================== POST-LOGIN DASHBOARD INTERACTIONS ====================
  const dashSidebar = document.getElementById("dash-sidebar");
  const dashSidebarOverlay = document.getElementById("dash-sidebar-overlay");
  const dashMobileMenuBtn = document.getElementById("dash-mobile-menu-btn");
  const dashSidebarClose = document.getElementById("dash-sidebar-close");
  const dashBrandBtn = document.getElementById("dash-brand-btn");
  const dashSidebarLogout = document.getElementById("dash-sidebar-logout");
  const dashTopLogout = document.getElementById("dash-top-logout");
  const dashThemeToggle = document.getElementById("dash-theme-toggle");
  const navThemeToggle = document.getElementById("nav-theme-toggle");
  const mobileThemeToggle = document.getElementById("mobile-theme-toggle");
  const mobileThemeLabel = document.getElementById("mobile-theme-label");
  const dashSearchInput = document.getElementById("dash-search-input");

  function syncThemeButton(btn, enabled) {
    if (!btn) return;
    const moonIco = btn.querySelector(".theme-ico-moon");
    const sunIco = btn.querySelector(".theme-ico-sun");
    if (moonIco) moonIco.classList.toggle("hidden", enabled);
    if (sunIco) sunIco.classList.toggle("hidden", !enabled);
    btn.setAttribute("aria-pressed", String(enabled));
    btn.title = enabled ? "Switch to Light Mode" : "Switch to Dark Mode";
  }

  function applyDarkMode(enabled, persist = false) {
    document.documentElement.classList.toggle("dark-mode", enabled);
    document.body.classList.toggle("dark-mode", enabled);
    syncThemeButton(dashThemeToggle, enabled);
    syncThemeButton(navThemeToggle, enabled);
    syncThemeButton(mobileThemeToggle, enabled);
    if (mobileThemeLabel) {
      mobileThemeLabel.textContent = enabled ? "Light Mode" : "Dark Mode";
    }
    try {
      localStorage.setItem("devprep-theme", enabled ? "dark" : "light");
    } catch (_) {}
    if (persist && typeof appSettings === "object") {
      appSettings.darkMode = Boolean(enabled);
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(appSettings));
      } catch (_) {}
      if (authToken) {
        apiRequest("/api/settings", { method: "PUT", body: { darkMode: Boolean(enabled) } });
      }
      if (typeof syncSettingsPanel === "function") syncSettingsPanel();
    }
  }

  try {
    if (localStorage.getItem("devprep-theme") === "dark") {
      applyDarkMode(true, false);
    }
  } catch (_) {}

  [dashThemeToggle, navThemeToggle, mobileThemeToggle].forEach((btn) => {
    if (!btn) return;
    btn.addEventListener("click", () => {
      const nextDark = !document.body.classList.contains("dark-mode");
      applyDarkMode(nextDark, true);
      showToast(nextDark ? "Dark mode enabled" : "Light mode enabled");
    });
  });

  const dashSearchBox = document.getElementById("dash-search-box");
  const dashSearchResults = document.getElementById("dash-search-results");

  function closeDashSearchResults() {
    if (dashSearchResults) dashSearchResults.classList.add("hidden");
  }

  function renderDashSearchResults(rawQuery) {
    if (!dashSearchResults) return;
    const q = String(rawQuery || "").trim().toLowerCase();
    if (!q) {
      closeDashSearchResults();
      return;
    }

    const hits = [];
    const navPages = [
      { key: "arena", title: "Practice Problems (100 DSA Questions)", sub: "Coding Arena", cat: "Section" },
      { key: "arena-contests", title: "LeetCode Contests & Rating Tracker", sub: "Coding Arena", cat: "Section" },
      { key: "arena-playground", title: "Multi-Language Coding Playground", sub: "C / C++ / Java / Python / JS IDE", cat: "Section" },
      { key: "arena-ai-interview", title: "AI Mock Interview Platform", sub: "Company Prep, DSA, System Design & Resume", cat: "Section" },
      { key: "skillpath", title: "SkillPath AI Learning Roadmaps", sub: "Personalized AI study plan", cat: "Section" },
      { key: "opportunities", title: "Hackathons & Jobs / Internships", sub: "Live opportunities", cat: "Section" },
      { key: "teamforge", title: "TeamForge Hackathon Squads", sub: "Find teammates or manage your listing", cat: "Section" },
      { key: "progress", title: "My Progress & Analytics", sub: "Activity & topic mastery", cat: "Section" },
      { key: "profile", title: "Developer Profile & Links", sub: "Portfolio, GitHub & Coding Handles", cat: "Section" },
      { key: "settings", title: "Settings & Account Password", sub: "Theme, Gemini AI & Preferences", cat: "Section" },
    ];
    navPages.forEach((p) => {
      if (`${p.title} ${p.sub}`.toLowerCase().includes(q)) {
        hits.push({
          title: p.title,
          sub: p.sub,
          cat: p.cat,
          run: () => navigateTo(p.key),
        });
      }
    });

    if (typeof ARENA_PROBLEMS !== "undefined") {
      ARENA_PROBLEMS.filter((p) =>
        `${p.title} ${p.difficulty} ${(p.topics || []).join(" ")}`.toLowerCase().includes(q)
      )
        .slice(0, 5)
        .forEach((p) => {
          hits.push({
            title: p.title,
            sub: `${p.difficulty} • ${(p.topics || []).slice(0, 2).join(", ")}`,
            cat: "Problem",
            run: () => {
              showView("arena");
              if (typeof openProblemInIDE === "function") openProblemInIDE(p.id);
            },
          });
        });
    }

    if (typeof getActiveHackathons === "function") {
      getActiveHackathons()
        .filter((h) => `${h.title} ${h.organizer} ${(h.tags || []).join(" ")}`.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach((h) => {
          hits.push({
            title: h.title,
            sub: `${h.organizer} • ${h.timeline}`,
            cat: "Hackathon",
            run: () => {
              showView("opportunities");
              if (typeof openOppModal === "function") openOppModal(h, true);
            },
          });
        });
    }

    if (typeof trackedQuestions !== "undefined") {
      trackedQuestions
        .filter((qItem) =>
          `${qItem.title} ${qItem.platform} ${(qItem.topics || []).join(" ")} ${qItem.description}`.toLowerCase().includes(q)
        )
        .slice(0, 3)
        .forEach((qItem) => {
          hits.push({
            title: qItem.title,
            sub: `${qItem.platform} • ${qItem.revisionStatus}`,
            cat: "Tracker",
            run: () => {
              showView("arena");
              if (typeof switchArenaExploreMode === "function") switchArenaExploreMode("tracker");
            },
          });
        });
    }

    if (typeof getActiveJobs === "function") {
      getActiveJobs()
        .filter((j) => `${j.title} ${j.company} ${j.location}`.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach((j) => {
          hits.push({
            title: j.title,
            sub: `${j.company} • ${j.location}`,
            cat: "Job",
            run: () => {
              showView("opportunities");
              if (typeof openOppModal === "function") openOppModal(j, false);
            },
          });
        });
    }

    if (typeof tfListings !== "undefined") {
      tfListings
        .filter((t) => `${t.project} ${t.hackathon} ${(t.neededRoles || []).join(" ")}`.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach((t) => {
          hits.push({
            title: t.project,
            sub: `${t.hackathon} • Lead: ${t.lead}`,
            cat: "TeamForge",
            run: () => {
              showView("teamforge");
              if (t.isMine || isTfJoined(t)) {
                tfState.teamsSearch = t.project;
                tfState.teamsFilter = "all";
                const teamsSearch = document.getElementById("tf-teams-search-input");
                if (teamsSearch) teamsSearch.value = t.project;
                switchTeamForgeTab("teams");
                renderTeamForgeTeams();
              } else {
                const tfSearch = document.getElementById("tf-search-input");
                if (tfSearch) {
                  tfSearch.value = t.project;
                  tfSearch.dispatchEvent(new Event("input"));
                }
              }
            },
          });
        });
    }

    dashSearchResults.innerHTML = "";
    if (hits.length === 0) {
      dashSearchResults.innerHTML = `<div class="dash-search-empty">No matching problems, hackathons, jobs, or teams for "${escapeHtmlAttr(rawQuery)}".</div>`;
    } else {
      hits.slice(0, 10).forEach((item) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "dash-search-item";
        btn.innerHTML = `
          <div>
            <strong>${escapeHtmlAttr(item.title)}</strong>
            <span>${escapeHtmlAttr(item.sub)}</span>
          </div>
          <span class="dash-search-cat">${escapeHtmlAttr(item.cat)}</span>
        `;
        btn.addEventListener("click", () => {
          closeDashSearchResults();
          if (dashSearchInput) dashSearchInput.value = "";
          item.run();
        });
        dashSearchResults.appendChild(btn);
      });
    }
    dashSearchResults.classList.remove("hidden");
  }

  function runGlobalDashboardSearch(rawQuery) {
    const query = String(rawQuery || "").trim();
    if (!query) {
      if (dashSearchInput) dashSearchInput.focus();
      return;
    }

    closeDashSearchResults();
    const q = query.toLowerCase();

    const sectionShortcuts = {
      dashboard: "dashboard",
      home: "dashboard",
      skillpath: "skillpath",
      "skillpath ai": "skillpath",
      roadmap: "skillpath",
      arena: "arena",
      "coding arena": "arena",
      practice: "arena",
      "practice problems": "arena",
      contests: "arena-contests",
      contest: "arena-contests",
      playground: "arena-playground",
      "coding playground": "arena-playground",
      "ai interview": "arena-ai-interview",
      "mock interview": "arena-ai-interview",
      interview: "arena-ai-interview",
      opportunities: "opportunities",
      teamforge: "teamforge",
      progress: "progress",
      "my progress": "progress",
      saved: "saved",
      bookmarks: "saved",
      notifications: "notifications",
      settings: "settings",
      profile: "profile",
    };
    if (sectionShortcuts[q]) {
      navigateTo(sectionShortcuts[q]);
      return;
    }

    if (q === "tracker" || q === "question tracker") {
      showView("arena");
      if (typeof switchArenaExploreMode === "function") switchArenaExploreMode("tracker");
      return;
    }
    if (q === "hackathon" || q === "hackathons") {
      oppState.activeTab = "hackathons";
      oppState.category = "all";
      oppState.search = "";
      if (oppSearchInput) oppSearchInput.value = "";
      navigateTo("opportunities");
      renderOpportunities();
      return;
    }
    if (q === "job" || q === "jobs" || q === "internship" || q === "internships") {
      oppState.activeTab = "jobs";
      oppState.category = "all";
      oppState.search = "";
      if (oppSearchInput) oppSearchInput.value = "";
      navigateTo("opportunities");
      renderOpportunities();
      return;
    }

    const problemMatches = ARENA_PROBLEMS.filter(
      (p) => p.title.toLowerCase().includes(q) || (p.topics || []).some((t) => t.toLowerCase().includes(q))
    ).length;
    const hackMatches = getActiveHackathons().filter((h) =>
      `${h.title} ${h.organizer} ${h.summary} ${(h.tags || []).join(" ")}`.toLowerCase().includes(q)
    ).length;
    const jobMatches = getActiveJobs().filter((j) =>
      `${j.title} ${j.company} ${j.summary} ${(j.tags || []).join(" ")}`.toLowerCase().includes(q)
    ).length;
    const teamMatches = tfListings.filter((t) =>
      `${t.hackathon} ${t.project} ${t.lead} ${(t.neededRoles || []).join(" ")} ${(t.skills || []).join(" ")} ${t.description}`
        .toLowerCase()
        .includes(q)
    ).length;

    const scores = [
      { key: "arena", count: problemMatches, bonus: (state.currentView === "arena" ? 0.5 : 0) + (/\b(dsa|leetcode|problem|coding|algorithm)\b/.test(q) ? 5 : 0) },
      { key: "jobs", count: jobMatches, bonus: (state.currentView === "opportunities" && oppState.activeTab === "jobs" ? 0.5 : 0) + (/\b(job|jobs|intern|internship|internships|fresher)\b/.test(q) ? 5 : 0) },
      { key: "hackathons", count: hackMatches, bonus: (state.currentView === "opportunities" && oppState.activeTab === "hackathons" ? 0.5 : 0) + (/\b(hack|hackathon|hackathons)\b/.test(q) ? 5 : 0) },
      { key: "teamforge", count: teamMatches, bonus: (state.currentView === "teamforge" ? 0.5 : 0) + (/\b(team|teams|squad|teammate|teamforge)\b/.test(q) ? 5 : 0) },
    ];

    const best = scores.sort((a, b) => (b.count ? b.count + b.bonus : 0) - (a.count ? a.count + a.bonus : 0))[0];
    if (!best || best.count === 0) {
      showToast(`No results found for "${query}"`);
      return;
    }

    if (best.key === "arena") {
      arenaState.searchFilter = query;
      arenaState.topicFilter = "all";
      arenaState.diffFilter = "all";
      arenaState.statusFilter = "all";
      arenaState.page = 1;
      if (arenaSearchFilter) arenaSearchFilter.value = query;
      if (arenaDiffFilter) arenaDiffFilter.value = "all";
      if (arenaStatusFilter) arenaStatusFilter.value = "all";
      if (arenaTopicPills) {
        arenaTopicPills.querySelectorAll("[data-topic]").forEach((b) => {
          b.classList.toggle("active", b.getAttribute("data-topic") === "all");
        });
      }
      if (arenaState.timerInterval) clearInterval(arenaState.timerInterval);
      if (arenaWorkspaceView) arenaWorkspaceView.classList.add("hidden");
      if (arenaProblemsetView) arenaProblemsetView.classList.remove("hidden");
      navigateTo("arena");
      renderArenaTable();
      showToast(`Showing ${problemMatches} Coding Arena ${problemMatches === 1 ? "result" : "results"} for "${query}"`);
    } else if (best.key === "teamforge") {
      tfState.search = query;
      tfState.roleFilter = "all";
      if (tfSearchInput) tfSearchInput.value = query;
      if (tfRolePills) {
        tfRolePills.querySelectorAll("[data-tf-role]").forEach((b) => {
          b.classList.toggle("active", b.getAttribute("data-tf-role") === "all");
        });
      }
      navigateTo("teamforge");
      switchTeamForgeTab("listings");
      renderTeamForgeListings();
      showToast(`Showing ${teamMatches} TeamForge ${teamMatches === 1 ? "result" : "results"} for "${query}"`);
    } else {
      oppState.activeTab = best.key;
      oppState.category = "all";
      oppState.search = query;
      if (oppSearchInput) oppSearchInput.value = query;
      navigateTo("opportunities");
      renderOpportunities();
      const label = best.key === "jobs" ? "Jobs & Internships" : "Hackathons";
      showToast(`Showing ${best.count} ${label} ${best.count === 1 ? "result" : "results"} for "${query}"`);
    }
  }

  function clearAutofilledSearchInputs() {
    const email = (state.user?.email || "").trim().toLowerCase();
    if (!email) return;
    document.querySelectorAll('input[type="search"]').forEach((el) => {
      if (el.value && el.value.trim().toLowerCase() === email) {
        el.value = "";
        el.dispatchEvent(new Event("input", { bubbles: true }));
      }
    });
  }

  function initSearchAutofillGuards() {
    document.querySelectorAll('input[type="search"]').forEach((el) => {
      if (el.dataset.autofillGuarded === "1") return;
      el.dataset.autofillGuarded = "1";
      const unlock = () => {
        if (el.hasAttribute("readonly")) el.removeAttribute("readonly");
      };
      el.addEventListener("pointerdown", unlock);
      el.addEventListener("touchstart", unlock, { passive: true });
      el.addEventListener("focus", () => {
        unlock();
        const email = (state.user?.email || "").trim().toLowerCase();
        if (email && el.value.trim().toLowerCase() === email) {
          el.value = "";
          el.dispatchEvent(new Event("input", { bubbles: true }));
        }
      });
      el.addEventListener("blur", () => {
        if (!el.value) el.setAttribute("readonly", "");
      });
    });
  }

  if (dashSearchInput) {
    dashSearchInput.addEventListener("input", (e) => renderDashSearchResults(e.target.value));
    dashSearchInput.addEventListener("focus", (e) => {
      if (e.target.value.trim()) renderDashSearchResults(e.target.value);
    });
    dashSearchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeDashSearchResults();
        dashSearchInput.blur();
      } else if (e.key === "Enter") {
        e.preventDefault();
        runGlobalDashboardSearch(dashSearchInput.value);
      }
    });
  }

  const dashSearchEnterBtn = document.getElementById("dash-search-enter");
  if (dashSearchEnterBtn && dashSearchInput) {
    dashSearchEnterBtn.addEventListener("click", () => runGlobalDashboardSearch(dashSearchInput.value));
  }

  document.addEventListener("click", (e) => {
    if (dashSearchBox && !dashSearchBox.contains(e.target)) closeDashSearchResults();
  });

  function openDashSidebar() {
    if (dashSidebar) dashSidebar.classList.add("open");
    if (dashSidebarOverlay) dashSidebarOverlay.classList.remove("hidden");
  }

  function closeDashSidebar() {
    if (dashSidebar) dashSidebar.classList.remove("open");
    if (dashSidebarOverlay) dashSidebarOverlay.classList.add("hidden");
  }

  if (dashMobileMenuBtn) dashMobileMenuBtn.addEventListener("click", openDashSidebar);
  if (dashSidebarClose) dashSidebarClose.addEventListener("click", closeDashSidebar);
  if (dashSidebarOverlay) dashSidebarOverlay.addEventListener("click", closeDashSidebar);
  if (dashBrandBtn) dashBrandBtn.addEventListener("click", () => navigateTo("dashboard"));
  if (dashSidebarLogout) dashSidebarLogout.addEventListener("click", lockOrSignOut);
  if (dashTopLogout) dashTopLogout.addEventListener("click", lockOrSignOut);

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && state.currentView === "dashboard") {
      e.preventDefault();
      if (dashSearchInput) dashSearchInput.focus();
    }
  });

  // ==================== UNIFIED BILINGUAL CONVERSATIONAL AI AGENT ENGINE ====================
  const KNOWLEDGE_BASE = [
    {
      id: "recursion",
      match: /\brecursion|recursive|base case\b/i,
      en: "Recursion is when a function solves a problem by calling itself on a smaller input until it hits a **base case**.\n\nExample (Factorial):\nfact(n) = n == 0 ? 1 : n * fact(n - 1)\n\nKey rule: Always write the base case first so it doesn't cause a stack overflow.",
      hi: "Recursion ka matlab hai jab ek function khud ko chhote input par call karta hai jab tak **base case** na aa jaye.\n\nExample (Factorial):\nfact(n) = n == 0 ? 1 : n * fact(n - 1)\n\nTip: Hamesha base case sabse pehle likho taaki infinite loop / stack overflow na ho.",
      example: "Trace fact(3): 3 * fact(2) -> 3 * 2 * fact(1) -> 3 * 2 * 1 * 1 = 6.",
    },
    {
      id: "binary search",
      match: /\bbinary search|sorted array|log n\b/i,
      en: "Binary Search finds an element in a **sorted** array in O(log N) time by halving the search space each step.\n\nSteps:\n1. mid = low + Math.floor((high - low) / 2)\n2. If arr[mid] === target -> return mid\n3. Else shift low = mid + 1 or high = mid - 1.",
      hi: "Binary Search **sorted** array mein element ko O(log N) time mein dhoondhta hai — har step par half array skip kar deta hai.\n\nFormula: mid = low + Math.floor((high - low) / 2)\nAgar target chhota hai toh left half dekho, bada hai toh right half.",
      example: "In [2, 5, 8, 12, 16, 23] searching 16 checks index 2 (8), then 4 (16) -> found in 2 steps!",
    },
    {
      id: "array vs linked list",
      match: /\barray|linked list|linkedlist\b/i,
      en: "**Array vs Linked List**:\n• Array: Contiguous memory, O(1) index access, slower middle insert/delete O(N).\n• Linked List: Non-contiguous nodes with pointers, O(N) access, fast O(1) insert/delete at known node.",
      hi: "**Array vs Linked List**:\n• Array mein data lagatar memory mein hota hai -> index se O(1) access milta hai.\n• Linked List mein har node agle node ka pointer rakhta hai -> insert/delete fast hota hai, par index access O(N) lagta hai.",
      example: "Use Arrays for fast lookups (Two Sum); use Linked Lists for LRU Cache or frequent insertions.",
    },
    {
      id: "dynamic programming",
      match: /\bdp\b|dynamic programming|memoization|tabulation/i,
      en: "Dynamic Programming (DP) optimizes recursive problems with **overlapping subproblems** by storing answers.\n\n• Memoization (Top-Down): Recursion + cache.\n• Tabulation (Bottom-Up): Iterative table from base cases.",
      hi: "Dynamic Programming (DP) ka use tab hota hai jab same subproblems baar-baar repeat ho rahe hon. Hum answer save kar lete hain taaki dubara calculate na karna pade.\n\n1. Top-Down (Memoization)\n2. Bottom-Up (Tabulation)",
      example: "Fibonacci: fib(5) needs fib(3) twice — caching turns O(2^N) into O(N)!",
    },
    {
      id: "graph",
      match: /\bgraph|bfs|dfs|dijkstra|topological\b/i,
      en: "Graphs model networks (nodes + edges).\n• **BFS** (Queue): Level-by-level, great for shortest path in unweighted graphs.\n• **DFS** (Recursion/Stack): Deep exploration, great for cycles, islands, and topological sort.",
      hi: "Graph nodes aur edges ka network hota hai.\n• **BFS** (Queue): Level by level chalta hai — unweighted shortest path ke liye best.\n• **DFS** (Stack/Recursion): Depth mein jata hai — cycle detection aur connected components ke liye best.",
      example: "Try 'Course Schedule II' in Coding Arena to practice Topological Sort (BFS/DFS)!",
    },
    {
      id: "react",
      match: /\breact|usestate|useeffect|component|jsx|hooks\b/i,
      en: "React builds UIs using reusable **components**.\n• **Props**: Data passed from parent to child (read-only).\n• **State (`useState`)**: Component's internal reactive data.\n• **`useEffect`**: Runs side effects like API calls after render.",
      hi: "React mein UI chhote reusable **components** se banta hai.\n• **Props**: Parent se child ko data bhejne ke liye.\n• **State (`useState`)**: Component ka apna data jo change hone par UI update karta hai.\n• **`useEffect`**: API fetch ya side effects ke liye.",
      example: "const [count, setCount] = useState(0); — calling setCount(count + 1) re-renders cleanly!",
    },
    {
      id: "javascript async",
      match: /\basync|await|promise|javascript|closure|event loop\b/i,
      en: "JavaScript handles asynchronous tasks (API calls, timers) without blocking the UI using **Promises** and **async/await**.\n\nExample:\nasync function load() {\n  const res = await fetch(url);\n  return await res.json();\n}",
      hi: "JavaScript mein **Promises** aur **async/await** use hote hain taaki API calls ya timers main thread ko block na karein.\n\n`await` promise complete hone ka wait karta hai bina code ko messy callbacks mein dale.",
      example: "Always wrap `await fetch(...)` in `try { ... } catch (err) { ... }` to handle network errors!",
    },
    {
      id: "rest api",
      match: /\bapi|rest|http|backend|express|node\b/i,
      en: "A **REST API** lets your frontend talk to a backend server using HTTP methods:\n• `GET` (read data)\n• `POST` (create)\n• `PUT/PATCH` (update)\n• `DELETE` (remove)\nResponses usually return JSON with status codes like `200`, `201`, `400`, `404`.",
      hi: "**REST API** frontend aur backend ke beech bridge hai HTTP methods ke through:\n• `GET` data laane ke liye\n• `POST` naya data bhejne ke liye\n• `PUT/PATCH` update aur `DELETE` hatane ke liye.",
      example: "POST /api/login with { email, password } -> Server validates & returns 200 OK + JWT token.",
    },
    {
      id: "python",
      match: /\bpython|django|flask|pandas|numpy\b/i,
      en: "Python is clean, beginner-friendly, and dominant in **AI/ML, Backend (FastAPI/Django), and Automation**.\nStart with: variables, lists/dicts, functions, OOP, and then pick either Web (FastAPI) or AI (NumPy/Pandas/Scikit-Learn).",
      hi: "Python syntax bahut easy hai aur **AI/ML, Backend (Django/FastAPI), aur Automation** mein sabse zyada use hoti hai.\nStart karo: lists, dicts, functions, aur phir projects banao!",
      example: "List comprehension: squares = [x*x for x in range(1, 6)] -> [1, 4, 9, 16, 25]",
    },
    {
      id: "hackathon",
      match: /\bhackathon|sih|smart india|teamforge|idea|project idea\b/i,
      en: "To win hackathons like **SIH** or **Tata Imagination**:\n1. Pick a real pain point with measurable impact.\n2. Build a working live prototype (don't spend 80% time on slides).\n3. Team up via **TeamForge**: 1 Frontend, 1 Backend, 1 AI/ML, 1 UI/Pitch lead.",
      hi: "Hackathon (jaise **SIH 2025**) jeetne ke 3 golden rules:\n1. Real problem solve karo jiska demo dikh sake.\n2. Working prototype par focus karo, sirf PPT par nahi.\n3. **TeamForge** par balanced squad banao (Frontend + Backend + AI/Design).",
      example: "Hot ideas: AI Campus Placement Coach, Smart Crop/Waste Vision App, or FinTech Student Budgeter.",
    },
    {
      id: "sql",
      match: /\bsql|database|mysql|postgres|mongodb\b/i,
      en: "**SQL vs NoSQL**:\n• SQL (PostgreSQL/MySQL): Structured tables, strict schema, ACID transactions, JOINs.\n• NoSQL (MongoDB): Flexible JSON documents, great for rapid prototyping.",
      hi: "**SQL vs NoSQL**:\n• SQL (MySQL/Postgres) mein data tables/rows mein hota hai — banking/orders ke liye best.\n• NoSQL (MongoDB) mein JSON documents hote hain — flexible schemas ke liye fast hai.",
      example: "SELECT name, score FROM users WHERE score > 80 ORDER BY score DESC;",
    },
  ];

  const QUIZ_BANK = [
    {
      q: "What is the worst-case time complexity of Binary Search on a sorted array of size N?",
      options: ["A) O(N)", "B) O(log N)", "C) O(N log N)", "D) O(1)"],
      correct: "b",
      explain: "Correct! Binary Search cuts the search interval in half on each step, giving O(log N).",
    },
    {
      q: "Which React hook is used to run side effects like fetching data after a component renders?",
      options: ["A) useState", "B) useRef", "C) useEffect", "D) useMemo"],
      correct: "c",
      explain: "Spot on! `useEffect` handles side effects such as API calls, subscriptions, and timers.",
    },
    {
      q: "Which data structure uses FIFO (First In, First Out) order — commonly used in BFS?",
      options: ["A) Stack", "B) Queue", "C) Hash Map", "D) Binary Tree"],
      correct: "b",
      explain: "Yes! A Queue follows FIFO and is the standard structure for Breadth-First Search (BFS).",
    },
  ];

  const aiMemory = {
    lastConcept: null,
    activeQuiz: null,
    quizIndex: 0,
  };

  function isHinglishText(text) {
    return /\b(mujhe|mera|meri|kya|kaise|hai|hoon|hu|sikhna|seekhna|batao|samjhao|karna|chahiye|bhai|yaar|aur|nahi|nhi|banao|bolo|haan|ha|acha|theek|kuch|ko|se|mein|par|krna|sikho|sikha|padhna)\b/i.test(
      text
    );
  }

  function showTypingIndicator(container, bubbleClass) {
    if (!container) return null;
    const typingEl = document.createElement("div");
    typingEl.className = `${bubbleClass} typing-indicator`;
    typingEl.innerHTML = `<span class="ai-typing-dots" aria-label="AI is typing"><span></span><span></span><span></span></span>`;
    container.appendChild(typingEl);
    container.scrollTop = container.scrollHeight;
    return typingEl;
  }

  function appendFastBubble(container, bubbleClass, text, quickReplies = [], onReplyClick = null) {
    if (!container) return;
    const bubble = document.createElement("div");
    bubble.className = bubbleClass;
    const textNode = document.createElement("span");
    textNode.textContent = text;
    bubble.appendChild(textNode);

    if (quickReplies.length > 0 && onReplyClick) {
      const actions = document.createElement("div");
      actions.className = "sp-msg-actions";
      quickReplies.forEach((label) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sp-reply-pill";
        btn.textContent = label;
        btn.addEventListener("click", () => onReplyClick(label));
        actions.appendChild(btn);
      });
      bubble.appendChild(actions);
    }

    container.appendChild(bubble);
    container.scrollTop = container.scrollHeight;
  }

  function streamBubbleReply(container, bubbleClass, text, quickReplies = [], onReplyClick = null, onDone = null, registerTimer = null) {
    if (!container) return;
    const typingEl = showTypingIndicator(container, bubbleClass);
    const thinkingDelay = 120;

    const t1 = setTimeout(() => {
      if (typingEl && typingEl.parentNode) typingEl.remove();

      const bubble = document.createElement("div");
      bubble.className = bubbleClass;
      const textNode = document.createElement("span");
      bubble.appendChild(textNode);
      container.appendChild(bubble);

      const words = text.split(/(\s+)/);
      let idx = 0;

      function step() {
        const chunk = words.slice(idx, idx + 8).join("");
        textNode.textContent += chunk;
        idx += 8;
        container.scrollTop = container.scrollHeight;

        if (idx < words.length) {
          const t2 = setTimeout(step, 8);
          if (registerTimer) registerTimer(t2);
        } else {
          if (quickReplies.length > 0 && onReplyClick) {
            const actions = document.createElement("div");
            actions.className = "sp-msg-actions";
            quickReplies.forEach((label) => {
              const btn = document.createElement("button");
              btn.type = "button";
              btn.className = "sp-reply-pill";
              btn.textContent = label;
              btn.addEventListener("click", () => onReplyClick(label));
              actions.appendChild(btn);
            });
            bubble.appendChild(actions);
            container.scrollTop = container.scrollHeight;
          }
          if (onDone) onDone();
        }
      }

      step();
    }, thinkingDelay);
    if (registerTimer) registerTimer(t1);
  }

  const SKILL_CATALOG = [
    { match: /full[\s-]?stack|mern|web dev|website|html|css/i, label: "Full-Stack Web Development" },
    { match: /\breact\b|next\.?js/i, label: "React & Modern Frontend" },
    { match: /\bnode\.?js\b|express|backend/i, label: "Backend Development (Node.js & APIs)" },
    { match: /\bjavascript\b|\bjs\b|typescript/i, label: "JavaScript & TypeScript" },
    { match: /\bdsa\b|data structure|algorithm|placement|coding interview|leetcode/i, label: "DSA & Coding Interviews" },
    { match: /\bc\+\+\b|\bcpp\b/i, label: "C++ & DSA Foundations" },
    { match: /\bjava\b|spring/i, label: "Java & Backend Engineering" },
    { match: /\bai\b|\bml\b|machine learning|deep learning|data science|genai/i, label: "Python, AI & Machine Learning" },
    { match: /\bpython\b/i, label: "Python Programming" },
    { match: /android|kotlin/i, label: "Android Development (Kotlin)" },
    { match: /flutter|react native|mobile app|app dev/i, label: "Mobile App Development" },
    { match: /cyber[\s-]?security|ethical hacking|hacking/i, label: "Cybersecurity & Ethical Hacking" },
    { match: /cloud|aws|devops|docker|kubernetes/i, label: "Cloud & DevOps" },
    { match: /\bsql\b|database|mongodb|postgres/i, label: "SQL & Databases" },
    { match: /ui[\s/]?ux|figma|design/i, label: "UI/UX Design" },
    { match: /blockchain|web3|solidity/i, label: "Blockchain & Web3" },
    { match: /\brust\b/i, label: "Rust Programming" },
    { match: /\bgolang\b|\bgo\b/i, label: "Go (Golang) Backend" },
  ];

  function extractSkillTopic(text) {
    const found = SKILL_CATALOG.find((item) => item.match.test(text));
    if (found) return found.label;

    // Only accept short direct skill phrases (e.g. "System Design", "Ruby") if NOT a question/advice sentence
    const isQuestionOrSentence =
      /\b(kya|kaise|kaun|konsa|recommend|recomend|suggest|advice|first year|1st year|2nd year|second year|3rd year|third year|should i|can you|help me|confused|which|what|why|how|skill|skills)\b/i.test(
        text
      ) || text.split(/\s+/).length > 4;

    if (isQuestionOrSentence) return null;

    const cleaned = text
      .replace(/i want to learn|teach me|learn|roadmap for/gi, "")
      .trim();
    if (!cleaned || cleaned.length < 2) return null;
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }

  function buildAdviceOrComparisonReply(text, firstName, hinglish) {
    // Comparison questions (e.g. Python vs Java, Web vs App)
    if (/\bvs\b|or\b|better|farak|difference between/i.test(text)) {
      if (/python/i.test(text) && /java/i.test(text)) {
        return {
          text: hinglish
            ? `**Python vs Java**:\n• **Python**: Syntax bahut easy hai — 1st year beginners, AI/ML, aur fast scripting ke liye best.\n• **Java**: Placements, enterprise backend (Spring Boot), aur OOPs strong karne ke liye solid hai.\n\nAgar AI/ML ya jaldi start karna hai toh **Python** lo; agar backend/placements target hai toh **Java/C++** best rahega. Aap kaunsa choose karna chahoge?`
            : `**Python vs Java**:\n• **Python**: Super beginner-friendly, fastest for AI/ML, data science, and quick prototypes.\n• **Java**: Strong OOP discipline, widely used in enterprise backends and campus placements.\n\nWhich direction sounds closer to your goal?`,
          replies: ["Python Programming", "Java & Backend Engineering", "C++ & DSA Foundations"],
        };
      }
      if (/web/i.test(text) && /(app|android|mobile|flutter)/i.test(text)) {
        return {
          text: hinglish
            ? `**Web Dev vs App Dev**:\n• **Web Dev (HTML, CSS, JS, React)**: Seekhna easy hai, har laptop par chalta hai, aur hackathon + freelance projects jaldi bante hain.\n• **App Dev (Kotlin / Flutter)**: Phone apps banane mein maza aata hai aur mobile internships ke liye badhiya hai.\n\n1st year mein ho toh **Web Development** se start karna fastest rehta hai! Kya hum Web Dev ka roadmap banayein?`
            : `**Web Dev vs App Dev**:\n• **Web Dev**: Fastest to learn, works on every device, huge demand in hackathons and internships.\n• **App Dev**: Great if you love mobile experiences (Kotlin or Flutter).\n\nWant to start with Web Development or Mobile App Dev?`,
          replies: ["Full-Stack Web Development", "Mobile App Development"],
        };
      }
    }

    // 1st year student asking for skill recommendations
    if (/first year|1st year|fresher|abhi start|starting college/i.test(text)) {
      return {
        text: hinglish
          ? `1st year mein coding start karna bahut smart step hai ${firstName}! 👍 Abhi tension lene ki zaroorat nahi — step-by-step start karte hain.\n\nMere top 3 recommendations 1st year ke liye:\n1. **C++ ya Python + Basic Logic**: Coding mindset aur future placements ki base strong karne ke liye.\n2. **Web Development (HTML, CSS, JS, React)**: Taaki aap 1-2 mahine mein apni khud ki websites aur hackathon projects bana sako.\n3. **Git & GitHub**: Apne projects online save aur showcase karne ke liye.\n\nBatao inme se sabse pehle kaunsi skill seekhna chahoge? Main usi ka custom roadmap bana dunga!`
          : `Starting in your 1st year is the best advantage you can have, ${firstName}! 👍 Here are my top 3 skill recommendations for 1st-year students:\n\n1. **Python or C++ Basics**: Builds strong problem-solving logic early.\n2. **Web Development (HTML, CSS, JS, React)**: Lets you build real projects & participate in hackathons within weeks.\n3. **Git & GitHub**: Essential for saving and showcasing your projects.\n\nWhich one excites you most? Pick one and I'll build your custom path!`,
        replies: [
          "Full-Stack Web Development",
          "Python Programming",
          "C++ & DSA Foundations",
          "Python, AI & Machine Learning",
        ],
      };
    }

    // 2nd / 3rd / 4th year or Internship / Placement advice
    if (/2nd year|second year|3rd year|third year|final year|4th year|internship|placement|job/i.test(text)) {
      return {
        text: hinglish
          ? `Internships aur placements ke liye best combination yeh hai ${firstName}:\n1. **DSA (Arrays, Trees, Graphs, DP)** — Coding rounds clear karne ke liye.\n2. **Ek Development Stack** (Full-Stack Web Dev ya Backend/AI) — Resume mein 2-3 solid deployed projects ke liye.\n3. **Mock Interviews & Hackathons** — Practical confidence ke liye.\n\nAap abhi pehle **DSA** par focus karna chahte ho ya **Full-Stack Web Dev** par?`
          : `For internships and placements, the winning combo is:\n1. **DSA** (for online assessments & coding interviews).\n2. **One Development Stack** (Full-Stack Web, Backend, or AI/ML) with 2 deployed projects.\n\nWhich track should we build your roadmap for first?`,
        replies: ["DSA & Coding Interviews", "Full-Stack Web Development", "Python, AI & Machine Learning"],
      };
    }

    // Freelancing / Earning advice
    if (/freelanc|earn|paise|money|client/i.test(text)) {
      return {
        text: hinglish
          ? `Freelancing se earn karne ke liye fastest skills:\n1. **Frontend / Full-Stack Web Dev (React / Next.js + Tailwind)** — Startups aur local businesses ko websites chahiye hoti hain.\n2. **UI/UX Design (Figma)** — High demand with fast turnaround.\n3. **Python Automation / AI Chatbots** — Great niche freelance projects.\n\nKaunsi skill se start karein?`
          : `Fastest skills to start freelancing:\n1. **React / Next.js Web Development** (websites & landing pages for clients).\n2. **UI/UX Design with Figma**.\n3. **Python Automation & AI Integrations**.\n\nWhich one would you like a roadmap for?`,
        replies: ["Full-Stack Web Development", "UI/UX Design", "Python Programming"],
      };
    }

    // General recommendation / confused ("kya sikhu", "recommend skill")
    return {
      text: hinglish
        ? `Bilkul ${firstName}, main aapki help karta hoon! Pehle mujhe thoda batao:\n• Aapka interest kis cheez mein hai — **Websites banana**, **Mobile Apps**, **AI / Data Science**, ya **Coding Interviews (DSA)**?\n\nYa niche diye options mein se koi ek choose karo, main turant aapke level ke hisaab se plan bana dunga:`
        : `I'd love to help you choose, ${firstName}! Tell me what excites you most — building **Websites**, **Mobile Apps**, **AI & Machine Learning**, or **DSA for Coding Interviews**?\n\nOr tap one below and we'll build your roadmap together:`,
      replies: [
        "Full-Stack Web Development",
        "Python, AI & Machine Learning",
        "DSA & Coding Interviews",
        "Mobile App Development",
      ],
    };
  }

  function buildGeneralAgentReply(rawText) {
    const text = rawText.trim();
    const hinglish = isHinglishText(text);
    const firstName = (state.user ? state.user.name : "Developer").split(" ")[0];

    // 1. Check if awaiting quiz answer (A/B/C/D)
    if (aiMemory.activeQuiz && /^[abcd]\b/i.test(text)) {
      const choice = text.trim()[0].toLowerCase();
      const quiz = aiMemory.activeQuiz;
      aiMemory.activeQuiz = null;
      if (choice === quiz.correct) {
        return {
          text: hinglish
            ? `Bilkul sahi ${firstName}! ${quiz.explain}`
            : `Nice work, ${firstName}! ${quiz.explain}`,
          replies: ["Another quiz question", "Explain another concept"],
        };
      }
      return {
        text: hinglish
          ? `Close try! Sahi answer **${quiz.correct.toUpperCase()}** hai. ${quiz.explain}`
          : `Good try! The correct answer is **${quiz.correct.toUpperCase()}**. ${quiz.explain}`,
        replies: ["Another quiz question", "Explain this more"],
      };
    }

    // 2. Greetings & identity
    if (/^(hi+|hello+|hey+|hii+|namaste|hola|good (morning|evening|afternoon)|kya haal|kaise ho|how are you)\b/i.test(text)) {
      return {
        text: hinglish
          ? `Hey ${firstName}! Main bilkul badhiya hoon. Batao aaj kya help karun — koi coding concept samjhana hai, code debug karna hai, ya SkillPath AI mein apna custom roadmap banana hai?`
          : `Hey ${firstName}! I'm doing great and ready to help. Would you like to understand a concept, debug some code, take a quick quiz, or plan a learning roadmap?`,
        replies: ["Explain Recursion", "Quiz me", "Suggest a learning path"],
      };
    }

    if (/who are you|what can you do|tum kaun|kya kar sakte/i.test(text)) {
      return {
        text: hinglish
          ? `Main DevPrep AI Agent hoon! Main aapke saath chat karke:\n1. Coding & DSA concepts (English/Hinglish dono mein) samjha sakta hoon\n2. Aapke code errors debug karne mein help kar sakta hoon\n3. Quick quizzes le sakta hoon\n4. SkillPath AI mein aapke goal ke hisaab se custom roadmap bana sakta hoon.`
          : `I'm the DevPrep AI Agent! I can:\n1. Explain DSA, Web Dev, Python, and System Design clearly\n2. Help debug your code and analyze time complexity\n3. Run interactive coding quizzes\n4. Build a personalized learning roadmap in SkillPath AI.`,
        replies: ["Explain Binary Search", "Quiz me", "Help with my code"],
      };
    }

    if (/^(thanks|thank you|thx|shukriya|dhanyawad|nice|awesome|cool|ok|okay|done|great)\b/i.test(text)) {
      return {
        text: hinglish
          ? `Anytime ${firstName}! Koi aur doubt ho toh seedha pooch lena.`
          : `Anytime, ${firstName}! Let me know whenever you want to dive into the next topic.`,
        replies: ["Quiz me", "Give me a practice problem"],
      };
    }

    // 3. Quiz / Practice trigger
    if (/quiz|test me|another quiz|question do|practice problem|mcq/i.test(text)) {
      const quiz = QUIZ_BANK[aiMemory.quizIndex % QUIZ_BANK.length];
      aiMemory.quizIndex += 1;
      aiMemory.activeQuiz = quiz;
      return {
        text: `Quick Challenge:\n${quiz.q}\n\n${quiz.options.join("\n")}\n\nTap or type A, B, C, or D!`,
        replies: ["A", "B", "C", "D"],
      };
    }

    // 4. Follow-up example on last concept
    if (aiMemory.lastConcept && /example|aur|simpler|easy|detail|more/i.test(text)) {
      return {
        text: `${aiMemory.lastConcept.example}\n\nWant to test yourself on this or explore another topic?`,
        replies: ["Quiz me", "Explain another concept"],
      };
    }

    // 5. Knowledge Base lookup
    const topicHit = KNOWLEDGE_BASE.find((entry) => entry.match.test(text));
    if (topicHit) {
      aiMemory.lastConcept = topicHit;
      return {
        text: hinglish ? topicHit.hi : topicHit.en,
        replies: ["Give an example", "Quiz me", "Open SkillPath AI"],
      };
    }

    // 6. Code / Debug assistance
    if (/debug|error|bug|fix|help with my code|[{};()]|console\.log|def |function /i.test(text)) {
      const hasSnippet = /[{};()]|def |function |=>|for\s*\(|while\s*\(/i.test(text);
      if (hasSnippet) {
        const hints = [];
        if (/if\s*\([^=]*=[^=]/i.test(text)) hints.push("Check assignment `=` vs comparison `===` inside your `if` condition.");
        if (/for\s*\([^;]*;[^;]*<=[^;]*\.length/i.test(text)) hints.push("Watch out for `<= array.length` — it can cause an out-of-bounds / undefined read on the last iteration.");
        if (/while\s*\(/i.test(text) && !/break|return|\+\+|--/i.test(text)) hints.push("Make sure your `while` loop updates its condition so it doesn't run infinitely.");
        const hintText = hints.length > 0 ? hints.join("\n• ") : "Check edge cases (empty input, null/undefined, or off-by-one loop bounds) and trace with a small 3-element example.";
        return {
          text: hinglish
            ? `Maine aapka code dekha:\n• ${hintText}\n\nAgar exact error message bataoge toh main exact line fix bata dunga!`
            : `I looked at your snippet:\n• ${hintText}\n\nShare the exact error output if you want me to trace it line by line!`,
          replies: ["Explain time complexity", "Quiz me"],
        };
      }
      return {
        text: hinglish
          ? "Bilkul! Apna code snippet aur jo error aa raha hai wo yahan paste karo — main line-by-line bug aur time complexity check kar dunga."
          : "Sure! Paste your code snippet and the error or unexpected output here — I'll help trace the bug and time complexity.",
        replies: ["Explain time complexity", "Give me a practice problem"],
      };
    }

    if (/explain this concept|suggest a learning path/i.test(text)) {
      if (/learning path/i.test(text)) {
        return {
          text: "To build a personalized step-by-step roadmap, head to **SkillPath AI** in the sidebar and tell the agent what skill you want to learn!",
          replies: ["Open SkillPath AI", "Explain Graph BFS/DFS"],
        };
      }
      return {
        text: "Which concept would you like me to explain? You can ask about Recursion, Binary Search, DP, React Hooks, REST APIs, Python, or SQL!",
        replies: ["Explain Recursion", "Explain REST API", "Explain React Hooks"],
      };
    }

    // 6.5 Recommendation / Advice / Year / Comparison queries
    if (
      /recommend|recomend|suggest|advice|confused|konsa|kaun sa|konsi|kaunsi|kya sikhu|kya seekhu|first year|1st year|2nd year|second year|3rd year|third year|final year|4th year|internship|freelanc|\bvs\b|which is better/i.test(
        text
      )
    ) {
      return buildAdviceOrComparisonReply(text, firstName, hinglish);
    }

    // 7. Thoughtful general fallback (still conversational!)
    return {
      text: hinglish
        ? `"${text}" ek achha topic hai! Aap specifically iska concept samajhna chahte ho, code example dekhna chahte ho, ya SkillPath AI mein iska learning roadmap banana chahte ho?`
        : `Good question about "${text}"! Would you like me to break down its core concepts, show a practical code example, or turn it into a custom learning roadmap in SkillPath AI?`,
      replies: ["Open SkillPath AI", "Quiz me", "Explain Recursion"],
    };
  }

  const DEVPREP_SESSION_KEY = "devprep_ai_session_id";
  function getDevPrepSessionId() {
    try {
      let sid = sessionStorage.getItem(DEVPREP_SESSION_KEY);
      if (!sid) {
        sid = `devprep-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        sessionStorage.setItem(DEVPREP_SESSION_KEY, sid);
      }
      return sid;
    } catch (_) {
      return "devprep-default-session";
    }
  }

  const activeChatJobs = {};

  function beginChatJob(key, sendBtn, stopBtn, onAbort) {
    stopChatJob(key, true);
    const controller = new AbortController();
    const job = { controller, timerId: null, sendBtn, stopBtn, onAbort, stopped: false };
    activeChatJobs[key] = job;
    if (sendBtn) sendBtn.classList.add("hidden");
    if (stopBtn) stopBtn.classList.remove("hidden");
    return job;
  }

  function finishChatJob(key) {
    const job = activeChatJobs[key];
    if (!job) return;
    if (job.timerId) clearTimeout(job.timerId);
    if (job.sendBtn) job.sendBtn.classList.remove("hidden");
    if (job.stopBtn) job.stopBtn.classList.add("hidden");
    delete activeChatJobs[key];
  }

  function stopChatJob(key, silent = false) {
    const job = activeChatJobs[key];
    if (!job) return;
    job.stopped = true;
    try {
      job.controller.abort();
    } catch (_) {}
    if (job.timerId) clearTimeout(job.timerId);
    if (job.sendBtn) job.sendBtn.classList.remove("hidden");
    if (job.stopBtn) job.stopBtn.classList.add("hidden");
    if (!silent && job.onAbort) job.onAbort();
    delete activeChatJobs[key];
  }

  async function callDevPrepAI({ chatInput, section, context = {}, signal }) {
    try {
      const headers = { "Content-Type": "application/json" };

      const res = await fetch("/api/devprep-ai", {
        method: "POST",
        headers,
        signal,
        body: JSON.stringify({
          chatInput,
          sessionId: getDevPrepSessionId(),
          section,
          userName: (state.user && state.user.name) || "Developer",
          context,
        }),
      });
      if (!res.ok) return { ok: false };
      const json = await res.json();
      if (json && json.ok && json.data && typeof json.data.reply === "string") {
        return { ok: true, data: json.data };
      }
      return { ok: false, error: json && json.error };
    } catch (err) {
      if (err && err.name === "AbortError") return { ok: false, aborted: true };
      return { ok: false };
    }
  }

  // DevPrep AI Mentor chat (Dashboard Home right widget)
  const mentorChatLog = document.getElementById("mentor-chat-log");
  const mentorForm = document.getElementById("mentor-form");
  const mentorInput = document.getElementById("mentor-input");
  const mentorSendBtn = document.getElementById("mentor-send-btn");
  const mentorStopBtn = document.getElementById("mentor-stop-btn");
  const mentorChips = document.querySelectorAll("[data-mentor-prompt]");

  if (mentorStopBtn) {
    mentorStopBtn.addEventListener("click", () => stopChatJob("mentor"));
  }

  async function sendMentorMessage(promptText) {
    if (!mentorChatLog || !promptText) return;
    if (promptText === "Open SkillPath AI") {
      navigateTo("skillpath");
      return;
    }

    const userBubble = document.createElement("div");
    userBubble.className = "mentor-bubble user";
    userBubble.textContent = promptText;
    mentorChatLog.appendChild(userBubble);
    mentorChatLog.scrollTop = mentorChatLog.scrollHeight;

    const typingBubble = document.createElement("div");
    typingBubble.className = "mentor-bubble";
    typingBubble.innerHTML = `<div class="ai-typing-dots"><span></span><span></span><span></span></div>`;
    mentorChatLog.appendChild(typingBubble);
    mentorChatLog.scrollTop = mentorChatLog.scrollHeight;

    const job = beginChatJob("mentor", mentorSendBtn, mentorStopBtn, () => {
      if (typingBubble.parentNode) typingBubble.remove();
      appendFastBubble(mentorChatLog, "mentor-bubble", "⏹ Stopped.");
    });

    const liveRes = await callDevPrepAI({
      chatInput: promptText,
      section: "mentor",
      context: { currentView: state.currentView },
      signal: job.controller.signal,
    });

    if (job.stopped || liveRes.aborted) return;
    typingBubble.remove();

    if (liveRes.ok) {
      const ai = liveRes.data;
      appendFastBubble(
        mentorChatLog,
        "mentor-bubble",
        ai.reply,
        Array.isArray(ai.quickReplies) ? ai.quickReplies : [],
        sendMentorMessage
      );
      finishChatJob("mentor");
      return;
    }

    const reply = buildGeneralAgentReply(promptText);
    streamBubbleReply(
      mentorChatLog,
      "mentor-bubble",
      reply.text,
      reply.replies || [],
      sendMentorMessage,
      () => finishChatJob("mentor"),
      (tid) => {
        job.timerId = tid;
      }
    );
  }

  mentorChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      sendMentorMessage(chip.getAttribute("data-mentor-prompt"));
    });
  });

  if (mentorForm) {
    mentorForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = mentorInput.value.trim();
      if (!text) return;
      mentorInput.value = "";
      sendMentorMessage(text);
    });
  }

  // ==================== SKILLPATH AI CONVERSATIONAL AGENT & PATH GENERATOR ====================
  const spChatMessages = document.getElementById("sp-chat-messages");
  const spChatForm = document.getElementById("sp-chat-form");
  const spChatInput = document.getElementById("sp-chat-input");
  const spSendBtn = document.getElementById("sp-send-btn");
  const spStopBtn = document.getElementById("sp-stop-btn");
  const spStarterChips = document.getElementById("sp-starter-chips");
  const spResetBtn = document.getElementById("sp-reset-btn");
  const spAgentStage = document.getElementById("sp-agent-stage");
  const spEmptyState = document.getElementById("sp-empty-state");
  const spGeneratedPath = document.getElementById("sp-generated-path");
  const spPathTitle = document.getElementById("sp-path-title");
  const spPathMeta = document.getElementById("sp-path-meta");
  const spProgressPct = document.getElementById("sp-progress-pct");
  const spProgressFill = document.getElementById("sp-progress-fill");
  const spModulesList = document.getElementById("sp-modules-list");

  const spState = {
    hasGenerated: false,
    pendingTopic: "",
    activeTopicTitle: "",
    level: "Beginner",
    timeline: "4 Weeks",
    modules: [],
  };

  const ROADMAP_TEMPLATES = [
    {
      match: /web|react|frontend|html|css|javascript|full[\s-]?stack|mern|next/i,
      title: "Full-Stack Web Development",
      modules: [
        {
          title: "Week 1: Modern HTML5, CSS3 & Responsive Layouts",
          detail: "Semantic HTML, Flexbox, CSS Grid, and mobile-first breakpoints.",
        },
        {
          title: "Week 2: JavaScript ES6+ & Async Programming",
          detail: "DOM manipulation, closures, Fetch API, Promises, and async/await.",
        },
        {
          title: "Week 3: React Components, State & Routing",
          detail: "Hooks (useState, useEffect), reusable UI components, and REST integration.",
        },
        {
          title: "Week 4: Node.js, Express APIs & Database Project",
          detail: "Authentication, MongoDB/PostgreSQL CRUD, and deploying a full-stack app.",
        },
      ],
    },
    {
      match: /dsa|algorithm|interview|placement|coding|leetcode|cpp|c\+\+|java/i,
      title: "DSA & Coding Interview Prep",
      modules: [
        {
          title: "Week 1: Arrays, Strings, Hashing & Two Pointers",
          detail: "Sliding window, prefix sums, frequency maps, and 15 core problems.",
        },
        {
          title: "Week 2: Recursion, Linked Lists, Stacks & Queues",
          detail: "Fast/slow pointers, monotonic stacks, and backtracking patterns.",
        },
        {
          title: "Week 3: Trees, Binary Search & Heaps",
          detail: "DFS/BFS traversals, BST properties, priority queues, and binary search on answers.",
        },
        {
          title: "Week 4: Graphs, Dynamic Programming & Mock Battles",
          detail: "Shortest paths, topological sort, 1D/2D DP, and timed 1v1 Coding Arena rounds.",
        },
      ],
    },
    {
      match: /\bai\b|\bml\b|machine learning|python|data science|deep learning|genai/i,
      title: "Python, AI & Machine Learning",
      modules: [
        {
          title: "Week 1: Python Foundations, NumPy & Pandas",
          detail: "Data structures, vectorized arrays, data cleaning, and exploratory analysis.",
        },
        {
          title: "Week 2: Supervised ML with Scikit-Learn",
          detail: "Linear/Logistic regression, decision trees, evaluation metrics, and cross-validation.",
        },
        {
          title: "Week 3: Neural Networks & PyTorch Essentials",
          detail: "Backpropagation, CNNs/Transformers overview, and training your first model.",
        },
        {
          title: "Week 4: LLM Apps, RAG & Portfolio Deployment",
          detail: "Prompt engineering, embeddings, API integration, and deploying an AI demo.",
        },
      ],
    },
    {
      match: /android|kotlin|flutter|mobile|app dev|ios|react native/i,
      title: "Mobile App Development",
      modules: [
        {
          title: "Week 1: Language Core & UI Components",
          detail: "Kotlin/Dart fundamentals, layouts, theming, and responsive mobile screens.",
        },
        {
          title: "Week 2: Navigation, State Management & Forms",
          detail: "Multi-screen routing, ViewModel/Provider state, and input validation.",
        },
        {
          title: "Week 3: REST APIs, Local Storage & Auth",
          detail: "Networking, offline caching, Firebase/JWT login, and push notifications.",
        },
        {
          title: "Week 4: Performance Polish & Play Store Release",
          detail: "Testing on multiple screen sizes, animations, and building release APK/AAB.",
        },
      ],
    },
  ];

  function buildCustomModules(rawTopic, level, timeline) {
    const matched = ROADMAP_TEMPLATES.find((tpl) => tpl.match.test(rawTopic));
    if (matched) {
      return {
        title: matched.title,
        modules: matched.modules.map((m) => ({ ...m, done: false })),
      };
    }

    const cleanTopic = rawTopic
      .replace(/i want to learn|teach me|build a roadmap for|roadmap for|mujhe|sikhna hai|seekhna hai|sikhao|learn|from scratch|for placements|please/gi, "")
      .trim() || "Software Engineering";
    const formatted = cleanTopic.charAt(0).toUpperCase() + cleanTopic.slice(1);

    return {
      title: formatted,
      modules: [
        {
          title: `Phase 1: Core Fundamentals of ${formatted}`,
          detail: `Set up your environment, master syntax/concepts, and build mini ${level.toLowerCase()} exercises.`,
          done: false,
        },
        {
          title: `Phase 2: Practical Patterns & Problem Solving`,
          detail: `Apply ${formatted} to real coding challenges and strengthen debugging & architecture habits.`,
          done: false,
        },
        {
          title: `Phase 3: Hands-On Guided Project`,
          detail: `Build a deployable ${formatted} project in ${timeline} with clean documentation.`,
          done: false,
        },
        {
          title: `Phase 4: Portfolio, Optimization & Interview Readiness`,
          detail: `Review best practices, optimize performance, and practice explaining your ${formatted} work.`,
          done: false,
        },
      ],
    };
  }

  function appendSpMessage(sender, text, quickReplies = [], instant = false) {
    if (!spChatMessages) return;
    if (sender === "user" || instant) {
      const msg = document.createElement("div");
      msg.className = `sp-msg ${sender}`;
      msg.textContent = text;

      if (quickReplies.length > 0 && sender === "agent") {
        const actions = document.createElement("div");
        actions.className = "sp-msg-actions";
        quickReplies.forEach((label) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "sp-reply-pill";
          btn.textContent = label;
          btn.addEventListener("click", () => handleSkillPathUserInput(label));
          actions.appendChild(btn);
        });
        msg.appendChild(actions);
      }

      spChatMessages.appendChild(msg);
      spChatMessages.scrollTop = spChatMessages.scrollHeight;
      return;
    }

    streamBubbleReply(
      spChatMessages,
      "sp-msg agent",
      text,
      quickReplies,
      handleSkillPathUserInput
    );
  }

  function persistSkillPathToServer() {
    if (!authToken || !spState.hasGenerated) return;
    apiRequest("/api/skillpath", {
      method: "PUT",
      body: {
        hasGenerated: spState.hasGenerated,
        title: spState.activeTopicTitle,
        level: spState.level,
        timeline: spState.timeline,
        modules: spState.modules,
      },
    });
  }

  function renderGeneratedRoadmap(syncToServer = true) {
    if (!spGeneratedPath || !spEmptyState || !spModulesList) return;

    spEmptyState.classList.add("hidden");
    spGeneratedPath.classList.remove("hidden");

    spPathTitle.textContent = spState.activeTopicTitle;
    spPathMeta.textContent = `${spState.level} • ${spState.timeline}`;

    const total = spState.modules.length || 1;
    const completed = spState.modules.filter((m) => m.done).length;
    const pct = Math.round((completed / total) * 100);
    spProgressPct.textContent = `${pct}% Done`;
    spProgressFill.style.width = `${pct}%`;

    spModulesList.innerHTML = "";
    spState.modules.forEach((mod, idx) => {
      const item = document.createElement("div");
      item.className = `sp-module-item${mod.done ? " done" : ""}`;

      const top = document.createElement("div");
      top.className = "sp-mod-top";

      const title = document.createElement("strong");
      title.textContent = mod.title;

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "sp-mod-btn";
      toggleBtn.textContent = mod.done ? "Completed ✓" : "Mark Done";
      toggleBtn.addEventListener("click", () => {
        spState.modules[idx].done = !spState.modules[idx].done;
        renderGeneratedRoadmap(true);
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "sp-mod-btn";
      delBtn.title = "Remove module";
      delBtn.textContent = "×";
      delBtn.style.padding = "4px 9px";
      delBtn.addEventListener("click", () => {
        spState.modules.splice(idx, 1);
        renderGeneratedRoadmap(true);
      });

      const btnGroup = document.createElement("div");
      btnGroup.style.display = "flex";
      btnGroup.style.gap = "6px";
      btnGroup.appendChild(toggleBtn);
      btnGroup.appendChild(delBtn);

      top.appendChild(title);
      top.appendChild(btnGroup);

      const sub = document.createElement("p");
      sub.className = "sp-mod-sub";
      sub.textContent = mod.detail;

      item.appendChild(top);
      item.appendChild(sub);
      spModulesList.appendChild(item);
    });

    if (syncToServer) persistSkillPathToServer();
    if (typeof renderDashboardHome === "function") renderDashboardHome();
  }

  const spManualStartBtn = document.getElementById("sp-manual-start-btn");
  if (spManualStartBtn) {
    spManualStartBtn.addEventListener("click", () => {
      const topic = prompt("Enter a title for your custom roadmap:", "My Custom Dev Roadmap");
      if (!topic || !topic.trim()) return;
      spState.hasGenerated = true;
      spState.activeTopicTitle = topic.trim();
      spState.level = "Custom";
      spState.timeline = "Self-Paced";
      spState.modules = [
        { title: "Step 1: Foundation", detail: "Customize or add your own modules below.", done: false },
      ];
      if (spAgentStage) spAgentStage.textContent = "Custom Path ✓";
      if (spStarterChips) spStarterChips.classList.add("hidden");
      renderGeneratedRoadmap(true);
    });
  }

  const spAddModForm = document.getElementById("sp-add-mod-form");
  const spAddModTitle = document.getElementById("sp-add-mod-title");
  const spAddModDetail = document.getElementById("sp-add-mod-detail");
  if (spAddModForm) {
    spAddModForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = spAddModTitle?.value.trim();
      if (!title) return;
      const detail = spAddModDetail?.value.trim() || "Custom learning milestone";
      spState.hasGenerated = true;
      spState.modules.push({ title, detail, done: false });
      if (spAddModTitle) spAddModTitle.value = "";
      if (spAddModDetail) spAddModDetail.value = "";
      renderGeneratedRoadmap(true);
      showToast("Custom module added to roadmap ✓");
    });
  }

  function detectLevelAndTimeline(text) {
    let level = spState.level;
    if (/intermediate|some experience|already know|thoda aata/i.test(text)) level = "Intermediate";
    else if (/advanced|pro|expert/i.test(text)) level = "Advanced";
    else if (/beginner|scratch|new|basic|zero|shuru/i.test(text)) level = "Beginner";

    let timeline = spState.timeline;
    const weekMatch = text.match(/(\d+)\s*(week|hafte)/i);
    const monthMatch = text.match(/(\d+)\s*(month|mahine)/i);
    if (weekMatch) timeline = `${weekMatch[1]} Weeks`;
    else if (monthMatch) timeline = `${Number(monthMatch[1]) * 4} Weeks`;
    else if (/fast|short|quick|jaldi/i.test(text)) timeline = "2 Weeks";
    else if (/placement|interview/i.test(text)) timeline = "6 Weeks";

    return { level, timeline };
  }

  function generateRoadmapFromChat(topicText, detailsText = "") {
    const combined = `${topicText} ${detailsText}`.trim();
    const hinglish = isHinglishText(combined);
    const { level, timeline } = detectLevelAndTimeline(combined);
    const built = buildCustomModules(topicText, level, timeline);

    spState.hasGenerated = true;
    spState.pendingTopic = "";
    spState.activeTopicTitle = `Custom Path: ${built.title}`;
    spState.level = level;
    spState.timeline = timeline;
    spState.modules = built.modules;

    if (spAgentStage) spAgentStage.textContent = "Path Generated ✓";
    if (spStarterChips) spStarterChips.classList.add("hidden");

    setTimeout(() => renderGeneratedRoadmap(), 380);
    appendSpMessage(
      "agent",
      hinglish
        ? `Ready! Maine aapke liye "${built.title}" ka ${level} (${timeline}) roadmap right side mein bana diya hai.\n\nAap modules ko complete mark kar sakte ho, aur mujhse kisi bhi week ko explain karne, project add karne, ya quiz lene ke liye bol sakte ho.`
        : `Done! I built your ${level} ${timeline} roadmap for "${built.title}" on the right.\n\nYou can check off modules as you progress, ask me to explain any week, take a quiz, or customize the plan anytime!`,
      ["Add a capstone project", "Make it 2 weeks fast-track", "Quiz me on this"]
    );
  }

  if (spStopBtn) {
    spStopBtn.addEventListener("click", () => stopChatJob("skillpath"));
  }

  async function handleSkillPathUserInput(rawText) {
    const text = (rawText || "").trim();
    if (!text) return;
    const hinglish = isHinglishText(text);
    const firstName = (state.user ? state.user.name : "Developer").split(" ")[0];

    appendSpMessage("user", text);

    let thinkingEl = null;
    if (spChatMessages) {
      thinkingEl = document.createElement("div");
      thinkingEl.className = "sp-msg agent";
      thinkingEl.innerHTML = `<div class="ai-typing-dots"><span></span><span></span><span></span></div>`;
      spChatMessages.appendChild(thinkingEl);
      spChatMessages.scrollTop = spChatMessages.scrollHeight;
    }

    const job = beginChatJob("skillpath", spSendBtn, spStopBtn, () => {
      if (thinkingEl && thinkingEl.parentNode) thinkingEl.remove();
      appendSpMessage("agent", "⏹ Response stopped.", [], true);
    });

    const aiResult = await callDevPrepAI({
      chatInput: text,
      section: "skillpath",
      signal: job.controller.signal,
      context: {
        hasGenerated: spState.hasGenerated,
        roadmap: spState.hasGenerated
          ? {
              title: spState.activeTopicTitle,
              level: spState.level,
              timeline: spState.timeline,
              modules: spState.modules,
            }
          : null,
      },
    });

    if (job.stopped || aiResult.aborted) return;
    if (thinkingEl) thinkingEl.remove();
    finishChatJob("skillpath");

    if (aiResult.ok) {
      const ai = aiResult.data;
      if (ai.roadmap && ai.roadmap.title && Array.isArray(ai.roadmap.modules)) {
        spState.hasGenerated = true;
        spState.pendingTopic = "";
        spState.activeTopicTitle = ai.roadmap.title;
        spState.level = ai.roadmap.level || spState.level;
        spState.timeline = ai.roadmap.timeline || spState.timeline;
        spState.modules = ai.roadmap.modules.map((m) => ({
          title: String(m.title || "Module"),
          detail: String(m.detail || ""),
          done: Boolean(m.done),
        }));
        if (spAgentStage) spAgentStage.textContent = "Path Generated ✓ (Gemini AI)";
        if (spStarterChips) spStarterChips.classList.add("hidden");
        renderGeneratedRoadmap();
      }
      appendSpMessage(
        "agent",
        ai.reply,
        Array.isArray(ai.quickReplies) ? ai.quickReplies : [],
        true
      );
      return;
    }

    handleSkillPathOffline(text, firstName, hinglish);
  }

  function handleSkillPathOffline(text, firstName, hinglish) {

    // 1. Handle greetings / small talk naturally BEFORE assuming it's a roadmap topic
    if (
      !spState.pendingTopic &&
      /^(hi+|hello+|hey+|hii+|namaste|kya haal|kaise ho|how are you|who are you|what can you do|thanks|thank you|shukriya)\b/i.test(
        text
      )
    ) {
      const reply = buildGeneralAgentReply(text);
      appendSpMessage("agent", reply.text, [
        "Recommend skills for 1st year",
        "Learn Web Dev from scratch",
        "DSA for placements",
      ]);
      return;
    }

    // 2. Recommendation, career advice, year-specific guidance, or tech comparisons -> NEVER generate a bogus roadmap!
    if (
      /recommend|recomend|suggest|advice|confused|konsa|kaun sa|konsi|kaunsi|kya sikhu|kya seekhu|first year|1st year|2nd year|second year|3rd year|third year|final year|4th year|freelanc|\bvs\b|which is better/i.test(
        text
      )
    ) {
      spState.pendingTopic = "";
      const advice = buildAdviceOrComparisonReply(text, firstName, hinglish);
      appendSpMessage("agent", advice.text, advice.replies || []);
      return;
    }

    // 3. Follow-up conversation when a path already exists
    if (spState.hasGenerated) {
      const newSkill = extractSkillTopic(text);
      if (newSkill && /new path|instead|switch to|change to|naya path|learn |sikhna|seekhna/i.test(text)) {
        generateRoadmapFromChat(newSkill, text);
        return;
      }

      if (/project|capstone/i.test(text)) {
        spState.modules.push({
          title: `Bonus Module: Real-World ${spState.activeTopicTitle.replace("Custom Path: ", "")} Capstone`,
          detail: "Build, test, and deploy an end-to-end portfolio project using everything learned above.",
          done: false,
        });
        setTimeout(() => renderGeneratedRoadmap(), 380);
        appendSpMessage(
          "agent",
          hinglish
            ? "Done! Maine roadmap mein ek real-world Capstone Project module add kar diya hai. Aur kuch customize karna hai?"
            : "Added a hands-on Capstone Project module to your roadmap! Want me to explain any module or quiz you?"
        );
        return;
      }

      if (/2 week|short|fast|compact|jaldi/i.test(text)) {
        spState.timeline = "2 Weeks (Fast-Track)";
        setTimeout(() => renderGeneratedRoadmap(), 380);
        appendSpMessage(
          "agent",
          hinglish
            ? "Roadmap ko 2-week fast-track sprint mein update kar diya hai! Roz 2 ghante hands-on practice par focus karo."
            : "Updated your roadmap pace to a 2-week fast-track sprint! Focus on daily 2-hour hands-on blocks."
        );
        return;
      }

      if (/interview|placement/i.test(text)) {
        spState.modules.push({
          title: "Interview & Mock Practice Module",
          detail: "Top technical questions, system explanation drills, and timed Coding Arena practice.",
          done: false,
        });
        setTimeout(() => renderGeneratedRoadmap(), 380);
        appendSpMessage(
          "agent",
          hinglish
            ? "Interview & Mock Practice module add kar diya hai right panel mein!"
            : "Added an Interview & Mock Practice module to your roadmap on the right!"
        );
        return;
      }

      const weekRef = text.match(/(?:week|phase|module)\s*(\d+)/i);
      if (weekRef) {
        const num = Number(weekRef[1]);
        const targetMod = spState.modules[num - 1];
        if (targetMod) {
          appendSpMessage(
            "agent",
            `Here's how to tackle **${targetMod.title}**:\n• Focus: ${targetMod.detail}\n• Study tip: Spend 30% reading docs and 70% writing small code snippets or solving problems in Coding Arena.`
          );
          return;
        }
      }

      const general = buildGeneralAgentReply(text);
      appendSpMessage("agent", general.text, general.replies || []);
      return;
    }

    // 4. Waiting for clarifying reply on pending topic
    if (spState.pendingTopic) {
      if (/^(what is|explain|difference|quiz|debug|error|how does|kya hota|samjhao)\b/i.test(text)) {
        const general = buildGeneralAgentReply(text);
        appendSpMessage("agent", general.text, general.replies || []);
        return;
      }
      const topic = spState.pendingTopic;
      generateRoadmapFromChat(topic, text);
      return;
    }

    // 5. General concept question / quiz / debug BEFORE generating a roadmap
    if (/^(what is|explain|difference|quiz|debug|error|how does|kya hota|samjhao)\b/i.test(text)) {
      const general = buildGeneralAgentReply(text);
      appendSpMessage("agent", general.text, general.replies || []);
      return;
    }

    // 6. Extract a clean, validated skill topic before ever generating a roadmap!
    const cleanSkill = extractSkillTopic(text);
    if (!cleanSkill) {
      const general = buildGeneralAgentReply(text);
      appendSpMessage("agent", general.text, general.replies || []);
      return;
    }

    const hasContext =
      /scratch|beginner|intermediate|advanced|week|month|mahine|hafte|placement|interview|now|project|roadmap|kotlin|zero se/i.test(
        text
      );

    if (hasContext) {
      generateRoadmapFromChat(cleanSkill, text);
    } else {
      spState.pendingTopic = cleanSkill;
      if (spStarterChips) spStarterChips.classList.add("hidden");
      appendSpMessage(
        "agent",
        hinglish
          ? `Badhiya choice ${firstName}! Aap **${cleanSkill}** seekhna chahte ho. Best roadmap banane ke liye mujhe bas 2 chhoti baatein batao:\n1. Aapka current level kya hai (Beginner / Intermediate)?\n2. Kitne weeks mein complete karna hai ya goal kya hai (Projects / Placements)?`
          : `Awesome choice, ${firstName}! Before I generate your custom **${cleanSkill}** roadmap, tell me two quick things:\n1. What's your current level (Beginner / Intermediate)?\n2. What's your goal or timeline (e.g. 4 weeks, projects, placements)?`,
        ["Beginner • 4 Weeks", "Intermediate • Placements", "Generate Path Now"]
      );
    }
  }

  function resetSkillPathChat() {
    spState.hasGenerated = false;
    spState.pendingTopic = "";
    spState.activeTopicTitle = "";
    spState.level = "Beginner";
    spState.timeline = "4 Weeks";
    spState.modules = [];

    if (spChatMessages) spChatMessages.innerHTML = "";
    if (spModulesList) spModulesList.innerHTML = "";
    if (spEmptyState) spEmptyState.classList.remove("hidden");
    if (spGeneratedPath) spGeneratedPath.classList.add("hidden");
    if (spStarterChips) spStarterChips.classList.remove("hidden");
    if (spAgentStage) spAgentStage.textContent = "Step 1: Chat";

    const firstName = (state.user ? state.user.name : "Developer").split(" ")[0];
    appendSpMessage(
      "agent",
      `Hey ${firstName}! 👋 I'm your SkillPath AI Agent.\nAsk me anything about coding (in English or Hinglish), take a quick quiz, or tell me what skill you want to learn and I'll build your custom path.`,
      [],
      true
    );
  }

  if (spChatForm) {
    spChatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = spChatInput.value.trim();
      if (!val) return;
      spChatInput.value = "";
      handleSkillPathUserInput(val);
    });
  }

  if (spStarterChips) {
    spStarterChips.querySelectorAll("[data-sp-prompt]").forEach((chip) => {
      chip.addEventListener("click", () => {
        handleSkillPathUserInput(chip.getAttribute("data-sp-prompt"));
      });
    });
  }

  if (spResetBtn) {
    spResetBtn.addEventListener("click", resetSkillPathChat);
  }

  // ==================== LEETCODE-STYLE CODING ARENA ENGINE ====================
  const BASE_ARENA_PROBLEMS = Array.isArray(window.ARENA_PROBLEMS)
    ? window.ARENA_PROBLEMS.map((p) => ({ ...p, solved: false }))
    : [];
  let ARENA_PROBLEMS = [...BASE_ARENA_PROBLEMS];

  const ARENA_STARS_KEY = "devprep_saved_probs_v1";
  const loadedArenaStars = (() => {
    try {
      const s = JSON.parse(localStorage.getItem(ARENA_STARS_KEY) || "null");
      if (s && typeof s === "object") return s;
    } catch (_) {}
    return {};
  })();

  const arenaState = {
    topicFilter: "all",
    diffFilter: "all",
    statusFilter: "all",
    searchFilter: "",
    page: 1,
    pageSize: 25,
    activeProblemId: 1,
    activeLang: "javascript",
    activeCaseIdx: 0,
    submissions: {},
    notes: {},
    codeDrafts: {},
    likes: {},
    stars: loadedArenaStars,
    aiChats: {},
    timerSeconds: 0,
    timerInterval: null,
  };

  function saveArenaStars() {
    try {
      localStorage.setItem(ARENA_STARS_KEY, JSON.stringify(arenaState.stars));
    } catch (_) {}
  }

  function toggleArenaStar(probId, probTitle) {
    arenaState.stars[probId] = !arenaState.stars[probId];
    const isSaved = Boolean(arenaState.stars[probId]);
    if (!isSaved) delete arenaState.stars[probId];
    saveArenaStars();
    if (arenaState.activeProblemId === probId) syncProblemReactions(probId);
    syncHomeProblemSaveButtons();
    renderArenaTable();
    if (typeof renderDashboardHome === "function") renderDashboardHome();
    if (typeof updateSavedBadge === "function") updateSavedBadge();
    if (authToken) {
      apiRequest("/api/arena/star", { method: "POST", body: { problemId: probId } });
    }
    showToast(isSaved ? `Saved "${probTitle || "Problem"}" ★` : `Removed "${probTitle || "Problem"}" from Saved`);
  }

  const arenaProblemsetView = document.getElementById("arena-problemset-view");
  const arenaWorkspaceView = document.getElementById("arena-workspace-view");
  const arenaProblemTbody = document.getElementById("arena-problem-tbody");
  const arenaTopicPills = document.getElementById("arena-topic-pills");
  const arenaDiffFilter = document.getElementById("arena-diff-filter");
  const arenaStatusFilter = document.getElementById("arena-status-filter");
  const arenaSearchFilter = document.getElementById("arena-search-filter");
  const arenaPickOneBtn = document.getElementById("arena-pick-one-btn");
  const arenaDailyBtn = document.getElementById("arena-daily-btn");
  const arenaBackList = document.getElementById("arena-back-list");
  const arenaPrevProb = document.getElementById("arena-prev-prob");
  const arenaNextProb = document.getElementById("arena-next-prob");
  const arenaShuffleProb = document.getElementById("arena-shuffle-prob");
  const arenaIdeTitle = document.getElementById("arena-ide-title");
  const arenaLangSelect = document.getElementById("arena-lang-select");
  const arenaCodeEditor = document.getElementById("arena-code-editor");
  const arenaLineNumbers = document.getElementById("arena-line-numbers");
  const arenaCursorPos = document.getElementById("arena-cursor-pos");
  const arenaRunBtn = document.getElementById("arena-run-btn");
  const arenaSubmitBtn = document.getElementById("arena-submit-btn");
  const arenaLoadSample = document.getElementById("arena-load-sample");
  const arenaResetCode = document.getElementById("arena-reset-code");
  const arenaTimer = document.getElementById("arena-timer");
  const arenaLikeBtn = document.getElementById("arena-like-btn");
  const arenaLikeCount = document.getElementById("arena-like-count");
  const arenaStarBtn = document.getElementById("arena-star-btn");
  const arenaStarIcon = document.getElementById("arena-star-icon");
  const arenaStarLabel = document.getElementById("arena-star-label");
  const arenaAskAiBtn = document.getElementById("arena-ask-ai-btn");

  const arenaDescContent = document.getElementById("arena-desc-content");
  const arenaEditorialContent = document.getElementById("arena-editorial-content");
  const arenaSolutionsContent = document.getElementById("arena-solutions-content");
  const arenaSubmissionsContent = document.getElementById("arena-submissions-content");
  const arenaAskaiContent = document.getElementById("arena-askai-content");
  const arenaAiContext = document.getElementById("arena-ai-context");
  const arenaAiLog = document.getElementById("arena-ai-log");
  const arenaAiForm = document.getElementById("arena-ai-form");
  const arenaAiInput = document.getElementById("arena-ai-input");
  const arenaAiSendBtn = document.getElementById("arena-ai-send-btn");
  const arenaAiStopBtn = document.getElementById("arena-ai-stop-btn");
  const arenaAiChips = document.getElementById("arena-ai-chips");
  const arenaTestcasePanel = document.getElementById("arena-testcase-panel");
  const arenaResultPanel = document.getElementById("arena-result-panel");
  const arenaCasePills = document.getElementById("arena-case-pills");
  const arenaCaseDetails = document.getElementById("arena-case-details");
  const arenaResultOutput = document.getElementById("arena-result-output");

  const lcStatSolved = document.getElementById("lc-stat-solved");
  const lcStatTotal = document.getElementById("lc-stat-total");
  const lcRingFg = document.getElementById("lc-ring-fg");
  const lcStatEasy = document.getElementById("lc-stat-easy");
  const lcStatMed = document.getElementById("lc-stat-med");
  const lcStatHard = document.getElementById("lc-stat-hard");
  const lcBarEasy = document.getElementById("lc-bar-easy");
  const lcBarMed = document.getElementById("lc-bar-med");
  const lcBarHard = document.getElementById("lc-bar-hard");

  function updateArenaStats() {
    const solvedAll = ARENA_PROBLEMS.filter((p) => p.solved).length;
    const totalAll = ARENA_PROBLEMS.length;
    const easy = ARENA_PROBLEMS.filter((p) => p.difficulty === "Easy");
    const med = ARENA_PROBLEMS.filter((p) => p.difficulty === "Medium");
    const hard = ARENA_PROBLEMS.filter((p) => p.difficulty === "Hard");
    const eDone = easy.filter((p) => p.solved).length;
    const mDone = med.filter((p) => p.solved).length;
    const hDone = hard.filter((p) => p.solved).length;

    if (lcStatSolved) lcStatSolved.textContent = String(solvedAll);
    if (lcStatTotal) lcStatTotal.textContent = `/ ${totalAll} Solved`;
    if (lcRingFg) {
      const circumference = 201;
      lcRingFg.style.strokeDashoffset = String(circumference - (solvedAll / totalAll) * circumference);
    }

    if (lcStatEasy) lcStatEasy.textContent = `${eDone}/${easy.length}`;
    if (lcStatMed) lcStatMed.textContent = `${mDone}/${med.length}`;
    if (lcStatHard) lcStatHard.textContent = `${hDone}/${hard.length}`;
    if (lcBarEasy) lcBarEasy.style.width = `${Math.round((eDone / Math.max(1, easy.length)) * 100)}%`;
    if (lcBarMed) lcBarMed.style.width = `${Math.round((mDone / Math.max(1, med.length)) * 100)}%`;
    if (lcBarHard) lcBarHard.style.width = `${Math.round((hDone / Math.max(1, hard.length)) * 100)}%`;

    const calDateEl = document.getElementById("arena-cal-date");
    const calDaysEl = document.getElementById("arena-cal-days");
    const streakTxtEl = document.getElementById("arena-streak-txt");
    const nowDt = new Date();
    if (calDateEl) {
      calDateEl.textContent = nowDt.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
    }
    if (calDaysEl) {
      const y = nowDt.getFullYear();
      const m = nowDt.getMonth();
      const todayNum = nowDt.getDate();
      const firstDow = new Date(y, m, 1).getDay();
      const daysInMonth = new Date(y, m + 1, 0).getDate();
      const headers = ["S", "M", "T", "W", "T", "F", "S"].map((d) => `<span>${d}</span>`).join("");
      const blanks = Array.from({ length: firstDow }, () => "<i></i>").join("");
      const cells = Array.from({ length: daysInMonth }, (_, idx) => {
        const day = idx + 1;
        return `<i${day === todayNum ? ' class="today"' : ""}>${day}</i>`;
      }).join("");
      calDaysEl.innerHTML = headers + blanks + cells;
    }
    if (streakTxtEl) {
      const st = Number(typeof activityAnalytics !== "undefined" ? activityAnalytics.streakDays || 0 : 0);
      streakTxtEl.textContent = `🔥 ${st} ${st === 1 ? "Day" : "Days"} Streak`;
    }
  }

  const arenaPageInfo = document.getElementById("arena-page-info");
  const arenaPageSize = document.getElementById("arena-page-size");
  const arenaPageBtns = document.getElementById("arena-page-btns");

  function updateTopicCounts() {
    if (!arenaTopicPills) return;
    arenaTopicPills.querySelectorAll("[data-topic]").forEach((btn) => {
      const topic = btn.getAttribute("data-topic");
      const badge = btn.querySelector("span");
      if (!badge) return;
      if (topic === "all") {
        badge.textContent = String(ARENA_PROBLEMS.length);
      } else {
        const count = ARENA_PROBLEMS.filter((p) =>
          p.topics.some((t) => t.toLowerCase().includes(topic.toLowerCase()))
        ).length;
        badge.textContent = String(count);
      }
    });
  }

  function renderArenaPagination(totalItems, totalPages) {
    if (arenaPageInfo) {
      if (totalItems === 0) {
        arenaPageInfo.textContent = "Showing 0 matching questions";
      } else {
        const size = arenaState.pageSize;
        const start = (arenaState.page - 1) * size + 1;
        const end = Math.min(totalItems, arenaState.page * size);
        arenaPageInfo.textContent = `Showing ${start}-${end} of ${totalItems}`;
      }
    }
    if (!arenaPageBtns) return;
    arenaPageBtns.innerHTML = "";
    if (totalPages <= 1) return;

    const addBtn = (label, pageNum, disabled, active) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `lc-page-btn${active ? " active" : ""}`;
      b.textContent = label;
      b.disabled = disabled;
      if (!disabled && !active) {
        b.addEventListener("click", () => {
          arenaState.page = pageNum;
          renderArenaTable();
        });
      }
      arenaPageBtns.appendChild(b);
    };

    addBtn("Prev", arenaState.page - 1, arenaState.page <= 1, false);
    for (let p = 1; p <= totalPages; p++) {
      addBtn(String(p), p, false, p === arenaState.page);
    }
    addBtn("Next", arenaState.page + 1, arenaState.page >= totalPages, false);
  }

  function renderArenaTable() {
    if (!arenaProblemTbody) return;
    updateArenaStats();
    updateTopicCounts();

    const filtered = ARENA_PROBLEMS.filter((p) => {
      const matchTopic =
        arenaState.topicFilter === "all" ||
        p.topics.some((t) => t.toLowerCase().includes(arenaState.topicFilter.toLowerCase()));
      const matchDiff = arenaState.diffFilter === "all" || p.difficulty === arenaState.diffFilter;
      const matchStatus =
        arenaState.statusFilter === "all" ||
        (arenaState.statusFilter === "solved" ? p.solved : !p.solved);
      const matchSearch =
        !arenaState.searchFilter ||
        p.title.toLowerCase().includes(arenaState.searchFilter.toLowerCase()) ||
        p.topics.some((t) => t.toLowerCase().includes(arenaState.searchFilter.toLowerCase()));
      return matchTopic && matchDiff && matchStatus && matchSearch;
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / arenaState.pageSize));
    if (arenaState.page > totalPages) arenaState.page = 1;
    const startIdx = (arenaState.page - 1) * arenaState.pageSize;
    const pageRows = filtered.slice(startIdx, startIdx + arenaState.pageSize);

    arenaProblemTbody.innerHTML = "";
    if (pageRows.length === 0) {
      const emptyTr = document.createElement("tr");
      emptyTr.innerHTML = `<td colspan="7" style="text-align:center;color:#64748b;padding:24px;">No questions match your current filters.</td>`;
      arenaProblemTbody.appendChild(emptyTr);
    } else {
      pageRows.forEach((prob) => {
        const tr = document.createElement("tr");
        const freqLevel = prob.difficulty === "Easy" ? 3 : prob.difficulty === "Medium" ? 2 : 1;
        const isStarred = Boolean(arenaState.stars[prob.id]);
        tr.innerHTML = `
          <td>${prob.solved ? '<span class="lc-check-done" title="Solved">&#10003;</span>' : ""}</td>
          <td><span class="lc-prob-title">${escapeHtmlAttr(prob.title)}</span>${prob.problemUrl ? ` <a href="${escapeHtmlAttr(prob.problemUrl)}" target="_blank" rel="noopener noreferrer" class="arena-ext-link" style="font-size:11px;margin-left:6px;text-decoration:none;color:#2563eb;font-weight:600;" onclick="event.stopPropagation()">Link &#8599;</a>` : ""}</td>
          <td><span class="lc-sol-ico" title="Editorial available"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg></span></td>
          <td>${prob.acceptance}</td>
          <td><span class="lc-diff-badge ${prob.difficulty}">${prob.difficulty}</span></td>
          <td>
            <span class="lc-freq-bars" title="Interview frequency">
              <i class="${freqLevel >= 1 ? "on" : ""}" style="height:5px;"></i>
              <i class="${freqLevel >= 2 ? "on" : ""}" style="height:8px;"></i>
              <i class="${freqLevel >= 3 ? "on" : ""}" style="height:12px;"></i>
            </span>
          </td>
          <td>
            <div style="display:flex;gap:6px;align-items:center;">
              <button type="button" class="lc-table-save-btn${isStarred ? " saved" : ""}">${isStarred ? "&#9733; Saved" : "&#9734; Save"}</button>
              ${prob.isCustom ? `<button type="button" class="lc-table-save-btn arena-del-custom-btn" title="Delete custom problem">&times;</button>` : ""}
            </div>
          </td>
        `;
        const rowSaveBtn = tr.querySelector(".lc-table-save-btn:not(.arena-del-custom-btn)");
        if (rowSaveBtn) {
          rowSaveBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            toggleArenaStar(prob.id, prob.title);
          });
        }
        const rowDelBtn = tr.querySelector(".arena-del-custom-btn");
        if (rowDelBtn) {
          rowDelBtn.addEventListener("click", async (e) => {
            e.stopPropagation();
            if (!confirm(`Delete custom problem "${prob.title}"?`)) return;
            if (authToken) {
              await apiRequest(`/api/arena/custom-problems/${encodeURIComponent(prob.id)}`, { method: "DELETE" });
            }
            ARENA_PROBLEMS = ARENA_PROBLEMS.filter((x) => x.id !== prob.id);
            renderArenaTable();
            showToast("Custom problem deleted.");
          });
        }
        tr.addEventListener("click", () => openProblemInIDE(prob.id));
        arenaProblemTbody.appendChild(tr);
      });
    }

    renderArenaPagination(filtered.length, totalPages);
  }

  function updateLineNumbers() {
    if (!arenaCodeEditor || !arenaLineNumbers) return;
    const count = arenaCodeEditor.value.split("\n").length;
    arenaLineNumbers.textContent = Array.from({ length: count }, (_, i) => i + 1).join("\n");
  }

  function updateCursorStatus() {
    if (!arenaCodeEditor || !arenaCursorPos) return;
    const pos = arenaCodeEditor.selectionStart || 0;
    const before = arenaCodeEditor.value.slice(0, pos);
    const lines = before.split("\n");
    arenaCursorPos.textContent = `Ln ${lines.length}, Col ${lines[lines.length - 1].length + 1}`;
  }

  function startArenaTimer() {
    if (arenaState.timerInterval) clearInterval(arenaState.timerInterval);
    arenaState.timerSeconds = 0;
    if (arenaTimer) arenaTimer.textContent = "00:00";
    arenaState.timerInterval = setInterval(() => {
      arenaState.timerSeconds += 1;
      const mins = String(Math.floor(arenaState.timerSeconds / 60)).padStart(2, "0");
      const secs = String(arenaState.timerSeconds % 60).padStart(2, "0");
      if (arenaTimer) arenaTimer.textContent = `${mins}:${secs}`;
    }, 1000);
  }

  const arenaNotesContent = document.getElementById("arena-notes-content");
  const arenaNotesTextarea = document.getElementById("arena-notes-textarea");
  const arenaNotesSaveBtn = document.getElementById("arena-notes-save-btn");
  const arenaNotesStatus = document.getElementById("arena-notes-status");

  function switchDescTab(tabKey) {
    document.querySelectorAll("[data-desc-tab]").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-desc-tab") === tabKey);
    });
    if (arenaDescContent) arenaDescContent.classList.toggle("hidden", tabKey !== "description");
    if (arenaEditorialContent) arenaEditorialContent.classList.toggle("hidden", tabKey !== "editorial");
    if (arenaSolutionsContent) arenaSolutionsContent.classList.toggle("hidden", tabKey !== "solutions");
    if (arenaSubmissionsContent) arenaSubmissionsContent.classList.toggle("hidden", tabKey !== "submissions");
    if (arenaNotesContent) arenaNotesContent.classList.toggle("hidden", tabKey !== "notes");
    if (arenaAskaiContent) arenaAskaiContent.classList.toggle("hidden", tabKey !== "askai");
  }

  if (arenaNotesSaveBtn) {
    arenaNotesSaveBtn.addEventListener("click", async () => {
      const pid = String(arenaState.activeProblemId || "");
      const note = arenaNotesTextarea?.value || "";
      arenaState.notes[pid] = note;
      if (authToken) {
        const res = await apiRequest("/api/arena/notes", { method: "PUT", body: { problemId: pid, note } });
        if (res.ok && arenaNotesStatus) arenaNotesStatus.textContent = "Saved to your account ✓";
      } else if (arenaNotesStatus) {
        arenaNotesStatus.textContent = "Saved locally";
      }
      showToast("Problem note saved ✓");
    });
  }

  let trackedQuestions = [];
  const trackerState = {
    mode: "problems",
    search: "",
    platform: "all",
    status: "all",
  };

  const arenaModeProblemsBtn = document.getElementById("arena-mode-problems-btn");
  const arenaModeTrackerBtn = document.getElementById("arena-mode-tracker-btn");
  const arenaProblemsPanel = document.getElementById("arena-problems-panel");
  const arenaTrackerPanel = document.getElementById("arena-tracker-panel");
  const arenaTrackerCount = document.getElementById("arena-tracker-count");
  const arenaTrackerList = document.getElementById("arena-tracker-list");
  const trackerSearchInput = document.getElementById("tracker-search-input");
  const trackerPlatformFilter = document.getElementById("tracker-platform-filter");
  const trackerStatusFilter = document.getElementById("tracker-status-filter");
  const trackerAddBtn = document.getElementById("tracker-add-btn");

  const arenaAddCustomBtn = document.getElementById("arena-add-custom-btn");
  const arenaCustomModal = document.getElementById("arena-custom-modal");
  const arenaCustomClose = document.getElementById("arena-custom-close");
  const arenaCustomCancel = document.getElementById("arena-custom-cancel");
  const arenaCustomForm = document.getElementById("arena-custom-form");

  function switchArenaExploreMode(mode) {
    trackerState.mode = mode === "tracker" ? "tracker" : "problems";
    const isTrk = trackerState.mode === "tracker";
    if (arenaModeProblemsBtn) {
      arenaModeProblemsBtn.classList.toggle("active", !isTrk);
      arenaModeProblemsBtn.setAttribute("aria-selected", String(!isTrk));
    }
    if (arenaModeTrackerBtn) {
      arenaModeTrackerBtn.classList.toggle("active", isTrk);
      arenaModeTrackerBtn.setAttribute("aria-selected", String(isTrk));
    }
    if (arenaProblemsPanel) arenaProblemsPanel.classList.toggle("hidden", isTrk);
    if (arenaTrackerPanel) arenaTrackerPanel.classList.toggle("hidden", !isTrk);
    if (isTrk) renderTrackerList();
    try { sessionStorage.setItem(ARENA_MODE_KEY, trackerState.mode); } catch (_) {}
  }

  if (arenaModeProblemsBtn) arenaModeProblemsBtn.addEventListener("click", () => switchArenaExploreMode("problems"));
  if (arenaModeTrackerBtn) arenaModeTrackerBtn.addEventListener("click", () => switchArenaExploreMode("tracker"));

  function openQuestionTrackerModal(existing = null) {
    if (!arenaCustomModal || !arenaCustomForm) return;
    const editIdEl = document.getElementById("acp-edit-id");
    const headEl = document.getElementById("acp-modal-heading");
    const submitEl = document.getElementById("acp-submit-btn");
    const titleEl = document.getElementById("acp-title");
    const platEl = document.getElementById("acp-platform");
    const diffEl = document.getElementById("acp-diff");
    const typeEl = document.getElementById("acp-type");
    const revEl = document.getElementById("acp-revision");
    const topicsEl = document.getElementById("acp-topics");
    const urlEl = document.getElementById("acp-url");
    const descEl = document.getElementById("acp-desc");

    if (existing) {
      if (editIdEl) editIdEl.value = existing.id;
      if (headEl) headEl.textContent = "Edit Tracked Question";
      if (submitEl) submitEl.textContent = "Update Tracker ✓";
      if (titleEl) titleEl.value = existing.title || "";
      if (platEl) platEl.value = existing.platform || "LeetCode";
      if (diffEl) diffEl.value = existing.difficulty || "Medium";
      const firstTopic = Array.isArray(existing.topics) && existing.topics[0] ? existing.topics[0] : "Array & Hashing";
      if (typeEl) {
        const hasOpt = Array.from(typeEl.options).some((o) => o.value === firstTopic);
        typeEl.value = hasOpt ? firstTopic : "Other";
      }
      if (revEl) revEl.value = existing.revisionStatus === "Revised" ? "Revised" : "Need Revision";
      if (topicsEl) topicsEl.value = (existing.topics || []).slice(1).join(", ");
      if (urlEl) urlEl.value = existing.problemUrl || "";
      if (descEl) descEl.value = existing.description || "";
    } else {
      arenaCustomForm.reset();
      if (editIdEl) editIdEl.value = "";
      if (headEl) headEl.textContent = "Question Revision Tracker";
      if (submitEl) submitEl.textContent = "Save to Tracker ✓";
    }
    arenaCustomModal.classList.remove("hidden");
  }

  function renderTrackerList() {
    if (arenaTrackerCount) {
      arenaTrackerCount.textContent = `${trackedQuestions.length} Tracked`;
    }
    if (!arenaTrackerList) return;

    const q = trackerState.search.trim().toLowerCase();
    const filtered = trackedQuestions.filter((item) => {
      const matchPlat = trackerState.platform === "all" || item.platform === trackerState.platform;
      const matchStat = trackerState.status === "all" || item.revisionStatus === trackerState.status;
      const hay = `${item.title} ${item.platform} ${(item.topics || []).join(" ")} ${item.description}`.toLowerCase();
      return matchPlat && matchStat && (!q || hay.includes(q));
    });

    arenaTrackerList.innerHTML = "";
    if (filtered.length === 0) {
      arenaTrackerList.innerHTML = `
        <div class="tf-empty-card" style="grid-column:1/-1;">
          <div class="tf-empty-ico" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
          </div>
          <h3>${trackedQuestions.length === 0 ? "Your Cross-Platform Question Tracker is Empty" : "No Tracked Questions Match Filter"}</h3>
          <p>${
            trackedQuestions.length === 0
              ? "Solved a tricky question on LeetCode, GFG, Codeforces, or HackerRank? Log it here with its link & key trick so you never forget how to solve it."
              : "Try switching Platform / Revision filters or clearing your search."
          }</p>
          <div class="tf-empty-actions">
            <button type="button" class="btn-opp-pri" id="trk-empty-add-btn">+ Track Your First Question</button>
          </div>
        </div>
      `;
      const emptyBtn = document.getElementById("trk-empty-add-btn");
      if (emptyBtn) emptyBtn.addEventListener("click", () => openQuestionTrackerModal(null));
      return;
    }

    filtered.forEach((item) => {
      const isRevised = item.revisionStatus === "Revised";
      const card = document.createElement("article");
      card.className = "tracker-card";
      card.innerHTML = `
        <div class="tracker-card-top">
          <span class="tracker-platform-pill">${escapeHtmlAttr(item.platform || "LeetCode")}</span>
          <span class="tracker-status-pill ${isRevised ? "revised" : "need"}">${isRevised ? "Revised ✓" : "Need Revision 🔄"}</span>
        </div>
        <h3>${escapeHtmlAttr(item.title)}</h3>
        <div class="tracker-meta-row">
          <span class="lc-diff-badge ${item.difficulty}">${item.difficulty}</span>
          ${(item.topics || []).map((t) => `<span class="tracker-tag">${escapeHtmlAttr(t)}</span>`).join("")}
        </div>
        <div class="tracker-notes-box">${escapeHtmlAttr(item.description || "No notes added.")}</div>
        <div class="tracker-actions">
          ${item.problemUrl ? `<a href="${escapeHtmlAttr(item.problemUrl)}" target="_blank" rel="noopener noreferrer" class="btn-opp-sec">Link &#8599;</a>` : ""}
          <button type="button" class="btn-opp-pri trk-toggle-rev-btn">${isRevised ? "Mark Need Revision" : "Mark Revised ✓"}</button>
          <button type="button" class="btn-opp-sec trk-edit-btn">Edit</button>
          <button type="button" class="btn-opp-sec trk-del-btn" style="flex:0 0 auto;">&times;</button>
        </div>
      `;

      const revBtn = card.querySelector(".trk-toggle-rev-btn");
      if (revBtn) {
        revBtn.addEventListener("click", async () => {
          if (!authToken) {
            showToast("Sign in to update revision status.");
            return;
          }
          const nextStatus = isRevised ? "Need Revision" : "Revised";
          const res = await apiRequest(`/api/arena/tracker/${encodeURIComponent(item.id)}`, {
            method: "PUT",
            body: { revisionStatus: nextStatus },
          });
          if (res.ok && res.data?.question) {
            const idx = trackedQuestions.findIndex((x) => x.id === item.id);
            if (idx !== -1) trackedQuestions[idx] = res.data.question;
            renderTrackerList();
            showToast(nextStatus === "Revised" ? "Marked Revised ✓" : "Moved to Need Revision 🔄");
          }
        });
      }

      const editBtn = card.querySelector(".trk-edit-btn");
      if (editBtn) editBtn.addEventListener("click", () => openQuestionTrackerModal(item));

      const delBtn = card.querySelector(".trk-del-btn");
      if (delBtn) {
        delBtn.addEventListener("click", async () => {
          if (!confirm(`Remove "${item.title}" from Question Tracker?`)) return;
          if (authToken) {
            await apiRequest(`/api/arena/tracker/${encodeURIComponent(item.id)}`, { method: "DELETE" });
          }
          trackedQuestions = trackedQuestions.filter((x) => x.id !== item.id);
          renderTrackerList();
          showToast("Removed from Question Tracker.");
        });
      }

      arenaTrackerList.appendChild(card);
    });
  }

  if (trackerSearchInput) {
    trackerSearchInput.addEventListener("input", (e) => {
      trackerState.search = e.target.value;
      renderTrackerList();
    });
  }
  if (trackerPlatformFilter) {
    trackerPlatformFilter.addEventListener("change", (e) => {
      trackerState.platform = e.target.value;
      renderTrackerList();
    });
  }
  if (trackerStatusFilter) {
    trackerStatusFilter.addEventListener("change", (e) => {
      trackerState.status = e.target.value;
      renderTrackerList();
    });
  }

  if (arenaAddCustomBtn) arenaAddCustomBtn.addEventListener("click", () => openQuestionTrackerModal(null));
  if (trackerAddBtn) trackerAddBtn.addEventListener("click", () => openQuestionTrackerModal(null));
  if (arenaCustomClose && arenaCustomModal) {
    arenaCustomClose.addEventListener("click", () => arenaCustomModal.classList.add("hidden"));
  }
  if (arenaCustomCancel && arenaCustomModal) {
    arenaCustomCancel.addEventListener("click", () => arenaCustomModal.classList.add("hidden"));
  }
  if (arenaCustomForm) {
    arenaCustomForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!authToken) {
        showToast("Please sign in to save questions in your Tracker.");
        return;
      }
      const editId = document.getElementById("acp-edit-id")?.value.trim() || "";
      const payload = {
        title: document.getElementById("acp-title")?.value.trim(),
        platform: document.getElementById("acp-platform")?.value || "LeetCode",
        difficulty: document.getElementById("acp-diff")?.value || "Medium",
        questionType: document.getElementById("acp-type")?.value || "Array & Hashing",
        revisionStatus: document.getElementById("acp-revision")?.value || "Need Revision",
        problemUrl: document.getElementById("acp-url")?.value.trim() || "",
        topics: (document.getElementById("acp-topics")?.value || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        description: document.getElementById("acp-desc")?.value.trim() || "",
      };

      const res = editId
        ? await apiRequest(`/api/arena/tracker/${encodeURIComponent(editId)}`, { method: "PUT", body: payload })
        : await apiRequest("/api/arena/tracker", { method: "POST", body: payload });

      if (res.ok && res.data?.question) {
        if (editId) {
          const idx = trackedQuestions.findIndex((x) => x.id === editId);
          if (idx !== -1) trackedQuestions[idx] = res.data.question;
        } else {
          trackedQuestions.unshift(res.data.question);
        }
        arenaCustomForm.reset();
        arenaCustomModal?.classList.add("hidden");
        switchArenaExploreMode("tracker");
        renderTrackerList();
        showToast(editId ? `Updated "${res.data.question.title}" ✓` : `Saved "${res.data.question.title}" to Tracker ✓`);
      } else {
        showToast(res.data?.error || "Could not save question to Tracker.");
      }
    });
  }

  function switchConsoleTab(tabKey) {
    document.querySelectorAll("[data-console-tab]").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-console-tab") === tabKey);
    });
    if (arenaTestcasePanel) arenaTestcasePanel.classList.toggle("hidden", tabKey !== "testcase");
    if (arenaResultPanel) arenaResultPanel.classList.toggle("hidden", tabKey !== "result");
  }

  function renderProblemSubmissions(probId) {
    if (!arenaSubmissionsContent) return;
    const list = arenaState.submissions[probId] || [];
    if (list.length === 0) {
      arenaSubmissionsContent.innerHTML = `<p style="color:#64748b;">No submissions yet for this problem. Click <strong>Submit</strong> after testing your code.</p>`;
      return;
    }
    arenaSubmissionsContent.innerHTML = list
      .map(
        (s) => `
      <div class="lc-sub-row">
        <div>
          <strong style="color:${s.accepted ? "#16a34a" : "#dc2626"};">${s.verdict}</strong>
          <div style="font-size:11px;color:#64748b;">${s.lang} &bull; ${s.time}</div>
        </div>
        <span>${s.runtime} ms</span>
      </div>`
      )
      .join("");
  }

  function renderTestcaseDetails(prob) {
    if (!arenaCasePills || !arenaCaseDetails) return;
    arenaCasePills.innerHTML = "";
    const cases = Array.isArray(prob.testCases) ? prob.testCases : [];
    if (cases.length === 0) {
      arenaCaseDetails.innerHTML = `
        <div class="lc-param-group">
          <div class="lc-param-val" style="color:#94a3b8;">
            No auto-testcases configured for this custom question.${prob.problemUrl ? " Click Open Question Link in the description panel to test on the source platform, or Mark Solved when done." : ""}
          </div>
        </div>
      `;
      return;
    }
    cases.forEach((tc, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `lc-case-btn${idx === arenaState.activeCaseIdx ? " active" : ""}`;
      btn.textContent = `Case ${idx + 1}`;
      btn.addEventListener("click", () => {
        arenaState.activeCaseIdx = idx;
        renderTestcaseDetails(prob);
      });
      arenaCasePills.appendChild(btn);
    });

    const active = cases[arenaState.activeCaseIdx] || cases[0];
    arenaCaseDetails.innerHTML = `
      <div class="lc-param-group">
        <label>input =</label>
        <div class="lc-param-val">${active.label}</div>
      </div>
      <div class="lc-param-group">
        <label>expected =</label>
        <div class="lc-param-val">${JSON.stringify(active.expected)}</div>
      </div>
    `;
  }

  function syncHomeProblemSaveButtons() {
    document.querySelectorAll("[data-save-problem]").forEach((btn) => {
      const pid = Number(btn.getAttribute("data-save-problem"));
      const saved = Boolean(arenaState.stars[pid]);
      btn.classList.toggle("saved", saved);
      btn.innerHTML = saved ? "&#9733; Saved" : "&#9734; Save";
    });
  }

  function syncProblemReactions(probId) {
    const liked = Boolean(arenaState.likes[probId]);
    const starred = Boolean(arenaState.stars[probId]);
    if (arenaLikeBtn) arenaLikeBtn.classList.toggle("active", liked);
    if (arenaLikeCount) arenaLikeCount.textContent = liked ? "Liked ✓" : "Like";
    if (arenaStarBtn) arenaStarBtn.classList.toggle("active", starred);
    if (arenaStarIcon) arenaStarIcon.innerHTML = starred ? "&#9733;" : "&#9734;";
    if (arenaStarLabel) arenaStarLabel.textContent = starred ? "Saved" : "Save";
  }

  function renderArenaAiChat(prob) {
    if (!arenaAiLog) return;
    if (arenaAiContext) {
      arenaAiContext.textContent = `AI Tutor for ${prob.title} (${prob.difficulty}) • ${arenaState.activeLang}`;
    }
    if (!arenaState.aiChats[prob.id] || arenaState.aiChats[prob.id].length === 0) {
      arenaState.aiChats[prob.id] = [
        {
          role: "agent",
          text: `Hey! Main **${prob.title}** ke liye ready hoon.\nMujhse hint maango, apna code debug karwao, ya Hinglish/English mein logic samjho!`,
        },
      ];
    }
    arenaAiLog.innerHTML = "";
    arenaState.aiChats[prob.id].forEach((m) => {
      const div = document.createElement("div");
      div.className = `lc-ai-bubble ${m.role}`;
      div.textContent = m.text;
      arenaAiLog.appendChild(div);
    });
    arenaAiLog.scrollTop = arenaAiLog.scrollHeight;
  }

  if (arenaAiStopBtn) {
    arenaAiStopBtn.addEventListener("click", () => stopChatJob("arena"));
  }

  async function sendArenaAiMessage(rawText) {
    const text = (rawText || "").trim();
    const prob = ARENA_PROBLEMS.find((p) => p.id === arenaState.activeProblemId);
    if (!text || !prob || !arenaAiLog) return;

    if (!arenaState.aiChats[prob.id]) arenaState.aiChats[prob.id] = [];
    arenaState.aiChats[prob.id].push({ role: "user", text });
    renderArenaAiChat(prob);

    const typing = document.createElement("div");
    typing.className = "lc-ai-bubble agent";
    typing.innerHTML = `<div class="ai-typing-dots"><span></span><span></span><span></span></div>`;
    arenaAiLog.appendChild(typing);
    arenaAiLog.scrollTop = arenaAiLog.scrollHeight;

    const job = beginChatJob("arena", arenaAiSendBtn, arenaAiStopBtn, () => {
      if (typing.parentNode) typing.remove();
      arenaState.aiChats[prob.id].push({ role: "agent", text: "⏹ Stopped." });
      renderArenaAiChat(prob);
    });

    const res = await callDevPrepAI({
      chatInput: `[Problem: ${prob.title} (${prob.difficulty})] ${text}`,
      section: "mentor",
      signal: job.controller.signal,
      context: {
        problemTitle: prob.title,
        difficulty: prob.difficulty,
        topics: prob.topics,
        description: prob.description,
        language: arenaState.activeLang,
        userCode: arenaCodeEditor ? arenaCodeEditor.value : "",
      },
    });

    if (job.stopped || res.aborted) return;
    typing.remove();
    finishChatJob("arena");

    let answerText = "";
    if (res.ok && res.data && res.data.reply) {
      answerText = res.data.reply;
    } else if (/hint|approach|optimal|hinglish|logic/i.test(text)) {
      answerText = `${prob.title} (${prob.difficulty}):\n${prob.editorial}`;
    } else if (/debug|code|error|fix|wrong/i.test(text)) {
      answerText = `Check your ${arenaState.activeLang} code for edge cases (empty input, duplicates, boundary indices) and make sure function name stays "${prob.fnName}".\n\nHint:\n${prob.editorial}`;
    } else {
      answerText = buildGeneralAgentReply(text).text;
    }

    arenaState.aiChats[prob.id].push({ role: "agent", text: answerText });
    renderArenaAiChat(prob);
  }

  function openProblemInIDE(probId) {
    const prob = ARENA_PROBLEMS.find((p) => p.id === probId) || ARENA_PROBLEMS[0];
    arenaState.activeProblemId = prob.id;
    arenaState.activeCaseIdx = 0;

    if (arenaProblemsetView) arenaProblemsetView.classList.add("hidden");
    if (arenaWorkspaceView) arenaWorkspaceView.classList.remove("hidden");
    if (arenaIdeTitle) arenaIdeTitle.textContent = prob.title;

    if (arenaDescContent) {
      arenaDescContent.innerHTML = `
        <div class="lc-desc-head">
          <h2>${escapeHtmlAttr(prob.title)}</h2>
          <div class="lc-meta-pills">
            <span class="lc-diff-badge ${prob.difficulty}">${prob.difficulty}</span>
            ${prob.topics.map((t) => `<span class="lc-pill-chip">${escapeHtmlAttr(t)}</span>`).join("")}
            <span class="lc-pill-chip">${prob.isCustom ? "Custom Problem" : `Acceptance: ${prob.acceptance}`}</span>
          </div>
          ${
            prob.isCustom || prob.problemUrl
              ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
                   ${prob.problemUrl ? `<a href="${escapeHtmlAttr(prob.problemUrl)}" target="_blank" rel="noopener noreferrer" class="btn-opp-pri" style="flex:0 0 auto;padding:6px 13px;font-size:12px;">Open Question Link &#8599;</a>` : ""}
                   ${prob.isCustom ? `<button type="button" class="btn-opp-sec" id="arena-custom-toggle-solved" style="flex:0 0 auto;padding:6px 13px;font-size:12px;">${prob.solved ? "Solved ✓ (Undo)" : "Mark as Solved ✓"}</button>` : ""}
                 </div>`
              : ""
          }
        </div>
        <p style="white-space:pre-line;">${escapeHtmlAttr(prob.description)}</p>
        ${(prob.examples || []).map((ex, i) => `<div><strong>Example ${i + 1}:</strong><div class="lc-example-box" style="margin-top:6px;">${escapeHtmlAttr(ex)}</div></div>`).join("")}
        <div>
          <strong>Constraints:</strong>
          <ul class="lc-constraints-list" style="margin-top:6px;">
            ${(prob.constraints || []).map((c) => `<li>${escapeHtmlAttr(c)}</li>`).join("")}
          </ul>
        </div>
        <div class="lc-hint-box">
          <button type="button" class="lc-hint-toggle" id="arena-hint-toggle">Hint 1 &#9662;</button>
          <div class="lc-hint-text hidden" id="arena-hint-text">${escapeHtmlAttr(prob.editorial)}</div>
        </div>
      `;
      const hintToggle = document.getElementById("arena-hint-toggle");
      const hintText = document.getElementById("arena-hint-text");
      if (hintToggle && hintText) {
        hintToggle.addEventListener("click", () => hintText.classList.toggle("hidden"));
      }
      const toggleSolvedBtn = document.getElementById("arena-custom-toggle-solved");
      if (toggleSolvedBtn) {
        toggleSolvedBtn.addEventListener("click", async () => {
          if (!authToken) return;
          const res = await apiRequest(`/api/arena/custom-problems/${encodeURIComponent(prob.id)}/toggle-solved`, {
            method: "POST",
            body: {},
          });
          if (res.ok) {
            prob.solved = Boolean(res.data?.solved);
            toggleSolvedBtn.textContent = prob.solved ? "Solved ✓ (Undo)" : "Mark as Solved ✓";
            renderArenaTable();
            if (typeof renderDashboardHome === "function") renderDashboardHome();
            if (typeof renderProgressPanel === "function") renderProgressPanel();
            showToast(prob.solved ? "Marked Solved ✓" : "Removed Solved status");
          }
        });
      }
    }

    if (arenaEditorialContent) {
      arenaEditorialContent.innerHTML = `
        <h3>Official Editorial</h3>
        <p style="white-space:pre-line;">${escapeHtmlAttr(prob.editorial)}</p>
        <div><strong>Reference (${escapeHtmlAttr(arenaState.activeLang)}):</strong><div class="lc-example-box" style="margin-top:6px;">${escapeHtmlAttr((prob.solution && prob.solution[arenaState.activeLang]) || "")}</div></div>
      `;
    }

    if (arenaSolutionsContent) {
      arenaSolutionsContent.innerHTML = `
        <h3>Reference Solution (${escapeHtmlAttr(prob.title)})</h3>
        <div class="lc-sub-row"><strong>Approach (${escapeHtmlAttr(arenaState.activeLang)})</strong><span>Reference Solution</span></div>
        <div class="lc-example-box">${escapeHtmlAttr((prob.solution && prob.solution[arenaState.activeLang]) || (prob.starter && prob.starter[arenaState.activeLang]) || "")}</div>
      `;
    }

    if (arenaNotesTextarea) {
      arenaNotesTextarea.value = arenaState.notes?.[String(prob.id)] || "";
    }
    if (arenaNotesStatus) {
      arenaNotesStatus.textContent = authToken ? "Saved to your account" : "Saved locally";
    }

    syncProblemReactions(prob.id);
    renderProblemSubmissions(prob.id);
    renderTestcaseDetails(prob);
    renderArenaAiChat(prob);
    switchDescTab("description");
    switchConsoleTab("testcase");

    const draftKey = `${prob.id}:${arenaState.activeLang}`;
    if (arenaCodeEditor) {
      arenaCodeEditor.value = arenaState.codeDrafts[draftKey] || prob.starter[arenaState.activeLang];
      updateLineNumbers();
      updateCursorStatus();
    }
    if (arenaResultOutput) {
      arenaResultOutput.innerHTML = `You must run your code first. Click <strong>Run</strong> or <strong>Submit</strong>.`;
    }
    startArenaTimer();
  }

  function runLocalJudgeFallback(prob, lang, code) {
    const t0 = performance.now();
    let results = [];
    let compileErr = null;

    if (lang === "javascript") {
      try {
        const runner = new Function(`${code}\nreturn typeof ${prob.fnName} === "function" ? ${prob.fnName} : null;`);
        const userFn = runner();
        if (!userFn) {
          compileErr = `Function "${prob.fnName}" not found. Keep the starter function name intact.`;
        } else {
          results = prob.testCases.map((tc, i) => {
            const clonedArgs = JSON.parse(JSON.stringify(tc.args));
            const out = userFn(...clonedArgs);
            const passed = JSON.stringify(out) === JSON.stringify(tc.expected);
            return { idx: i + 1, label: tc.label, expected: tc.expected, actual: out, passed };
          });
        }
      } catch (err) {
        compileErr = err.message || "Runtime Error";
      }
    } else if (lang === "python") {
      compileErr = "Sign in to execute Python solutions live in the DevPrep server sandbox (or switch to JavaScript for instant browser evaluation).";
    } else {
      compileErr = "Auto-grading in Practice Problems supports JavaScript & Python. Switch to JS/Python to run test cases, or open Coding Playground to run custom C++/Java.";
    }

    return {
      compileErr,
      results,
      runtimeMs: Math.max(12, Math.round(performance.now() - t0 + 18)),
    };
  }

  async function judgeCode(isSubmit) {
    const prob = ARENA_PROBLEMS.find((p) => p.id === arenaState.activeProblemId);
    if (!prob || !arenaCodeEditor || !arenaResultOutput) return;

    const code = arenaCodeEditor.value.trim();
    const lang = arenaState.activeLang;
    switchConsoleTab("result");

    let compileErr = null;
    let results = [];
    let runtimeMs = 18;
    let usedServer = false;

    if (authToken) {
      arenaResultOutput.innerHTML = `<div class="lc-case-box">Running in DevPrep sandbox...</div>`;
      const serverRes = await apiRequest("/api/arena/submit", {
        method: "POST",
        body: { problemId: prob.id, language: lang, code, isSubmit },
      });
      if (serverRes.ok && serverRes.data) {
        usedServer = true;
        compileErr = serverRes.data.compileErr || null;
        results = Array.isArray(serverRes.data.results) ? serverRes.data.results : [];
        runtimeMs = serverRes.data.runtimeMs || 24;
      }
    }

    if (!usedServer) {
      const localOut = runLocalJudgeFallback(prob, lang, code);
      compileErr = localOut.compileErr;
      results = localOut.results;
      runtimeMs = localOut.runtimeMs;
    }

    if (compileErr) {
      arenaResultOutput.innerHTML = `
        <div class="lc-verdict-banner failed">
          <span>Runtime / Syntax Error</span>
          <span class="lc-verdict-meta">${lang}</span>
        </div>
        <div class="lc-case-box">${compileErr}</div>
      `;
      return;
    }

    const allPassed = results.length > 0 && results.every((r) => r.passed);
    const passedCount = results.filter((r) => r.passed).length;

    if (isSubmit) {
      if (!arenaState.submissions[prob.id]) arenaState.submissions[prob.id] = [];
      arenaState.submissions[prob.id].unshift({
        verdict: allPassed ? "Accepted" : "Wrong Answer",
        accepted: allPassed,
        lang,
        runtime: runtimeMs,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      });
      renderProblemSubmissions(prob.id);

      if (allPassed) {
        prob.solved = true;
        renderArenaTable();
        if (typeof renderDashboardHome === "function") renderDashboardHome();
        if (typeof renderProgressPanel === "function") renderProgressPanel();
        showToast(`Accepted! ${prob.title} marked Solved ✓`);
      }
    }

    arenaResultOutput.innerHTML = `
      <div class="lc-verdict-banner ${allPassed ? "accepted" : "failed"}">
        <span>${allPassed ? (isSubmit ? "Accepted" : "Accepted (Sample Cases)") : "Wrong Answer"}</span>
        <span class="lc-verdict-meta">${passedCount}/${results.length} testcases passed</span>
      </div>
      ${
        allPassed
          ? `<div class="lc-metrics-row">
              <div class="lc-metric-card"><span>Runtime</span><strong>${runtimeMs} ms</strong><small>Beats 94.2%</small></div>
              <div class="lc-metric-card"><span>Memory</span><strong>49.1 MB</strong><small>Beats 88.6%</small></div>
            </div>`
          : ""
      }
      ${results
        .map(
          (r) => `
        <div class="lc-case-box">
          <strong style="color:${r.passed ? "#2cbb5d" : "#ef4743"};">Case ${r.idx}: ${r.passed ? "Passed" : "Wrong Answer"}</strong>
          Input: ${r.label}
          Output: ${JSON.stringify(r.actual)}
          Expected: ${JSON.stringify(r.expected)}
        </div>`
        )
        .join("")}
    `;
  }

  // Wire Coding Arena Controls
  document.querySelectorAll("[data-study-filter]").forEach((card) => {
    card.addEventListener("click", () => {
      const topic = card.getAttribute("data-study-filter") || "all";
      arenaState.topicFilter = topic;
      arenaState.page = 1;
      if (arenaTopicPills) {
        arenaTopicPills.querySelectorAll("[data-topic]").forEach((b) => {
          b.classList.toggle("active", b.getAttribute("data-topic") === topic);
        });
      }
      renderArenaTable();
    });
  });

  if (arenaTopicPills) {
    arenaTopicPills.querySelectorAll("[data-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        arenaTopicPills.querySelectorAll("[data-topic]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        arenaState.topicFilter = btn.getAttribute("data-topic");
        arenaState.page = 1;
        renderArenaTable();
      });
    });
  }

  if (arenaDiffFilter) {
    arenaDiffFilter.addEventListener("change", (e) => {
      arenaState.diffFilter = e.target.value;
      arenaState.page = 1;
      renderArenaTable();
    });
  }

  if (arenaStatusFilter) {
    arenaStatusFilter.addEventListener("change", (e) => {
      arenaState.statusFilter = e.target.value;
      arenaState.page = 1;
      renderArenaTable();
    });
  }

  if (arenaSearchFilter) {
    arenaSearchFilter.addEventListener("input", (e) => {
      arenaState.searchFilter = e.target.value;
      arenaState.page = 1;
      renderArenaTable();
    });
  }

  if (arenaPageSize) {
    arenaPageSize.addEventListener("change", (e) => {
      arenaState.pageSize = Number(e.target.value) || 25;
      arenaState.page = 1;
      renderArenaTable();
    });
  }

  function openRandomProblem() {
    const idx = Math.floor(Math.random() * ARENA_PROBLEMS.length);
    openProblemInIDE(ARENA_PROBLEMS[idx].id);
  }

  if (arenaPickOneBtn) arenaPickOneBtn.addEventListener("click", openRandomProblem);
  if (arenaShuffleProb) arenaShuffleProb.addEventListener("click", openRandomProblem);

  if (arenaPrevProb) {
    arenaPrevProb.addEventListener("click", () => {
      const prevId = arenaState.activeProblemId > 1 ? arenaState.activeProblemId - 1 : ARENA_PROBLEMS.length;
      openProblemInIDE(prevId);
    });
  }

  if (arenaNextProb) {
    arenaNextProb.addEventListener("click", () => {
      const nextId = arenaState.activeProblemId < ARENA_PROBLEMS.length ? arenaState.activeProblemId + 1 : 1;
      openProblemInIDE(nextId);
    });
  }

  if (arenaDailyBtn) {
    arenaDailyBtn.addEventListener("click", () => openProblemInIDE(1));
  }

  if (arenaLikeBtn) {
    arenaLikeBtn.addEventListener("click", () => {
      arenaState.likes[arenaState.activeProblemId] = !arenaState.likes[arenaState.activeProblemId];
      syncProblemReactions(arenaState.activeProblemId);
    });
  }

  if (arenaStarBtn) {
    arenaStarBtn.addEventListener("click", () => {
      const prob = ARENA_PROBLEMS.find((p) => p.id === arenaState.activeProblemId);
      toggleArenaStar(arenaState.activeProblemId, prob ? prob.title : "Problem");
    });
  }

  if (arenaAskAiBtn) {
    arenaAskAiBtn.addEventListener("click", () => {
      const prob = ARENA_PROBLEMS.find((p) => p.id === arenaState.activeProblemId) || ARENA_PROBLEMS[0];
      renderArenaAiChat(prob);
      switchDescTab("askai");
      if (arenaAiInput) arenaAiInput.focus();
    });
  }

  if (arenaAiForm) {
    arenaAiForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = arenaAiInput ? arenaAiInput.value.trim() : "";
      if (!val) return;
      if (arenaAiInput) arenaAiInput.value = "";
      sendArenaAiMessage(val);
    });
  }

  if (arenaAiChips) {
    arenaAiChips.querySelectorAll("[data-arena-ai-prompt]").forEach((chip) => {
      chip.addEventListener("click", () => {
        sendArenaAiMessage(chip.getAttribute("data-arena-ai-prompt"));
      });
    });
  }

  if (arenaBackList) {
    arenaBackList.addEventListener("click", () => {
      if (arenaState.timerInterval) clearInterval(arenaState.timerInterval);
      if (arenaWorkspaceView) arenaWorkspaceView.classList.add("hidden");
      if (arenaProblemsetView) arenaProblemsetView.classList.remove("hidden");
    });
  }

  document.querySelectorAll("[data-desc-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchDescTab(btn.getAttribute("data-desc-tab")));
  });

  document.querySelectorAll("[data-console-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchConsoleTab(btn.getAttribute("data-console-tab")));
  });

  if (arenaLangSelect) {
    arenaLangSelect.addEventListener("change", (e) => {
      const prob = ARENA_PROBLEMS.find((p) => p.id === arenaState.activeProblemId);
      if (!prob || !arenaCodeEditor) return;
      arenaState.codeDrafts[`${prob.id}:${arenaState.activeLang}`] = arenaCodeEditor.value;
      arenaState.activeLang = e.target.value;
      arenaCodeEditor.value =
        arenaState.codeDrafts[`${prob.id}:${arenaState.activeLang}`] || prob.starter[arenaState.activeLang];
      updateLineNumbers();
      if (arenaEditorialContent) {
        arenaEditorialContent.innerHTML = `
          <h3>Official Editorial</h3>
          <p style="white-space:pre-line;">${escapeHtmlAttr(prob.editorial)}</p>
          <div><strong>Reference (${escapeHtmlAttr(arenaState.activeLang)}):</strong><div class="lc-example-box" style="margin-top:6px;">${escapeHtmlAttr(prob.solution[arenaState.activeLang])}</div></div>
        `;
      }
      if (arenaSolutionsContent) {
        arenaSolutionsContent.innerHTML = `
          <h3>Community Solutions (${escapeHtmlAttr(prob.title)})</h3>
          <div class="lc-sub-row"><strong>Optimal O(N) / Clean Solution (${escapeHtmlAttr(arenaState.activeLang)})</strong><span>Votes: 2.1K</span></div>
          <div class="lc-example-box">${escapeHtmlAttr(prob.solution[arenaState.activeLang])}</div>
        `;
      }
    });
  }

  if (arenaCodeEditor) {
    arenaCodeEditor.addEventListener("input", () => {
      updateLineNumbers();
      updateCursorStatus();
      arenaState.codeDrafts[`${arenaState.activeProblemId}:${arenaState.activeLang}`] = arenaCodeEditor.value;
    });

    arenaCodeEditor.addEventListener("click", updateCursorStatus);
    arenaCodeEditor.addEventListener("keyup", updateCursorStatus);

    arenaCodeEditor.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        const start = arenaCodeEditor.selectionStart;
        const end = arenaCodeEditor.selectionEnd;
        arenaCodeEditor.value =
          arenaCodeEditor.value.substring(0, start) + "  " + arenaCodeEditor.value.substring(end);
        arenaCodeEditor.selectionStart = arenaCodeEditor.selectionEnd = start + 2;
        updateLineNumbers();
      }
    });
  }

  if (arenaResetCode) {
    arenaResetCode.addEventListener("click", () => {
      const prob = ARENA_PROBLEMS.find((p) => p.id === arenaState.activeProblemId);
      if (!prob || !arenaCodeEditor) return;
      arenaCodeEditor.value = prob.starter[arenaState.activeLang];
      delete arenaState.codeDrafts[`${prob.id}:${arenaState.activeLang}`];
      updateLineNumbers();
      showToast("Code reset to starter template.");
    });
  }

  if (arenaLoadSample) {
    arenaLoadSample.addEventListener("click", () => {
      const prob = ARENA_PROBLEMS.find((p) => p.id === arenaState.activeProblemId);
      if (!prob || !arenaCodeEditor) return;
      arenaCodeEditor.value = prob.solution[arenaState.activeLang];
      arenaState.codeDrafts[`${prob.id}:${arenaState.activeLang}`] = arenaCodeEditor.value;
      updateLineNumbers();
      showToast("Optimal solution loaded — try clicking Run or Submit!");
    });
  }

  if (arenaRunBtn) arenaRunBtn.addEventListener("click", () => judgeCode(false));
  if (arenaSubmitBtn) arenaSubmitBtn.addEventListener("click", () => judgeCode(true));

  // Direct "Solve Now" & "Save" buttons on Dashboard Home Popular Coding Problems
  document.querySelectorAll("[data-open-problem]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pid = Number(btn.getAttribute("data-open-problem")) || 1;
      navigateTo("arena");
      openProblemInIDE(pid);
    });
  });

  document.querySelectorAll("[data-save-problem]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pid = Number(btn.getAttribute("data-save-problem")) || 1;
      const prob = ARENA_PROBLEMS.find((p) => p.id === pid);
      toggleArenaStar(pid, prob ? prob.title : "Problem");
    });
  });

  // ==================== CODING ARENA SUBVIEWS: CONTESTS (LEETCODE TRACKER), PLAYGROUND & AI INTERVIEW ====================
  const contestState = {
    contests: [],
    results: [],
    ratingHistory: [],
    performance: {
      totalJoined: 0,
      totalParticipated: 0,
      totalCompleted: 0,
      bestRank: null,
      totalProblemsSolved: null,
      highestRating: null,
      currentRating: null,
      previousRating: null,
    },
    sourceInfo: { sourceMode: "Official Schedule", clistConfigured: false, lastSyncAt: 0 },
    activeTab: "upcoming",
    typeFilter: "all",
    search: "",
    myFilter: "all",
    loading: false,
    error: "",
  };

  const contestSourcePill = document.getElementById("contest-source-pill");
  const contestSyncBtn = document.getElementById("contest-sync-btn");
  const contestOpenAddBtn = document.getElementById("contest-open-add-btn");
  const contestOpenResultBtn = document.getElementById("contest-open-result-btn");
  const contestMainTabs = document.getElementById("contest-main-tabs");
  const contestListToolbar = document.getElementById("contest-list-toolbar");
  const contestTypePills = document.getElementById("contest-type-pills");
  const contestSearchInput = document.getElementById("contest-search-input");
  const contestPanelList = document.getElementById("contest-panel-list");
  const contestPanelMine = document.getElementById("contest-panel-mine");
  const contestPanelPerf = document.getElementById("contest-panel-performance");
  const contestStateBox = document.getElementById("contest-state-box");
  const contestsGrid = document.getElementById("contests-grid");
  const contestCountUpcoming = document.getElementById("contest-count-upcoming");
  const contestCountLive = document.getElementById("contest-count-live");
  const contestCountPast = document.getElementById("contest-count-past");
  const contestCountMine = document.getElementById("contest-count-mine");

  const myContestFilterPills = document.getElementById("my-contest-filter-pills");
  const myContestSubmitBtn = document.getElementById("my-contest-submit-btn");
  const myContestsGrid = document.getElementById("my-contests-grid");
  const myContestResultsList = document.getElementById("my-contest-results-list");
  const contestKpiGrid = document.getElementById("contest-kpi-grid");
  const contestRatingSummaryPills = document.getElementById("contest-rating-summary-pills");
  const contestRatingChartWrap = document.getElementById("contest-rating-chart-wrap");
  const contestRatingHistoryBody = document.getElementById("contest-rating-history-body");

  const contestResultModal = document.getElementById("contest-result-modal");
  const contestResultForm = document.getElementById("contest-result-form");
  const cresClose = document.getElementById("cres-close");
  const cresCancel = document.getElementById("cres-cancel");
  const cresContestId = document.getElementById("cres-contest-id");
  const cresName = document.getElementById("cres-name");
  const cresDate = document.getElementById("cres-date");
  const cresRank = document.getElementById("cres-rank");
  const cresScore = document.getElementById("cres-score");
  const cresSolved = document.getElementById("cres-solved");
  const cresRating = document.getElementById("cres-rating");
  const cresProfileUrl = document.getElementById("cres-profile-url");
  const contestNameDatalist = document.getElementById("contest-name-datalist");

  const contestAddModal = document.getElementById("contest-add-modal");
  const contestAddForm = document.getElementById("contest-add-form");
  const caddClose = document.getElementById("cadd-close");
  const caddCancel = document.getElementById("cadd-cancel");
  const caddName = document.getElementById("cadd-name");
  const caddType = document.getElementById("cadd-type");
  const caddDuration = document.getElementById("cadd-duration");
  const caddStart = document.getElementById("cadd-start");
  const caddUrl = document.getElementById("cadd-url");

  function resetContestTrackingView() {
    contestState.results = [];
    contestState.ratingHistory = [];
    contestState.performance = {
      totalJoined: 0,
      totalParticipated: 0,
      totalCompleted: 0,
      bestRank: null,
      totalProblemsSolved: null,
      highestRating: null,
      currentRating: null,
      previousRating: null,
    };
    contestState.contests = contestState.contests.map((c) => ({ ...c, userTracking: null }));
    renderContestsPanel(false);
  }

  function formatCountdownMs(diffMs) {
    if (diffMs <= 0) return "00m 00s";
    const totalSec = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSec / 86400);
    const hrs = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return days > 0 ? `${days}d ${pad(hrs)}h ${pad(mins)}m ${pad(secs)}s` : `${pad(hrs)}h ${pad(mins)}m ${pad(secs)}s`;
  }

  function tickContestCountdowns() {
    if (state.currentView !== "arena-contests") return;
    const now = Date.now();
    document.querySelectorAll("[data-countdown-ms]").forEach((el) => {
      const targetMs = Number(el.getAttribute("data-countdown-ms"));
      const prefix = el.getAttribute("data-countdown-prefix") || "";
      if (!Number.isFinite(targetMs)) return;
      const diff = targetMs - now;
      el.textContent = diff > 0 ? `${prefix}${formatCountdownMs(diff)}` : "Started / Ended";
    });
  }
  setInterval(tickContestCountdowns, 1000);

  function applyContestBundle(data) {
    if (!data) return;
    if (Array.isArray(data.contests)) contestState.contests = data.contests;
    if (Array.isArray(data.results)) contestState.results = data.results;
    if (Array.isArray(data.ratingHistory)) contestState.ratingHistory = data.ratingHistory;
    if (data.performance) contestState.performance = data.performance;
    if (data.sourceInfo) contestState.sourceInfo = data.sourceInfo;
    if (Array.isArray(data.notifications)) {
      notifList = data.notifications;
      saveNotifs();
      updateNotifBadges();
    }

    if (contestNameDatalist) {
      contestNameDatalist.innerHTML = "";
      contestState.contests.forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c.name;
        contestNameDatalist.appendChild(opt);
      });
    }

    if (contestSourcePill) {
      const src = contestState.sourceInfo?.sourceMode || "Official Schedule";
      contestSourcePill.textContent = `LeetCode Contests • ${src}`;
    }

    const upcoming = contestState.contests.filter((c) => c.status === "upcoming");
    const live = contestState.contests.filter((c) => c.status === "live");
    const past = contestState.contests.filter((c) => c.status === "past");
    const tracked = contestState.contests.filter(
      (c) => c.userTracking && (c.userTracking.joinClicked || c.userTracking.hasResult)
    );
    if (contestCountUpcoming) contestCountUpcoming.textContent = String(upcoming.length);
    if (contestCountLive) contestCountLive.textContent = String(live.length);
    if (contestCountPast) contestCountPast.textContent = String(past.length);
    if (contestCountMine) contestCountMine.textContent = String(tracked.length);

    renderContestsPanel(false);
  }

  async function fetchContestsFromServer(forceRefresh = false) {
    contestState.loading = true;
    contestState.error = "";
    renderContestsPanel(false);

    const res = forceRefresh
      ? await apiRequest("/api/contests/sync", { method: "POST" })
      : await apiRequest("/api/contests");

    contestState.loading = false;
    if (!res.ok) {
      contestState.error = res.data?.error || "Could not load contests from server.";
      renderContestsPanel(false);
      return;
    }
    applyContestBundle(res.data);
  }

  function openContestResultModal(contest = null) {
    if (!contestResultModal || !contestResultForm) return;
    contestResultForm.reset();
    if (cresContestId) cresContestId.value = contest ? contest.id : "";
    if (cresName) cresName.value = contest ? contest.name : "";
    if (cresDate) {
      const d = contest ? new Date(contest.startTimeMs) : new Date();
      cresDate.value = d.toISOString().slice(0, 10);
    }
    if (cresProfileUrl && userProfile?.codingPlatforms) {
      const lc = userProfile.codingPlatforms.find((p) => /leetcode/i.test(p.name));
      if (lc?.url) cresProfileUrl.value = lc.url;
    }
    contestResultModal.classList.remove("hidden");
  }

  function closeContestResultModal() {
    if (contestResultModal) contestResultModal.classList.add("hidden");
  }

  function openContestAddModal() {
    if (!contestAddModal || !contestAddForm) return;
    contestAddForm.reset();
    if (caddUrl) caddUrl.value = "https://leetcode.com/contest/";
    contestAddModal.classList.remove("hidden");
  }

  function closeContestAddModal() {
    if (contestAddModal) contestAddModal.classList.add("hidden");
  }

  async function joinLeetCodeContest(contest) {
    window.open(contest.officialUrl, "_blank", "noopener,noreferrer");
    if (!authToken) {
      showToast("Login to record your contest join & track progress in My Contests.");
      return;
    }
    const res = await apiRequest("/api/contests/join", {
      method: "POST",
      body: { contestId: contest.id },
    });
    if (res.ok) {
      applyContestBundle(res.data);
      showToast(`Opened ${contest.name} on LeetCode! Join click recorded in My Contests ✓`);
    } else {
      showToast(res.data?.error || "Could not record contest join.");
    }
  }

  function createContestCardElement(c) {
    const startDt = new Date(c.startTimeMs);
    const dateStr = startDt.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
    const timeStr = startDt.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
    const now = Date.now();
    const isJoined = Boolean(c.userTracking?.joinClicked);
    const hasResult = Boolean(c.userTracking?.hasResult);

    let countdownHtml = "";
    if (c.status === "upcoming") {
      countdownHtml = `<span class="contest-countdown-pill" data-countdown-ms="${c.startTimeMs}" data-countdown-prefix="Starts in ">Starts in ${formatCountdownMs(c.startTimeMs - now)}</span>`;
    } else if (c.status === "live") {
      countdownHtml = `<span class="contest-countdown-pill contest-live-pill" data-countdown-ms="${c.endTimeMs}" data-countdown-prefix="Ends in ">Ends in ${formatCountdownMs(c.endTimeMs - now)}</span>`;
    }

    let statusPill = `<span class="opp-status-pill">${c.status === "live" ? "Live Now" : c.status === "upcoming" ? "Upcoming" : "Completed"}</span>`;
    if (c.status === "upcoming") {
      statusPill = `<span class="opp-status-pill contest-upcoming-pill">Upcoming</span>`;
    } else if (c.status === "live") {
      statusPill = `<span class="opp-status-pill contest-live-pill">&#9679; Live Now</span>`;
    }

    const card = document.createElement("article");
    card.className = "opp-card-rich";
    card.innerHTML = `
      <div class="opp-card-top">
        <span class="opp-org-name">${c.platform} &bull; ${c.contestType}</span>
        ${statusPill}
      </div>
      <h3>${c.name}</h3>
      <div class="opp-specs-grid">
        <div class="opp-spec-item"><span>Contest Date</span><strong>${dateStr}</strong></div>
        <div class="opp-spec-item"><span>Start Time</span><strong>${timeStr}</strong></div>
        <div class="opp-spec-item"><span>Duration</span><strong>${c.durationMinutes} Mins</strong></div>
        <div class="opp-spec-item"><span>Data Source</span><strong>${c.source}</strong></div>
      </div>
      ${countdownHtml ? `<div style="margin:2px 0;">${countdownHtml}</div>` : ""}
      ${
        hasResult
          ? `<div style="margin:2px 0;"><span class="contest-unverified-pill">Participated &bull; Self-Reported / Unverified</span></div>`
          : isJoined
          ? `<div style="margin:2px 0;"><span class="contest-joined-pill">Joined (Click Recorded &bull; Result Unsubmitted)</span></div>`
          : ""
      }
      <div class="opp-card-actions">
        ${
          c.status === "past"
            ? `<a href="${c.officialUrl}" target="_blank" rel="noopener noreferrer" class="btn-opp-sec">Official Link &#8599;</a>
               <button type="button" class="btn-opp-pri contest-submit-res-btn">${hasResult ? "Add Another Entry" : "Submit Result"}</button>`
            : `<a href="${c.officialUrl}" target="_blank" rel="noopener noreferrer" class="btn-opp-sec">Official Page &#8599;</a>
               <button type="button" class="btn-opp-pri contest-join-btn">${isJoined ? "Joined ✓ Open Again ↗" : "Join Contest ↗"}</button>`
        }
      </div>
    `;

    const joinBtn = card.querySelector(".contest-join-btn");
    if (joinBtn) joinBtn.addEventListener("click", () => joinLeetCodeContest(c));
    const subBtn = card.querySelector(".contest-submit-res-btn");
    if (subBtn) subBtn.addEventListener("click", () => openContestResultModal(c));
    return card;
  }

  function renderMyContestsPanel() {
    if (!myContestsGrid || !myContestResultsList) return;
    const trackedAll = contestState.contests.filter(
      (c) => c.userTracking && (c.userTracking.joinClicked || c.userTracking.hasResult)
    );
    const filtered = trackedAll.filter((c) => {
      if (contestState.myFilter === "joined") return Boolean(c.userTracking?.joinClicked);
      if (contestState.myFilter === "participated") return Boolean(c.userTracking?.hasResult);
      if (contestState.myFilter === "completed") return c.status === "past" && Boolean(c.userTracking?.hasResult);
      if (contestState.myFilter === "upcoming") return c.status === "upcoming";
      return true;
    });

    myContestsGrid.innerHTML = "";
    if (filtered.length === 0) {
      myContestsGrid.innerHTML = `<div class="dash-widget" style="grid-column:1/-1;text-align:center;padding:24px;">No contests in this category yet. Click <strong>Join Contest</strong> on Upcoming/Live contests or submit a past result!</div>`;
    } else {
      filtered.forEach((c) => myContestsGrid.appendChild(createContestCardElement(c)));
    }

    myContestResultsList.innerHTML = "";
    if (!contestState.results.length) {
      myContestResultsList.innerHTML = `<p style="font-size:13px;color:#64748b;padding:8px 0;">No manual contest results submitted yet. Click <strong>+ Submit Contest Result</strong> to log your rank, score, and rating.</p>`;
      return;
    }

    contestState.results.forEach((r) => {
      const row = document.createElement("div");
      row.className = "contest-res-row";
      row.innerHTML = `
        <div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong>${r.contestName}</strong>
            <span class="contest-unverified-pill">${r.verificationStatus}</span>
          </div>
          <div class="contest-res-meta">
            <span>Date: <strong>${r.contestDate}</strong></span>
            <span>Rank: <strong>${r.rank ? `#${r.rank}` : "—"}</strong></span>
            <span>Score: <strong>${r.score !== null && r.score !== undefined ? r.score : "—"}</strong></span>
            <span>Solved: <strong>${r.problemsSolved}</strong></span>
            <span>Rating After: <strong>${r.ratingAfter !== null && r.ratingAfter !== undefined ? r.ratingAfter : "—"}</strong></span>
            ${
              r.leetcodeProfileUrl
                ? `<a href="${r.leetcodeProfileUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">Profile Proof &#8599;</a>`
                : ""
            }
          </div>
        </div>
        <button type="button" class="btn-opp-sec contest-del-res-btn" style="flex:0 0 auto;padding:6px 11px;">Delete</button>
      `;
      const delBtn = row.querySelector(".contest-del-res-btn");
      if (delBtn) {
        delBtn.addEventListener("click", async () => {
          const res = await apiRequest(`/api/contests/results/${r.id}`, { method: "DELETE" });
          if (res.ok) {
            applyContestBundle(res.data);
            showToast("Contest result removed.");
          } else {
            showToast(res.data?.error || "Could not delete result.");
          }
        });
      }
      myContestResultsList.appendChild(row);
    });
  }

  function buildContestRatingSvg(history) {
    if (!history.length) {
      return `<div style="text-align:center;padding:30px 14px;color:#64748b;font-size:13px;">
        <strong>No Contest Rating Data Yet</strong><br/>
        Submit a contest result with your <em>Contest Rating After Contest</em> to generate your Rating Progress Graph (we never plot fake rating values).
      </div>`;
    }

    const W = 640;
    const H = 220;
    const padL = 52;
    const padR = 24;
    const padT = 22;
    const padB = 34;
    const ratings = history.map((h) => h.newRating);
    const minVal = Math.min(...ratings) - 40;
    const maxVal = Math.max(...ratings) + 40;
    const range = Math.max(40, maxVal - minVal);
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const pts = history.map((h, i) => {
      const x = history.length === 1 ? padL + plotW / 2 : padL + (i / (history.length - 1)) * plotW;
      const y = padT + plotH - ((h.newRating - minVal) / range) * plotH;
      return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, h };
    });

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => {
      const val = Math.round(minVal + t * range);
      const y = Math.round((padT + plotH - t * plotH) * 10) / 10;
      return { val, y };
    });

    const linePoints = pts.map((p) => `${p.x},${p.y}`).join(" ");
    const areaPoints = `${pts[0].x},${padT + plotH} ${linePoints} ${pts[pts.length - 1].x},${padT + plotH}`;

    return `
      <svg viewBox="0 0 ${W} ${H}" class="contest-svg-chart" role="img" aria-label="Contest Rating Progress Graph">
        ${yTicks
          .map(
            (tk) => `
          <line x1="${padL}" y1="${tk.y}" x2="${W - padR}" y2="${tk.y}" stroke="#cbd5e1" stroke-dasharray="3 3" stroke-opacity="0.55" />
          <text x="${padL - 8}" y="${tk.y + 4}" text-anchor="end" font-size="11" fill="#64748b">${tk.val}</text>
        `
          )
          .join("")}
        ${pts.length > 1 ? `<polygon points="${areaPoints}" fill="#09090b" fill-opacity="0.08" />` : ""}
        ${pts.length > 1 ? `<polyline fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" points="${linePoints}" />` : ""}
        ${pts
          .map((p) => {
            const deltaStr = p.h.previousRating !== null ? (p.h.ratingChange >= 0 ? `+${p.h.ratingChange}` : `${p.h.ratingChange}`) : "Initial";
            return `
            <circle cx="${p.x}" cy="${p.y}" r="5" fill="#09090b" stroke="#ffffff" stroke-width="2">
              <title>${p.h.contestName} (${p.h.contestDate}) • Rating: ${p.h.newRating} (${deltaStr}) [${p.h.verificationStatus}]</title>
            </circle>
            <text x="${p.x}" y="${p.y - 10}" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">${p.h.newRating}</text>
            <text x="${p.x}" y="${H - 10}" text-anchor="middle" font-size="10" fill="#64748b">${String(p.h.contestDate).slice(5)}</text>
          `;
          })
          .join("")}
      </svg>
    `;
  }

  function renderContestPerformancePanel() {
    const p = contestState.performance || {};
    const fmt = (v, suffix = "") => (v !== null && v !== undefined && v !== "" ? `${v}${suffix}` : "—");

    if (contestKpiGrid) {
      contestKpiGrid.innerHTML = `
        <div class="prog-kpi-card">
          <span>Contests Participated</span>
          <strong>${p.totalParticipated || 0}</strong>
          <small>${p.totalParticipated ? "Self-Reported Entries" : "Submit results to track"}</small>
        </div>
        <div class="prog-kpi-card">
          <span>Contests Completed</span>
          <strong>${p.totalCompleted || 0}</strong>
          <small>${p.totalJoined || 0} Joined on LeetCode</small>
        </div>
        <div class="prog-kpi-card">
          <span>Best Rank</span>
          <strong>${p.bestRank ? `#${p.bestRank}` : "—"}</strong>
          <small>${p.bestRank ? "Self-Reported / Unverified" : "No rank submitted yet"}</small>
        </div>
        <div class="prog-kpi-card">
          <span>Problems Solved</span>
          <strong>${fmt(p.totalProblemsSolved)}</strong>
          <small>${p.totalProblemsSolved !== null ? "Across submitted contests" : "No submitted data"}</small>
        </div>
        <div class="prog-kpi-card">
          <span>Highest Contest Rating</span>
          <strong>${fmt(p.highestRating)}</strong>
          <small>${p.highestRating ? "Peak Recorded Rating" : "No rating data yet"}</small>
        </div>
        <div class="prog-kpi-card">
          <span>Current Contest Rating</span>
          <strong>${fmt(p.currentRating)}</strong>
          <small>${p.currentRating ? "Latest Submitted Rating" : "No rating data yet"}</small>
        </div>
      `;
    }

    if (contestRatingSummaryPills) {
      contestRatingSummaryPills.innerHTML = `
        <span class="contest-rstat-chip">Previous:<strong>${fmt(p.previousRating)}</strong></span>
        <span class="contest-rstat-chip">Current:<strong>${fmt(p.currentRating)}</strong></span>
        <span class="contest-rstat-chip">Highest:<strong>${fmt(p.highestRating)}</strong></span>
        <span class="contest-unverified-pill">Self-Reported / Unverified</span>
      `;
    }

    if (contestRatingChartWrap) {
      contestRatingChartWrap.innerHTML = buildContestRatingSvg(contestState.ratingHistory || []);
    }

    if (contestRatingHistoryBody) {
      const hist = [...(contestState.ratingHistory || [])].reverse();
      if (!hist.length) {
        contestRatingHistoryBody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#64748b;padding:18px;">No rating changes recorded yet.</td></tr>`;
      } else {
        contestRatingHistoryBody.innerHTML = hist
          .map((h) => {
            const deltaText =
              h.previousRating === null
                ? "Initial"
                : h.ratingChange > 0
                ? `+${h.ratingChange}`
                : `${h.ratingChange}`;
            const deltaCls = h.previousRating === null ? "" : h.ratingChange >= 0 ? "contest-delta-up" : "contest-delta-down";
            return `
              <tr>
                <td><strong>${h.contestName}</strong></td>
                <td>${h.contestDate}</td>
                <td>${h.previousRating !== null ? h.previousRating : "—"}</td>
                <td><strong>${h.newRating}</strong></td>
                <td class="${deltaCls}">${deltaText}</td>
                <td><span class="contest-unverified-pill">${h.verificationStatus}</span></td>
              </tr>
            `;
          })
          .join("");
      }
    }
  }

  function renderContestsPanel(shouldFetchIfEmpty = true) {
    if (shouldFetchIfEmpty && contestState.contests.length === 0 && !contestState.loading) {
      fetchContestsFromServer(false);
    }

    const tab = contestState.activeTab;
    if (contestMainTabs) {
      contestMainTabs.querySelectorAll("[data-contest-tab]").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-contest-tab") === tab);
      });
    }

    const isListTab = tab === "upcoming" || tab === "live" || tab === "past";
    if (contestListToolbar) contestListToolbar.classList.toggle("hidden", !isListTab);
    if (contestPanelList) contestPanelList.classList.toggle("hidden", !isListTab);
    if (contestPanelMine) contestPanelMine.classList.toggle("hidden", tab !== "mine");
    if (contestPanelPerf) contestPanelPerf.classList.toggle("hidden", tab !== "performance");

    if (tab === "mine") {
      renderMyContestsPanel();
      return;
    }
    if (tab === "performance") {
      renderContestPerformancePanel();
      return;
    }

    if (!contestsGrid || !contestStateBox) return;
    if (contestState.loading) {
      contestStateBox.classList.remove("hidden");
      contestStateBox.innerHTML = `<strong>Loading official LeetCode contests...</strong>`;
      contestsGrid.innerHTML = "";
      return;
    }
    if (contestState.error) {
      contestStateBox.classList.remove("hidden");
      contestStateBox.innerHTML = `<strong>Error:</strong> ${contestState.error} <button type="button" class="btn-opp-sec" id="contest-retry-btn" style="margin-left:10px;padding:5px 10px;">Retry</button>`;
      const rBtn = document.getElementById("contest-retry-btn");
      if (rBtn) rBtn.addEventListener("click", () => fetchContestsFromServer(true));
      contestsGrid.innerHTML = "";
      return;
    }

    const q = contestState.search.trim().toLowerCase();
    let filtered = contestState.contests.filter((c) => {
      const matchTab = c.status === tab;
      const matchType = contestState.typeFilter === "all" || c.contestType === contestState.typeFilter;
      const matchQ = !q || `${c.name} ${c.contestType} ${c.platform}`.toLowerCase().includes(q);
      return matchTab && matchType && matchQ;
    });
    if (tab === "upcoming") filtered.sort((a, b) => a.startTimeMs - b.startTimeMs);

    contestsGrid.innerHTML = "";
    if (filtered.length === 0) {
      contestStateBox.classList.remove("hidden");
      if (tab === "live") {
        const nextUp = contestState.contests
          .filter((c) => c.status === "upcoming")
          .sort((a, b) => a.startTimeMs - b.startTimeMs)[0];
        contestStateBox.innerHTML = `
          <strong>No LeetCode contest is currently live.</strong>
          <p style="margin:6px 0 12px;color:#64748b;font-size:13px;">${
            nextUp
              ? `Next contest: <strong>${nextUp.name}</strong> starts in ${formatCountdownMs(nextUp.startTimeMs - Date.now())}.`
              : "Check Upcoming Contests or Past Contests to practice."
          }</p>
          <button type="button" class="btn-opp-pri" id="contest-jump-upcoming" style="display:inline-flex;flex:0 0 auto;width:fit-content;padding:9px 18px;">View Upcoming Contests &rarr;</button>
        `;
        const jBtn = document.getElementById("contest-jump-upcoming");
        if (jBtn) {
          jBtn.addEventListener("click", () => {
            contestState.activeTab = "upcoming";
            renderContestsPanel(false);
          });
        }
      } else {
        contestStateBox.innerHTML = `<strong>No matching ${tab} contests found.</strong>`;
      }
      return;
    }

    contestStateBox.classList.add("hidden");
    filtered.forEach((c) => contestsGrid.appendChild(createContestCardElement(c)));
  }

  if (contestMainTabs) {
    contestMainTabs.querySelectorAll("[data-contest-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        contestState.activeTab = btn.getAttribute("data-contest-tab") || "upcoming";
        renderContestsPanel(false);
      });
    });
  }

  if (contestTypePills) {
    contestTypePills.querySelectorAll("[data-contest-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        contestTypePills.querySelectorAll("[data-contest-type]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        contestState.typeFilter = btn.getAttribute("data-contest-type") || "all";
        renderContestsPanel(false);
      });
    });
  }

  if (contestSearchInput) {
    contestSearchInput.addEventListener("input", (e) => {
      contestState.search = e.target.value;
      renderContestsPanel(false);
    });
  }

  if (myContestFilterPills) {
    myContestFilterPills.querySelectorAll("[data-my-contest-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        myContestFilterPills.querySelectorAll("[data-my-contest-filter]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        contestState.myFilter = btn.getAttribute("data-my-contest-filter") || "all";
        renderMyContestsPanel();
      });
    });
  }

  if (contestSyncBtn) {
    contestSyncBtn.addEventListener("click", async () => {
      if (!authToken) {
        await fetchContestsFromServer(false);
        showToast("Official LeetCode schedule refreshed ✓");
        return;
      }
      await fetchContestsFromServer(true);
      showToast(`Synced LeetCode contests (${contestState.sourceInfo?.sourceMode || "Official Schedule"}) ✓`);
    });
  }

  if (contestOpenResultBtn) contestOpenResultBtn.addEventListener("click", () => openContestResultModal(null));
  if (myContestSubmitBtn) myContestSubmitBtn.addEventListener("click", () => openContestResultModal(null));
  if (cresClose) cresClose.addEventListener("click", closeContestResultModal);
  if (cresCancel) cresCancel.addEventListener("click", closeContestResultModal);
  if (contestResultModal) {
    contestResultModal.addEventListener("click", (e) => {
      if (e.target === contestResultModal) closeContestResultModal();
    });
  }

  if (contestResultForm) {
    contestResultForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!authToken) {
        showToast("Please login first to save your contest result.");
        return;
      }
      const res = await apiRequest("/api/contests/results", {
        method: "POST",
        body: {
          contestId: cresContestId?.value || "",
          contestName: cresName?.value.trim() || "",
          contestDate: cresDate?.value || "",
          rank: cresRank?.value || "",
          score: cresScore?.value || "",
          problemsSolved: cresSolved?.value || 0,
          newRating: cresRating?.value || "",
          leetcodeProfileUrl: cresProfileUrl?.value.trim() || "",
        },
      });
      if (!res.ok) {
        showToast(res.data?.error || "Could not save contest result.");
        return;
      }
      applyContestBundle(res.data);
      closeContestResultModal();
      contestState.activeTab = "mine";
      renderContestsPanel(false);
      showToast("Contest result saved as Self-Reported / Unverified ✓");
    });
  }

  if (contestOpenAddBtn) contestOpenAddBtn.addEventListener("click", openContestAddModal);
  if (caddClose) caddClose.addEventListener("click", closeContestAddModal);
  if (caddCancel) caddCancel.addEventListener("click", closeContestAddModal);
  if (contestAddModal) {
    contestAddModal.addEventListener("click", (e) => {
      if (e.target === contestAddModal) closeContestAddModal();
    });
  }

  if (contestAddForm) {
    contestAddForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!authToken) {
        showToast("Please login first to add a contest.");
        return;
      }
      const res = await apiRequest("/api/contests/custom", {
        method: "POST",
        body: {
          name: caddName?.value.trim() || "",
          contestType: caddType?.value || "Special",
          durationMinutes: Number(caddDuration?.value || 90),
          startTime: caddStart?.value || "",
          officialUrl: caddUrl?.value.trim() || "",
        },
      });
      if (!res.ok) {
        showToast(res.data?.error || "Could not add contest.");
        return;
      }
      applyContestBundle(res.data);
      closeContestAddModal();
      showToast("Official LeetCode contest added to database ✓");
    });
  }

  // ==================== PROFESSIONAL CODING PLAYGROUND IDE (MONACO + ISOLATED EXECUTION + WORKSPACE + AI) ====================
  const PG_LANG_CONFIG = {
    javascript: {
      monacoId: "javascript",
      ext: "js",
      defaultFile: "main.js",
      starter: `// DevPrep Coding Playground (JavaScript - Node.js Isolated Sandbox)\nconst fs = require("fs");\nconst raw = fs.readFileSync(0, "utf8").trim();\n\nfunction solve(input) {\n  if (!input) return "Hello from DevPrep Coding Playground!";\n  const nums = input.split(/\\s+/).map(Number);\n  const sum = nums.reduce((a, b) => a + b, 0);\n  return "Sum = " + sum;\n}\n\nconsole.log(solve(raw));`,
    },
    python: {
      monacoId: "python",
      ext: "py",
      defaultFile: "main.py",
      starter: `# DevPrep Coding Playground (Python 3 Isolated Sandbox)\nimport sys\n\ndata = sys.stdin.read().strip().split()\nif not data:\n    print("Hello from DevPrep Python Playground!")\nelse:\n    nums = [int(x) for x in data]\n    print("Sum =", sum(nums))`,
    },
    cpp: {
      monacoId: "cpp",
      ext: "cpp",
      defaultFile: "main.cpp",
      starter: `// DevPrep Coding Playground (C++17 GCC 13 Isolated Sandbox)\n#include <iostream>\nusing namespace std;\n\nint main() {\n    long long x, sum = 0;\n    bool any = false;\n    while (cin >> x) { sum += x; any = true; }\n    if (!any) cout << "Hello from DevPrep C++ Playground!" << endl;\n    else cout << "Sum = " << sum << endl;\n    return 0;\n}`,
    },
    c: {
      monacoId: "c",
      ext: "c",
      defaultFile: "main.c",
      starter: `/* DevPrep Coding Playground (C GCC 13 Isolated Sandbox) */\n#include <stdio.h>\n\nint main(void) {\n    long long x, sum = 0;\n    int any = 0;\n    while (scanf("%lld", &x) == 1) { sum += x; any = 1; }\n    if (!any) printf("Hello from DevPrep C Playground!\\n");\n    else printf("Sum = %lld\\n", sum);\n    return 0;\n}`,
    },
    java: {
      monacoId: "java",
      ext: "java",
      defaultFile: "Main.java",
      starter: `// DevPrep Coding Playground (Java JDK 22 Isolated Sandbox)\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long sum = 0;\n        boolean any = false;\n        while (sc.hasNextLong()) {\n            sum += sc.nextLong();\n            any = true;\n        }\n        if (!any) System.out.println("Hello from DevPrep Java Playground!");\n        else System.out.println("Sum = " + sum);\n    }\n}`,
    },
  };

  const PG_CHALLENGES = [
    {
      id: "pg-chal-daily",
      title: "Sum of Unique Elements",
      difficulty: "Beginner",
      topic: "Arrays",
      isDaily: true,
      desc: "Read space-separated integers from stdin and print the sum of elements that appear exactly once.",
      sampleInput: "1 2 3 2",
      testCases: [
        { input: "1 2 3 2", expected: "4" },
        { input: "1 1 1 1", expected: "0" },
        { input: "1 2 3 4 5", expected: "15" },
      ],
    },
    {
      id: "pg-chal-2",
      title: "Count Vowels in String",
      difficulty: "Beginner",
      topic: "Strings",
      isDaily: false,
      desc: "Read a single line string from stdin and print total count of vowels (a, e, i, o, u, case-insensitive).",
      sampleInput: "DevPrep Playground",
      testCases: [
        { input: "DevPrep Playground", expected: "5" },
        { input: "xyz", expected: "0" },
        { input: "AEIOU", expected: "5" },
      ],
    },
    {
      id: "pg-chal-3",
      title: "Fibonacci Modulo 10^9+7",
      difficulty: "Intermediate",
      topic: "Math",
      isDaily: false,
      desc: "Read integer N (0 <= N <= 100000) from stdin and print the N-th Fibonacci number modulo 1000000007.",
      sampleInput: "10",
      testCases: [
        { input: "0", expected: "0" },
        { input: "10", expected: "55" },
        { input: "50", expected: "586268941" },
      ],
    },
    {
      id: "pg-chal-4",
      title: "Maximum Subarray Sum (Kadane)",
      difficulty: "Intermediate",
      topic: "DP",
      isDaily: false,
      desc: "Read space-separated integers from stdin and print the maximum contiguous subarray sum.",
      sampleInput: "-2 1 -3 4 -1 2 1 -5 4",
      testCases: [
        { input: "-2 1 -3 4 -1 2 1 -5 4", expected: "6" },
        { input: "1", expected: "1" },
        { input: "-5 -2 -9", expected: "-2" },
      ],
    },
    {
      id: "pg-chal-5",
      title: "Longest Increasing Subsequence Length",
      difficulty: "Advanced",
      topic: "DP",
      isDaily: false,
      desc: "Read space-separated integers from stdin and print the length of the strictly longest increasing subsequence.",
      sampleInput: "10 9 2 5 3 7 101 18",
      testCases: [
        { input: "10 9 2 5 3 7 101 18", expected: "4" },
        { input: "0 1 0 3 2 3", expected: "4" },
        { input: "7 7 7 7", expected: "1" },
      ],
    },
  ];

  const pgState = {
    monacoEditor: null,
    monacoPromise: null,
    isDarkEditor: document.body.classList.contains("dark-mode"),
    language: "javascript",
    files: [{ name: "main.js", language: "javascript", code: PG_LANG_CONFIG.javascript.starter }],
    activeFileIdx: 0,
    activeProgramId: null,
    activeTitle: "Untitled Scratchpad",
    programs: [],
    solvedChallengeIds: [],
    wsTab: "saved",
    chalDiff: "all",
    chalTopic: "all",
    activeChallengeId: "pg-chal-daily",
    lastCompileError: "",
    lastRuntimeError: "",
    lastStdout: "",
    runController: null,
    aiHistory: [],
    pendingDeleteId: null,
    saveMode: "save",
  };

  const pgToggleWsBtn = document.getElementById("pg-toggle-ws-btn");
  const pgWorkspaceDrawer = document.getElementById("pg-workspace-drawer");
  const pgWsCloseBtn = document.getElementById("pg-ws-close-btn");
  const pgWsList = document.getElementById("pg-ws-list");
  const pgActiveTitle = document.getElementById("pg-active-title");
  const pgRenameBtn = document.getElementById("pg-rename-btn");
  const pgLangSelect = document.getElementById("pg-lang-select");
  const pgThemeBtn = document.getElementById("pg-theme-btn");
  const pgFormatBtn = document.getElementById("pg-format-btn");
  const pgDownloadBtn = document.getElementById("pg-download-btn");
  const pgSaveBtn = document.getElementById("pg-save-btn");
  const pgToggleAiBtn = document.getElementById("pg-toggle-ai-btn");
  const pgStopRunBtn = document.getElementById("pg-stop-run-btn");
  const pgRunBtn = document.getElementById("pg-run-btn");
  const pgFileTabsEl = document.getElementById("pg-file-tabs");
  const pgAddFileBtn = document.getElementById("pg-add-file-btn");
  const pgResetBtn = document.getElementById("pg-reset-btn");

  const pgMonacoHost = document.getElementById("pg-monaco-host");
  const pgCodeEditor = document.getElementById("pg-code-editor");
  const pgExecStatus = document.getElementById("pg-exec-status");
  const pgExecMetrics = document.getElementById("pg-exec-metrics");
  const pgClearBtn = document.getElementById("pg-clear-btn");
  const pgCompileErrBox = document.getElementById("pg-compile-err-box");
  const pgCompileErrText = document.getElementById("pg-compile-err-text");
  const pgRuntimeErrBox = document.getElementById("pg-runtime-err-box");
  const pgRuntimeErrText = document.getElementById("pg-runtime-err-text");
  const pgConsoleOutput = document.getElementById("pg-console-output");
  const pgStdinInput = document.getElementById("pg-stdin-input");

  const pgChalDiff = document.getElementById("pg-chal-diff");
  const pgChalTopic = document.getElementById("pg-chal-topic");
  const pgChallengesList = document.getElementById("pg-challenges-list");
  const pgActiveChalTitle = document.getElementById("pg-active-chal-title");
  const pgActiveChalDesc = document.getElementById("pg-active-chal-desc");
  const pgRunTestsBtn = document.getElementById("pg-run-tests-btn");
  const pgSubmitChalBtn = document.getElementById("pg-submit-chal-btn");
  const pgTestcaseResults = document.getElementById("pg-testcase-results");

  const pgAiSidebar = document.getElementById("pg-ai-sidebar");
  const pgAiCloseBtn = document.getElementById("pg-ai-close-btn");
  const pgAiClearBtn = document.getElementById("pg-ai-clear-btn");
  const pgAiChatLog = document.getElementById("pg-ai-chat-log");
  const pgAiForm = document.getElementById("pg-ai-form");
  const pgAiInput = document.getElementById("pg-ai-input");
  const pgAiStopBtn = document.getElementById("pg-ai-stop-btn");
  const pgAiSendBtn = document.getElementById("pg-ai-send-btn");

  const pgSaveModal = document.getElementById("pg-save-modal");
  const pgSaveForm = document.getElementById("pg-save-form");
  const pgSaveModalTitle = document.getElementById("pg-save-modal-title");
  const pgSaveName = document.getElementById("pg-save-name");
  const pgSaveVlabelWrap = document.getElementById("pg-save-vlabel-wrap");
  const pgSaveVlabel = document.getElementById("pg-save-vlabel");
  const pgSaveClose = document.getElementById("pg-save-close");
  const pgSaveCancel = document.getElementById("pg-save-cancel");

  const pgDeleteModal = document.getElementById("pg-delete-modal");
  const pgDelDesc = document.getElementById("pg-del-desc");
  const pgDelClose = document.getElementById("pg-del-close");
  const pgDelCancel = document.getElementById("pg-del-cancel");
  const pgDelConfirmBtn = document.getElementById("pg-del-confirm-btn");

  function getActivePgFile() {
    return pgState.files[pgState.activeFileIdx] || pgState.files[0];
  }

  function getPgEditorCode() {
    if (pgState.monacoEditor) return pgState.monacoEditor.getValue();
    return pgCodeEditor ? pgCodeEditor.value : getActivePgFile()?.code || "";
  }

  function setPgEditorCode(code, lang) {
    const f = getActivePgFile();
    if (f) {
      f.code = code;
      if (lang) f.language = lang;
    }
    if (pgCodeEditor) pgCodeEditor.value = code;
    if (pgState.monacoEditor && window.monaco) {
      const model = pgState.monacoEditor.getModel();
      if (pgState.monacoEditor.getValue() !== code) pgState.monacoEditor.setValue(code);
      if (lang && model) {
        const mLang = PG_LANG_CONFIG[lang]?.monacoId || "javascript";
        window.monaco.editor.setModelLanguage(model, mLang);
      }
    }
  }

  function syncPgThemeLabel() {
    if (pgThemeBtn) pgThemeBtn.textContent = pgState.isDarkEditor ? "Theme: Dark" : "Theme: Light";
    if (window.monaco) {
      window.monaco.editor.setTheme(pgState.isDarkEditor ? "vs-dark" : "vs");
    }
  }

  function loadMonacoViaCdn() {
    if (window.monaco && pgState.monacoEditor) return Promise.resolve(pgState.monacoEditor);
    if (pgState.monacoPromise) return pgState.monacoPromise;

    pgState.monacoPromise = new Promise((resolve) => {
      if (!pgMonacoHost) return resolve(null);
      const mountEditor = () => {
        try {
          window.require.config({
            paths: { vs: "https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs" },
          });
          window.require(["vs/editor/editor.main"], () => {
            if (!pgMonacoHost || pgState.monacoEditor) return resolve(pgState.monacoEditor);
            const active = getActivePgFile();
            const ed = window.monaco.editor.create(pgMonacoHost, {
              value: active?.code || "",
              language: PG_LANG_CONFIG[active?.language || pgState.language]?.monacoId || "javascript",
              theme: pgState.isDarkEditor ? "vs-dark" : "vs",
              automaticLayout: true,
              minimap: { enabled: false },
              fontSize: 13.5,
              lineNumbers: "on",
              autoIndent: "full",
              tabSize: 2,
              insertSpaces: true,
              wordWrap: "on",
              scrollBeyondLastLine: false,
              suggestOnTriggerCharacters: true,
            });
            ed.onDidChangeModelContent(() => {
              const cur = getActivePgFile();
              if (cur) cur.code = ed.getValue();
              if (pgCodeEditor) pgCodeEditor.value = ed.getValue();
            });
            ed.addCommand(window.monaco.KeyMod.CtrlCmd | window.monaco.KeyCode.KeyS, () => openPgSaveModal("save"));
            ed.addCommand(window.monaco.KeyMod.CtrlCmd | window.monaco.KeyCode.Enter, () => executePlaygroundCode());
            pgState.monacoEditor = ed;
            if (pgCodeEditor) pgCodeEditor.classList.add("hidden");
            pgMonacoHost.classList.remove("hidden");
            syncPgThemeLabel();
            resolve(ed);
          }, () => {
            if (pgMonacoHost) pgMonacoHost.classList.add("hidden");
            if (pgCodeEditor) pgCodeEditor.classList.remove("hidden");
            resolve(null);
          });
        } catch (_) {
          if (pgMonacoHost) pgMonacoHost.classList.add("hidden");
          if (pgCodeEditor) pgCodeEditor.classList.remove("hidden");
          resolve(null);
        }
      };

      if (typeof window.require === "function" && window.require.config) {
        mountEditor();
        return;
      }
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs/loader.js";
      script.onload = mountEditor;
      script.onerror = () => {
        if (pgMonacoHost) pgMonacoHost.classList.add("hidden");
        if (pgCodeEditor) {
          pgCodeEditor.classList.remove("hidden");
          pgCodeEditor.value = getActivePgFile()?.code || "";
        }
        resolve(null);
      };
      document.head.appendChild(script);
    });
    return pgState.monacoPromise;
  }

  function renderPgFileTabs() {
    if (!pgFileTabsEl) return;
    pgFileTabsEl.innerHTML = "";
    pgState.files.forEach((f, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pg-file-tab${idx === pgState.activeFileIdx ? " active" : ""}`;
      btn.innerHTML = `<span>${f.name}</span>${pgState.files.length > 1 ? `<span class="pg-file-tab-close" data-close-idx="${idx}" title="Close file">&times;</span>` : ""}`;
      btn.addEventListener("click", (e) => {
        const closeAttr = e.target?.getAttribute?.("data-close-idx");
        if (closeAttr !== null && closeAttr !== undefined) {
          e.stopPropagation();
          const delIdx = Number(closeAttr);
          if (pgState.files.length <= 1) return;
          pgState.files.splice(delIdx, 1);
          pgState.activeFileIdx = Math.max(0, Math.min(pgState.activeFileIdx, pgState.files.length - 1));
          const nxt = getActivePgFile();
          pgState.language = nxt.language;
          if (pgLangSelect) pgLangSelect.value = nxt.language;
          setPgEditorCode(nxt.code, nxt.language);
          renderPgFileTabs();
          return;
        }
        const cur = getActivePgFile();
        if (cur) cur.code = getPgEditorCode();
        pgState.activeFileIdx = idx;
        const target = getActivePgFile();
        pgState.language = target.language;
        if (pgLangSelect) pgLangSelect.value = target.language;
        setPgEditorCode(target.code, target.language);
        renderPgFileTabs();
      });
      pgFileTabsEl.appendChild(btn);
    });
  }

  function switchPgBottomTab(tabName) {
    document.querySelectorAll("[data-pg-ctab]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-pg-ctab") === tabName);
    });
    ["output", "input", "problems", "testcases"].forEach((t) => {
      const el = document.getElementById(`pg-tab-${t}`);
      if (el) el.classList.toggle("hidden", t !== tabName);
    });
  }

  function setPgOutputDisplay({ statusText, statusKind, provider = "", stdout = "", compileError = "", runtimeError = "", timeMs = null, memoryKb = null }) {
    if (pgExecStatus) {
      pgExecStatus.textContent = provider ? `${statusText} • ${provider}` : statusText;
      pgExecStatus.className = `pg-status-chip${statusKind ? ` ${statusKind}` : ""}`;
    }
    if (pgExecMetrics) {
      const parts = [];
      if (timeMs !== null && timeMs !== undefined) parts.push(`Time: ${timeMs} ms`);
      if (memoryKb !== null && memoryKb !== undefined) parts.push(`Memory: ${memoryKb} KB`);
      if (parts.length) {
        pgExecMetrics.textContent = parts.join(" • ");
        pgExecMetrics.classList.remove("hidden");
      } else {
        pgExecMetrics.textContent = "";
        pgExecMetrics.classList.add("hidden");
      }
    }
    if (pgCompileErrBox && pgCompileErrText) {
      pgCompileErrBox.classList.toggle("hidden", !compileError);
      pgCompileErrText.textContent = compileError || "";
    }
    if (pgRuntimeErrBox && pgRuntimeErrText) {
      pgRuntimeErrBox.classList.toggle("hidden", !runtimeError);
      pgRuntimeErrText.textContent = runtimeError || "";
    }
    if (pgConsoleOutput) {
      pgConsoleOutput.textContent = stdout || (compileError || runtimeError ? "" : "(Program finished with no stdout output)");
    }
    pgState.lastCompileError = compileError || "";
    pgState.lastRuntimeError = runtimeError || "";
    pgState.lastStdout = stdout || "";
  }

  async function executePlaygroundCode() {
    if (!authToken) {
      showToast("Please login first to execute code in the isolated sandbox.");
      return;
    }
    const curFile = getActivePgFile();
    if (curFile) curFile.code = getPgEditorCode();
    const language = pgState.language;
    const code = getPgEditorCode();
    const stdin = pgStdinInput ? pgStdinInput.value : "";
    if (!code.trim()) {
      showToast("Write some code in the editor first.");
      return;
    }

    switchPgBottomTab("output");
    if (pgRunBtn) pgRunBtn.disabled = true;
    if (pgStopRunBtn) pgStopRunBtn.classList.remove("hidden");
    setPgOutputDisplay({ statusText: "Running in Sandbox...", statusKind: "running", stdout: "Executing securely on isolated container..." });

    if (pgState.runController) pgState.runController.abort();
    const controller = new AbortController();
    pgState.runController = controller;

    const res = await apiRequest("/api/playground/execute", {
      method: "POST",
      body: { language, code, stdin },
      signal: controller.signal,
    });

    pgState.runController = null;
    if (pgRunBtn) pgRunBtn.disabled = false;
    if (pgStopRunBtn) pgStopRunBtn.classList.add("hidden");

    if (res.aborted) {
      setPgOutputDisplay({ statusText: "Stopped", statusKind: "err", runtimeError: "Execution cancelled by user." });
      return;
    }

    const d = res.data || {};
    if (!res.ok && !d.compileError && !d.runtimeError && d.error) {
      setPgOutputDisplay({ statusText: "Error", statusKind: "err", runtimeError: d.error });
      showToast(d.error);
      return;
    }

    setPgOutputDisplay({
      statusText: d.status || (d.ok ? "Accepted / Finished" : "Error"),
      statusKind: d.ok ? "ok" : "err",
      provider: d.provider || "Isolated Sandbox",
      stdout: d.stdout || "",
      compileError: d.compileError || "",
      runtimeError: d.runtimeError || "",
      timeMs: d.executionTimeMs ?? null,
      memoryKb: d.memoryKb ?? null,
    });
  }

  function renderPgChallenges() {
    if (!pgChallengesList) return;
    const filtered = PG_CHALLENGES.filter((c) => {
      const matchDiff = pgState.chalDiff === "all" || c.difficulty === pgState.chalDiff;
      const matchTopic = pgState.chalTopic === "all" || c.topic === pgState.chalTopic;
      return matchDiff && matchTopic;
    });
    pgChallengesList.innerHTML = "";
    if (!filtered.length) {
      pgChallengesList.innerHTML = `<p style="font-size:12.5px;color:#64748b;">No challenges match the selected filters.</p>`;
      return;
    }
    filtered.forEach((c) => {
      const solved = pgState.solvedChallengeIds.includes(c.id);
      const card = document.createElement("div");
      card.className = "pg-chal-card";
      card.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
          <strong style="font-size:13px;">${c.isDaily ? "★ Daily: " : ""}${c.title}</strong>
          <span class="pg-status-chip ${solved ? "ok" : ""}">${solved ? "Solved ✓" : `${c.difficulty} • ${c.topic}`}</span>
        </div>
        <p>${c.desc}</p>
        <div style="display:flex;gap:6px;margin-top:auto;">
          <button type="button" class="pg-mini-btn pg-load-chal-btn">Load &amp; Test</button>
          <button type="button" class="pg-mini-btn pg-use-stdin-btn">Load Sample Input</button>
        </div>
      `;
      const loadBtn = card.querySelector(".pg-load-chal-btn");
      if (loadBtn) {
        loadBtn.addEventListener("click", () => {
          pgState.activeChallengeId = c.id;
          renderActiveChallengeTests();
          switchPgBottomTab("testcases");
        });
      }
      const stdinBtn = card.querySelector(".pg-use-stdin-btn");
      if (stdinBtn) {
        stdinBtn.addEventListener("click", () => {
          pgState.activeChallengeId = c.id;
          if (pgStdinInput) pgStdinInput.value = c.sampleInput;
          switchPgBottomTab("input");
          showToast(`Loaded sample stdin for "${c.title}" ✓`);
        });
      }
      pgChallengesList.appendChild(card);
    });
  }

  function renderActiveChallengeTests(testOutput = null) {
    const ch = PG_CHALLENGES.find((x) => x.id === pgState.activeChallengeId) || PG_CHALLENGES[0];
    if (pgActiveChalTitle) {
      const solved = pgState.solvedChallengeIds.includes(ch.id);
      pgActiveChalTitle.textContent = `${ch.title} (${ch.difficulty} • ${ch.topic})${solved ? " — Solved ✓" : ""}`;
    }
    if (pgActiveChalDesc) pgActiveChalDesc.textContent = ch.desc;
    if (!pgTestcaseResults) return;

    if (!testOutput) {
      pgTestcaseResults.innerHTML = ch.testCases
        .map(
          (tc, idx) => `
          <div class="lc-case-box" style="font-size:12px;">
            <strong>Sample Case ${idx + 1}</strong> &bull; Input: <code>${tc.input}</code> &rarr; Expected Output: <code>${tc.expected}</code>
          </div>`
        )
        .join("");
      return;
    }

    if (testOutput.compileError) {
      pgTestcaseResults.innerHTML = `<div class="pg-error-box compile"><strong>Compilation Error (${testOutput.provider || "Sandbox"})</strong><pre>${testOutput.compileError}</pre></div>`;
      return;
    }
    pgTestcaseResults.innerHTML = (testOutput.results || [])
      .map(
        (r) => `
        <div class="lc-case-box" style="font-size:12px;">
          <strong style="color:${r.passed ? "#16a34a" : "#dc2626"};">Case ${r.idx}: ${r.passed ? "Passed ✓" : "Wrong Answer"}</strong>
          Input: <code>${r.input}</code> | Expected: <code>${r.expected}</code> | Actual: <code>${r.actual}</code>
        </div>`
      )
      .join("");
  }

  async function runChallengeTestCases(markSolvedOnPass) {
    if (!authToken) {
      showToast("Please login first to run challenge test cases.");
      return;
    }
    const ch = PG_CHALLENGES.find((x) => x.id === pgState.activeChallengeId) || PG_CHALLENGES[0];
    const code = getPgEditorCode();
    if (!code.trim()) return showToast("Editor cannot be empty.");
    if (pgTestcaseResults) pgTestcaseResults.innerHTML = `<div class="lc-case-box">Running ${ch.testCases.length} test cases in isolated sandbox...</div>`;

    const res = await apiRequest("/api/playground/run-tests", {
      method: "POST",
      body: {
        language: pgState.language,
        code,
        challengeId: ch.id,
        markSolvedOnPass,
        testCases: ch.testCases,
      },
    });
    if (!res.ok) {
      if (pgTestcaseResults) pgTestcaseResults.innerHTML = `<div class="pg-error-box runtime">${res.data?.error || "Test runner error"}</div>`;
      return;
    }
    if (Array.isArray(res.data?.solvedChallengeIds)) {
      pgState.solvedChallengeIds = res.data.solvedChallengeIds;
    }
    renderActiveChallengeTests(res.data);
    renderPgChallenges();
    if (res.data.allPassed) {
      showToast(markSolvedOnPass ? `Submitted! "${ch.title}" marked Solved ✓` : `All ${ch.testCases.length} test cases passed ✓`);
    } else {
      showToast("Some test cases failed — check Test Cases tab.");
    }
  }

  function renderPgWorkspaceList() {
    if (!pgWsList) return;
    pgWsList.innerHTML = "";

    if (pgState.wsTab === "history") {
      if (!pgState.activeProgramId) {
        pgWsList.innerHTML = `<p style="font-size:12px;color:#64748b;">Save or open a program from Workspace first to view &amp; restore its version history.</p>`;
        return;
      }
      pgWsList.innerHTML = `<p style="font-size:12px;color:#64748b;">Loading version history...</p>`;
      apiRequest(`/api/playground/programs/${encodeURIComponent(pgState.activeProgramId)}/versions`).then((res) => {
        if (!pgWsList) return;
        const versions = res.ok && Array.isArray(res.data?.versions) ? res.data.versions : [];
        if (!versions.length) {
          pgWsList.innerHTML = `<p style="font-size:12px;color:#64748b;">No saved snapshots yet.</p>`;
          return;
        }
        pgWsList.innerHTML = "";
        versions.forEach((v) => {
          const item = document.createElement("div");
          item.className = "pg-ws-item";
          item.innerHTML = `
            <div class="pg-ws-item-top">
              <strong>${v.versionLabel}</strong>
              <span class="pg-status-chip">${v.language.toUpperCase()}</span>
            </div>
            <div class="pg-ws-item-meta">${String(v.createdAt || "").replace("T", " ").slice(0, 16)}</div>
            <div class="pg-ws-item-acts">
              <button type="button" class="pg-mini-btn pg-restore-ver-btn">Restore Version</button>
            </div>
          `;
          item.querySelector(".pg-restore-ver-btn")?.addEventListener("click", () => {
            if (Array.isArray(v.files) && v.files.length) {
              pgState.files = v.files.map((x) => ({ ...x }));
              pgState.activeFileIdx = 0;
              pgState.language = pgState.files[0].language || v.language;
              if (pgLangSelect) pgLangSelect.value = pgState.language;
              setPgEditorCode(pgState.files[0].code || "", pgState.language);
              renderPgFileTabs();
              showToast(`Restored ${v.versionLabel} into editor ✓`);
            }
          });
          pgWsList.appendChild(item);
        });
      });
      return;
    }

    const list =
      pgState.wsTab === "recent"
        ? [...pgState.programs].slice(0, 8)
        : pgState.programs.filter((p) => p.isSaved);

    if (!list.length) {
      pgWsList.innerHTML = `<p style="font-size:12px;color:#64748b;">No saved programs yet. Click <strong>Save</strong> in the toolbar to save your code privately.</p>`;
      return;
    }

    list.forEach((p) => {
      const card = document.createElement("div");
      card.className = `pg-ws-item${p.id === pgState.activeProgramId ? " active" : ""}`;
      card.innerHTML = `
        <div class="pg-ws-item-top">
          <strong>${p.title}</strong>
          <span class="pg-status-chip">${String(p.language || "js").toUpperCase()}</span>
        </div>
        <div class="pg-ws-item-meta">${p.versionCount || 1} version(s) &bull; ${String(p.updatedAt || "").slice(0, 10)}</div>
        <div class="pg-ws-item-acts">
          <button type="button" class="pg-mini-btn pg-ws-open-btn">Open</button>
          <button type="button" class="pg-mini-btn pg-ws-ren-btn">Rename</button>
          <button type="button" class="pg-mini-btn pg-ws-del-btn" style="color:#dc2626;">Delete</button>
        </div>
      `;
      card.querySelector(".pg-ws-open-btn")?.addEventListener("click", () => {
        pgState.activeProgramId = p.id;
        pgState.activeTitle = p.title;
        if (pgActiveTitle) pgActiveTitle.textContent = p.title;
        pgState.files = Array.isArray(p.files) && p.files.length
          ? p.files.map((x) => ({ ...x }))
          : [{ name: PG_LANG_CONFIG[p.language]?.defaultFile || "main.js", language: p.language, code: "" }];
        pgState.activeFileIdx = 0;
        pgState.language = pgState.files[0].language || p.language;
        if (pgLangSelect) pgLangSelect.value = pgState.language;
        setPgEditorCode(pgState.files[0].code || "", pgState.language);
        renderPgFileTabs();
        renderPgWorkspaceList();
        showToast(`Loaded "${p.title}" ✓`);
      });
      card.querySelector(".pg-ws-ren-btn")?.addEventListener("click", () => {
        pgState.activeProgramId = p.id;
        pgState.activeTitle = p.title;
        openPgSaveModal("rename");
      });
      card.querySelector(".pg-ws-del-btn")?.addEventListener("click", () => {
        pgState.pendingDeleteId = p.id;
        if (pgDelDesc) pgDelDesc.textContent = `Delete "${p.title}" and all saved versions permanently?`;
        if (pgDeleteModal) pgDeleteModal.classList.remove("hidden");
      });
      pgWsList.appendChild(card);
    });
  }

  function applyPlaygroundBundle(data) {
    if (!data) return;
    if (Array.isArray(data.programs)) pgState.programs = data.programs;
    if (Array.isArray(data.solvedChallengeIds)) pgState.solvedChallengeIds = data.solvedChallengeIds;
    renderPgWorkspaceList();
    renderPgChallenges();
    renderActiveChallengeTests();
  }

  function resetPlaygroundWorkspaceState() {
    pgState.programs = [];
    pgState.solvedChallengeIds = [];
    pgState.activeProgramId = null;
    pgState.activeTitle = "Untitled Scratchpad";
    if (pgActiveTitle) pgActiveTitle.textContent = pgState.activeTitle;
    renderPgWorkspaceList();
    renderPgChallenges();
  }

  function openPgSaveModal(mode = "save") {
    if (!authToken) return showToast("Please login first to save programs privately.");
    pgState.saveMode = mode;
    if (!pgSaveModal || !pgSaveForm) return;
    pgSaveForm.reset();
    if (pgSaveName) pgSaveName.value = pgState.activeProgramId ? pgState.activeTitle : "";
    if (pgSaveModalTitle) pgSaveModalTitle.textContent = mode === "rename" ? "Rename Program" : pgState.activeProgramId ? "Save New Version" : "Save Program to Workspace";
    if (pgSaveVlabelWrap) pgSaveVlabelWrap.classList.toggle("hidden", mode === "rename");
    pgSaveModal.classList.remove("hidden");
  }

  function appendPgAiBubble(role, text) {
    if (!pgAiChatLog) return;
    pgState.aiHistory.push({ role, text });
    const wrap = document.createElement("div");
    wrap.className = "pg-ai-msg-wrap";
    const msg = document.createElement("div");
    msg.className = `sp-msg ${role}`;
    msg.textContent = text;
    wrap.appendChild(msg);
    if (role === "agent") {
      const cp = document.createElement("button");
      cp.type = "button";
      cp.className = "pg-ai-copy-btn";
      cp.textContent = "Copy response";
      cp.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(text);
          cp.textContent = "Copied ✓";
          setTimeout(() => (cp.textContent = "Copy response"), 1500);
        } catch (_) {}
      });
      wrap.appendChild(cp);
    }
    pgAiChatLog.appendChild(wrap);
    pgAiChatLog.scrollTop = pgAiChatLog.scrollHeight;
  }

  async function askPgAiAssistant(promptText, actionName = "") {
    if (!pgAiChatLog || !promptText) return;
    const label = actionName ? `[${actionName}]` : promptText;
    appendPgAiBubble("user", label);

    const typing = document.createElement("div");
    typing.className = "sp-msg agent";
    typing.innerHTML = `<div class="ai-typing-dots"><span></span><span></span><span></span></div>`;
    pgAiChatLog.appendChild(typing);
    pgAiChatLog.scrollTop = pgAiChatLog.scrollHeight;

    const job = beginChatJob("pg-ai", pgAiSendBtn, pgAiStopBtn, () => {
      if (typing.parentNode) typing.remove();
      appendPgAiBubble("agent", "⏹ AI response stopped.");
    });

    const curCode = getPgEditorCode();
    const errCtx = pgState.lastCompileError || pgState.lastRuntimeError || "";
    const ch = PG_CHALLENGES.find((x) => x.id === pgState.activeChallengeId);
    const fullPrompt = `${actionName ? `Action requested: ${actionName}. ` : ""}${promptText}\nLanguage: ${pgState.language}\n${errCtx ? `Latest Compiler/Runtime Error:\n${errCtx}\n` : ""}Current Code:\n${curCode.slice(0, 3200)}`;

    const res = await callDevPrepAI({
      chatInput: fullPrompt,
      section: "mentor",
      context: {
        mode: "playground-assistant",
        action: actionName || "follow-up",
        language: pgState.language,
        hasError: Boolean(errCtx),
        challengeTitle: ch?.title || "",
      },
      signal: job.controller.signal,
    });

    if (job.stopped || res.aborted) return;
    typing.remove();
    finishChatJob("pg-ai");

    if (res.ok && res.data?.reply) {
      appendPgAiBubble("agent", res.data.reply);
      return;
    }

    // Honest fallback when GEMINI_API_KEY is not configured
    const msg = actionName === "Explain Compilation Errors"
      ? (errCtx
          ? `Compiler/Runtime Error detected:\n${errCtx}\n\nCheck syntax, missing semicolons, mismatched types, or undeclared variables near the reported line.\n\n(Configure GEMINI_API_KEY on the backend for full AI line-by-line debugging.)`
          : "No compilation or runtime error is currently in the Output console. Run your code first, or paste an error message here!")
      : `AI Assistant is ready (Action: ${actionName || "Code Query"} on ${pgState.language.toUpperCase()}).\nConfigure GEMINI_API_KEY on the backend for live step-by-step AI explanations, complexity analysis, and custom test case generation.`;
    appendPgAiBubble("agent", msg);
  }

  function initPlaygroundIDE() {
    renderPgFileTabs();
    renderPgChallenges();
    renderActiveChallengeTests();
    renderPgWorkspaceList();
    syncPgThemeLabel();
    if (pgAiChatLog && !pgAiChatLog.children.length) {
      appendPgAiBubble("agent", "Hi! I can inspect your active editor code and compiler errors. Pick any of the 8 quick actions above or ask a question below.");
    }
    loadMonacoViaCdn();
  }

  if (pgCodeEditor) {
    pgCodeEditor.addEventListener("input", () => {
      const f = getActivePgFile();
      if (f) f.code = pgCodeEditor.value;
    });
  }

  if (pgLangSelect) {
    pgLangSelect.addEventListener("change", () => {
      const nextLang = pgLangSelect.value || "javascript";
      pgState.language = nextLang;
      const curFile = getActivePgFile();
      const prevCode = getPgEditorCode().trim();
      const isAnyStarter = Object.values(PG_LANG_CONFIG).some((cfg) => cfg.starter.trim() === prevCode);
      if (curFile) {
        const base = curFile.name.includes(".") ? curFile.name.split(".")[0] : "main";
        curFile.name = nextLang === "java" ? "Main.java" : `${base === "Main" ? "main" : base}.${PG_LANG_CONFIG[nextLang].ext}`;
        curFile.language = nextLang;
      }
      const nextCode = !prevCode || isAnyStarter ? PG_LANG_CONFIG[nextLang].starter : getPgEditorCode();
      setPgEditorCode(nextCode, nextLang);
      renderPgFileTabs();
    });
  }

  if (pgResetBtn) {
    pgResetBtn.addEventListener("click", () => {
      const lang = pgState.language;
      setPgEditorCode(PG_LANG_CONFIG[lang].starter, lang);
      showToast(`Reset ${lang.toUpperCase()} starter template ✓`);
    });
  }

  if (pgThemeBtn) {
    pgThemeBtn.addEventListener("click", () => {
      pgState.isDarkEditor = !pgState.isDarkEditor;
      syncPgThemeLabel();
    });
  }

  if (pgFormatBtn) {
    pgFormatBtn.addEventListener("click", () => {
      if (pgState.monacoEditor) {
        pgState.monacoEditor.getAction("editor.action.formatDocument")?.run();
        showToast("Code formatted ✓");
      } else {
        showToast("Monaco formatter available when editor finishes loading.");
      }
    });
  }

  if (pgDownloadBtn) {
    pgDownloadBtn.addEventListener("click", () => {
      const f = getActivePgFile();
      const filename = f?.name || `main.${PG_LANG_CONFIG[pgState.language]?.ext || "txt"}`;
      const blob = new Blob([getPgEditorCode()], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast(`Downloaded ${filename} ✓`);
    });
  }

  if (pgAddFileBtn) {
    pgAddFileBtn.addEventListener("click", () => {
      const cur = getActivePgFile();
      if (cur) cur.code = getPgEditorCode();
      const lang = pgState.language;
      const ext = PG_LANG_CONFIG[lang]?.ext || "txt";
      const idx = pgState.files.length + 1;
      const fname = `helper_${idx}.${ext}`;
      pgState.files.push({ name: fname, language: lang, code: `// ${fname}\n` });
      pgState.activeFileIdx = pgState.files.length - 1;
      setPgEditorCode(`// ${fname}\n`, lang);
      renderPgFileTabs();
    });
  }

  if (pgSaveBtn) pgSaveBtn.addEventListener("click", () => openPgSaveModal("save"));
  if (pgRenameBtn) {
    pgRenameBtn.addEventListener("click", () => {
      if (!pgState.activeProgramId) openPgSaveModal("save");
      else openPgSaveModal("rename");
    });
  }
  if (pgSaveClose) pgSaveClose.addEventListener("click", () => pgSaveModal?.classList.add("hidden"));
  if (pgSaveCancel) pgSaveCancel.addEventListener("click", () => pgSaveModal?.classList.add("hidden"));
  if (pgSaveForm) {
    pgSaveForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!authToken) return showToast("Login required to save programs.");
      const cur = getActivePgFile();
      if (cur) cur.code = getPgEditorCode();
      const title = pgSaveName?.value.trim() || "Untitled Program";
      const vlabel = pgSaveVlabel?.value.trim() || "";
      pgSaveModal?.classList.add("hidden");

      if (pgState.activeProgramId) {
        const res = await apiRequest(`/api/playground/programs/${encodeURIComponent(pgState.activeProgramId)}`, {
          method: "PUT",
          body: {
            title,
            language: pgState.language,
            files: pgState.files,
            saveVersion: pgState.saveMode !== "rename",
            versionLabel: vlabel || undefined,
          },
        });
        if (!res.ok) return showToast(res.data?.error || "Could not update program.");
        pgState.activeTitle = title;
        if (pgActiveTitle) pgActiveTitle.textContent = title;
        applyPlaygroundBundle(res.data);
        showToast(pgState.saveMode === "rename" ? `Renamed to "${title}" ✓` : `Saved new version for "${title}" ✓`);
      } else {
        const res = await apiRequest("/api/playground/programs", {
          method: "POST",
          body: { title, language: pgState.language, files: pgState.files, isSaved: true },
        });
        if (!res.ok) return showToast(res.data?.error || "Could not save program.");
        pgState.activeProgramId = res.data.program?.id || null;
        pgState.activeTitle = title;
        if (pgActiveTitle) pgActiveTitle.textContent = title;
        applyPlaygroundBundle(res.data);
        showToast(`Saved "${title}" to My Workspace ✓`);
      }
    });
  }

  if (pgDelClose) pgDelClose.addEventListener("click", () => pgDeleteModal?.classList.add("hidden"));
  if (pgDelCancel) pgDelCancel.addEventListener("click", () => pgDeleteModal?.classList.add("hidden"));
  if (pgDelConfirmBtn) {
    pgDelConfirmBtn.addEventListener("click", async () => {
      const delId = pgState.pendingDeleteId;
      pgDeleteModal?.classList.add("hidden");
      if (!delId || !authToken) return;
      const res = await apiRequest(`/api/playground/programs/${encodeURIComponent(delId)}`, { method: "DELETE" });
      if (!res.ok) return showToast(res.data?.error || "Could not delete program.");
      if (pgState.activeProgramId === delId) {
        pgState.activeProgramId = null;
        pgState.activeTitle = "Untitled Scratchpad";
        if (pgActiveTitle) pgActiveTitle.textContent = pgState.activeTitle;
      }
      applyPlaygroundBundle(res.data);
      showToast("Program deleted from Workspace.");
    });
  }

  if (pgToggleWsBtn && pgWorkspaceDrawer) {
    pgToggleWsBtn.addEventListener("click", () => {
      pgWorkspaceDrawer.classList.toggle("hidden");
      renderPgWorkspaceList();
    });
  }
  if (pgWsCloseBtn && pgWorkspaceDrawer) {
    pgWsCloseBtn.addEventListener("click", () => pgWorkspaceDrawer.classList.add("hidden"));
  }
  document.querySelectorAll("[data-pg-wstab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-pg-wstab]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      pgState.wsTab = btn.getAttribute("data-pg-wstab") || "saved";
      renderPgWorkspaceList();
    });
  });

  if (pgToggleAiBtn && pgAiSidebar) {
    pgToggleAiBtn.addEventListener("click", () => pgAiSidebar.classList.toggle("hidden"));
  }
  if (pgAiCloseBtn && pgAiSidebar) {
    pgAiCloseBtn.addEventListener("click", () => pgAiSidebar.classList.add("hidden"));
  }
  if (pgAiClearBtn && pgAiChatLog) {
    pgAiClearBtn.addEventListener("click", () => {
      pgState.aiHistory = [];
      pgAiChatLog.innerHTML = "";
      appendPgAiBubble("agent", "Chat cleared! Click any action button or ask about your code.");
    });
  }
  document.querySelectorAll("[data-pg-ai]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.getAttribute("data-pg-ai") || "Explain Code";
      askPgAiAssistant(`Please perform "${action}" on my current editor code.`, action);
    });
  });
  if (pgAiStopBtn) pgAiStopBtn.addEventListener("click", () => stopChatJob("pg-ai"));
  if (pgAiForm) {
    pgAiForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = pgAiInput?.value.trim() || "";
      if (!q) return;
      if (pgAiInput) pgAiInput.value = "";
      askPgAiAssistant(q, "");
    });
  }

  document.querySelectorAll("[data-pg-ctab]").forEach((btn) => {
    btn.addEventListener("click", () => switchPgBottomTab(btn.getAttribute("data-pg-ctab") || "output"));
  });
  if (pgClearBtn) {
    pgClearBtn.addEventListener("click", () => {
      setPgOutputDisplay({ statusText: "Ready", stdout: "Console cleared." });
    });
  }
  if (pgRunBtn) pgRunBtn.addEventListener("click", executePlaygroundCode);
  if (pgStopRunBtn) {
    pgStopRunBtn.addEventListener("click", () => {
      if (pgState.runController) pgState.runController.abort();
    });
  }
  if (pgChalDiff) {
    pgChalDiff.addEventListener("change", () => {
      pgState.chalDiff = pgChalDiff.value || "all";
      renderPgChallenges();
    });
  }
  if (pgChalTopic) {
    pgChalTopic.addEventListener("change", () => {
      pgState.chalTopic = pgChalTopic.value || "all";
      renderPgChallenges();
    });
  }
  if (pgRunTestsBtn) pgRunTestsBtn.addEventListener("click", () => runChallengeTestCases(false));
  if (pgSubmitChalBtn) pgSubmitChalBtn.addEventListener("click", () => runChallengeTestCases(true));

  if (window.DevPrepInterview) {
    window.DevPrepInterview.init({
      apiRequest,
      showToast,
      getAuthToken: () => authToken,
      loadMonaco: loadMonacoViaCdn,
    });
  }

  // ==================== OPPORTUNITIES ENGINE (HACKATHONS & JOBS SEPARATE) ====================
  const OPP_HACKATHONS = Array.isArray(window.OPP_HACKATHONS) ? window.OPP_HACKATHONS : [];
  const OPP_JOBS = Array.isArray(window.OPP_JOBS) ? window.OPP_JOBS : [];
  const oppLiveData = { hackathons: [], jobs: [], sources: [], syncedOnce: false };
  const oppCustomData = { hackathons: [], jobs: [] };

  function mergeOppLists(customArr, liveArr, fallbackArr) {
    const base = [...customArr, ...liveArr];
    const sourceList = base.length > 0 ? base : fallbackArr;
    const seen = new Set();
    const out = [];
    for (const item of sourceList) {
      const key = String(item.title || "").trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      out.push(item);
    }
    return out;
  }

  function getActiveHackathons() {
    return mergeOppLists(oppCustomData.hackathons, oppLiveData.hackathons, oppLiveData.syncedOnce ? [] : OPP_HACKATHONS);
  }

  function getActiveJobs() {
    return mergeOppLists(oppCustomData.jobs, oppLiveData.jobs, oppLiveData.syncedOnce ? [] : OPP_JOBS);
  }

  const oppState = {
    activeTab: "hackathons",
    category: "all",
    search: "",
  };

  const oppTabHackathons = document.getElementById("opp-tab-hackathons");
  const oppTabJobs = document.getElementById("opp-tab-jobs");
  const oppCountHackathons = document.getElementById("opp-count-hackathons");
  const oppCountJobs = document.getElementById("opp-count-jobs");
  const oppSearchInput = document.getElementById("opp-search-input");
  const oppCatPills = document.getElementById("opp-cat-pills");
  const oppResultLabel = document.getElementById("opp-result-label");
  const oppLiveStatus = document.getElementById("opp-live-status");
  const oppSyncBtn = document.getElementById("opp-sync-btn");
  const oppCardsGrid = document.getElementById("opp-cards-grid");

  const oppDetailModal = document.getElementById("opp-detail-modal");
  const oppModalClose = document.getElementById("opp-modal-close");
  const oppModalBadge = document.getElementById("opp-modal-badge");
  const oppModalTitle = document.getElementById("opp-modal-title");
  const oppModalSub = document.getElementById("opp-modal-sub");
  const oppModalBody = document.getElementById("opp-modal-body");
  const oppModalTeamforge = document.getElementById("opp-modal-teamforge");
  const oppModalSaveBtn = document.getElementById("opp-modal-save-btn");
  const oppModalLink = document.getElementById("opp-modal-link");

  function closeOppModal() {
    if (oppDetailModal) oppDetailModal.classList.add("hidden");
  }

  function openOppModal(item, isHack) {
    if (!oppDetailModal) return;
    const savedKey = `${isHack ? "hack" : "job"}:${item.id}`;
    if (oppModalSaveBtn) {
      const syncModalSave = () => {
        const isSaved = typeof oppSavedMap !== "undefined" && Boolean(oppSavedMap[savedKey]);
        oppModalSaveBtn.classList.toggle("saved", isSaved);
        oppModalSaveBtn.innerHTML = isSaved ? "&#9733; Saved" : "&#9734; Save";
      };
      syncModalSave();
      oppModalSaveBtn.onclick = () => {
        if (typeof toggleSavedOpportunity === "function") {
          toggleSavedOpportunity(savedKey, item.title);
          syncModalSave();
          renderOpportunities();
        }
      };
    }
    if (oppModalBadge) {
      oppModalBadge.textContent = isHack ? `${item.status} • ${item.mode}` : `${item.type} • ${item.status}`;
      oppModalBadge.className = `opp-status-pill${isHack ? "" : " job"}`;
    }
    if (oppModalTitle) oppModalTitle.textContent = item.title;
    if (oppModalSub) oppModalSub.textContent = isHack ? item.organizer : `${item.company} • ${item.location}`;
    if (oppModalBody) {
      oppModalBody.innerHTML = `
        <p>${escapeHtmlAttr(item.summary)}</p>
        <div class="opp-specs-grid">
          <div class="opp-spec-item">
            <span>${isHack ? "Timeline" : "Location / Mode"}</span>
            <strong>${escapeHtmlAttr(isHack ? item.timeline : item.location)}</strong>
          </div>
          <div class="opp-spec-item">
            <span>${isHack ? "Prize Pool" : "Compensation / Stipend"}</span>
            <strong>${escapeHtmlAttr(isHack ? item.prize : item.compensation)}</strong>
          </div>
          <div class="opp-spec-item">
            <span>${isHack ? "Team Size" : "Experience / Batch"}</span>
            <strong>${escapeHtmlAttr(isHack ? item.teamSize : item.experience)}</strong>
          </div>
          <div class="opp-spec-item">
            <span>${isHack ? "Eligibility" : "Role Type"}</span>
            <strong>${escapeHtmlAttr(isHack ? item.eligibility : item.type)}</strong>
          </div>
        </div>
        <div>
          <strong>Key Details &amp; Highlights:</strong>
          <ul class="opp-highlights-list" style="margin-top:6px;">
            ${(item.highlights || []).map((h) => `<li>${escapeHtmlAttr(h)}</li>`).join("")}
          </ul>
        </div>
        <div class="hack-tags">
          ${(item.tags || []).map((t) => `<span>${escapeHtmlAttr(t)}</span>`).join("")}
        </div>
      `;
    }
    if (oppModalTeamforge) {
      oppModalTeamforge.style.display = isHack ? "inline-flex" : "none";
      oppModalTeamforge.textContent = "Find Teammates";
    }
    if (oppModalLink) {
      oppModalLink.href = item.url;
      oppModalLink.textContent = `${item.linkLabel} ↗`;
    }
    oppDetailModal.classList.remove("hidden");
  }

  function renderOppCategoryPills() {
    if (!oppCatPills) return;
    const cats =
      oppState.activeTab === "hackathons"
        ? ["all", "AI / ML", "Web / Full Stack", "India"]
        : ["all", "Internship", "Full-Time", "India", "Remote"];

    oppCatPills.innerHTML = "";
    cats.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `opp-cat-pill${oppState.category === cat ? " active" : ""}`;
      btn.textContent = cat === "all" ? "All" : cat;
      btn.addEventListener("click", () => {
        oppState.category = cat;
        renderOpportunities();
      });
      oppCatPills.appendChild(btn);
    });
  }

  function renderOpportunities() {
    if (!oppCardsGrid) return;
    const isHack = oppState.activeTab === "hackathons";
    const allHackathons = getActiveHackathons();
    const allJobs = getActiveJobs();
    if (oppCountHackathons) oppCountHackathons.textContent = `${allHackathons.length} Live`;
    if (oppCountJobs) oppCountJobs.textContent = `${allJobs.length} Open`;

    if (oppTabHackathons) {
      oppTabHackathons.classList.toggle("active", isHack);
      oppTabHackathons.setAttribute("aria-selected", String(isHack));
    }
    if (oppTabJobs) {
      oppTabJobs.classList.toggle("active", !isHack);
      oppTabJobs.setAttribute("aria-selected", String(!isHack));
    }

    renderOppCategoryPills();

    const source = isHack ? allHackathons : allJobs;
    const q = oppState.search.trim().toLowerCase();
    const filtered = source.filter((item) => {
      const matchCat =
        oppState.category === "all" ||
        item.category.toLowerCase() === oppState.category.toLowerCase() ||
        item.tags.some((t) => t.toLowerCase().includes(oppState.category.toLowerCase()));
      const hay = `${item.title} ${isHack ? item.organizer : item.company} ${item.summary} ${item.tags.join(" ")}`.toLowerCase();
      const matchSearch = !q || hay.includes(q);
      return matchCat && matchSearch;
    });

    if (oppResultLabel) {
      oppResultLabel.textContent = `Showing ${filtered.length} ${isHack ? "Hackathons" : "Jobs & Internships"}`;
    }

    oppCardsGrid.innerHTML = "";
    if (filtered.length === 0) {
      oppCardsGrid.innerHTML = `<div class="dash-widget" style="grid-column:1/-1;text-align:center;padding:28px;">No matching ${isHack ? "hackathons" : "jobs"} found. Try clearing your filter or search term.</div>`;
      return;
    }

    filtered.forEach((item) => {
      const card = document.createElement("article");
      card.className = "opp-card-rich";
      const savedKey = `${isHack ? "hack" : "job"}:${item.id}`;
      const isSaved = typeof oppSavedMap !== "undefined" && Boolean(oppSavedMap[savedKey]);
      card.innerHTML = `
        <div class="opp-card-top">
          <span class="opp-org-name">${escapeHtmlAttr(isHack ? item.organizer : item.company)}</span>
          <span class="opp-status-pill${isHack ? "" : " job"}">${escapeHtmlAttr(isHack ? `${item.status} • ${item.mode}` : item.type)}</span>
        </div>
        <h3>${escapeHtmlAttr(item.title)}</h3>
        <p class="opp-card-desc">${escapeHtmlAttr(item.summary)}</p>
        <div class="hack-tags">
          ${(item.tags || []).map((t) => `<span>${escapeHtmlAttr(t)}</span>`).join("")}
        </div>
        <div class="opp-specs-grid">
          <div class="opp-spec-item">
            <span>${isHack ? "Timeline" : "Location"}</span>
            <strong>${escapeHtmlAttr(isHack ? item.timeline : item.location)}</strong>
          </div>
          <div class="opp-spec-item">
            <span>${isHack ? "Prize Pool" : "Pay / Stipend"}</span>
            <strong>${escapeHtmlAttr(isHack ? item.prize : item.compensation)}</strong>
          </div>
        </div>
        <div class="opp-card-actions">
          <button type="button" class="opp-save-btn${isSaved ? " saved" : ""}" title="Save bookmark">${isSaved ? "&#9733; Saved" : "&#9734; Save"}</button>
          <button type="button" class="btn-opp-sec">Full Details</button>
          ${item.isMine ? `<button type="button" class="btn-opp-sec opp-del-custom-btn" style="flex:0 0 auto;">Delete</button>` : ""}
          <a href="${escapeHtmlAttr(item.url)}" target="_blank" rel="noopener noreferrer" class="btn-opp-pri">${escapeHtmlAttr(item.linkLabel)} &#8599;</a>
        </div>
      `;
      const saveBtn = card.querySelector(".opp-save-btn");
      if (saveBtn && typeof toggleSavedOpportunity === "function") {
        saveBtn.addEventListener("click", () => {
          toggleSavedOpportunity(savedKey, item.title);
          renderOpportunities();
        });
      }
      const delCustomBtn = card.querySelector(".opp-del-custom-btn");
      if (delCustomBtn) {
        delCustomBtn.addEventListener("click", async () => {
          if (authToken) {
            await apiRequest(`/api/opportunities/custom/${encodeURIComponent(item.id)}`, { method: "DELETE" });
          }
          oppCustomData.hackathons = oppCustomData.hackathons.filter((x) => x.id !== item.id);
          oppCustomData.jobs = oppCustomData.jobs.filter((x) => x.id !== item.id);
          renderOpportunities();
          if (typeof renderDashboardHome === "function") renderDashboardHome();
          showToast("Custom opportunity deleted.");
        });
      }
      const detailBtn = card.querySelector(".btn-opp-sec:not(.opp-del-custom-btn)");
      if (detailBtn) detailBtn.addEventListener("click", () => openOppModal(item, isHack));
      oppCardsGrid.appendChild(card);
    });
  }

  const oppAddCustomBtn = document.getElementById("opp-add-custom-btn");
  const oppCustomModal = document.getElementById("opp-custom-modal");
  const oppCustomClose = document.getElementById("opp-custom-close");
  const oppCustomCancel = document.getElementById("opp-custom-cancel");
  const oppCustomForm = document.getElementById("opp-custom-form");

  if (oppAddCustomBtn && oppCustomModal) {
    oppAddCustomBtn.addEventListener("click", () => oppCustomModal.classList.remove("hidden"));
  }
  if (oppCustomClose && oppCustomModal) {
    oppCustomClose.addEventListener("click", () => oppCustomModal.classList.add("hidden"));
  }
  if (oppCustomCancel && oppCustomModal) {
    oppCustomCancel.addEventListener("click", () => oppCustomModal.classList.add("hidden"));
  }
  if (oppCustomForm) {
    oppCustomForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!authToken) {
        showToast("Please sign in to post an opportunity.");
        return;
      }
      const kind = document.getElementById("oco-kind")?.value || "hackathon";
      const payload = {
        kind,
        mode: document.getElementById("oco-mode")?.value.trim() || "Online",
        title: document.getElementById("oco-title")?.value.trim(),
        org: document.getElementById("oco-org")?.value.trim(),
        timeline: document.getElementById("oco-timeline")?.value.trim() || "Open",
        prizeOrComp: document.getElementById("oco-prize")?.value.trim(),
        url: document.getElementById("oco-url")?.value.trim(),
        tags: document.getElementById("oco-tags")?.value || "Custom",
        summary: document.getElementById("oco-summary")?.value.trim(),
      };
      const res = await apiRequest("/api/opportunities/custom", { method: "POST", body: payload });
      if (res.ok && res.data?.opportunity) {
        if (kind === "job") oppCustomData.jobs.unshift(res.data.opportunity);
        else oppCustomData.hackathons.unshift(res.data.opportunity);
        oppState.activeTab = kind === "job" ? "jobs" : "hackathons";
        renderOpportunities();
        populateHackathonDatalist();
        if (typeof renderDashboardHome === "function") renderDashboardHome();
        oppCustomForm.reset();
        oppCustomModal?.classList.add("hidden");
        showToast(`Published "${res.data.opportunity.title}" ✓`);
      } else {
        showToast(res.data?.error || "Could not publish opportunity.");
      }
    });
  }

  if (oppTabHackathons) {
    oppTabHackathons.addEventListener("click", () => {
      oppState.activeTab = "hackathons";
      oppState.category = "all";
      try { sessionStorage.setItem(OPP_TAB_KEY, "hackathons"); } catch (_) {}
      renderOpportunities();
    });
  }

  if (oppTabJobs) {
    oppTabJobs.addEventListener("click", () => {
      oppState.activeTab = "jobs";
      oppState.category = "all";
      try { sessionStorage.setItem(OPP_TAB_KEY, "jobs"); } catch (_) {}
      renderOpportunities();
    });
  }

  if (oppSearchInput) {
    oppSearchInput.addEventListener("input", (e) => {
      oppState.search = e.target.value;
      renderOpportunities();
    });
  }

  async function syncLiveOpportunities(forceRefresh = false) {
    if (oppSyncBtn) {
      oppSyncBtn.disabled = true;
      oppSyncBtn.textContent = "Syncing...";
    }
    if (oppLiveStatus && forceRefresh) oppLiveStatus.textContent = "Fetching live feeds...";
    try {
      const url = `/api/opportunities/live${forceRefresh ? "?refresh=1" : ""}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data && data.ok) {
          oppLiveData.hackathons = Array.isArray(data.hackathons) ? data.hackathons : [];
          oppLiveData.jobs = Array.isArray(data.jobs) ? data.jobs : [];
          oppLiveData.sources = Array.isArray(data.sources) ? data.sources : [];
          oppLiveData.syncedOnce = true;

          const srcTxt = oppLiveData.sources.length ? oppLiveData.sources.join(", ") : "Curated Feeds";
          if (oppLiveStatus) {
            oppLiveStatus.textContent = `Live Sync ✓ (${srcTxt})`;
          }
          renderOpportunities();
          populateHackathonDatalist();
          if (typeof renderDashboardHome === "function") renderDashboardHome();
          if (forceRefresh) {
            showToast(
              `Synced ${oppLiveData.hackathons.length} live hackathons & ${oppLiveData.jobs.length} live jobs ✓`
            );
          }
        }
      }
    } catch (_) {
      if (oppLiveStatus) oppLiveStatus.textContent = "Showing curated opportunities";
    } finally {
      if (oppSyncBtn) {
        oppSyncBtn.disabled = false;
        oppSyncBtn.innerHTML = "&#8635; Sync Live Feed";
      }
    }
  }

  if (oppSyncBtn) {
    oppSyncBtn.addEventListener("click", () => syncLiveOpportunities(true));
  }

  if (oppModalClose) oppModalClose.addEventListener("click", closeOppModal);
  if (oppDetailModal) {
    oppDetailModal.addEventListener("click", (e) => {
      if (e.target === oppDetailModal) closeOppModal();
    });
  }
  if (oppModalTeamforge) {
    oppModalTeamforge.addEventListener("click", () => {
      const hackTitle = oppModalTitle ? oppModalTitle.textContent : "";
      closeOppModal();
      navigateTo("teamforge");
      if (hackTitle && typeof openTeamForgeCreate === "function") {
        openTeamForgeCreate(hackTitle);
      }
    });
  }

  // ==================== TEAMFORGE ENGINE (OPPORTUNITY LISTING + CREATE LISTING) ====================
  const TF_STORAGE_KEY = "devprep_tf_listings_v1";
  const TF_APPLIED_KEY = "devprep_tf_applied_v1";

  const DEFAULT_TF_LISTINGS = [];

  function loadTfListings() {
    try {
      const saved = JSON.parse(localStorage.getItem(TF_STORAGE_KEY) || "null");
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch (_) {}
    return DEFAULT_TF_LISTINGS;
  }

  function loadTfApplied() {
    try {
      return JSON.parse(localStorage.getItem(TF_APPLIED_KEY) || "{}");
    } catch (_) {
      return {};
    }
  }

  let tfListings = loadTfListings();
  const tfAppliedMap = loadTfApplied();
  const tfState = {
    activeTab: "listings",
    roleFilter: "all",
    search: "",
    teamsFilter: "all",
    teamsSearch: "",
    activeJoinId: null,
    editingId: null,
  };

  const tfTabListings = document.getElementById("tf-tab-listings");
  const tfTabTeams = document.getElementById("tf-tab-teams");
  const tfTabMine = document.getElementById("tf-tab-mine");
  const tfCountListings = document.getElementById("tf-count-listings");
  const tfCountTeams = document.getElementById("tf-count-teams");
  const tfCountMine = document.getElementById("tf-count-mine");
  const tfListingsPanel = document.getElementById("tf-listings-panel");
  const tfTeamsPanel = document.getElementById("tf-teams-panel");
  const tfTeamsSearchInput = document.getElementById("tf-teams-search-input");
  const tfTeamsFilterPills = document.getElementById("tf-teams-filter-pills");
  const tfTeamsLabel = document.getElementById("tf-teams-label");
  const tfTeamsRefreshBtn = document.getElementById("tf-teams-refresh-btn");
  const tfTeamsGrid = document.getElementById("tf-teams-grid");
  const tfMinePanel = document.getElementById("tf-mine-panel");
  const tfMineListWrap = document.getElementById("tf-mine-list-wrap");
  const tfMineLabel = document.getElementById("tf-mine-label");
  const tfMineNewBtn = document.getElementById("tf-mine-new-btn");
  const tfMineGrid = document.getElementById("tf-mine-grid");
  const tfCreatePanel = document.getElementById("tf-create-panel");
  const tfCreateHeading = document.getElementById("tf-create-heading");
  const tfCreateSub = document.getElementById("tf-create-sub");
  const tfCreateBadge = document.getElementById("tf-create-badge");
  const tfSubmitCreate = document.getElementById("tf-submit-create");
  const tfSearchInput = document.getElementById("tf-search-input");
  const tfRolePills = document.getElementById("tf-role-pills");
  const tfResultLabel = document.getElementById("tf-result-label");
  const tfListingsGrid = document.getElementById("tf-listings-grid");

  const tfCreateForm = document.getElementById("tf-create-form");
  const tfHackathonOptions = document.getElementById("tf-hackathon-options");
  const tfInHackathon = document.getElementById("tf-in-hackathon");
  const tfInProject = document.getElementById("tf-in-project");
  const tfInLead = document.getElementById("tf-in-lead");
  const tfInCur = document.getElementById("tf-in-cur");
  const tfInMax = document.getElementById("tf-in-max");
  const tfInMode = document.getElementById("tf-in-mode");
  const tfInDeadline = document.getElementById("tf-in-deadline");
  const tfRolePicker = document.getElementById("tf-role-picker");
  const tfInRolesExtra = document.getElementById("tf-in-roles-extra");
  const tfInSkills = document.getElementById("tf-in-skills");
  const tfInContact = document.getElementById("tf-in-contact");
  const tfInDesc = document.getElementById("tf-in-desc");
  const tfCancelCreate = document.getElementById("tf-cancel-create");

  const tfJoinModal = document.getElementById("tf-join-modal");
  const tfJoinBadge = document.getElementById("tf-join-badge");
  const tfJoinTitle = document.getElementById("tf-join-title");
  const tfJoinSub = document.getElementById("tf-join-sub");
  const tfJoinClose = document.getElementById("tf-join-close");
  const tfJoinCancel = document.getElementById("tf-join-cancel");
  const tfJoinForm = document.getElementById("tf-join-form");
  const tfJoinName = document.getElementById("tf-join-name");
  const tfJoinRole = document.getElementById("tf-join-role");
  const tfJoinNote = document.getElementById("tf-join-note");

  function saveTfListings() {
    try {
      localStorage.setItem(TF_STORAGE_KEY, JSON.stringify(tfListings));
    } catch (_) {}
  }

  function populateHackathonDatalist() {
    if (!tfHackathonOptions) return;
    tfHackathonOptions.innerHTML = "";
    getActiveHackathons().forEach((h) => {
      const opt = document.createElement("option");
      opt.value = h.title;
      tfHackathonOptions.appendChild(opt);
    });
  }

  const tfInvitesState = { received: [], sent: [] };
  let activeRecListing = null;
  let activeInviteCandidate = null;
  const tfTabInvites = document.getElementById("tf-tab-invites");
  const tfCountInvites = document.getElementById("tf-count-invites");
  const tfInvitesPanel = document.getElementById("tf-invites-panel");
  const tfInvRefreshBtn = document.getElementById("tf-inv-refresh-btn");
  const tfInvRecvLabel = document.getElementById("tf-inv-recv-label");
  const tfInvSentLabel = document.getElementById("tf-inv-sent-label");
  const tfInvReceivedGrid = document.getElementById("tf-invites-received-grid");
  const tfInvSentGrid = document.getElementById("tf-invites-sent-grid");

  const tfRecModal = document.getElementById("tf-recommend-modal");
  const tfRecTitle = document.getElementById("tf-rec-title");
  const tfRecSub = document.getElementById("tf-rec-sub");
  const tfRecList = document.getElementById("tf-rec-list");
  const tfRecClose = document.getElementById("tf-rec-close");
  const tfRecDoneBtn = document.getElementById("tf-rec-done-btn");

  const tfInvModal = document.getElementById("tf-invite-modal");
  const tfInvModalTitle = document.getElementById("tf-inv-modal-title");
  const tfInvModalSub = document.getElementById("tf-inv-modal-sub");
  const tfInvModalClose = document.getElementById("tf-inv-modal-close");
  const tfInvModalCancel = document.getElementById("tf-inv-modal-cancel");
  const tfInvForm = document.getElementById("tf-invite-form");
  const tfInvRoleSelect = document.getElementById("tf-inv-role-select");
  const tfInvRoleCustom = document.getElementById("tf-inv-role-custom");
  const tfInvMessage = document.getElementById("tf-inv-message");
  const tfInvContact = document.getElementById("tf-inv-contact");
  const tfInvModalSubmit = document.getElementById("tf-inv-modal-submit");

  const tfOptinTipModal = document.getElementById("tf-optin-tip-modal");
  const tfOptinTipClose = document.getElementById("tf-optin-tip-close");
  const tfOptinTipLater = document.getElementById("tf-optin-tip-later");
  const tfOptinTipProfile = document.getElementById("tf-optin-tip-profile");
  const tfOptinTipEnable = document.getElementById("tf-optin-tip-enable");
  const tfOptinTipEmail = document.getElementById("tf-optin-tip-email");

  function isTfJoined(item) {
    if (!item || item.isMine) return false;
    if (item.isMember) return true;
    return (tfInvitesState.received || []).some(
      (x) => x.listingId === item.id && x.status === "accepted"
    );
  }

  function formatTfDate(raw) {
    if (!raw) return "—";
    const str = String(raw).trim();
    if (!str) return "—";
    const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(str)
      ? str.replace(" ", "T") + "Z"
      : str;
    const d = new Date(normalized);
    if (Number.isNaN(d.getTime())) return str;
    return d.toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });
  }

  function getTfInitials(name) {
    return (
      String(name || "U")
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0].toUpperCase())
        .join("") || "U"
    );
  }

  function switchTeamForgeTab(tabKey, showFormInsideMine = false) {
    tfState.activeTab = tabKey;
    const isList = tabKey === "listings";
    const isTeams = tabKey === "teams";
    const isMine = tabKey === "mine";
    const isInv = tabKey === "invites";

    if (tfTabListings) {
      tfTabListings.classList.toggle("active", isList);
      tfTabListings.setAttribute("aria-selected", String(isList));
    }
    if (tfTabTeams) {
      tfTabTeams.classList.toggle("active", isTeams);
      tfTabTeams.setAttribute("aria-selected", String(isTeams));
    }
    if (tfTabMine) {
      tfTabMine.classList.toggle("active", isMine);
      tfTabMine.setAttribute("aria-selected", String(isMine));
    }
    if (tfTabInvites) {
      tfTabInvites.classList.toggle("active", isInv);
      tfTabInvites.setAttribute("aria-selected", String(isInv));
    }
    if (tfListingsPanel) tfListingsPanel.classList.toggle("hidden", !isList);
    if (tfTeamsPanel) tfTeamsPanel.classList.toggle("hidden", !isTeams);
    if (tfMinePanel) tfMinePanel.classList.toggle("hidden", !isMine);
    if (tfInvitesPanel) tfInvitesPanel.classList.toggle("hidden", !isInv);
    if (isMine) {
      if (tfMineListWrap) tfMineListWrap.classList.toggle("hidden", showFormInsideMine);
      if (tfCreatePanel) tfCreatePanel.classList.toggle("hidden", !showFormInsideMine);
    }
    if (isTeams) {
      renderTeamForgeTeams();
    }
    if (isInv) {
      renderTeamForgeInvites();
    }
    clearAutofilledSearchInputs();
    try {
      if (!showFormInsideMine) sessionStorage.setItem(TF_TAB_KEY, tabKey);
    } catch (_) {}
  }

  function resetCreateFormMode() {
    tfState.editingId = null;
    if (tfCreateForm) tfCreateForm.reset();
    if (tfRolePicker) tfRolePicker.querySelectorAll(".tf-pick-chip").forEach((c) => c.classList.remove("active"));
    if (tfCreateHeading) tfCreateHeading.textContent = "Create Hackathon Team Listing";
    if (tfCreateSub) {
      tfCreateSub.textContent =
        "Post your hackathon squad details so developers, designers, and ML builders can request to join your team.";
    }
    if (tfCreateBadge) tfCreateBadge.textContent = "Instant Publish";
    if (tfSubmitCreate) tfSubmitCreate.textContent = "Publish Team Listing →";
  }

  function openTeamForgeCreate(prefillHackathon) {
    resetCreateFormMode();
    switchTeamForgeTab("mine", true);
    if (tfInHackathon && prefillHackathon) tfInHackathon.value = prefillHackathon;
    if (tfInLead) tfInLead.value = state.user?.name || userProfile?.name || "Developer";
  }

  function openTeamForgeEdit(item) {
    tfState.editingId = item.id;
    switchTeamForgeTab("mine", true);
    if (tfCreateHeading) tfCreateHeading.textContent = `Edit Listing: ${item.project}`;
    if (tfCreateSub) {
      tfCreateSub.textContent = "Update roles needed, team member count, deadline, or project description anytime.";
    }
    if (tfCreateBadge) tfCreateBadge.textContent = "Editing Mode";
    if (tfSubmitCreate) tfSubmitCreate.textContent = "Save Changes ✓";

    if (tfInHackathon) tfInHackathon.value = item.hackathon || "";
    if (tfInProject) tfInProject.value = item.project || "";
    if (tfInLead) tfInLead.value = item.lead || "";
    if (tfInCur) tfInCur.value = String(item.currentMembers || 1);
    if (tfInMax) tfInMax.value = String(item.maxMembers || 4);
    if (tfInMode) tfInMode.value = item.mode || "Online";
    if (tfInDeadline) tfInDeadline.value = item.deadline || "";
    if (tfInSkills) tfInSkills.value = (item.skills || []).join(", ");
    if (tfInContact) tfInContact.value = item.contact || "";
    if (tfInDesc) tfInDesc.value = item.description || "";

    const presetRoles = new Set();
    if (tfRolePicker) {
      tfRolePicker.querySelectorAll(".tf-pick-chip").forEach((chip) => {
        const r = chip.getAttribute("data-role");
        const matched = (item.neededRoles || []).includes(r);
        chip.classList.toggle("active", matched);
        if (matched) presetRoles.add(r);
      });
    }
    const extraRoles = (item.neededRoles || []).filter((r) => !presetRoles.has(r));
    if (tfInRolesExtra) tfInRolesExtra.value = extraRoles.join(", ");
  }

  function closeTfJoinModal() {
    if (tfJoinModal) tfJoinModal.classList.add("hidden");
    tfState.activeJoinId = null;
  }

  function openTfJoinModal(item) {
    if (!tfJoinModal) return;
    tfState.activeJoinId = item.id;
    if (tfJoinBadge) tfJoinBadge.textContent = item.hackathon;
    if (tfJoinTitle) tfJoinTitle.textContent = `Join ${item.project}`;
    if (tfJoinSub) tfJoinSub.textContent = `Team Lead: ${item.lead} • Looking for: ${item.neededRoles.join(", ")}`;
    if (tfJoinName) tfJoinName.value = state.user?.name || userProfile?.name || "Developer";
    if (tfJoinRole) tfJoinRole.value = item.neededRoles[0] || "";
    if (tfJoinNote) tfJoinNote.value = "";
    tfJoinModal.classList.remove("hidden");
  }

  function createTfCard(item) {
    const spotsLeft = Math.max(0, item.maxMembers - item.currentMembers);
    const isApplied = Boolean(tfAppliedMap[item.id]);
    const myInvite = !item.isMine
      ? (tfInvitesState.received || []).find((x) => x.listingId === item.id) || null
      : null;
    const isInvitedPending = Boolean(myInvite && myInvite.status === "pending");
    const isMember = Boolean(item.isMember || (myInvite && myInvite.status === "accepted"));
    const nonAcceptedReqs = Array.isArray(item.requests)
      ? item.requests.filter((r) => (r.status || "pending") !== "accepted")
      : [];
    const membersList = Array.isArray(item.members) ? item.members : [];
    const card = document.createElement("article");
    card.className = "opp-card-rich";
    card.innerHTML = `
      <div class="opp-card-top">
        <span class="tf-hack-banner">${item.hackathon}</span>
        ${
          item.isMine
            ? `<span class="tf-mine-badge">Your Listing &bull; ${item.currentMembers}/${item.maxMembers}</span>`
            : isMember
              ? `<span class="tf-rec-inv-pill accepted">Member &#10003;</span>`
              : isInvitedPending
                ? `<span class="tf-rec-inv-pill pending">Invited</span>`
                : `<span class="opp-status-pill">${item.currentMembers} / ${item.maxMembers} Members</span>`
        }
      </div>
      <h3>${item.project}</h3>
      <div class="opp-org-name">Team Lead: ${item.lead} &bull; ${item.mode} &bull; ${spotsLeft > 0 ? `Needs ${spotsLeft} more` : "Team Full"}${item.updatedAt ? ` &bull; Edited ${item.updatedAt}` : ""}</div>
      <p class="opp-card-desc">${item.description}</p>
      <div class="hack-tags">
        ${item.neededRoles.map((r) => `<span class="tf-role-chip">Need: ${r}</span>`).join("")}
        ${item.skills.map((s) => `<span>${s}</span>`).join("")}
      </div>
      <div class="opp-specs-grid">
        <div class="opp-spec-item">
          <span>Deadline</span>
          <strong>${escapeHtmlAttr(item.deadline || "Open")}</strong>
        </div>
        <div class="opp-spec-item">
          <span>Contact</span>
          <strong>${escapeHtmlAttr(item.contact || "Direct Apply")} &bull; ${item.applicants || 0} req</strong>
        </div>
      </div>
      ${
        item.isMine && membersList.length > 0
          ? `<div class="tf-requests-box">
               <div class="tf-req-head">Current Squad Members (${membersList.length})</div>
               ${membersList
                 .map(
                   (m) => `
                     <div class="tf-req-row">
                       <div class="tf-req-meta">
                         <strong>${escapeHtmlAttr(m.name)} • ${escapeHtmlAttr(m.role)}</strong>
                         <span>${escapeHtmlAttr(m.collegeSub ? `${m.collegeSub} • ` : "")}Joined via ${m.source === "invite" ? "invite" : "request"}</span>
                       </div>
                       <div class="tf-req-actions">
                         <button type="button" class="tf-req-btn reject tf-remove-member-btn" data-member-id="${m.userId}" data-member-name="${escapeHtmlAttr(m.name)}">Remove</button>
                       </div>
                     </div>
                   `
                 )
                 .join("")}
             </div>`
          : ""
      }
      ${
        item.isMine && nonAcceptedReqs.length > 0
          ? `<div class="tf-requests-box">
               <div class="tf-req-head">Incoming Squad Requests (${nonAcceptedReqs.length})</div>
               ${nonAcceptedReqs
                 .map((req) => {
                   const st = req.status || "pending";
                   return `
                     <div class="tf-req-row">
                       <div class="tf-req-meta">
                         <strong>${escapeHtmlAttr(req.applicantName)} • ${escapeHtmlAttr(req.roleApplied)}</strong>
                         <span>${escapeHtmlAttr(req.note || "No intro note added")}</span>
                       </div>
                       <div class="tf-req-actions">
                         ${
                           st === "pending"
                             ? `<button type="button" class="tf-req-btn accept" data-tf-decision="accept" data-req-id="${req.id}">Accept</button>
                                <button type="button" class="tf-req-btn reject" data-tf-decision="reject" data-req-id="${req.id}">Reject</button>`
                             : `<span class="tf-req-pill ${st}">${st === "accepted" ? "Accepted ✓" : st === "left" ? "Left" : st === "removed" ? "Removed" : "Declined"}</span>`
                         }
                       </div>
                     </div>
                   `;
                 })
                 .join("")}
             </div>`
          : ""
      }
      <div class="opp-card-actions">
        ${
          item.isMine
            ? `<button type="button" class="btn-opp-pri tf-rec-btn">Find Matches</button>
               <button type="button" class="btn-opp-sec tf-edit-btn">Edit</button>
               <button type="button" class="btn-opp-sec tf-del-btn">Delete</button>`
            : isMember
              ? `<button type="button" class="btn-opp-sec tf-leave-btn">Leave Team</button>`
              : isInvitedPending
                ? `<button type="button" class="btn-opp-pri tf-direct-join-btn" data-decision="accept">Accept</button>
                   <button type="button" class="btn-opp-sec tf-direct-join-btn" data-decision="decline">Decline</button>`
                : `<button type="button" class="btn-opp-pri${isApplied ? " tf-applied-btn" : ""} tf-apply-btn">${isApplied ? "Applied ✓" : "Request Join"}</button>`
        }
      </div>
    `;

    card.querySelectorAll(".tf-remove-member-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const memberId = btn.getAttribute("data-member-id");
        const memberName = btn.getAttribute("data-member-name") || "this teammate";
        if (!confirm(`Remove ${memberName} from ${item.project}?`)) return;
        btn.disabled = true;
        const res = await apiRequest(
          `/api/teamforge/${encodeURIComponent(item.id)}/members/${encodeURIComponent(memberId)}/remove`,
          { method: "POST", body: {} }
        );
        if (res.ok && res.data?.listing) {
          const idx = tfListings.findIndex((x) => x.id === item.id);
          if (idx !== -1) tfListings[idx] = res.data.listing;
          if (res.data.invites) {
            tfInvitesState.received = res.data.invites.received || [];
            tfInvitesState.sent = res.data.invites.sent || [];
          }
          saveTfListings();
          renderTeamForgeListings();
          renderTeamForgeInvites();
          showToast(`Removed ${memberName} from ${item.project}.`);
        } else {
          btn.disabled = false;
          showToast(res.data?.error || "Could not remove teammate.");
        }
      });
    });

    const leaveBtn = card.querySelector(".tf-leave-btn");
    if (leaveBtn) {
      leaveBtn.addEventListener("click", async () => {
        if (!confirm(`Leave ${item.project}?`)) return;
        leaveBtn.disabled = true;
        const res = await apiRequest(`/api/teamforge/${encodeURIComponent(item.id)}/leave`, {
          method: "POST",
          body: {},
        });
        if (res.ok && res.data?.listing) {
          const idx = tfListings.findIndex((x) => x.id === item.id);
          if (idx !== -1) tfListings[idx] = res.data.listing;
          delete tfAppliedMap[item.id];
          if (res.data.invites) {
            tfInvitesState.received = res.data.invites.received || [];
            tfInvitesState.sent = res.data.invites.sent || [];
          }
          try { localStorage.setItem(TF_APPLIED_KEY, JSON.stringify(tfAppliedMap)); } catch (_) {}
          saveTfListings();
          renderTeamForgeListings();
          renderTeamForgeInvites();
          showToast(`You left ${item.project}.`);
        } else {
          leaveBtn.disabled = false;
          showToast(res.data?.error || "Could not leave team.");
        }
      });
    }

    card.querySelectorAll(".tf-direct-join-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!myInvite) return;
        const decision = btn.getAttribute("data-decision");
        btn.disabled = true;
        const res = await apiRequest(`/api/teamforge/invites/${encodeURIComponent(myInvite.id)}/respond`, {
          method: "POST",
          body: { decision },
        });
        if (res.ok && res.data?.invites) {
          tfInvitesState.received = res.data.invites.received || [];
          tfInvitesState.sent = res.data.invites.sent || [];
          if (res.data.listing) {
            const idx = tfListings.findIndex((x) => x.id === res.data.listing.id);
            if (idx !== -1) tfListings[idx] = res.data.listing;
          }
          renderTeamForgeListings();
          renderTeamForgeInvites();
          showToast(decision === "accept" ? `Joined ${item.project}! Moved to Your Teams ✓` : "Invitation declined.");
        } else {
          btn.disabled = false;
          showToast(res.data?.error || "Could not respond to invite.");
        }
      });
    });

    const applyBtn = card.querySelector(".tf-apply-btn");
    if (applyBtn) {
      applyBtn.addEventListener("click", () => {
        if (tfAppliedMap[item.id]) {
          showToast(`You already requested to join ${item.project}.`);
          return;
        }
        openTfJoinModal(item);
      });
    }

    const recBtn = card.querySelector(".tf-rec-btn");
    if (recBtn) {
      recBtn.addEventListener("click", () => openTfRecommendationsModal(item));
    }

    const editBtn = card.querySelector(".tf-edit-btn");
    if (editBtn) {
      editBtn.addEventListener("click", () => openTeamForgeEdit(item));
    }

    card.querySelectorAll("[data-tf-decision]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const reqId = btn.getAttribute("data-req-id");
        const decision = btn.getAttribute("data-tf-decision");
        if (!authToken) {
          showToast("Sign in to manage applicant requests.");
          return;
        }
        btn.disabled = true;
        const res = await apiRequest(
          `/api/teamforge/${encodeURIComponent(item.id)}/requests/${encodeURIComponent(reqId)}/decision`,
          { method: "POST", body: { decision } }
        );
        if (res.ok && res.data?.listing) {
          const idx = tfListings.findIndex((x) => x.id === item.id);
          if (idx !== -1) tfListings[idx] = res.data.listing;
          saveTfListings();
          renderTeamForgeListings();
          showToast(decision === "accept" ? "Teammate accepted into squad ✓" : "Request declined.");
        } else {
          btn.disabled = false;
          showToast(res.data?.error || "Could not update request.");
        }
      });
    });

    const delBtn = card.querySelector(".tf-del-btn");
    if (delBtn) {
      delBtn.addEventListener("click", async () => {
        if (authToken) {
          const res = await apiRequest(`/api/teamforge/${encodeURIComponent(item.id)}`, {
            method: "DELETE",
          });
          if (res.status >= 400) {
            showToast(res.data?.error || "Could not delete listing.");
            return;
          }
        }
        tfListings = tfListings.filter((x) => x.id !== item.id);
        if (tfState.editingId === item.id) resetCreateFormMode();
        saveTfListings();
        renderTeamForgeListings();
        showToast("Team listing deleted.");
      });
    }

    return card;
  }

  function getTfStatusInfo(item) {
    const joined = Math.max(0, Number(item.currentMembers || 0));
    const max = Math.max(1, Number(item.maxMembers || 4));
    const remaining = Math.max(0, max - joined);
    const pct = Math.min(100, Math.round((joined / max) * 100));
    const requests = Number(item.applicants || 0);
    let label = "Recruiting";
    let cls = "open";
    let shortLabel = `${remaining} left`;
    if (remaining === 0) {
      label = "Team Full";
      cls = "full";
      shortLabel = "Full";
    } else if (remaining === 1) {
      label = "Almost Full";
      cls = "almost";
      shortLabel = "1 left";
    }
    return { joined, max, remaining, pct, requests, label, cls, shortLabel };
  }

  function renderDashboardTeamForgeStatus() {
    const dashTfStatusList = document.getElementById("dash-tf-status-list");
    if (!dashTfStatusList) return;
    const mine = tfListings.filter((x) => x.isMine);
    if (mine.length === 0) {
      dashTfStatusList.innerHTML = `
        <div class="dash-tf-empty">
          <span>No team listings yet.</span>
          <button type="button" class="dash-tf-create-link" id="dash-tf-empty-btn">+ Add Listing</button>
        </div>
      `;
      const btn = document.getElementById("dash-tf-empty-btn");
      if (btn) {
        btn.addEventListener("click", () => {
          navigateTo("teamforge");
          openTeamForgeCreate("");
        });
      }
      return;
    }

    dashTfStatusList.innerHTML = "";
    mine.slice(0, 2).forEach((item) => {
      const st = getTfStatusInfo(item);
      const pillCls = st.remaining === 0 ? "dl-pill" : st.remaining === 1 ? "dl-pill orange" : "dl-pill green";
      const rolesNeeded = Array.isArray(item.neededRoles) ? item.neededRoles.filter(Boolean) : [];
      const filledRoles = Array.isArray(item.filledRoles) ? item.filledRoles.filter(Boolean) : [];
      const slotCount = Math.min(st.max, 8);
      const slotDots = Array.from({ length: slotCount }, (_, i) =>
        `<span class="dash-tf-dot${i < st.joined ? "" : " empty"}" title="${i < st.joined ? "Filled spot" : "Open spot"}"></span>`
      ).join("");
      const roleChipsHtml =
        filledRoles.length || rolesNeeded.length
          ? `<div class="dash-tf-roles">
              ${filledRoles.map((r) => `<span class="dash-tf-role filled" title="Role filled">&#10003; ${escapeHtmlAttr(r)}</span>`).join("")}
              ${rolesNeeded.map((r) => `<span class="dash-tf-role open" title="Role open">Need: ${escapeHtmlAttr(r)}</span>`).join("")}
            </div>`
          : "";
      const row = document.createElement("div");
      row.className = "dash-tf-row";
      row.innerHTML = `
        <div class="dash-tf-row-top">
          <div class="dash-tf-title-group">
            <strong title="${escapeHtmlAttr(item.project)}">${escapeHtmlAttr(item.project)}</strong>
            <span class="dash-tf-hack" title="${escapeHtmlAttr(item.hackathon)}">${escapeHtmlAttr(item.hackathon)}</span>
          </div>
          <span class="${pillCls}">${escapeHtmlAttr(st.shortLabel)}</span>
        </div>
        <div class="tf-progress-track">
          <div class="tf-progress-fill${st.remaining === 0 ? " full" : ""}" style="width:${st.pct}%"></div>
        </div>
        <div class="dash-tf-meta">
          <span class="dash-tf-slots">${slotDots}<span>${st.joined}/${st.max} joined &bull; ${st.remaining} left</span></span>
          <span>${st.requests} req</span>
        </div>
        ${roleChipsHtml}
      `;
      row.addEventListener("click", () => {
        navigateTo("teamforge");
        switchTeamForgeTab("mine");
      });
      dashTfStatusList.appendChild(row);
    });
  }

  function renderTeamForgeMine() {
    const mine = tfListings.filter((x) => x.isMine);
    if (tfCountMine) tfCountMine.textContent = `${mine.length} Mine`;
    if (tfMineNewBtn) tfMineNewBtn.classList.toggle("hidden", mine.length === 0);
    if (tfMineLabel) {
      tfMineLabel.textContent = `You have ${mine.length} active hackathon ${mine.length === 1 ? "listing" : "listings"} (edit or delete anytime)`;
    }
    renderDashboardTeamForgeStatus();
    if (!tfMineGrid) return;

    tfMineGrid.innerHTML = "";
    if (mine.length === 0) {
      tfMineGrid.innerHTML = `
        <div class="dash-widget tf-empty-card">
          <span class="tf-empty-ico" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
          </span>
          <h3>No Hackathon Listings Created Yet</h3>
          <p>Create your first hackathon team listing so other developers &amp; designers can join your squad.</p>
          <button type="button" class="btn-opp-pri" id="tf-empty-create-btn">+ Create Your First Listing</button>
        </div>
      `;
      const emptyBtn = document.getElementById("tf-empty-create-btn");
      if (emptyBtn) emptyBtn.addEventListener("click", () => openTeamForgeCreate(""));
      return;
    }

    mine.forEach((item) => tfMineGrid.appendChild(createTfCard(item)));
  }

  function createTfTeamDetailCard(item) {
    const st = getTfStatusInfo(item);
    const myInvite = !item.isMine
      ? (tfInvitesState.received || []).find((x) => x.listingId === item.id && x.status === "accepted") || null
      : null;
    const membersList = Array.isArray(item.members) ? item.members : [];
    const roleLabel = item.isMine
      ? "Team Lead"
      : `Joined${item.myRole || myInvite?.roleOffered ? ` • ${item.myRole || myInvite.roleOffered}` : ""}`;
    const createdDateStr = formatTfDate(item.createdAt);
    const joinedDateStr = !item.isMine ? formatTfDate(item.myJoinedAt || myInvite?.createdAt) : "";
    const deadlineStr = item.deadline || "Open";
    const neededRoles = Array.isArray(item.neededRoles) ? item.neededRoles.filter(Boolean) : [];
    const skills = Array.isArray(item.skills) ? item.skills.filter(Boolean) : [];
    const showFallbackSelf = !item.isMine && membersList.length === 0;
    const totalRosterCount = 1 + (showFallbackSelf ? 1 : membersList.length);

    const card = document.createElement("article");
    card.className = "tf-team-card";
    card.innerHTML = `
      <div class="tf-team-card-head">
        <div class="tf-team-badges">
          <span class="tf-hack-banner">${escapeHtmlAttr(item.hackathon)}</span>
          <span class="tf-team-mode-pill">${escapeHtmlAttr(item.mode || "Online")}</span>
        </div>
        <div class="tf-team-badges">
          <span class="tf-team-role-pill${item.isMine ? " lead" : " joined"}">${escapeHtmlAttr(roleLabel)}</span>
          <span class="opp-status-pill">${st.joined} / ${st.max} Members</span>
        </div>
      </div>

      <div class="tf-team-title-row">
        <div>
          <h3>${escapeHtmlAttr(item.project)}</h3>
          <div class="opp-org-name">Led by ${escapeHtmlAttr(item.lead)}${item.leadSub ? ` • ${escapeHtmlAttr(item.leadSub)}` : ""} &bull; ${st.remaining > 0 ? `${st.remaining} open ${st.remaining === 1 ? "spot" : "spots"}` : "Team Full"}</div>
        </div>
      </div>

      <div class="tf-progress-track">
        <div class="tf-progress-fill${st.remaining === 0 ? " full" : ""}" style="width:${st.pct}%"></div>
      </div>

      <p class="opp-card-desc">${escapeHtmlAttr(item.description || "")}</p>

      <div class="tf-team-section">
        <div class="tf-team-section-title">Dates &amp; Contact</div>
        <div class="opp-specs-grid tf-team-dates-grid">
          <div class="opp-spec-item">
            <span>Deadline / Timeline</span>
            <strong>${escapeHtmlAttr(deadlineStr)}</strong>
          </div>
          <div class="opp-spec-item">
            <span>Listed On</span>
            <strong>${escapeHtmlAttr(createdDateStr)}</strong>
          </div>
          <div class="opp-spec-item">
            <span>${item.isMine ? "Last Updated" : "Joined On"}</span>
            <strong>${escapeHtmlAttr(item.isMine ? (item.updatedAt || "—") : joinedDateStr)}</strong>
          </div>
          <div class="opp-spec-item">
            <span>Team Contact</span>
            <strong>${escapeHtmlAttr(item.contact || "Direct Apply")}</strong>
          </div>
        </div>
      </div>

      <div class="tf-team-section">
        <div class="tf-team-section-title">Requirements &amp; Stack</div>
        <div class="hack-tags">
          ${neededRoles.length ? neededRoles.map((r) => `<span class="tf-role-chip">Need: ${escapeHtmlAttr(r)}</span>`).join("") : `<span class="tf-team-muted-chip">No open roles listed</span>`}
          ${skills.map((s) => `<span>${escapeHtmlAttr(s)}</span>`).join("")}
        </div>
      </div>

      <div class="tf-team-section">
        <div class="tf-team-section-title">Team Members (${totalRosterCount})</div>
        <div class="tf-team-members-list">
          <div class="tf-team-member-row">
            <span class="tf-team-member-avatar lead">${escapeHtmlAttr(getTfInitials(item.lead))}</span>
            <div class="tf-team-member-meta">
              <strong>${escapeHtmlAttr(item.lead)}${item.isMine ? " (You)" : ""}</strong>
              <span>Team Lead${item.leadSub ? ` • ${escapeHtmlAttr(item.leadSub)}` : ""}</span>
            </div>
            <span class="tf-team-member-tag lead">Lead</span>
          </div>
          ${membersList
            .map(
              (m) => `
                <div class="tf-team-member-row">
                  <span class="tf-team-member-avatar">${escapeHtmlAttr(getTfInitials(m.name))}</span>
                  <div class="tf-team-member-meta">
                    <strong>${escapeHtmlAttr(m.name)}</strong>
                    <span>${escapeHtmlAttr(m.role)}${m.collegeSub ? ` • ${escapeHtmlAttr(m.collegeSub)}` : ""}${m.joinedAt ? ` • Joined ${escapeHtmlAttr(formatTfDate(m.joinedAt))}` : ""}</span>
                  </div>
                  <div class="tf-req-actions">
                    <span class="tf-team-member-tag">${m.source === "invite" ? "Invited" : "Joined"}</span>
                    ${
                      item.isMine
                        ? `<button type="button" class="tf-req-btn reject tf-team-remove-btn" data-member-id="${m.userId}" data-member-name="${escapeHtmlAttr(m.name)}">Remove</button>`
                        : ""
                    }
                  </div>
                </div>
              `
            )
            .join("")}
          ${
            showFallbackSelf
              ? `<div class="tf-team-member-row">
                   <span class="tf-team-member-avatar">${escapeHtmlAttr(getTfInitials(userProfile?.name || state.user?.name || "You"))}</span>
                   <div class="tf-team-member-meta">
                     <strong>${escapeHtmlAttr(userProfile?.name || state.user?.name || "You")} (You)</strong>
                     <span>${escapeHtmlAttr(item.myRole || myInvite?.roleOffered || "Team Member")}${joinedDateStr !== "—" ? ` • Joined ${escapeHtmlAttr(joinedDateStr)}` : ""}</span>
                   </div>
                   <span class="tf-team-member-tag">Joined</span>
                 </div>`
              : ""
          }
        </div>
      </div>

      <div class="opp-card-actions tf-team-actions">
        ${
          item.isMine
            ? `<button type="button" class="btn-opp-pri tf-team-rec-btn">Find Matches</button>
               <button type="button" class="btn-opp-sec tf-team-manage-btn">Manage Listing</button>`
            : `<button type="button" class="btn-opp-sec tf-team-leave-btn">Leave Team</button>`
        }
      </div>
    `;

    card.querySelectorAll(".tf-team-remove-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const memberId = btn.getAttribute("data-member-id");
        const memberName = btn.getAttribute("data-member-name") || "this teammate";
        if (!confirm(`Remove ${memberName} from ${item.project}?`)) return;
        btn.disabled = true;
        const res = await apiRequest(
          `/api/teamforge/${encodeURIComponent(item.id)}/members/${encodeURIComponent(memberId)}/remove`,
          { method: "POST", body: {} }
        );
        if (res.ok && res.data?.listing) {
          const idx = tfListings.findIndex((x) => x.id === item.id);
          if (idx !== -1) tfListings[idx] = res.data.listing;
          if (res.data.invites) {
            tfInvitesState.received = res.data.invites.received || [];
            tfInvitesState.sent = res.data.invites.sent || [];
          }
          saveTfListings();
          renderTeamForgeListings();
          renderTeamForgeInvites();
          showToast(`Removed ${memberName} from ${item.project}.`);
        } else {
          btn.disabled = false;
          showToast(res.data?.error || "Could not remove teammate.");
        }
      });
    });

    const leaveBtn = card.querySelector(".tf-team-leave-btn");
    if (leaveBtn) {
      leaveBtn.addEventListener("click", async () => {
        if (!confirm(`Leave ${item.project}? The listing will return to Opportunity Listing.`)) return;
        leaveBtn.disabled = true;
        const res = await apiRequest(`/api/teamforge/${encodeURIComponent(item.id)}/leave`, {
          method: "POST",
          body: {},
        });
        if (res.ok && res.data?.listing) {
          const idx = tfListings.findIndex((x) => x.id === item.id);
          if (idx !== -1) tfListings[idx] = res.data.listing;
          delete tfAppliedMap[item.id];
          if (res.data.invites) {
            tfInvitesState.received = res.data.invites.received || [];
            tfInvitesState.sent = res.data.invites.sent || [];
          }
          try { localStorage.setItem(TF_APPLIED_KEY, JSON.stringify(tfAppliedMap)); } catch (_) {}
          saveTfListings();
          renderTeamForgeListings();
          renderTeamForgeInvites();
          showToast(`You left ${item.project}.`);
        } else {
          leaveBtn.disabled = false;
          showToast(res.data?.error || "Could not leave team.");
        }
      });
    }

    const recBtn = card.querySelector(".tf-team-rec-btn");
    if (recBtn) recBtn.addEventListener("click", () => openTfRecommendationsModal(item));

    const manageBtn = card.querySelector(".tf-team-manage-btn");
    if (manageBtn) manageBtn.addEventListener("click", () => openTeamForgeEdit(item));

    return card;
  }

  function renderTeamForgeTeams() {
    const myTeams = tfListings.filter((item) => item.isMine || isTfJoined(item));
    if (tfCountTeams) {
      tfCountTeams.textContent = `${myTeams.length} ${myTeams.length === 1 ? "Team" : "Teams"}`;
    }
    if (!tfTeamsGrid) return;

    const q = (tfState.teamsSearch || "").trim().toLowerCase();
    const filtered = myTeams.filter((item) => {
      if (tfState.teamsFilter === "joined" && item.isMine) return false;
      if (tfState.teamsFilter === "leading" && !item.isMine) return false;
      if (!q) return true;
      const memberHay = (item.members || []).map((m) => `${m.name} ${m.role} ${m.collegeSub || ""}`).join(" ");
      const hay = `${item.hackathon} ${item.project} ${item.lead} ${(item.neededRoles || []).join(" ")} ${(item.skills || []).join(" ")} ${item.description} ${memberHay}`.toLowerCase();
      return hay.includes(q);
    });

    if (tfTeamsLabel) {
      const joinedCount = myTeams.filter((x) => !x.isMine).length;
      const leadingCount = myTeams.filter((x) => x.isMine).length;
      tfTeamsLabel.textContent =
        myTeams.length === 0
          ? "0 Teams"
          : `Showing ${filtered.length} of ${myTeams.length} (${leadingCount} leading, ${joinedCount} joined)`;
    }

    tfTeamsGrid.innerHTML = "";
    if (filtered.length === 0) {
      tfTeamsGrid.innerHTML = `
        <div class="tf-empty-card" style="grid-column:1/-1;">
          <div class="tf-empty-ico" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
          </div>
          <h3>${myTeams.length === 0 ? "You Haven't Joined or Created a Team Yet" : "No Matching Teams Found"}</h3>
          <p>${
            myTeams.length === 0
              ? "Once you join a hackathon squad or publish your own team listing, all members, requirements, and dates will appear here in one place."
              : "No teams match your current search or filter. Try switching back to All Teams."
          }</p>
          <div class="tf-empty-actions">
            ${
              myTeams.length === 0
                ? `<button type="button" class="btn-opp-pri" id="tf-teams-browse-btn">Browse Open Teams</button>
                   <button type="button" class="btn-opp-sec" id="tf-teams-create-btn">+ Create Team Listing</button>`
                : `<button type="button" class="btn-opp-sec" id="tf-teams-reset-filter-btn">Show All Teams</button>`
            }
          </div>
        </div>
      `;
      const browseBtn = document.getElementById("tf-teams-browse-btn");
      if (browseBtn) browseBtn.addEventListener("click", () => switchTeamForgeTab("listings"));
      const createBtn = document.getElementById("tf-teams-create-btn");
      if (createBtn) createBtn.addEventListener("click", () => openTeamForgeCreate(""));
      const resetBtn = document.getElementById("tf-teams-reset-filter-btn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          tfState.teamsFilter = "all";
          tfState.teamsSearch = "";
          if (tfTeamsSearchInput) tfTeamsSearchInput.value = "";
          if (tfTeamsFilterPills) {
            tfTeamsFilterPills.querySelectorAll("[data-tf-team-filter]").forEach((b) => {
              b.classList.toggle("active", b.getAttribute("data-tf-team-filter") === "all");
            });
          }
          renderTeamForgeTeams();
        });
      }
      return;
    }

    filtered.forEach((item) => tfTeamsGrid.appendChild(createTfTeamDetailCard(item)));
  }

  function renderTeamForgeListings() {
    renderTeamForgeMine();
    renderTeamForgeTeams();
    if (!tfListingsGrid) return;
    const openListings = tfListings.filter((item) => !item.isMine && !isTfJoined(item));
    if (tfCountListings) tfCountListings.textContent = `${openListings.length} Open`;

    const q = tfState.search.trim().toLowerCase();
    const filtered = openListings.filter((item) => {
      const matchRole =
        tfState.roleFilter === "all" ||
        item.neededRoles.some((r) => r.toLowerCase().includes(tfState.roleFilter.toLowerCase()));
      const hay = `${item.hackathon} ${item.project} ${item.lead} ${item.neededRoles.join(" ")} ${item.skills.join(" ")} ${item.description}`.toLowerCase();
      const matchSearch = !q || hay.includes(q);
      return matchRole && matchSearch;
    });

    if (tfResultLabel) {
      tfResultLabel.textContent = `Showing ${filtered.length} Open ${filtered.length === 1 ? "Team" : "Teams"}`;
    }

    tfListingsGrid.innerHTML = "";
    if (typeof renderDashboardHome === "function") renderDashboardHome();
    if (filtered.length === 0) {
      const myTeamsCount = tfListings.filter((x) => x.isMine || isTfJoined(x)).length;
      const mineCount = tfListings.filter((x) => x.isMine).length;
      tfListingsGrid.innerHTML = `
        <div class="tf-empty-card" style="grid-column:1/-1;">
          <div class="tf-empty-ico" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
          </div>
          <h3>${openListings.length === 0 ? "No Open Squads From Other Builders Yet" : "No Matching Team Listings Found"}</h3>
          <p>${
            openListings.length === 0
              ? "When other students & developers recruit teammates for hackathons, their listings appear here for you to join. Teams you've already joined live in Your Teams."
              : "No squads match your current search or role filter. Try switching back to All Roles."
          }</p>
          ${
            myTeamsCount > 0 || mineCount > 0
              ? `<div class="tf-empty-actions">
                   ${myTeamsCount > 0 ? `<button type="button" class="btn-opp-pri" id="tf-go-teams-btn">View Your Teams (${myTeamsCount}) &rarr;</button>` : ""}
                   ${mineCount > 0 ? `<button type="button" class="btn-opp-sec" id="tf-go-mine-btn">View Your Listings (${mineCount}) &rarr;</button>` : ""}
                 </div>`
              : ""
          }
        </div>
      `;
      const goTeamsBtn = document.getElementById("tf-go-teams-btn");
      if (goTeamsBtn) goTeamsBtn.addEventListener("click", () => switchTeamForgeTab("teams", false));
      const goMineBtn = document.getElementById("tf-go-mine-btn");
      if (goMineBtn) goMineBtn.addEventListener("click", () => switchTeamForgeTab("mine", false));
      return;
    }

    filtered.forEach((item) => tfListingsGrid.appendChild(createTfCard(item)));
  }

  async function refreshTeamForgeData() {
    if (!authToken) {
      renderTeamForgeListings();
      renderTeamForgeInvites();
      return;
    }
    const res = await apiRequest("/api/teamforge");
    if (res.ok && res.data) {
      if (Array.isArray(res.data.teamforge)) tfListings = res.data.teamforge;
      if (res.data.teamInvites && typeof res.data.teamInvites === "object") {
        tfInvitesState.received = Array.isArray(res.data.teamInvites.received) ? res.data.teamInvites.received : [];
        tfInvitesState.sent = Array.isArray(res.data.teamInvites.sent) ? res.data.teamInvites.sent : [];
      }
      saveTfListings();
      updateTfInvitesBadge();
      renderTeamForgeListings();
      renderTeamForgeInvites();
    }
  }

  if (tfTabListings) tfTabListings.addEventListener("click", () => switchTeamForgeTab("listings"));
  if (tfTabTeams) {
    tfTabTeams.addEventListener("click", () => {
      switchTeamForgeTab("teams");
      refreshTeamForgeData();
    });
  }
  if (tfTeamsRefreshBtn) tfTeamsRefreshBtn.addEventListener("click", refreshTeamForgeData);
  if (tfTeamsSearchInput) {
    tfTeamsSearchInput.addEventListener("input", (e) => {
      tfState.teamsSearch = e.target.value;
      renderTeamForgeTeams();
    });
  }
  if (tfTeamsFilterPills) {
    tfTeamsFilterPills.querySelectorAll("[data-tf-team-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        tfTeamsFilterPills.querySelectorAll("[data-tf-team-filter]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        tfState.teamsFilter = btn.getAttribute("data-tf-team-filter") || "all";
        renderTeamForgeTeams();
      });
    });
  }
  if (tfTabMine) {
    tfTabMine.addEventListener("click", () => {
      resetCreateFormMode();
      switchTeamForgeTab("mine", false);
    });
  }
  if (tfTabInvites) {
    tfTabInvites.addEventListener("click", () => {
      switchTeamForgeTab("invites");
      refreshTeamForgeInvites();
    });
  }

  function updateTfInvitesBadge() {
    if (!tfCountInvites) return;
    const pendingCount = (tfInvitesState.received || []).filter((x) => x.status === "pending").length;
    tfCountInvites.textContent = `${pendingCount} New`;
  }

  async function refreshTeamForgeInvites() {
    if (!authToken) {
      renderTeamForgeInvites();
      return;
    }
    const res = await apiRequest("/api/teamforge/invites");
    if (res.ok && res.data?.invites) {
      tfInvitesState.received = Array.isArray(res.data.invites.received) ? res.data.invites.received : [];
      tfInvitesState.sent = Array.isArray(res.data.invites.sent) ? res.data.invites.sent : [];
      updateTfInvitesBadge();
      renderTeamForgeInvites();
      renderTeamForgeListings();
    }
  }

  function renderTeamForgeInvites() {
    updateTfInvitesBadge();
    const received = Array.isArray(tfInvitesState.received) ? tfInvitesState.received : [];
    const sent = Array.isArray(tfInvitesState.sent) ? tfInvitesState.sent : [];

    if (tfInvRecvLabel) tfInvRecvLabel.textContent = `Received Invitations (${received.length})`;
    if (tfInvSentLabel) tfInvSentLabel.textContent = `Sent Invitations (${sent.length})`;

    if (tfInvReceivedGrid) {
      tfInvReceivedGrid.innerHTML = "";
      if (received.length === 0) {
        tfInvReceivedGrid.innerHTML = `
          <div class="tf-empty-card">
            <h3>No Team Invitations Received Yet</h3>
            <p>Opt into TeamForge recommendations in your Profile or Settings so hackathon squad leads can discover your skills and invite you.</p>
            <div class="tf-empty-actions">
              <button type="button" class="btn-opp-sec" id="tf-inv-open-settings">Recommendation Settings &rarr;</button>
            </div>
          </div>
        `;
        const sBtn = document.getElementById("tf-inv-open-settings");
        if (sBtn) sBtn.addEventListener("click", () => navigateTo("settings"));
      } else {
        received.forEach((inv) => {
          const card = document.createElement("article");
          card.className = "opp-card-rich";
          const stCls = inv.status === "accepted" ? "accepted" : inv.status === "pending" ? "pending" : "declined";
          const stLabel = inv.status === "accepted" ? "Accepted ✓" : inv.status === "pending" ? "Pending" : inv.status === "left" ? "Left" : inv.status === "removed" ? "Removed" : "Declined";
          card.innerHTML = `
            <div class="opp-card-top">
              <span class="tf-hack-banner">${escapeHtmlAttr(inv.hackathon)}</span>
              <span class="tf-rec-inv-pill ${stCls}">${stLabel}</span>
            </div>
            <h3>${escapeHtmlAttr(inv.project)}</h3>
            <div class="opp-org-name">Invited by ${escapeHtmlAttr(inv.inviterName)}${inv.inviterSub ? ` • ${escapeHtmlAttr(inv.inviterSub)}` : ""}</div>
            <div class="hack-tags">
              <span class="tf-role-chip">Role: ${escapeHtmlAttr(inv.roleOffered)}</span>
              ${(inv.skills || []).map((s) => `<span>${escapeHtmlAttr(s)}</span>`).join("")}
            </div>
            ${inv.message ? `<div class="tf-inv-msg-box">${escapeHtmlAttr(inv.message)}</div>` : ""}
            <div class="opp-specs-grid">
              <div class="opp-spec-item"><span>Team Size</span><strong>${inv.currentMembers} / ${inv.maxMembers} Members</strong></div>
              <div class="opp-spec-item"><span>Contact</span><strong>${escapeHtmlAttr(inv.contact || "Not provided")}</strong></div>
            </div>
            <div class="opp-card-actions">
              ${
                inv.status === "pending"
                  ? `<button type="button" class="btn-opp-pri tf-inv-resp-btn" data-decision="accept">Accept</button>
                     <button type="button" class="btn-opp-sec tf-inv-resp-btn" data-decision="decline">Decline</button>`
                  : inv.status === "accepted"
                    ? `<button type="button" class="btn-opp-sec tf-inv-leave-btn">Leave Team</button>`
                    : `<span class="tf-rec-inv-pill ${stCls}">${stLabel}</span>`
              }
            </div>
          `;
          const invLeaveBtn = card.querySelector(".tf-inv-leave-btn");
          if (invLeaveBtn) {
            invLeaveBtn.addEventListener("click", async () => {
              if (!confirm(`Leave ${inv.project}?`)) return;
              invLeaveBtn.disabled = true;
              const res = await apiRequest(`/api/teamforge/${encodeURIComponent(inv.listingId)}/leave`, {
                method: "POST",
                body: {},
              });
              if (res.ok && res.data?.listing) {
                const idx = tfListings.findIndex((x) => x.id === res.data.listing.id);
                if (idx !== -1) tfListings[idx] = res.data.listing;
                delete tfAppliedMap[inv.listingId];
                if (res.data.invites) {
                  tfInvitesState.received = res.data.invites.received || [];
                  tfInvitesState.sent = res.data.invites.sent || [];
                }
                renderTeamForgeListings();
                renderTeamForgeInvites();
                showToast(`You left ${inv.project}.`);
              } else {
                invLeaveBtn.disabled = false;
                showToast(res.data?.error || "Could not leave team.");
              }
            });
          }
          card.querySelectorAll(".tf-inv-resp-btn").forEach((btn) => {
            btn.addEventListener("click", async () => {
              const decision = btn.getAttribute("data-decision");
              btn.disabled = true;
              const res = await apiRequest(`/api/teamforge/invites/${encodeURIComponent(inv.id)}/respond`, {
                method: "POST",
                body: { decision },
              });
              if (res.ok && res.data?.invites) {
                tfInvitesState.received = res.data.invites.received || [];
                tfInvitesState.sent = res.data.invites.sent || [];
                if (res.data.listing) {
                  const idx = tfListings.findIndex((x) => x.id === res.data.listing.id);
                  if (idx !== -1) tfListings[idx] = res.data.listing;
                }
                renderTeamForgeListings();
                renderTeamForgeInvites();
                showToast(decision === "accept" ? `Joined ${inv.project}! Moved to Your Teams ✓` : "Invitation declined.");
              } else {
                btn.disabled = false;
                showToast(res.data?.error || "Could not respond to invite.");
              }
            });
          });
          tfInvReceivedGrid.appendChild(card);
        });
      }
    }

    if (tfInvSentGrid) {
      tfInvSentGrid.innerHTML = "";
      if (sent.length === 0) {
        tfInvSentGrid.innerHTML = `
          <div class="tf-empty-card">
            <h3>No Sent Invitations Yet</h3>
            <p>Open <strong>Your Listings</strong> and click <strong>Find Matches</strong> on any squad to invite recommended developers.</p>
          </div>
        `;
      } else {
        sent.forEach((inv) => {
          const card = document.createElement("article");
          card.className = "opp-card-rich";
          const stCls = inv.status === "accepted" ? "accepted" : inv.status === "pending" ? "pending" : "declined";
          const stLabel = inv.status === "accepted" ? "Joined ✓" : inv.status === "pending" ? "Pending" : inv.status === "left" ? "Left" : inv.status === "removed" ? "Removed" : "Declined";
          card.innerHTML = `
            <div class="opp-card-top">
              <span class="tf-hack-banner">${escapeHtmlAttr(inv.project)}</span>
              <span class="tf-rec-inv-pill ${stCls}">${stLabel}</span>
            </div>
            <h3>${escapeHtmlAttr(inv.inviteeName)}</h3>
            <div class="opp-org-name">${escapeHtmlAttr(inv.hackathon)}${inv.inviteeSub ? ` • ${escapeHtmlAttr(inv.inviteeSub)}` : ""}</div>
            <div class="hack-tags">
              <span class="tf-role-chip">Invited as: ${escapeHtmlAttr(inv.roleOffered)}</span>
              ${(inv.inviteeSkills || []).slice(0, 4).map((s) => `<span>${escapeHtmlAttr(s)}</span>`).join("")}
            </div>
            ${inv.message ? `<div class="tf-inv-msg-box">${escapeHtmlAttr(inv.message)}</div>` : ""}
          `;
          tfInvSentGrid.appendChild(card);
        });
      }
    }
  }

  function closeTfRecModal() {
    if (tfRecModal) tfRecModal.classList.add("hidden");
  }

  function renderTfRecommendations(list, listing) {
    if (!tfRecList) return;
    tfRecList.innerHTML = "";
    if (!list.length) {
      tfRecList.innerHTML = `
        <div class="tf-empty-card">
          <h3>No Matching Opted-In Builders Found</h3>
          <p>Only users who opted in via Profile or Settings and share matching skills, roles, or track keywords with <strong>${escapeHtmlAttr(listing.project)}</strong> appear here.</p>
        </div>
      `;
      return;
    }

    const teamFull = Number(listing.currentMembers || 0) >= Number(listing.maxMembers || 4);
    list.forEach((cand) => {
      const card = document.createElement("div");
      card.className = "tf-rec-card";
      const initials = String(cand.name || "U")
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0].toUpperCase())
        .join("") || "U";
      const avatarHtml = cand.avatarUrl
        ? `<img src="${escapeHtmlAttr(cand.avatarUrl)}" alt="" />`
        : escapeHtmlAttr(initials);
      const matchedSet = new Set((cand.matchedSkills || []).map((s) => s.toLowerCase()));
      const links = cand.links || {};
      const linkParts = [
        links.github ? `<a href="${escapeHtmlAttr(links.github)}" target="_blank" rel="noopener noreferrer">GitHub &#8599;</a>` : "",
        links.linkedin ? `<a href="${escapeHtmlAttr(links.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn &#8599;</a>` : "",
        links.portfolio ? `<a href="${escapeHtmlAttr(links.portfolio)}" target="_blank" rel="noopener noreferrer">Portfolio &#8599;</a>` : "",
        links.xUrl ? `<a href="${escapeHtmlAttr(links.xUrl)}" target="_blank" rel="noopener noreferrer">X &#8599;</a>` : "",
        cand.email ? `<span class="tf-rec-email">${escapeHtmlAttr(cand.email)}</span>` : "",
      ].filter(Boolean);

      let actionHtml = "";
      if (cand.inviteStatus === "accepted") {
        actionHtml = `<span class="tf-rec-inv-pill accepted">Joined &#10003;</span>`;
      } else if (cand.inviteStatus === "pending") {
        actionHtml = `<span class="tf-rec-inv-pill pending">Invited (Pending)</span>`;
      } else if (teamFull) {
        actionHtml = `<span class="tf-rec-inv-pill">Team Full</span>`;
      } else {
        actionHtml = `<button type="button" class="btn-opp-pri tf-rec-invite-btn" style="flex:0 0 auto;padding:7px 14px;">${cand.inviteStatus === "declined" ? "Re-Invite" : "Send Invite &rarr;"}</button>`;
      }

      card.innerHTML = `
        <div class="tf-rec-card-top">
          <div class="tf-rec-user">
            <span class="tf-rec-avatar">${avatarHtml}</span>
            <div>
              <strong>${escapeHtmlAttr(cand.name)}</strong>
              <span>${escapeHtmlAttr([cand.collegeSub, cand.track].filter(Boolean).join(" • ") || "DevPrep Builder")}</span>
            </div>
          </div>
          <span class="tf-rec-score${cand.matchScore < 50 ? " med" : ""}">${cand.matchScore}% Match</span>
        </div>
        ${cand.bio ? `<p class="tf-rec-bio">${escapeHtmlAttr(cand.bio)}</p>` : ""}
        <div class="tf-rec-chips">
          ${(cand.matchedRoles || []).map((r) => `<span class="tf-rec-chip role">Role: ${escapeHtmlAttr(r)}</span>`).join("")}
          ${(cand.skills || []).map((s) => `<span class="tf-rec-chip${matchedSet.has(s.toLowerCase()) ? " matched" : ""}">${escapeHtmlAttr(s)}</span>`).join("")}
        </div>
        <div class="tf-rec-card-foot">
          <div class="tf-rec-links">${linkParts.length ? linkParts.join('<span style="color:#94a3b8;">&bull;</span>') : `<span style="color:#64748b;">No public links shared</span>`}</div>
          ${actionHtml}
        </div>
      `;
      const invBtn = card.querySelector(".tf-rec-invite-btn");
      if (invBtn) {
        invBtn.addEventListener("click", () => openTfInviteModal(listing, cand));
      }
      tfRecList.appendChild(card);
    });
  }

  async function openTfRecommendationsModal(listing) {
    activeRecListing = listing;
    if (!tfRecModal) return;
    if (tfRecTitle) tfRecTitle.textContent = `Recommended Teammates for ${listing.project}`;
    if (tfRecSub) tfRecSub.textContent = `${listing.hackathon} • ${listing.currentMembers}/${listing.maxMembers} members • Matching skills & roles`;
    if (tfRecList) tfRecList.innerHTML = `<div class="tf-empty-card"><p>Finding best teammate matches...</p></div>`;
    tfRecModal.classList.remove("hidden");

    if (!authToken) {
      if (tfRecList) tfRecList.innerHTML = `<div class="tf-empty-card"><h3>Sign In Required</h3><p>Sign in to view matched users and send personalized invites.</p></div>`;
      return;
    }
    const res = await apiRequest(`/api/teamforge/${encodeURIComponent(listing.id)}/recommendations`);
    if (res.ok && Array.isArray(res.data?.recommendations)) {
      renderTfRecommendations(res.data.recommendations, listing);
    } else if (tfRecList) {
      tfRecList.innerHTML = `<div class="tf-empty-card"><h3>Could Not Load Matches</h3><p>${escapeHtmlAttr(res.data?.error || "Please try again.")}</p></div>`;
    }
  }

  function closeTfInviteModal() {
    if (tfInvModal) tfInvModal.classList.add("hidden");
  }

  function openTfInviteModal(listing, candidate) {
    activeRecListing = listing;
    activeInviteCandidate = candidate;
    if (!tfInvModal) return;
    if (tfInvModalTitle) tfInvModalTitle.textContent = `Invite ${candidate.name}`;
    if (tfInvModalSub) tfInvModalSub.textContent = `Invite to join ${listing.project} (${listing.hackathon})`;

    const roles = Array.isArray(listing.neededRoles) && listing.neededRoles.length
      ? listing.neededRoles
      : ["Full Stack Dev", "Frontend Dev", "Backend Dev", "AI / ML Engineer"];
    if (tfInvRoleSelect) {
      tfInvRoleSelect.innerHTML = roles.map((r) => `<option value="${escapeHtmlAttr(r)}">${escapeHtmlAttr(r)}</option>`).join("") +
        `<option value="__custom__">Custom Role...</option>`;
      const preferred = (candidate.matchedRoles || [])[0];
      tfInvRoleSelect.value = preferred && roles.includes(preferred) ? preferred : roles[0];
    }
    if (tfInvRoleCustom) {
      tfInvRoleCustom.classList.add("hidden");
      tfInvRoleCustom.value = "";
    }
    if (tfInvMessage) {
      tfInvMessage.value = `Hi ${candidate.name}, your skills look like a great fit for our ${listing.project} squad at ${listing.hackathon}! Would love to collaborate.`;
    }
    if (tfInvContact) tfInvContact.value = listing.contact || userProfile.email || "";
    tfInvModal.classList.remove("hidden");
  }

  if (tfInvRoleSelect && tfInvRoleCustom) {
    tfInvRoleSelect.addEventListener("change", () => {
      tfInvRoleCustom.classList.toggle("hidden", tfInvRoleSelect.value !== "__custom__");
    });
  }
  if (tfInvRefreshBtn) tfInvRefreshBtn.addEventListener("click", refreshTeamForgeInvites);
  if (tfRecClose) tfRecClose.addEventListener("click", closeTfRecModal);
  if (tfRecDoneBtn) tfRecDoneBtn.addEventListener("click", closeTfRecModal);
  if (tfRecModal) tfRecModal.addEventListener("click", (e) => { if (e.target === tfRecModal) closeTfRecModal(); });
  if (tfInvModalClose) tfInvModalClose.addEventListener("click", closeTfInviteModal);
  if (tfInvModalCancel) tfInvModalCancel.addEventListener("click", closeTfInviteModal);
  if (tfInvModal) tfInvModal.addEventListener("click", (e) => { if (e.target === tfInvModal) closeTfInviteModal(); });

  if (tfInvForm) {
    tfInvForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!activeRecListing || !activeInviteCandidate) return;
      const roleOffered =
        tfInvRoleSelect?.value === "__custom__"
          ? tfInvRoleCustom?.value.trim() || "Team Member"
          : tfInvRoleSelect?.value || "Team Member";
      const message = tfInvMessage?.value.trim() || "";
      const contact = tfInvContact?.value.trim() || "";

      if (tfInvModalSubmit) tfInvModalSubmit.disabled = true;
      const res = await apiRequest(`/api/teamforge/${encodeURIComponent(activeRecListing.id)}/invites`, {
        method: "POST",
        body: {
          inviteeUserId: activeInviteCandidate.id,
          roleOffered,
          message,
          contact,
        },
      });
      if (tfInvModalSubmit) tfInvModalSubmit.disabled = false;
      if (res.ok) {
        if (res.data?.invites) {
          tfInvitesState.received = res.data.invites.received || [];
          tfInvitesState.sent = res.data.invites.sent || [];
          updateTfInvitesBadge();
        }
        if (Array.isArray(res.data?.recommendations)) {
          renderTfRecommendations(res.data.recommendations, activeRecListing);
        }
        closeTfInviteModal();
        showToast(`Invite sent to ${activeInviteCandidate.name} ✓`);
      } else {
        showToast(res.data?.error || "Could not send invite.");
      }
    });
  }

  async function saveTfOptInTipDecision({ enable, showEmail, openProfile }) {
    appSettings.teamforgeRecommendTipSeen = true;
    if (enable) {
      appSettings.teamforgeRecommendOptIn = true;
      appSettings.teamforgeShowEmailOnRecommend = Boolean(showEmail);
    }
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(appSettings));
    } catch (_) {}
    if (authToken) {
      await apiRequest("/api/settings", {
        method: "PUT",
        body: {
          teamforgeRecommendTipSeen: true,
          teamforgeRecommendOptIn: Boolean(appSettings.teamforgeRecommendOptIn),
          teamforgeShowEmailOnRecommend: Boolean(appSettings.teamforgeShowEmailOnRecommend),
        },
      });
    }
    if (tfOptinTipModal) tfOptinTipModal.classList.add("hidden");
    syncSettingsPanel();
    renderProfilePanel();
    if (openProfile) {
      navigateTo("profile");
      setProfileEditMode(true);
      showToast("Recommendations enabled! Add your skills & preferred roles below.");
    } else if (enable) {
      showToast("You're now discoverable for TeamForge recommendations ✓");
    } else {
      showToast("Got it — you can opt in anytime in Profile or Settings.");
    }
  }

  if (tfOptinTipClose) tfOptinTipClose.addEventListener("click", () => saveTfOptInTipDecision({ enable: false }));
  if (tfOptinTipLater) tfOptinTipLater.addEventListener("click", () => saveTfOptInTipDecision({ enable: false }));
  if (tfOptinTipEnable) {
    tfOptinTipEnable.addEventListener("click", () =>
      saveTfOptInTipDecision({ enable: true, showEmail: tfOptinTipEmail?.checked })
    );
  }
  if (tfOptinTipProfile) {
    tfOptinTipProfile.addEventListener("click", () =>
      saveTfOptInTipDecision({ enable: true, showEmail: tfOptinTipEmail?.checked, openProfile: true })
    );
  }
  if (tfOptinTipModal) {
    tfOptinTipModal.addEventListener("click", (e) => {
      if (e.target === tfOptinTipModal) saveTfOptInTipDecision({ enable: false });
    });
  }
  if (tfMineNewBtn) tfMineNewBtn.addEventListener("click", () => openTeamForgeCreate(""));
  if (tfCancelCreate) {
    tfCancelCreate.addEventListener("click", () => {
      resetCreateFormMode();
      switchTeamForgeTab("mine", false);
    });
  }

  if (tfSearchInput) {
    tfSearchInput.addEventListener("input", (e) => {
      tfState.search = e.target.value;
      renderTeamForgeListings();
    });
  }

  if (tfRolePills) {
    tfRolePills.querySelectorAll("[data-tf-role]").forEach((btn) => {
      btn.addEventListener("click", () => {
        tfRolePills.querySelectorAll("[data-tf-role]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        tfState.roleFilter = btn.getAttribute("data-tf-role") || "all";
        renderTeamForgeListings();
      });
    });
  }

  if (tfRolePicker) {
    tfRolePicker.querySelectorAll(".tf-pick-chip").forEach((chip) => {
      chip.addEventListener("click", () => chip.classList.toggle("active"));
    });
  }

  if (tfCreateForm) {
    tfCreateForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const selectedRoles = Array.from(tfRolePicker ? tfRolePicker.querySelectorAll(".tf-pick-chip.active") : []).map(
        (c) => c.getAttribute("data-role")
      );
      const extraRole = tfInRolesExtra ? tfInRolesExtra.value.trim() : "";
      if (extraRole) {
        extraRole.split(",").forEach((r) => {
          const clean = r.trim();
          if (clean) selectedRoles.push(clean);
        });
      }
      if (selectedRoles.length === 0) selectedRoles.push("Full Stack Dev");

      const curMem = Math.max(1, Number(tfInCur?.value || 1));
      const maxMem = Math.max(curMem, Number(tfInMax?.value || 4));
      const skillsArr = (tfInSkills?.value || "JavaScript, Git")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        hackathon: tfInHackathon?.value.trim() || "Upcoming Hackathon",
        project: tfInProject?.value.trim() || "New Hackathon Squad",
        lead: tfInLead?.value.trim() || state.user?.name || userProfile?.name || "Developer",
        currentMembers: curMem,
        maxMembers: maxMem,
        mode: tfInMode?.value || "Online",
        deadline: tfInDeadline?.value.trim() || "Open",
        neededRoles: selectedRoles,
        skills: skillsArr.length ? skillsArr : ["Full Stack"],
        description: tfInDesc?.value.trim() || "Building a hackathon project and looking for teammates.",
        contact: tfInContact?.value.trim() || "Direct Apply",
      };

      if (tfState.editingId) {
        let savedItem = null;
        if (authToken) {
          const res = await apiRequest(`/api/teamforge/${encodeURIComponent(tfState.editingId)}`, {
            method: "PUT",
            body: payload,
          });
          if (res.status >= 400) {
            showToast(res.data?.error || "Could not update listing.");
            return;
          }
          if (res.ok && res.data?.listing) savedItem = res.data.listing;
        }
        const idx = tfListings.findIndex((x) => x.id === tfState.editingId);
        if (idx !== -1) {
          tfListings[idx] = savedItem || {
            ...tfListings[idx],
            ...payload,
            updatedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          };
        }
        saveTfListings();
        resetCreateFormMode();
        switchTeamForgeTab("mine");
        renderTeamForgeListings();
        showToast(`"${payload.project}" updated ✓`);
      } else {
        let newListing = null;
        if (authToken) {
          const res = await apiRequest("/api/teamforge", { method: "POST", body: payload });
          if (res.ok && res.data?.listing) newListing = res.data.listing;
        }
        if (!newListing) {
          newListing = {
            id: `tf-${Date.now()}`,
            ...payload,
            applicants: 0,
            isMine: true,
          };
        }
        tfListings.unshift(newListing);
        saveTfListings();
        resetCreateFormMode();
        switchTeamForgeTab("mine");
        renderTeamForgeListings();
        showToast(`"${newListing.project}" published to Your Listings ✓`);
      }
    });
  }

  if (tfJoinClose) tfJoinClose.addEventListener("click", closeTfJoinModal);
  if (tfJoinCancel) tfJoinCancel.addEventListener("click", closeTfJoinModal);
  if (tfJoinModal) {
    tfJoinModal.addEventListener("click", (e) => {
      if (e.target === tfJoinModal) closeTfJoinModal();
    });
  }

  if (tfJoinForm) {
    tfJoinForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!tfState.activeJoinId) return;
      const joinId = tfState.activeJoinId;
      const applicantPayload = {
        name: tfJoinName?.value.trim() || userProfile?.name || state.user?.name || "Developer",
        role: tfJoinRole?.value.trim() || "Full Stack Developer",
        note: tfJoinNote?.value.trim() || "",
      };

      let joinedDirectly = false;
      if (authToken) {
        const res = await apiRequest(`/api/teamforge/${encodeURIComponent(joinId)}/apply`, {
          method: "POST",
          body: applicantPayload,
        });
        if (res.ok && res.data?.listing) {
          const idx = tfListings.findIndex((x) => x.id === joinId);
          if (idx !== -1) tfListings[idx] = res.data.listing;
          if (res.data.invites) {
            tfInvitesState.received = res.data.invites.received || [];
            tfInvitesState.sent = res.data.invites.sent || [];
          }
          joinedDirectly = Boolean(res.data.joinedDirectly);
        }
      } else {
        const targetLocal = tfListings.find((x) => x.id === joinId);
        if (targetLocal) targetLocal.applicants = (targetLocal.applicants || 0) + 1;
      }

      if (!joinedDirectly) {
        tfAppliedMap[joinId] = true;
        try {
          localStorage.setItem(TF_APPLIED_KEY, JSON.stringify(tfAppliedMap));
        } catch (_) {}
      }
      const target = tfListings.find((x) => x.id === joinId);
      saveTfListings();
      closeTfJoinModal();
      renderTeamForgeListings();
      renderTeamForgeInvites();
      showToast(
        joinedDirectly
          ? `Joined ${target ? target.project : "team"}! Moved to Your Teams ✓`
          : `Join request sent to ${target ? target.lead : "team lead"} ✓`
      );
    });
  }

  let activityAnalytics = {
    streakDays: 0,
    weeklyCounts: [],
    totalActionsLast7Days: 0,
    interviewsCompleted: 0,
  };

  function renderDashboardHome() {
    const hackGrid = document.getElementById("dash-hack-grid");
    const probGrid = document.getElementById("dash-prob-grid");
    const teamGrid = document.getElementById("dash-team-grid");
    const deadlinesEl = document.getElementById("dw-deadlines-list");
    const streakPill = document.getElementById("dw-streak-pill");
    const coursesVal = document.getElementById("dw-courses-val");
    const solvedVal = document.getElementById("dw-solved-val");
    const hacksVal = document.getElementById("dw-hacks-val");
    const teamsVal = document.getElementById("dw-teams-val");

    const solvedCount = ARENA_PROBLEMS.filter((p) => p.solved).length;
    const spDone = spState.hasGenerated ? spState.modules.filter((m) => m.done).length : 0;
    const savedHacks = Object.keys(oppSavedMap || {}).filter((k) => oppSavedMap[k]).length;
    const contestsJoined = (contestState?.performance?.totalJoined || 0) + (contestState?.performance?.totalCompleted || 0);
    const myTeams = tfListings.filter((x) => x.isMine).length;
    const appliedTeams = Object.values(tfAppliedMap || {}).filter(Boolean).length;
    const realStreak = Number(activityAnalytics.streakDays || 0);

    if (streakPill) {
      streakPill.textContent = `${realStreak} Day Streak 🔥`;
    }
    if (coursesVal) coursesVal.textContent = String(spDone + Number(activityAnalytics.interviewsCompleted || 0));
    if (solvedVal) solvedVal.textContent = String(solvedCount);
    if (hacksVal) hacksVal.textContent = String(savedHacks + contestsJoined);
    if (teamsVal) teamsVal.textContent = String(myTeams + appliedTeams);

    if (hackGrid) {
      const hacks = typeof getActiveHackathons === "function" ? getActiveHackathons().slice(0, 4) : [];
      if (hacks.length === 0) {
        hackGrid.innerHTML = `<div class="dh-card"><p class="dh-meta">No hackathons loaded yet. Click Sync Live Feed in Opportunities.</p></div>`;
      } else {
        const logoStyles = ["dark", "dark", "light", "ms"];
        hackGrid.innerHTML = hacks
          .map((h, idx) => {
            const words = String(h.title || "HK").replace(/[^a-zA-Z0-9 ]/g, "").trim().split(/\s+/).filter(Boolean);
            const logoTxt = words.length >= 2 ? (words[0][0] + words[1][0]).toUpperCase() : (words[0] || "HK").slice(0, 2).toUpperCase();
            const statusCls = /closing|last|upcoming/i.test(h.status || "") ? "amber" : "green";
            return `
              <article class="dh-card" data-dash-hack="${escapeHtmlAttr(h.id)}">
                <div class="dh-top">
                  <span class="dh-logo ${logoStyles[idx % logoStyles.length]}">${escapeHtmlAttr(logoTxt)}</span>
                  <span class="dh-pill ${statusCls}">${escapeHtmlAttr(h.status || "Open")}</span>
                </div>
                <h3 class="dh-title">${escapeHtmlAttr(h.title)}</h3>
                <p class="dh-tags">${escapeHtmlAttr((h.tags || []).slice(0, 2).join(" • ") || h.mode || "Online")}</p>
                <p class="dh-meta">${escapeHtmlAttr(h.timeline || "Registration Open")}</p>
                <p class="dh-prize">${escapeHtmlAttr(h.prize || "Prizes & Certificates")}</p>
                <div class="dh-actions">
                  <button type="button" class="btn-dh-sec" data-dash-opp-id="${escapeHtmlAttr(h.id)}">View Details</button>
                  <button type="button" class="btn-dh-pri" data-dash-tf-hack="${escapeHtmlAttr(h.title)}">Find Teammates</button>
                </div>
              </article>
            `;
          })
          .join("");
        hackGrid.querySelectorAll("[data-dash-opp-id]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const hid = btn.getAttribute("data-dash-opp-id");
            const item = getActiveHackathons().find((x) => x.id === hid);
            if (item && typeof openOppModal === "function") openOppModal(item, true);
            else navigateTo("opportunities");
          });
        });
        hackGrid.querySelectorAll("[data-dash-tf-hack]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const title = btn.getAttribute("data-dash-tf-hack") || "";
            if (typeof openTeamForgeCreate === "function") openTeamForgeCreate(title);
            else navigateTo("teamforge");
          });
        });
      }
    }

    if (probGrid) {
      const featuredIds = [1, 2, 4, 5];
      const probs = featuredIds
        .map((id) => ARENA_PROBLEMS.find((p) => p.id === id))
        .filter(Boolean);
      probGrid.innerHTML = probs
        .map((p) => {
          const diffCls = String(p.difficulty || "Easy").toLowerCase();
          const saved = Boolean(arenaState.stars?.[p.id]);
          return `
            <div class="dp-card">
              <div class="dp-top">
                <h3>${escapeHtmlAttr(p.title.replace(/^\d+\.\s*/, ""))}</h3>
                <span class="dp-diff ${diffCls}">${escapeHtmlAttr(p.difficulty)}</span>
              </div>
              <p>${escapeHtmlAttr((p.topics || []).slice(0, 2).join(" • "))}</p>
              <div class="dp-foot">
                <span>${p.solved ? "Solved ✓" : `Acc: ${escapeHtmlAttr(p.acceptance || "50%")}`}</span>
                <div class="dp-actions">
                  <button type="button" class="dp-save-btn${saved ? " saved" : ""}" data-save-problem="${p.id}" title="Save problem">${saved ? "&#9733; Saved" : "&#9734; Save"}</button>
                  <button type="button" class="btn-dp-solve" data-open-problem="${p.id}">Solve Now</button>
                </div>
              </div>
            </div>
          `;
        })
        .join("");

      probGrid.querySelectorAll("[data-save-problem]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const pid = Number(btn.getAttribute("data-save-problem"));
          const prob = ARENA_PROBLEMS.find((x) => x.id === pid);
          toggleArenaStar(pid, prob ? prob.title : "Problem");
        });
      });
      probGrid.querySelectorAll("[data-open-problem]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const pid = Number(btn.getAttribute("data-open-problem"));
          showView("arena");
          if (typeof openProblemInIDE === "function") openProblemInIDE(pid);
        });
      });
    }

    if (teamGrid) {
      const topTeams = tfListings.filter((t) => !t.isMine && !isTfJoined(t)).slice(0, 3);
      if (topTeams.length === 0) {
        teamGrid.innerHTML = `<div class="dt-card"><p class="dt-need">No open squads from other builders yet. Manage yours in TeamForge → Your Listings!</p></div>`;
      } else {
        teamGrid.innerHTML = topTeams
          .map((t) => {
            const applied = Boolean(tfAppliedMap[t.id]);
            const badgeText = t.isMine ? "Your Squad" : applied ? "Applied ✓" : "Open";
            const badgeCls = t.isMine ? "dark" : applied ? "green" : "rose";
            return `
              <div class="dt-card">
                <div class="dt-top">
                  <h3>${escapeHtmlAttr(t.project)}</h3>
                  <span class="dt-badge ${badgeCls}">${badgeText}</span>
                </div>
                <p class="dt-stack">${escapeHtmlAttr((t.skills || []).slice(0, 3).join(" • "))}</p>
                <p class="dt-need">Need: ${escapeHtmlAttr((t.neededRoles || []).slice(0, 2).join(", "))}</p>
                <div class="dt-foot">
                  <span class="dt-apps">${t.currentMembers}/${t.maxMembers} members • ${t.applicants || 0} requests</span>
                  <button type="button" class="btn-dt-apply" data-dash-team-id="${escapeHtmlAttr(t.id)}">${t.isMine ? "Manage" : applied ? "Applied ✓" : "View & Apply"}</button>
                </div>
              </div>
            `;
          })
          .join("");
        teamGrid.querySelectorAll("[data-dash-team-id]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const tid = btn.getAttribute("data-dash-team-id");
            const item = tfListings.find((x) => x.id === tid);
            if (!item) return navigateTo("teamforge");
            showView("teamforge");
            if (!item.isMine && !tfAppliedMap[item.id] && typeof openTfJoinModal === "function") {
              openTfJoinModal(item);
            }
          });
        });
      }
    }

    if (deadlinesEl) {
      const items = [];
      const upcomingContests = (contestState?.contests || [])
        .filter((c) => c.status === "upcoming" || c.status === "live")
        .slice(0, 2);
      upcomingContests.forEach((c) => {
        const diffMs = Math.max(0, Number(c.startTimeMs || 0) - Date.now());
        const days = Math.ceil(diffMs / (24 * 60 * 60 * 1000));
        items.push({
          title: c.name,
          sub: new Date(c.startTimeMs).toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" }),
          pill: c.status === "live" ? "Live Now" : days <= 1 ? "Tomorrow" : `${days}d left`,
          cls: c.status === "live" || days <= 2 ? "red" : "green",
          nav: "arena-contests",
        });
      });
      const hacks = typeof getActiveHackathons === "function" ? getActiveHackathons().slice(0, 2) : [];
      hacks.forEach((h) => {
        items.push({
          title: h.title,
          sub: h.timeline || h.mode || "Online",
          pill: h.status || "Open",
          cls: /closing/i.test(h.status || "") ? "orange" : "green",
          nav: "opportunities",
        });
      });
      deadlinesEl.innerHTML = items.length
        ? items
            .map(
              (d) => `
                <div class="dl-row" style="cursor:pointer;" data-dl-nav="${d.nav}">
                  <div>
                    <strong>${escapeHtmlAttr(d.title)}</strong>
                    <span>${escapeHtmlAttr(d.sub)}</span>
                  </div>
                  <span class="dl-pill ${d.cls}">${escapeHtmlAttr(d.pill)}</span>
                </div>
              `
            )
            .join("")
        : `<div class="dl-row"><div><strong>No upcoming deadlines tracked</strong><span>Check Opportunities or Contests</span></div></div>`;
      deadlinesEl.querySelectorAll("[data-dl-nav]").forEach((row) => {
        row.addEventListener("click", () => navigateTo(row.getAttribute("data-dl-nav")));
      });
    }
  }

  // ==================== MY PROGRESS, SAVED, NOTIFICATIONS, SETTINGS & PROFILE ====================
  const SAVED_OPP_KEY = "devprep_saved_opp_v1";
  const NOTIFS_KEY = "devprep_notifications_v1";
  const SETTINGS_KEY = "devprep_settings_v1";
  const PROFILE_KEY = "devprep_profile_v1";

  let oppSavedMap = (() => {
    try {
      const s = JSON.parse(localStorage.getItem(SAVED_OPP_KEY) || "null");
      if (s && typeof s === "object") return s;
    } catch (_) {}
    return {};
  })();

  let notifList = (() => {
    try {
      const n = JSON.parse(localStorage.getItem(NOTIFS_KEY) || "null");
      if (Array.isArray(n)) return n;
    } catch (_) {}
    return [];
  })();

  let appSettings = (() => {
    try {
      const s = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
      if (s && typeof s === "object") return s;
    } catch (_) {}
    return {
      defaultLang: "javascript",
      fontSize: "13.5px",
      alertHack: true,
      alertTeam: true,
      publicProfile: true,
    };
  })();

  let userProfile = (() => {
    try {
      const p = JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
      if (p && typeof p === "object") return p;
    } catch (_) {}
    return {
      name: "Developer",
      sub: "",
      email: "",
      track: "",
      skills: "",
      github: "",
      xUrl: "",
      linkedin: "",
      portfolio: "",
      bio: "",
      avatarUrl: "",
      authProvider: "email",
      codingPlatforms: [],
    };
  })();

  function saveOppBookmarks() {
    try {
      localStorage.setItem(SAVED_OPP_KEY, JSON.stringify(oppSavedMap));
    } catch (_) {}
  }

  function toggleSavedOpportunity(key, title) {
    oppSavedMap[key] = !oppSavedMap[key];
    if (!oppSavedMap[key]) delete oppSavedMap[key];
    saveOppBookmarks();
    updateSavedBadge();
    if (authToken) {
      apiRequest("/api/saved/toggle", { method: "POST", body: { key } });
    }
    showToast(oppSavedMap[key] ? `Saved "${title}" to bookmarks ★` : `Removed "${title}" from Saved`);
  }

  function updateSavedBadge() {
    const badge = document.getElementById("dash-saved-count");
    if (!badge) return;
    const probCount = Object.values(arenaState.stars || {}).filter(Boolean).length;
    const oppCount = Object.values(oppSavedMap || {}).filter(Boolean).length;
    badge.textContent = String(probCount + oppCount);
  }

  // Hook into Coding Arena Star button so Saved counter stays synced
  if (arenaStarBtn) {
    arenaStarBtn.addEventListener("click", () => {
      setTimeout(updateSavedBadge, 0);
    });
  }

  // 1. MY PROGRESS PANEL
  const progKpiGrid = document.getElementById("prog-kpi-grid");
  const progTopicBars = document.getElementById("prog-topic-bars");
  const progWeekChart = document.getElementById("prog-week-chart");
  const progRoadmapSummary = document.getElementById("prog-roadmap-summary");

  function renderProgressPanel() {
    const solvedProbs = ARENA_PROBLEMS.filter((p) => p.solved);
    const totalProbs = ARENA_PROBLEMS.length || 100;
    const myTeams = tfListings.filter((x) => x.isMine).length;
    const appliedTeams = Object.values(tfAppliedMap || {}).filter(Boolean).length;
    const savedTotal =
      Object.values(arenaState.stars || {}).filter(Boolean).length +
      Object.values(oppSavedMap || {}).filter(Boolean).length;

    const realStreak = Number(activityAnalytics.streakDays || 0);
    const totalActions = Number(activityAnalytics.totalActionsLast7Days || 0);
    const mocksCompleted = Number(activityAnalytics.interviewsCompleted || 0);
    const pgSolved = Array.isArray(pgState?.solvedChallengeIds) ? pgState.solvedChallengeIds.length : 0;

    if (progKpiGrid) {
      progKpiGrid.innerHTML = `
        <div class="prog-kpi-card">
          <span>Problems Solved</span>
          <strong>${solvedProbs.length} / ${totalProbs}</strong>
          <small>${Math.round((solvedProbs.length / totalProbs) * 100)}% Arena Mastery • ${pgSolved} Playground</small>
        </div>
        <div class="prog-kpi-card">
          <span>Active Coding Streak</span>
          <strong>${realStreak} ${realStreak === 1 ? "Day" : "Days"}</strong>
          <small>${totalActions} logged actions in last 7 days</small>
        </div>
        <div class="prog-kpi-card">
          <span>Teams &amp; Interviews</span>
          <strong>${myTeams + appliedTeams} / ${mocksCompleted}</strong>
          <small>${myTeams} Created • ${appliedTeams} Joined • ${mocksCompleted} Mocks</small>
        </div>
        <div class="prog-kpi-card">
          <span>Saved Bookmarks</span>
          <strong>${savedTotal}</strong>
          <small>Problems, Hackathons & Jobs</small>
        </div>
      `;
    }

    if (progTopicBars) {
      const topics = ["Array", "String", "Hash Table", "Two Pointers", "Tree", "Graph", "DP"];
      progTopicBars.innerHTML = topics
        .map((topic) => {
          const allT = ARENA_PROBLEMS.filter((p) => p.topics.includes(topic));
          const doneT = allT.filter((p) => p.solved).length;
          const pct = Math.max(doneT ? Math.round((doneT / Math.max(1, allT.length)) * 100) : 0, doneT ? 8 : 0);
          return `
            <div class="prog-bar-row">
              <div class="prog-bar-meta">
                <span>${topic}</span>
                <span>${doneT} / ${allT.length} Solved</span>
              </div>
              <div class="prog-bar-bg">
                <div class="prog-bar-fill" style="width:${pct}%"></div>
              </div>
            </div>
          `;
        })
        .join("");
    }

    if (progWeekChart) {
      const days =
        Array.isArray(activityAnalytics.weeklyCounts) && activityAnalytics.weeklyCounts.length === 7
          ? activityAnalytics.weeklyCounts
          : [
              { d: "Mon", val: 0 },
              { d: "Tue", val: 0 },
              { d: "Wed", val: 0 },
              { d: "Thu", val: 0 },
              { d: "Fri", val: 0 },
              { d: "Sat", val: 0 },
              { d: "Sun", val: 0 },
            ];
      const maxV = Math.max(...days.map((x) => x.val), 1);
      progWeekChart.innerHTML = days
        .map(
          (x) => `
          <div class="prog-day-col" title="${x.val} logged activities${x.date ? ` on ${x.date}` : ""}">
            <div class="prog-day-bar" style="height:${x.val > 0 ? Math.max(10, Math.round((x.val / maxV) * 100)) : 4}%"></div>
            <span>${x.d} (${x.val})</span>
          </div>
        `
        )
        .join("");
    }

    if (progRoadmapSummary) {
      const spDone = spState.hasGenerated ? spState.modules.filter((m) => m.done).length : 0;
      const spTotal = spState.hasGenerated ? spState.modules.length : 0;
      progRoadmapSummary.innerHTML = `
        <div>
          <strong style="font-size:13.5px;">${spState.hasGenerated ? spState.activeTopicTitle : "SkillPath AI Learning Track"}</strong>
          <div style="font-size:12px;color:#64748b;">${
            spState.hasGenerated ? `${spDone}/${spTotal} modules completed (${spState.level})` : "Chat with SkillPath AI to design your custom roadmap"
          }</div>
        </div>
        <button type="button" class="btn-opp-pri" id="prog-open-sp" style="flex:0 0 auto;padding:7px 14px;">Open SkillPath AI &rarr;</button>
      `;
      const spBtn = document.getElementById("prog-open-sp");
      if (spBtn) spBtn.addEventListener("click", () => navigateTo("skillpath"));
    }
  }

  // 2. SAVED BOOKMARKS PANEL
  let savedFilter = "all";
  const savedFilterPills = document.getElementById("saved-filter-pills");
  const savedCountLabel = document.getElementById("saved-count-label");
  const savedItemsGrid = document.getElementById("saved-items-grid");

  function renderSavedPanel() {
    updateSavedBadge();
    if (!savedItemsGrid) return;

    const entries = [];
    ARENA_PROBLEMS.forEach((p) => {
      if (arenaState.stars && arenaState.stars[p.id]) {
        entries.push({
          kind: "problem",
          badge: `${p.difficulty} • Coding Arena`,
          title: p.title,
          desc: `Topics: ${p.topics.join(", ")} • Acceptance: ${p.acceptance}`,
          id: p.id,
        });
      }
    });
    getActiveHackathons().forEach((h) => {
      if (oppSavedMap[`hack:${h.id}`]) {
        entries.push({
          kind: "hackathon",
          badge: `${h.organizer} • ${h.prize}`,
          title: h.title,
          desc: `${h.timeline} • ${h.summary}`,
          key: `hack:${h.id}`,
          url: h.url,
        });
      }
    });
    getActiveJobs().forEach((j) => {
      if (oppSavedMap[`job:${j.id}`]) {
        entries.push({
          kind: "job",
          badge: `${j.company} • ${j.type}`,
          title: j.title,
          desc: `${j.location} • ${j.compensation}`,
          key: `job:${j.id}`,
          url: j.url,
        });
      }
    });

    const filtered = entries.filter((e) => savedFilter === "all" || e.kind === savedFilter);
    if (savedCountLabel) savedCountLabel.textContent = `${filtered.length} Saved ${filtered.length === 1 ? "Item" : "Items"}`;

    savedItemsGrid.innerHTML = "";
    if (filtered.length === 0) {
      savedItemsGrid.innerHTML = `
        <div class="dash-widget" style="grid-column:1/-1;align-items:center;text-align:center;padding:30px;">
          <h3 style="margin-bottom:6px;">No Saved Items Yet</h3>
          <p style="margin-bottom:14px;">Star problems in Coding Arena or click ☆ on any Hackathon / Job in Opportunities to save them here.</p>
          <button type="button" class="btn-opp-pri" id="saved-browse-opp" style="display:inline-flex;flex:0 0 auto;width:fit-content;padding:9px 18px;">Explore Opportunities &rarr;</button>
        </div>
      `;
      const br = document.getElementById("saved-browse-opp");
      if (br) br.addEventListener("click", () => navigateTo("opportunities"));
      return;
    }

    filtered.forEach((item) => {
      const card = document.createElement("article");
      card.className = "opp-card-rich";
      card.innerHTML = `
        <div class="opp-card-top">
          <span class="tf-hack-banner">${item.badge}</span>
          <span class="opp-status-pill">${item.kind === "problem" ? "Problem" : item.kind === "hackathon" ? "Hackathon" : "Job"}</span>
        </div>
        <h3>${item.title}</h3>
        <p class="opp-card-desc">${item.desc}</p>
        <div class="opp-card-actions">
          <button type="button" class="btn-opp-sec saved-rem-btn">Remove</button>
          ${
            item.kind === "problem"
              ? `<button type="button" class="btn-opp-pri saved-open-btn">Solve in IDE &rarr;</button>`
              : `<a href="${item.url}" target="_blank" rel="noopener noreferrer" class="btn-opp-pri">Open Link &#8599;</a>`
          }
        </div>
      `;
      const remBtn = card.querySelector(".saved-rem-btn");
      if (remBtn) {
        remBtn.addEventListener("click", () => {
          if (item.kind === "problem") {
            if (arenaState.stars[item.id]) toggleArenaStar(item.id, item.title);
          } else {
            delete oppSavedMap[item.key];
            saveOppBookmarks();
            if (authToken) {
              apiRequest("/api/saved/toggle", { method: "POST", body: { key: item.key } });
            }
            renderOpportunities();
            updateSavedBadge();
            showToast("Removed from Saved");
          }
          renderSavedPanel();
        });
      }
      const openBtn = card.querySelector(".saved-open-btn");
      if (openBtn) {
        openBtn.addEventListener("click", () => {
          navigateTo("arena");
          openProblemInIDE(item.id);
        });
      }
      savedItemsGrid.appendChild(card);
    });
  }

  if (savedFilterPills) {
    savedFilterPills.querySelectorAll("[data-saved-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        savedFilterPills.querySelectorAll("[data-saved-filter]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        savedFilter = btn.getAttribute("data-saved-filter") || "all";
        renderSavedPanel();
      });
    });
  }

  // 3. NOTIFICATIONS PANEL
  let notifFilter = "all";
  const dashNotifCount = document.getElementById("dash-notif-count");
  const dashTopDot = document.getElementById("dash-top-dot");
  const notifFilterPills = document.getElementById("notif-filter-pills");
  const notifMarkAllBtn = document.getElementById("notif-mark-all-btn");
  const notifListWrap = document.getElementById("notif-list-wrap");

  function saveNotifs() {
    try {
      localStorage.setItem(NOTIFS_KEY, JSON.stringify(notifList));
    } catch (_) {}
  }

  function updateNotifBadges() {
    const unread = notifList.filter((n) => n.unread).length;
    if (dashNotifCount) {
      dashNotifCount.textContent = String(unread);
      dashNotifCount.classList.toggle("hidden", unread === 0);
    }
    if (dashTopDot) {
      dashTopDot.classList.toggle("hidden", unread === 0);
    }
  }

  function renderNotificationsPanel() {
    updateNotifBadges();
    if (!notifListWrap) return;

    const filtered = notifList.filter((n) => {
      if (notifFilter === "unread") return n.unread;
      if (notifFilter === "hackathon") return n.type === "hackathon";
      if (notifFilter === "team") return n.type === "team";
      return true;
    });

    notifListWrap.innerHTML = "";
    if (filtered.length === 0) {
      notifListWrap.innerHTML = `<div class="dash-widget" style="text-align:center;padding:28px;">You're all caught up! No notifications in this filter.</div>`;
      return;
    }

    filtered.forEach((n) => {
      const row = document.createElement("div");
      row.className = `notif-card${n.unread ? " unread" : ""}`;
      row.innerHTML = `
        <div class="notif-main">
          <h4>${n.title}</h4>
          <p>${n.desc}</p>
          <span class="notif-time">${n.time} ${n.unread ? "• Unread" : "• Read"}</span>
        </div>
        <div class="notif-actions">
          ${n.unread ? `<button type="button" class="btn-opp-sec notif-read-btn" style="padding:7px 12px;">Mark Read</button>` : ""}
          <button type="button" class="btn-opp-pri notif-go-btn" style="padding:7px 12px;">Open &rarr;</button>
          <button type="button" class="btn-opp-sec notif-del-btn" style="padding:7px 10px;" title="Delete">&times;</button>
        </div>
      `;
      const dBtn = row.querySelector(".notif-del-btn");
      if (dBtn) {
        dBtn.addEventListener("click", () => {
          notifList = notifList.filter((x) => x.id !== n.id);
          saveNotifs();
          if (authToken) {
            apiRequest(`/api/notifications/${encodeURIComponent(n.id)}`, { method: "DELETE" });
          }
          renderNotificationsPanel();
        });
      }
      const rBtn = row.querySelector(".notif-read-btn");
      if (rBtn) {
        rBtn.addEventListener("click", () => {
          n.unread = false;
          saveNotifs();
          if (authToken) {
            apiRequest(`/api/notifications/${encodeURIComponent(n.id)}/read`, { method: "PATCH" });
          }
          renderNotificationsPanel();
        });
      }
      const gBtn = row.querySelector(".notif-go-btn");
      if (gBtn) {
        gBtn.addEventListener("click", () => {
          n.unread = false;
          saveNotifs();
          if (authToken) {
            apiRequest(`/api/notifications/${encodeURIComponent(n.id)}/read`, { method: "PATCH" });
          }
          updateNotifBadges();
          navigateTo(n.nav || "dashboard");
        });
      }
      notifListWrap.appendChild(row);
    });
  }

  if (notifFilterPills) {
    notifFilterPills.querySelectorAll("[data-notif-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        notifFilterPills.querySelectorAll("[data-notif-filter]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        notifFilter = btn.getAttribute("data-notif-filter") || "all";
        renderNotificationsPanel();
      });
    });
  }

  if (notifMarkAllBtn) {
    notifMarkAllBtn.addEventListener("click", () => {
      notifList.forEach((n) => (n.unread = false));
      saveNotifs();
      if (authToken) {
        apiRequest("/api/notifications/read-all", { method: "POST" });
      }
      renderNotificationsPanel();
      showToast("All notifications marked as read ✓");
    });
  }

  const notifClearAllBtn = document.getElementById("notif-clear-all-btn");
  if (notifClearAllBtn) {
    notifClearAllBtn.addEventListener("click", () => {
      notifList = [];
      saveNotifs();
      if (authToken) {
        apiRequest("/api/notifications", { method: "DELETE" });
      }
      renderNotificationsPanel();
      showToast("All notifications cleared.");
    });
  }

  // 4. SETTINGS PANEL
  const setDarkToggle = document.getElementById("set-dark-toggle");
  const setDefaultLang = document.getElementById("set-default-lang");
  const setFontSize = document.getElementById("set-font-size");
  const setAlertHack = document.getElementById("set-alert-hack");
  const setAlertTeam = document.getElementById("set-alert-team");
  const setPublicProfile = document.getElementById("set-public-profile");
  const setResetBtn = document.getElementById("set-reset-btn");
  const setSaveBtn = document.getElementById("set-save-btn");

  function applySettingsToWorkspace() {
    if (typeof appSettings.darkMode === "boolean") {
      applyDarkMode(appSettings.darkMode, false);
    }
    const fs = appSettings.fontSize || "13.5px";
    if (arenaCodeEditor) {
      arenaCodeEditor.style.fontSize = fs;
    }
    if (arenaLineNumbers) {
      arenaLineNumbers.style.fontSize = fs;
    }
    if (appSettings.defaultLang) {
      arenaState.activeLang = appSettings.defaultLang;
      if (arenaLangSelect) arenaLangSelect.value = appSettings.defaultLang;
    }
  }

  function persistQuickSetting() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(appSettings));
    } catch (_) {}
    if (authToken) {
      apiRequest("/api/settings", { method: "PUT", body: appSettings });
    }
  }

  if (setFontSize) {
    setFontSize.addEventListener("change", (e) => {
      appSettings.fontSize = e.target.value || "13.5px";
      applySettingsToWorkspace();
      persistQuickSetting();
      showToast(`Editor font size updated to ${appSettings.fontSize} ✓`);
    });
  }

  if (setDefaultLang) {
    setDefaultLang.addEventListener("change", (e) => {
      appSettings.defaultLang = e.target.value || "javascript";
      applySettingsToWorkspace();
      persistQuickSetting();
      showToast(`Default IDE language set to ${appSettings.defaultLang} ✓`);
    });
  }

  const setTfRecOptIn = document.getElementById("set-tf-rec-optin");
  const setTfShowEmail = document.getElementById("set-tf-show-email");
  const profRecStatusPill = document.getElementById("prof-rec-status-pill");
  const profTfRecOptIn = document.getElementById("prof-tf-rec-optin");
  const profTfShowEmail = document.getElementById("prof-tf-show-email");
  const profTfPrefRoles = document.getElementById("prof-tf-pref-roles");

  function syncSettingsPanel() {
    if (setDarkToggle) setDarkToggle.checked = document.body.classList.contains("dark-mode");
    if (setDefaultLang) setDefaultLang.value = appSettings.defaultLang || "javascript";
    if (setFontSize) setFontSize.value = appSettings.fontSize || "13.5px";
    if (setAlertHack) setAlertHack.checked = appSettings.alertHack !== false;
    if (setAlertTeam) setAlertTeam.checked = appSettings.alertTeam !== false;
    if (setPublicProfile) setPublicProfile.checked = appSettings.publicProfile !== false;
    if (setTfRecOptIn) setTfRecOptIn.checked = Boolean(appSettings.teamforgeRecommendOptIn);
    if (setTfShowEmail) setTfShowEmail.checked = Boolean(appSettings.teamforgeShowEmailOnRecommend);
  }

  if (setDarkToggle) {
    setDarkToggle.addEventListener("change", (e) => {
      applyDarkMode(Boolean(e.target.checked));
    });
  }

  if (setSaveBtn) {
    setSaveBtn.addEventListener("click", async () => {
      appSettings = {
        ...appSettings,
        darkMode: document.body.classList.contains("dark-mode"),
        defaultLang: setDefaultLang?.value || "javascript",
        fontSize: setFontSize?.value || "13.5px",
        alertHack: Boolean(setAlertHack?.checked),
        alertTeam: Boolean(setAlertTeam?.checked),
        publicProfile: Boolean(setPublicProfile?.checked),
        teamforgeRecommendOptIn: Boolean(setTfRecOptIn?.checked),
        teamforgeShowEmailOnRecommend: Boolean(setTfShowEmail?.checked),
      };
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(appSettings));
      } catch (_) {}
      if (authToken) {
        await apiRequest("/api/settings", { method: "PUT", body: appSettings });
      }
      applySettingsToWorkspace();
      renderProfilePanel();
      showToast("Settings saved ✓");
    });
  }

  const setCurrPass = document.getElementById("set-curr-pass");
  const setNewPass = document.getElementById("set-new-pass");
  const setPassBtn = document.getElementById("set-pass-btn");
  const setPassStatus = document.getElementById("set-pass-status");

  if (setPassBtn) {
    setPassBtn.addEventListener("click", async () => {
      if (!authToken) {
        showToast("Please sign in first to update your password.");
        return;
      }
      const currentPassword = setCurrPass?.value || "";
      const newPassword = setNewPass?.value || "";
      if (newPassword.length < 4) {
        showToast("New password must be at least 4 characters.");
        return;
      }
      setPassBtn.disabled = true;
      const res = await apiRequest("/api/auth/change-password", {
        method: "POST",
        body: { currentPassword, newPassword },
      });
      setPassBtn.disabled = false;
      if (res.ok) {
        if (setCurrPass) setCurrPass.value = "";
        if (setNewPass) setNewPass.value = "";
        if (setPassStatus) setPassStatus.textContent = "Password updated ✓ You can sign in using email + your new password.";
        showToast("Password updated ✓");
      } else {
        const errTxt = res.data?.error || "Could not update password.";
        if (setPassStatus) setPassStatus.textContent = errTxt;
        showToast(errTxt);
      }
    });
  }

  if (setResetBtn) {
    setResetBtn.addEventListener("click", async () => {
      if (!confirm("Reset your saved bookmarks, preferences, notifications & SkillPath roadmap back to defaults?")) {
        return;
      }
      localStorage.removeItem(TF_STORAGE_KEY);
      localStorage.removeItem(TF_APPLIED_KEY);
      localStorage.removeItem(SAVED_OPP_KEY);
      localStorage.removeItem(NOTIFS_KEY);
      localStorage.removeItem(SETTINGS_KEY);
      localStorage.removeItem(ARENA_STARS_KEY);
      if (authToken) {
        const res = await apiRequest("/api/account/reset", { method: "POST", body: {} });
        if (res.ok && res.data?.bootstrap) {
          applyBootstrapData(res.data.bootstrap);
          showToast("Account preferences and bookmarks reset ✓");
          return;
        }
      }
      showToast("Saved browser data cleared. Refreshing defaults...");
      setTimeout(() => location.reload(), 650);
    });
  }

  // 5. PROFILE PANEL
  const profCardAvatar = document.getElementById("prof-card-avatar");
  const profCardName = document.getElementById("prof-card-name");
  const profCardSub = document.getElementById("prof-card-sub");
  const profCardEmail = document.getElementById("prof-card-email");
  const profCardBio = document.getElementById("prof-card-bio");
  const profCardSkills = document.getElementById("prof-card-skills");
  const profCardStats = document.getElementById("prof-card-stats");
  const profCardLinks = document.getElementById("prof-card-links");
  const profCardPlatforms = document.getElementById("prof-card-platforms");
  const profSummaryCard = document.getElementById("prof-summary-card");
  const profEditCard = document.getElementById("prof-edit-card");
  const profOpenEditBtn = document.getElementById("prof-open-edit-btn");
  const profCloseEditBtn = document.getElementById("prof-close-edit-btn");
  const profCancelEditBtn = document.getElementById("prof-cancel-edit-btn");
  const profEditForm = document.getElementById("prof-edit-form");
  const profInName = document.getElementById("prof-in-name");
  const profInSub = document.getElementById("prof-in-sub");
  const profInEmail = document.getElementById("prof-in-email");
  const profInTrack = document.getElementById("prof-in-track");
  const profInSkills = document.getElementById("prof-in-skills");
  const profInGithub = document.getElementById("prof-in-github");
  const profInX = document.getElementById("prof-in-x");
  const profInLinkedin = document.getElementById("prof-in-linkedin");
  const profInPortfolio = document.getElementById("prof-in-portfolio");
  const profInBio = document.getElementById("prof-in-bio");
  const profPlatName = document.getElementById("prof-plat-name");
  const profPlatCustom = document.getElementById("prof-plat-custom");
  const profPlatHandle = document.getElementById("prof-plat-handle");
  const profPlatUrl = document.getElementById("prof-plat-url");
  const profPlatAddBtn = document.getElementById("prof-plat-add-btn");

  function syncProfileHeader() {
    const dashSidebarSub = document.getElementById("dash-sidebar-sub");
    if (state.user && userProfile.name) {
      state.user.name = userProfile.name;
    }
    if (dashSidebarSub && userProfile.sub) dashSidebarSub.textContent = userProfile.sub;
    syncDashboardUser();
  }

  function renderProfilePanel() {
    const activeName = (state.user && state.user.name) || userProfile.name || "Developer";
    const activeEmail = (state.user && state.user.email) || userProfile.email || "";
    const initials =
      activeName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0].toUpperCase())
        .join("") || "D";

    renderAvatarSlot(profCardAvatar, initials, userProfile.avatarUrl || "");
    if (profCardName) profCardName.textContent = activeName;
    if (profCardSub) profCardSub.textContent = userProfile.sub || "Add your college / role in Edit Profile";
    if (profCardEmail) profCardEmail.textContent = activeEmail;
    if (profCardBio) profCardBio.textContent = userProfile.bio || "Click Edit Profile to write your developer bio, target track, and links.";

    if (profCardSkills) {
      const skills = (userProfile.skills || "").split(",").map((s) => s.trim()).filter(Boolean);
      profCardSkills.innerHTML = skills.length
        ? skills.map((s) => `<span>${escapeHtmlAttr(s)}</span>`).join("")
        : `<span style="color:#64748b;">No skills added yet</span>`;
    }

    if (profCardStats) {
      const solved = ARENA_PROBLEMS.filter((p) => p.solved).length;
      const myTeams = tfListings.filter((x) => x.isMine).length;
      profCardStats.innerHTML = `
        <div class="opp-spec-item"><span>DSA Solved</span><strong>${solved} / ${ARENA_PROBLEMS.length}</strong></div>
        <div class="opp-spec-item"><span>Goal Track</span><strong>${escapeHtmlAttr(userProfile.track || "Not set")}</strong></div>
        <div class="opp-spec-item"><span>Your Teams</span><strong>${myTeams} Active</strong></div>
        <div class="opp-spec-item"><span>Profile Mode</span><strong>${appSettings.publicProfile ? "Public" : "Private"}</strong></div>
      `;
    }

    if (profCardLinks) {
      const linksHtml = `
        ${userProfile.github ? `<a href="${escapeHtmlAttr(userProfile.github)}" target="_blank" rel="noopener noreferrer" class="btn-opp-sec" style="flex:0 0 auto;">GitHub &#8599;</a>` : ""}
        ${userProfile.xUrl ? `<a href="${escapeHtmlAttr(userProfile.xUrl)}" target="_blank" rel="noopener noreferrer" class="btn-opp-sec" style="flex:0 0 auto;">X (Twitter) &#8599;</a>` : ""}
        ${userProfile.linkedin ? `<a href="${escapeHtmlAttr(userProfile.linkedin)}" target="_blank" rel="noopener noreferrer" class="btn-opp-sec" style="flex:0 0 auto;">LinkedIn &#8599;</a>` : ""}
        ${userProfile.portfolio ? `<a href="${escapeHtmlAttr(userProfile.portfolio)}" target="_blank" rel="noopener noreferrer" class="btn-opp-pri" style="flex:0 0 auto;">Portfolio &#8599;</a>` : ""}
      `.trim();
      profCardLinks.innerHTML = linksHtml || `<span style="font-size:12px;color:#64748b;">Add your GitHub, LinkedIn, X, or Portfolio URLs via Edit Profile.</span>`;
    }

    if (profCardPlatforms) {
      const platforms = Array.isArray(userProfile.codingPlatforms) ? userProfile.codingPlatforms : [];
      profCardPlatforms.innerHTML = "";
      if (platforms.length === 0) {
        profCardPlatforms.innerHTML = `<span style="font-size:12px;color:#64748b;">No coding platforms added yet. Add yours using the form on the right!</span>`;
      } else {
        platforms.forEach((plat, idx) => {
          const row = document.createElement("div");
          row.className = "prof-plat-row";
          row.innerHTML = `
            <div class="prof-plat-meta">
              <strong>${plat.name}</strong>
              <span>${plat.handle || "Active Coder"}</span>
            </div>
            <div class="prof-plat-acts">
              ${plat.url ? `<a href="${plat.url}" target="_blank" rel="noopener noreferrer" class="btn-opp-sec" style="flex:0 0 auto;padding:5px 10px;">Profile &#8599;</a>` : ""}
              <button type="button" class="prof-plat-del" title="Remove platform">&times;</button>
            </div>
          `;
          const delBtn = row.querySelector(".prof-plat-del");
          if (delBtn) {
            delBtn.addEventListener("click", () => {
              userProfile.codingPlatforms.splice(idx, 1);
              try {
                localStorage.setItem(PROFILE_KEY, JSON.stringify(userProfile));
              } catch (_) {}
              persistProfileToServer();
              renderProfilePanel();
              showToast(`Removed ${plat.name}`);
            });
          }
          profCardPlatforms.appendChild(row);
        });
      }
    }

    if (profInName) profInName.value = activeName;
    if (profInSub) profInSub.value = userProfile.sub || "";
    if (profInEmail) profInEmail.value = activeEmail;
    if (profInTrack) profInTrack.value = userProfile.track || "";
    if (profInSkills) profInSkills.value = userProfile.skills || "";
    if (profInGithub) profInGithub.value = userProfile.github || "";
    if (profInX) profInX.value = userProfile.xUrl || "";
    if (profInLinkedin) profInLinkedin.value = userProfile.linkedin || "";
    if (profInPortfolio) profInPortfolio.value = userProfile.portfolio || "";
    if (profInBio) profInBio.value = userProfile.bio || "";
    if (profTfRecOptIn) profTfRecOptIn.checked = Boolean(appSettings.teamforgeRecommendOptIn);
    if (profTfShowEmail) profTfShowEmail.checked = Boolean(appSettings.teamforgeShowEmailOnRecommend);
    if (profTfPrefRoles) profTfPrefRoles.value = appSettings.teamforgePreferredRoles || "";
    if (profRecStatusPill) {
      const isOptedIn = Boolean(appSettings.teamforgeRecommendOptIn) && appSettings.publicProfile !== false;
      profRecStatusPill.classList.toggle("on", isOptedIn);
      profRecStatusPill.textContent = isOptedIn
        ? "Discoverable on TeamForge ✓"
        : "Hidden from TeamForge Recommendations";
    }
  }

  function setProfileEditMode(isEditing) {
    if (profSummaryCard) profSummaryCard.classList.toggle("hidden", isEditing);
    if (profEditCard) profEditCard.classList.toggle("hidden", !isEditing);
  }

  if (profOpenEditBtn) {
    profOpenEditBtn.addEventListener("click", () => {
      renderProfilePanel();
      setProfileEditMode(true);
    });
  }
  if (profCloseEditBtn) profCloseEditBtn.addEventListener("click", () => setProfileEditMode(false));
  if (profCancelEditBtn) profCancelEditBtn.addEventListener("click", () => setProfileEditMode(false));

  if (profPlatName && profPlatCustom) {
    profPlatName.addEventListener("change", () => {
      profPlatCustom.classList.toggle("hidden", profPlatName.value !== "Custom");
    });
  }

  async function persistProfileToServer() {
    if (!authToken) return;
    await apiRequest("/api/profile", { method: "PUT", body: userProfile });
  }

  if (profPlatAddBtn) {
    profPlatAddBtn.addEventListener("click", () => {
      const selected = profPlatName?.value || "LeetCode";
      const finalName = selected === "Custom" ? profPlatCustom?.value.trim() || "Coding Platform" : selected;
      const handle = profPlatHandle?.value.trim() || "Active Profile";
      const url = profPlatUrl?.value.trim() || "";
      if (!url && !handle) {
        showToast("Enter your username/stats or platform URL first.");
        return;
      }
      if (!Array.isArray(userProfile.codingPlatforms)) userProfile.codingPlatforms = [];
      userProfile.codingPlatforms.push({ name: finalName, handle, url });
      try {
        localStorage.setItem(PROFILE_KEY, JSON.stringify(userProfile));
      } catch (_) {}
      persistProfileToServer();
      if (profPlatHandle) profPlatHandle.value = "";
      if (profPlatUrl) profPlatUrl.value = "";
      if (profPlatCustom) profPlatCustom.value = "";
      renderProfilePanel();
      showToast(`Added ${finalName} to your profile ✓`);
    });
  }

  if (profEditForm) {
    profEditForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      userProfile = {
        ...userProfile,
        name: profInName?.value.trim() || "Developer",
        sub: profInSub?.value.trim() || "",
        email: profInEmail?.value.trim() || "",
        track: profInTrack?.value.trim() || "",
        skills: profInSkills?.value.trim() || "",
        github: profInGithub?.value.trim() || "",
        xUrl: profInX?.value.trim() || "",
        linkedin: profInLinkedin?.value.trim() || "",
        portfolio: profInPortfolio?.value.trim() || "",
        bio: profInBio?.value.trim() || "",
        codingPlatforms: Array.isArray(userProfile.codingPlatforms) ? userProfile.codingPlatforms : [],
      };
      try {
        localStorage.setItem(PROFILE_KEY, JSON.stringify(userProfile));
      } catch (_) {}
      await persistProfileToServer();
      appSettings.teamforgeRecommendOptIn = Boolean(profTfRecOptIn?.checked);
      appSettings.teamforgeShowEmailOnRecommend = Boolean(profTfShowEmail?.checked);
      appSettings.teamforgePreferredRoles = profTfPrefRoles?.value.trim() || "";
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(appSettings));
      } catch (_) {}
      if (authToken) {
        await apiRequest("/api/settings", {
          method: "PUT",
          body: {
            teamforgeRecommendOptIn: appSettings.teamforgeRecommendOptIn,
            teamforgeShowEmailOnRecommend: appSettings.teamforgeShowEmailOnRecommend,
            teamforgePreferredRoles: appSettings.teamforgePreferredRoles,
          },
        });
      }
      state.user = { id: state.user?.id, name: userProfile.name, email: userProfile.email };
      syncProfileHeader();
      syncSettingsPanel();
      renderProfilePanel();
      setProfileEditMode(false);
      showToast("Profile updated ✓");
    });
  }

  function applyBootstrapData(boot) {
    if (!boot || !boot.user) return;
    userProfile = {
      name: boot.user.name || "Developer",
      sub: boot.user.sub || "",
      email: boot.user.email || "",
      track: boot.user.track || "",
      skills: boot.user.skills || "",
      github: boot.user.github || "",
      xUrl: boot.user.xUrl || "",
      linkedin: boot.user.linkedin || "",
      portfolio: boot.user.portfolio || "",
      bio: boot.user.bio || "",
      avatarUrl: boot.user.avatarUrl || "",
      authProvider: boot.user.authProvider || "email",
      codingPlatforms: Array.isArray(boot.user.codingPlatforms) ? boot.user.codingPlatforms : [],
    };
    appSettings = {
      ...appSettings,
      ...(boot.user.settings || {}),
    };
    state.user = { id: boot.user.id, name: userProfile.name, email: userProfile.email };
    state.isFreeUnlocked = true;

    arenaState.stars = boot.arena?.stars && typeof boot.arena.stars === "object" ? boot.arena.stars : {};
    arenaState.submissions =
      boot.arena?.submissions && typeof boot.arena.submissions === "object" ? boot.arena.submissions : {};
    arenaState.notes = boot.arena?.notes && typeof boot.arena.notes === "object" ? boot.arena.notes : {};
    const solvedSet = new Set((Array.isArray(boot.arena?.solvedIds) ? boot.arena.solvedIds : []).map((x) => String(x)));
    ARENA_PROBLEMS = BASE_ARENA_PROBLEMS.map((p) => ({ ...p, solved: solvedSet.has(String(p.id)) }));
    trackedQuestions = Array.isArray(boot.trackedQuestions) ? boot.trackedQuestions : [];

    const customOpps = Array.isArray(boot.customOpportunities) ? boot.customOpportunities : [];
    oppCustomData.hackathons = customOpps.filter((o) => o.kind !== "job");
    oppCustomData.jobs = customOpps.filter((o) => o.kind === "job");

    oppSavedMap = boot.savedOpps && typeof boot.savedOpps === "object" ? boot.savedOpps : {};
    if (Array.isArray(boot.teamforge)) tfListings = boot.teamforge;
    if (boot.teamInvites && typeof boot.teamInvites === "object") {
      tfInvitesState.received = Array.isArray(boot.teamInvites.received) ? boot.teamInvites.received : [];
      tfInvitesState.sent = Array.isArray(boot.teamInvites.sent) ? boot.teamInvites.sent : [];
    } else {
      tfInvitesState.received = [];
      tfInvitesState.sent = [];
    }
    updateTfInvitesBadge();
    Object.keys(tfAppliedMap).forEach((k) => delete tfAppliedMap[k]);
    Object.assign(tfAppliedMap, boot.appliedMap && typeof boot.appliedMap === "object" ? boot.appliedMap : {});
    if (boot.contestsBundle && typeof applyContestBundle === "function") {
      applyContestBundle(boot.contestsBundle);
    }
    if (boot.playgroundData && typeof applyPlaygroundBundle === "function") {
      applyPlaygroundBundle(boot.playgroundData);
    }
    if (boot.interviewDashboard && window.DevPrepInterview) {
      window.DevPrepInterview.hydrate(boot.interviewDashboard);
    }
    if (boot.activityAnalytics && typeof boot.activityAnalytics === "object") {
      activityAnalytics = boot.activityAnalytics;
    }
    if (Array.isArray(boot.notifications)) notifList = boot.notifications;

    if (boot.skillpath && boot.skillpath.hasGenerated) {
      spState.hasGenerated = true;
      spState.pendingTopic = "";
      spState.activeTopicTitle = boot.skillpath.title || "Custom Learning Path";
      spState.level = boot.skillpath.level || "Beginner";
      spState.timeline = boot.skillpath.timeline || "4 Weeks";
      spState.modules = Array.isArray(boot.skillpath.modules) ? boot.skillpath.modules : [];
      if (spAgentStage) spAgentStage.textContent = "Path Generated ✓";
      if (spStarterChips) spStarterChips.classList.add("hidden");
      renderGeneratedRoadmap(false);
    } else {
      resetSkillPathChat();
    }

    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(userProfile));
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(appSettings));
      localStorage.setItem(TF_APPLIED_KEY, JSON.stringify(tfAppliedMap));
    } catch (_) {}
    saveArenaStars();
    saveOppBookmarks();
    saveTfListings();
    saveNotifs();

    applySettingsToWorkspace();
    syncProfileHeader();
    syncAccessUI();
    syncHomeProblemSaveButtons();
    renderArenaTable();
    if (typeof renderTrackerList === "function") renderTrackerList();
    renderOpportunities();
    renderTeamForgeListings();
    updateSavedBadge();
    updateNotifBadges();
    renderProfilePanel();
    renderProgressPanel();
    renderSavedPanel();
    syncSettingsPanel();
    renderDashboardHome();
    clearAutofilledSearchInputs();
    setTimeout(clearAutofilledSearchInputs, 250);
    if (tfOptinTipModal && !appSettings.teamforgeRecommendTipSeen && !appSettings.teamforgeRecommendOptIn) {
      setTimeout(() => {
        if (state.user && !appSettings.teamforgeRecommendTipSeen && !appSettings.teamforgeRecommendOptIn) {
          tfOptinTipModal.classList.remove("hidden");
        }
      }, 600);
    }
  }

  function consumeOAuthUrlParams() {
    if (window.location.protocol === "file:") return null;
    const url = new URL(window.location.href);
    const oauthToken = url.searchParams.get("oauth_token");
    const oauthProvider = url.searchParams.get("oauth_provider") || "OAuth";
    const oauthNext = url.searchParams.get("oauth_next") || "dashboard";
    const oauthError = url.searchParams.get("oauth_error");
    if (!oauthToken && !oauthError) return null;

    url.searchParams.delete("oauth_token");
    url.searchParams.delete("oauth_provider");
    url.searchParams.delete("oauth_next");
    url.searchParams.delete("oauth_error");
    const remaining = url.searchParams.toString();
    window.history.replaceState(null, "", url.pathname + (remaining ? `?${remaining}` : "") + url.hash);

    if (oauthToken) {
      saveAuthToken(oauthToken);
      return { ok: true, provider: oauthProvider, next: oauthNext };
    }
    return { ok: false, error: oauthError };
  }

  const oauthCallbackResult = consumeOAuthUrlParams();

  const initialRouteView = (() => {
    if (oauthCallbackResult?.ok && oauthCallbackResult.next) return oauthCallbackResult.next;
    if (window.location.protocol !== "file:") {
      const cleanPath = window.location.pathname.replace(/\/+$/, "") || "/";
      const mapped = ROUTE_TO_VIEW[cleanPath];
      if (mapped && mapped !== "home") return mapped;
    }
    try {
      const last = sessionStorage.getItem(LAST_VIEW_KEY);
      if (last && last !== "home" && last !== "login" && views[last]) return last;
    } catch (_) {}
    return null;
  })();

  function restorePersistedSubTabs() {
    try {
      const savedTfTab = sessionStorage.getItem(TF_TAB_KEY);
      if (savedTfTab === "mine" || savedTfTab === "invites" || savedTfTab === "listings" || savedTfTab === "teams") {
        switchTeamForgeTab(savedTfTab, false);
      }
      const savedOppTab = sessionStorage.getItem(OPP_TAB_KEY);
      if (savedOppTab === "jobs" || savedOppTab === "hackathons") {
        oppState.activeTab = savedOppTab;
        renderOpportunities();
      }
      const savedArenaMode = sessionStorage.getItem(ARENA_MODE_KEY);
      if ((savedArenaMode === "tracker" || savedArenaMode === "problems") && typeof switchArenaExploreMode === "function") {
        switchArenaExploreMode(savedArenaMode);
      }
    } catch (_) {}
  }

  window.addEventListener("popstate", () => {
    const cleanPath = window.location.pathname.replace(/\/+$/, "") || "/";
    const mappedView = ROUTE_TO_VIEW[cleanPath];
    if (mappedView === "home") {
      showView(hasAccess() ? "dashboard" : "home", { syncHistory: false });
    } else if (mappedView === "login") {
      showView("login", { syncHistory: false });
    } else if (mappedView && hasAccess()) {
      showView(mappedView, { syncHistory: false });
    } else if (mappedView && !hasAccess()) {
      navigateTo(mappedView);
    }
  });

  async function restoreSessionFromServer() {
    if (oauthCallbackResult && !oauthCallbackResult.ok) {
      openLoginPage();
      const errMap = {
        google_not_configured: "Google OAuth keys are missing in .env.",
        github_not_configured: "GitHub OAuth keys are missing in .env.",
        invalid_state: "Login session expired or state check failed. Please try again.",
        google_cancelled: "Google sign-in was cancelled.",
        github_cancelled: "GitHub sign-in was cancelled.",
        google_email_unverified: "Your Google email address must be verified to sign in.",
        github_email_missing: "No email was returned from GitHub. Enable a public or primary verified email on GitHub.",
      };
      const friendlyMsg = errMap[oauthCallbackResult.error] || `OAuth sign-in error: ${oauthCallbackResult.error}`;
      showOAuthBanner({
        title: "Social Sign-In Could Not Complete",
        desc: friendlyMsg,
        codeText: "",
      });
      showToast(friendlyMsg);
      return;
    }

    if (!authToken) {
      if (initialRouteView === "login") {
        openLoginPage();
      } else if (initialRouteView) {
        showView("home", { syncHistory: false });
        navigateTo(initialRouteView);
      } else {
        showView("home", { syncHistory: false });
      }
      return;
    }
    const res = await apiRequest("/api/bootstrap");
    if (res.ok && res.data?.bootstrap) {
      applyBootstrapData(res.data.bootstrap);
      restorePersistedSubTabs();
      if (oauthCallbackResult?.ok) {
        showToast(`Signed in with ${oauthCallbackResult.provider}! Welcome to DevPrep.`);
      }
      if (initialRouteView && initialRouteView !== "login" && views[initialRouteView]) {
        showView(initialRouteView, { syncHistory: false });
      } else {
        showView("dashboard", { syncHistory: false });
      }
    } else if (res.status === 401) {
      saveAuthToken("");
      showView("home", { syncHistory: false });
      if (initialRouteView && initialRouteView !== "home") navigateTo(initialRouteView);
    } else {
      showView("home", { syncHistory: false });
    }
  }

  // ==================== CUSTOM ROUNDED DROPDOWNS ====================
  function initCustomSelects() {
    const selects = document.querySelectorAll("select.lc-select, .tf-field select, select.lc-ide-select");
    const openWraps = new Set();
    const nativeValueDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value");

    function closeAll(exceptWrap = null) {
      openWraps.forEach((w) => {
        if (w !== exceptWrap) {
          w.classList.remove("open", "open-up", "align-right");
          const btn = w.querySelector(".dp-select-trigger");
          if (btn) btn.setAttribute("aria-expanded", "false");
          openWraps.delete(w);
        }
      });
    }

    selects.forEach((sel) => {
      if (sel.dataset.customEnhanced === "1") return;
      sel.dataset.customEnhanced = "1";

      const wrap = document.createElement("div");
      wrap.className = "dp-select-wrap";
      if (sel.closest(".tf-field")) wrap.classList.add("full");
      if (sel.classList.contains("lc-page-size")) wrap.classList.add("compact");
      if (sel.classList.contains("lc-ide-select")) wrap.classList.add("ide");

      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "dp-select-trigger";
      trigger.setAttribute("aria-haspopup", "listbox");
      trigger.setAttribute("aria-expanded", "false");
      if (sel.getAttribute("aria-label")) {
        trigger.setAttribute("aria-label", sel.getAttribute("aria-label"));
      }

      const labelSpan = document.createElement("span");
      labelSpan.className = "dp-select-label";

      const chev = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      chev.setAttribute("class", "dp-select-chevron");
      chev.setAttribute("viewBox", "0 0 24 24");
      chev.setAttribute("fill", "none");
      chev.setAttribute("stroke", "currentColor");
      chev.setAttribute("stroke-width", "2.2");
      chev.setAttribute("stroke-linecap", "round");
      chev.setAttribute("stroke-linejoin", "round");
      chev.setAttribute("aria-hidden", "true");
      chev.innerHTML = '<polyline points="6 9 12 15 18 9"></polyline>';

      trigger.appendChild(labelSpan);
      trigger.appendChild(chev);

      const menu = document.createElement("div");
      menu.className = "dp-select-menu";
      menu.setAttribute("role", "listbox");

      sel.parentNode.insertBefore(wrap, sel);
      wrap.appendChild(sel);
      wrap.appendChild(trigger);
      wrap.appendChild(menu);
      sel.classList.add("dp-native-select");
      sel.tabIndex = -1;

      function syncDropdown() {
        const curVal = nativeValueDesc ? nativeValueDesc.get.call(sel) : sel.value;
        const selectedOpt = sel.options[sel.selectedIndex] || sel.options[0];
        labelSpan.textContent = selectedOpt ? selectedOpt.textContent : "";

        menu.innerHTML = "";
        Array.from(sel.options).forEach((opt) => {
          const item = document.createElement("button");
          item.type = "button";
          item.className = `dp-select-option${opt.value === curVal ? " selected" : ""}`;
          item.setAttribute("role", "option");
          item.setAttribute("aria-selected", String(opt.value === curVal));
          item.dataset.value = opt.value;
          item.innerHTML = `<span>${escapeHtmlAttr(opt.textContent)}</span><span class="dp-select-check" aria-hidden="true">&#10003;</span>`;
          item.addEventListener("click", () => {
            if (nativeValueDesc) nativeValueDesc.set.call(sel, opt.value);
            else sel.value = opt.value;
            syncDropdown();
            sel.dispatchEvent(new Event("change", { bubbles: true }));
            closeAll();
            trigger.focus();
          });
          menu.appendChild(item);
        });
      }

      if (nativeValueDesc) {
        Object.defineProperty(sel, "value", {
          configurable: true,
          get() {
            return nativeValueDesc.get.call(this);
          },
          set(v) {
            nativeValueDesc.set.call(this, v);
            syncDropdown();
          },
        });
      }

      function positionMenu() {
        const rect = trigger.getBoundingClientRect();
        const estHeight = Math.min(240, sel.options.length * 34 + 14);
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;
        wrap.classList.toggle("open-up", spaceBelow < estHeight + 16 && spaceAbove > spaceBelow);
        const menuW = Math.max(rect.width, 180);
        wrap.classList.toggle("align-right", rect.left + menuW > window.innerWidth - 12);
      }

      function toggleOpen() {
        const willOpen = !wrap.classList.contains("open");
        closeAll(wrap);
        if (willOpen) {
          syncDropdown();
          positionMenu();
          wrap.classList.add("open");
          trigger.setAttribute("aria-expanded", "true");
          openWraps.add(wrap);
        } else {
          closeAll();
        }
      }

      trigger.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleOpen();
      });

      trigger.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          closeAll();
          return;
        }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          if (!wrap.classList.contains("open")) {
            toggleOpen();
            return;
          }
          const opts = Array.from(menu.querySelectorAll(".dp-select-option"));
          if (!opts.length) return;
          const activeIdx = opts.findIndex((o) => o.classList.contains("focused") || o.classList.contains("selected"));
          const nextIdx =
            e.key === "ArrowDown"
              ? (activeIdx + 1) % opts.length
              : (activeIdx - 1 + opts.length) % opts.length;
          opts.forEach((o, i) => o.classList.toggle("focused", i === nextIdx));
          opts[nextIdx].scrollIntoView({ block: "nearest" });
        } else if ((e.key === "Enter" || e.key === " ") && wrap.classList.contains("open")) {
          const focused = menu.querySelector(".dp-select-option.focused");
          if (focused) {
            e.preventDefault();
            focused.click();
          }
        }
      });

      sel.addEventListener("change", syncDropdown);
      if (sel.form) {
        sel.form.addEventListener("reset", () => setTimeout(syncDropdown, 0));
      }
      const mo = new MutationObserver(syncDropdown);
      mo.observe(sel, { childList: true, subtree: true, attributes: true });
      syncDropdown();
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".dp-select-wrap")) closeAll();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAll();
    });
  }

  // Initialize UI
  initCustomSelects();
  initSearchAutofillGuards();
  applySettingsToWorkspace();
  syncProfileHeader();
  syncAccessUI();
  resetSkillPathChat();
  syncHomeProblemSaveButtons();
  renderArenaTable();
  renderTrackerList();
  renderContestsPanel(false);
  renderOpportunities();
  syncLiveOpportunities(false);
  populateHackathonDatalist();
  renderTeamForgeListings();
  renderDashboardTeamForgeStatus();
  updateSavedBadge();
  updateNotifBadges();
  renderDashboardHome();
  // Avoid flashing the homepage when reloading an authenticated page
  if (authToken && initialRouteView && DASH_PANELS.has(initialRouteView)) {
    showView(initialRouteView, { syncHistory: false });
  } else if (!authToken) {
    showView("home", { syncHistory: false });
  }
  restoreSessionFromServer();
})();
