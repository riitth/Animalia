/**
 * Toast Notification System for Animalia UI
 */

export const TOAST_NOTIFICATIONS_ENABLED = true;
const MAX_VISIBLE_TOASTS = 3;

export function showToast(message: string, type: 'success' | 'error' | 'info' | 'gold' = 'info') {
  if (!TOAST_NOTIFICATIONS_ENABLED) {
    void message;
    void type;
    return;
  }

  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  // จำกัดจำนวน Toast ที่แสดงพร้อมกันไม่ให้กองซ้อนบดบังหน้าจอ
  while (container.children.length >= MAX_VISIBLE_TOASTS) {
    container.firstElementChild?.remove();
  }

  const toast = document.createElement('div');
  toast.className = `toast-item toast-${type}`;
  toast.innerHTML = message;
  container.appendChild(toast);

  window.setTimeout(() => {
    toast.classList.add('toast-fade-out');
    window.setTimeout(() => {
      toast.remove();
    }, 300);
  }, 2200);
}

