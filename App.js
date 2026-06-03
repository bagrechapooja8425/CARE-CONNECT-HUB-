// ===== AUTH GUARD =====
(function authGuard() {
    const user = localStorage.getItem("userEmail");
    const isAuthPage = location.pathname.toLowerCase().includes("login") || location.pathname.toLowerCase().includes("register");
    if (!user && !isAuthPage) window.location.replace("Login.html");
})();

// ===== NAVBAR LOGIN UI =====
(function navbarUser() {
    const loginBtn = document.getElementById("loginBtn");
    const userInfo = document.getElementById("userInfo");
    const userEmail = document.getElementById("userEmail");
    const logoutBtn = document.getElementById("logoutBtn");

    const user = localStorage.getItem("userEmail");
    if (!loginBtn || !userInfo || !userEmail || !logoutBtn) return;

    if (user) {
        loginBtn.style.display = "none";
        userInfo.style.display = "inline-flex";
        logoutBtn.style.display = "inline-flex";
        userEmail.textContent = user;
    }

    logoutBtn.onclick = () => {
        localStorage.removeItem("userEmail");
        window.location.href = "Login.html";
    };
})();

// ===== THEME TOGGLE =====
(function theme() {
    const btn = document.getElementById("theme-toggle");
    const icon = document.getElementById("themeIcon");
    const saved = localStorage.getItem("appTheme");
    if (saved === "dark") {
        document.body.classList.add("dark");
        if (icon) {
            icon.classList.remove("fa-moon");
            icon.classList.add("fa-sun");
        }
    }
    if (!btn) return;

    btn.onclick = () => {
        document.body.classList.toggle("dark");
        localStorage.setItem("appTheme", document.body.classList.contains("dark") ? "dark" : "light");
        if (icon) {
            icon.classList.toggle("fa-moon");
            icon.classList.toggle("fa-sun");
        }
    };
})();

// ===== ACTIVE NAV LINK =====
(function activeNavLink() {
    const page = location.pathname.split("/").pop().toLowerCase() || "index.html";
    document.querySelectorAll(".sidebar a[href]").forEach((link) => {
        const href = (link.getAttribute("href") || "").toLowerCase();
        if (!href || href === "#") return;
        link.classList.toggle("active", href === page);
    });
})();

// ===== GLOBAL DYNAMIC UX =====
(function dynamicUx() {
    const isAuthPage = location.pathname.toLowerCase().includes("login") || location.pathname.toLowerCase().includes("register");
    if (isAuthPage) return;

    // Scroll reveal animation for core sections/cards (also for dynamic inserts)
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("reveal-in");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08 });

    const lazyObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("lazy-in");
            lazyObserver.unobserve(entry.target);
        });
    }, { rootMargin: "120px 0px" });

    function attachDynamicUi(root = document) {
        const revealTargets = root.querySelectorAll?.(".header, .stat-card, .summary-card, .list-card, .owner-card, .section-head, .panel");
        revealTargets?.forEach((el, idx) => {
            if (!el.classList.contains("reveal-ready")) {
                el.classList.add("reveal-ready");
                el.style.transitionDelay = `${Math.min(idx * 24, 220)}ms`;
                revealObserver.observe(el);
            }
            if (!el.classList.contains("lazy-card")) {
                el.classList.add("lazy-card");
                lazyObserver.observe(el);
            }
        });

        // Lazy-load images by default
        const images = root.querySelectorAll?.("img");
        images?.forEach((img) => {
            if (!img.getAttribute("loading")) img.setAttribute("loading", "lazy");
            if (!img.getAttribute("decoding")) img.setAttribute("decoding", "async");
            if (!img.getAttribute("fetchpriority")) img.setAttribute("fetchpriority", "low");
        });
    }

    attachDynamicUi(document);

    const domObserver = new MutationObserver((mutations) => {
        mutations.forEach((m) => {
            m.addedNodes.forEach((node) => {
                if (!(node instanceof HTMLElement)) return;
                attachDynamicUi(node);
            });
        });
    });
    domObserver.observe(document.body, { childList: true, subtree: true });

    // Live network indicator in navbar
    const navRight = document.querySelector(".nav-right");
    if (navRight && !document.getElementById("netStatusChip")) {
        const chip = document.createElement("div");
        chip.id = "netStatusChip";
        chip.className = "nav-btn net-chip";
        navRight.prepend(chip);
        const render = () => {
            const isOnline = navigator.onLine;
            chip.innerHTML = `<i class="fa-solid fa-circle"></i><span class="btn-text">${isOnline ? "Online" : "Offline"}</span>`;
            chip.classList.toggle("offline", !isOnline);
        };
        render();
        window.addEventListener("online", render);
        window.addEventListener("offline", render);
    }

    // Mobile quick-action dock
    if (!document.getElementById("mobileDock")) {
        const dock = document.createElement("nav");
        dock.id = "mobileDock";
        dock.className = "mobile-dock";
        dock.innerHTML = `
            <a href="Index.html"><i class="fa-solid fa-house"></i><span>Home</span></a>
            <a href="OwnerDashboard.html"><i class="fa-solid fa-shield-heart"></i><span>Owner</span></a>
            <a href="ManageEmployees.html"><i class="fa-solid fa-users"></i><span>Team</span></a>
            <a href="Adoption.html"><i class="fa-solid fa-hand-holding-heart"></i><span>Adopt</span></a>
            <a href="#" id="mobileDockMore"><i class="fa-solid fa-bolt"></i><span>Cmd</span></a>
        `;
        document.body.appendChild(dock);
        dock.querySelector("#mobileDockMore")?.addEventListener("click", (e) => {
            e.preventDefault();
            const event = new KeyboardEvent("keydown", { key: "k", ctrlKey: true });
            document.dispatchEvent(event);
        });
    }
})();

// ===== APP MOTION SYSTEM =====
(function appMotionSystem() {
    const transitionId = "pageTransitionOverlay";
    let overlay = document.getElementById(transitionId);
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = transitionId;
        overlay.className = "page-transition";
        document.body.appendChild(overlay);
    }

    const isInternalLink = (link) => {
        const href = link.getAttribute("href") || "";
        if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return false;
        if (link.target === "_blank" || link.hasAttribute("download")) return false;
        try {
            const url = new URL(href, location.href);
            return url.origin === location.origin;
        } catch {
            return false;
        }
    };

    document.addEventListener("click", (event) => {
        const link = event.target.closest("a[href]");
        if (!link || event.defaultPrevented) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (!isInternalLink(link)) return;
        overlay.classList.add("show");
    });

    window.addEventListener("pageshow", () => overlay.classList.remove("show"));
    window.addEventListener("load", () => overlay.classList.remove("show"));

    const selectors = [".big", "[data-kpi]", ".metric-chip strong", ".smart-big"];

    function parseNumeric(text) {
        const value = String(text || "").trim();
        if (!/^\d+%?$/.test(value)) return null;
        return {
            raw: value,
            number: Number(value.replace("%", "")),
            suffix: value.endsWith("%") ? "%" : ""
        };
    }

    function animateNumber(el) {
        const parsed = parseNumeric(el.textContent);
        if (!parsed) return;
        if (el.dataset.animatedValue === parsed.raw) return;

        const previous = parseNumeric(el.dataset.animatedValue || "") || { number: 0, suffix: parsed.suffix };
        const start = previous.number;
        const end = parsed.number;
        const startTime = performance.now();
        const duration = 520;

        el.dataset.animatedValue = parsed.raw;

        const step = (now) => {
            const progress = Math.min(1, (now - startTime) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(start + (end - start) * eased);
            el.textContent = `${current}${parsed.suffix}`;
            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                el.textContent = parsed.raw;
            }
        };

        requestAnimationFrame(step);
    }

    function animateAll(root = document) {
        selectors.forEach((selector) => {
            root.querySelectorAll?.(selector).forEach(animateNumber);
        });
    }

    animateAll(document);

    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.target instanceof HTMLElement) animateNumber(mutation.target);
            mutation.addedNodes.forEach((node) => {
                if (!(node instanceof HTMLElement)) return;
                animateAll(node);
                animateNumber(node);
            });
        });
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
    });
})();

// ===== SMART OPERATIONS WIDGET =====
(function smartOperationsWidget() {
    const isAuthPage = location.pathname.toLowerCase().includes("login") || location.pathname.toLowerCase().includes("register");
    const main = document.querySelector(".main");
    if (isAuthPage || !main) return;
    if (document.getElementById("smartOpsWidget")) return;

    const owner = localStorage.getItem("userEmail") || "guest";
    const sessionStart = Date.now();

    const wrapper = document.createElement("section");
    wrapper.id = "smartOpsWidget";
    wrapper.className = "smart-ops-widget";
    wrapper.innerHTML = `
        <div class="smart-head">
            <h2>Smart Operations</h2>
            <span class="pill" id="smartModePill">Live</span>
        </div>
        <div class="smart-grid">
            <article class="smart-card">
                <h4>Health Score</h4>
                <p class="smart-big" id="smartHealthScore">0</p>
                <div class="smart-bar"><div id="smartHealthBar"></div></div>
            </article>
            <article class="smart-card">
                <h4>Session Time</h4>
                <p class="smart-big" id="smartSessionTime">00:00</p>
                <small id="smartClock">--:--</small>
            </article>
            <article class="smart-card">
                <h4>Live Insight</h4>
                <p id="smartInsightText">Loading insights...</p>
                <div class="smart-actions" id="smartActions"></div>
            </article>
        </div>
    `;

    const header = main.querySelector(".header");
    if (header?.nextSibling) main.insertBefore(wrapper, header.nextSibling);
    else main.prepend(wrapper);

    const refs = {
        score: document.getElementById("smartHealthScore"),
        bar: document.getElementById("smartHealthBar"),
        timer: document.getElementById("smartSessionTime"),
        clock: document.getElementById("smartClock"),
        insight: document.getElementById("smartInsightText"),
        actions: document.getElementById("smartActions"),
        pill: document.getElementById("smartModePill")
    };

    function getArr(key) {
        try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; }
    }

    function metrics() {
        const elderly = getArr(`elderlyRecords_${owner}`);
        const child = getArr(`childRecords_${owner}`);
        const animals = getArr(`animalRecords_${owner}`);
        const adoptions = getArr(`adoptions_${owner}`);
        const employees = getArr(`employees_${owner}`);
        const dash = (() => { try { return JSON.parse(localStorage.getItem(`owner_dashboard_${owner}`) || "{}"); } catch { return {}; } })();
        const openTasks = (dash.tasks || []).filter((t) => !t.done).length;
        const critical = (dash.alerts || []).filter((a) => a.severity === "critical").length;

        const scoreRaw = 100
            - openTasks * 4
            - critical * 14
            - Math.max(0, 4 - employees.length) * 7
            - Math.max(0, adoptions.filter((a) => a.status === "Pending").length - 4) * 2;
        const score = Math.max(18, Math.min(98, Math.round(scoreRaw)));

        return {
            score,
            openTasks,
            critical,
            employees: employees.length,
            totalResidents: elderly.length + child.length,
            animals: animals.length,
            pendingAdoptions: adoptions.filter((a) => a.status === "Pending").length
        };
    }

    function updateInsight(m) {
        const ideas = [];
        if (m.critical > 0) ideas.push("Critical alerts detected. Prioritize risk resolution now.");
        if (m.employees < 5) ideas.push("Staffing is below ideal baseline. Consider adding team members.");
        if (m.pendingAdoptions > 4) ideas.push("Pending adoption queue is high. Schedule review slots.");
        if (m.openTasks > 6) ideas.push("Task backlog is growing. Close high-impact tasks first.");
        if (!ideas.length) ideas.push("Operations are stable. Focus on quality improvements this shift.");

        refs.insight.textContent = ideas[Math.floor(Math.random() * ideas.length)];
        refs.actions.innerHTML = `
            <a class="smart-btn" href="OwnerDashboard.html">Owner Center</a>
            <a class="smart-btn" href="ManageEmployees.html">Team</a>
            <a class="smart-btn" href="Adoption.html">Adoption</a>
        `;
    }

    function render() {
        const m = metrics();
        refs.score.textContent = `${m.score}%`;
        refs.bar.style.width = `${m.score}%`;
        refs.bar.style.background = m.score >= 70 ? "linear-gradient(90deg,#22c55e,#16a34a)" : m.score >= 45 ? "linear-gradient(90deg,#f59e0b,#d97706)" : "linear-gradient(90deg,#ef4444,#b91c1c)";
        refs.pill.textContent = m.score >= 70 ? "Healthy" : m.score >= 45 ? "Watchlist" : "Critical";

        const sec = Math.floor((Date.now() - sessionStart) / 1000);
        const mm = String(Math.floor(sec / 60)).padStart(2, "0");
        const ss = String(sec % 60).padStart(2, "0");
        refs.timer.textContent = `${mm}:${ss}`;
        refs.clock.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

        updateInsight(m);
    }

    render();
    setInterval(render, 9000);
    setInterval(() => {
        const sec = Math.floor((Date.now() - sessionStart) / 1000);
        const mm = String(Math.floor(sec / 60)).padStart(2, "0");
        const ss = String(sec % 60).padStart(2, "0");
        refs.timer.textContent = `${mm}:${ss}`;
        refs.clock.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }, 1000);
})();

// ===== LIVE EXPERIENCE RAIL =====
(function liveExperienceRail() {
    const isAuthPage = location.pathname.toLowerCase().includes("login") || location.pathname.toLowerCase().includes("register");
    const main = document.querySelector(".main");
    if (isAuthPage || !main) return;

    if (!document.getElementById("scrollProgress")) {
        const progress = document.createElement("div");
        progress.id = "scrollProgress";
        progress.className = "scroll-progress";
        document.body.appendChild(progress);

        const updateProgress = () => {
            const total = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
            const ratio = Math.max(0, Math.min(1, window.scrollY / total));
            progress.style.transform = `scaleX(${ratio})`;
        };

        updateProgress();
        window.addEventListener("scroll", updateProgress, { passive: true });
        window.addEventListener("resize", updateProgress);
    }

    if (document.getElementById("liveExperienceRail")) return;

    const rail = document.createElement("section");
    rail.id = "liveExperienceRail";
    rail.className = "experience-rail";
    rail.innerHTML = `
        <article class="experience-card focus">
            <div class="experience-head">
                <div>
                    <span class="experience-kicker">Live Focus</span>
                    <h3 id="experienceTitle">Scanning operations...</h3>
                </div>
                <span class="pill" id="experienceState">Live</span>
            </div>
            <p class="experience-copy" id="experienceCopy">Building the current operational snapshot.</p>
            <div class="experience-ticker" id="experienceTicker">Preparing timeline...</div>
        </article>
        <article class="experience-card compact">
            <div class="experience-head">
                <div>
                    <span class="experience-kicker">Quick Jump</span>
                    <h3>Recommended next step</h3>
                </div>
            </div>
            <div class="experience-links" id="experienceLinks"></div>
        </article>
        <article class="experience-card compact">
            <div class="experience-head">
                <div>
                    <span class="experience-kicker">Care Tempo</span>
                    <h3>Live counters</h3>
                </div>
            </div>
            <div class="experience-metrics" id="experienceMetrics"></div>
        </article>
    `;

    const anchor = document.getElementById("smartOpsWidget") || main.querySelector(".header");
    if (anchor?.nextSibling) main.insertBefore(rail, anchor.nextSibling);
    else if (anchor) main.appendChild(rail);
    else main.prepend(rail);

    const refs = {
        title: document.getElementById("experienceTitle"),
        copy: document.getElementById("experienceCopy"),
        ticker: document.getElementById("experienceTicker"),
        state: document.getElementById("experienceState"),
        links: document.getElementById("experienceLinks"),
        metrics: document.getElementById("experienceMetrics")
    };

    const owner = localStorage.getItem("userEmail") || "guest";
    let tick = 0;

    function getArr(key) {
        try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; }
    }

    function getMetrics() {
        const elderly = getArr(`elderlyRecords_${owner}`);
        const child = getArr(`childRecords_${owner}`);
        const animals = getArr(`animalRecords_${owner}`);
        const employees = getArr(`employees_${owner}`);
        const adoptions = getArr(`adoptions_${owner}`);
        const dash = (() => { try { return JSON.parse(localStorage.getItem(`owner_dashboard_${owner}`) || "{}"); } catch { return {}; } })();
        const alerts = Array.isArray(dash.alerts) ? dash.alerts : [];
        const tasks = Array.isArray(dash.tasks) ? dash.tasks : [];

        return {
            residents: elderly.length + child.length,
            elderly: elderly.length,
            child: child.length,
            animals: animals.length,
            employees: employees.length,
            pendingAdoptions: adoptions.filter((item) => item.status === "Pending").length,
            criticalAlerts: alerts.filter((item) => item.severity === "critical").length,
            openTasks: tasks.filter((item) => !item.done).length
        };
    }

    function getHighlights(metrics) {
        const queue = [];
        if (metrics.criticalAlerts > 0) {
            queue.push({
                title: "Critical attention is needed",
                copy: `${metrics.criticalAlerts} critical alert${metrics.criticalAlerts === 1 ? "" : "s"} are active. Open the owner center and resolve risk items first.`,
                state: "Priority"
            });
        }
        if (metrics.openTasks > 4) {
            queue.push({
                title: "Task pressure is rising",
                copy: `${metrics.openTasks} open task${metrics.openTasks === 1 ? "" : "s"} are waiting. Close quick wins to improve operational flow.`,
                state: "Watchlist"
            });
        }
        if (metrics.employees < 5) {
            queue.push({
                title: "Coverage can be stronger",
                copy: `Only ${metrics.employees} team member${metrics.employees === 1 ? "" : "s"} found. Hiring or redistribution would reduce pressure.`,
                state: "Staffing"
            });
        }
        queue.push({
            title: "Daily overview looks stable",
            copy: `${metrics.residents} residents and ${metrics.animals} animals are currently tracked. Use the trend charts to spot movement early.`,
            state: "Healthy"
        });
        queue.push({
            title: "Adoption pipeline is moving",
            copy: `${metrics.pendingAdoptions} pending adoption request${metrics.pendingAdoptions === 1 ? "" : "s"} are in review. Keep approvals flowing to avoid bottlenecks.`,
            state: "Flow"
        });
        return queue;
    }

    function getLinks(metrics) {
        const links = [];
        if (metrics.criticalAlerts > 0 || metrics.openTasks > 4) links.push({ href: "OwnerDashboard.html", icon: "fa-solid fa-shield-heart", label: "Open Owner Center" });
        if (metrics.employees < 5) links.push({ href: "ManageEmployees.html", icon: "fa-solid fa-users-gear", label: "Balance Team" });
        links.push({ href: "ElderlyCare.html", icon: "fa-solid fa-user-nurse", label: "Review Care" });
        links.push({ href: "Adoption.html", icon: "fa-solid fa-hand-holding-heart", label: "Check Adoption" });
        return links.slice(0, 3);
    }

    function render() {
        const metrics = getMetrics();
        const highlights = getHighlights(metrics);
        const active = highlights[tick % highlights.length];
        tick += 1;

        refs.title.textContent = active.title;
        refs.copy.textContent = active.copy;
        refs.state.textContent = active.state;
        refs.state.classList.toggle("warm", active.state === "Priority" || active.state === "Watchlist" || active.state === "Staffing");
        refs.ticker.textContent = [
            `${metrics.residents} residents tracked`,
            `${metrics.employees} team members available`,
            `${metrics.openTasks} open tasks`,
            `${metrics.pendingAdoptions} pending adoptions`
        ].join(" | ");

        refs.links.innerHTML = getLinks(metrics).map((link) => `
            <a href="${link.href}">
                <i class="${link.icon}"></i>
                <span>${link.label}</span>
            </a>
        `).join("");

        refs.metrics.innerHTML = `
            <div class="metric-chip"><strong>${metrics.residents}</strong><span>Residents</span></div>
            <div class="metric-chip"><strong>${metrics.animals}</strong><span>Animals</span></div>
            <div class="metric-chip"><strong>${metrics.openTasks}</strong><span>Open Tasks</span></div>
            <div class="metric-chip"><strong>${metrics.pendingAdoptions}</strong><span>Pending</span></div>
        `;
    }

    render();
    setInterval(render, 7000);
    window.addEventListener("storage", render);
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) render();
    });
})();

// ===== DYNAMIC NOTIFICATION CENTER =====
(function notificationCenter() {
    const isAuthPage = location.pathname.toLowerCase().includes("login") || location.pathname.toLowerCase().includes("register");
    const navRight = document.querySelector(".nav-right");
    if (isAuthPage || !navRight) return;

    const userEmail = localStorage.getItem("userEmail") || "guest";
    const key = `notifications_${userEmail}`;
    const prefsKey = `notifications_prefs_${userEmail}`;
    let state = loadState();
    let prefs = loadPrefs();
    let activeTab = "all";
    let lastUnread = 0;

    // Bell button
    let bell = document.getElementById("notifToggleBtn");
    if (!bell) {
        bell = document.createElement("button");
        bell.id = "notifToggleBtn";
        bell.className = "nav-btn notif-btn";
        bell.innerHTML = `<span class="icon-wrap"><i class="fa-solid fa-bell"></i><span class="badge" id="notifUnread">0</span></span><span class="btn-text">Inbox</span>`;
        navRight.prepend(bell);
    }

    // Panel
    let panel = document.getElementById("notifPanel");
    if (!panel) {
        panel = document.createElement("section");
        panel.id = "notifPanel";
        panel.className = "notif-panel";
        panel.innerHTML = `
            <div class="notif-head">
                <h3>Notifications Center</h3>
                <div class="notif-head-actions">
                    <button type="button" id="notifAutoMode" class="notif-mini-btn">Auto-Action: Off</button>
                    <button type="button" id="notifMarkAll" class="notif-mini-btn">Mark all read</button>
                    <button type="button" id="notifClose" class="notif-mini-btn">Close</button>
                </div>
            </div>
            <div class="notif-tabs" id="notifTabs">
                <button data-tab="all" class="active">All</button>
                <button data-tab="risk">Risk</button>
                <button data-tab="tasks">Tasks</button>
                <button data-tab="updates">Updates</button>
            </div>
            <div class="notif-live" id="notifLiveStream">Live feed active</div>
            <div class="notif-list" id="notifList"></div>
        `;
        document.body.appendChild(panel);
    }

    const refs = {
        unread: document.getElementById("notifUnread"),
        tabs: document.getElementById("notifTabs"),
        list: document.getElementById("notifList"),
        close: document.getElementById("notifClose"),
        markAll: document.getElementById("notifMarkAll"),
        autoMode: document.getElementById("notifAutoMode"),
        live: document.getElementById("notifLiveStream")
    };

    bell.addEventListener("click", () => {
        panel.classList.toggle("open");
        if (panel.classList.contains("open")) renderPanel();
    });
    refs.close.addEventListener("click", () => panel.classList.remove("open"));
    refs.markAll.addEventListener("click", () => {
        state.items = state.items.map((x) => ({ ...x, read: true }));
        saveState();
        renderPanel();
    });
    refs.autoMode.addEventListener("click", () => {
        prefs.autoMode = !prefs.autoMode;
        savePrefs();
        renderPanel();
        showToast(`Auto-Action ${prefs.autoMode ? "enabled" : "disabled"}.`, "info");
    });
    refs.tabs.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-tab]");
        if (!btn) return;
        activeTab = btn.dataset.tab;
        refs.tabs.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
        renderPanel();
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") panel.classList.remove("open");
    });
    document.addEventListener("click", (e) => {
        if (!panel.classList.contains("open")) return;
        if (e.target === bell || bell.contains(e.target)) return;
        if (panel.contains(e.target)) return;
        panel.classList.remove("open");
    });
    refs.list.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-act]");
        if (!btn) return;
        const id = btn.dataset.id;
        const act = btn.dataset.act;
        if (!id) return;
        if (act === "read") {
            state.items = state.items.map((x) => x.id === id ? { ...x, read: true } : x);
        }
        if (act === "open") {
            const item = state.items.find((x) => x.id === id);
            if (item?.url) window.location.href = item.url;
        }
        saveState();
        renderPanel();
    });

    function loadState() {
        try {
            const parsed = JSON.parse(localStorage.getItem(key) || "{}");
            return { items: Array.isArray(parsed.items) ? parsed.items : [] };
        } catch {
            return { items: [] };
        }
    }
    function saveState() {
        localStorage.setItem(key, JSON.stringify(state));
    }
    function loadPrefs() {
        try {
            const parsed = JSON.parse(localStorage.getItem(prefsKey) || "{}");
            return { autoMode: Boolean(parsed.autoMode) };
        } catch {
            return { autoMode: false };
        }
    }
    function savePrefs() {
        localStorage.setItem(prefsKey, JSON.stringify(prefs));
    }
    function getArr(storageKey) {
        try { return JSON.parse(localStorage.getItem(storageKey) || "[]"); } catch { return []; }
    }
    function upsert(item) {
        const idx = state.items.findIndex((x) => x.fingerprint === item.fingerprint);
        if (idx >= 0) {
            state.items[idx] = { ...state.items[idx], ...item, read: state.items[idx].read };
        } else {
            state.items.unshift(item);
        }
    }
    function timeAgoLocal(ts) {
        const diff = Date.now() - Number(ts || 0);
        const m = 60 * 1000;
        const h = 60 * m;
        const d = 24 * h;
        if (diff < m) return "now";
        if (diff < h) return `${Math.floor(diff / m)}m`;
        if (diff < d) return `${Math.floor(diff / h)}h`;
        return `${Math.floor(diff / d)}d`;
    }

    function synthesizeNotifications() {
        const owner = localStorage.getItem("userEmail") || "guest";
        const employees = getArr(`employees_${owner}`);
        const adoptions = getArr(`adoptions_${owner}`);
        const dash = (() => { try { return JSON.parse(localStorage.getItem(`owner_dashboard_${owner}`) || "{}"); } catch { return {}; } })();
        const tasks = Array.isArray(dash.tasks) ? dash.tasks : [];
        const alerts = Array.isArray(dash.alerts) ? dash.alerts : [];
        const critical = alerts.filter((a) => a.severity === "critical").length;
        const openTasks = tasks.filter((t) => !t.done).length;
        const pendingAdoptions = adoptions.filter((a) => a.status === "Pending").length;

        const now = Date.now();
        upsert({
            id: "ops-sync",
            fingerprint: `ops-sync-${new Date().toDateString()}`,
            type: "updates",
            title: "Operations sync completed",
            text: "All modules responded and data is in sync.",
            ts: now,
            read: false,
            url: "Index.html"
        });
        if (critical > 0) {
            upsert({
                id: "critical-alert",
                fingerprint: `critical-${critical}`,
                type: "risk",
                title: `${critical} critical alert${critical > 1 ? "s" : ""}`,
                text: "Immediate risk handling recommended.",
                ts: now,
                read: false,
                url: "OwnerDashboard.html"
            });
        }
        if (openTasks > 0) {
            upsert({
                id: "open-tasks",
                fingerprint: `tasks-${openTasks}`,
                type: "tasks",
                title: `${openTasks} open task${openTasks > 1 ? "s" : ""}`,
                text: "Close high-priority work to improve score.",
                ts: now,
                read: false,
                url: "OwnerDashboard.html"
            });
        }
        if (employees.length < 5) {
            upsert({
                id: "staff-gap",
                fingerprint: `staff-${employees.length}`,
                type: "risk",
                title: "Staffing below target",
                text: `Only ${employees.length} employees listed. Consider onboarding.`,
                ts: now,
                read: false,
                url: "ManageEmployees.html"
            });
        }
        if (pendingAdoptions > 3) {
            upsert({
                id: "adopt-queue",
                fingerprint: `adopt-${pendingAdoptions}`,
                type: "updates",
                title: "Adoption queue building up",
                text: `${pendingAdoptions} pending requests need review.`,
                ts: now,
                read: false,
                url: "Adoption.html"
            });
        }

        // Keep last 60 notifications
        state.items = state.items
            .sort((a, b) => Number(b.ts) - Number(a.ts))
            .slice(0, 60);

        // Unique feature: auto-action mode marks low priority updates as read
        if (prefs.autoMode) {
            state.items = state.items.map((item) =>
                item.type === "updates" ? { ...item, read: true } : item
            );
        }
    }

    function renderPanel() {
        synthesizeNotifications();
        saveState();
        const all = state.items;
        const filtered = activeTab === "all" ? all : all.filter((x) => x.type === activeTab);
        refs.list.innerHTML = filtered.length ? filtered.map((item) => `
            <article class="notif-item ${item.read ? "read" : "unread"}">
                <div class="notif-meta">
                    <span class="notif-type ${item.type}">${item.type}</span>
                    <span>${timeAgoLocal(item.ts)} ago</span>
                </div>
                <h4>${item.title}</h4>
                <p>${item.text}</p>
                <div class="notif-actions">
                    ${item.read ? "" : `<button data-act="read" data-id="${item.id}">Mark read</button>`}
                    ${item.url ? `<button data-act="open" data-id="${item.id}">Open</button>` : ""}
                </div>
            </article>
        `).join("") : `<p class="owner-empty">No notifications for this filter.</p>`;

        const unread = all.filter((x) => !x.read).length;
        refs.unread.textContent = String(unread);
        bell.classList.toggle("has-unread", unread > 0);
        refs.autoMode.textContent = `Auto-Action: ${prefs.autoMode ? "On" : "Off"}`;
        refs.live.textContent = unread > 0 ? `Live feed: ${unread} unread item${unread > 1 ? "s" : ""}` : "Live feed: all clear";

        if (unread > lastUnread) {
            showToast("New operational notifications arrived.", "info", 1900);
        }
        lastUnread = unread;
    }

    renderPanel();
    setInterval(renderPanel, 12000);
})();

// ===== MOBILE SIDEBAR =====
(function mobileSidebar() {
    const sidebar = document.querySelector(".sidebar");
    const navbar = document.querySelector(".navbar");
    if (!sidebar || !navbar) return;

    if (!document.getElementById("sidebarToggleBtn")) {
        const btn = document.createElement("button");
        btn.id = "sidebarToggleBtn";
        btn.className = "nav-btn sidebar-toggle-btn";
        btn.setAttribute("aria-label", "Toggle Menu");
        btn.innerHTML = '<i class="fa-solid fa-bars"></i><span class="btn-text">Menu</span>';
        navbar.insertAdjacentElement("afterbegin", btn);
    }

    let overlay = document.getElementById("sidebarOverlay");
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "sidebarOverlay";
        overlay.className = "sidebar-overlay";
        document.body.appendChild(overlay);
    }

    const toggle = document.getElementById("sidebarToggleBtn");
    const close = () => {
        sidebar.classList.remove("open");
        overlay.classList.remove("show");
    };
    const open = () => {
        sidebar.classList.add("open");
        overlay.classList.add("show");
    };

    toggle?.addEventListener("click", () => {
        if (sidebar.classList.contains("open")) close();
        else open();
    });
    overlay.addEventListener("click", close);
    sidebar.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
    window.addEventListener("resize", () => {
        if (window.innerWidth > 760) close();
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") close();
    });
})();

// ===== COMMAND PALETTE =====
(function commandPalette() {
    const isAuthPage = location.pathname.toLowerCase().includes("login") || location.pathname.toLowerCase().includes("register");
    if (isAuthPage) return;

    let modal = document.getElementById("commandPalette");
    if (!modal) {
        modal = document.createElement("div");
        modal.id = "commandPalette";
        modal.className = "command-palette";
        modal.innerHTML = `
            <div class="command-card">
                <input id="commandInput" placeholder="Type a command (e.g., open adoption, theme dark, logout)..." />
                <div id="commandList" class="command-list"></div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    const input = modal.querySelector("#commandInput");
    const list = modal.querySelector("#commandList");
    const items = [
        { label: "Open Dashboard", run: () => location.href = "Index.html", keys: ["open dashboard", "dashboard", "home"] },
        { label: "Open Owner Center", run: () => location.href = "OwnerDashboard.html", keys: ["open owner", "owner"] },
        { label: "Open Employees", run: () => location.href = "ManageEmployees.html", keys: ["open employees", "employees"] },
        { label: "Open Elderly Care", run: () => location.href = "ElderlyCare.html", keys: ["open elderly", "elderly"] },
        { label: "Open Child Care", run: () => location.href = "ChildCare.html", keys: ["open child", "child"] },
        { label: "Open Animal Welfare", run: () => location.href = "AnimalWelfare.html", keys: ["open animal", "animal"] },
        { label: "Open Adoption", run: () => location.href = "Adoption.html", keys: ["open adoption", "adoption"] },
        { label: "Theme Dark", run: () => { document.body.classList.add("dark"); localStorage.setItem("appTheme", "dark"); }, keys: ["theme dark", "dark mode"] },
        { label: "Theme Light", run: () => { document.body.classList.remove("dark"); localStorage.setItem("appTheme", "light"); }, keys: ["theme light", "light mode"] },
        {
            label: "Logout", run: () => {
                localStorage.removeItem("userEmail");
                localStorage.removeItem("userRole");
                localStorage.removeItem("userName");
                location.href = "Login.html";
            }, keys: ["logout", "sign out"]
        }
    ];

    const open = () => {
        render("");
        modal.classList.add("show");
        setTimeout(() => input?.focus(), 10);
    };
    const close = () => modal.classList.remove("show");

    const render = (query) => {
        const q = query.trim().toLowerCase();
        const filtered = !q
            ? items
            : items.filter((it) => it.keys.some((k) => k.includes(q)) || it.label.toLowerCase().includes(q));
        list.innerHTML = filtered.map((it, idx) => `<button type="button" data-i="${idx}">${it.label}</button>`).join("");
        const ref = filtered;
        list.querySelectorAll("button").forEach((btn) => {
            btn.addEventListener("click", () => {
                const cmd = ref[Number(btn.dataset.i)];
                close();
                cmd?.run();
            });
        });
    };

    input?.addEventListener("input", () => render(input.value));
    modal.addEventListener("click", (e) => {
        if (e.target === modal) close();
    });

    document.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            if (modal.classList.contains("show")) close();
            else open();
        } else if (e.key === "Escape" && modal.classList.contains("show")) {
            close();
        } else if (e.key === "Enter" && modal.classList.contains("show")) {
            const first = list.querySelector("button");
            if (first) first.click();
        }
    });
})();

// ===== TOAST + ALERT REPLACEMENT =====
function showToast(message, type = "error", duration = 2600) {
    if (!message) return;
    let toast = document.getElementById("appToast");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "appToast";
        toast.className = "toast";
        document.body.appendChild(toast);
    }
    toast.textContent = String(message);
    toast.className = `toast show ${type}`;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
        toast.classList.remove("show");
    }, duration);
}

window.alert = function (message) {
    showToast(message, "error");
};

function buildSkeletonMarkup(rows = 3) {
    const count = Math.max(1, Math.min(8, Number(rows) || 3));
    return Array.from({ length: count }).map(() => `
        <article class="list-card skeleton-row" aria-hidden="true">
            <div class="skeleton-line w-lg"></div>
            <div class="skeleton-line w-md"></div>
            <div class="skeleton-pill"></div>
            <div class="skeleton-line w-sm"></div>
            <div class="skeleton-actions">
                <span class="skeleton-btn"></span>
                <span class="skeleton-btn"></span>
            </div>
        </article>
    `).join("");
}

function renderWithSkeleton(containerOrId, renderFn, options = {}) {
    const container = typeof containerOrId === "string"
        ? document.getElementById(containerOrId)
        : containerOrId;
    if (!container || typeof renderFn !== "function") {
        renderFn?.();
        return Promise.resolve();
    }

    const rows = Number(options.rows) || 3;
    const minDelay = Number(options.minDelay) || 130;
    container.innerHTML = buildSkeletonMarkup(rows);

    return new Promise((resolve) => {
        requestAnimationFrame(() => {
            setTimeout(() => {
                renderFn();
                resolve();
            }, minDelay);
        });
    });
}

window.renderWithSkeleton = renderWithSkeleton;

function showConfirm(message, options = {}) {
    return new Promise((resolve) => {
        let modal = document.getElementById("appConfirmModal");
        if (!modal) {
            modal = document.createElement("div");
            modal.id = "appConfirmModal";
            modal.className = "confirm-modal";
            modal.innerHTML = `
                <div class="confirm-card" role="dialog" aria-modal="true" aria-labelledby="confirmTitle">
                    <h3 id="confirmTitle">Please Confirm</h3>
                    <p id="confirmMessage"></p>
                    <div class="confirm-actions">
                        <button type="button" class="btn-small btn-gray" id="confirmCancelBtn">Cancel</button>
                        <button type="button" class="btn-small btn-danger" id="confirmOkBtn">Confirm</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
        }

        const msgEl = modal.querySelector("#confirmMessage");
        const okBtn = modal.querySelector("#confirmOkBtn");
        const cancelBtn = modal.querySelector("#confirmCancelBtn");
        msgEl.textContent = String(message || "Are you sure?");
        okBtn.textContent = options.okText || "Confirm";
        cancelBtn.textContent = options.cancelText || "Cancel";

        const cleanup = () => {
            modal.classList.remove("show");
            okBtn.onclick = null;
            cancelBtn.onclick = null;
            modal.onclick = null;
            document.removeEventListener("keydown", onEsc);
        };

        okBtn.onclick = () => {
            cleanup();
            resolve(true);
        };

        cancelBtn.onclick = () => {
            cleanup();
            resolve(false);
        };

        modal.onclick = (e) => {
            if (e.target === modal) {
                cleanup();
                resolve(false);
            }
        };

        const onEsc = (e) => {
            if (e.key === "Escape") {
                cleanup();
                resolve(false);
            }
        };
        document.addEventListener("keydown", onEsc);

        modal.classList.add("show");
    });
}

window.showConfirm = showConfirm;

// ===== AI COPILOT CHAT =====
(function aiCopilot() {
    const path = (location.pathname || "").toLowerCase();
    if (path.includes("login") || path.includes("register")) return;

    const userEmail = localStorage.getItem("userEmail");
    if (!userEmail) return;

    const CHAT_KEY = `ai_chat_${userEmail}`;
    const owner = localStorage.getItem("userEmail") || "guest";
    const role = localStorage.getItem("userRole") || "user";

    let history = loadHistory();

    const root = document.createElement("div");
    root.className = "ai-copilot";
    root.innerHTML = `
        <button class="ai-fab" id="aiFab" title="Open AI Copilot">
            <span>AI</span>
        </button>
        <section class="ai-panel" id="aiPanel" aria-label="AI Copilot">
            <header class="ai-head">
                <div>
                    <h3>Care AI Copilot</h3>
                    <p>Ask about records, risk, and actions</p>
                </div>
                <button type="button" id="aiClose" aria-label="Close">x</button>
            </header>
            <div class="ai-messages" id="aiMessages"></div>
            <form class="ai-input-wrap" id="aiForm">
                <input id="aiInput" placeholder="Ask: summary, risks, employees, open adoption..." autocomplete="off" />
                <button type="submit">Send</button>
            </form>
        </section>
    `;
    document.body.appendChild(root);

    const refs = {
        fab: document.getElementById("aiFab"),
        panel: document.getElementById("aiPanel"),
        close: document.getElementById("aiClose"),
        form: document.getElementById("aiForm"),
        input: document.getElementById("aiInput"),
        messages: document.getElementById("aiMessages")
    };

    refs.fab?.addEventListener("click", () => {
        refs.panel.classList.toggle("open");
        if (refs.panel.classList.contains("open")) refs.input?.focus();
    });
    refs.close?.addEventListener("click", () => refs.panel.classList.remove("open"));

    refs.form?.addEventListener("submit", (e) => {
        e.preventDefault();
        const text = refs.input.value.trim();
        if (!text) return;
        pushMessage("user", text);
        refs.input.value = "";

        const answer = getAiResponse(text);
        setTimeout(() => pushMessage("bot", answer), 220);
    });

    if (!history.length) {
        pushMessage("bot", `Hi ${userEmail.split("@")[0]}, I can help with summaries, risks, and quick navigation.`);
    } else {
        renderHistory();
    }

    function loadHistory() {
        try {
            return JSON.parse(localStorage.getItem(CHAT_KEY) || "[]");
        } catch {
            return [];
        }
    }

    function saveHistory() {
        localStorage.setItem(CHAT_KEY, JSON.stringify(history.slice(-40)));
    }

    function renderHistory() {
        refs.messages.innerHTML = history.map((m) => `
            <div class="ai-msg ${m.role}">
                <div>${escapeHtml(m.text)}</div>
            </div>
        `).join("");
        refs.messages.scrollTop = refs.messages.scrollHeight;
    }

    function pushMessage(roleName, text) {
        history.push({ role: roleName, text: String(text), ts: Date.now() });
        saveHistory();
        renderHistory();
    }

    function escapeHtml(v) {
        return String(v)
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll("\"", "&quot;")
            .replaceAll("'", "&#39;");
    }

    function getStore(key) {
        try {
            return JSON.parse(localStorage.getItem(key) || "[]");
        } catch {
            return [];
        }
    }

    function getDashboard() {
        try {
            return JSON.parse(localStorage.getItem(`owner_dashboard_${owner}`) || "{}");
        } catch {
            return {};
        }
    }

    function summarize() {
        const elderly = getStore(`elderlyRecords_${owner}`);
        const child = getStore(`childRecords_${owner}`);
        const animals = getStore(`animalRecords_${owner}`);
        const adoptions = getStore(`adoptions_${owner}`);
        const employees = getStore(`employees_${owner}`);
        const dash = getDashboard();
        const openTasks = (dash.tasks || []).filter((t) => !t.done).length;
        const critical = (dash.alerts || []).filter((a) => a.severity === "critical").length;

        return `Live snapshot: ${employees.length} employees, ${elderly.length} elderly, ${child.length} children, ${animals.length} animals, ${adoptions.length} adoption requests, ${openTasks} open tasks, ${critical} critical alerts.`;
    }

    function getAiResponse(text) {
        const q = text.toLowerCase();

        if (q.includes("help")) {
            return "Try: summary, employees, tasks, alerts, risks, open elderly, open adoption, who am i.";
        }
        if (q.includes("who am i") || q.includes("my role")) {
            return `You are logged in as ${userEmail} with role ${role}.`;
        }
        if (q.includes("summary") || q.includes("overview") || q.includes("status")) {
            return summarize();
        }
        if (q.includes("employee")) {
            const employees = getStore(`employees_${owner}`);
            if (!employees.length) return "No employees found yet.";
            const preview = employees.slice(0, 4).map((e) => `${e.name} (${e.role})`).join(", ");
            return `Team size is ${employees.length}. Top records: ${preview}.`;
        }
        if (q.includes("task")) {
            const dash = getDashboard();
            const tasks = dash.tasks || [];
            const open = tasks.filter((t) => !t.done);
            if (!tasks.length) return "No tasks found in owner dashboard.";
            return `${open.length} open tasks and ${tasks.length - open.length} completed tasks.`;
        }
        if (q.includes("alert") || q.includes("risk")) {
            const dash = getDashboard();
            const alerts = dash.alerts || [];
            const critical = alerts.filter((a) => a.severity === "critical").length;
            if (!alerts.length) return "No active alerts. Risk looks stable.";
            return `${alerts.length} active alerts, including ${critical} critical. Recommend prioritizing critical issues first.`;
        }

        const navRules = [
            { key: "owner", url: "OwnerDashboard.html" },
            { key: "employee", url: "ManageEmployees.html" },
            { key: "elderly", url: "ElderlyCare.html" },
            { key: "child", url: "ChildCare.html" },
            { key: "animal", url: "AnimalWelfare.html" },
            { key: "adoption", url: "Adoption.html" },
            { key: "dashboard", url: "Index.html" }
        ];
        const nav = navRules.find((r) => q.includes(`open ${r.key}`) || q === r.key);
        if (nav) {
            setTimeout(() => { window.location.href = nav.url; }, 450);
            return `Opening ${nav.key} page now.`;
        }

        if (q.includes("improve") || q.includes("suggest")) {
            return "Priority suggestions: reduce open tasks under 5, keep critical alerts at 0, and maintain staffing coverage above 80%.";
        }

        return "I can analyze your local dashboard data. Ask for summary, tasks, alerts, employees, or say open adoption.";
    }
})();

// ===== MODAL (GENERIC) =====
function setupModal(openId, modalId, closeSelector) {
    const open = document.getElementById(openId);
    const modal = document.getElementById(modalId);
    const close = modal ? modal.querySelector(closeSelector) : null;
    if (!open || !modal || !close) return;

    open.onclick = () => modal.style.display = "flex";
    close.onclick = () => modal.style.display = "none";
    window.addEventListener("click", (e) => { if (e.target === modal) modal.style.display = "none"; });
}

// ===== LIVE SEARCH (GENERIC) =====
function setupSearch(inputId, cardClass) {
    const input = document.getElementById(inputId);
    if (!input) return;
    input.onkeyup = () => {
        const v = input.value.toLowerCase();
        document.querySelectorAll(cardClass).forEach(card => {
            card.style.display = card.innerText.toLowerCase().includes(v) ? "grid" : "none";
        });
    };
}

// ===== COUNTERS =====
function animateCounters() {
    document.querySelectorAll("[data-count]").forEach((el) => {
        const target = parseFloat(el.dataset.count);
        let current = 0;
        const step = target / 40;

        const timer = setInterval(() => {
            current += step;
            el.textContent = target % 1 === 0 ? Math.floor(current) : current.toFixed(1);
            if (current >= target) { el.textContent = target; clearInterval(timer); }
        }, 25);
    });
}

// ===== REAL-TIME TREND CHART =====
function createRealtimeTrendChart(options) {
    const canvas = document.getElementById(options?.canvasId || "");
    if (!canvas || typeof options?.getSeries !== "function") {
        return { refresh() { }, destroy() { } };
    }

    const ctx = canvas.getContext("2d");
    const intervalMs = Number(options.intervalMs) || 2600;
    const maxPoints = Number(options.maxPoints) || 18;
    const history = new Map();

    function ensureSize() {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        const w = Math.max(240, Math.floor(rect.width || canvas.width || 360));
        const h = Math.max(150, Math.floor(canvas.height || 180));
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return { w, h };
    }

    function tick() {
        const series = options.getSeries() || [];
        series.forEach((s) => {
            if (!history.has(s.key)) history.set(s.key, []);
            const arr = history.get(s.key);
            arr.push(Number(s.value) || 0);
            if (arr.length > maxPoints) arr.shift();
        });
        draw(series);
    }

    function draw(series) {
        const { w, h } = ensureSize();
        ctx.clearRect(0, 0, w, h);

        // Card-like plotting area
        ctx.fillStyle = "rgba(148, 163, 184, 0.08)";
        ctx.fillRect(0, 0, w, h);

        const pad = { top: 14, right: 12, bottom: 22, left: 14 };
        const pw = w - pad.left - pad.right;
        const ph = h - pad.top - pad.bottom;

        // Grid
        ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
        ctx.lineWidth = 1;
        for (let i = 0; i <= 3; i++) {
            const y = pad.top + (ph * i) / 3;
            ctx.beginPath();
            ctx.moveTo(pad.left, y);
            ctx.lineTo(w - pad.right, y);
            ctx.stroke();
        }

        let maxY = 5;
        history.forEach((arr) => {
            arr.forEach((v) => { if (v > maxY) maxY = v; });
        });
        maxY = Math.ceil(maxY * 1.2);

        series.forEach((s) => {
            const points = history.get(s.key) || [];
            if (!points.length) return;
            const color = s.color || "#2563eb";

            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            points.forEach((v, i) => {
                const x = pad.left + (pw * i) / Math.max(1, maxPoints - 1);
                const y = pad.top + ph - (v / maxY) * ph;
                if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            });
            ctx.stroke();

            const lastVal = points[points.length - 1];
            const lx = pad.left + (pw * (points.length - 1)) / Math.max(1, maxPoints - 1);
            const ly = pad.top + ph - (lastVal / maxY) * ph;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(lx, ly, 3, 0, Math.PI * 2);
            ctx.fill();
        });

        // Mini legend
        ctx.font = "12px Poppins, sans-serif";
        let lx = pad.left;
        series.forEach((s) => {
            const val = (history.get(s.key) || [0]).slice(-1)[0] || 0;
            const text = `${s.label}: ${val}`;
            ctx.fillStyle = s.color || "#2563eb";
            ctx.fillRect(lx, h - 14, 8, 8);
            ctx.fillStyle = "#475569";
            ctx.fillText(text, lx + 12, h - 7);
            lx += Math.min(170, ctx.measureText(text).width + 30);
        });
    }

    tick();
    const timer = setInterval(tick, intervalMs);
    window.addEventListener("resize", () => draw(options.getSeries() || []));

    return {
        refresh() { tick(); },
        destroy() { clearInterval(timer); }
    };
}

// ===== VALIDATION HELPERS =====
function normalizeText(value) {
    return String(value || "").trim().replace(/\s+/g, " ").toLowerCase();
}

function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}

function isStrongPassword(value) {
    const v = String(value || "");
    return v.length >= 8 && /[A-Z]/.test(v) && /[a-z]/.test(v) && /\d/.test(v) && /[^A-Za-z0-9]/.test(v);
}

function isReasonableName(value, min = 2, max = 50) {
    const v = String(value || "").trim();
    return v.length >= min && v.length <= max && /^[A-Za-z][A-Za-z\s.'-]*$/.test(v);
}

function isDateInFuture(value) {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    d.setHours(0, 0, 0, 0);
    return d > today;
}

function hasDuplicateRecord(records, candidate, keys, ignoreId = null) {
    return records.some((item) => {
        if (ignoreId && item.id === ignoreId) return false;
        return keys.every((key) => normalizeText(item[key]) === normalizeText(candidate[key]));
    });
}

// ===== OWNER DASHBOARD =====
(function ownerDashboard() {
    if (document.body.dataset.page !== "owner-dashboard") return;

    const role = localStorage.getItem("userRole");
    const ownerEmail = localStorage.getItem("userEmail");
    if (!ownerEmail || role !== "admin") {
        window.location.replace("Index.html");
        return;
    }

    const EMP_KEY = `employees_${ownerEmail}`;
    const DASH_KEY = `owner_dashboard_${ownerEmail}`;

    const today = new Date();
    const defaultState = {
        tasks: [
            { id: crypto.randomUUID(), title: "Approve next month staffing roster", priority: "high", dueDate: formatDateInput(addDays(today, 2)), done: false },
            { id: crypto.randomUUID(), title: "Review medication compliance report", priority: "medium", dueDate: formatDateInput(addDays(today, 1)), done: false },
            { id: crypto.randomUUID(), title: "Sign off facility safety checklist", priority: "low", dueDate: formatDateInput(addDays(today, 4)), done: true }
        ],
        events: [
            { id: crypto.randomUUID(), title: "Weekly care leads sync", dateTime: formatDateTimeInput(addDays(today, 1)) },
            { id: crypto.randomUUID(), title: "Vendor quality audit", dateTime: formatDateTimeInput(addDays(today, 3)) }
        ],
        alerts: [
            { id: crypto.randomUUID(), title: "Night shift short by one caregiver", severity: "critical" },
            { id: crypto.randomUUID(), title: "Two overdue intake assessments", severity: "warning" },
            { id: crypto.randomUUID(), title: "Vaccination documentation verified", severity: "info" }
        ],
        activity: [
            { id: crypto.randomUUID(), text: "Dashboard initialized for owner workspace", createdAt: new Date().toISOString() }
        ],
        notes: [],
        settings: {
            weeklyTaskTarget: 8,
            lastSync: new Date().toISOString()
        }
    };

    let state = loadState();

    const refs = {
        welcomeTitle: document.getElementById("welcomeTitle"),
        welcomeSubtitle: document.getElementById("welcomeSubtitle"),
        liveDate: document.getElementById("liveDate"),
        liveTime: document.getElementById("liveTime"),
        employeeHighlights: document.getElementById("employeeHighlights"),
        scheduleList: document.getElementById("scheduleList"),
        taskList: document.getElementById("taskList"),
        alertList: document.getElementById("alertList"),
        activityList: document.getElementById("activityList"),
        targetProgress: document.getElementById("targetProgress"),
        targetMeta: document.getElementById("targetMeta"),
        targetLabel: document.getElementById("targetLabel"),
        employeeStatusPill: document.getElementById("employeeStatusPill"),
        lastSyncText: document.getElementById("lastSyncText"),
        ownerSearch: document.getElementById("ownerSearch"),
        riskChart: document.getElementById("riskChart"),
        taskModal: document.getElementById("taskModal"),
        eventModal: document.getElementById("eventModal"),
        taskForm: document.getElementById("taskForm"),
        eventForm: document.getElementById("eventForm"),
        taskTitleInput: document.getElementById("taskTitleInput"),
        taskPriorityInput: document.getElementById("taskPriorityInput"),
        taskDueInput: document.getElementById("taskDueInput"),
        eventTitleInput: document.getElementById("eventTitleInput"),
        eventDateInput: document.getElementById("eventDateInput"),
        simStaffGap: document.getElementById("simStaffGap"),
        simIncidents: document.getElementById("simIncidents"),
        simOccupancy: document.getElementById("simOccupancy"),
        simStatus: document.getElementById("simStatus"),
        simScoreRing: document.getElementById("simScoreRing"),
        simScoreValue: document.getElementById("simScoreValue"),
        simPlanList: document.getElementById("simPlanList")
    };

    const kpiRefs = {
        employees: document.querySelector("[data-kpi='employees']"),
        openTasks: document.querySelector("[data-kpi='openTasks']"),
        criticalAlerts: document.querySelector("[data-kpi='criticalAlerts']"),
        coverage: document.querySelector("[data-kpi='coverage']")
    };

    bindEvents();
    renderAll();
    startClock();

    function bindEvents() {
        document.getElementById("ownerLogoutBtn")?.addEventListener("click", () => {
            localStorage.removeItem("userEmail");
            localStorage.removeItem("userRole");
            window.location.href = "Login.html";
        });

        document.getElementById("addTaskBtn")?.addEventListener("click", () => openModal(refs.taskModal));
        document.getElementById("addEventBtn")?.addEventListener("click", () => openModal(refs.eventModal));

        document.querySelectorAll("[data-close]").forEach((btn) => {
            btn.addEventListener("click", () => closeModal(document.getElementById(btn.dataset.close)));
        });

        [refs.taskModal, refs.eventModal].forEach((modal) => {
            modal?.addEventListener("click", (e) => {
                if (e.target === modal) closeModal(modal);
            });
        });

        refs.taskForm?.addEventListener("submit", (e) => {
            e.preventDefault();
            const title = refs.taskTitleInput.value.trim();
            const dueDate = refs.taskDueInput.value;
            if (!title || title.length < 5 || title.length > 120) {
                alert("Task title must be between 5 and 120 characters.");
                return;
            }
            if (isDateInFuture(dueDate) === false && new Date(dueDate).setHours(0, 0, 0, 0) < new Date().setHours(0, 0, 0, 0)) {
                alert("Task due date cannot be in the past.");
                return;
            }
            if (hasDuplicateRecord(state.tasks, { title, dueDate }, ["title", "dueDate"])) {
                alert("A task with the same title and due date already exists.");
                return;
            }
            state.tasks.unshift({
                id: crypto.randomUUID(),
                title,
                priority: refs.taskPriorityInput.value,
                dueDate,
                done: false
            });
            addActivity(`Task created: ${title}`);
            refs.taskForm.reset();
            closeModal(refs.taskModal);
            persistAndRender();
        });

        refs.eventForm?.addEventListener("submit", (e) => {
            e.preventDefault();
            const title = refs.eventTitleInput.value.trim();
            const dateTime = refs.eventDateInput.value;
            if (!title || title.length < 4 || title.length > 120) {
                alert("Event title must be between 4 and 120 characters.");
                return;
            }
            if (!dateTime || new Date(dateTime) < new Date()) {
                alert("Event date/time must be in the future.");
                return;
            }
            if (hasDuplicateRecord(state.events, { title, dateTime }, ["title", "dateTime"])) {
                alert("An event with the same title and date already exists.");
                return;
            }
            state.events.push({
                id: crypto.randomUUID(),
                title,
                dateTime
            });
            addActivity(`Event scheduled: ${title}`);
            refs.eventForm.reset();
            closeModal(refs.eventModal);
            persistAndRender();
        });

        document.getElementById("runHealthCheck")?.addEventListener("click", (e) => {
            e.preventDefault();
            const pending = state.tasks.filter((t) => !t.done).length;
            const critical = state.alerts.filter((a) => a.severity === "critical").length;
            const msg = critical > 0 || pending > 6
                ? `Health Check: attention required (${critical} critical alerts, ${pending} pending tasks).`
                : "Health Check: system conditions stable.";
            addActivity(msg);
            persistAndRender();
        });

        document.getElementById("generatePlan")?.addEventListener("click", (e) => {
            e.preventDefault();
            const plans = [
                "Rotate senior caregivers into high dependency units for two shifts.",
                "Run cross-service handoff review between Child Care and Elderly Care.",
                "Perform one-day quality sprint on intake records."
            ];
            const pick = plans[Math.floor(Math.random() * plans.length)];
            addActivity(`Weekly Plan Generated: ${pick}`);
            persistAndRender();
        });

        document.getElementById("quickNoteForm")?.addEventListener("submit", (e) => {
            e.preventDefault();
            const input = document.getElementById("quickNoteInput");
            const val = input.value.trim();
            if (val.length < 6 || val.length > 220) {
                alert("Quick note must be between 6 and 220 characters.");
                return;
            }
            if (state.notes.length && normalizeText(state.notes[0].text) === normalizeText(val)) {
                alert("This note is identical to your latest note.");
                return;
            }
            state.notes.unshift({ id: crypto.randomUUID(), text: val, createdAt: new Date().toISOString() });
            addActivity(`Owner note published: ${val}`);
            input.value = "";
            persistAndRender();
        });

        document.getElementById("clearActivityBtn")?.addEventListener("click", async () => {
            const ok = await showConfirm("Clear all activity entries?", { okText: "Clear" });
            if (!ok) return;
            state.activity = [];
            addActivity("Activity timeline cleared.");
            persistAndRender();
        });

        refs.ownerSearch?.addEventListener("input", () => {
            const value = refs.ownerSearch.value.toLowerCase().trim();
            document.querySelectorAll(".owner-item").forEach((item) => {
                const visible = item.innerText.toLowerCase().includes(value);
                item.classList.toggle("hide", !visible);
            });
        });

        document.getElementById("exportDashboard")?.addEventListener("click", () => {
            const payload = {
                exportedAt: new Date().toISOString(),
                ownerEmail,
                dashboard: state,
                employees: getEmployees()
            };
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "care-connect-owner-backup.json";
            a.click();
            URL.revokeObjectURL(url);
            addActivity("Dashboard backup exported.");
            persistAndRender();
        });

        document.getElementById("importDashboardFile")?.addEventListener("change", async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
                const text = await file.text();
                const imported = JSON.parse(text);
                if (imported.dashboard) {
                    state = sanitizeState(imported.dashboard);
                    saveState();
                }
                if (Array.isArray(imported.employees)) {
                    localStorage.setItem(EMP_KEY, JSON.stringify(imported.employees));
                }
                addActivity("Dashboard backup imported.");
                persistAndRender();
            } catch (err) {
                addActivity("Import failed: invalid backup file.");
                persistAndRender();
            } finally {
                e.target.value = "";
            }
        });

        refs.taskList?.addEventListener("click", async (e) => {
            const button = e.target.closest("button[data-action]");
            if (!button) return;
            const { action, id } = button.dataset;
            if (!id) return;
            if (action === "toggle-task") {
                state.tasks = state.tasks.map((task) => task.id === id ? { ...task, done: !task.done } : task);
                addActivity("Task status updated.");
            }
            if (action === "delete-task") {
                const ok = await showConfirm("Delete this task?", { okText: "Delete" });
                if (!ok) return;
                state.tasks = state.tasks.filter((task) => task.id !== id);
                addActivity("Task removed.");
            }
            persistAndRender();
        });

        refs.scheduleList?.addEventListener("click", async (e) => {
            const button = e.target.closest("button[data-action='delete-event']");
            if (!button) return;
            const ok = await showConfirm("Delete this event?", { okText: "Delete" });
            if (!ok) return;
            const id = button.dataset.id;
            state.events = state.events.filter((event) => event.id !== id);
            addActivity("Event deleted.");
            persistAndRender();
        });

        refs.alertList?.addEventListener("click", async (e) => {
            const button = e.target.closest("button[data-action='resolve-alert']");
            if (!button) return;
            const ok = await showConfirm("Resolve and remove this alert?", { okText: "Resolve" });
            if (!ok) return;
            const id = button.dataset.id;
            state.alerts = state.alerts.filter((alert) => alert.id !== id);
            addActivity("Alert resolved.");
            persistAndRender();
        });

        [refs.simStaffGap, refs.simIncidents, refs.simOccupancy].forEach((input) => {
            input?.addEventListener("input", renderSimulator);
        });

        document.getElementById("applySimPlanBtn")?.addEventListener("click", () => {
            const sim = computeSimulation();
            addActivity(`Simulator Plan Applied (Risk ${sim.score}): ${sim.plan[0]}`);
            showToast("Simulation plan added to timeline.", "success");
            persistAndRender();
        });
    }

    function loadState() {
        const raw = localStorage.getItem(DASH_KEY);
        if (!raw) return structuredClone(defaultState);
        try {
            return sanitizeState(JSON.parse(raw));
        } catch {
            return structuredClone(defaultState);
        }
    }

    function sanitizeState(input) {
        return {
            tasks: Array.isArray(input.tasks) ? input.tasks : structuredClone(defaultState.tasks),
            events: Array.isArray(input.events) ? input.events : structuredClone(defaultState.events),
            alerts: Array.isArray(input.alerts) ? input.alerts : structuredClone(defaultState.alerts),
            activity: Array.isArray(input.activity) ? input.activity : [],
            notes: Array.isArray(input.notes) ? input.notes : [],
            settings: {
                weeklyTaskTarget: Number(input.settings?.weeklyTaskTarget) || defaultState.settings.weeklyTaskTarget,
                lastSync: input.settings?.lastSync || new Date().toISOString()
            }
        };
    }

    function saveState() {
        state.settings.lastSync = new Date().toISOString();
        localStorage.setItem(DASH_KEY, JSON.stringify(state));
    }

    function persistAndRender() {
        saveState();
        renderAll();
    }

    function renderAll() {
        const employees = getEmployees();
        renderWelcome();
        renderKpis(employees);
        renderEmployees(employees);
        renderSchedule();
        renderTasks();
        renderAlerts();
        renderActivity();
        renderTargets();
        drawRiskChart();
        renderLastSync();
        renderSimulator();
    }

    function renderWelcome() {
        const name = ownerEmail.split("@")[0].replace(/[._-]/g, " ");
        refs.welcomeTitle.textContent = `Welcome ${toTitle(name)}`;
        refs.welcomeSubtitle.textContent = "Your care ecosystem is running with live operational insights.";
    }

    function renderKpis(employees) {
        const openTasks = state.tasks.filter((task) => !task.done).length;
        const criticalAlerts = state.alerts.filter((a) => a.severity === "critical").length;
        const coverageRaw = employees.length * 11 - criticalAlerts * 8 - openTasks * 2;
        const coverage = Math.max(35, Math.min(98, coverageRaw));

        kpiRefs.employees.textContent = employees.length;
        kpiRefs.openTasks.textContent = openTasks;
        kpiRefs.criticalAlerts.textContent = criticalAlerts;
        kpiRefs.coverage.textContent = `${coverage}%`;
    }

    function renderEmployees(employees) {
        const target = refs.employeeHighlights;
        const shortage = employees.length < 5;
        refs.employeeStatusPill.textContent = shortage ? "Hiring Needed" : "Coverage Good";
        refs.employeeStatusPill.style.background = shortage ? "rgba(239,68,68,0.14)" : "rgba(34,197,94,0.16)";
        refs.employeeStatusPill.style.color = shortage ? "#b91c1c" : "#166534";

        if (!employees.length) {
            target.innerHTML = `<p class="owner-empty">No employees found. Add team members from Manage Employees.</p>`;
            return;
        }
        target.innerHTML = employees.slice(0, 6).map((emp) => `
            <div class="owner-item">
                <div class="owner-item-main">
                    <strong>${safe(emp.name || "Unnamed")}</strong>
                    <span>${safe(emp.role || "General Staff")}</span>
                </div>
                <span class="owner-tag tag-info">Onboarded</span>
            </div>
        `).join("");
    }

    function renderSchedule() {
        const sorted = [...state.events].sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
        if (!sorted.length) {
            refs.scheduleList.innerHTML = `<p class="owner-empty">No upcoming events. Add one to organize leadership workflows.</p>`;
            return;
        }
        refs.scheduleList.innerHTML = sorted.slice(0, 6).map((event) => `
            <div class="owner-item">
                <div class="owner-item-main">
                    <strong>${safe(event.title)}</strong>
                    <span>${formatHumanDateTime(event.dateTime)}</span>
                </div>
                <div class="owner-item-actions">
                    <button class="owner-action danger" data-action="delete-event" data-id="${event.id}">Delete</button>
                </div>
            </div>
        `).join("");
    }

    function renderTasks() {
        if (!state.tasks.length) {
            refs.taskList.innerHTML = `<p class="owner-empty">No tasks yet. Use + Task to create your mission board.</p>`;
            return;
        }
        refs.taskList.innerHTML = state.tasks.map((task) => {
            const tag = task.done ? "tag-info" : `tag-${task.priority}`;
            const label = task.done ? "Done" : task.priority;
            return `
            <div class="owner-item">
                <div class="owner-item-main">
                    <strong>${safe(task.title)}</strong>
                    <span>Due ${safe(task.dueDate || "No due date")}</span>
                </div>
                <span class="owner-tag ${tag}">${safe(label)}</span>
                <div class="owner-item-actions">
                    <button class="owner-action" data-action="toggle-task" data-id="${task.id}">${task.done ? "Reopen" : "Done"}</button>
                    <button class="owner-action danger" data-action="delete-task" data-id="${task.id}">Delete</button>
                </div>
            </div>`;
        }).join("");
    }

    function renderAlerts() {
        if (!state.alerts.length) {
            refs.alertList.innerHTML = `<p class="owner-empty">No active alerts. Great operational stability.</p>`;
            return;
        }
        refs.alertList.innerHTML = state.alerts.map((alert) => `
            <div class="owner-item">
                <div class="owner-item-main">
                    <strong>${safe(alert.title)}</strong>
                    <span>Severity: ${safe(alert.severity)}</span>
                </div>
                <span class="owner-tag tag-${alert.severity === "critical" ? "critical" : alert.severity === "warning" ? "medium" : "info"}">${safe(alert.severity)}</span>
                <div class="owner-item-actions">
                    <button class="owner-action" data-action="resolve-alert" data-id="${alert.id}">Resolve</button>
                </div>
            </div>
        `).join("");
    }

    function renderActivity() {
        const feed = [...state.notes.map((note) => ({
            id: note.id,
            text: `Owner note: ${note.text}`,
            createdAt: note.createdAt
        })), ...state.activity].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        if (!feed.length) {
            refs.activityList.innerHTML = `<p class="owner-empty">No activity yet.</p>`;
            return;
        }

        refs.activityList.innerHTML = feed.slice(0, 10).map((item) => `
            <div class="owner-item">
                <div class="owner-item-main">
                    <strong>${safe(item.text)}</strong>
                    <span>${timeAgo(item.createdAt)}</span>
                </div>
            </div>
        `).join("");
    }

    function renderTargets() {
        const closed = state.tasks.filter((task) => task.done).length;
        const target = state.settings.weeklyTaskTarget;
        const percent = Math.min(100, Math.round((closed / target) * 100));
        refs.targetProgress.style.width = `${percent}%`;
        refs.targetMeta.textContent = `${closed} / ${target} tasks closed`;
        refs.targetLabel.textContent = `${percent}% complete`;
    }

    function renderLastSync() {
        refs.lastSyncText.textContent = `Synced ${timeAgo(state.settings.lastSync)}`;
    }

    function drawRiskChart() {
        const canvas = refs.riskChart;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        const dpr = window.devicePixelRatio || 1;
        const w = canvas.clientWidth || 360;
        const h = canvas.height || 190;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(0, h - 24, w, 1);

        const high = state.alerts.filter((a) => a.severity === "critical").length;
        const med = state.alerts.filter((a) => a.severity === "warning").length;
        const low = state.alerts.filter((a) => a.severity === "info").length;
        const data = [
            { label: "Critical", value: high, color: "#ef4444" },
            { label: "Warning", value: med, color: "#f59e0b" },
            { label: "Info", value: low, color: "#10b981" }
        ];
        const maxVal = Math.max(1, ...data.map((d) => d.value));
        const barWidth = 54;
        const gap = 34;
        const startX = 20;

        data.forEach((item, i) => {
            const x = startX + i * (barWidth + gap);
            const barHeight = ((h - 56) * item.value) / maxVal;
            const y = h - 25 - barHeight;
            ctx.fillStyle = item.color;
            roundRect(ctx, x, y, barWidth, barHeight, 10, true, false);
            ctx.fillStyle = "#1e293b";
            ctx.font = "12px Manrope, sans-serif";
            ctx.fillText(item.label, x, h - 8);
            ctx.fillText(String(item.value), x + 20, y - 6);
        });
    }

    function computeSimulation() {
        const staffing = Number(refs.simStaffGap?.value || 0);
        const incidents = Number(refs.simIncidents?.value || 0);
        const occupancy = Number(refs.simOccupancy?.value || 0);
        const raw = staffing * 0.45 + incidents * 0.35 + occupancy * 0.2;
        const score = Math.round(Math.max(0, Math.min(100, raw)));

        let status = "Balanced";
        let color = "#22c55e";
        let plan = [
            "Maintain current staffing pattern and continue standard monitoring.",
            "Run a 15-minute handoff review at shift change."
        ];

        if (score >= 70) {
            status = "Critical";
            color = "#ef4444";
            plan = [
                "Activate emergency backup roster within 30 minutes.",
                "Move senior staff to highest-risk units immediately.",
                "Trigger hourly executive check-ins until risk drops."
            ];
        } else if (score >= 40) {
            status = "Watchlist";
            color = "#f59e0b";
            plan = [
                "Reassign one floating caregiver to high-demand units.",
                "Pause non-urgent admin tasks for frontline support.",
                "Run a focused incident-prevention huddle."
            ];
        }

        return { staffing, incidents, occupancy, score, status, color, plan };
    }

    function renderSimulator() {
        if (!refs.simScoreValue || !refs.simScoreRing || !refs.simPlanList || !refs.simStatus) return;
        const sim = computeSimulation();
        refs.simScoreValue.textContent = String(sim.score);
        refs.simScoreRing.style.background = `conic-gradient(${sim.color} ${sim.score * 3.6}deg, #e2e8f0 0deg)`;
        refs.simPlanList.innerHTML = sim.plan.map((line) => `<li>${safe(line)}</li>`).join("");
        refs.simStatus.textContent = sim.status;
        refs.simStatus.style.background = sim.status === "Balanced"
            ? "rgba(34,197,94,0.15)"
            : sim.status === "Watchlist"
                ? "rgba(245,158,11,0.15)"
                : "rgba(239,68,68,0.15)";
        refs.simStatus.style.color = sim.status === "Balanced"
            ? "#166534"
            : sim.status === "Watchlist"
                ? "#92400e"
                : "#991b1b";
    }

    function getEmployees() {
        try {
            return JSON.parse(localStorage.getItem(EMP_KEY) || "[]");
        } catch {
            return [];
        }
    }

    function addActivity(text) {
        state.activity.unshift({
            id: crypto.randomUUID(),
            text,
            createdAt: new Date().toISOString()
        });
        state.activity = state.activity.slice(0, 40);
    }

    function startClock() {
        const render = () => {
            const now = new Date();
            refs.liveDate.textContent = now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "short", year: "numeric" });
            refs.liveTime.textContent = now.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
        };
        render();
        setInterval(render, 1000);
    }

    function openModal(el) {
        if (!el) return;
        el.style.display = "flex";
    }

    function closeModal(el) {
        if (!el) return;
        el.style.display = "none";
    }

    function toTitle(text) {
        return text.replace(/\b\w/g, (char) => char.toUpperCase());
    }

    function safe(value) {
        return String(value)
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll("\"", "&quot;")
            .replaceAll("'", "&#39;");
    }

    function formatDateInput(date) {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, "0");
        const d = String(date.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    }

    function formatDateTimeInput(date) {
        const ymd = formatDateInput(date);
        const hh = String(date.getHours()).padStart(2, "0");
        const mm = String(date.getMinutes()).padStart(2, "0");
        return `${ymd}T${hh}:${mm}`;
    }

    function formatHumanDateTime(dateTime) {
        const d = new Date(dateTime);
        if (Number.isNaN(d.getTime())) return "Invalid date";
        return d.toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    }

    function timeAgo(iso) {
        const diffMs = Date.now() - new Date(iso).getTime();
        if (Number.isNaN(diffMs)) return "just now";
        const minute = 60 * 1000;
        const hour = 60 * minute;
        const day = 24 * hour;
        if (diffMs < minute) return "just now";
        if (diffMs < hour) return `${Math.floor(diffMs / minute)}m ago`;
        if (diffMs < day) return `${Math.floor(diffMs / hour)}h ago`;
        return `${Math.floor(diffMs / day)}d ago`;
    }

    function addDays(base, offset) {
        const clone = new Date(base);
        clone.setDate(clone.getDate() + offset);
        return clone;
    }

    function roundRect(ctx, x, y, width, height, radius, fill, stroke) {
        if (height < 0) return;
        const r = Math.min(radius, width / 2, height / 2);
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + width, y, x + width, y + height, r);
        ctx.arcTo(x + width, y + height, x, y + height, r);
        ctx.arcTo(x, y + height, x, y, r);
        ctx.arcTo(x, y, x + width, y, r);
        ctx.closePath();
        if (fill) ctx.fill();
        if (stroke) ctx.stroke();
    }
})();
