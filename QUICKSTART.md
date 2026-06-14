# 🚀 Quick Start Checklist

## Before You Start
- [ ] Node.js 16+ installed
- [ ] npm or yarn ready
- [ ] Expo CLI installed: `npm install -g expo-cli`
- [ ] Supabase account created (free.supabase.com)
- [ ] Google account for OAuth testing

---

## Step 1: Clone & Install (5 min)
```bash
git clone <repo-url>
cd restaurant-pos
npm install
```
- [ ] All dependencies installed
- [ ] No error messages

---

## Step 2: Setup Supabase (15 min)
Follow `SUPABASE_SETUP.md`:

- [ ] Create Supabase project
- [ ] Copy SUPABASE_URL & ANON_KEY
- [ ] Create `.env.local` file
- [ ] Run SQL scripts (menu_items, orders, printers, tables)
- [ ] Enable Google OAuth
- [ ] Get GOOGLE_CLIENT_ID

---

## Step 3: Configure App (5 min)
```bash
# Copy environment file
cp .env.example .env.local

# Edit with your credentials
nano .env.local
```

Fill in:
```env
EXPO_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=xxx.apps.googleusercontent.com
```

- [ ] All 3 credentials added
- [ ] No missing values

---

## Step 4: Run Development Server (3 min)
```bash
npm start
```

You should see:
```
▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄
   Expo Go
▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄

> Localhost (Internal): exp://127.0.0.1:19000
```

- [ ] Server running without errors
- [ ] Can see QR code

---

## Step 5: Test on Device (5 min)

### Option A: iOS
```bash
npm run ios
# or press 'i' in terminal
```

### Option B: Android
```bash
npm run android
# or press 'a' in terminal
```

### Option C: Expo Go (Quick)
1. Download "Expo Go" app
2. Scan QR code from terminal
3. Wait for app to load (~30 sec)

- [ ] App loads successfully
- [ ] No red error screens
- [ ] See login screen

---

## Step 6: Test Login (3 min)
1. Tap "Continue with Google"
2. Select your Google account
3. Allow permissions
4. Should redirect to Menu screen

- [ ] Login works
- [ ] Session persisted
- [ ] Can see Menu tab

---

## Step 7: Quick Feature Test (10 min)

### Menu Tab
- [ ] See categories (All, Starters, etc.)
- [ ] Search works
- [ ] Can add items to cart
- [ ] Snackbar shows item count

### Cart Tab
- [ ] Items display correctly
- [ ] Can adjust quantities
- [ ] Total calculates correctly
- [ ] Can select payment method
- [ ] Can select printer

### Orders Tab
- [ ] Shows sample orders
- [ ] Can filter by status
- [ ] Reprint button works (logs to console)

### Kitchen Tab
- [ ] Shows active orders
- [ ] Timer counts up
- [ ] Can mark orders ready

### Reports Tab
- [ ] Revenue chart displays
- [ ] Top items show
- [ ] Payment breakdown visible

---

## Step 8: Setup Printer (Optional - 5 min)

If you have a Bluetooth thermal printer:

1. Pair printer in device Bluetooth settings
2. Get printer MAC address
3. Update in `src/store/index.ts`:

```typescript
printers: [
  {
    id: 'printer_1',
    name: 'Your Printer Name',
    type: 'bluetooth',
    address: 'XX:XX:XX:XX:XX:XX', // Your MAC address
    location: 'Counter',
    isDefault: true,
  },
  // ...
]
```

4. In Cart screen, select printer
5. Tap "Charge" → Should print receipt

- [ ] Printer detected
- [ ] Receipt printed correctly
- [ ] Format looks good

---

## Step 9: Customize (As Needed)

### Change Theme Colors
Edit `src/lib/theme.ts`:
- [ ] Update Colors object
- [ ] Test all screens look good

### Update Menu Items
Edit `src/lib/menuData.ts` or Supabase:
- [ ] Add your restaurant items
- [ ] Update prices
- [ ] Set correct emojis

### Update Restaurant Name
Search for "SPICE GARDEN" and replace:
- [ ] In `src/lib/printer.ts` (receipt header)
- [ ] In `LoginScreen.tsx` (branding)
- [ ] In README.md (documentation)

---

## Step 10: Build for Production (Optional)

### Generate Signed APK (Android)
```bash
eas build --platform android
```

### Build IPA (iOS)
```bash
eas build --platform ios
```

### Deploy to Expo
```bash
eas submit --platform android
```

---

## 🎯 You're Ready!

Your Restaurant POS is now:
- ✅ Fully functional
- ✅ Ready to customize
- ✅ Connected to Supabase backend
- ✅ Secured with OAuth
- ✅ Printing receipts

---

## 🆘 Quick Troubleshooting

| Issue | Solution |
|-------|----------|
| "Cannot find module" | `npm install` |
| "Supabase key invalid" | Check .env.local values |
| "Login redirect fails" | Verify redirect URL in Supabase |
| "App won't start" | `npm start --clear` |
| "Printer not found" | Check device Bluetooth settings |
| "Port 8081 in use" | `lsof -i :8081` then `kill -9 <PID>` |

---

## 📚 Key Files to Know

| File | Purpose |
|------|---------|
| `App.tsx` | Root component & auth listener |
| `src/store/index.ts` | Global state (cart, orders, etc.) |
| `src/lib/supabase.ts` | Database client |
| `src/lib/printer.ts` | Receipt formatting & printing |
| `src/screens/MenuScreen.tsx` | Order taking |
| `src/screens/CartScreen.tsx` | Checkout |
| `src/screens/KitchenScreen.tsx` | Order management |

---

## 🚀 Next Steps After Setup

1. **Integrate Real Payment Gateway**
   - Razorpay, Stripe, or local processor
   - Update `CartScreen.tsx` payment flow

2. **Add Inventory Management**
   - Track stock levels
   - Alert when items low

3. **Implement Analytics**
   - Send to Mixpanel or Firebase
   - Track user behavior

4. **Multi-user Roles**
   - Manager dashboard
   - Waiter vs Chef views
   - Sales staff analytics

5. **Offline Mode**
   - Use SQLite for local cache
   - Sync when connection restored

---

**Everything is ready. Happy coding! 🍽️**
