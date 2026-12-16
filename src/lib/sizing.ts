export type MeasurementUnit = 'cm' | 'in';

export interface MeasurementLimits {
  widthMin: number;
  widthMax: number;
  lengthMin: number;
  lengthMax: number;
}

export const MEASUREMENT_LIMITS: Record<MeasurementUnit, MeasurementLimits> = {
  cm: {
    widthMin: 25,
    widthMax: 100,
    lengthMin: 35,
    lengthMax: 170,
  },
  in: {
    widthMin: 10,
    widthMax: 40,
    lengthMin: 14,
    lengthMax: 67,
  },
};

export interface ProductMeasurementGuidance {
  widthLabel: string;
  lengthLabel: string;
  note: string;
}

export interface Product {
  id: string;
  name: string;
  category: 'Outerwear' | 'Tailoring' | 'Shirting' | 'Trousers';
  price: number;
  currency: 'EUR';
  description: string;
  fabric: string;
  image: string;
  measurementGuidance: ProductMeasurementGuidance;
  active: boolean;
}

export interface GarmentMeasurements {
  width: number;
  length: number;
}

export interface SizeProfile {
  id: string;
  name: string;
  email: string;
  unit: MeasurementUnit;
  measurements: GarmentMeasurements;
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  unitPrice: number;
  currency: 'EUR';
  quantity: number;
  unit: MeasurementUnit;
  measurements: GarmentMeasurements;
}

export type OrderStatus =
  | 'enquiry_received'
  | 'fit_confirmed'
  | 'in_production'
  | 'completed'
  | 'cancelled';

export type RefundStatus =
  | 'none'
  | 'requested'
  | 'approved'
  | 'declined'
  | 'refunded';

export interface RefundRequest {
  status: RefundStatus;
  reason: string;
  requestedAt: string;
  reviewedAt?: string;
}

export interface OrderRecord {
  id: string;
  customer: {
    name: string;
    email: string;
  };
  items: OrderItem[];
  subtotal: number;
  currency: 'EUR';
  sizeProfileId: string | null;
  notes: string;
  staffNotes?: string;
  status: OrderStatus;
  refundRequest?: RefundRequest;
  createdAt: string;
}

export interface PublicTrackedOrder {
  id: string;
  customerName: string;
  items: OrderItem[];
  subtotal: number;
  currency: 'EUR';
  notes: string;
  status: OrderStatus;
  refundRequest?: RefundRequest;
  createdAt: string;
}

export interface MeasurementValidationResult {
  valid: boolean;
  numericValue?: number;
  error?: string;
}

export function isValidUnit(unit: unknown): unit is MeasurementUnit {
  return unit === 'cm' || unit === 'in';
}

export function validateMeasurementValue(
  rawValue: unknown,
  unit: MeasurementUnit,
  dimension: 'width' | 'length',
  limitsOverride?: Record<MeasurementUnit, MeasurementLimits>,
): MeasurementValidationResult {
  const limits = (limitsOverride ?? MEASUREMENT_LIMITS)[unit];
  const label = dimension === 'width' ? 'Garment width' : 'Garment length';

  if (rawValue === null || rawValue === undefined || String(rawValue).trim() === '') {
    return { valid: false, error: `${label} is required.` };
  }

  const parsed = typeof rawValue === 'number' ? rawValue : Number(String(rawValue).trim());
  if (!Number.isFinite(parsed)) {
    return { valid: false, error: `${label} must be a valid number.` };
  }

  if (parsed <= 0) {
    return { valid: false, error: `${label} must be greater than zero.` };
  }

  const min = dimension === 'width' ? limits.widthMin : limits.lengthMin;
  const max = dimension === 'width' ? limits.widthMax : limits.lengthMax;

  if (parsed < min || parsed > max) {
    return {
      valid: false,
      error: `${label} in ${unit} must be between ${min} and ${max} ${unit}.`,
    };
  }

  const rounded = Math.round(parsed * 100) / 100;
  return { valid: true, numericValue: rounded };
}

export function isValidEmail(email: unknown): email is string {
  if (typeof email !== 'string') return false;
  const trimmed = email.trim();
  if (trimmed.length < 5 || trimmed.length > 200) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function formatEUR(amount: number): string {
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(amount);
}
