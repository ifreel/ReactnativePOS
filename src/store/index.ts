// src/store/index.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  CartItem,
  MenuItem,
  Order,
  OrderType,
  PaymentMethod,
  Printer,
  Table,
} from '../types';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { dollarsToCents } from '../lib/config';
import { MENU_ITEMS } from '../lib/menuData';

interface TenantContext {
  restaurantId: string | null;
  branchId: string | null;
  role?: string | null;
}

interface ReceiptTemplate {
  restaurantName: string;
  addressLine: string;
  phone: string;
  taxNumber: string;
  footerLine1: string;
  footerLine2: string;
  showOrderType: boolean;
  showStaffName: boolean;
}

interface AppState {
  user: any | null;
  activeRestaurantId: string | null;
  activeBranchId: string | null;
  activeRole: string | null;

  setUser: (user: any | null) => void;
  setActiveRestaurant: (
    restaurantId: string | null,
    branchId?: string | null
  ) => void;
  setTenantContext: (context: TenantContext) => void;
  logout: () => void;

  receiptTemplate: ReceiptTemplate;
  setReceiptTemplate: (data: Partial<ReceiptTemplate>) => void;
  resetLocalData: () => void;

  // Menu
  menuItems: MenuItem[];
  setMenuItems: (items: MenuItem[]) => void;
  addMenuItem: (item: MenuItem) => void;
  updateMenuItem: (id: string, data: Partial<MenuItem>) => void;
  deleteMenuItem: (id: string) => void;

  cart: CartItem[];
  orderType: OrderType;
  tableNumber?: number;
  paymentMethod: PaymentMethod;
  selectedPrinterId: string;
  discount: number;

  addToCart: (item: MenuItem) => void;
  removeFromCart: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  clearCart: () => void;
  setOrderType: (type: OrderType) => void;
  setTableNumber: (n?: number) => void;
  setPaymentMethod: (m: PaymentMethod) => void;
  setSelectedPrinter: (id: string) => void;
  setDiscount: (d: number) => void;

  subtotal: () => number;
  taxAmount: () => number;
  totalAmount: () => number;
  itemCount: () => number;

  orders: Order[];
  fetchOrders: () => Promise<void>;
  createOrder: () => Promise<Order | null>;
  updateOrderStatus: (id: string, status: Order['status']) => Promise<void>;

  printers: Printer[];
  setPrinters: (p: Printer[]) => void;
  addPrinter: (p: Printer) => void;
  removePrinter: (id: string) => void;

  tables: Table[];
  setTables: (t: Table[]) => void;
  updateTable: (n: number, data: Partial<Table>) => void;
}

let localOrderCounter = 2047;

function isUuid(value?: string | null) {
  return Boolean(
    value &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        value
      )
  );
}

function getRestaurantId(state: AppState) {
  return (
    state.activeRestaurantId ||
    state.user?.restaurant_id ||
    state.user?.user_metadata?.restaurant_id ||
    state.user?.app_metadata?.restaurant_id ||
    null
  );
}

function getBranchId(state: AppState) {
  return (
    state.activeBranchId ||
    state.user?.branch_id ||
    state.user?.user_metadata?.branch_id ||
    state.user?.app_metadata?.branch_id ||
    null
  );
}

function normalizeOrderType(value: any): OrderType {
  if (value === 'dine_in' || value === 'dine-in') {
    return 'dine-in';
  }

  return 'takeaway';
}

function normalizePaymentMethod(value: any): PaymentMethod {
  const allowed: PaymentMethod[] = ['cash', 'card', 'digital', 'split'];

  if (allowed.includes(value)) {
    return value;
  }

  return 'cash';
}

function normalizeOrderStatus(value: any): Order['status'] {
  const allowed: Order['status'][] = [
    'pending',
    'preparing',
    'ready',
    'completed',
    'cancelled',
  ];

  if (allowed.includes(value)) {
    return value;
  }

  return 'pending';
}

function mapDbOrder(row: any, itemsMap: Record<string, any[]> = {}): Order {
  const dbItems = itemsMap[row.id] || row.order_items || [];

  const items: CartItem[] = dbItems.map((item: any) => ({
    id: item.menu_item_id || item.id,
    name: item.name_snapshot || item.menu_items?.name || 'Item',
    price: Number(item.price_each ?? item.price ?? 0),
    category: item.preparation_area || item.menu_items?.category || 'Menu',
    emoji: '🍽️',
    tag: '',
    available: true,
    qty: Number(item.quantity || 1),
    notes: item.notes || undefined,
  }));

  return {
    id: row.id,
    order_number: Number(row.order_number || 0),
    table_number: row.table_number ? Number(row.table_number) : undefined,
    order_type: normalizeOrderType(row.order_type),
    items,
    subtotal: Number(row.subtotal || 0),
    tax: Number(row.tax || 0),
    discount: Number(row.discount_total || row.discount || 0),
    total: Number(row.total || 0),
    payment_method: normalizePaymentMethod(row.payment_method),
    status: normalizeOrderStatus(row.fulfillment_status || row.status),
    created_at: row.created_at,
    waiter_name: row.created_by ? 'Staff' : undefined,
  };
}

async function trySyncOrderToSupabase(order: Order, state: AppState) {
  const restaurantId = getRestaurantId(state);
  const branchId = getBranchId(state);

  if (!isSupabaseConfigured || !restaurantId) {
    console.log('Order saved locally. Supabase not configured or restaurant missing.');
    return;
  }

  try {
    const orderPaymentStatus =
      order.payment_method === 'card' || order.payment_method === 'split'
        ? 'pending'
        : 'paid';

    const orderPayload: any = {
      restaurant_id: restaurantId,
      branch_id: branchId,
      created_by: isUuid(state.user?.id) ? state.user.id : null,
      order_number: order.order_number,
      table_number: order.table_number ? String(order.table_number) : null,
      order_type: order.order_type === 'dine-in' ? 'dine_in' : 'takeaway',
      status: order.status,
      fulfillment_status: order.status,
      payment_status: orderPaymentStatus,
      subtotal: order.subtotal,
      tax: order.tax,
      discount_total: order.discount,
      total: order.total,
      source: 'android_pos',
      sync_status: 'synced',
      local_id: order.id,
    };

    const { data: createdOrder, error: orderError } = await supabase
      .from('orders')
      .insert(orderPayload)
      .select()
      .single();

    if (orderError || !createdOrder) {
      console.log('Supabase order sync failed:', orderError?.message);
      return;
    }

    const orderItemsPayload = order.items.map((item) => ({
      restaurant_id: restaurantId,
      branch_id: branchId,
      order_id: createdOrder.id,
      menu_item_id: isUuid(item.id) ? item.id : null,
      quantity: item.qty,
      price: item.price,
      price_each: item.price,
      line_total: Number((item.price * item.qty).toFixed(2)),
      name_snapshot: item.name,
      notes: item.notes || null,
      preparation_area: 'kitchen',
      status: 'pending',
    }));

    const { error: itemError } = await supabase
      .from('order_items')
      .insert(orderItemsPayload);

    if (itemError) {
      console.log('Supabase order items sync failed:', itemError.message);
    }

    const manualPaymentCompleted =
      order.payment_method === 'cash' || order.payment_method === 'digital';

    const paymentRecordStatus = manualPaymentCompleted ? 'completed' : 'pending';

    const { error: paymentError } = await supabase.from('payments').insert({
      restaurant_id: restaurantId,
      branch_id: branchId,
      order_id: createdOrder.id,
      amount: dollarsToCents(order.total),
      amount_cents: dollarsToCents(order.total),
      currency: 'USD',
      payment_method: order.payment_method,
      provider: order.payment_method === 'card' ? 'gateway_pending' : 'manual',
      payment_status: paymentRecordStatus,
      status: paymentRecordStatus,
      paid_at: manualPaymentCompleted ? new Date().toISOString() : null,
    });

    if (paymentError) {
      console.log('Supabase payment sync failed:', paymentError.message);
    }

    console.log('Order synced to Supabase:', createdOrder.id);
  } catch (error: any) {
    console.log('Order background sync error:', error?.message || error);
  }
}

const demoOrders: Order[] = [
  {
    id: 'demo_1',
    order_number: 2046,
    table_number: 5,
    order_type: 'dine-in',
    items: [
      {
        id: 'demo_item_1',
        name: 'Biryani',
        price: 24,
        category: 'Mains',
        emoji: '🍚',
        tag: '',
        available: true,
        qty: 2,
      },
    ],
    subtotal: 48,
    tax: 2.4,
    discount: 0,
    total: 50.4,
    payment_method: 'cash',
    status: 'completed',
    created_at: new Date().toISOString(),
    waiter_name: 'Aryan',
  },
  {
    id: 'demo_2',
    order_number: 2045,
    table_number: 2,
    order_type: 'dine-in',
    items: [
      {
        id: 'demo_item_2',
        name: 'Butter Chicken',
        price: 22,
        category: 'Mains',
        emoji: '🍛',
        tag: '',
        available: true,
        qty: 1,
      },
    ],
    subtotal: 22,
    tax: 1.1,
    discount: 0,
    total: 23.1,
    payment_method: 'card',
    status: 'completed',
    created_at: new Date().toISOString(),
    waiter_name: 'Priya',
  },
  {
    id: 'demo_3',
    order_number: 2044,
    table_number: undefined,
    order_type: 'takeaway',
    items: [
      {
        id: 'demo_item_3',
        name: 'Paneer Tikka',
        price: 18,
        category: 'Starters',
        emoji: '🧀',
        tag: '',
        available: true,
        qty: 2,
      },
    ],
    subtotal: 36,
    tax: 1.8,
    discount: 0,
    total: 37.8,
    payment_method: 'digital',
    status: 'preparing',
    created_at: new Date().toISOString(),
    waiter_name: 'Rohit',
  },
];

const defaultReceiptTemplate: ReceiptTemplate = {
  restaurantName: 'Restaurant POS',
  addressLine: 'Main Branch, City',
  phone: '+1 000 000 0000',
  taxNumber: 'TAX-0000',
  footerLine1: 'Thank you!',
  footerLine2: 'Visit again soon',
  showOrderType: true,
  showStaffName: true,
};

const defaultPrinters: Printer[] = [
  {
    id: 'printer_1',
    name: 'Default Counter Printer',
    type: 'wifi',
    address: '192.168.1.105',
    location: 'Counter',
    isDefault: true,
  },
  {
    id: 'printer_2',
    name: 'Kitchen Printer',
    type: 'wifi',
    address: '192.168.1.106',
    location: 'Kitchen',
    isDefault: false,
  },
];

function createDefaultTables(): Table[] {
  return Array.from({ length: 12 }, (_, i) => ({
    number: i + 1,
    status: [2, 5, 8].includes(i + 1)
      ? 'occupied'
      : i + 1 === 4
        ? 'reserved'
        : 'free',
    covers: [2, 5, 8].includes(i + 1)
      ? Math.floor(Math.random() * 4) + 1
      : 0,
  })) as Table[];
}


export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
  user: null,
  activeRestaurantId: null,
  activeBranchId: null,
  activeRole: null,

  setUser: (user) => set({ user }),

  setActiveRestaurant: (restaurantId, branchId = null) =>
    set({
      activeRestaurantId: restaurantId,
      activeBranchId: branchId || null,
    }),

  setTenantContext: (context) =>
    set({
      activeRestaurantId: context.restaurantId,
      activeBranchId: context.branchId,
      activeRole: context.role || null,
    }),

  logout: () => {
    if (isSupabaseConfigured) {
      supabase.auth.signOut().catch((error) => {
        console.log('Supabase sign out failed:', error?.message || error);
      });
    }

    set({
      user: null,
      activeRestaurantId: null,
      activeBranchId: null,
      activeRole: null,
      cart: [],
      tableNumber: undefined,
      discount: 0,
    });
  },

  receiptTemplate: defaultReceiptTemplate,

  setReceiptTemplate: (data) =>
    set({
      receiptTemplate: {
        ...get().receiptTemplate,
        ...data,
      },
    }),

  resetLocalData: () =>
    set({
      cart: [],
      orders: demoOrders,
      menuItems: MENU_ITEMS,
      receiptTemplate: defaultReceiptTemplate,
      printers: defaultPrinters,
      tables: createDefaultTables(),
      selectedPrinterId: 'printer_1',
      tableNumber: undefined,
      orderType: 'dine-in',
      paymentMethod: 'cash',
      discount: 0,
    }),

  menuItems: MENU_ITEMS,

  setMenuItems: (items) => set({ menuItems: items }),

  addMenuItem: (item) =>
    set({
      menuItems: [item, ...get().menuItems],
    }),

  updateMenuItem: (id, data) =>
    set({
      menuItems: get().menuItems.map((item) =>
        item.id === id ? { ...item, ...data } : item
      ),
      cart: get().cart.map((item) =>
        item.id === id ? { ...item, ...data } : item
      ),
    }),

  deleteMenuItem: (id) =>
    set({
      menuItems: get().menuItems.filter((item) => item.id !== id),
      cart: get().cart.filter((item) => item.id !== id),
    }),

  cart: [],
  orderType: 'dine-in',
  tableNumber: undefined,
  paymentMethod: 'cash',
  selectedPrinterId: 'printer_1',
  discount: 0,

  addToCart: (item) => {
    if (item.available === false) {
      return;
    }

    const cart = get().cart;
    const existing = cart.find((c) => c.id === item.id);

    if (existing) {
      set({
        cart: cart.map((c) =>
          c.id === item.id ? { ...c, qty: c.qty + 1 } : c
        ),
      });
    } else {
      set({
        cart: [...cart, { ...item, qty: 1 }],
      });
    }
  },

  removeFromCart: (id) =>
    set({
      cart: get().cart.filter((c) => c.id !== id),
    }),

  updateQty: (id, qty) => {
    if (qty <= 0) {
      get().removeFromCart(id);
      return;
    }

    set({
      cart: get().cart.map((c) => (c.id === id ? { ...c, qty } : c)),
    });
  },

  clearCart: () =>
    set({
      cart: [],
      tableNumber: undefined,
      discount: 0,
    }),

  setOrderType: (type) => set({ orderType: type }),
  setTableNumber: (n) => set({ tableNumber: n }),
  setPaymentMethod: (m) => set({ paymentMethod: m }),
  setSelectedPrinter: (id) => set({ selectedPrinterId: id }),
  setDiscount: (d) =>
    set({
      discount: Math.max(0, Number(d) || 0),
    }),

  subtotal: () =>
    Number(
      get()
        .cart.reduce((sum, item) => sum + item.price * item.qty, 0)
        .toFixed(2)
    ),

  taxAmount: () => Number((get().subtotal() * 0.05).toFixed(2)),

  totalAmount: () =>
    Number(
      Math.max(
        0,
        get().subtotal() + get().taxAmount() - get().discount
      ).toFixed(2)
    ),

  itemCount: () => get().cart.reduce((sum, item) => sum + item.qty, 0),

  orders: demoOrders,

  fetchOrders: async () => {
    const state = get();
    const restaurantId = getRestaurantId(state);

    if (!isSupabaseConfigured || !restaurantId) {
      return;
    }

    const { data: ordersData, error: ordersError } = await supabase
      .from('orders')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (ordersError) {
      console.log('Fetch orders error:', ordersError.message);
      return;
    }

    if (!ordersData || ordersData.length === 0) {
      return;
    }

    const orderIds = ordersData.map((order: any) => order.id);

    const { data: itemsData, error: itemsError } = await supabase
      .from('order_items')
      .select('*')
      .in('order_id', orderIds);

    if (itemsError) {
      console.log('Fetch order items error:', itemsError.message);
    }

    const itemsMap: Record<string, any[]> = {};

    (itemsData || []).forEach((item: any) => {
      if (!itemsMap[item.order_id]) {
        itemsMap[item.order_id] = [];
      }

      itemsMap[item.order_id].push(item);
    });

    set({
      orders: ordersData.map((order: any) => mapDbOrder(order, itemsMap)),
    });
  },

  createOrder: async () => {
    const state = get();

    if (state.cart.length === 0) {
      console.log('Create order blocked: cart empty');
      return null;
    }

    const subtotal = get().subtotal();
    const tax = get().taxAmount();
    const discount = get().discount;
    const total = get().totalAmount();

    const maxExistingOrderNumber = Math.max(
      localOrderCounter,
      ...state.orders.map((order) => Number(order.order_number || 0))
    );

    localOrderCounter = maxExistingOrderNumber + 1;

    const newOrder: Order = {
      id: `local_${Date.now()}`,
      order_number: localOrderCounter,
      table_number: state.orderType === 'dine-in' ? state.tableNumber : undefined,
      order_type: state.orderType,
      items: state.cart.map((item) => ({ ...item })),
      subtotal,
      tax,
      discount,
      total,
      payment_method: state.paymentMethod,
      status: 'pending',
      created_at: new Date().toISOString(),
      printer_id: state.selectedPrinterId,
      waiter_name:
        state.user?.user_metadata?.name ||
        state.user?.user_metadata?.full_name ||
        state.user?.email ||
        'POS User',
    };

    set((s) => ({
      orders: [newOrder, ...s.orders],
      cart: [],
      tableNumber: undefined,
      discount: 0,
    }));

    console.log('Local order created:', newOrder.order_number);

    trySyncOrderToSupabase(newOrder, state);

    return newOrder;
  },

  updateOrderStatus: async (id, status) => {
    set({
      orders: get().orders.map((order) =>
        order.id === id ? { ...order, status } : order
      ),
    });

    if (!isSupabaseConfigured || id.startsWith('local_')) {
      return;
    }

    const { error } = await supabase
      .from('orders')
      .update({
        status,
        fulfillment_status: status,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (error) {
      console.log('Update order status error:', error.message);
    }
  },

  printers: defaultPrinters,

  setPrinters: (printers) => set({ printers }),

  addPrinter: (printer) =>
    set({
      printers: [...get().printers, printer],
    }),

  removePrinter: (id) =>
    set({
      printers: get().printers.filter((printer) => printer.id !== id),
    }),

  tables: createDefaultTables(),

  setTables: (tables) => set({ tables }),

  updateTable: (n, data) =>
    set({
      tables: get().tables.map((table) =>
        table.number === n ? { ...table, ...data } : table
      ),
    }),
}),
    {
      name: 'rpos-local-storage-v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      partialize: (state) => ({
        user: state.user,
        activeRestaurantId: state.activeRestaurantId,
        activeBranchId: state.activeBranchId,
        activeRole: state.activeRole,
        menuItems: state.menuItems,
        orders: state.orders,
        printers: state.printers,
        tables: state.tables,
        receiptTemplate: state.receiptTemplate,
        selectedPrinterId: state.selectedPrinterId,
      }),
    }
  )
);
