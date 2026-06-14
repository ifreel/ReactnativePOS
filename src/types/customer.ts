export interface Customer {
  id: string;
  restaurant_id: string;

  name: string | null;
  phone: string;
  email?: string | null;

  loyalty_points: number;
  visit_count: number;
  total_spent: number;

  created_at: string;
  updated_at?: string;
}