import type { User } from 'firebase/auth';
import {
  AlertCircle,
  LogIn,
  LogOut,
  PackageSearch,
  Plus,
  RotateCcw,
  Ruler,
  Trash2,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  deleteClientMeasurement,
  saveClientMeasurement,
  signInWithGoogle,
  signOutClient,
} from '../lib/firebase.ts';
import type {
  SavedClientEnquiry,
  SavedClientMeasurement,
} from '../lib/firebase.ts';
import type { LanguageCode, StorefrontCopy } from '../lib/i18n.ts';
import {
  MEASUREMENT_LIMITS,
  formatEUR,
  validateMeasurementValue,
} from '../lib/sizing.ts';
import type { MeasurementLimits, MeasurementUnit } from '../lib/sizing.ts';

interface AccountModalProps {
  open: boolean;
  user: User | null;
  authReady: boolean;
  measurements: SavedClientMeasurement[];
  enquiries: SavedClientEnquiry[];
  limits: Record<MeasurementUnit, MeasurementLimits>;
  lang: LanguageCode;
  copy: StorefrontCopy;
  onClose: () => void;
  onMeasurementsChanged: (next: SavedClientMeasurement[]) => void;
  onTrackEnquiry: (mode: 'track' | 'refund', reference: string, email: string) => void;
}

const DATE_LOCALES: Record<LanguageCode, string> = {
  en: 'en-GB',
  fr: 'fr-FR',
  it: 'it-IT',
  es: 'es-ES',
  ja: 'ja-JP',
  zh: 'zh-CN',
};

export function AccountModal({
  open,
  user,
  authReady,
  measurements,
  enquiries,
  limits,
  lang,
  copy,
  onClose,
  onMeasurementsChanged,
  onTrackEnquiry,
}: AccountModalProps) {
  const [authBusy, setAuthBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fitLabel, setFitLabel] = useState('');
  const [fitUnit, setFitUnit] = useState<MeasurementUnit>('cm');
  const [fitWidth, setFitWidth] = useState('');
  const [fitLength, setFitLength] = useState('');
  const [savingFit, setSavingFit] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMessage(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const t = copy.accountModal;
  const activeLimits = limits[fitUnit] ?? MEASUREMENT_LIMITS[fitUnit];
  const locale = DATE_LOCALES[lang] ?? 'en-GB';

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setAuthBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to complete sign-in.';
      if (msg.includes('popup-closed-by-user')) {
        setErrorMessage('Sign-in popup was closed before completing.');
      } else if (msg.includes('popup-blocked')) {
        setErrorMessage('Your browser blocked the sign-in popup. Please allow popups for this site.');
      } else if (msg.includes('unauthorized-domain')) {
        setErrorMessage(
          'This domain must be added under Firebase Console -> Authentication -> Settings -> Authorized domains.',
        );
      } else {
        setErrorMessage(msg);
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setErrorMessage(null);
    setAuthBusy(true);
    try {
      await signOutClient();
      onClose();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to sign out right now.',
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveMeasurement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setErrorMessage(null);

    const trimmedLabel = fitLabel.trim();
    if (!trimmedLabel || trimmedLabel.length > 80) {
      setErrorMessage('Please enter a measurement label (1–80 characters).');
      return;
    }

    const wCheck = validateMeasurementValue(fitWidth, fitUnit, 'width', limits);
    if (!wCheck.valid || wCheck.numericValue === undefined) {
      setErrorMessage(wCheck.error || 'Invalid width measurement.');
      return;
    }

    const lCheck = validateMeasurementValue(fitLength, fitUnit, 'length', limits);
    if (!lCheck.valid || lCheck.numericValue === undefined) {
      setErrorMessage(lCheck.error || 'Invalid length measurement.');
      return;
    }

    setSavingFit(true);
    try {
      const saved = await saveClientMeasurement(user.uid, {
        label: trimmedLabel,
        unit: fitUnit,
        width: wCheck.numericValue,
        length: lCheck.numericValue,
      });
      onMeasurementsChanged([saved, ...measurements]);
      setFitLabel('');
      setFitWidth('');
      setFitLength('');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to save measurement.',
      );
    } finally {
      setSavingFit(false);
    }
  };

  const handleDeleteMeasurement = async (id: string) => {
    if (!user) return;
    setErrorMessage(null);
    setDeletingId(id);
    try {
      await deleteClientMeasurement(user.uid, id);
      onMeasurementsChanged(measurements.filter((item) => item.id !== id));
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to remove measurement.',
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0B0B0C]/70 backdrop-blur-[3px] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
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
              id="account-modal-title"
              className="mt-1.5 font-display text-2xl sm:text-3xl font-normal text-[#141110]"
            >
              {user ? t.profileTitle : t.signInTitle}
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
          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-900"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          {!authReady ? (
            <div className="py-12 text-center text-sm text-[#5C5449]">
              Loading client salon…
            </div>
          ) : !user ? (
            <div className="rn-surface-3d p-6 sm:p-8 border border-[#D6CBBA] space-y-6 text-center">
              <div className="w-12 h-12 mx-auto border border-[#9E7E4B]/50 bg-[#0B0B0C] text-[#C9A96E] flex items-center justify-center">
                <UserIcon className="w-5 h-5" aria-hidden="true" />
              </div>

              <div className="space-y-2 max-w-md mx-auto">
                <h3 className="font-display text-2xl text-[#141110]">
                  {t.signInTitle}
                </h3>
                <p className="text-sm leading-relaxed text-[#5C5449]">
                  {t.signInBody}
                </p>
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={authBusy}
                className="rn-btn-noir-3d inline-flex items-center justify-center gap-3 px-8 py-3.5 text-[#F6F2EA] text-[11px] font-medium uppercase tracking-[0.18em] border border-[#9E7E4B]/45 cursor-pointer min-h-[46px] disabled:opacity-60"
              >
                <LogIn className="w-4 h-4 text-[#C9A96E]" aria-hidden="true" />
                <span>{authBusy ? t.signingIn : t.continueGoogle}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Signed-in Client Card */}
              <div className="rn-surface-3d p-5 border border-[#D6CBBA] flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'Client profile'}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 object-cover border border-[#9E7E4B]/50 shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 bg-[#0B0B0C] text-[#C9A96E] border border-[#9E7E4B]/50 flex items-center justify-center font-display text-lg shrink-0">
                      {(user.displayName || user.email || 'R').slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-display text-xl text-[#141110] truncate">
                      {user.displayName || 'ROSENOIRE Client'}
                    </p>
                    <p className="text-xs text-[#5C5449] truncate">
                      {user.email}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={authBusy}
                  className="rn-btn-ivory-3d inline-flex items-center gap-2 px-4 py-2 border border-[#D6CBBA] text-[11px] font-medium uppercase tracking-[0.14em] text-[#4B1E26] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.signOut}</span>
                </button>
              </div>

              {/* Saved Measurements */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Ruler className="w-3.5 h-3.5 text-[#6E2B38]" aria-hidden="true" />
                  <h3 className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#141110]">
                    {t.measurementsHeading}
                  </h3>
                </div>

                {measurements.length === 0 ? (
                  <p className="text-xs text-[#5C5449] py-2">{t.noMeasurements}</p>
                ) : (
                  <ul className="space-y-2">
                    {measurements.map((m) => (
                      <li
                        key={m.id}
                        className="rn-surface-3d px-4 py-3 border border-[#D6CBBA] flex items-center justify-between gap-4"
                      >
                        <div>
                          <p className="text-sm font-medium text-[#141110]">
                            {m.label}
                          </p>
                          <p className="text-xs text-[#5C5449] tabular-nums mt-0.5">
                            {copy.bag.widthLabel}: {m.width} {m.unit} · {copy.bag.lengthLabel}:{' '}
                            {m.length} {m.unit}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleDeleteMeasurement(m.id)}
                          disabled={deletingId === m.id}
                          aria-label={`Remove ${m.label}`}
                          className="text-[#5C5449] hover:text-[#6E2B38] p-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <form
                  onSubmit={handleSaveMeasurement}
                  noValidate
                  className="rn-surface-3d p-4 border border-[#D6CBBA] space-y-3"
                >
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#5C5449]">
                    {t.addMeasurementTitle}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <input
                      type="text"
                      value={fitLabel}
                      onChange={(e) => setFitLabel(e.target.value)}
                      placeholder={t.fitLabelPlaceholder}
                      className="sm:col-span-2 px-3 py-2 text-xs bg-[#F6F2EA] border border-[#D6CBBA] text-[#141110] focus:outline-none focus:ring-2 focus:ring-[#9E7E4B]"
                    />
                    <select
                      value={fitUnit}
                      onChange={(e) => setFitUnit(e.target.value as MeasurementUnit)}
                      aria-label={copy.modal.unitLabel}
                      className="px-3 py-2 text-xs bg-[#F6F2EA] border border-[#D6CBBA] text-[#141110] focus:outline-none focus:ring-2 focus:ring-[#9E7E4B]"
                    >
                      <option value="cm">{copy.modal.cmOption}</option>
                      <option value="in">{copy.modal.inOption}</option>
                    </select>
                    <button
                      type="submit"
                      disabled={savingFit}
                      className="rn-btn-noir-3d inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F6F2EA] border border-[#9E7E4B]/40 cursor-pointer disabled:opacity-60"
                    >
                      <Plus className="w-3.5 h-3.5 text-[#C9A96E]" aria-hidden="true" />
                      <span>{savingFit ? t.saving : t.saveMeasurement}</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={fitWidth}
                      onChange={(e) => setFitWidth(e.target.value)}
                      placeholder={`${copy.modal.garmentWidth} (${activeLimits.widthMin}–${activeLimits.widthMax} ${fitUnit})`}
                      className="px-3 py-2 text-xs tabular-nums bg-[#F6F2EA] border border-[#D6CBBA] text-[#141110] focus:outline-none focus:ring-2 focus:ring-[#9E7E4B]"
                    />
                    <input
                      type="text"
                      inputMode="decimal"
                      value={fitLength}
                      onChange={(e) => setFitLength(e.target.value)}
                      placeholder={`${copy.modal.garmentLength} (${activeLimits.lengthMin}–${activeLimits.lengthMax} ${fitUnit})`}
                      className="px-3 py-2 text-xs tabular-nums bg-[#F6F2EA] border border-[#D6CBBA] text-[#141110] focus:outline-none focus:ring-2 focus:ring-[#9E7E4B]"
                    />
                  </div>
                </form>
              </div>

              {/* Client Private Enquiries History */}
              <div className="space-y-3 pt-2 border-t border-[#D6CBBA]">
                <div className="flex items-center gap-2">
                  <PackageSearch className="w-3.5 h-3.5 text-[#6E2B38]" aria-hidden="true" />
                  <h3 className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#141110]">
                    {t.enquiriesHeading}
                  </h3>
                </div>

                {enquiries.length === 0 ? (
                  <p className="text-xs text-[#5C5449] py-2">{t.noEnquiries}</p>
                ) : (
                  <ul className="space-y-2.5">
                    {enquiries.map((enq) => (
                      <li
                        key={enq.id}
                        className="rn-surface-3d p-4 border border-[#D6CBBA] flex flex-wrap items-center justify-between gap-4"
                      >
                        <div>
                          <p className="font-display text-lg text-[#141110] tabular-nums">
                            {enq.reference}
                          </p>
                          <p className="text-xs text-[#5C5449] tabular-nums">
                            {enq.createdAtMs > 0
                              ? new Date(enq.createdAtMs).toLocaleDateString(locale, {
                                  dateStyle: 'medium',
                                })
                              : ''}{' '}
                            · {enq.itemCount}{' '}
                            {enq.itemCount === 1 ? copy.bag.pieceSingle : copy.bag.piecePlural}{' '}
                            · {formatEUR(enq.subtotal)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onTrackEnquiry('track', enq.reference, enq.customerEmail);
                            }}
                            className="rn-btn-ivory-3d inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D6CBBA] text-[10px] font-medium uppercase tracking-[0.14em] text-[#141110] cursor-pointer"
                          >
                            <PackageSearch className="w-3 h-3 text-[#9E7E4B]" aria-hidden="true" />
                            <span>{t.trackBtn}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onTrackEnquiry('refund', enq.reference, enq.customerEmail);
                            }}
                            className="rn-btn-ivory-3d inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D6CBBA] text-[10px] font-medium uppercase tracking-[0.14em] text-[#6E2B38] cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" aria-hidden="true" />
                            <span>{t.refundBtn}</span>
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
