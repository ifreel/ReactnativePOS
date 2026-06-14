// src/lib/menuData.ts
import { MenuItem } from '../types';

export const MENU_ITEMS: MenuItem[] = [
  // Starters
  { id: 's1', name: 'Paneer Tikka', price: 180, category: 'Starters', emoji: '🧀', tag: 'Veg', available: true, description: 'Cottage cheese marinated in spiced yogurt, grilled in tandoor' },
  { id: 's2', name: 'Tandoori Chicken', price: 280, category: 'Starters', emoji: '🍗', tag: 'Bestseller', available: true, description: 'Half chicken marinated overnight, cooked in clay oven' },
  { id: 's3', name: 'Samosa (2 pcs)', price: 60, category: 'Starters', emoji: '🥟', tag: 'Veg', available: true },
  { id: 's4', name: 'Fish Tikka', price: 260, category: 'Starters', emoji: '🐟', tag: '', available: true },
  { id: 's5', name: 'Veg Seekh Kebab', price: 160, category: 'Starters', emoji: '🌿', tag: 'Veg', available: true },

  // Mains
  { id: 'm1', name: 'Butter Chicken', price: 220, category: 'Mains', emoji: '🍛', tag: 'Bestseller', available: true, description: 'Tender chicken in rich tomato-butter gravy' },
  { id: 'm2', name: 'Biryani', price: 240, category: 'Mains', emoji: '🍚', tag: 'Bestseller', available: true, description: 'Fragrant basmati rice with spices, served with raita' },
  { id: 'm3', name: 'Dal Makhani', price: 160, category: 'Mains', emoji: '🫘', tag: 'Veg', available: true, description: 'Slow-cooked black lentils in cream and butter' },
  { id: 'm4', name: 'Palak Paneer', price: 180, category: 'Mains', emoji: '🥬', tag: 'Veg', available: true },
  { id: 'm5', name: 'Mutton Rogan Josh', price: 320, category: 'Mains', emoji: '🍖', tag: '', available: true },
  { id: 'm6', name: 'Chole Bhature', price: 140, category: 'Mains', emoji: '🍽️', tag: 'Veg', available: true },

  // Breads
  { id: 'b1', name: 'Butter Naan', price: 40, category: 'Breads', emoji: '🫓', tag: '', available: true },
  { id: 'b2', name: 'Garlic Naan', price: 50, category: 'Breads', emoji: '🧄', tag: 'Popular', available: true },
  { id: 'b3', name: 'Tandoori Roti', price: 30, category: 'Breads', emoji: '🌕', tag: '', available: true },
  { id: 'b4', name: 'Paratha', price: 60, category: 'Breads', emoji: '🥙', tag: 'Veg', available: true },

  // Drinks
  { id: 'd1', name: 'Lassi', price: 80, category: 'Drinks', emoji: '🥛', tag: 'Chilled', available: true },
  { id: 'd2', name: 'Mango Lassi', price: 100, category: 'Drinks', emoji: '🥭', tag: 'Seasonal', available: true },
  { id: 'd3', name: 'Masala Chai', price: 40, category: 'Drinks', emoji: '☕', tag: '', available: true },
  { id: 'd4', name: 'Fresh Lime Soda', price: 60, category: 'Drinks', emoji: '🍋', tag: '', available: true },
  { id: 'd5', name: 'Coke / Pepsi', price: 50, category: 'Drinks', emoji: '🥤', tag: '', available: true },

  // Desserts
  { id: 'de1', name: 'Gulab Jamun (2)', price: 90, category: 'Desserts', emoji: '🍮', tag: 'Sweet', available: true },
  { id: 'de2', name: 'Kheer', price: 80, category: 'Desserts', emoji: '🍚', tag: 'Veg', available: true },
  { id: 'de3', name: 'Ice Cream', price: 70, category: 'Desserts', emoji: '🍨', tag: '', available: true },
];

export const CATEGORIES = ['All', 'Starters', 'Mains', 'Breads', 'Drinks', 'Desserts'];
