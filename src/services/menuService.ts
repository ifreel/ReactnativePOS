// src/services/menuService.ts
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { MenuItem } from '../types';
import { MENU_ITEMS } from '../lib/menuData';

function getEmojiByCategory(category?: string) {
  switch ((category || '').toLowerCase()) {
    case 'starters':
      return '🥘';
    case 'mains':
      return '🍛';
    case 'breads':
      return '🫓';
    case 'drinks':
      return '🥤';
    case 'desserts':
      return '🍮';
    default:
      return '🍽️';
  }
}

function getTagByName(name?: string) {
  const lower = (name || '').toLowerCase();

  if (lower.includes('biryani')) return 'Bestseller';
  if (lower.includes('butter chicken')) return 'Popular';
  if (lower.includes('paneer')) return 'Veg';
  if (lower.includes('lassi')) return 'Chilled';

  return '';
}

export function mapDbMenuItem(row: any): MenuItem {
  return {
    id: row.id,
    name: row.name || 'Menu Item',
    price: Number(row.price || 0),
    category: row.category || 'Menu',
    emoji: getEmojiByCategory(row.category),
    tag: getTagByName(row.name),
    available: row.is_available !== false,
    description: row.description || '',
  };
}

export function getCategoriesFromMenu(items: MenuItem[]) {
  const unique = Array.from(
    new Set(items.map((item) => item.category).filter(Boolean))
  );

  return ['All', ...unique];
}

export async function fetchMenuItemsForRestaurant(restaurantId: string) {
  if (!isSupabaseConfigured || !restaurantId) {
    return {
      items: MENU_ITEMS,
      source: 'fallback' as const,
      error: null,
    };
  }

  const { data, error } = await supabase
    .from('menu_items')
    .select(
      'id, restaurant_id, name, price, category, image_url, is_available, created_at'
    )
    .eq('restaurant_id', restaurantId)
    .order('created_at', { ascending: true });

  if (error) {
    console.log('Menu fetch blocked or failed:', error.message);

    return {
      items: MENU_ITEMS,
      source: 'fallback' as const,
      error,
    };
  }

  if (!data || data.length === 0) {
    return {
      items: MENU_ITEMS,
      source: 'fallback' as const,
      error: null,
    };
  }

  return {
    items: data.map(mapDbMenuItem),
    source: 'supabase' as const,
    error: null,
  };
}
