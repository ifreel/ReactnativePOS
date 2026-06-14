// src/lib/paymentService.ts
import { supabase } from './supabase';
import { Order, CartItem, PaymentMethod } from '../types';

export interface CreateOrderPayload {
  restaurant_id: string;
  created_by: string;
  table_number?: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  payment_method: PaymentMethod;
  split_payment?: {
    cash: number;
    card: number;
    digital: number;
  };
}

export interface CreatePaymentPayload {
  restaurant_id: string;
  order_id: string;
  amount: number;
  currency: string;
  payment_method: PaymentMethod;
  razorpay_payment_id?: string;
  razorpay_order_id?: string;
}

/**
 * Create a new order in Supabase
 */
export async function createOrder(payload: CreateOrderPayload) {
  try {
    const { data, error } = await supabase
      .from('orders')
      .insert([
        {
          restaurant_id: payload.restaurant_id,
          created_by: payload.created_by,
          table_number: payload.table_number,
          subtotal: payload.subtotal,
          tax: payload.tax,
          total: payload.total,
          status: 'pending',
          items: payload.items, // Store items as JSON
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return { success: true, order: data };
  } catch (error: any) {
    console.error('Error creating order:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Create a payment record
 */
export async function createPayment(payload: CreatePaymentPayload) {
  try {
    const { data, error } = await supabase
      .from('payments')
      .insert([
        {
          restaurant_id: payload.restaurant_id,
          order_id: payload.order_id,
          amount: payload.amount,
          currency: payload.currency,
          status: 'completed',
          razorpay_payment_id: payload.razorpay_payment_id,
          razorpay_order_id: payload.razorpay_order_id,
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return { success: true, payment: data };
  } catch (error: any) {
    console.error('Error creating payment:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Update order status to 'paid'
 */
export async function updateOrderStatus(
  orderId: string,
  status: 'pending' | 'in_kitchen' | 'ready' | 'served' | 'paid'
) {
  try {
    const { data, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw error;
    return { success: true, order: data };
  } catch (error: any) {
    console.error('Error updating order status:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Get order by ID
 */
export async function getOrder(orderId: string) {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (error) throw error;
    return { success: true, order: data };
  } catch (error: any) {
    console.error('Error fetching order:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Get all orders for a restaurant
 */
export async function getRestaurantOrders(restaurantId: string) {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { success: true, orders: data };
  } catch (error: any) {
    console.error('Error fetching orders:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Get menu items for a restaurant
 */
export async function getMenuItems(restaurantId: string) {
  try {
    const { data, error } = await supabase
      .from('menu_items')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .eq('is_available', true)
      .order('category');

    if (error) throw error;
    return { success: true, items: data };
  } catch (error: any) {
    console.error('Error fetching menu:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Process payment (handles all payment methods)
 */
export async function processPayment(
  orderId: string,
  restaurantId: string,
  amount: number,
  paymentMethod: PaymentMethod,
  splitPayment?: { cash: number; card: number; digital: number }
) {
  try {
    // Step 1: Create payment record
    const paymentResult = await createPayment({
      restaurant_id: restaurantId,
      order_id: orderId,
      amount,
      currency: 'USD',
      payment_method: paymentMethod,
    });

    if (!paymentResult.success) {
      throw new Error(paymentResult.error);
    }

    // Step 2: Update order status to 'paid'
    const statusResult = await updateOrderStatus(orderId, 'paid');

    if (!statusResult.success) {
      throw new Error(statusResult.error);
    }

    return {
      success: true,
      payment: paymentResult.payment,
      order: statusResult.order,
    };
  } catch (error: any) {
    console.error('Error processing payment:', error);
    return { success: false, error: error.message };
  }
}
