// src/lib/printer.ts
import { Order, Printer } from '../types';

const DEFAULT_RESTAURANT_NAME = 'Restaurant POS';

interface ReceiptTemplate {
  restaurantName?: string;
  addressLine?: string;
  phone?: string;
  taxNumber?: string;
  footerLine1?: string;
  footerLine2?: string;
  showOrderType?: boolean;
  showStaffName?: boolean;
}

function money(value: number) {
  return `$${Number(value || 0).toFixed(2)}`;
}

function center(text: string, width = 32) {
  const clean = String(text || '').slice(0, width);
  const left = Math.floor((width - clean.length) / 2);
  return `${' '.repeat(Math.max(0, left))}${clean}`;
}

function divider(char = '-', width = 32) {
  return char.repeat(width);
}

function normalizeTemplate(templateOrName?: ReceiptTemplate | string): ReceiptTemplate {
  if (typeof templateOrName === 'string') {
    return {
      restaurantName: templateOrName,
    };
  }

  return templateOrName || {};
}

export function formatReceipt(
  order: Order,
  templateOrName?: ReceiptTemplate | string
): string {
  const template = normalizeTemplate(templateOrName);
  const restaurantName = template.restaurantName || DEFAULT_RESTAURANT_NAME;
  const addressLine = template.addressLine || '';
  const phone = template.phone || '';
  const taxNumber = template.taxNumber || '';
  const footerLine1 = template.footerLine1 || 'Thank you!';
  const footerLine2 = template.footerLine2 || 'Visit again soon';

  const showOrderType = template.showOrderType !== false;
  const showStaffName = template.showStaffName !== false;

  const date = new Date(order.created_at).toLocaleDateString('en-US');
  const time = new Date(order.created_at).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  let receipt = '';

  receipt += '\n';
  receipt += `${center(restaurantName.toUpperCase())}\n`;

  if (addressLine) {
    receipt += `${center(addressLine)}\n`;
  }

  if (phone) {
    receipt += `${center(phone)}\n`;
  }

  if (taxNumber) {
    receipt += `${center(`Tax: ${taxNumber}`)}\n`;
  }

  receipt += `${center('SALES RECEIPT')}\n`;
  receipt += `${divider('=')}\n`;
  receipt += `Order #${order.order_number}\n`;
  receipt += `Date: ${date} ${time}\n`;

  if (showOrderType) {
    receipt += `Type: ${
      order.order_type === 'dine-in'
        ? `Dine In - Table ${order.table_number || '-'}`
        : 'Takeaway'
    }\n`;
  }

  if (showStaffName && order.waiter_name) {
    receipt += `Staff: ${order.waiter_name}\n`;
  }

  receipt += `${divider('-')}\n`;
  receipt += `ITEM              QTY    TOTAL\n`;
  receipt += `${divider('-')}\n`;

  order.items.forEach((item) => {
    const name = item.name.slice(0, 16).padEnd(16);
    const qty = String(item.qty).padStart(3);
    const total = money(item.price * item.qty).padStart(8);
    receipt += `${name}${qty}${total}\n`;
  });

  receipt += `${divider('-')}\n`;
  receipt += `Subtotal:${money(order.subtotal).padStart(23)}\n`;
  receipt += `Tax:${money(order.tax).padStart(28)}\n`;

  if (order.discount > 0) {
    receipt += `Discount:${('-' + money(order.discount)).padStart(23)}\n`;
  }

  receipt += `${divider('=')}\n`;
  receipt += `TOTAL:${money(order.total).padStart(26)}\n`;
  receipt += `${divider('=')}\n`;
  receipt += `Payment: ${order.payment_method.toUpperCase()}\n`;
  receipt += `Status: ${order.status.toUpperCase()}\n`;
  receipt += `\n${center(footerLine1)}\n`;

  if (footerLine2) {
    receipt += `${center(footerLine2)}\n`;
  }

  receipt += '\n';

  return receipt;
}

export async function printReceipt(
  order: Order,
  printer: Printer,
  template?: ReceiptTemplate
): Promise<boolean> {
  const receiptText = formatReceipt(order, template);

  try {
    if (printer.type === 'bluetooth') {
      console.log('[Mock Bluetooth Print]', printer.name, printer.address);
    }

    if (printer.type === 'wifi') {
      console.log('[Mock WiFi Print]', printer.name, printer.address);
    }

    if (printer.type === 'usb') {
      console.log('[Mock USB Print]', printer.name, printer.address);
    }

    console.log('Receipt Preview:\n', receiptText);
    return true;
  } catch (error) {
    console.log('Print error:', error);
    return false;
  }
}

export async function discoverBluetoothPrinters(): Promise<
  { name: string; address: string }[]
> {
  return [
    {
      name: 'Demo Bluetooth Printer',
      address: '00:11:22:33:44:55',
    },
    {
      name: 'Demo Kitchen Printer',
      address: '00:AA:BB:CC:DD:EE',
    },
  ];
}
