import { supabase } from '../lib/supabase';

export async function getSuppliers(
  restaurantId: string
) {
  const { data, error } = await supabase
    .from('suppliers')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .order('name');

  if (error) throw error;

  return data || [];
}

export async function createSupplier(
  payload: any
) {
  const { data, error } = await supabase
    .from('suppliers')
    .insert(payload)
    .select()
    .single();

  if (error) throw error;

  return data;
}