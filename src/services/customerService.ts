import { supabase } from '../lib/supabase';
import { Customer } from '../types/customer';

export async function getCustomers(
  restaurantId: string
): Promise<Customer[]> {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .order('total_spent', { ascending: false });

  if (error) throw error;

  return data || [];
}

export async function getCustomer(customerId: string) {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .eq('id', customerId)
    .single();

  if (error) throw error;

  return data;
}

export async function getCustomerVisits(customerId: string) {
  const { data, error } = await supabase
    .from('customer_visits')
    .select('*')
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return data || [];
}