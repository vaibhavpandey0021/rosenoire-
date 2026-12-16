import {
  AlertCircle,
  ArrowLeft,
  Check,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { formatEUR } from '../lib/sizing.ts';
import type {
  OrderRecord,
  OrderStatus,
  Product,
  RefundStatus,
  SizeProfile,
} from '../lib/sizing.ts';

interface AdminConsoleProps {
  onNavigateHome: () => void;
}

type AuthSource = 'env' | 'claimed' | 'unclaimed';
type AdminTab = 'enquiries' | 'catalogue' | 'profiles';

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  enquiry_received: 'Enquiry Received',
  fit_confirmed: 'Fit Confirmed',
  in_production: 'In Production',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const REFUND_STATUS_LABELS: Record<RefundStatus, string> = {
  none: 'None',
  requested: 'Requested',
  approved: 'Approved',
  declined: 'Declined',
  refunded: 'Refunded',
};

export function AdminConsole({ onNavigateHome }: AdminConsoleProps) {
  const [statusLoading, setStatusLoading] = useState(true);
  const [authSource, setAuthSource] = useState<AuthSource>('unclaimed');
  const [token, setToken] = useState<string | null>(null);

  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('enquiries');
  const [overviewLoading, setOverviewLoading] = useState(false);
  const [overviewError, setOverviewError] = useState<string | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [profiles, setProfiles] = useState<SizeProfile[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [draftStaffNotes, setDraftStaffNotes] = useState<Record<string, string>>({});
  const [draftPrices, setDraftPrices] = useState<Record<string, string>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<Product['category']>('Tailoring');
  const [newPrice, setNewPrice] = useState('');
  const [newFabric, setNewFabric] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newImage, setNewImage] = useState('');
  const [newWidthLabel, setNewWidthLabel] = useState('');
  const [newLengthLabel, setNewLengthLabel] = useState('');
  const [addFormError, setAddFormError] = useState<string | null>(null);

  const loadAuthStatus = useCallback(async () => {
    setStatusLoading(true);
    try {
      const res = await fetch('/api/admin/status');
      const data = (await res.json()) as { source?: AuthSource };
      if (data.source) {
        setAuthSource(data.source);
      }
    } catch {
      setAuthError('Unable to check atelier admin status.');
    } finally {
      setStatusLoading(false);
    }
  }, []);

  const loadOverview = useCallback(async (authToken: string) => {
    setOverviewLoading(true);
    setOverviewError(null);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        setToken(null);
        setAuthError('Your staff session expired. Please sign in again.');
        return;
      }
      const data = (await res.json()) as {
        orders?: OrderRecord[];
        sizeProfiles?: SizeProfile[];
        products?: Product[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Unable to load atelier records.');
      }

      const loadedOrders = Array.isArray(data.orders) ? data.orders : [];
      const loadedProducts = Array.isArray(data.products) ? data.products : [];

      setOrders(loadedOrders);
      setProfiles(Array.isArray(data.sizeProfiles) ? data.sizeProfiles : []);
      setProducts(loadedProducts);

      const notesMap: Record<string, string> = {};
      for (const ord of loadedOrders) {
        notesMap[ord.id] = ord.staffNotes ?? '';
      }
      setDraftStaffNotes(notesMap);

      const priceMap: Record<string, string> = {};
      for (const prod of loadedProducts) {
        priceMap[prod.id] = String(prod.price);
      }
      setDraftPrices(priceMap);
    } catch (err) {
      setOverviewError(
        err instanceof Error ? err.message : 'Unable to load atelier overview.',
      );
    } finally {
      setOverviewLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAuthStatus();
  }, [loadAuthStatus]);

  useEffect(() => {
    if (token) {
      void loadOverview(token);
    }
  }, [token, loadOverview]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const handleClaimSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passcode.trim().length < 8) {
      setAuthError('Passcode must be at least 8 characters long.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError('Passcodes do not match.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Unable to claim admin passcode.');
      }
      setAuthSource('claimed');
      setToken(data.token);
      setPasscode('');
      setConfirmPasscode('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!passcode.trim()) {
      setAuthError('Enter your atelier staff passcode.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Sign-in failed.');
      }
      setToken(data.token);
      setPasscode('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleUpdateOrder = async (
    orderId: string,
    payload: { status?: OrderStatus; refundStatus?: RefundStatus; staffNotes?: string },
  ) => {
    if (!token) return;
    setSavingId(orderId);
    setOverviewError(null);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        setToken(null);
        return;
      }
      const data = (await res.json()) as { order?: OrderRecord; error?: string };
      if (!res.ok || !data.order) {
        throw new Error(data.error || 'Unable to update order.');
      }
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order! : o)));
      showToast(`Saved ${orderId}`);
    } catch (err) {
      setOverviewError(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setSavingId(null);
    }
  };

  const handleUpdateProduct = async (
    productId: string,
    payload: { price?: number; active?: boolean },
  ) => {
    if (!token) return;
    setSavingId(productId);
    setOverviewError(null);
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(productId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        setToken(null);
        return;
      }
      const data = (await res.json()) as { product?: Product; error?: string };
      if (!res.ok || !data.product) {
        throw new Error(data.error || 'Unable to update product.');
      }
      setProducts((prev) => prev.map((p) => (p.id === productId ? data.product! : p)));
      showToast(`Updated ${data.product.name}`);
    } catch (err) {
      setOverviewError(err instanceof Error ? err.message : 'Product update failed.');
    } finally {
      setSavingId(null);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setAddFormError(null);

    const parsedPrice = Number(newPrice);
    if (!newName.trim()) {
      setAddFormError('Product name is required.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setAddFormError('Enter a valid positive EUR price.');
      return;
    }
    if (!newFabric.trim()) {
      setAddFormError('Fabric details are required.');
      return;
    }
    if (!newDescription.trim()) {
      setAddFormError('Description is required.');
      return;
    }

    setSavingId('new-product');
    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newName.trim(),
          category: newCategory,
          price: Math.round(parsedPrice),
          fabric: newFabric.trim(),
          description: newDescription.trim(),
          image: newImage.trim(),
          measurementGuidance: {
            widthLabel: newWidthLabel.trim(),
            lengthLabel: newLengthLabel.trim(),
          },
          active: true,
        }),
      });
      if (res.status === 401) {
        setToken(null);
        return;
      }
      const data = (await res.json()) as { product?: Product; error?: string };
      if (!res.ok || !data.product) {
        throw new Error(data.error || 'Unable to add product.');
      }

      const created = data.product;
      setProducts((prev) => [...prev, created]);
      setDraftPrices((prev) => ({ ...prev, [created.id]: String(created.price) }));
      setNewName('');
      setNewCategory('Tailoring');
      setNewPrice('');
      setNewFabric('');
      setNewDescription('');
      setNewImage('');
      setNewWidthLabel('');
      setNewLengthLabel('');
      setShowAddForm(false);
      showToast(`Added ${created.name}`);
    } catch (err) {
      setAddFormError(err instanceof Error ? err.message : 'Unable to add product.');
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (!token) return;
    setSavingId(product.id);
    setOverviewError(null);
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.status === 401) {
        setToken(null);
        return;
      }
      const data = (await res.json()) as { deletedId?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Unable to remove product.');
      }
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      setConfirmDeleteId(null);
      showToast(`Removed ${product.name}`);
    } catch (err) {
      setOverviewError(err instanceof Error ? err.message : 'Unable to remove product.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#1A1918] flex flex-col">
      <header className="border-b border-[#E2DCD2] bg-[#FAF8F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          <span className="font-display text-2xl font-medium tracking-[0.16em] text-[#1A1918] whitespace-nowrap shrink-0">
            ROSENOIRE
          </span>

          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6A655E] hover:text-[#1A1918] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Storefront</span>
            </button>

            {token && (
              <button
                type="button"
                onClick={() => setToken(null)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#E2DCD2] text-xs font-medium text-[#1A1918] rounded-sm hover:bg-[#F3EFE8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-12">
        {statusLoading ? (
          <div className="max-w-md mx-auto py-16 text-center text-sm text-[#6A655E]">
            Checking atelier access…
          </div>
        ) : !token ? (
          <div className="max-w-md mx-auto bg-[#F3EFE8] border border-[#E2DCD2] rounded-sm p-8">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#6A655E]">
              <Lock className="w-3.5 h-3.5 text-[#7A5F42]" aria-hidden="true" />
              <span>Atelier Operations</span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-medium text-[#1A1918]">
              {authSource === 'unclaimed'
                ? 'Set Staff Passcode'
                : 'Atelier Staff Sign-In'}
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-[#6A655E]">
              {authSource === 'unclaimed'
                ? 'Create an initial staff passcode (minimum 8 characters) to lock and access order enquiries, fit confirmations, and catalogue pricing.'
                : 'Enter your staff passcode to review private order enquiries, garment measurements, and product availability.'}
            </p>

            {authError && (
              <div
                role="alert"
                className="mt-4 p-3 bg-red-50 border border-red-200 rounded-sm flex items-start gap-2 text-xs text-red-900"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
                <span>{authError}</span>
              </div>
            )}

            <form
              onSubmit={authSource === 'unclaimed' ? handleClaimSetup : handleLogin}
              className="mt-6 space-y-4"
            >
              <div>
                <label
                  htmlFor="admin-passcode"
                  className="block text-xs font-medium text-[#1A1918] mb-1.5"
                >
                  Staff Passcode
                </label>
                <input
                  id="admin-passcode"
                  type="password"
                  autoComplete={authSource === 'unclaimed' ? 'new-password' : 'current-password'}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full px-3 py-2.5 text-sm bg-[#FAF8F4] border border-[#E2DCD2] rounded-sm text-[#1A1918] focus:outline-none focus:ring-2 focus:ring-[#1A1918]"
                />
              </div>

              {authSource === 'unclaimed' && (
                <div>
                  <label
                    htmlFor="admin-passcode-confirm"
                    className="block text-xs font-medium text-[#1A1918] mb-1.5"
                  >
                    Confirm Passcode
                  </label>
                  <input
                    id="admin-passcode-confirm"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    placeholder="Re-enter passcode"
                    className="w-full px-3 py-2.5 text-sm bg-[#FAF8F4] border border-[#E2DCD2] rounded-sm text-[#1A1918] focus:outline-none focus:ring-2 focus:ring-[#1A1918]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-3 px-6 bg-[#1A1918] text-[#FAF8F4] text-xs font-medium uppercase tracking-wider rounded-sm hover:bg-[#2D2A27] disabled:opacity-60 transition-colors cursor-pointer min-h-[44px]"
              >
                {authSubmitting
                  ? 'Verifying…'
                  : authSource === 'unclaimed'
                    ? 'Claim & Open Dashboard'
                    : 'Sign In'}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2DCD2] pb-6">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#6A655E]">
                  Atelier Administration
                </p>
                <h1 className="mt-2 font-display text-3xl sm:text-4xl font-medium text-[#1A1918]">
                  Enquiries &amp; Catalogue
                </h1>
              </div>

              <div className="flex items-center gap-3">
                {toastMessage && (
                  <span
                    role="status"
                    className="inline-flex items-center gap-1.5 text-xs text-[#7A5F42]"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{toastMessage}</span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => void loadOverview(token)}
                  disabled={overviewLoading}
                  className="inline-flex items-center gap-2 px-4 py-2 border border-[#E2DCD2] bg-[#FAF8F4] text-xs font-medium text-[#1A1918] rounded-sm hover:bg-[#F3EFE8] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${overviewLoading ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>Refresh</span>
                </button>
              </div>
            </div>

            {overviewError && (
              <div
                role="alert"
                className="p-4 bg-red-50 border border-red-200 rounded-sm flex items-start gap-2 text-xs text-red-900"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
                <span>{overviewError}</span>
              </div>
            )}

            <div
              role="tablist"
              aria-label="Admin sections"
              className="inline-flex p-1 bg-[#F3EFE8] border border-[#E2DCD2] rounded-sm"
            >
              {(
                [
                  ['enquiries', `Order Enquiries (${orders.length})`],
                  ['catalogue', `Catalogue (${products.length})`],
                  ['profiles', `Size Profiles (${profiles.length})`],
                ] as const
              ).map(([tabKey, label]) => (
                <button
                  key={tabKey}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tabKey}
                  onClick={() => setActiveTab(tabKey)}
                  className={`px-4 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === tabKey
                      ? 'bg-[#1A1918] text-[#FAF8F4]'
                      : 'text-[#6A655E] hover:text-[#1A1918]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {activeTab === 'enquiries' && (
              <div className="space-y-4">
                {orders.length === 0 ? (
                  <div className="p-10 bg-[#F3EFE8] border border-[#E2DCD2] rounded-sm text-center">
                    <p className="font-display text-2xl text-[#1A1918]">
                      No order enquiries yet
                    </p>
                    <p className="mt-2 text-sm text-[#6A655E]">
                      Submitted enquiries from the storefront bag drawer will appear here with customer contact details and garment dimensions.
                    </p>
                  </div>
                ) : (
                  orders.map((order) => (
                    <article
                      key={order.id}
                      className="p-6 bg-[#F3EFE8] border border-[#E2DCD2] rounded-sm space-y-4"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2DCD2] pb-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6A655E]">
                            <span className="font-medium text-[#1A1918] tabular-nums">
                              {order.id}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {new Date(order.createdAt).toLocaleString('en-GB', {
                                dateStyle: 'medium',
                                timeStyle: 'short',
                              })}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums font-medium text-[#1A1918]">
                              {formatEUR(order.subtotal)}
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-medium text-[#1A1918]">
                            {order.customer.name}{' '}
                            <span className="font-normal text-[#6A655E]">
                              ({order.customer.email})
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <label
                            htmlFor={`status-${order.id}`}
                            className="text-xs text-[#6A655E]"
                          >
                            Status
                          </label>
                          <select
                            id={`status-${order.id}`}
                            value={order.status}
                            disabled={savingId === order.id}
                            onChange={(e) =>
                              void handleUpdateOrder(order.id, {
                                status: e.target.value as OrderStatus,
                              })
                            }
                            className="px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E2DCD2] rounded-sm text-[#1A1918] focus:outline-none focus:ring-2 focus:ring-[#1A1918]"
                          >
                            {Object.entries(ORDER_STATUS_LABELS).map(([val, label]) => (
                              <option key={val} value={val}>
                                {label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <div className="lg:col-span-7 space-y-2">
                          <p className="text-xs uppercase tracking-wider text-[#6A655E]">
                            Garments &amp; Flat Dimensions
                          </p>
                          <ul className="divide-y divide-[#E2DCD2]">
                            {order.items.map((item, idx) => (
                              <li
                                key={`${item.productId}-${idx}`}
                                className="py-2 flex items-center justify-between gap-4 text-sm"
                              >
                                <div>
                                  <p className="font-medium text-[#1A1918]">
                                    {item.productName} × {item.quantity}
                                  </p>
                                  <p className="text-xs text-[#6A655E] tabular-nums">
                                    Width: {item.measurements.width} {item.unit} · Length:{' '}
                                    {item.measurements.length} {item.unit}
                                  </p>
                                </div>
                                <span className="tabular-nums text-[#1A1918]">
                                  {formatEUR(item.unitPrice * item.quantity)}
                                </span>
                              </li>
                            ))}
                          </ul>
                          {order.notes && (
                            <p className="text-xs text-[#6A655E] pt-2">
                              <span className="font-medium text-[#1A1918]">Customer note: </span>
                              {order.notes}
                            </p>
                          )}
                          {order.refundRequest && order.refundRequest.status !== 'none' && (
                            <div className="mt-3 p-3 bg-[#FAF8F4] border border-[#9A7B4F]/50 rounded-sm space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-[11px] font-medium uppercase tracking-wider text-[#9A7B4F]">
                                  Refund Request
                                </span>
                                <select
                                  aria-label={`Refund status for ${order.id}`}
                                  value={order.refundRequest.status}
                                  disabled={savingId === order.id}
                                  onChange={(e) =>
                                    void handleUpdateOrder(order.id, {
                                      refundStatus: e.target.value as RefundStatus,
                                    })
                                  }
                                  className="px-2.5 py-1 text-xs bg-[#FAF8F4] border border-[#E2DCD2] rounded-sm text-[#1A1918]"
                                >
                                  {Object.entries(REFUND_STATUS_LABELS).map(([val, label]) => (
                                    <option key={val} value={val}>
                                      {label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <p className="text-xs text-[#1A1918]">
                                {order.refundRequest.reason}
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="lg:col-span-5 space-y-2">
                          <label
                            htmlFor={`notes-${order.id}`}
                            className="block text-xs uppercase tracking-wider text-[#6A655E]"
                          >
                            Staff Fit Confirmation Notes
                          </label>
                          <textarea
                            id={`notes-${order.id}`}
                            rows={3}
                            value={draftStaffNotes[order.id] ?? ''}
                            onChange={(e) =>
                              setDraftStaffNotes((prev) => ({
                                ...prev,
                                [order.id]: e.target.value,
                              }))
                            }
                            placeholder="Record ease allowance, tolerance confirmation, or customer follow-up..."
                            className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E2DCD2] rounded-sm text-[#1A1918] focus:outline-none focus:ring-2 focus:ring-[#1A1918]"
                          />
                          <button
                            type="button"
                            disabled={savingId === order.id}
                            onClick={() =>
                              void handleUpdateOrder(order.id, {
                                staffNotes: draftStaffNotes[order.id] ?? '',
                              })
                            }
                            className="px-4 py-2 bg-[#1A1918] text-[#FAF8F4] text-xs font-medium rounded-sm hover:bg-[#2D2A27] disabled:opacity-60 transition-colors cursor-pointer"
                          >
                            Save Notes
                          </button>
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </div>
            )}

            {activeTab === 'catalogue' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <p className="text-sm text-[#6A655E]">
                    Add new garments, update EUR pricing, toggle visibility, or remove pieces from the storefront.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm((prev) => !prev);
                      setAddFormError(null);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1A1918] text-[#FAF8F4] text-xs font-medium uppercase tracking-wider rounded-sm hover:bg-[#2D2A27] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{showAddForm ? 'Close Form' : 'Add Product'}</span>
                  </button>
                </div>

                {showAddForm && (
                  <form
                    onSubmit={handleAddProduct}
                    noValidate
                    className="p-6 bg-[#F3EFE8] border border-[#E2DCD2] rounded-sm space-y-5"
                  >
                    <div className="border-b border-[#E2DCD2] pb-3">
                      <h2 className="font-display text-2xl font-medium text-[#1A1918]">
                        New Collection Piece
                      </h2>
                    </div>

                    {addFormError && (
                      <div
                        role="alert"
                        className="p-3 bg-red-50 border border-red-200 rounded-sm flex items-start gap-2 text-xs text-red-900"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
                        <span>{addFormError}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label
                          htmlFor="new-prod-name"
                          className="block text-xs font-medium text-[#1A1918] mb-1.5"
                        >
                          Product Name
                        </label>
                        <input
                          id="new-prod-name"
                          type="text"
                          required
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                          placeholder="e.g. Cashmere Funnel Coat"
                          className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#E2DCD2] rounded-sm text-[#1A1918]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="new-prod-category"
                          className="block text-xs font-medium text-[#1A1918] mb-1.5"
                        >
                          Category
                        </label>
                        <select
                          id="new-prod-category"
                          value={newCategory}
                          onChange={(e) =>
                            setNewCategory(e.target.value as Product['category'])
                          }
                          className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#E2DCD2] rounded-sm text-[#1A1918]"
                        >
                          <option value="Outerwear">Outerwear</option>
                          <option value="Tailoring">Tailoring</option>
                          <option value="Shirting">Shirting</option>
                          <option value="Trousers">Trousers</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="new-prod-price"
                          className="block text-xs font-medium text-[#1A1918] mb-1.5"
                        >
                          Price (EUR)
                        </label>
                        <input
                          id="new-prod-price"
                          type="number"
                          min={1}
                          required
                          value={newPrice}
                          onChange={(e) => setNewPrice(e.target.value)}
                          placeholder="e.g. 2950"
                          className="w-full px-3 py-2 text-sm tabular-nums bg-[#FAF8F4] border border-[#E2DCD2] rounded-sm text-[#1A1918]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="new-prod-fabric"
                          className="block text-xs font-medium text-[#1A1918] mb-1.5"
                        >
                          Fabric &amp; Lining
                        </label>
                        <input
                          id="new-prod-fabric"
                          type="text"
                          required
                          value={newFabric}
                          onChange={(e) => setNewFabric(e.target.value)}
                          placeholder="e.g. 100% Double-Faced Cashmere"
                          className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#E2DCD2] rounded-sm text-[#1A1918]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="new-prod-image"
                          className="block text-xs font-medium text-[#1A1918] mb-1.5"
                        >
                          Image URL (optional — leave blank for atelier placeholder)
                        </label>
                        <input
                          id="new-prod-image"
                          type="url"
                          value={newImage}
                          onChange={(e) => setNewImage(e.target.value)}
                          placeholder="https://... or /src/assets/images/..."
                          className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#E2DCD2] rounded-sm text-[#1A1918]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="new-prod-desc"
                        className="block text-xs font-medium text-[#1A1918] mb-1.5"
                      >
                        Editorial Description
                      </label>
                      <textarea
                        id="new-prod-desc"
                        rows={2}
                        required
                        value={newDescription}
                        onChange={(e) => setNewDescription(e.target.value)}
                        placeholder="Describe silhouette, construction details, and finishing..."
                        className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#E2DCD2] rounded-sm text-[#1A1918]"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="new-prod-width-label"
                          className="block text-xs font-medium text-[#1A1918] mb-1.5"
                        >
                          Width Guidance Label (optional)
                        </label>
                        <input
                          id="new-prod-width-label"
                          type="text"
                          value={newWidthLabel}
                          onChange={(e) => setNewWidthLabel(e.target.value)}
                          placeholder="Chest width laid flat (pit to pit)"
                          className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#E2DCD2] rounded-sm text-[#1A1918]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="new-prod-length-label"
                          className="block text-xs font-medium text-[#1A1918] mb-1.5"
                        >
                          Length Guidance Label (optional)
                        </label>
                        <input
                          id="new-prod-length-label"
                          type="text"
                          value={newLengthLabel}
                          onChange={(e) => setNewLengthLabel(e.target.value)}
                          placeholder="Garment length (shoulder point to hem)"
                          className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#E2DCD2] rounded-sm text-[#1A1918]"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddForm(false)}
                        className="px-4 py-2 border border-[#E2DCD2] bg-[#FAF8F4] text-xs font-medium text-[#1A1918] rounded-sm hover:bg-[#E2DCD2]/40 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={savingId === 'new-product'}
                        className="px-5 py-2 bg-[#1A1918] text-[#FAF8F4] text-xs font-medium uppercase tracking-wider rounded-sm hover:bg-[#2D2A27] disabled:opacity-60 cursor-pointer"
                      >
                        {savingId === 'new-product' ? 'Adding…' : 'Save Piece'}
                      </button>
                    </div>
                  </form>
                )}

                <div className="overflow-x-auto border border-[#E2DCD2] rounded-sm bg-[#FAF8F4]">
                  {products.length === 0 ? (
                    <div className="p-10 text-center text-sm text-[#6A655E]">
                      No products in catalogue yet. Click &ldquo;Add Product&rdquo; above to create one.
                    </div>
                  ) : (
                    <table className="w-full text-left text-sm border-collapse">
                      <thead>
                        <tr className="border-b border-[#E2DCD2] bg-[#F3EFE8] text-xs uppercase tracking-wider text-[#6A655E]">
                          <th className="py-3 px-4 font-medium">Piece</th>
                          <th className="py-3 px-4 font-medium">Category</th>
                          <th className="py-3 px-4 font-medium">Price (EUR)</th>
                          <th className="py-3 px-4 font-medium">Visibility</th>
                          <th className="py-3 px-4 font-medium text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2DCD2]">
                        {products.map((product) => (
                          <tr key={product.id}>
                            <td className="py-3.5 px-4 font-medium text-[#1A1918]">
                              {product.name}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-[#6A655E]">
                              {product.category}
                            </td>
                            <td className="py-3.5 px-4">
                              <input
                                type="number"
                                min={1}
                                aria-label={`Price in EUR for ${product.name}`}
                                value={draftPrices[product.id] ?? String(product.price)}
                                onChange={(e) =>
                                  setDraftPrices((prev) => ({
                                    ...prev,
                                    [product.id]: e.target.value,
                                  }))
                                }
                                className="w-32 px-2.5 py-1.5 text-sm tabular-nums bg-[#FAF8F4] border border-[#E2DCD2] rounded-sm text-[#1A1918]"
                              />
                            </td>
                            <td className="py-3.5 px-4">
                              <button
                                type="button"
                                disabled={savingId === product.id}
                                onClick={() =>
                                  void handleUpdateProduct(product.id, {
                                    active: !product.active,
                                  })
                                }
                                className={`px-3 py-1.5 text-xs font-medium border rounded-sm cursor-pointer ${
                                  product.active
                                    ? 'border-[#1A1918] bg-[#1A1918] text-[#FAF8F4]'
                                    : 'border-[#E2DCD2] bg-[#F3EFE8] text-[#6A655E]'
                                }`}
                              >
                                {product.active ? 'Active' : 'Hidden'}
                              </button>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="inline-flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  disabled={savingId === product.id}
                                  onClick={() =>
                                    void handleUpdateProduct(product.id, {
                                      price: Number(draftPrices[product.id]),
                                    })
                                  }
                                  className="px-3 py-1.5 border border-[#1A1918] text-xs font-medium text-[#1A1918] rounded-sm hover:bg-[#1A1918] hover:text-[#FAF8F4] transition-colors cursor-pointer whitespace-nowrap"
                                >
                                  Update Price
                                </button>

                                {confirmDeleteId === product.id ? (
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      disabled={savingId === product.id}
                                      onClick={() => void handleDeleteProduct(product)}
                                      className="px-2.5 py-1.5 bg-red-800 text-white text-xs font-medium rounded-sm hover:bg-red-900 cursor-pointer whitespace-nowrap"
                                    >
                                      Confirm
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(null)}
                                      className="px-2.5 py-1.5 border border-[#E2DCD2] text-xs text-[#6A655E] rounded-sm hover:text-[#1A1918] cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    aria-label={`Remove ${product.name}`}
                                    onClick={() => setConfirmDeleteId(product.id)}
                                    className="p-1.5 border border-[#E2DCD2] text-[#6A655E] rounded-sm hover:text-red-800 hover:border-red-300 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'profiles' && (
              <div className="overflow-x-auto border border-[#E2DCD2] rounded-sm bg-[#FAF8F4]">
                {profiles.length === 0 ? (
                  <div className="p-10 text-center text-sm text-[#6A655E]">
                    No saved measurement profiles yet.
                  </div>
                ) : (
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-[#E2DCD2] bg-[#F3EFE8] text-xs uppercase tracking-wider text-[#6A655E]">
                        <th className="py-3 px-4 font-medium">Customer</th>
                        <th className="py-3 px-4 font-medium">Email</th>
                        <th className="py-3 px-4 font-medium">Width</th>
                        <th className="py-3 px-4 font-medium">Length</th>
                        <th className="py-3 px-4 font-medium">Saved</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2DCD2]">
                      {profiles.map((profile) => (
                        <tr key={profile.id}>
                          <td className="py-3.5 px-4 font-medium text-[#1A1918]">
                            {profile.name}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#6A655E]">
                            {profile.email}
                          </td>
                          <td className="py-3.5 px-4 tabular-nums">
                            {profile.measurements.width} {profile.unit}
                          </td>
                          <td className="py-3.5 px-4 tabular-nums">
                            {profile.measurements.length} {profile.unit}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#6A655E] tabular-nums">
                            {new Date(profile.createdAt).toLocaleDateString('en-GB')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
