/**
 * RDX-0 Intelligence System Main Application Controller
 * SPA Orchestrator, Router, and Interactive Event Binder
 */

const App = {
    // Global Shared Mock State seeded from spec
    state: {
        developerProfile: {
            id: "DEV-01",
            name: "Ali Elaseyali",
            verificationStatus: {
                is_verified: true,
                badge_color_hex: "#1DA1F2",
                badge_symbol: "✅"
            },
            professional_bio: "Senior Bio-Statistician & Lead Software Architect at RDX-0 Platform.",
            secure_contact_channels: {
                whatsapp_secure_line: "01032715994",
                central_ticket_hub_email: "alielaseyali@gmail.com"
            }
        },
        activeUsers: [
            {
                device_id: 1,
                ip_network_node: "192.168.1.100",
                system_os_host: "Windows 11 Build 22631 (Local PC Node)",
                sync_status: "Online/Verified",
                is_banned: false
            }
        ],
        incomingTickets: [
            {
                ticket_id: "TICK-1001",
                sender_ip: "192.168.1.100",
                problem_classification: "T-Test Interpretation",
                problem_details_payload: "عندي عينتين من أسماك البلطي وعايز أقارن متوسط الأوزان بعد استخدام علف جديد لمعرفة هل الفروق معنوية أم لا.",
                lifecycle_status: "Pending Admin Verification",
                ai_automated_hint: "🤖 [استجابة آلية]: تم تصنيف المسألة كـ Independent Samples t-test. يرجى مراجعة لوحة التحكم للتأكيد المعملي."
            }
        ],
        descriptiveDemoData: [22.4, 25.1, 23.8, 26.5, 24.2, 21.9, 23.0, 24.8]
    },

    /**
     * Application Boots up
     */
    init() {
        console.log("RDX-0 Intelligence System: Initializing Operational Kernels...");

        // Initialize components with seeded states
        TicketManager.init(this.state.incomingTickets);
        SecurityNode.init(this.state.activeUsers);
        AuthController.init();

        // Bind basic events
        this.bindNavigation();
        this.bindUIControls();
        this.bindDescriptiveStatsEvents();
        this.bindTTestEvents();
        this.bindSecurityAndAdminSimulations();

        // Trigger router for current hash
        this.handleRoute();

        // Seed Descriptive Stats table with a small initial grid
        this.resetDescriptiveTable();

        UI.showToast("RDX-0 Intelligence Platform Successfully Deployed & Online.", "success");
    },

    // ==========================================
    // SPA Router & Navigation Core
    // ==========================================

    bindNavigation() {
        // 1. Sidebar Links Route Listener
        window.addEventListener("hashchange", () => this.handleRoute());

        // 2. Sidebar Mobile Hamburger Menu Toggle
        const sidebar = document.getElementById("app-sidebar");
        const burgerBtn = document.getElementById("hamburger-menu-btn");
        const closeBtn = document.getElementById("close-sidebar-btn");

        if (burgerBtn && sidebar) {
            burgerBtn.addEventListener("click", () => {
                sidebar.classList.add("open");
            });
        }

        if (closeBtn && sidebar) {
            closeBtn.addEventListener("click", () => {
                sidebar.classList.remove("open");
            });
        }

        // Auto-close sidebar on link click (mobile)
        document.querySelectorAll(".nav-link").forEach(link => {
            link.addEventListener("click", () => {
                if (sidebar) sidebar.classList.remove("open");
            });
        });
    },

    handleRoute() {
        const hash = window.location.hash || "#dashboard";
        const targetViewId = `view-${hash.substring(1)}`;
        const targetView = document.getElementById(targetViewId);

        if (!targetView) {
            console.error(`RDX Router: Target view not found: ${targetViewId}`);
            window.location.hash = "#dashboard";
            return;
        }

        // Toggle active classes on view containers
        document.querySelectorAll(".app-view").forEach(view => {
            view.classList.remove("active");
        });
        targetView.classList.add("active");

        // Toggle active navigation link classes
        document.querySelectorAll(".nav-link").forEach(link => {
            link.classList.remove("active");
            if (link.getAttribute("href") === hash) {
                link.classList.add("active");
            }
        });

        // Update Header operational descriptors
        const titleEl = document.getElementById("current-view-title");
        const subEl = document.getElementById("current-view-subtitle");

        if (titleEl && subEl) {
            switch (hash) {
                case "#dashboard":
                    titleEl.innerText = "System Dashboard";
                    subEl.innerText = "Core operational overview and computational state metrics.";
                    break;
                case "#descriptive-stats":
                    titleEl.innerText = "Descriptive Statistics Lab";
                    subEl.innerText = "Calculates sample means, variance, standard errors, and standard deviations.";
                    break;
                case "#ttest-lab":
                    titleEl.innerText = "T-Test Hypothesis Lab";
                    subEl.innerText = "Assess parametric hypotheses across multiple group variables.";
                    break;
                case "#cloud-tickets":
                    titleEl.innerText = "Cloud Complaint Queue";
                    subEl.innerText = "Manage user biostatistics inquiries and moderate ticket lifecycles.";
                    break;
                case "#security-dashboard":
                    titleEl.innerText = "Active Security Node";
                    subEl.innerText = "Intrusion firewalls, IP blocks, and live operational activity timeline.";
                    break;
                case "#admin-console":
                    titleEl.innerText = "Sovereign Administrator Panel";
                    subEl.innerText = "State system parameters override, developer overrides, and sandbox controllers.";
                    break;
                default:
                    titleEl.innerText = "RDX-0 Intelligence System";
                    subEl.innerText = "Production-Ready Computational Sandbox.";
            }
        }
    },

    bindUIControls() {
        // Shortcuts helper open/close triggers
        const helperBtn = document.getElementById("shortcut-helper-btn");
        const closeShortcutBtn = document.getElementById("close-shortcuts-modal-btn");

        if (helperBtn) {
            helperBtn.addEventListener("click", () => UI.openModal("shortcuts-modal"));
        }
        if (closeShortcutBtn) {
            closeShortcutBtn.addEventListener("click", () => UI.closeModal("shortcuts-modal"));
        }

        // Top Header Auth Trigger action
        const headerAuthBtn = document.getElementById("header-auth-btn");
        if (headerAuthBtn) {
            headerAuthBtn.addEventListener("click", () => {
                if (AuthController.isAuthenticated) {
                    AuthController.revokeCredentials();
                } else {
                    // Send user to admin locked screen to enter pass
                    window.location.hash = "#admin-console";
                    setTimeout(() => {
                        const passInput = document.getElementById("admin-auth-pass-input");
                        if (passInput) passInput.focus();
                    }, 100);
                }
            });
        }

        // Master Key Lock screen form trigger
        const authSubmitBtn = document.getElementById("admin-auth-submit-btn");
        const authPassInput = document.getElementById("admin-auth-pass-input");

        if (authSubmitBtn && authPassInput) {
            authSubmitBtn.addEventListener("click", () => {
                const val = authPassInput.value;
                const success = AuthController.authenticate(val);
                if (success) {
                    authPassInput.value = "";
                }
            });

            authPassInput.addEventListener("keydown", (e) => {
                if (e.key === "Enter") {
                    authSubmitBtn.click();
                }
            });
        }
    },

    // ==========================================
    // Descriptive Stats Event Bindings
    // ==========================================

    bindDescriptiveStatsEvents() {
        const tableBody = document.getElementById("desc-table-body");
        const addRowBtn = document.getElementById("desc-add-row-btn");
        const clearBtn = document.getElementById("desc-clear-btn");
        const loadDemoBtn = document.getElementById("desc-import-demo-btn");
        const quickPasteBtn = document.getElementById("desc-quick-paste-btn");
        const quickPasteInput = document.getElementById("desc-quick-paste-input");

        if (addRowBtn) {
            addRowBtn.addEventListener("click", () => {
                this.addDescriptiveTableRow("");
            });
        }

        if (clearBtn) {
            clearBtn.addEventListener("click", () => {
                this.resetDescriptiveTable();
                UI.showToast("Descriptive table successfully reset.", "warning");
            });
        }

        if (loadDemoBtn) {
            loadDemoBtn.addEventListener("click", () => {
                this.resetDescriptiveTable();
                this.state.descriptiveDemoData.forEach(val => {
                    this.addDescriptiveTableRow(val);
                });
                this.recalculateDescriptiveStats();
                UI.showToast("Demo variables injected successfully into data sheets.", "success");
            });
        }

        if (quickPasteBtn && quickPasteInput) {
            quickPasteBtn.addEventListener("click", () => {
                const text = quickPasteInput.value;
                if (!text.trim()) return;

                // Parse commas
                const parsed = text.split(",")
                    .map(t => parseFloat(t.trim()))
                    .filter(num => !isNaN(num));

                if (parsed.length === 0) {
                    UI.showToast("Input Error: No valid decimal numbers found!", "error");
                    return;
                }

                parsed.forEach(val => {
                    this.addDescriptiveTableRow(val);
                });

                quickPasteInput.value = "";
                this.recalculateDescriptiveStats();
                UI.showToast(`Injected ${parsed.length} values into the sheet.`, "success");
            });
        }
    },

    resetDescriptiveTable() {
        const tableBody = document.getElementById("desc-table-body");
        if (!tableBody) return;

        tableBody.innerHTML = "";
        // Seed 4 blank rows initially
        for (let i = 0; i < 4; i++) {
            this.addDescriptiveTableRow("");
        }

        this.recalculateDescriptiveStats();
    },

    addDescriptiveTableRow(val = "") {
        const tableBody = document.getElementById("desc-table-body");
        if (!tableBody) return;

        const rowCount = tableBody.children.length;
        const rowIdx = rowCount + 1;

        const tr = document.createElement("tr");
        tr.innerHTML = `
      <td class="cell-index">#${rowIdx.toString().padStart(2, "0")}</td>
      <td>
        <input type="number" step="any" class="cell-input desc-val-input" value="${val}" placeholder="...">
      </td>
      <td>
        <button class="delete-row-btn" title="Delete observation row">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
        </button>
      </td>
    `;

        // Hook inputs listener
        const input = tr.querySelector(".desc-val-input");
        input.addEventListener("input", () => this.recalculateDescriptiveStats());

        // Hook delete button
        const deleteBtn = tr.querySelector(".delete-row-btn");
        deleteBtn.addEventListener("click", () => {
            tr.remove();
            this.realignDescriptiveIndices();
            this.recalculateDescriptiveStats();
        });

        tableBody.appendChild(tr);
    },

    realignDescriptiveIndices() {
        const rows = document.querySelectorAll("#desc-table-body tr");
        rows.forEach((row, idx) => {
            const cellIndex = row.querySelector(".cell-index");
            if (cellIndex) {
                cellIndex.innerText = `#${(idx + 1).toString().padStart(2, "0")}`;
            }
        });
    },

    recalculateDescriptiveStats() {
        const inputs = document.querySelectorAll(".desc-val-input");
        const values = [];

        inputs.forEach(input => {
            const val = parseFloat(input.value);
            if (!isNaN(val)) {
                values.push(val);
            }
        });

        const countBadge = document.getElementById("desc-count-badge");
        const emptyState = document.getElementById("desc-empty-state");
        const resultsGrid = document.getElementById("desc-results-grid");
        const breakdownBox = document.getElementById("desc-breakdown-box");

        if (values.length < 2) {
            if (countBadge) countBadge.innerText = `n = ${values.length}`;
            if (emptyState) emptyState.classList.remove("hidden");
            if (resultsGrid) resultsGrid.classList.add("hidden");
            if (breakdownBox) breakdownBox.classList.add("hidden");
            return;
        }

        const metrics = StatsEngine.computeDescriptive(values);
        if (!metrics) return;

        // Remove empty states
        if (countBadge) countBadge.innerText = `n = ${metrics.n}`;
        if (emptyState) emptyState.classList.add("hidden");
        if (resultsGrid) resultsGrid.classList.remove("hidden");
        if (breakdownBox) breakdownBox.classList.remove("hidden");

        // Push calculations with counters animation
        UI.animateCounter(document.getElementById("comp-mean"), metrics.mean, 4);
        UI.animateCounter(document.getElementById("comp-median"), metrics.median, 4);
        UI.animateCounter(document.getElementById("comp-sd"), metrics.sd, 4);
        UI.animateCounter(document.getElementById("comp-se"), metrics.se, 4);
        UI.animateCounter(document.getElementById("comp-cv"), metrics.cv, 2, "%");

        // Render mathematical step lists
        const breakdownSteps = document.getElementById("desc-breakdown-steps");
        if (breakdownSteps) {
            breakdownSteps.innerHTML = `
        <p><strong>Step 1: Calculate Mean (X̄)</strong><br>X̄ = Σx / n = (${values.join(" + ")}) / ${metrics.n}<br>X̄ = ${values.reduce((a, b) => a + b, 0).toFixed(4)} / ${metrics.n} = <strong>${metrics.mean.toFixed(6)}</strong></p>
        
        <p><strong>Step 2: Calculate Deviations and Sum of Squares (SS)</strong><br>Σ(x - X̄)² = ${values.map(v => `(${v} - ${metrics.mean.toFixed(2)})²`).join(" + ")}<br>SS = <strong>${(metrics.variance * (metrics.n - 1)).toFixed(6)}</strong></p>
        
        <p><strong>Step 3: Compute Variance (S²)</strong><br>S² = SS / (n - 1) = ${(metrics.variance * (metrics.n - 1)).toFixed(4)} / ${metrics.n - 1}<br>S² = <strong>${metrics.variance.toFixed(6)}</strong></p>
        
        <p><strong>Step 4: Standard Deviation (S)</strong><br>S = √S² = √${metrics.variance.toFixed(4)}<br>S = <strong>${metrics.sd.toFixed(6)}</strong></p>
        
        <p><strong>Step 5: Standard Error (SE)</strong><br>SE = S / √n = ${metrics.sd.toFixed(4)} / √${metrics.n}<br>SE = <strong>${metrics.se.toFixed(6)}</strong></p>
        
        <p><strong>Step 6: Coefficient of Variation (CV%)</strong><br>CV% = (S / X̄) * 100 = (${metrics.sd.toFixed(4)} / ${metrics.mean.toFixed(4)}) * 100<br>CV% = <strong>${metrics.cv.toFixed(4)}%</strong></p>
      `;
        }
    },

    // ==========================================
    // T-Test Event Bindings
    // ==========================================

    bindTTestEvents() {
        const radioLabels = document.querySelectorAll(".radio-toggle-label");
        const radioInputs = document.querySelectorAll('input[name="ttest-mode"]');
        const calcBtn = document.getElementById("ttest-calculate-btn");

        // Tab switcher binds
        radioInputs.forEach(input => {
            input.addEventListener("change", (e) => {
                const activeMode = e.target.value;

                // Remove label active states
                radioLabels.forEach(lbl => lbl.classList.remove("active"));
                document.getElementById(`mode-label-${activeMode}`).classList.add("active");

                // Hide and show input models
                document.querySelectorAll(".ttest-input-module").forEach(mod => {
                    mod.classList.remove("active");
                });
                document.getElementById(`ttest-input-${activeMode}`).classList.add("active");

                // Update Hypothesis label preview
                const previewBanner = document.getElementById("hypothesis-banner-text");
                if (previewBanner) {
                    if (activeMode === "one-sample") {
                        previewBanner.innerHTML = `H₀: μ = Population Mean <br> H₁: μ ≠ Population Mean`;
                    } else if (activeMode === "independent") {
                        previewBanner.innerHTML = `H₀: μ₁ = μ₂ <br> H₁: μ₁ ≠ μ₂`;
                    } else {
                        previewBanner.innerHTML = `H₀: μ_d = 0 <br> H₁: μ_d ≠ 0`;
                    }
                }
            });
        });

        // Run Calculations trigger binds
        if (calcBtn) {
            calcBtn.addEventListener("click", () => this.runHypothesisTestEngine());
        }
    },

    runHypothesisTestEngine() {
        const selectedMode = document.querySelector('input[name="ttest-mode"]:checked').value;
        const alpha = parseFloat(document.getElementById("ttest-alpha-select").value);

        let result = null;

        if (selectedMode === "one-sample") {
            const mu0 = parseFloat(document.getElementById("ttest-null-mean").value);
            const text = document.getElementById("ttest-one-values").value;
            const values = text.split(",").map(t => parseFloat(t.trim())).filter(num => !isNaN(num));

            if (isNaN(mu0)) {
                UI.showToast("Input Error: Hypothesized mean must be numeric!", "error");
                return;
            }
            if (values.length < 2) {
                UI.showToast("Input Error: Enter at least 2 numeric observation points!", "error");
                return;
            }

            result = StatsEngine.runOneSampleTTest(values, mu0, alpha);

        } else if (selectedMode === "independent") {
            const textA = document.getElementById("ttest-ind-1-values").value;
            const textB = document.getElementById("ttest-ind-2-values").value;
            const equalVar = document.getElementById("ttest-equal-variance").checked;

            const groupA = textA.split(",").map(t => parseFloat(t.trim())).filter(num => !isNaN(num));
            const groupB = textB.split(",").map(t => parseFloat(t.trim())).filter(num => !isNaN(num));

            if (groupA.length < 2 || groupB.length < 2) {
                UI.showToast("Input Error: Enter at least 2 observations in each sample group!", "error");
                return;
            }

            result = StatsEngine.runIndependentTTest(groupA, groupB, equalVar, alpha);

        } else if (selectedMode === "paired") {
            const textA = document.getElementById("ttest-pair-1-values").value;
            const textB = document.getElementById("ttest-pair-2-values").value;

            const groupA = textA.split(",").map(t => parseFloat(t.trim())).filter(num => !isNaN(num));
            const groupB = textB.split(",").map(t => parseFloat(t.trim())).filter(num => !isNaN(num));

            if (groupA.length < 2 || groupB.length < 2) {
                UI.showToast("Input Error: Paired columns must contain sample entries!", "error");
                return;
            }
            if (groupA.length !== groupB.length) {
                UI.showToast(`Size Mismatch: Group A (n=${groupA.length}) and Group B (n=${groupB.length}) must be exactly equal!`, "error");
                return;
            }

            result = StatsEngine.runPairedTTest(groupA, groupB, alpha);
        }

        if (!result) {
            UI.showToast("Computation failed. Check variables input integrity.", "error");
            return;
        }

        this.renderTTestResults(result);
        UI.showToast("Hypothesis lab calculations generated successfully.", "success");
    },

    renderTTestResults(res) {
        const emptyState = document.getElementById("ttest-empty-state");
        const outputContent = document.getElementById("ttest-output-content");
        const resultBadge = document.getElementById("ttest-result-badge");
        const decisionBox = document.getElementById("ttest-decision-box");
        const decisionBadge = document.getElementById("ttest-decision-badge");
        const decisionPLabel = document.getElementById("ttest-decision-p-label");
        const decisionExpl = document.getElementById("ttest-decision-explanation");

        const tStatVal = document.getElementById("ttest-stat-val");
        const dfVal = document.getElementById("ttest-df-val");
        const critVal = document.getElementById("ttest-crit-val");
        const pVal = document.getElementById("ttest-p-val");

        if (emptyState) emptyState.classList.add("hidden");
        if (outputContent) outputContent.classList.remove("hidden");

        if (resultBadge) {
            resultBadge.innerText = res.reject ? "H₀ Rejected" : "Failed to Reject H₀";
            resultBadge.className = res.reject ? "badge badge-danger" : "badge badge-success";
        }

        // Set decision box styles
        if (decisionBox) {
            decisionBox.className = `decision-alert-box ${res.reject ? 'rejected' : 'failed-reject'}`;
        }
        if (decisionBadge) {
            decisionBadge.innerText = res.reject ? "REJECT NULL HYPOTHESIS" : "FAIL TO REJECT NULL HYPOTHESIS";
            decisionBadge.className = `decision-badge ${res.reject ? 'red' : 'green'}`;
        }
        if (decisionPLabel) {
            decisionPLabel.innerText = `p = ${res.pValue.toFixed(6)}`;
        }

        // Update variables labels
        if (tStatVal) tStatVal.innerText = res.tStat.toFixed(4);
        if (dfVal) dfVal.innerText = res.df.toFixed(1);
        if (critVal) critVal.innerText = res.critValue.toFixed(4);
        if (pVal) pVal.innerText = res.pValue.toFixed(6);

        const checkDir = res.reject ? "sufficient" : "insufficient";
        const decisionText = res.reject ? "is statistically significant" : "is not statistically significant";

        if (decisionExpl) {
            decisionExpl.innerText = `At significance level α = ${res.alpha}, there ${checkDir} evidence to suggest that the difference ${decisionText} (t-statistic = ${res.tStat.toFixed(4)}, df = ${res.df.toFixed(1)}, critical t = ${res.critValue.toFixed(4)}, two-tailed p-value = ${res.pValue.toFixed(6)}).`;
        }

        // Render Group Comparison Table
        const groupTBody = document.getElementById("ttest-group-table-body");
        const groupTSection = document.getElementById("ttest-group-comparison");

        if (res.testMode === "one-sample") {
            if (groupTSection) groupTSection.classList.remove("hidden");
            if (groupTBody) {
                groupTBody.innerHTML = `
          <tr>
            <td>Sample Group</td>
            <td class="text-right">${res.n}</td>
            <td class="text-right">${res.mean.toFixed(4)}</td>
            <td class="text-right">${res.variance.toFixed(4)}</td>
            <td class="text-right">${res.se.toFixed(4)}</td>
          </tr>
          <tr>
            <td style="opacity: 0.6;">Hypothesized μ₀</td>
            <td class="text-right">-</td>
            <td class="text-right">${res.mu0.toFixed(4)}</td>
            <td class="text-right">-</td>
            <td class="text-right">-</td>
          </tr>
        `;
            }
        } else if (res.testMode === "independent") {
            if (groupTSection) groupTSection.classList.remove("hidden");
            if (groupTBody) {
                groupTBody.innerHTML = `
          <tr>
            <td>Sample Group A</td>
            <td class="text-right">${res.groupA.n}</td>
            <td class="text-right">${res.groupA.mean.toFixed(4)}</td>
            <td class="text-right">${res.groupA.variance.toFixed(4)}</td>
            <td class="text-right">${res.groupA.se.toFixed(4)}</td>
          </tr>
          <tr>
            <td>Sample Group B</td>
            <td class="text-right">${res.groupB.n}</td>
            <td class="text-right">${res.groupB.mean.toFixed(4)}</td>
            <td class="text-right">${res.groupB.variance.toFixed(4)}</td>
            <td class="text-right">${res.groupB.se.toFixed(4)}</td>
          </tr>
        `;
            }
        } else if (res.testMode === "paired") {
            if (groupTSection) groupTSection.classList.remove("hidden");
            if (groupTBody) {
                groupTBody.innerHTML = `
          <tr>
            <td>Pre-Treatment / Cond A</td>
            <td class="text-right">${res.groupA.n}</td>
            <td class="text-right">${res.groupA.mean.toFixed(4)}</td>
            <td class="text-right">${res.groupA.variance.toFixed(4)}</td>
            <td class="text-right">${res.groupA.se.toFixed(4)}</td>
          </tr>
          <tr>
            <td>Post-Treatment / Cond B</td>
            <td class="text-right">${res.groupB.n}</td>
            <td class="text-right">${res.groupB.mean.toFixed(4)}</td>
            <td class="text-right">${res.groupB.variance.toFixed(4)}</td>
            <td class="text-right">${res.groupB.se.toFixed(4)}</td>
          </tr>
          <tr style="border-top: 1px solid rgba(245, 213, 224, 0.15);">
            <td style="font-weight:700;">Differences (Pre - Post)</td>
            <td class="text-right font-weight-700">${res.diff.n}</td>
            <td class="text-right font-weight-700">${res.diff.mean.toFixed(4)}</td>
            <td class="text-right font-weight-700">${res.diff.variance.toFixed(4)}</td>
            <td class="text-right font-weight-700">${res.diff.se.toFixed(4)}</td>
          </tr>
        `;
            }
        }

        // Render step breakdown
        const stepsEl = document.getElementById("ttest-breakdown-steps");
        if (stepsEl) {
            if (res.testMode === "one-sample") {
                stepsEl.innerHTML = `
          <p><strong>Step 1: Hypotheses</strong><br>Null (H₀): μ = ${res.mu0.toFixed(2)}<br>Alternative (H₁): μ ≠ ${res.mu0.toFixed(2)}</p>
          <p><strong>Step 2: Compute t-Statistic</strong><br>t = (X̄ - μ₀) / SE = (${res.mean.toFixed(4)} - ${res.mu0.toFixed(4)}) / ${res.se.toFixed(4)}<br>t = <strong>${res.tStat.toFixed(6)}</strong></p>
          <p><strong>Step 3: Degrees of Freedom (df)</strong><br>df = n - 1 = ${res.n} - 1 = <strong>${res.df}</strong></p>
          <p><strong>Step 4: P-Value & Decision</strong><br>Two-tailed p-value = P(T > |${res.tStat.toFixed(4)}|) = <strong>${res.pValue.toFixed(8)}</strong><br>Since p-value (${res.pValue.toFixed(6)}) ${res.reject ? '<' : '>'} alpha (${res.alpha}), we ${res.reject ? '<strong>REJECT H₀</strong>' : '<strong>FAIL TO REJECT H₀</strong>'}.</p>
        `;
            } else if (res.testMode === "independent") {
                let dfFormula = res.equalVar
                    ? `df = n₁ + n₂ - 2 = ${res.groupA.n} + ${res.groupB.n} - 2 = ${res.df}`
                    : `df = Welch's Satterthwaite Equation = ${res.df.toFixed(4)}`;

                let seFormula = res.equalVar
                    ? `Pooled Variance Sp² = ${res.pooledVar.toFixed(4)}<br>SE = √(Sp² * (1/n₁ + 1/n₂)) = <strong>${Math.sqrt(res.pooledVar * (1 / res.groupA.n + 1 / res.groupB.n)).toFixed(6)}</strong>`
                    : `Welch SE = √(S₁²/n₁ + S₂²/n₂) = √(${res.groupA.variance.toFixed(4)}/${res.groupA.n} + ${res.groupB.variance.toFixed(4)}/${res.groupB.n}) = <strong>${Math.sqrt(res.groupA.variance / res.groupA.n + res.groupB.variance / res.groupB.n).toFixed(6)}</strong>`;

                stepsEl.innerHTML = `
          <p><strong>Step 1: Hypotheses</strong><br>Null (H₀): μ₁ = μ₂<br>Alternative (H₁): μ₁ ≠ μ₂</p>
          <p><strong>Step 2: standard error (SE)</strong><br>${seFormula}</p>
          <p><strong>Step 3: Compute t-Statistic</strong><br>t = (X̄₁ - X̄₂) / SE = (${res.groupA.mean.toFixed(4)} - ${res.groupB.mean.toFixed(4)}) / SE<br>t = <strong>${res.tStat.toFixed(6)}</strong></p>
          <p><strong>Step 4: Degrees of freedom (df)</strong><br>${dfFormula}</p>
          <p><strong>Step 5: P-Value & Decision</strong><br>Two-tailed p-value = <strong>${res.pValue.toFixed(8)}</strong><br>Decision: ${res.reject ? '<strong>REJECT H₀</strong>' : '<strong>FAIL TO REJECT H₀</strong>'}.</p>
        `;
            } else if (res.testMode === "paired") {
                stepsEl.innerHTML = `
          <p><strong>Step 1: Hypotheses</strong><br>Null (H₀): μ_d = 0<br>Alternative (H₁): μ_d ≠ 0</p>
          <p><strong>Step 2: Difference Mean and SE</strong><br>Xd = ${res.diff.mean.toFixed(4)}, Standard Error of difference = <strong>${res.diff.se.toFixed(6)}</strong></p>
          <p><strong>Step 3: Compute t-Statistic</strong><br>t = Xd / SE_d = ${res.diff.mean.toFixed(4)} / ${res.diff.se.toFixed(4)}<br>t = <strong>${res.tStat.toFixed(6)}</strong></p>
          <p><strong>Step 4: Degrees of Freedom</strong><br>df = n - 1 = ${res.diff.n} - 1 = <strong>${res.df}</strong></p>
          <p><strong>Step 5: P-Value & Decision</strong><br>Two-tailed p-value = <strong>${res.pValue.toFixed(8)}</strong><br>Decision: ${res.reject ? '<strong>REJECT H₀</strong>' : '<strong>FAIL TO REJECT H₀</strong>'}.</p>
        `;
            }
        }
    },

    // ==========================================
    // Cyber Security and Simulation Suite
    // ==========================================

    bindSecurityAndAdminSimulations() {
        const clearLogsBtn = document.getElementById("sec-clear-logs-btn");
        const ticketAddSimBtn = document.getElementById("ticket-add-sim-btn");

        const injectSqlBtn = document.getElementById("admin-inject-intrusion-btn");
        const injectCleanBtn = document.getElementById("admin-inject-clean-connection-btn");

        if (clearLogsBtn) {
            clearLogsBtn.addEventListener("click", () => {
                SecurityNode.logs = [];
                SecurityNode.renderLogs();
                UI.showToast("Cyber intrusion logs cleared successfully.", "warning");
            });
        }

        if (ticketAddSimBtn) {
            ticketAddSimBtn.addEventListener("click", () => {
                const idIdx = Math.floor(Math.random() * 8999) + 1000;
                const newTicket = {
                    ticket_id: `TICK-${idIdx}`,
                    sender_ip: `192.168.1.1${Math.floor(Math.random() * 90) + 10}`,
                    problem_classification: "Standard Deviation Mismatch",
                    problem_details_payload: "قمت بحساب الانحراف المعياري لبيانات ضغط الدم للمرضى وطلع معايا قيم غريبة، أرجو مراجعة صيغة التباين.",
                    lifecycle_status: "Pending Admin Verification",
                    ai_automated_hint: "🤖 [استجابة آلية]: تم تصنيف المسألة كـ Standard Deviation query. تحقق من استخدام تباين العينة (n-1)."
                };
                TicketManager.addTicket(newTicket);
            });
        }

        // Admin Simulations triggers
        if (injectSqlBtn) {
            injectSqlBtn.addEventListener("click", () => {
                // Intrusion firewall trigger
                SecurityNode.logEvent("MALICIOUS REQUEST PREVENTED: XSS/SQL Injection Attempt detected from IP: 192.168.1.205 in request header parameter.", "danger");
                UI.showToast("Intrusion blocked! Firewall logged the malicious threat.", "error");

                // Auto-ban simulation if autoban parameter is checked
                const autobanEnabled = document.getElementById("admin-autoban-toggle").checked;
                if (autobanEnabled) {
                    const deviceIdIdx = SecurityNode.devices.length + 1;
                    const maliciousNode = {
                        device_id: deviceIdIdx,
                        ip_network_node: "192.168.1.205",
                        system_os_host: "Kali Linux / Exploit Node Target",
                        sync_status: "Banned/Disconnected",
                        is_banned: true
                    };
                    SecurityNode.devices.push(maliciousNode);
                    SecurityNode.logEvent(`FIREWALL AUTO-BAN TRIGGER: Node 192.168.1.205 has been automatically quarantined and banned from syncing.`, "danger");
                    SecurityNode.render();
                }
            });
        }

        if (injectCleanBtn) {
            injectCleanBtn.addEventListener("click", () => {
                SecurityNode.logEvent("SECURE SYNC: Received clean handshake authorization request from IP 192.168.1.100.", "normal");
                UI.showToast("Handshake successful. Safe state verified.", "success");
            });
        }
    }
};

// Start the entire system on page load
window.addEventListener("DOMContentLoaded", () => {
    App.init();
});
