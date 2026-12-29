import useAuthStore from '../store/authStore';

/**
 * Triggers the post-login dashboard logo-to-iris entry reveal when an
 * already authenticated lender navigates into the workspace (e.g. via "Get Started").
 */
export function triggerDashboardEntryReveal() {
  const { isAuthenticated, role } = useAuthStore.getState();
  if (isAuthenticated && role !== 'customer') {
    try {
      sessionStorage.setItem('dashboard_entry_reveal', '1');
    } catch {
      // ignore storage errors
    }
  }
}
