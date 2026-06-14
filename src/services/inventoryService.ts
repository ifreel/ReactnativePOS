import { supabase } from '../lib/supabase';

export async function getInventoryItems(
  restaurantId: string
) {
  const { data, error } = await supabase
    .from('inventory_items')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .order('name');

  if (error) throw error;

  return data;
}

export async function createInventoryItem({
  restaurantId,
  name,
  unit,
  currentStock,
  minimumStock,
}: any) {
  const { data, error } = await supabase
    .from('inventory_items')
    .insert({
      restaurant_id: restaurantId,
      name,
      unit,
      current_stock: currentStock,
      minimum_stock: minimumStock,
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}
export async function getRecipeForMenuItem(
  menuItemId: string
) {
  const { data, error } = await supabase
    .from('menu_item_recipes')
    .select(`
      *,
      inventory_items(*)
    `)
    .eq('menu_item_id', menuItemId);

  if (error) throw error;

  return data;
}

export async function consumeInventory(
  menuItemId: string,
  qty: number
) {
  const recipe =
    await getRecipeForMenuItem(menuItemId);

  for (const ingredient of recipe) {
    const consumeQty =
      Number(ingredient.quantity) * qty;

    const current =
      Number(
        ingredient.inventory_items
          .current_stock
      );

    await supabase
      .from('inventory_items')
      .update({
        current_stock:
          current - consumeQty,
      })
      .eq(
        'id',
        ingredient.inventory_item_id
      );
  }
}