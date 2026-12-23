export type AnalyticsEventName =
  | 'visit_session'
  | 'page_view'
  | 'whatsapp_click'
  | 'rdv_click'
  | 'rdv_submit_whatsapp'
  | 'rdv_submit_email'
  | 'phone_click'
  | 'email_click'
  | 'contact_submit_whatsapp'
  | 'contact_submit_email'
  | 'prestation_view'
  | 'guide_open'
  | 'guide_download'
  | 'guide_share'
  | 'video_play'
  | 'video_unmute'
  | 'breathing_start';

const SESSION_FLAG_KEY = 'psy_herb_session_counted_v1';

function detectDevice(): 'mobile' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  return window.innerWidth < 1024 ? 'mobile' : 'desktop';
}

function isAdminView(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hash.replace('#', '').toLowerCase() === 'admin';
}

export function trackEvent(
  event: AnalyticsEventName,
  options?: { page?: string; label?: string }
): void {
  try {
    if (typeof window === 'undefined' || isAdminView()) return;
    // Skip local dev noise
    if (import.meta.env.DEV) return;

    const payload = JSON.stringify({
      event,
      page: options?.page || '',
      label: options?.label ? options.label.slice(0, 120) : '',
      device: detectDevice(),
    });

    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([payload], { type: 'application/json' });
      const sent = navigator.sendBeacon('/api/track', blob);
      if (sent) return;
    }

    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {
      // Never interrupt user UX
    });
  } catch {
    // ignore
  }
}

export function trackPageView(page: string): void {
  if (page === 'admin') return;
  try {
    if (!window.sessionStorage.getItem(SESSION_FLAG_KEY)) {
      window.sessionStorage.setItem(SESSION_FLAG_KEY, '1');
      trackEvent('visit_session', { page });
    }
  } catch {
    // ignore sessionStorage restrictions
  }
  trackEvent('page_view', { page });
}
