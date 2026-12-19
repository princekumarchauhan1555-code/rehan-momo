export function sanitizeSafeUrl(value: unknown, allowRelative = true): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
  } catch {
    return '';
  }
  return '';
}

export function sanitizeHexColor(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : fallback;
}

export function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function buildWhatsAppUrl(phoneRaw: string, message: string): string {
  const digits = phoneRaw.replace(/\D/g, '');
  const target = digits.length >= 10 ? digits : '919876543210';
  return `https://wa.me/${target}?text=${encodeURIComponent(message)}`;
}

export function formatOrderWhatsAppText(order: {
  orderNumber: string;
  customerName: string;
  mobile: string;
  fulfillmentType: string;
  address?: string;
  instructions?: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  subtotal: number;
  deliveryFee: number;
  total: number;
}): string {
  const lines = [
    `Hello REHAN MOMO! I would like to confirm my order *${order.orderNumber}*:`,
    '',
    ...order.items.map(
      (i) => `• ${i.name} × ${i.quantity} = ₹${i.price * i.quantity}`
    ),
    '',
    `Subtotal: ₹${order.subtotal}`,
    order.deliveryFee > 0 ? `Delivery: ₹${order.deliveryFee}` : 'Delivery: Free / Takeaway',
    `*Total Payable: ₹${order.total}*`,
    `(Payment: Cash / UPI on ${order.fulfillmentType})`,
    '',
    `Name: ${order.customerName}`,
    `Phone: ${order.mobile}`,
    `Type: ${order.fulfillmentType}`,
  ];
  if (order.fulfillmentType === 'Delivery' && order.address) {
    lines.push(`Address: ${order.address}`);
  }
  if (order.instructions) {
    lines.push(`Instructions: ${order.instructions}`);
  }
  return lines.join('\n');
}
