import { supabase } from '../lib/supabase';

export async function getExpenses(
  restaurantId: string
) {
  const { data, error } = await supabase
    .from('expenses')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .order('expense_date', {
      ascending: false,
    });

  if (error) throw error;

  return data || [];
}

export async function createExpense(
  payload: any
) {
  const { data, error } = await supabase
    .from('expenses')
    .insert(payload)
    .select()
    .single();

  if (error) throw error;

  return data;
}