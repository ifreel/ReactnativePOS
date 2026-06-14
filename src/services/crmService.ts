import { supabase } from '../lib/supabase';

export async function upsertCustomer({
  restaurantId,
  name,
  phone,
  orderAmount,
}: {
  restaurantId: string;
  name?: string;
  phone: string;
  orderAmount: number;
}) {
  const { data: existing } = await supabase
    .from('customers')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .eq('phone', phone)
    .maybeSingle();

  if (!existing) {
    const { error } = await supabase.from('customers').insert({
      restaurant_id: restaurantId,
      name: name || null,
      phone,
      visit_count: 1,
      total_spent: orderAmount,
      loyalty_points: Math.floor(orderAmount / 10),
    });

    if (error) throw error;
    return;
  }

  const { error } = await supabase
    .from('customers')
    .update({
      name: existing.name || name,
      visit_count: (existing.visit_count || 0) + 1,
      total_spent: Number(existing.total_spent || 0) + orderAmount,
      loyalty_points:
        Number(existing.loyalty_points || 0) +
        Math.floor(orderAmount / 10),
    })
    .eq('id', existing.id);

  if (error) throw error;
}