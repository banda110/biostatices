/**
 * RDX-0 Cyber Security Firewall and Device Sync Node
 */

const SecurityNode = {
    // Global network devices local state
    devices: [],
    logs: [],

    /**
     * Initialize and seed network devices from spec
     */
    init(initialDevices) {
        this.devices = [...initialDevices];

        // Seed some initial firewall intrusion logs
        this.logs = [
            {
                timestamp: new Date(Date.now() - 30 * 60 * 1000).toLocaleTimeString(),
                message: 'RDX Firewall system initialization: All security shields deployed.',
                level: 'normal'
            },
            {
                timestamp: new Date(Date.now() - 15 * 60 * 1000).toLocaleTimeString(),
                message: `Secure sync established with Local PC Node (IP: 192.168.1.100).`,
                level: 'normal'
            }
        ];

        this.render();
    },

    /**
     * Log an event to the firewall timeline
     * @param {string} message 
     * @param {'normal'|'warning'|'danger'} level 
     */
    logEvent(message, level = 'normal') {
        const timestamp = new Date().toLocaleTimeString();
        this.logs.unshift({ timestamp, message, level });

        // Limit to 40 logs
        if (this.logs.length > 40) {
            this.logs.pop();
        }

        this.renderLogs();

        // Update threat stats
        this.updateThreatLevel();
    },

    /**
     * Toggle the ban status of a device node
     */
    toggleBan(deviceId) {
        // Only admin can ban
        if (typeof AuthController !== 'undefined' && !AuthController.isAuthenticated) {
            UI.showToast('Authentication Error: Access Restricted to Sovereign Admin Panel!', 'error');
            return;
        }

        const device = this.devices.find(d => d.device_id === deviceId);
        if (!device) return;

        device.is_banned = !device.is_banned;
        device.sync_status = device.is_banned ? 'Banned/Disconnected' : 'Online/Verified';

        if (device.is_banned) {
            this.logEvent(`SECURITY INTERVENTION: Device ID ${deviceId} (${device.ip_network_node}) banned forcefully by Sovereign Admin Override.`, 'danger');
            UI.showToast(`Node ${device.ip_network_node} banned successfully!`, 'error');
        } else {
            this.logEvent(`SECURITY OVERRIDE: Device ID ${deviceId} (${device.ip_network_node}) unbanned and restored by Sovereign Admin.`, 'normal');
            UI.showToast(`Node ${device.ip_network_node} unbanned & restored!`, 'success');
        }

        this.render();
    },

    /**
     * Update the dashboard and security metrics based on node states
     */
    updateThreatLevel() {
        const totalBanned = this.devices.filter(d => d.is_banned).length;
        const dangerLogsCount = this.logs.filter(l => l.level === 'danger').length;

        let threatLevel = 0.00;
        if (totalBanned > 0) threatLevel += 15.00;
        if (dangerLogsCount > 0) threatLevel += Math.min(dangerLogsCount * 12.5, 85.0);

        const activeNodesBadge = document.getElementById('sec-active-nodes-val');
        const bannedNodesVal = document.getElementById('sec-banned-nodes-val');
        const bannedNodesBadge = document.getElementById('sec-banned-count-badge');

        const activeOnlineCount = this.devices.filter(d => !d.is_banned).length;

        if (activeNodesBadge) {
            activeNodesBadge.innerText = `${activeOnlineCount} Online`;
        }
        if (bannedNodesVal) {
            bannedNodesVal.innerText = `${totalBanned} Node${totalBanned !== 1 ? 's' : ''}`;
        }
        if (bannedNodesBadge) {
            bannedNodesBadge.innerText = `${totalBanned} Banned`;
        }
    },

    /**
     * Render logs list
     */
    renderLogs() {
        const container = document.getElementById('security-logs-stream');
        if (!container) return;

        container.innerHTML = '';

        this.logs.forEach(log => {
            const entry = document.createElement('div');
            entry.className = `log-entry ${log.level}`;
            entry.innerHTML = `
        <span class="log-timestamp">[${log.timestamp}]</span>
        <span>${log.message}</span>
      `;
            container.appendChild(entry);
        });
    },

    /**
     * Render everything
     */
    render() {
        // 1. Render Active devices table
        const tableBody = document.getElementById('security-nodes-table-body');
        if (tableBody) {
            tableBody.innerHTML = '';

            this.devices.forEach(device => {
                const row = document.createElement('tr');

                let banBtnText = device.is_banned ? 'UNBAN NODE' : 'BAN NODE';
                let banBtnClass = device.is_banned ? 'banned' : 'active';
                let syncTextClass = device.is_banned ? 'text-danger' : 'text-success';

                row.innerHTML = `
          <td class="font-mono">#DEV-0${device.device_id}</td>
          <td class="font-mono">${device.ip_network_node}</td>
          <td>${device.system_os_host}</td>
          <td class="${syncTextClass}"><strong>${device.sync_status}</strong></td>
          <td>
            <button class="ban-btn ${banBtnClass}" onclick="SecurityNode.toggleBan(${device.device_id})">
              ${banBtnText}
            </button>
          </td>
        `;

                tableBody.appendChild(row);
            });
        }

        // 2. Render logs
        this.renderLogs();

        // 3. Update top metrics
        this.updateThreatLevel();
    }
};
