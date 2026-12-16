import { AlertCircle, CheckCircle2, PackageSearch, RotateCcw, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { LanguageCode, StorefrontCopy } from '../lib/i18n.ts';
import { formatEUR, isValidEmail } from '../lib/sizing.ts';
import type { PublicTrackedOrder } from '../lib/sizing.ts';

export type TrackerMode = 'track' | 'refund';

interface OrderTrackerModalProps {
  open: boolean;
  initialMode: TrackerMode;
  initialReference?: string;
  initialEmail?: string;
  lang: LanguageCode;
  copy: StorefrontCopy;
  onClose: () => void;
}

const DATE_LOCALES: Record<LanguageCode, string> = {
  en: 'en-GB',
  fr: 'fr-FR',
  it: 'it-IT',
  es: 'es-ES',
  ja: 'ja-JP',
  zh: 'zh-CN',
};

export function OrderTrackerModal({
  open,
  initialMode,
  initialReference = '',
  initialEmail = '',
  lang,
  copy,
  onClose,
}: OrderTrackerModalProps) {
  const [mode, setMode] = useState<TrackerMode>(initialMode);
  const [reference, setReference] = useState(initialReference);
  const [email, setEmail] = useState(initialEmail);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [trackedOrder, setTrackedOrder] = useState<PublicTrackedOrder | null>(null);
  const [refundSubmittedBanner, setRefundSubmittedBanner] = useState(false);

  useEffect(() => {
    if (!open) return;
    setMode(initialMode);
    if (initialReference) setReference(initialReference);
    if (initialEmail) setEmail(initialEmail);
    setErrorMessage(null);
    setRefundSubmittedBanner(false);
  }, [open, initialMode, initialReference, initialEmail]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const t = copy.tracker;
  const locale = DATE_LOCALES[lang] ?? 'en-GB';

  const handleTrackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setRefundSubmittedBanner(false);

    const trimmedRef = reference.trim().toUpperCase();
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedRef) {
      setErrorMessage(t.refLabel);
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      setErrorMessage(t.emailLabel);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference: trimmedRef, email: trimmedEmail }),
      });
      const data = (await res.json()) as {
        order?: PublicTrackedOrder;
        error?: string;
      };
      if (!res.ok || !data.order) {
        throw new Error(data.error || 'Unable to locate order.');
      }
      setTrackedOrder(data.order);
    } catch (err) {
      setTrackedOrder(null);
      setErrorMessage(err instanceof Error ? err.message : 'Unable to locate order.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefundSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setRefundSubmittedBanner(false);

    const trimmedRef = reference.trim().toUpperCase();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedReason = reason.trim();

    if (!trimmedRef) {
      setErrorMessage(t.refLabel);
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      setErrorMessage(t.emailLabel);
      return;
    }
    if (trimmedReason.length < 5) {
      setErrorMessage(t.reasonLabel);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders/refund', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference: trimmedRef,
          email: trimmedEmail,
          reason: trimmedReason,
        }),
      });
      const data = (await res.json()) as {
        order?: PublicTrackedOrder;
        error?: string;
      };
      if (!res.ok || !data.order) {
        throw new Error(data.error || 'Unable to submit refund request.');
      }
      setTrackedOrder(data.order);
      setRefundSubmittedBanner(true);
      setReason('');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to submit refund request.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const canRequestRefund =
    trackedOrder !== null &&
    trackedOrder.status !== 'cancelled' &&
    (!trackedOrder.refundRequest ||
      trackedOrder.refundRequest.status === 'none' ||
      trackedOrder.refundRequest.status === 'declined');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0B0B0C]/70 backdrop-blur-[3px] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-tracker-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="rn-panel-3d relative w-full max-w-2xl border border-[#D6CBBA] rounded-none overflow-hidden my-auto max-h-[92vh] overflow-y-auto">
        <div className="px-6 sm:px-8 pt-6 pb-5 border-b border-[#D6CBBA] flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#6E2B38]">
              {t.eyebrow}
            </p>
            <h2
              id="order-tracker-title"
              className="mt-1.5 font-display text-2xl sm:text-3xl font-normal text-[#141110]"
            >
              {mode === 'track' ? t.trackTab : t.refundTab}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rn-btn-ivory-3d w-10 h-10 inline-flex items-center justify-center border border-[#D6CBBA] text-[#141110] rounded-none cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Mode Tabs */}
          <div
            role="tablist"
            className="rn-surface-3d grid grid-cols-2 p-1 border border-[#D6CBBA]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'track'}
              onClick={() => {
                setMode('track');
                setErrorMessage(null);
                setRefundSubmittedBanner(false);
              }}
              className={`inline-flex items-center justify-center gap-2 py-2.5 px-4 text-[11px] font-medium uppercase tracking-[0.14em] transition-all cursor-pointer ${
                mode === 'track'
                  ? 'rn-btn-noir-3d text-[#F6F2EA] border border-[#9E7E4B]/40'
                  : 'text-[#5C5449] hover:text-[#141110]'
              }`}
            >
              <PackageSearch className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.trackTab}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === 'refund'}
              onClick={() => {
                setMode('refund');
                setErrorMessage(null);
                setRefundSubmittedBanner(false);
              }}
              className={`inline-flex items-center justify-center gap-2 py-2.5 px-4 text-[11px] font-medium uppercase tracking-[0.14em] transition-all cursor-pointer ${
                mode === 'refund'
                  ? 'rn-btn-bordeaux-3d text-[#F6F2EA] border border-[#C9A96E]/35'
                  : 'text-[#5C5449] hover:text-[#141110]'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.refundTab}</span>
            </button>
          </div>

          <p className="text-sm leading-relaxed text-[#5F584D]">
            {mode === 'track' ? t.trackIntro : t.refundIntro}
          </p>

          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-900"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          {refundSubmittedBanner && (
            <div
              role="status"
              className="p-3.5 bg-[#EFE8DA] border border-[#9A7B4F] flex items-start gap-2.5 text-xs text-[#141210]"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#9A7B4F]" aria-hidden="true" />
              <span>{t.refundSuccessBanner}</span>
            </div>
          )}

          <form
            onSubmit={mode === 'track' ? handleTrackSubmit : handleRefundSubmit}
            noValidate
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="tracker-ref-input"
                  className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#141210] mb-1.5"
                >
                  {t.refLabel}
                </label>
                <input
                  id="tracker-ref-input"
                  type="text"
                  required
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder={t.refPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F7F3EB] border border-[#D7CDBC] rounded-none text-[#141210] placeholder:text-[#5F584D]/65 focus:outline-none focus:ring-2 focus:ring-[#9A7B4F]"
                />
              </div>

              <div>
                <label
                  htmlFor="tracker-email-input"
                  className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#141210] mb-1.5"
                >
                  {t.emailLabel}
                </label>
                <input
                  id="tracker-email-input"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F7F3EB] border border-[#D7CDBC] rounded-none text-[#141210] placeholder:text-[#5F584D]/65 focus:outline-none focus:ring-2 focus:ring-[#9A7B4F]"
                />
              </div>
            </div>

            {mode === 'refund' && (
              <div>
                <label
                  htmlFor="refund-reason-input"
                  className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#141210] mb-1.5"
                >
                  {t.reasonLabel}
                </label>
                <textarea
                  id="refund-reason-input"
                  rows={3}
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={t.reasonPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F7F3EB] border border-[#D7CDBC] rounded-none text-[#141210] placeholder:text-[#5F584D]/65 focus:outline-none focus:ring-2 focus:ring-[#9A7B4F]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={`w-full py-3.5 px-6 text-[#F6F2EA] text-[11px] font-medium uppercase tracking-[0.18em] rounded-none disabled:opacity-60 cursor-pointer min-h-[46px] border ${
                mode === 'refund'
                  ? 'rn-btn-bordeaux-3d border-[#C9A96E]/35'
                  : 'rn-btn-noir-3d border-[#9E7E4B]/40'
              }`}
            >
              {submitting
                ? mode === 'track'
                  ? t.tracking
                  : t.submittingRefund
                : mode === 'track'
                  ? t.trackSubmit
                  : t.refundSubmit}
            </button>
          </form>

          {trackedOrder && (
            <div className="rn-surface-3d border border-[#D6CBBA] p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D7CDBC] pb-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#9A7B4F]">
                    {t.orderFoundHeading}
                  </p>
                  <p className="mt-1 font-display text-2xl text-[#141210] tabular-nums">
                    {trackedOrder.id}
                  </p>
                  <p className="mt-1 text-xs text-[#5F584D] tabular-nums">
                    {t.placedOn}{' '}
                    {new Date(trackedOrder.createdAt).toLocaleString(locale, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}{' '}
                    · {t.clientLabel}: {trackedOrder.customerName}
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#5F584D]">
                    {copy.bag.statusLabel}
                  </p>
                  <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-[#141210] border-b border-[#9A7B4F] pb-0.5 inline-block">
                    {t.orderStatuses[trackedOrder.status] ?? trackedOrder.status}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#5F584D] mb-2">
                  {t.piecesLabel}
                </p>
                <ul className="divide-y divide-[#D7CDBC]">
                  {trackedOrder.items.map((item, idx) => (
                    <li
                      key={`${item.productId}-${idx}`}
                      className="py-2.5 flex items-start justify-between gap-4 text-sm"
                    >
                      <div>
                        <p className="font-medium text-[#141210]">
                          {item.productName} × {item.quantity}
                        </p>
                        <p className="text-xs text-[#5F584D] tabular-nums mt-0.5">
                          {copy.bag.widthLabel}: {item.measurements.width} {item.unit} ·{' '}
                          {copy.bag.lengthLabel}: {item.measurements.length} {item.unit}
                        </p>
                      </div>
                      <span className="tabular-nums text-[#141210] shrink-0">
                        {formatEUR(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 pt-3 border-t border-[#D7CDBC] flex items-center justify-between text-sm font-medium text-[#141210]">
                  <span>{t.totalLabel}</span>
                  <span className="tabular-nums">{formatEUR(trackedOrder.subtotal)}</span>
                </div>
              </div>

              {trackedOrder.refundRequest &&
                trackedOrder.refundRequest.status !== 'none' && (
                  <div className="p-3.5 bg-[#F7F3EB] border border-[#D7CDBC] space-y-1">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#9A7B4F]">
                      {t.refundStatusHeading}
                    </p>
                    <p className="text-xs font-medium text-[#141210]">
                      {t.refundStatuses[trackedOrder.refundRequest.status]}
                    </p>
                    <p className="text-xs text-[#5F584D]">
                      {trackedOrder.refundRequest.reason}
                    </p>
                  </div>
                )}

              {canRequestRefund && mode === 'track' && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('refund');
                    setErrorMessage(null);
                    setRefundSubmittedBanner(false);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#141210] text-[11px] font-medium uppercase tracking-[0.14em] text-[#141210] hover:bg-[#0F0E0D] hover:text-[#F7F3EB] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.requestRefundBtn}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
