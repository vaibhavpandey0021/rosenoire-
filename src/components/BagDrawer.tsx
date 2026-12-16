import type { User } from 'firebase/auth';
import { AlertCircle, CheckCircle2, Minus, PackageSearch, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { trackEvent } from '../lib/analytics.ts';
import type { LanguageCode, StorefrontCopy } from '../lib/i18n.ts';
import { formatEUR, isValidEmail } from '../lib/sizing.ts';
import type { MeasurementUnit, OrderRecord, Product } from '../lib/sizing.ts';
import { EditorialImage } from './EditorialImage.tsx';

export interface BagItem {
  key: string;
  product: Product;
  unit: MeasurementUnit;
  width: number;
  length: number;
  quantity: number;
}

interface BagDrawerProps {
  open: boolean;
  items: BagItem[];
  lang: LanguageCode;
  copy: StorefrontCopy;
  user?: User | null;
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
  onTrackOrder: (reference: string, email: string) => void;
  onOrderRecorded?: (order: OrderRecord, saveFitToAccount: boolean, primaryItem?: BagItem) => void;
}

const DATE_LOCALES: Record<LanguageCode, string> = {
  en: 'en-GB',
  fr: 'fr-FR',
  it: 'it-IT',
  es: 'es-ES',
  ja: 'ja-JP',
  zh: 'zh-CN',
};

export function BagDrawer({
  open,
  items,
  lang,
  copy,
  user = null,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearBag,
  onTrackOrder,
  onOrderRecorded,
}: BagDrawerProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [saveProfile, setSaveProfile] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMessage(null);
    if (user) {
      if (!name.trim() && user.displayName) setName(user.displayName);
      if (!email.trim() && user.email) setEmail(user.email);
    }
    if (items.length > 0) {
      trackEvent('enquiry_start');
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, items.length, onClose]);

  if (!open) return null;

  const t = copy.bag;
  const totalCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  const handleSubmitEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setErrorMessage(t.fullNameLabel);
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      setErrorMessage(t.emailLabel);
      return;
    }
    if (items.length === 0) {
      setErrorMessage(t.emptyHeading);
      return;
    }

    setSubmitting(true);
    try {
      let sizeProfileId: string | null = null;
      if (saveProfile) {
        const primaryItem = items[0];
        const profileRes = await fetch('/api/size-profiles', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: trimmedName,
            email: trimmedEmail,
            unit: primaryItem.unit,
            measurements: {
              width: primaryItem.width,
              length: primaryItem.length,
            },
          }),
        });
        const profileData = (await profileRes.json()) as {
          profile?: { id: string };
          error?: string;
        };
        if (!profileRes.ok || !profileData.profile) {
          throw new Error(profileData.error || 'Could not save measurement profile.');
        }
        sizeProfileId = profileData.profile.id;
      }

      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: {
            name: trimmedName,
            email: trimmedEmail,
          },
          items: items.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
            unit: item.unit,
            measurements: {
              width: item.width,
              length: item.length,
            },
          })),
          sizeProfileId,
          notes: notes.trim(),
        }),
      });

      const orderData = (await orderRes.json()) as {
        order?: OrderRecord;
        error?: string;
      };

      if (!orderRes.ok || !orderData.order) {
        throw new Error(orderData.error || 'Unable to submit your private order enquiry.');
      }

      trackEvent('enquiry_complete');
      onOrderRecorded?.(orderData.order, saveProfile, items[0]);
      setConfirmedOrder(orderData.order);
      onClearBag();
      setNotes('');
      setSaveProfile(false);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred. Your bag and form details have been preserved.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setConfirmedOrder(null);
    setErrorMessage(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0B0B0C]/65 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bag-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <aside className="rn-panel-3d w-full max-w-lg h-full border-l border-[#D6CBBA] flex flex-col">
        <div className="px-6 py-5 border-b border-[#D6CBBA] flex items-center justify-between gap-4">
          <div>
            <h2
              id="bag-drawer-title"
              className="font-display text-2xl font-normal text-[#141110]"
            >
              {confirmedOrder ? t.receivedTitle : t.selectionTitle}
            </h2>
            {!confirmedOrder && (
              <p className="text-xs text-[#5C5449] mt-0.5 tabular-nums">
                {items.length === 0
                  ? t.emptyCount
                  : `${totalCount} ${totalCount === 1 ? t.pieceSingle : t.piecePlural} · ${t.privateEnquiryTag}`}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close bag drawer"
            className="rn-btn-ivory-3d w-10 h-10 inline-flex items-center justify-center border border-[#D6CBBA] rounded-none text-[#141110] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141110]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {confirmedOrder ? (
            <div className="space-y-6">
              <div className="rn-surface-3d p-5 border border-[#D6CBBA] rounded-none">
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="w-5 h-5 text-[#9A7B4F] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#9A7B4F]">
                      {t.orderRefLabel}
                    </p>
                    <p className="mt-1 font-display text-2xl font-normal text-[#141210] tabular-nums">
                      {confirmedOrder.id}
                    </p>
                    <p className="mt-2 text-xs text-[#5F584D]">
                      {t.statusLabel}:{' '}
                      <span className="text-[#141210] font-medium">{t.statusReceived}</span> ·{' '}
                      <span className="tabular-nums">
                        {new Date(confirmedOrder.createdAt).toLocaleString(
                          DATE_LOCALES[lang] ?? 'en-GB',
                          {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          },
                        )}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[#5F584D]">
                {t.thankYouPrefix}{' '}
                <span className="text-[#141210] font-medium">
                  {confirmedOrder.customer.name}
                </span>
                . {t.thankYouMid}{' '}
                <span className="text-[#141210] font-medium">
                  {confirmedOrder.customer.email}
                </span>{' '}
                {t.thankYouSuffix}
              </p>

              <div className="border-t border-[#D7CDBC] pt-4 space-y-3">
                <h3 className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#5F584D]">
                  {t.recordedPieces}
                </h3>
                {confirmedOrder.items.map((item, idx) => (
                  <div
                    key={`${item.productId}-${idx}`}
                    className="flex items-start justify-between gap-4 py-2 border-b border-[#D7CDBC]/70 text-sm"
                  >
                    <div>
                      <p className="font-medium text-[#141210]">
                        {item.productName} × {item.quantity}
                      </p>
                      <p className="text-xs text-[#5F584D] tabular-nums mt-0.5">
                        {t.widthLabel} {item.measurements.width} {item.unit} · {t.lengthLabel}{' '}
                        {item.measurements.length} {item.unit}
                      </p>
                    </div>
                    <p className="tabular-nums text-[#141210] shrink-0">
                      {formatEUR(item.unitPrice * item.quantity)}
                    </p>
                  </div>
                ))}
                <div className="flex items-center justify-between pt-2 text-sm font-medium text-[#141210]">
                  <span>{t.estimatedTotal}</span>
                  <span className="tabular-nums">{formatEUR(confirmedOrder.subtotal)}</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const ref = confirmedOrder.id;
                    const em = confirmedOrder.customer.email;
                    handleClose();
                    onTrackOrder(ref, em);
                  }}
                  className="rn-btn-ivory-3d w-full py-3 px-6 border border-[#141110]/70 text-[#141110] text-[11px] font-medium uppercase tracking-[0.16em] rounded-none cursor-pointer min-h-[44px] inline-flex items-center justify-center gap-2"
                >
                  <PackageSearch className="w-3.5 h-3.5 text-[#6E2B38]" aria-hidden="true" />
                  <span>{t.trackThisOrder}</span>
                </button>

                <button
                  type="button"
                  onClick={handleClose}
                  className="rn-btn-noir-3d w-full py-3.5 px-6 text-[#F6F2EA] text-[11px] font-medium uppercase tracking-[0.18em] rounded-none border border-[#9E7E4B]/40 cursor-pointer min-h-[46px]"
                >
                  {t.returnToCollection}
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <p className="font-display text-2xl text-[#141210]">
                {t.emptyHeading}
              </p>
              <p className="mt-2 text-sm text-[#5F584D] max-w-xs">
                {t.emptyBody}
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-6 px-6 py-2.5 border border-[#141210] text-[11px] font-medium uppercase tracking-[0.16em] text-[#141210] rounded-none hover:bg-[#0F0E0D] hover:text-[#F7F3EB] transition-colors cursor-pointer min-h-[42px]"
              >
                {t.exploreCollection}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <ul className="divide-y divide-[#D7CDBC]">
                {items.map((item) => (
                  <li key={item.key} className="py-4 first:pt-0 flex gap-4">
                    <div className="w-20 h-20 bg-[#EFE8DA] rounded-none overflow-hidden shrink-0 border border-[#D7CDBC]">
                      <EditorialImage
                        src={item.product.image}
                        alt={item.product.name}
                        fallbackLabel={item.product.category}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-medium text-[#141210] leading-snug">
                          {item.product.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Remove ${item.product.name}`}
                          className="text-[#5F584D] hover:text-[#141210] p-1 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <p className="mt-1 text-xs text-[#5F584D] tabular-nums">
                        {t.widthLabel}: {item.width} {item.unit} · {t.lengthLabel}: {item.length}{' '}
                        {item.unit}
                      </p>

                      <div className="mt-3 flex items-center justify-between gap-4">
                        <div className="inline-flex items-center border border-[#D7CDBC] rounded-none bg-[#F7F3EB]">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, -1)}
                            aria-label={`Decrease quantity for ${item.product.name}`}
                            className="w-8 h-8 inline-flex items-center justify-center text-[#141210] hover:bg-[#EFE8DA] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" aria-hidden="true" />
                          </button>
                          <span className="px-2.5 text-xs tabular-nums text-[#141210]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, 1)}
                            aria-label={`Increase quantity for ${item.product.name}`}
                            className="w-8 h-8 inline-flex items-center justify-center text-[#141210] hover:bg-[#EFE8DA] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" aria-hidden="true" />
                          </button>
                        </div>

                        <span className="text-sm font-medium text-[#141210] tabular-nums">
                          {formatEUR(item.product.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="pt-4 border-t border-[#D7CDBC] flex items-center justify-between text-base font-medium text-[#141210]">
                <span>{t.subtotal}</span>
                <span className="tabular-nums">{formatEUR(subtotal)}</span>
              </div>

              <form
                onSubmit={handleSubmitEnquiry}
                noValidate
                className="pt-4 border-t border-[#D7CDBC] space-y-4"
              >
                <div>
                  <h3 className="font-display text-xl font-normal text-[#141210]">
                    {t.enquiryHeading}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5F584D]">
                    {t.enquiryNotice}
                  </p>
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="p-3 bg-red-50 border border-red-200 rounded-none flex items-start gap-2 text-xs text-red-900"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="enquiry-name"
                    className="block text-xs font-medium text-[#141210] mb-1.5"
                  >
                    {t.fullNameLabel}
                  </label>
                  <input
                    id="enquiry-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.fullNamePlaceholder}
                    className="w-full px-3 py-2.5 text-sm bg-[#F7F3EB] border border-[#D7CDBC] rounded-none text-[#141210] placeholder:text-[#5F584D]/70 focus:outline-none focus:ring-2 focus:ring-[#9A7B4F]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enquiry-email"
                    className="block text-xs font-medium text-[#141210] mb-1.5"
                  >
                    {t.emailLabel}
                  </label>
                  <input
                    id="enquiry-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.emailPlaceholder}
                    className="w-full px-3 py-2.5 text-sm bg-[#F7F3EB] border border-[#D7CDBC] rounded-none text-[#141210] placeholder:text-[#5F584D]/70 focus:outline-none focus:ring-2 focus:ring-[#9A7B4F]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enquiry-notes"
                    className="block text-xs font-medium text-[#141210] mb-1.5"
                  >
                    {t.notesLabel}
                  </label>
                  <textarea
                    id="enquiry-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={t.notesPlaceholder}
                    className="w-full px-3 py-2 text-sm bg-[#F7F3EB] border border-[#D7CDBC] rounded-none text-[#141210] placeholder:text-[#5F584D]/70 focus:outline-none focus:ring-2 focus:ring-[#9A7B4F]"
                  />
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#5F584D] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={saveProfile}
                    onChange={(e) => setSaveProfile(e.target.checked)}
                    className="mt-0.5 border-[#D7CDBC] text-[#0F0E0D] focus:ring-[#9A7B4F]"
                  />
                  <span>{t.saveProfileLabel}</span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="rn-btn-noir-3d w-full py-3.5 px-6 text-[#F6F2EA] text-[11px] font-medium uppercase tracking-[0.18em] rounded-none border border-[#9E7E4B]/40 disabled:opacity-60 min-h-[46px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0B0C]"
                >
                  {submitting ? t.submitting : t.submitEnquiry}
                </button>
              </form>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
