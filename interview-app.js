(() => {
  const ivState = {
    initialized: false,
    ctx: null,
    activeTab: "dashboard",
    dashboard: null,
    activeSessionPayload: null,
    activeReportPayload: null,
    selectedCompanyId: null,
    dsaMonaco: null,
    lastDsaExecResult: null,
    timerId: null,
    elapsedSeconds: 0,
    paused: false,
    micRecognition: null,
    micActive: false,
    lastCompareA: "",
    lastCompareB: "",
  };

  function el(id) {
    return document.getElementById(id);
  }

  function escHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function headersWithKey() {
    const k = ivState.ctx?.getGeminiKey?.() || "";
    return k ? { "x-gemini-key": k } : {};
  }

  function switchIvTab(tabName) {
    ivState.activeTab = tabName;
    document.querySelectorAll("[data-iv-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-iv-tab") === tabName);
    });
    ["dashboard", "companies", "config", "resume", "room", "report", "plan", "history"].forEach((t) => {
      const node = el(`iv-view-${t}`);
      if (node) node.classList.toggle("hidden", t !== tabName);
    });
    if (tabName === "dashboard") renderDashboard();
    if (tabName === "companies") renderCompanies();
    if (tabName === "config") populateResumeSelect();
    if (tabName === "resume") renderResumes();
    if (tabName === "room") renderInterviewRoom();
    if (tabName === "report") renderReportView();
    if (tabName === "plan") renderPrepPlan();
    if (tabName === "history") renderHistoryAndCompare();
  }

  function renderDashboard() {
    const d = ivState.dashboard || { stats: {}, gamification: {}, history: [], prepPlan: null };
    const st = d.stats || {};
    const gm = d.gamification || {};
    const fmt = (v, suffix = "") => (v !== null && v !== undefined && v !== "" ? `${v}${suffix}` : "—");
    const mins = Math.round(Number(st.totalPracticeSeconds || 0) / 60);

    const kpiGrid = el("iv-kpi-grid");
    if (kpiGrid) {
      kpiGrid.innerHTML = `
        <div class="prog-kpi-card">
          <span>Interviews Completed</span>
          <strong>${st.totalCompleted || 0}</strong>
          <small>${st.totalCompleted ? "Verified Saved Sessions" : "Complete a mock to track"}</small>
        </div>
        <div class="prog-kpi-card">
          <span>Average Performance</span>
          <strong>${fmt(st.averagePerformance, "%")}</strong>
          <small>${st.averagePerformance !== null && st.averagePerformance !== undefined ? "Across completed mocks" : "No completed interviews yet"}</small>
        </div>
        <div class="prog-kpi-card">
          <span>Best Performance</span>
          <strong>${fmt(st.bestPerformance, "%")}</strong>
          <small>${st.bestPerformance !== null && st.bestPerformance !== undefined ? "Highest session score" : "No session score yet"}</small>
        </div>
        <div class="prog-kpi-card">
          <span>Total Practice Time</span>
          <strong>${st.totalCompleted ? `${mins} min` : "0 min"}</strong>
          <small>${gm.streakDays || 0} Day Practice Streak</small>
        </div>
      `;
    }

    const streakPill = el("iv-streak-pill");
    if (streakPill) streakPill.textContent = `${gm.streakDays || 0} Day Streak`;

    const skillWrap = el("iv-skill-progress-wrap");
    if (skillWrap) {
      const entries = Object.entries(st.skillScores || {});
      if (!entries.length) {
        skillWrap.innerHTML = `<p style="font-size:12.5px;color:#64748b;">Skill-wise accuracy bars appear after your first completed interview (zero fake placeholder bars).</p>`;
      } else {
        skillWrap.innerHTML = entries
          .slice(0, 6)
          .map(
            ([skill, val]) => `
            <div class="prog-bar-row" style="margin-bottom:8px;">
              <div class="prog-bar-meta"><span>${escHtml(skill)}</span><span>${val}%</span></div>
              <div class="prog-bar-bg"><div class="prog-bar-fill" style="width:${Math.min(100, Math.max(4, val))}%"></div></div>
            </div>`
          )
          .join("");
      }
    }

    const badgesWrap = el("iv-badges-wrap");
    if (badgesWrap) {
      const badges = Array.isArray(gm.badges) ? gm.badges : [];
      badgesWrap.innerHTML = badges.length
        ? badges.map((b) => `<span class="opp-status-pill">${escHtml(b)}</span>`).join("")
        : `<span class="contest-joined-pill">No badges unlocked yet — finish 1 mock interview to earn your first badge!</span>`;
    }

    const optLb = el("iv-optin-leaderboard");
    if (optLb) optLb.checked = Boolean(gm.leaderboardOptIn);
    const notifRem = el("iv-notif-reminders");
    if (notifRem) notifRem.checked = d.notifPrefs?.reminders !== false;

    const lbBox = el("iv-leaderboard-box");
    if (lbBox) {
      const lb = Array.isArray(gm.leaderboard) ? gm.leaderboard : [];
      lbBox.classList.toggle("hidden", !gm.leaderboardOptIn || !lb.length);
      if (gm.leaderboardOptIn && lb.length) {
        lbBox.innerHTML = `
          <strong style="font-size:12px;">Community Practice Streaks (Opt-In Only)</strong>
          <div style="margin-top:6px;display:flex;flex-direction:column;gap:4px;font-size:12px;">
            ${lb.map((u, i) => `<div>#${i + 1} ${escHtml(u.name)} &bull; ${u.total_completed} mocks &bull; ${u.streak_days}d streak</div>`).join("")}
          </div>
        `;
      }
    }

    const recs = el("iv-dash-recs");
    if (recs) {
      const plan = d.prepPlan;
      if (!plan || !plan.focusTopics?.length) {
        recs.innerHTML = `<p style="font-size:13px;color:#64748b;">No recommendations yet. Launch any Technical, DSA, System Design, HR, or Resume Mock Interview above to generate your personalized weak-topic study plan.</p>`;
      } else {
        recs.innerHTML = `
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
            <strong style="font-size:12.5px;">Recommended Focus Topics:</strong>
            ${plan.focusTopics.map((t) => `<span class="contest-unverified-pill">${escHtml(t)}</span>`).join("")}
          </div>
          <p style="font-size:12.5px;color:#475569;">Next Daily Goal: ${escHtml(plan.dailyTasks?.[0]?.title || "Review weak concepts in Study Plan")}</p>
        `;
      }
    }
  }

  function renderCompanies() {
    const grid = el("iv-company-grid");
    const detail = el("iv-company-detail");
    const toolbar = el("iv-company-toolbar");
    if (!grid || !detail) return;

    const companies = ivState.dashboard?.companies || [];
    if (ivState.selectedCompanyId) {
      const c = companies.find((x) => x.id === ivState.selectedCompanyId);
      if (c) {
        grid.classList.add("hidden");
        if (toolbar) toolbar.classList.add("hidden");
        detail.classList.remove("hidden");

        const checked = new Set(ivState.dashboard?.companyProgress?.[c.id] || []);
        const doneCount = c.checklist.filter((item) => checked.has(item)).length;
        const pct = Math.round((doneCount / Math.max(1, c.checklist.length)) * 100);

        detail.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
            <button type="button" class="btn-opp-sec" id="iv-comp-back-btn" style="flex:0 0 auto;padding:7px 13px;">&larr; All Companies</button>
            <button type="button" class="btn-opp-pri" id="iv-comp-start-btn" style="flex:0 0 auto;padding:8px 16px;">Start ${escHtml(c.name)} Mock Interview &rarr;</button>
          </div>
          <div style="margin-bottom:12px;">
            <span class="contest-unverified-pill">${escHtml(c.disclaimer)}</span>
            <h2 style="margin-top:8px;">${escHtml(c.name)} &mdash; ${escHtml(c.tagline)}</h2>
            <p style="font-size:13.5px;color:#475569;margin-top:4px;">${escHtml(c.intro)}</p>
          </div>
          <div class="opp-specs-grid" style="margin-bottom:14px;">
            <div class="opp-spec-item"><span>Common Job Roles</span><strong>${escHtml(c.roles.join(", "))}</strong></div>
            <div class="opp-spec-item"><span>Common Topics</span><strong>${escHtml(c.commonTopics.join(", "))}</strong></div>
            <div class="opp-spec-item"><span>Technical &amp; Coding Focus</span><strong>${escHtml(c.techFocus)}</strong></div>
            <div class="opp-spec-item"><span>HR &amp; DSA Pattern</span><strong>${escHtml(c.hrFocus)} | ${escHtml(c.dsaFocus)}</strong></div>
          </div>
          <h3 style="margin:12px 0 8px;">Frequently Discussed Interview Concepts</h3>
          <div class="pg-chal-grid" style="margin-bottom:16px;">
            ${c.concepts
              .map(
                (con) => `
              <div class="pg-chal-card">
                <strong style="font-size:13px;">${escHtml(con.title)}</strong>
                <p>${escHtml(con.detail)}</p>
              </div>`
              )
              .join("")}
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <h3>Preparation Checklist</h3>
            <span class="opp-status-pill">${pct}% Complete (${doneCount}/${c.checklist.length})</span>
          </div>
          <div class="iv-prefs-bar">
            ${c.checklist
              .map(
                (item, idx) => `
              <label class="iv-check-inline">
                <input type="checkbox" data-comp-chk="${idx}" ${checked.has(item) ? "checked" : ""} />
                <span>${escHtml(item)}</span>
              </label>`
              )
              .join("")}
          </div>
        `;

        el("iv-comp-back-btn")?.addEventListener("click", () => {
          ivState.selectedCompanyId = null;
          renderCompanies();
        });
        el("iv-comp-start-btn")?.addEventListener("click", () => {
          if (el("iv-cfg-company")) el("iv-cfg-company").value = c.id;
          if (el("iv-cfg-role")) el("iv-cfg-role").value = c.defaultRole || "Software Engineer";
          document.querySelectorAll("[data-iv-skill]").forEach((chip) => {
            chip.classList.toggle("active", (c.defaultSkills || []).includes(chip.getAttribute("data-iv-skill")));
          });
          switchIvTab("config");
        });
        detail.querySelectorAll("[data-comp-chk]").forEach((cb) => {
          cb.addEventListener("change", async () => {
            const nextChecked = [];
            detail.querySelectorAll("[data-comp-chk]").forEach((box) => {
              const i = Number(box.getAttribute("data-comp-chk"));
              if (box.checked && c.checklist[i]) nextChecked.push(c.checklist[i]);
            });
            const res = await ivState.ctx.apiRequest("/api/interview/company/progress", {
              method: "PUT",
              body: { companyId: c.id, checkedItems: nextChecked },
            });
            if (res.ok && res.data?.dashboard) {
              ivState.dashboard = res.data.dashboard;
              renderCompanies();
            }
          });
        });
        return;
      }
    }

    detail.classList.add("hidden");
    grid.classList.remove("hidden");
    if (toolbar) toolbar.classList.remove("hidden");

    const q = (el("iv-company-search")?.value || "").trim().toLowerCase();
    const list = companies.filter((c) => !q || `${c.name} ${c.tagline} ${c.commonTopics.join(" ")}`.toLowerCase().includes(q));
    grid.innerHTML = "";
    list.forEach((c) => {
      const checked = (ivState.dashboard?.companyProgress?.[c.id] || []).length;
      const pct = Math.round((checked / Math.max(1, c.checklist.length)) * 100);
      const card = document.createElement("article");
      card.className = "opp-card-rich";
      card.innerHTML = `
        <div class="opp-card-top">
          <span class="opp-org-name">${escHtml(c.name)}</span>
          <span class="opp-status-pill">${pct}% Prepared</span>
        </div>
        <h3>${escHtml(c.tagline)}</h3>
        <p class="opp-card-desc">${escHtml(c.intro)}</p>
        <div class="opp-specs-grid">
          <div class="opp-spec-item"><span>Roles</span><strong>${escHtml(c.roles.slice(0, 2).join(", "))}</strong></div>
          <div class="opp-spec-item"><span>Key Topics</span><strong>${escHtml(c.commonTopics.slice(0, 2).join(", "))}</strong></div>
        </div>
        <div class="opp-card-actions">
          <button type="button" class="btn-opp-sec iv-open-comp-btn">Preparation Guide &rarr;</button>
          <button type="button" class="btn-opp-pri iv-quick-comp-btn">Mock Interview</button>
        </div>
      `;
      card.querySelector(".iv-open-comp-btn")?.addEventListener("click", () => {
        ivState.selectedCompanyId = c.id;
        renderCompanies();
      });
      card.querySelector(".iv-quick-comp-btn")?.addEventListener("click", () => {
        if (el("iv-cfg-company")) el("iv-cfg-company").value = c.id;
        if (el("iv-cfg-role")) el("iv-cfg-role").value = c.defaultRole || "Software Engineer";
        switchIvTab("config");
      });
      grid.appendChild(card);
    });
  }

  function populateResumeSelect() {
    const sel = el("iv-cfg-resume");
    if (!sel) return;
    const prev = sel.value;
    sel.innerHTML = `<option value="">No Resume Attached</option>`;
    (ivState.dashboard?.resumes || []).forEach((r) => {
      const opt = document.createElement("option");
      opt.value = r.id;
      opt.textContent = `${r.fileName} (${(r.parsed?.skills || []).slice(0, 3).join(", ") || "Uploaded"})`;
      sel.appendChild(opt);
    });
    if (prev) sel.value = prev;
  }

  function renderResumes() {
    const listEl = el("iv-resume-list");
    if (!listEl) return;
    const resumes = ivState.dashboard?.resumes || [];
    if (!resumes.length) {
      listEl.innerHTML = `<p style="font-size:13px;color:#64748b;">No resumes uploaded yet. Upload a PDF resume on the left to unlock personalized resume-based project &amp; skill interviews.</p>`;
      return;
    }
    listEl.innerHTML = "";
    resumes.forEach((r) => {
      const p = r.parsed || {};
      const card = document.createElement("div");
      card.className = "contest-res-row";
      card.innerHTML = `
        <div style="flex:1;min-width:220px;">
          <strong>${escHtml(r.fileName)}</strong> <span class="contest-joined-pill">${Math.max(1, Math.round(r.fileSize / 1024))} KB</span>
          <div style="font-size:12px;color:#475569;margin-top:4px;">
            <strong>Skills:</strong> ${escHtml((p.skills || []).slice(0, 8).join(", ") || "None detected (try text-based PDF)")}<br/>
            <strong>Projects:</strong> ${p.projects?.length || 0} identified &bull; <strong>Status:</strong> ${escHtml(p.extractionStatus || "parsed")}
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="btn-opp-pri iv-res-use-btn" style="flex:0 0 auto;padding:6px 11px;">Interview From Resume</button>
          <button type="button" class="btn-opp-sec iv-res-del-btn" style="flex:0 0 auto;padding:6px 10px;color:#dc2626;">Delete</button>
        </div>
      `;
      card.querySelector(".iv-res-use-btn")?.addEventListener("click", () => {
        populateResumeSelect();
        if (el("iv-cfg-resume")) el("iv-cfg-resume").value = r.id;
        switchIvTab("config");
        ivState.ctx.showToast(`Attached "${r.fileName}" to Interview Config ✓`);
      });
      card.querySelector(".iv-res-del-btn")?.addEventListener("click", async () => {
        const res = await ivState.ctx.apiRequest(`/api/interview/resumes/${encodeURIComponent(r.id)}`, { method: "DELETE" });
        if (res.ok && res.data?.dashboard) {
          ivState.dashboard = res.data.dashboard;
          renderResumes();
          populateResumeSelect();
          ivState.ctx.showToast("Private resume deleted permanently.");
        }
      });
      listEl.appendChild(card);
    });
  }

  function startRoomTimer(durationMins) {
    if (ivState.timerId) clearInterval(ivState.timerId);
    const totalLimit = (durationMins || 30) * 60;
    const tick = () => {
      if (ivState.paused || !ivState.activeSessionPayload || ivState.activeSessionPayload.session?.status !== "in_progress") return;
      ivState.elapsedSeconds++;
      const rem = Math.max(0, totalLimit - ivState.elapsedSeconds);
      const mm = String(Math.floor(rem / 60)).padStart(2, "0");
      const ss = String(rem % 60).padStart(2, "0");
      const timerEl = el("iv-room-timer");
      if (timerEl) timerEl.textContent = `${mm}:${ss}`;
    };
    tick();
    ivState.timerId = setInterval(tick, 1000);
  }

  function speakText(text) {
    if (!("speechSynthesis" in window)) {
      ivState.ctx.showToast("Browser Text-to-Speech is not supported on this device.");
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const ut = new SpeechSynthesisUtterance(String(text || "").replace(/[*#`]/g, ""));
      ut.rate = 1.0;
      window.speechSynthesis.speak(ut);
    } catch (_) {}
  }

  function mountInterviewDsaMonaco(prob) {
    const lang = el("iv-dsa-lang")?.value || "javascript";
    const starter = prob?.starters?.[lang] || "";
    const host = el("iv-dsa-monaco-host");
    const fb = el("iv-dsa-fallback-code");
    if (fb) fb.value = starter;
    ivState.lastDsaExecResult = null;
    if (el("iv-dsa-exec-results")) el("iv-dsa-exec-results").innerHTML = "";

    ivState.ctx.loadMonaco?.()?.then?.(() => {
      if (window.monaco && host) {
        if (!ivState.dsaMonaco) {
          ivState.dsaMonaco = window.monaco.editor.create(host, {
            value: starter,
            language: lang === "cpp" ? "cpp" : lang,
            theme: document.body.classList.contains("dark-mode") ? "vs-dark" : "vs",
            automaticLayout: true,
            minimap: { enabled: false },
            fontSize: 13,
            scrollBeyondLastLine: false,
          });
        } else {
          ivState.dsaMonaco.setValue(starter);
          const m = ivState.dsaMonaco.getModel();
          if (m) window.monaco.editor.setModelLanguage(m, lang === "cpp" ? "cpp" : lang);
        }
        fb?.classList.add("hidden");
        host.classList.remove("hidden");
      } else if (fb && host) {
        host.classList.add("hidden");
        fb.classList.remove("hidden");
      }
    });
  }

  function renderInterviewRoom() {
    const empty = el("iv-room-empty");
    const active = el("iv-room-active");
    const payload = ivState.activeSessionPayload;
    if (!payload || !payload.session || payload.session.status === "completed") {
      empty?.classList.remove("hidden");
      active?.classList.add("hidden");
      return;
    }

    empty?.classList.add("hidden");
    active?.classList.remove("hidden");

    const cfg = payload.config || {};
    const items = payload.items || [];
    const activeItem = items.find((i) => i.question.status === "active") || items[items.length - 1];
    const q = activeItem?.question;

    if (el("iv-room-role-badge")) el("iv-room-role-badge").textContent = `${cfg.jobRole} • ${cfg.interviewType}`;
    if (el("iv-room-style-badge")) el("iv-room-style-badge").textContent = `${cfg.interviewerStyle} (${cfg.mode})`;
    if (el("iv-room-progress-text")) el("iv-room-progress-text").textContent = `Question ${q?.order || 1}`;
    if (el("iv-q-category-pill")) el("iv-q-category-pill").textContent = q?.category || cfg.interviewType;
    if (el("iv-active-question-text")) el("iv-active-question-text").textContent = q?.text || "";
    if (el("iv-room-pause-btn")) el("iv-room-pause-btn").textContent = ivState.paused ? "Resume" : "Pause";

    const isHr = cfg.interviewType === "HR Interview" || cfg.interviewType === "Behavioral Interview";
    const isSys = cfg.interviewType === "System Design Interview" || /system design/i.test(q?.category || "");
    const isDsa = Boolean(q?.codingProblem);

    el("iv-hr-star-helper")?.classList.toggle("hidden", !isHr);
    el("iv-sysdesign-box")?.classList.toggle("hidden", !isSys);
    el("iv-dsa-box")?.classList.toggle("hidden", !isDsa);
    if (isDsa && q?.codingProblem) mountInterviewDsaMonaco(q.codingProblem);

    const log = el("iv-transcript-log");
    if (log) {
      log.innerHTML = "";
      items.forEach((it) => {
        const qDiv = document.createElement("div");
        qDiv.className = "sp-msg agent";
        qDiv.textContent = `Q${it.question.order} (${it.question.category}): ${it.question.text}`;
        log.appendChild(qDiv);
        if (it.answer) {
          const aDiv = document.createElement("div");
          aDiv.className = "sp-msg user";
          aDiv.textContent = it.answer.text || "[Submitted Code Solution]";
          log.appendChild(aDiv);
        }
        if (it.evaluation) {
          const eDiv = document.createElement("div");
          eDiv.className = "sp-msg agent";
          eDiv.textContent = `Score: ${it.evaluation.overallScore}% — ${it.evaluation.whatCorrect} Tip: ${it.evaluation.howToImprove}`;
          log.appendChild(eDiv);
        }
      });
      log.scrollTop = log.scrollHeight;
    }

    if (cfg.mode === "Voice" && q?.text) {
      speakText(q.text);
    }
    startRoomTimer(cfg.durationMinutes || 30);
  }

  function renderReportView() {
    const wrap = el("iv-report-container");
    if (!wrap) return;
    const p = ivState.activeReportPayload;
    if (!p || !p.report) {
      wrap.innerHTML = `<div class="dash-widget" style="align-items:center;text-align:center;padding:32px;"><h3>No Interview Report Selected</h3><p style="color:#64748b;margin:6px 0 14px;">Complete an interview or select one from History to inspect detailed question-wise feedback.</p><button type="button" class="btn-opp-pri" id="iv-rep-go-hist" style="display:inline-flex;flex:0 0 auto;width:fit-content;padding:9px 18px;">View Interview History &rarr;</button></div>`;
      el("iv-rep-go-hist")?.addEventListener("click", () => switchIvTab("history"));
      return;
    }

    const r = p.report;
    const cfg = p.config || {};
    const cats = Object.entries(r.categoryScores || {}).filter(([, v]) => typeof v === "number");
    const svgBars = cats
      .map(([k, val], idx) => {
        const y = 18 + idx * 36;
        const w = Math.max(8, Math.round((val / 100) * 320));
        return `
          <text x="8" y="${y + 16}" font-size="12" font-weight="600" fill="currentColor">${escHtml(k)}</text>
          <rect x="145" y="${y}" width="320" height="20" rx="6" fill="#e2e8f0" />
          <rect x="145" y="${y}" width="${w}" height="20" rx="6" fill="#09090b" />
          <text x="475" y="${y + 15}" font-size="12" font-weight="700" fill="currentColor">${val}%</text>
        `;
      })
      .join("");

    wrap.innerHTML = `
      <div class="dash-widget" style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
          <div>
            <span class="opp-status-pill">Evidence-Based AI Interview Report</span>
            <h2 style="margin-top:6px;">${escHtml(cfg.jobRole)} &bull; ${escHtml(cfg.interviewType)}</h2>
            <p style="font-size:12.5px;color:#64748b;">Difficulty: ${escHtml(cfg.difficulty)} &bull; Practice Style: ${escHtml(cfg.interviewerStyle)} &bull; Duration: ${Math.round(Number(p.session?.elapsedSeconds || 0) / 60)} min</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;" class="iv-no-print">
            <button type="button" class="btn-opp-sec" id="iv-rep-pdf-btn" style="flex:0 0 auto;padding:8px 13px;">Download PDF &#8595;</button>
            <button type="button" class="btn-opp-sec" id="iv-rep-retry-weak-btn" style="flex:0 0 auto;padding:8px 13px;">Retry Weak Topics</button>
            <button type="button" class="btn-opp-pri" id="iv-rep-plan-btn" style="flex:0 0 auto;padding:8px 14px;">Start Recommended Practice &rarr;</button>
          </div>
        </div>

        <div class="prog-kpi-grid" style="margin-top:16px;">
          <div class="prog-kpi-card"><span>Overall Score</span><strong>${r.overallScore}%</strong><small>Transcript &amp; code verified</small></div>
          <div class="prog-kpi-card"><span>Technical</span><strong>${r.categoryScores?.technical ?? "—"}%</strong><small>Conceptual depth</small></div>
          <div class="prog-kpi-card"><span>Coding</span><strong>${r.categoryScores?.coding !== null && r.categoryScores?.coding !== undefined ? `${r.categoryScores.coding}%` : "N/A"}</strong><small>Sandbox test evidence</small></div>
          <div class="prog-kpi-card"><span>Communication</span><strong>${r.categoryScores?.communication ?? "—"}%</strong><small>Clarity &amp; STAR structure</small></div>
        </div>

        <h3 style="margin:18px 0 8px;">Category Performance Chart</h3>
        <svg viewBox="0 0 540 ${Math.max(120, cats.length * 36 + 20)}" style="width:100%;max-width:640px;display:block;">${svgBars}</svg>
      </div>

      <div class="iv-dash-split" style="margin-bottom:16px;">
        <div class="dash-widget">
          <h3>Verified Strengths</h3>
          <ul style="margin:8px 0 0 18px;font-size:13px;">${(r.strengths.length ? r.strengths : ["Completed session and answered prompts."]).map((s) => `<li>${escHtml(s)}</li>`).join("")}</ul>
        </div>
        <div class="dash-widget">
          <h3>Improvement Areas &amp; Weak Topics</h3>
          <ul style="margin:8px 0 0 18px;font-size:13px;">${(r.improvements.length ? r.improvements : ["Review deeper edge cases and optimal Big-O."]).map((s) => `<li>${escHtml(s)}</li>`).join("")}</ul>
        </div>
      </div>

      <div class="dash-widget">
        <h3 style="margin-bottom:12px;">Question-by-Question Evaluation</h3>
        ${(p.items || [])
          .map(
            (it) => `
          <div class="iv-q-accordion">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <strong>Q${it.question.order} (${escHtml(it.question.category)})</strong>
              <span class="opp-status-pill">${it.evaluation ? `${it.evaluation.overallScore}%` : it.question.status}</span>
            </div>
            <p style="margin:6px 0;font-size:13.5px;">${escHtml(it.question.text)}</p>
            <p style="font-size:12.5px;color:#475569;"><strong>Your Answer:</strong> ${escHtml(it.answer?.text || it.answer?.code || "Skipped / No text")}</p>
            ${
              it.evaluation
                ? `<div class="iv-eval-grid">
                    <div><strong>What Was Correct:</strong><br/>${escHtml(it.evaluation.whatCorrect)}</div>
                    <div><strong>What Was Missing:</strong><br/>${escHtml(it.evaluation.whatMissing)}</div>
                    <div><strong>What Was Incorrect:</strong><br/>${escHtml(it.evaluation.whatIncorrect)}</div>
                    <div><strong>How To Improve:</strong><br/>${escHtml(it.evaluation.howToImprove)}</div>
                  </div>
                  <div class="iv-helper-box" style="margin-top:8px;"><strong>Example Stronger Approach:</strong> ${escHtml(it.evaluation.strongerExample)}</div>`
                : ""
            }
          </div>`
          )
          .join("")}
      </div>
    `;

    el("iv-rep-pdf-btn")?.addEventListener("click", () => window.print());
    el("iv-rep-plan-btn")?.addEventListener("click", () => switchIvTab("plan"));
    el("iv-rep-retry-weak-btn")?.addEventListener("click", () => {
      if (el("iv-cfg-topics")) el("iv-cfg-topics").value = (r.weakTopics || []).join(", ");
      switchIvTab("config");
      ivState.ctx.showToast("Loaded weak topics into Interview Configuration ✓");
    });
  }

  function renderPrepPlan() {
    const wrap = el("iv-plan-container");
    if (!wrap) return;
    const plan = ivState.dashboard?.prepPlan;
    if (!plan) {
      wrap.innerHTML = `<div class="dash-widget" style="align-items:center;text-align:center;padding:32px;"><h3>No Personalized Study Plan Yet</h3><p style="color:#64748b;margin:6px 0 14px;">Complete an AI Mock Interview and we will automatically build daily tasks, weekly goals, and a revision checklist targeting your weak areas.</p><button type="button" class="btn-opp-pri" id="iv-plan-start-btn" style="display:inline-flex;flex:0 0 auto;width:fit-content;padding:9px 18px;">Start Interview &rarr;</button></div>`;
      el("iv-plan-start-btn")?.addEventListener("click", () => switchIvTab("config"));
      return;
    }

    const renderChecks = (arr, kind) =>
      (arr || [])
        .map(
          (item, idx) => `
        <label class="iv-check-inline" style="margin-bottom:6px;">
          <input type="checkbox" data-plan-kind="${kind}" data-plan-idx="${idx}" ${item.done ? "checked" : ""} />
          <span style="${item.done ? "text-decoration:line-through;opacity:0.65;" : ""}">${escHtml(item.title)}</span>
        </label>`
        )
        .join("");

    wrap.innerHTML = `
      <div class="dash-widget" style="margin-bottom:16px;">
        <div class="dw-head" style="margin-bottom:10px;">
          <h3>Personalized AI Preparation Plan</h3>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">${(plan.focusTopics || []).map((t) => `<span class="contest-unverified-pill">${escHtml(t)}</span>`).join("")}</div>
        </div>
        <div class="iv-dash-split">
          <div><h4 style="margin-bottom:8px;">Daily Preparation Tasks</h4>${renderChecks(plan.dailyTasks, "dailyTasks")}</div>
          <div><h4 style="margin-bottom:8px;">Weekly Learning Goals</h4>${renderChecks(plan.weeklyGoals, "weeklyGoals")}</div>
        </div>
        <div style="margin-top:14px;"><h4 style="margin-bottom:8px;">Revision Checklist</h4>${renderChecks(plan.revisionChecklist, "revisionChecklist")}</div>
      </div>
    `;

    wrap.querySelectorAll("[data-plan-kind]").forEach((cb) => {
      cb.addEventListener("change", async () => {
        const kind = cb.getAttribute("data-plan-kind");
        const idx = Number(cb.getAttribute("data-plan-idx"));
        if (plan[kind] && plan[kind][idx]) plan[kind][idx].done = cb.checked;
        await ivState.ctx.apiRequest("/api/interview/prep-plan", {
          method: "PUT",
          body: {
            dailyTasks: plan.dailyTasks,
            weeklyGoals: plan.weeklyGoals,
            revisionChecklist: plan.revisionChecklist,
          },
        });
        renderPrepPlan();
      });
    });
  }

  function renderHistoryAndCompare() {
    const wrap = el("iv-history-container");
    if (!wrap) return;
    const hist = ivState.dashboard?.history || [];
    if (!hist.length) {
      wrap.innerHTML = `<div class="dash-widget" style="align-items:center;text-align:center;padding:32px;"><h3>No Interview Sessions Recorded Yet</h3><p style="color:#64748b;margin:6px 0 14px;">Your completed mock interviews, performance scores, and reports will appear here privately.</p><button type="button" class="btn-opp-pri" id="iv-hist-start-btn" style="display:inline-flex;flex:0 0 auto;width:fit-content;padding:9px 18px;">Start First Interview &rarr;</button></div>`;
      el("iv-hist-start-btn")?.addEventListener("click", () => switchIvTab("config"));
      return;
    }

    const completed = hist.filter((h) => h.status === "completed" && h.overallScore !== null).reverse();
    const chartSvg =
      completed.length >= 2
        ? (() => {
            const pts = completed
              .map((h, i) => {
                const x = 40 + (i / (completed.length - 1)) * 540;
                const y = 140 - (Number(h.overallScore) / 100) * 110;
                return `${Math.round(x)},${Math.round(y)}`;
              })
              .join(" ");
            return `<svg viewBox="0 0 620 170" style="width:100%;max-height:175px;display:block;"><polyline fill="none" stroke="currentColor" stroke-width="2.5" points="${pts}" />${completed
              .map((h, i) => {
                const x = Math.round(40 + (i / (completed.length - 1)) * 540);
                const y = Math.round(140 - (Number(h.overallScore) / 100) * 110);
                return `<circle cx="${x}" cy="${y}" r="4.5" fill="currentColor" /><text x="${x}" y="${y - 9}" text-anchor="middle" font-size="11" fill="currentColor">${h.overallScore}%</text>`;
              })
              .join("")}</svg>`;
          })()
        : `<p style="font-size:12.5px;color:#64748b;">Complete 2 or more mock interviews to visualize your Performance Improvement Graph.</p>`;

    wrap.innerHTML = `
      <div class="dash-widget" style="margin-bottom:16px;">
        <h3 style="margin-bottom:8px;">Score Improvement Graph</h3>
        ${chartSvg}
      </div>
      ${
        completed.length >= 2
          ? `<div class="dash-widget" style="margin-bottom:16px;">
               <div class="dw-head" style="margin-bottom:10px;flex-wrap:wrap;gap:8px;">
                 <h3>Compare Two Interviews</h3>
                 <div style="display:flex;gap:8px;flex-wrap:wrap;">
                   <select id="iv-cmp-a" class="lc-select">${completed.map((h, i) => `<option value="${escHtml(h.sessionId)}" ${i === completed.length - 2 ? "selected" : ""}>${escHtml(h.jobRole)} (${h.overallScore}%)</option>`).join("")}</select>
                   <select id="iv-cmp-b" class="lc-select">${completed.map((h, i) => `<option value="${escHtml(h.sessionId)}" ${i === completed.length - 1 ? "selected" : ""}>${escHtml(h.jobRole)} (${h.overallScore}%)</option>`).join("")}</select>
                 </div>
               </div>
               <div id="iv-cmp-result" class="opp-specs-grid"></div>
             </div>`
          : ""
      }
      <div class="dash-widget" style="margin-bottom:16px;">
        <div class="dw-head" style="margin-bottom:10px;">
          <h3>Saved Interview Sessions</h3>
          <span class="contest-joined-pill">${hist.length} Session(s)</span>
        </div>
        <div class="lc-table-wrap">
          <table class="lc-table">
            <thead>
              <tr><th>Date</th><th>Company</th><th>Role</th><th>Round</th><th>Difficulty</th><th>Score</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              ${hist
                .map(
                  (h) => `
                <tr>
                  <td>${String(h.date || "").slice(0, 10)}</td>
                  <td>${escHtml(h.companyId ? h.companyId.toUpperCase() : "General")}</td>
                  <td><strong>${escHtml(h.jobRole)}</strong></td>
                  <td>${escHtml(h.interviewType)}</td>
                  <td>${escHtml(h.difficulty)}</td>
                  <td><strong>${h.overallScore !== null ? `${h.overallScore}%` : "—"}</strong></td>
                  <td>${escHtml(h.status)}</td>
                  <td><button type="button" class="pg-mini-btn iv-open-session-btn" data-sid="${escHtml(h.sessionId)}">${h.status === "completed" ? "Report" : "Resume"}</button></td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const renderCmp = () => {
      const selA = el("iv-cmp-a")?.value;
      const selB = el("iv-cmp-b")?.value;
      const out = el("iv-cmp-result");
      if (!selA || !selB || !out) return;
      const a = completed.find((x) => x.sessionId === selA);
      const b = completed.find((x) => x.sessionId === selB);
      if (!a || !b) return;
      const diff = Math.round((b.overallScore || 0) - (a.overallScore || 0));
      out.innerHTML = `
        <div class="opp-spec-item"><span>Session A (${String(a.date || "").slice(0, 10)})</span><strong>${escHtml(a.jobRole)} &bull; ${a.overallScore}%</strong></div>
        <div class="opp-spec-item"><span>Session B (${String(b.date || "").slice(0, 10)})</span><strong>${escHtml(b.jobRole)} &bull; ${b.overallScore}% (${diff >= 0 ? `+${diff}%` : `${diff}%`})</strong></div>
      `;
    };
    renderCmp();
    el("iv-cmp-a")?.addEventListener("change", renderCmp);
    el("iv-cmp-b")?.addEventListener("change", renderCmp);

    wrap.querySelectorAll(".iv-open-session-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const sid = btn.getAttribute("data-sid");
        const res = await ivState.ctx.apiRequest(`/api/interview/sessions/${encodeURIComponent(sid)}`);
        if (!res.ok || !res.data?.payload) return;
        const p = res.data.payload;
        if (p.session.status === "completed") {
          ivState.activeReportPayload = p;
          switchIvTab("report");
        } else {
          ivState.activeSessionPayload = p;
          ivState.elapsedSeconds = Number(p.session.elapsedSeconds || 0);
          switchIvTab("room");
        }
      });
    });
  }

  function wireEvents() {
    document.querySelectorAll("[data-iv-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchIvTab(btn.getAttribute("data-iv-tab")));
    });
    document.querySelectorAll("[data-iv-nav]").forEach((btn) => {
      btn.addEventListener("click", () => switchIvTab(btn.getAttribute("data-iv-nav")));
    });
    document.querySelectorAll("[data-iv-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (el("iv-cfg-type")) el("iv-cfg-type").value = btn.getAttribute("data-iv-preset");
        switchIvTab("config");
      });
    });

    el("iv-company-search")?.addEventListener("input", renderCompanies);

    el("iv-cfg-skills-picker")?.querySelectorAll("[data-iv-skill]").forEach((chip) => {
      chip.addEventListener("click", () => chip.classList.toggle("active"));
    });

    el("iv-config-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!ivState.ctx.getAuthToken()) return ivState.ctx.showToast("Please login first to start an AI Mock Interview.");
      const skills = Array.from(el("iv-cfg-skills-picker")?.querySelectorAll(".tf-pick-chip.active") || []).map((c) =>
        c.getAttribute("data-iv-skill")
      );
      const submitBtn = el("iv-create-session-btn");
      if (submitBtn) submitBtn.disabled = true;

      const res = await ivState.ctx.apiRequest("/api/interview/sessions", {
        method: "POST",
        headers: headersWithKey(),
        body: {
          jobRole: el("iv-cfg-role")?.value,
          interviewType: el("iv-cfg-type")?.value,
          difficulty: el("iv-cfg-diff")?.value,
          durationMinutes: Number(el("iv-cfg-duration")?.value || 30),
          experienceLevel: el("iv-cfg-exp")?.value,
          companyId: el("iv-cfg-company")?.value || "",
          numQuestions: Number(el("iv-cfg-numq")?.value || 5),
          language: el("iv-cfg-lang")?.value || "English",
          mode: el("iv-cfg-mode")?.value || "Text",
          interviewerStyle: el("iv-cfg-style")?.value || "Professional",
          resumeId: el("iv-cfg-resume")?.value || null,
          customTopics: el("iv-cfg-topics")?.value.trim() || "",
          skills: skills.length ? skills : ["DSA"],
        },
      });
      if (submitBtn) submitBtn.disabled = false;
      if (!res.ok) return ivState.ctx.showToast(res.data?.error || "Could not create interview session.");

      ivState.activeSessionPayload = res.data.payload;
      ivState.dashboard = res.data.dashboard || ivState.dashboard;
      ivState.elapsedSeconds = 0;
      ivState.paused = false;
      switchIvTab("room");
    });

    el("iv-resume-upload-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!ivState.ctx.getAuthToken()) return ivState.ctx.showToast("Please login first to upload your resume.");
      const file = el("iv-resume-file")?.files?.[0];
      if (!file) return ivState.ctx.showToast("Select a PDF resume file first.");
      if (file.size > 5 * 1024 * 1024) return ivState.ctx.showToast("Resume must be under 5 MB.");

      const reader = new FileReader();
      reader.onload = async () => {
        const res = await ivState.ctx.apiRequest("/api/interview/resumes", {
          method: "POST",
          body: { fileName: file.name, base64Data: reader.result },
        });
        if (!res.ok) return ivState.ctx.showToast(res.data?.error || "Resume upload failed.");
        ivState.dashboard = res.data.dashboard;
        renderResumes();
        populateResumeSelect();
        const prevBox = el("iv-resume-preview-box");
        if (prevBox && res.data.resume) {
          const p = res.data.resume.parsed || {};
          prevBox.innerHTML = `<div class="iv-helper-box"><strong>Extracted Summary:</strong> Skills: ${escHtml((p.skills || []).join(", ") || "None detected")} | Projects: ${p.projects?.length || 0} | Experience: ${p.experience?.length || 0}<br/><small>${escHtml(res.data.resume.extractedPreview || "")}</small></div>`;
        }
        ivState.ctx.showToast(`Uploaded & parsed "${file.name}" ✓`);
      };
      reader.readAsDataURL(file);
    });

    el("iv-room-tts-btn")?.addEventListener("click", () => speakText(el("iv-active-question-text")?.textContent || ""));

    el("iv-mic-btn")?.addEventListener("click", () => {
      const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!Rec) {
        ivState.ctx.showToast("Voice microphone transcription is not supported in this browser — type your answer below.");
        return;
      }
      if (ivState.micActive && ivState.micRecognition) {
        ivState.micRecognition.stop();
        return;
      }
      const rec = new Rec();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = "en-US";
      ivState.micRecognition = rec;
      ivState.micActive = true;
      if (el("iv-mic-btn")) el("iv-mic-btn").textContent = "⏹ Stop Mic";
      if (el("iv-voice-status")) el("iv-voice-status").textContent = "Listening...";

      rec.onresult = (ev) => {
        let finalTxt = "";
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          if (ev.results[i].isFinal) finalTxt += ev.results[i][0].transcript + " ";
        }
        if (finalTxt && el("iv-answer-text")) {
          el("iv-answer-text").value = `${el("iv-answer-text").value} ${finalTxt}`.trim();
        }
      };
      rec.onerror = (ev) => {
        ivState.micActive = false;
        if (el("iv-mic-btn")) el("iv-mic-btn").textContent = "🎤 Voice Input";
        if (el("iv-voice-status")) el("iv-voice-status").textContent = `Mic error: ${ev.error || "permission denied"}`;
      };
      rec.onend = () => {
        ivState.micActive = false;
        if (el("iv-mic-btn")) el("iv-mic-btn").textContent = "🎤 Voice Input";
        if (el("iv-voice-status")) el("iv-voice-status").textContent = "";
      };
      rec.start();
    });

    el("iv-room-pause-btn")?.addEventListener("click", async () => {
      if (!ivState.activeSessionPayload) return;
      ivState.paused = !ivState.paused;
      const sid = ivState.activeSessionPayload.session.id;
      await ivState.ctx.apiRequest(`/api/interview/sessions/${encodeURIComponent(sid)}/pause`, {
        method: "PATCH",
        body: { status: ivState.paused ? "paused" : "in_progress", elapsedSeconds: ivState.elapsedSeconds },
      });
      if (el("iv-room-pause-btn")) el("iv-room-pause-btn").textContent = ivState.paused ? "Resume" : "Pause";
    });

    el("iv-room-skip-btn")?.addEventListener("click", async () => {
      const p = ivState.activeSessionPayload;
      if (!p) return;
      const activeItem = (p.items || []).find((i) => i.question.status === "active");
      const res = await ivState.ctx.apiRequest(`/api/interview/sessions/${encodeURIComponent(p.session.id)}/skip`, {
        method: "POST",
        body: { questionId: activeItem?.question?.id || "" },
      });
      if (!res.ok) return ivState.ctx.showToast(res.data?.error || "Could not skip question.");
      if (res.data.completed) {
        ivState.activeSessionPayload = null;
        ivState.activeReportPayload = res.data.payload;
        ivState.dashboard = res.data.dashboard || ivState.dashboard;
        switchIvTab("report");
      } else {
        ivState.activeSessionPayload = res.data.payload;
        renderInterviewRoom();
      }
    });

    el("iv-room-finish-btn")?.addEventListener("click", async () => {
      const p = ivState.activeSessionPayload;
      if (!p) return;
      const res = await ivState.ctx.apiRequest(`/api/interview/sessions/${encodeURIComponent(p.session.id)}/finish`, {
        method: "POST",
        body: { elapsedSeconds: ivState.elapsedSeconds },
      });
      if (!res.ok) return ivState.ctx.showToast(res.data?.error || "Could not generate report.");
      ivState.activeSessionPayload = null;
      ivState.activeReportPayload = res.data.payload;
      ivState.dashboard = res.data.dashboard || ivState.dashboard;
      switchIvTab("report");
      ivState.ctx.showToast("Interview Report generated ✓");
    });

    el("iv-dsa-lang")?.addEventListener("change", () => {
      const p = ivState.activeSessionPayload;
      const activeItem = (p?.items || []).find((i) => i.question.status === "active");
      if (activeItem?.question?.codingProblem) mountInterviewDsaMonaco(activeItem.question.codingProblem);
    });

    el("iv-dsa-run-btn")?.addEventListener("click", async () => {
      const p = ivState.activeSessionPayload;
      const activeItem = (p?.items || []).find((i) => i.question.status === "active");
      if (!p || !activeItem?.question?.codingProblem) return;
      const code = ivState.dsaMonaco ? ivState.dsaMonaco.getValue() : el("iv-dsa-fallback-code")?.value || "";
      const outEl = el("iv-dsa-exec-results");
      if (outEl) outEl.innerHTML = `<div class="lc-case-box">Running isolated coding tests...</div>`;
      const res = await ivState.ctx.apiRequest(`/api/interview/sessions/${encodeURIComponent(p.session.id)}/code-run`, {
        method: "POST",
        body: { language: el("iv-dsa-lang")?.value || "javascript", code, problemId: activeItem.question.codingProblem.id },
      });
      ivState.lastDsaExecResult = res.data;
      if (!outEl) return;
      if (res.data?.compileError) {
        outEl.innerHTML = `<div class="pg-error-box compile"><strong>Compilation Error</strong><pre>${escHtml(res.data.compileError)}</pre></div>`;
      } else {
        outEl.innerHTML = (res.data?.results || [])
          .map((r) => `<div class="lc-case-box" style="font-size:12px;"><strong style="color:${r.passed ? "#16a34a" : "#dc2626"};">Case ${r.idx}: ${r.passed ? "Passed ✓" : "Wrong Answer"}</strong> Output: <code>${escHtml(r.actual)}</code> | Expected: <code>${escHtml(r.expected)}</code></div>`)
          .join("");
      }
    });

    el("iv-dsa-hint-btn")?.addEventListener("click", () => {
      const p = ivState.activeSessionPayload;
      const activeItem = (p?.items || []).find((i) => i.question.status === "active");
      const c = activeItem?.question?.codingProblem?.constraints || "Think about optimal data structures like Hash Maps, Stacks, or DP state.";
      ivState.ctx.showToast(`Hint: ${c}`);
    });

    document.querySelectorAll("[data-iv-arch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (el("iv-arch-notes")) el("iv-arch-notes").value = `${el("iv-arch-notes").value}\n${btn.getAttribute("data-iv-arch")}`.trim();
      });
    });

    el("iv-submit-answer-btn")?.addEventListener("click", async () => {
      const p = ivState.activeSessionPayload;
      if (!p) return;
      const activeItem = (p.items || []).find((i) => i.question.status === "active");
      const answerText = el("iv-answer-text")?.value.trim() || "";
      const codeText = activeItem?.question?.codingProblem
        ? ivState.dsaMonaco ? ivState.dsaMonaco.getValue() : el("iv-dsa-fallback-code")?.value || ""
        : "";
      if (!answerText && !codeText.trim()) return ivState.ctx.showToast("Provide your written/voice answer or code solution first.");

      const btn = el("iv-submit-answer-btn");
      if (btn) {
        btn.disabled = true;
        btn.textContent = "Evaluating...";
      }

      const res = await ivState.ctx.apiRequest(`/api/interview/sessions/${encodeURIComponent(p.session.id)}/answer`, {
        method: "POST",
        headers: headersWithKey(),
        body: {
          questionId: activeItem.question.id,
          answerText,
          codeText,
          codeLanguage: el("iv-dsa-lang")?.value || "",
          executionResult: ivState.lastDsaExecResult,
          architectureDiagram: el("iv-arch-notes")?.value.trim() || "",
          inputMode: p.config?.mode || "Text",
          elapsedSeconds: ivState.elapsedSeconds,
        },
      });

      if (btn) {
        btn.disabled = false;
        btn.textContent = "Submit Answer →";
      }
      if (!res.ok) return ivState.ctx.showToast(res.data?.error || "Evaluation error.");

      if (el("iv-answer-text")) el("iv-answer-text").value = "";
      if (res.data.completed) {
        ivState.activeSessionPayload = null;
        ivState.activeReportPayload = res.data.payload;
        ivState.dashboard = res.data.dashboard || ivState.dashboard;
        switchIvTab("report");
        ivState.ctx.showToast("Interview Complete! Report ready ✓");
      } else {
        ivState.activeSessionPayload = res.data.payload;
        renderInterviewRoom();
      }
    });

    el("iv-optin-leaderboard")?.addEventListener("change", async (e) => {
      const res = await ivState.ctx.apiRequest("/api/interview/preferences", {
        method: "PUT",
        body: { leaderboardOptIn: Boolean(e.target.checked) },
      });
      if (res.ok && res.data?.dashboard) {
        ivState.dashboard = res.data.dashboard;
        renderDashboard();
      }
    });

    el("iv-notif-reminders")?.addEventListener("change", async (e) => {
      const res = await ivState.ctx.apiRequest("/api/interview/preferences", {
        method: "PUT",
        body: { notifPrefs: { reminders: Boolean(e.target.checked) } },
      });
      if (res.ok && res.data?.dashboard) ivState.dashboard = res.data.dashboard;
    });
  }

  window.DevPrepInterview = {
    init(ctx) {
      ivState.ctx = ctx;
      if (!ivState.initialized) {
        ivState.initialized = true;
        wireEvents();
      }
    },
    hydrate(dashboardData) {
      ivState.dashboard = dashboardData;
      if (ivState.activeTab === "dashboard") renderDashboard();
      if (ivState.activeTab === "companies") renderCompanies();
      if (ivState.activeTab === "config") populateResumeSelect();
      if (ivState.activeTab === "resume") renderResumes();
      if (ivState.activeTab === "plan") renderPrepPlan();
      if (ivState.activeTab === "history") renderHistoryAndCompare();
    },
    async onEnter() {
      if (!ivState.dashboard && ivState.ctx?.getAuthToken?.()) {
        const res = await ivState.ctx.apiRequest("/api/interview/dashboard");
        if (res.ok && res.data?.dashboard) ivState.dashboard = res.data.dashboard;
      }
      renderDashboard();
    },
    reset() {
      ivState.dashboard = null;
      ivState.activeSessionPayload = null;
      ivState.activeReportPayload = null;
      if (ivState.timerId) clearInterval(ivState.timerId);
    },
  };
})();
