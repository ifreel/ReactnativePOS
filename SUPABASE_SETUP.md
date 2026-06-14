# 🔧 Supabase Setup Guide

Complete step-by-step guide to configure Supabase for the Restaurant POS app.

---

## Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click **"New Project"**
3. Fill in:
   - **Name**: `restaurant-pos`
   - **Database Password**: Save this securely!
   - **Region**: Choose closest to you
4. Click **"Create new project"**
5. Wait 2-3 minutes for provisioning

---

## Step 2: Get API Credentials

1. In Supabase dashboard, go to **Settings** → **API**
2. Copy these values to `.env.local`:

```env
EXPO_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...xxxxx
```

---

## Step 3: Create Database Tables

### Go to **SQL Editor** and run:

#### Table 1: Menu Items

```sql
CREATE TABLE menu_items (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  category TEXT NOT NULL,
  emoji TEXT,
  tag TEXT,
  available BOOLEAN DEFAULT true,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Insert sample data
INSERT INTO menu_items (id, name, price, category, emoji, tag, description) VALUES
('m1', 'Butter Chicken', 220, 'Mains', '🍛', 'Bestseller', 'Tender chicken in rich tomato-butter gravy'),
('m2', 'Biryani', 240, 'Mains', '🍚', 'Bestseller', 'Fragrant basmati rice with spices'),
('s1', 'Paneer Tikka', 180, 'Starters', '🧀', 'Veg', 'Cottage cheese marinated in spiced yogurt'),
('s2', 'Tandoori Chicken', 280, 'Starters', '🍗', 'Bestseller', 'Half chicken cooked in clay oven'),
('b1', 'Butter Naan', 40, 'Breads', '🫓', '', 'Soft naan with butter'),
('b2', 'Garlic Naan', 50, 'Breads', '🧄', 'Popular', 'Fragrant naan with fresh garlic'),
('d1', 'Lassi', 80, 'Drinks', '🥛', 'Chilled', 'Creamy yogurt drink'),
('d2', 'Mango Lassi', 100, 'Drinks', '🥭', 'Seasonal', 'Sweet mango lassi'),
('de1', 'Gulab Jamun', 90, 'Desserts', '🍮', 'Sweet', 'Soft milk solids in sugar syrup'),
('de2', 'Kheer', 80, 'Desserts', '🍚', 'Veg', 'Rice pudding with cardamom');

-- Enable RLS (Row Level Security)
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can read menu items
CREATE POLICY "Anyone can read menu items" ON menu_items
  FOR SELECT USING (true);
```

#### Table 2: Orders

```sql
CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  order_number INTEGER NOT NULL UNIQUE,
  table_number INTEGER,
  order_type TEXT NOT NULL CHECK (order_type IN ('dine-in', 'takeaway')),
  items JSONB NOT NULL,
  subtotal INTEGER NOT NULL,
  tax INTEGER NOT NULL,
  discount INTEGER DEFAULT 0,
  total INTEGER NOT NULL,
  payment_method TEXT NOT NULL,
  split_payment JSONB,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'preparing', 'ready', 'completed', 'cancelled')),
  user_id UUID REFERENCES auth.users(id),
  waiter_name TEXT,
  printer_id TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);

-- Enable RLS
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own orders
CREATE POLICY "Users can read own orders" ON orders
  FOR SELECT USING (auth.uid() = user_id);

-- Policy: Users can insert their own orders
CREATE POLICY "Users can insert own orders" ON orders
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own orders
CREATE POLICY "Users can update own orders" ON orders
  FOR UPDATE USING (auth.uid() = user_id);
```

#### Table 3: Printers

```sql
CREATE TABLE printers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('bluetooth', 'wifi', 'usb')),
  address TEXT NOT NULL,
  location TEXT,
  user_id UUID REFERENCES auth.users(id),
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE printers ENABLE ROW LEVEL SECURITY;

-- Policy: Users can manage their printers
CREATE POLICY "Users can manage own printers" ON printers
  FOR ALL USING (auth.uid() = user_id);

-- Insert default printers
INSERT INTO printers (id, name, type, address, location, is_default) VALUES
('printer_1', 'Epson TM-T82', 'bluetooth', '00:11:22:33:44:55', 'Counter', true),
('printer_2', 'Star TSP143', 'wifi', '192.168.1.105', 'Kitchen', false),
('printer_3', 'Zebra ZD220', 'usb', 'USB001', 'Bar', false);
```

#### Table 4: Tables (Dine-in Management)

```sql
CREATE TABLE restaurant_tables (
  number INTEGER PRIMARY KEY,
  status TEXT DEFAULT 'free' CHECK (status IN ('free', 'occupied', 'reserved')),
  current_order_id TEXT REFERENCES orders(id),
  covers INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Insert tables
INSERT INTO restaurant_tables (number, status, covers) VALUES
(1, 'free', 0),
(2, 'occupied', 2),
(3, 'free', 0),
(4, 'reserved', 0),
(5, 'occupied', 4),
(6, 'free', 0),
(7, 'free', 0),
(8, 'occupied', 3),
(9, 'free', 0),
(10, 'free', 0),
(11, 'free', 0),
(12, 'free', 0);

-- Enable RLS
ALTER TABLE restaurant_tables ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can read table status
CREATE POLICY "Anyone can read tables" ON restaurant_tables
  FOR SELECT USING (true);
```

---

## Step 4: Setup Authentication

### Enable Google OAuth:

1. Go to **Authentication** → **Providers**
2. Enable **Google**
3. Add OAuth credentials:
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Create new OAuth 2.0 Client ID for Android/iOS
   - Copy **Client ID** to `.env.local`:

```env
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your-client-id.apps.googleusercontent.com
```

4. In Supabase Auth settings, paste Google OAuth credentials
5. Add redirect URL: `restaurant-pos://` (for Expo)

---

## Step 5: Create Storage Bucket (Optional)

For receipt images/exports:

1. Go to **Storage** → **New bucket**
2. Name: `receipts`
3. Set to **Public** for easy access
4. Create folder structure:
   - `receipts/invoices/`
   - `receipts/exports/`

---

## Step 6: Verify Data

### Check your data:

1. **SQL Editor** → Run:
```sql
SELECT * FROM menu_items LIMIT 5;
SELECT * FROM restaurant_tables;
SELECT COUNT(*) as total_printers FROM printers;
```

2. **Data Editor** → Browse each table visually

---

## Step 7: Update App Config

Update `src/lib/supabase.ts` if needed:

```typescript
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ExpoSecureStoreAdapter as any,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
```

---

## Step 8: Test Connection

In your app terminal:

```bash
npm start
```

1. Tap "Continue with Google"
2. Sign in with your Google account
3. Check Supabase **Auth** → **Users** tab
4. Should see your user created

---

## 🔒 Security Checklist

- ✅ RLS enabled on all tables
- ✅ ANON_KEY restricted to SELECT on public tables
- ✅ SERVICE_KEY never exposed in app
- ✅ Google OAuth configured
- ✅ Redirect URLs whitelisted
- ✅ CORS enabled for your domain

---

## 📊 Useful Queries

### Get today's revenue:
```sql
SELECT SUM(total) as revenue FROM orders 
WHERE status = 'completed' 
AND DATE(created_at) = CURRENT_DATE;
```

### Get top selling items:
```sql
SELECT item->>'name' as item, COUNT(*) as count 
FROM orders, jsonb_array_elements(items) as item
WHERE status = 'completed'
GROUP BY item->>'name'
ORDER BY count DESC
LIMIT 5;
```

### Get order stats:
```sql
SELECT 
  status,
  COUNT(*) as count,
  AVG(total) as avg_total,
  MAX(total) as max_total
FROM orders
WHERE DATE(created_at) = CURRENT_DATE
GROUP BY status;
```

---

## 🆘 Troubleshooting

### Auth fails with "Invalid credentials"
- Check ANON_KEY is correct
- Verify redirect URL matches app scheme
- Clear cache: `expo start --clear`

### Can't read menu items
- Check RLS policies allow SELECT
- Verify menu_items table exists
- Run: `SELECT * FROM menu_items LIMIT 1;`

### Orders not saving
- Check user_id is set correctly
- Verify RLS policies allow INSERT
- Check user_id FK constraint
- Review Supabase logs in **Logs** tab

### Printers not loading
- Ensure printers table exists
- Check printer_id format matches
- Verify user_id in store matches auth

---

## 📚 Next Steps

1. Customize menu items for your restaurant
2. Set up real printer addresses
3. Configure table layout for your venue
4. Test OAuth flow end-to-end
5. Set up backups in Supabase settings
6. Enable point-in-time recovery (PITR)

---

**✅ You're all set! Build amazing POS experiences.** 🚀
