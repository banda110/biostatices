/**
 * RDX-0 Cloud Ticket Management System
 */

const TicketManager = {
  // Global tickets local state
  tickets: [],

  /**
   * Initialize and seed ticket lists from spec database
   */
  init(initialTickets) {
    this.tickets = [...initialTickets];
    this.render();
  },

  /**
   * Add a new ticket dynamically
   */
  addTicket(ticket) {
    this.tickets.unshift(ticket);
    this.render();
    UI.showToast(`New Cloud Ticket Registered: ${ticket.ticket_id}`, 'warning');

    // Increment badges globally
    this.updateBadges();
  },

  /**
   * Update the status of a specific ticket
   */
  updateTicketStatus(ticketId, newStatus) {
    const ticket = this.tickets.find(t => t.ticket_id === ticketId);
    if (!ticket) return;

    ticket.lifecycle_status = newStatus;
    this.render();

    let statusClass = 'success';
    if (newStatus === 'Escalated') statusClass = 'error';
    if (newStatus === 'Pending Admin Verification') statusClass = 'warning';

    UI.showToast(`Ticket ${ticketId} updated to: ${newStatus}`, statusClass);
    this.updateBadges();

    // Trigger update in Admin resolver if visible
    if (typeof AuthController !== 'undefined' && AuthController.isAuthenticated) {
      AuthController.renderAdminPanel();
    }
  },

  /**
   * Recalculate and update sidebar & dashboard badges
   */
  updateBadges() {
    const pendingCount = this.tickets.filter(t => t.lifecycle_status === 'Pending Admin Verification').length;
    const verifiedCount = this.tickets.filter(t => t.lifecycle_status === 'Verified & Synced' || t.lifecycle_status === 'Resolved').length;

    // Sidebar count badge
    const sidebarBadge = document.getElementById('incoming-ticket-badge-count');
    if (sidebarBadge) {
      sidebarBadge.innerText = pendingCount;
      sidebarBadge.style.display = pendingCount > 0 ? 'inline-block' : 'none';
    }

    // Dashboard count badges
    const dashCountBadge = document.getElementById('dash-ticket-count-badge');
    const dashVal = document.getElementById('dashboard-tickets-val');

    if (dashCountBadge) {
      dashCountBadge.innerText = `${pendingCount} Ticket${pendingCount !== 1 ? 's' : ''}`;
    }
    if (dashVal) {
      dashVal.innerText = `${pendingCount} Pending`;
    }

    // Sidebar tickets metrics
    const tTotal = document.getElementById('ticket-total-count');
    const tPending = document.getElementById('ticket-pending-count');
    const tVerified = document.getElementById('ticket-verified-count');

    if (tTotal) tTotal.innerText = this.tickets.length;
    if (tPending) tPending.innerText = pendingCount;
    if (tVerified) tVerified.innerText = verifiedCount;
  },

  /**
   * Render the tickets queue in the view viewport
   */
  render() {
    const container = document.getElementById('tickets-list-container');
    if (!container) return;

    if (this.tickets.length === 0) {
      container.innerHTML = `
        <div class="stats-empty-state">
          <div class="empty-icon font-outfit">📩</div>
          <h4>Cloud Queue is Empty</h4>
          <p>No incoming support requests are currently locked in the RDX-0 computational stream.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = '';

    this.tickets.forEach(ticket => {
      // Setup structural class names based on lifecycle
      let classType = 'pending';
      if (ticket.lifecycle_status === 'Verified & Synced') classType = 'verified';
      if (ticket.lifecycle_status === 'Resolved') classType = 'resolved';
      if (ticket.lifecycle_status === 'Escalated') classType = 'escalated';

      const card = document.createElement('div');
      card.className = `ticket-card-el ${classType} glass-panel`;

      // Determine if admin options should render
      const isAdmin = typeof AuthController !== 'undefined' && AuthController.isAuthenticated;
      let actionButtonsHTML = '';

      if (isAdmin && ticket.lifecycle_status === 'Pending Admin Verification') {
        actionButtonsHTML = `
          <div class="ticket-actions-btn-group">
            <button class="btn btn-sm btn-accent" onclick="TicketManager.updateTicketStatus('${ticket.ticket_id}', 'Verified & Synced')">
              Approve & Sync
            </button>
            <button class="btn btn-sm btn-secondary" onclick="TicketManager.updateTicketStatus('${ticket.ticket_id}', 'Escalated')">
              Escalate
            </button>
            <button class="btn btn-sm btn-danger" onclick="TicketManager.updateTicketStatus('${ticket.ticket_id}', 'Rejected')">
              Reject
            </button>
          </div>
        `;
      } else if (isAdmin && ticket.lifecycle_status === 'Verified & Synced') {
        actionButtonsHTML = `
          <div class="ticket-actions-btn-group">
            <button class="btn btn-sm btn-accent" onclick="TicketManager.updateTicketStatus('${ticket.ticket_id}', 'Resolved')">
              Mark Resolved
            </button>
          </div>
        `;
      }

      card.innerHTML = `
        <div class="ticket-top-row">
          <div>
            <span class="ticket-id-tag">${ticket.ticket_id}</span>
            <span class="ticket-sender-ip">NODE IP: ${ticket.sender_ip}</span>
          </div>
          <span class="ticket-status-pill ${classType}">${ticket.lifecycle_status}</span>
        </div>
        <div class="ticket-classification">${ticket.problem_classification}</div>
        <div class="ticket-payload" dir="auto">${ticket.problem_details_payload}</div>
        <div class="ticket-ai-hint">${ticket.ai_automated_hint}</div>
        ${actionButtonsHTML}
      `;

      container.appendChild(card);
    });

    this.updateBadges();
  }
};
