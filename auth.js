/**
 * RDX-0 Cyber Security Authentication and Sovereign Authorization State Console
 */

const AuthController = {
    isAuthenticated: false,
    idleTimer: null,
    idleLimit: 5 * 60 * 1000, // 5 minutes in milliseconds
    typedBuffer: '',

    /**
     * Initialize security listeners
     */
    init() {
        this.bindKeyboardShortcuts();
        this.resetIdleTimer();
        this.updateAuthUIStates();
    },

    /**
     * Trigger verified unlock state
     */
    authenticate(masterKey) {
        if (masterKey === 'RDXADMINAli') {
            this.isAuthenticated = true;
            this.resetIdleTimer();
            this.updateAuthUIStates();

            // Log event to security stream
            if (typeof SecurityNode !== 'undefined') {
                SecurityNode.logEvent(`SOVEREIGN AUTHORIZATION ESTABLISHED: Master key verified successfully for Lead Architect Ali Elaseyali.`, 'normal');
            }

            UI.showToast('Access Granted! Welcome back, Lead Architect Ali Elaseyali.', 'success');

            // Route automatically to admin panel
            window.location.hash = '#admin-console';

            return true;
        } else {
            // Failed authentication
            if (typeof SecurityNode !== 'undefined') {
                SecurityNode.logEvent(`SECURITY INCIDENT: Failed administrative attempt using invalid credentials.`, 'warning');
            }

            UI.showToast('Access Denied: Sovereign Authorization Failed!', 'error');
            return false;
        }
    },

    /**
     * Log out and lock panel
     */
    revokeCredentials() {
        if (!this.isAuthenticated) return;

        this.isAuthenticated = false;
        clearTimeout(this.idleTimer);

        this.updateAuthUIStates();

        if (typeof SecurityNode !== 'undefined') {
            SecurityNode.logEvent(`SOVEREIGN CREDENTIALS REVOKED: Administrative session closed and locked successfully.`, 'normal');
        }

        UI.showToast('Administrative session closed and locked.', 'warning');

        // Redirect to dashboard
        window.location.hash = '#dashboard';
    },

    /**
     * Idle state monitor reset
     */
    resetIdleTimer() {
        if (!this.isAuthenticated) return;

        clearTimeout(this.idleTimer);

        this.idleTimer = setTimeout(() => {
            this.revokeCredentials();
            UI.showToast('Security Alert: Administrative session locked due to 5-minute inactivity timeout.', 'error');
        }, this.idleLimit);
    },

    /**
     * Global Keyboard Shortcuts Listener
     */
    bindKeyboardShortcuts() {
        // 1. Shift+R+D+X Hotkey Tracker
        const activeKeys = { shift: false, r: false, d: false, x: false };

        document.addEventListener('keydown', (e) => {
            this.resetIdleTimer();

            const key = e.key.toLowerCase();
            if (e.key === 'Shift') activeKeys.shift = true;
            if (key === 'r') activeKeys.r = true;
            if (key === 'd') activeKeys.d = true;
            if (key === 'x') activeKeys.x = true;

            if (activeKeys.shift && activeKeys.r && activeKeys.d && activeKeys.x) {
                e.preventDefault();

                // Direct bypass authentication for quick-unlock
                if (!this.isAuthenticated) {
                    this.authenticate('RDXADMINAli');
                } else {
                    window.location.hash = '#admin-console';
                }
            }

            // 2. Type "RDXADMIN" keyword listener
            this.typedBuffer += e.key.toUpperCase();
            // Keep only last 8 characters
            if (this.typedBuffer.length > 8) {
                this.typedBuffer = this.typedBuffer.substring(this.typedBuffer.length - 8);
            }

            if (this.typedBuffer.endsWith('RDXADMIN')) {
                this.typedBuffer = '';
                if (!this.isAuthenticated) {
                    this.authenticate('RDXADMINAli');
                } else {
                    window.location.hash = '#admin-console';
                }
            }
        });

        document.addEventListener('keyup', (e) => {
            if (e.key === 'Shift') activeKeys.shift = false;
            const key = e.key.toLowerCase();
            if (key === 'r') activeKeys.r = false;
            if (key === 'd') activeKeys.d = false;
            if (key === 'x') activeKeys.x = false;
        });

        // Activity triggers for mouse moves
        document.addEventListener('mousemove', () => this.resetIdleTimer());
        document.addEventListener('click', () => this.resetIdleTimer());
    },

    /**
     * Sync active views and lock components
     */
    updateAuthUIStates() {
        const headerAuthBtn = document.getElementById('header-auth-btn');
        const headerAuthBtnTxt = document.getElementById('header-auth-btn-txt');
        const userRoleBadge = document.getElementById('user-role-badge');
        const sidebarLockDot = document.getElementById('admin-status-lock-dot');
        const ticketSidebarStatus = document.getElementById('ticket-sidebar-auth-status');
        const sidebarVerified = document.getElementById('sidebar-verified-badge');
        const mainVerified = document.getElementById('main-verified-badge');

        const adminLockedView = document.getElementById('admin-locked-container');
        const adminAuthView = document.getElementById('admin-authenticated-container');

        if (this.isAuthenticated) {
            // Header States
            if (headerAuthBtn) headerAuthBtn.classList.add('btn-danger');
            if (headerAuthBtnTxt) headerAuthBtnTxt.innerText = 'Lock Panel';
            if (userRoleBadge) {
                userRoleBadge.innerText = 'SOVEREIGN ADMIN ACCESS';
                userRoleBadge.style.color = 'var(--admin-gold)';
            }

            // Sidebar Lock indicator
            if (sidebarLockDot) {
                sidebarLockDot.className = 'lock-indicator-dot unlocked';
            }

            // Ticket status blocks
            if (ticketSidebarStatus) {
                ticketSidebarStatus.innerHTML = `🛡️ Sovereign State: <strong class="text-success" style="color:var(--tint-success);">UNLOCKED (ADMIN)</strong>`;
            }

            // Profiles
            if (sidebarVerified) sidebarVerified.innerText = '👑';
            if (mainVerified) {
                mainVerified.innerText = '👑 SOVEREIGN ADMINISTRATOR';
                mainVerified.style.color = 'var(--admin-gold)';
                mainVerified.style.borderColor = 'var(--admin-gold)';
                mainVerified.style.background = 'rgba(255, 215, 0, 0.08)';
            }

            // View Blocks
            if (adminLockedView) adminLockedView.classList.add('hidden');
            if (adminAuthView) adminAuthView.classList.remove('hidden');

            // Sync views
            if (typeof TicketManager !== 'undefined') TicketManager.render();
            this.renderAdminPanel();

        } else {
            // Locked Header States
            if (headerAuthBtn) headerAuthBtn.classList.remove('btn-danger');
            if (headerAuthBtnTxt) headerAuthBtnTxt.innerText = 'Authenticate';
            if (userRoleBadge) {
                userRoleBadge.innerText = 'GUEST ACCESS';
                userRoleBadge.style.color = 'var(--text-main)';
            }

            // Sidebar Lock indicator
            if (sidebarLockDot) {
                sidebarLockDot.className = 'lock-indicator-dot locked';
            }

            // Ticket status blocks
            if (ticketSidebarStatus) {
                ticketSidebarStatus.innerHTML = `🛡️ Sovereign State: <strong>LOCKED (GUEST)</strong>`;
            }

            // Profiles
            if (sidebarVerified) sidebarVerified.innerText = '✅';
            if (mainVerified) {
                mainVerified.innerText = '✅ VERIFIED ARCHITECT';
                mainVerified.style.color = 'var(--verified-blue)';
                mainVerified.style.borderColor = 'rgba(29, 161, 242, 0.3)';
                mainVerified.style.background = 'rgba(29, 161, 242, 0.15)';
            }

            // View Blocks
            if (adminLockedView) adminLockedView.classList.remove('hidden');
            if (adminAuthView) adminAuthView.classList.add('hidden');

            // Sync views
            if (typeof TicketManager !== 'undefined') TicketManager.render();
        }
    },

    /**
     * Render the state controllers and quick ticket list inside Admin Console
     */
    renderAdminPanel() {
        const resolverBox = document.getElementById('admin-ticket-resolver-box');
        if (!resolverBox) return;

        if (typeof TicketManager === 'undefined' || TicketManager.tickets.length === 0) {
            resolverBox.innerHTML = `<p class="text-small" style="opacity:0.6;">No cloud tickets loaded.</p>`;
            return;
        }

        const pendingTickets = TicketManager.tickets.filter(t => t.lifecycle_status === 'Pending Admin Verification');

        if (pendingTickets.length === 0) {
            resolverBox.innerHTML = `
        <div style="text-align:center; padding: 20px 0; opacity:0.6;" class="text-small">
          🎉 All queue tickets have been administrative processed and cleared.
        </div>
      `;
            return;
        }

        resolverBox.innerHTML = '';

        pendingTickets.forEach(ticket => {
            const row = document.createElement('div');
            row.className = 'admin-resolve-row';
            row.innerHTML = `
        <div class="admin-resolve-meta">
          <span class="admin-resolve-title">${ticket.ticket_id} - ${ticket.problem_classification}</span>
          <span class="text-small" style="font-size:10px; opacity:0.6; font-family:'JetBrains Mono';">${ticket.sender_ip}</span>
        </div>
        <div style="display:flex; gap:6px;">
          <button class="btn btn-sm btn-accent" onclick="TicketManager.updateTicketStatus('${ticket.ticket_id}', 'Verified & Synced')">Verify</button>
          <button class="btn btn-sm btn-danger" onclick="TicketManager.updateTicketStatus('${ticket.ticket_id}', 'Rejected')">Reject</button>
        </div>
      `;
            resolverBox.appendChild(row);
        });
    }
};
