// src/lib/supabase.ts

import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

import { SUPABASE_URL, SUPABASE_ANON_KEY } from './env';

const supabaseUrl = SUPABASE_URL.trim();
const supabaseAnonKey = SUPABASE_ANON_KEY.trim();

console.log('==============================');
console.log('SUPABASE DEBUG');
console.log('URL EXISTS:', supabaseUrl ? 'YES' : 'NO');
console.log('URL VALUE:', supabaseUrl);
console.log('KEY EXISTS:', supabaseAnonKey ? 'YES' : 'NO');
console.log('KEY LENGTH:', supabaseAnonKey.length);
console.log('==============================');

export const isSupabaseConfigured =
  supabaseUrl.length > 0 &&
  supabaseAnonKey.length > 0 &&
  supabaseUrl.startsWith('https://') &&
  supabaseUrl.includes('.supabase.co') &&
  !supabaseUrl.includes('YOUR_PROJECT_REF') &&
  !supabaseAnonKey.includes('YOUR_SUPABASE');

console.log('IS SUPABASE CONFIGURED:', isSupabaseConfigured);

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key',
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);