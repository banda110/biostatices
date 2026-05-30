/**
 * RDX-0 Intelligence System UI Helpers
 */

const UI = {
  /**
   * Create custom animated numbers transition
   * @param {HTMLElement} element - Target element
   * @param {number} targetValue - Ending numerical value
   * @param {number} decimals - Precision decimal points
   * @param {string} suffix - Suffix to append e.g. '%'
   */
  animateCounter(element, targetValue, decimals = 2, suffix = '') {
    if (!element) return;
    const duration = 800; // ms
    const startTime = performance.now();
    const startValue = parseFloat(element.innerText.replace(/[^\d.-]/g, '')) || 0;

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function (easeOutQuad)
      const ease = progress * (2 - progress);
      const current = startValue + (targetValue - startValue) * ease;

      element.innerText = current.toFixed(decimals) + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        element.innerText = targetValue.toFixed(decimals) + suffix;
      }
    }

    requestAnimationFrame(update);
  },

  /**
   * Universal Toast Alert System
   * @param {string} message - Notification text
   * @param {'success'|'error'|'warning'} type - Accent category
   * @param {number} duration - Time before destruction
   */
  showToast(message, type = 'success', duration = 3500) {
    const portal = document.getElementById('toast-portal');
    if (!portal) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    // Choose emoji indicator
    let emoji = '✅';
    if (type === 'error') emoji = '❌';
    if (type === 'warning') emoji = '⚠️';

    toast.innerHTML = `
      <span>${emoji}</span>
      <span>${message}</span>
    `;

    portal.appendChild(toast);

    // Auto delete
    setTimeout(() => {
      toast.style.animation = 'slide-up 0.3s ease-in reverse forwards';
      toast.addEventListener('animationend', () => {
        toast.remove();
      });
    }, duration);
  },

  /**
   * Open overlay modals
   * @param {string} modalId - Element ID
   */
  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('active');
    }
  },

  /**
   * Close overlay modals
   * @param {string} modalId - Element ID
   */
  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('active');
    }
  }
};

// Global click-out modal handler
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('active');
  }
});

// ESC key locks modals
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const activeModals = document.querySelectorAll('.modal-overlay.active');
    activeModals.forEach(modal => modal.classList.remove('active'));
  }
});
