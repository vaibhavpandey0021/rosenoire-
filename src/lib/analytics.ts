import type { MeasurementUnit } from './sizing.ts';

export type AnalyticsEventName =
  | 'product_view'
  | 'quick_view_open'
  | 'size_form_start'
  | 'validation_error'
  | 'add_to_bag'
  | 'enquiry_start'
  | 'enquiry_complete';

export function trackEvent(
  event: AnalyticsEventName,
  payload?: { productId?: string; unit?: MeasurementUnit },
): void {
  try {
    const body = JSON.stringify({
      event,
      productId: payload?.productId,
      unit: payload?.unit,
    });
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      navigator.sendBeacon('/api/analytics', blob);
      return;
    }
    void fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    });
  } catch {
    // Non-blocking analytics should never disrupt shopper actions
  }
}
