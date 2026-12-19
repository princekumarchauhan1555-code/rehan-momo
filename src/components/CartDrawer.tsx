import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../lib/api.ts';
import {
  buildWhatsAppUrl,
  formatINR,
  formatOrderWhatsAppText,
} from '../lib/validation.ts';
import { VegBadge } from './VegBadge.tsx';
import { SafeImage } from './SafeImage.tsx';
import type { CartEntry, FulfillmentType, Order, SiteContent } from '../types.ts';

interface CartDrawerProps {
  open: boolean;
  site: SiteContent;
  cart: CartEntry[];
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onNavigateMenu: () => void;
}

export function CartDrawer({
  open,
  site,
  cart,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onNavigateMenu,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>('Takeaway');
  const [address, setAddress] = useState('');
  const [instructions, setInstructions] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  if (!open) return null;

  const subtotal = cart.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0);
  const threshold = site.menuPage.freeDeliveryThreshold || 299;
  const fee =
    fulfillmentType === 'Delivery' && subtotal > 0 && subtotal < threshold
      ? site.menuPage.deliveryFee || 0
      : 0;
  const total = subtotal + fee;

  const handleClose = () => {
    setError('');
    onClose();
  };

  const handleStartNewOrder = () => {
    setConfirmedOrder(null);
    setError('');
    handleClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (cart.length === 0) {
      setError('Add at least one item before placing an order.');
      return;
    }
    if (customerName.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    const digits = mobile.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (fulfillmentType === 'Delivery' && address.trim().length < 8) {
      setError('Please enter your delivery address in Hirapur / Dhanbad.');
      return;
    }

    setSubmitting(true);
    try {
      const { order } = await api.createOrder({
        customerName: customerName.trim(),
        mobile: mobile.trim(),
        fulfillmentType,
        address: fulfillmentType === 'Delivery' ? address.trim() : '',
        instructions: instructions.trim(),
        items: cart.map((c) => ({ productId: c.item.id, quantity: c.quantity })),
      });
      setConfirmedOrder(order);
      onClearCart();
      setAddress('');
      setInstructions('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to place order right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappConfirmUrl = confirmedOrder
    ? buildWhatsAppUrl(
        site.contact.whatsappNumber,
        formatOrderWhatsAppText(confirmedOrder)
      )
    : '';

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Order Cart">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px] animate-rm-fade"
        onClick={handleClose}
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF7F2] shadow-2xl animate-rm-drawer">
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-5 py-4 bg-white"
          style={{ borderColor: 'var(--rm-border)' }}
        >
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[var(--rm-primary)]" />
            <h2 className="font-display text-lg font-bold text-[var(--rm-text)]">
              {confirmedOrder ? 'Order Confirmed' : 'Your Order'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close cart"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[var(--rm-surface-soft)] transition-colors text-[var(--rm-text)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {confirmedOrder ? (
            <div className="space-y-5">
              <div className="rounded-2xl bg-white border border-[var(--rm-border)] p-5 text-center space-y-2.5">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#ECFDF3] text-[#15803D]">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <p className="text-xs font-medium text-[var(--rm-muted)]">
                  Order Number · <span className="font-mono-num font-semibold text-[var(--rm-text)]">{confirmedOrder.orderNumber}</span>
                </p>
                <h3 className="font-display text-xl font-bold text-[var(--rm-text)]">
                  Order Received by Kitchen
                </h3>
                <p className="text-sm text-[var(--rm-muted)] leading-relaxed">
                  Thank you, {confirmedOrder.customerName}. Send the pre-filled message on WhatsApp to confirm instantly with our Hirapur counter. No online payment has been charged—pay via Cash or UPI on {confirmedOrder.fulfillmentType.toLowerCase()}.
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-[var(--rm-border)] p-4 space-y-3">
                <h4 className="font-display text-sm font-semibold text-[var(--rm-text)]">
                  Order Summary
                </h4>
                <ul className="space-y-2 text-sm border-b border-[var(--rm-border)] pb-3">
                  {confirmedOrder.items.map((item) => (
                    <li key={item.productId} className="flex justify-between gap-3">
                      <span className="text-[var(--rm-text)]">
                        {item.name} × <span className="tabular-nums">{item.quantity}</span>
                      </span>
                      <span className="font-medium tabular-nums">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between text-[var(--rm-muted)]">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatINR(confirmedOrder.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[var(--rm-muted)]">
                    <span>Delivery Fee</span>
                    <span className="tabular-nums">
                      {confirmedOrder.deliveryFee > 0 ? formatINR(confirmedOrder.deliveryFee) : 'Free'}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 text-base font-bold text-[var(--rm-text)]">
                    <span>Total Payable</span>
                    <span className="tabular-nums">{formatINR(confirmedOrder.total)}</span>
                  </div>
                </div>
                <p className="text-xs text-[var(--rm-muted)] pt-1">
                  {confirmedOrder.fulfillmentType}
                  {confirmedOrder.address ? ` · ${confirmedOrder.address}` : ' · Hirapur Counter Pickup'}
                </p>
              </div>

              <div className="space-y-2.5">
                <a
                  href={whatsappConfirmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#15803D] text-sm font-semibold text-white hover:bg-[#166534] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Confirm Order on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={handleStartNewOrder}
                  className="h-11 w-full rounded-xl border border-[var(--rm-border)] bg-white text-sm font-medium text-[var(--rm-text)] hover:bg-[var(--rm-surface-soft)] transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--rm-surface-soft)] text-[var(--rm-muted)]">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-[var(--rm-text)]">
                  Your cart is empty
                </h3>
                <p className="text-sm text-[var(--rm-muted)] max-w-xs">
                  Add steaming classic, crunchy kurkure, or smoky tandoori momos to start your order.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onNavigateMenu();
                }}
                className="h-10 rounded-full px-6 text-sm font-semibold text-white transition-opacity hover:opacity-95"
                style={{ backgroundColor: 'var(--rm-primary)' }}
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <form id="rm-checkout-form" onSubmit={handleSubmit} className="space-y-5">
              {/* Items */}
              <div className="space-y-3">
                {cart.map(({ item, quantity }) => (
                  <div
                    key={item.id}
                    className="flex gap-3 rounded-2xl bg-white border border-[var(--rm-border)] p-3"
                  >
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.name}
                      category={item.category}
                      className="h-16 w-16 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex items-center gap-1.5">
                          <VegBadge isVeg={item.isVeg} />
                          <h4 className="truncate text-sm font-semibold text-[var(--rm-text)]">
                            {item.name}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="p-1 text-[var(--rm-muted)] hover:text-[var(--rm-primary)] transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-sm font-semibold tabular-nums text-[var(--rm-text)]">
                          {formatINR(item.price * quantity)}
                        </span>
                        <div className="flex items-center gap-1 rounded-lg border border-[var(--rm-border)] bg-[var(--rm-bg)] p-0.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            aria-label="Decrease quantity"
                            className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-white text-[var(--rm-text)]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            aria-label="Increase quantity"
                            className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-white text-[var(--rm-text)]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Fulfillment toggle */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[var(--rm-text)]">
                  Order Type
                </label>
                <div className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--rm-surface-soft)] p-1">
                  {(['Takeaway', 'Delivery'] as FulfillmentType[]).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setFulfillmentType(type)}
                      className={`h-9 rounded-lg text-sm font-medium transition-all ${
                        fulfillmentType === type
                          ? 'bg-white text-[var(--rm-text)] shadow-sm font-semibold'
                          : 'text-[var(--rm-muted)] hover:text-[var(--rm-text)]'
                      }`}
                    >
                      {type === 'Takeaway' ? 'Takeaway Pickup' : 'Home Delivery'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Customer details */}
              <div className="space-y-3 rounded-2xl bg-white border border-[var(--rm-border)] p-4">
                <h3 className="font-display text-sm font-semibold text-[var(--rm-text)]">
                  Customer Details
                </h3>
                <div>
                  <label htmlFor="rm-name" className="block text-xs font-medium text-[var(--rm-muted)] mb-1">
                    Full Name *
                  </label>
                  <input
                    id="rm-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm bg-[#FAF7F2]/50 focus:bg-white focus:border-[var(--rm-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="rm-mobile" className="block text-xs font-medium text-[var(--rm-muted)] mb-1">
                    Mobile Number *
                  </label>
                  <input
                    id="rm-mobile"
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="e.g. 98765 43210"
                    className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm bg-[#FAF7F2]/50 focus:bg-white focus:border-[var(--rm-primary)] focus:outline-none tabular-nums"
                  />
                </div>
                {fulfillmentType === 'Delivery' && (
                  <div>
                    <label htmlFor="rm-address" className="block text-xs font-medium text-[var(--rm-muted)] mb-1">
                      Delivery Address (Hirapur / Dhanbad) *
                    </label>
                    <textarea
                      id="rm-address"
                      rows={2}
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House/Flat, landmark, street in Dhanbad"
                      className="w-full rounded-lg border border-[var(--rm-border)] px-3 py-2 text-sm bg-[#FAF7F2]/50 focus:bg-white focus:border-[var(--rm-primary)] focus:outline-none"
                    />
                  </div>
                )}
                <div>
                  <label htmlFor="rm-notes" className="block text-xs font-medium text-[var(--rm-muted)] mb-1">
                    Special Instructions (Optional)
                  </label>
                  <input
                    id="rm-notes"
                    type="text"
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder="Extra spicy chutney, less oil, etc."
                    className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm bg-[#FAF7F2]/50 focus:bg-white focus:border-[var(--rm-primary)] focus:outline-none"
                  />
                </div>
              </div>

              {/* Totals */}
              <div className="space-y-1.5 text-sm px-1">
                <div className="flex justify-between text-[var(--rm-muted)]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[var(--rm-muted)]">
                  <span>
                    {fulfillmentType === 'Delivery'
                      ? subtotal >= threshold
                        ? 'Delivery Fee (Free!)'
                        : `Delivery Fee (Free above ${formatINR(threshold)})`
                      : 'Takeaway Pickup'}
                  </span>
                  <span className="tabular-nums">{fee > 0 ? formatINR(fee) : 'Free'}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[var(--rm-border)] text-base font-bold text-[var(--rm-text)]">
                  <span>Total Payable</span>
                  <span className="tabular-nums">{formatINR(total)}</span>
                </div>
                <p className="text-[11px] text-[var(--rm-muted)] pt-1">
                  Pay via Cash or UPI at the time of {fulfillmentType.toLowerCase()}. No online payment is taken on this website.
                </p>
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
                  {error}
                </div>
              )}
            </form>
          )}
        </div>

        {/* Sticky submit footer */}
        {!confirmedOrder && cart.length > 0 && (
          <div className="border-t border-[var(--rm-border)] bg-white p-4">
            <button
              type="submit"
              form="rm-checkout-form"
              disabled={submitting}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-95 disabled:opacity-60"
              style={{ backgroundColor: 'var(--rm-primary)' }}
            >
              <span>
                {submitting ? 'Placing Order...' : `Place Order · ${formatINR(total)}`}
              </span>
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
