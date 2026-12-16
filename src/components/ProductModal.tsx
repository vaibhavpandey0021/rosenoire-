import { AlertCircle, Check, Ruler, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { trackEvent } from '../lib/analytics.ts';
import type { SavedClientMeasurement } from '../lib/firebase.ts';
import type { StorefrontCopy } from '../lib/i18n.ts';
import {
  MEASUREMENT_LIMITS,
  formatEUR,
  validateMeasurementValue,
} from '../lib/sizing.ts';
import type {
  MeasurementLimits,
  MeasurementUnit,
  Product,
} from '../lib/sizing.ts';
import { EditorialImage } from './EditorialImage.tsx';

export interface AddToBagPayload {
  product: Product;
  unit: MeasurementUnit;
  width: number;
  length: number;
}

interface ProductModalProps {
  product: Product | null;
  limits: Record<MeasurementUnit, MeasurementLimits>;
  copy: StorefrontCopy;
  savedMeasurements?: SavedClientMeasurement[];
  onClose: () => void;
  onAddToBag: (item: AddToBagPayload) => void;
}

export function ProductModal({
  product,
  limits,
  copy,
  savedMeasurements = [],
  onClose,
  onAddToBag,
}: ProductModalProps) {
  const [unit, setUnit] = useState<MeasurementUnit>('cm');
  const [widthInput, setWidthInput] = useState('');
  const [lengthInput, setLengthInput] = useState('');
  const [widthError, setWidthError] = useState<string | null>(null);
  const [lengthError, setLengthError] = useState<string | null>(null);
  const [formStarted, setFormStarted] = useState(false);
  const [addedBanner, setAddedBanner] = useState(false);

  const widthRef = useRef<HTMLInputElement>(null);
  const activeLimits = limits[unit] ?? MEASUREMENT_LIMITS[unit];

  useEffect(() => {
    if (!product) return;
    setUnit('cm');
    setWidthInput('');
    setLengthInput('');
    setWidthError(null);
    setLengthError(null);
    setFormStarted(false);
    setAddedBanner(false);
    trackEvent('quick_view_open', { productId: product.id });
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const t = copy.modal;

  const handleUnitChange = (nextUnit: MeasurementUnit) => {
    setUnit(nextUnit);
    setAddedBanner(false);
    const nextLimits = limits;
    if (widthInput.trim() !== '') {
      const checkW = validateMeasurementValue(widthInput, nextUnit, 'width', nextLimits);
      setWidthError(checkW.valid ? null : checkW.error ?? null);
    } else {
      setWidthError(null);
    }
    if (lengthInput.trim() !== '') {
      const checkL = validateMeasurementValue(lengthInput, nextUnit, 'length', nextLimits);
      setLengthError(checkL.valid ? null : checkL.error ?? null);
    } else {
      setLengthError(null);
    }
  };

  const handleFirstInteraction = () => {
    if (!formStarted) {
      setFormStarted(true);
      trackEvent('size_form_start', { productId: product.id, unit });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAddedBanner(false);

    const widthCheck = validateMeasurementValue(widthInput, unit, 'width', limits);
    const lengthCheck = validateMeasurementValue(lengthInput, unit, 'length', limits);

    setWidthError(widthCheck.valid ? null : widthCheck.error ?? 'Invalid width.');
    setLengthError(lengthCheck.valid ? null : lengthCheck.error ?? 'Invalid length.');

    if (
      !widthCheck.valid ||
      !lengthCheck.valid ||
      widthCheck.numericValue === undefined ||
      lengthCheck.numericValue === undefined
    ) {
      trackEvent('validation_error', { productId: product.id, unit });
      if (!widthCheck.valid) {
        widthRef.current?.focus();
      }
      return;
    }

    trackEvent('add_to_bag', { productId: product.id, unit });
    onAddToBag({
      product,
      unit,
      width: widthCheck.numericValue,
      length: lengthCheck.numericValue,
    });
    setAddedBanner(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0B0B0C]/70 backdrop-blur-[3px] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="rn-panel-3d relative w-full max-w-4xl border border-[#D6CBBA] rounded-none overflow-hidden my-auto max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="rn-btn-ivory-3d absolute top-4 right-4 z-10 w-10 h-10 inline-flex items-center justify-center border border-[#D6CBBA] text-[#141110] rounded-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141110]"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left column: studio photograph */}
          <div className="lg:col-span-6 bg-gradient-to-br from-[#F4EFE4] to-[#E9E0CE] aspect-[3/4] lg:aspect-auto lg:min-h-[560px] flex items-center justify-center border-b lg:border-b-0 lg:border-r border-[#D6CBBA] shadow-[inset_0_1px_14px_rgba(11,11,12,0.08)]">
            <EditorialImage
              src={product.image}
              alt={product.name}
              loading="eager"
              fallbackLabel={product.name}
              className="w-full h-full object-contain"
            />
          </div>

          {/* Right column: contiguous purchase & custom sizing module */}
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#5C5449] pr-10">
                <span className="text-[#6E2B38] font-medium">
                  {copy.collection.categories[product.category] ?? product.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>{product.fabric}</span>
              </div>

              <h2
                id="product-modal-title"
                className="mt-2.5 font-display text-2xl sm:text-3xl font-normal text-[#141110] text-balance leading-tight"
              >
                {product.name}
              </h2>

              <p className="mt-2.5 text-lg font-medium text-[#141110] tabular-nums">
                {formatEUR(product.price)}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-[#5C5449]">
                {product.description}
              </p>

              {/* Garment measurement guidance box */}
              <div className="rn-surface-3d mt-5 p-4 border border-[#D6CBBA] rounded-none">
                <div className="flex items-center gap-2 text-xs font-medium text-[#141110]">
                  <Ruler className="w-3.5 h-3.5 text-[#6E2B38]" aria-hidden="true" />
                  <span>{t.dimensionsTitle}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5C5449]">
                  {product.measurementGuidance.note}
                </p>
                <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#141110]">
                  <div>
                    <span className="text-[#5C5449]">{t.widthShort}: </span>
                    <span>{product.measurementGuidance.widthLabel}</span>
                  </div>
                  <div>
                    <span className="text-[#5C5449]">{t.lengthShort}: </span>
                    <span>{product.measurementGuidance.lengthLabel}</span>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                {savedMeasurements.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#6E2B38] font-medium">
                      {copy.accountModal.measurementsHeading}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {savedMeasurements.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setUnit(m.unit);
                            setWidthInput(String(m.width));
                            setLengthInput(String(m.length));
                            setWidthError(null);
                            setLengthError(null);
                            setAddedBanner(false);
                          }}
                          className="rn-btn-ivory-3d px-3 py-1.5 border border-[#D6CBBA] text-[11px] text-[#141110] hover:border-[#9E7E4B] cursor-pointer"
                        >
                          {m.label} ({m.width}×{m.length} {m.unit})
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Unit switcher */}
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-medium text-[#141110]">
                    {t.unitLabel}
                  </span>
                  <div
                    role="group"
                    aria-label={t.unitLabel}
                    className="rn-surface-3d inline-flex p-1 border border-[#D6CBBA] rounded-none"
                  >
                    {(['cm', 'in'] as const).map((option) => (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={unit === option}
                        onClick={() => handleUnitChange(option)}
                        className={`px-3.5 py-1.5 text-xs font-medium rounded-none transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#141110] ${
                          unit === option
                            ? 'rn-btn-noir-3d text-[#F6F2EA] border border-[#9E7E4B]/40'
                            : 'text-[#5C5449] hover:text-[#141110]'
                        }`}
                      >
                        {option === 'cm' ? t.cmOption : t.inOption}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Width and Length inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="garment-width-input"
                      className="block text-xs font-medium text-[#141210] mb-1.5"
                    >
                      {t.garmentWidth} ({unit})
                    </label>
                    <input
                      ref={widthRef}
                      id="garment-width-input"
                      name="width"
                      type="text"
                      inputMode="decimal"
                      value={widthInput}
                      onFocus={handleFirstInteraction}
                      onChange={(e) => {
                        setWidthInput(e.target.value);
                        if (widthError) setWidthError(null);
                        setAddedBanner(false);
                      }}
                      placeholder={`${activeLimits.widthMin}–${activeLimits.widthMax} ${unit}`}
                      aria-invalid={Boolean(widthError)}
                      aria-describedby={widthError ? 'width-error-msg' : 'width-help-msg'}
                      className={`w-full px-3 py-2.5 text-sm tabular-nums bg-[#F7F3EB] border rounded-none text-[#141210] placeholder:text-[#5F584D]/70 focus:outline-none focus:ring-2 focus:ring-[#9A7B4F] ${
                        widthError ? 'border-red-700' : 'border-[#D7CDBC]'
                      }`}
                    />
                    {widthError ? (
                      <p
                        id="width-error-msg"
                        role="alert"
                        className="mt-1.5 flex items-start gap-1.5 text-xs text-red-800"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{widthError}</span>
                      </p>
                    ) : (
                      <p id="width-help-msg" className="mt-1.5 text-[11px] text-[#5F584D] tabular-nums">
                        {t.acceptedRange}: {activeLimits.widthMin}–{activeLimits.widthMax} {unit}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="garment-length-input"
                      className="block text-xs font-medium text-[#141210] mb-1.5"
                    >
                      {t.garmentLength} ({unit})
                    </label>
                    <input
                      id="garment-length-input"
                      name="length"
                      type="text"
                      inputMode="decimal"
                      value={lengthInput}
                      onFocus={handleFirstInteraction}
                      onChange={(e) => {
                        setLengthInput(e.target.value);
                        if (lengthError) setLengthError(null);
                        setAddedBanner(false);
                      }}
                      placeholder={`${activeLimits.lengthMin}–${activeLimits.lengthMax} ${unit}`}
                      aria-invalid={Boolean(lengthError)}
                      aria-describedby={lengthError ? 'length-error-msg' : 'length-help-msg'}
                      className={`w-full px-3 py-2.5 text-sm tabular-nums bg-[#F7F3EB] border rounded-none text-[#141210] placeholder:text-[#5F584D]/70 focus:outline-none focus:ring-2 focus:ring-[#9A7B4F] ${
                        lengthError ? 'border-red-700' : 'border-[#D7CDBC]'
                      }`}
                    />
                    {lengthError ? (
                      <p
                        id="length-error-msg"
                        role="alert"
                        className="mt-1.5 flex items-start gap-1.5 text-xs text-red-800"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{lengthError}</span>
                      </p>
                    ) : (
                      <p id="length-help-msg" className="mt-1.5 text-[11px] text-[#5F584D] tabular-nums">
                        {t.acceptedRange}: {activeLimits.lengthMin}–{activeLimits.lengthMax} {unit}
                      </p>
                    )}
                  </div>
                </div>

                <p className="text-[11px] leading-relaxed text-[#5F584D]">
                  {t.tailorNote}
                </p>

                {addedBanner && (
                  <div
                    role="status"
                    className="flex items-center gap-2 p-3 bg-[#EFE8DA] border border-[#9A7B4F]/50 rounded-none text-xs text-[#141210]"
                  >
                    <Check className="w-4 h-4 text-[#9A7B4F] shrink-0" aria-hidden="true" />
                    <span>{t.addedSuccess}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="rn-btn-noir-3d w-full py-3.5 px-6 text-[#F6F2EA] text-[11px] font-medium tracking-[0.18em] uppercase rounded-none border border-[#9E7E4B]/40 min-h-[46px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0B0C]"
                >
                  {t.addToBag}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
