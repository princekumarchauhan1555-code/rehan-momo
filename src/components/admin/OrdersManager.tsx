import { useState } from 'react';
import { MessageCircle, RefreshCw, Trash2 } from 'lucide-react';
import { api } from '../../lib/api.ts';
import { buildWhatsAppUrl, formatINR } from '../../lib/validation.ts';
import type { Order, OrderStatus } from '../../types.ts';

interface OrdersManagerProps {
  orders: Order[];
  onRefresh: () => void;
  onOrderUpdated: (order: Order) => void;
  onOrderDeleted: (nextOrders: Order[]) => void;
  onNotify: (msg: string) => void;
}

const STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready',
  'Completed',
  'Cancelled',
];

const STATUS_STYLE: Record<OrderStatus, string> = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Confirmed: 'bg-blue-50 text-blue-800 border-blue-200',
  Preparing: 'bg-orange-50 text-orange-800 border-orange-200',
  Ready: 'bg-teal-50 text-teal-800 border-teal-200',
  Completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
};

export function OrdersManager({
  orders,
  onRefresh,
  onOrderUpdated,
  onOrderDeleted,
  onNotify,
}: OrdersManagerProps) {
  const [filter, setFilter] = useState<'All' | OrderStatus>('All');
  const [updatingId, setUpdatingId] = useState('');

  const filtered = filter === 'All' ? orders : orders.filter((o) => o.status === filter);

  const handleStatus = async (order: Order, next: OrderStatus) => {
    setUpdatingId(order.id);
    try {
      const res = await api.updateOrderStatus(order.id, next);
      onOrderUpdated(res.order);
      onNotify(`${order.orderNumber} marked ${next}.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Status update failed.');
    } finally {
      setUpdatingId('');
    }
  };

  const handleDelete = async (order: Order) => {
    try {
      const res = await api.deleteOrder(order.id);
      onOrderDeleted(res.orders);
      onNotify(`Removed ${order.orderNumber}.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--rm-text)]">
            Orders Management
          </h2>
          <p className="text-sm text-[var(--rm-muted)]">
            Track incoming website &amp; WhatsApp orders and update fulfillment status in real time.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--rm-border)] bg-white px-4 text-sm font-medium text-[var(--rm-text)] hover:bg-[var(--rm-surface-soft)] self-start"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter bar */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {(['All', ...STATUSES] as Array<'All' | OrderStatus>).map((st) => {
          const active = filter === st;
          const count = st === 'All' ? orders.length : orders.filter((o) => o.status === st).length;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`h-8 rounded-full px-3.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'text-white'
                  : 'bg-white border border-[var(--rm-border)] text-[var(--rm-text)] hover:bg-[var(--rm-surface-soft)]'
              }`}
              style={active ? { backgroundColor: 'var(--rm-charcoal)' } : undefined}
            >
              {st} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--rm-border)] bg-white py-16 px-6 text-center space-y-2">
          <h3 className="font-display text-lg font-bold text-[var(--rm-text)]">
            No orders yet
          </h3>
          <p className="text-sm text-[var(--rm-muted)]">
            When customers submit an order through the cart drawer, it appears right here with complete details.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const waCustomer = buildWhatsAppUrl(
              order.mobile.startsWith('91') || order.mobile.startsWith('+')
                ? order.mobile
                : `91${order.mobile.replace(/\D/g, '')}`,
              `Hello ${order.customerName}, your REHAN MOMO order ${order.orderNumber} is currently: ${order.status}.`
            );
            return (
              <div
                key={order.id}
                className="rounded-2xl border border-[var(--rm-border)] bg-white p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--rm-border)]">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono-num text-sm font-bold text-[var(--rm-text)]">
                      {order.orderNumber}
                    </span>
                    <span className="text-xs text-[var(--rm-muted)]">
                      {new Date(order.createdAt).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </span>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${STATUS_STYLE[order.status]}`}
                    >
                      {order.status}
                    </span>
                    <span className="text-xs font-medium text-[var(--rm-muted)]">
                      · {order.fulfillmentType}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) => handleStatus(order, e.target.value as OrderStatus)}
                      aria-label={`Status for ${order.orderNumber}`}
                      className="h-9 rounded-lg border border-[var(--rm-border)] bg-[#FAF7F2] px-3 text-xs font-semibold text-[var(--rm-text)] focus:border-[var(--rm-primary)] focus:outline-none"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <a
                      href={waCustomer}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Message customer on WhatsApp"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                    >
                      <MessageCircle className="h-4 w-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDelete(order)}
                      aria-label={`Delete ${order.orderNumber}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--rm-border)] text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-12 text-sm">
                  <div className="md:col-span-5 space-y-1">
                    <div className="font-semibold text-[var(--rm-text)]">{order.customerName}</div>
                    <div className="text-[var(--rm-muted)] tabular-nums">{order.mobile}</div>
                    {order.address && (
                      <div className="text-xs text-[var(--rm-muted)] leading-relaxed">
                        {order.address}
                      </div>
                    )}
                    {order.instructions && (
                      <div className="text-xs text-[var(--rm-primary)] pt-1">
                        Note: {order.instructions}
                      </div>
                    )}
                  </div>
                  <div className="md:col-span-5">
                    <ul className="space-y-1 text-xs text-[var(--rm-text)]">
                      {order.items.map((item) => (
                        <li key={item.productId} className="flex justify-between gap-2">
                          <span>
                            {item.name} × <span className="tabular-nums">{item.quantity}</span>
                          </span>
                          <span className="font-mono-num text-[var(--rm-muted)]">
                            {formatINR(item.price * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="md:col-span-2 md:text-right space-y-0.5">
                    <div className="text-xs text-[var(--rm-muted)]">Total</div>
                    <div className="font-mono-num text-lg font-bold text-[var(--rm-text)]">
                      {formatINR(order.total)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
