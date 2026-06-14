# Google Auth Setup for Restaurant POS SaaS

## 1) Supabase environment variables

Create a local `.env` file:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
```

Restart Expo after changing `.env`:

```bash
npx expo start --clear
```

## 2) Supabase Google provider

In Supabase Dashboard:

1. Go to Authentication > Providers > Google.
2. Enable Google.
3. Add the Google OAuth Web Client ID and Client Secret.
4. In Authentication > URL Configuration, add this redirect rule:

```text
restaurant-pos://**
```

For this app, the generated OAuth redirect path is:

```text
restaurant-pos://auth/callback
```

## 3) Google Cloud OAuth client

In Google Cloud Console:

1. Create an OAuth Client ID using application type `Web application`.
2. Add the Supabase Google callback URL from your Supabase Google provider page as an Authorized Redirect URI.
3. Copy Client ID and Client Secret into Supabase Google provider settings.

## 4) Database migration

Run this SQL file in Supabase SQL Editor:

```text
supabase_google_auth_one_restaurant_limit.sql
```

This adds:

- profile sync for real Google Auth users
- one active restaurant owner limit per user
- basic RLS policies for profiles, restaurants, branches, and restaurant_members

## 5) Important testing note

Google OAuth deep linking works best in a development build or installed app because Expo Go can behave differently with custom schemes. If redirect does not return to the app, create a dev build and test there.
