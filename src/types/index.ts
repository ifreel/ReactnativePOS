// src/types/index.ts

export type OrderType = 'dine-in' | 'takeaway';
export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled';
export type PaymentMethod = 'cash' | 'card' | 'digital' | 'split';

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  emoji: string;
  tag?: string;
  available: boolean;
  description?: string;
}

export interface CartItem extends MenuItem {
  qty: number;
  notes?: string;
}

export interface SplitPayment {
  cash: number;
  card: number;
  digital: number;
}

export interface Order {
  id: string;
  order_number: number;
  table_number?: number;
  order_type: OrderType;
  items: CartItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  payment_method: PaymentMethod;
  split_payment?: SplitPayment;
  status: OrderStatus;
  created_at: string;
  waiter_name?: string;
  printer_id?: string;
}

export interface Printer {
  id: string;
  name: string;
  type: 'bluetooth' | 'wifi' | 'usb';
  address: string;
  location: string;
  isDefault: boolean;
}

export interface Table {
  number: number;
  status: 'free' | 'occupied' | 'reserved';
  current_order_id?: string;
  covers?: number;
}
