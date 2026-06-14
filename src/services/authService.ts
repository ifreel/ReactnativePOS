// src/services/authService.ts

import { makeRedirectUri } from 'expo-auth-session';
import * as QueryParams from 'expo-auth-session/build/QueryParams';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

import { isSupabaseConfigured, supabase } from '../lib/supabase';

WebBrowser.maybeCompleteAuthSession();

export const AUTH_REDIRECT_PATH = 'auth/callback';

export const AUTH_REDIRECT_URI = makeRedirectUri({
  scheme: 'restaurant-pos',
  path: AUTH_REDIRECT_PATH,
});

function getSessionTokensFromUrl(url: string) {
  const { params, errorCode } = QueryParams.getQueryParams(url);

  if (errorCode) {
    throw new Error(errorCode);
  }

  const accessToken = params.access_token;
  const refreshToken = params.refresh_token;

  if (!accessToken || !refreshToken) {
    return null;
  }

  return {
    access_token: String(accessToken),
    refresh_token: String(refreshToken),
  };
}

export async function createSessionFromOAuthUrl(url: string) {
  console.log('OAuth callback URL:', url);

  const tokens = getSessionTokensFromUrl(url);

  if (!tokens) {
    console.log('No tokens found in OAuth callback URL');
    return null;
  }

  const { data, error } = await supabase.auth.setSession(tokens);

  if (error) {
    throw error;
  }

  if (data.user) {
    await upsertProfileForUser(data.user);
  }

  return data.session;
}

export async function upsertProfileForUser(user: any) {
  if (!isSupabaseConfigured || !user?.id) {
    return;
  }

  const fullName =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split('@')?.[0] ||
    'Owner';

  const avatarUrl =
    user.user_metadata?.avatar_url ||
    user.user_metadata?.picture ||
    null;

  const { data: existingProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  const { error } = await supabase.from('profiles').upsert({
    id: user.id,
    email: user.email || null,
    full_name: fullName,
    avatar_url: avatarUrl,
    role: existingProfile?.role || user.user_metadata?.role || 'user',
    updated_at: new Date().toISOString(),
  });

  if (error) {
    console.log('Profile upsert failed:', error.message);
  }
}

export async function signInWithGoogle() {
  console.log('AUTH SERVICE CHECK:', {
    isSupabaseConfigured,
    urlExists: Boolean(process.env.EXPO_PUBLIC_SUPABASE_URL),
    urlValue: process.env.EXPO_PUBLIC_SUPABASE_URL,
    keyExists: Boolean(process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY),
    keyLength: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.length || 0,
    redirectUri: AUTH_REDIRECT_URI,
  });

  if (!isSupabaseConfigured) {
    throw new Error(
      'Supabase config missing or invalid. Check AUTH SERVICE CHECK logs.'
    );
  }

  console.log('Starting Google OAuth...');

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: AUTH_REDIRECT_URI,
      skipBrowserRedirect: true,
      queryParams: {
        access_type: 'offline',
        prompt: 'select_account',
      },
    },
  });

  if (error) {
    console.log('Supabase OAuth create URL error:', error);
    throw error;
  }

  if (!data?.url) {
    throw new Error(
      'Google sign-in URL was not created. Check Supabase Google provider settings.'
    );
  }

  console.log('Opening Google OAuth URL:', data.url);

  const result = await WebBrowser.openAuthSessionAsync(
    data.url,
    AUTH_REDIRECT_URI
  );

  console.log('Google OAuth result:', result);

  if (result.type === 'success') {
    const session = await createSessionFromOAuthUrl(result.url);

    if (session?.user) {
      return session.user;
    }

    const { data: sessionData } = await supabase.auth.getSession();

    return sessionData.session?.user || null;
  }

  if (result.type === 'cancel' || result.type === 'dismiss') {
    return null;
  }

  throw new Error('Google sign-in was not completed.');
}

export async function getCurrentAuthUser() {
  if (!isSupabaseConfigured) {
    return null;
  }

  const { data, error } = await supabase.auth.getSession();

  if (error) {
    console.log('Supabase session read failed:', error.message);
    return null;
  }

  if (data.session?.user) {
    await upsertProfileForUser(data.session.user);
  }

  return data.session?.user || null;
}

export function subscribeToAuthRedirects(
  onSessionUser?: (user: any | null) => void
) {
  const handleUrl = async (url?: string | null) => {
    if (!url) {
      return;
    }

    try {
      const session = await createSessionFromOAuthUrl(url);

      if (session?.user) {
        onSessionUser?.(session.user);
      }
    } catch (error) {
      console.log('OAuth redirect handling failed:', error);
    }
  };

  const subscription = Linking.addEventListener('url', (event) => {
    handleUrl(event.url);
  });

  Linking.getInitialURL()
    .then(handleUrl)
    .catch((error) => {
      console.log('Initial URL read failed:', error);
    });

  return () => subscription.remove();
}

export async function signOutOfSupabase() {
  if (isSupabaseConfigured) {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.log('Supabase sign out failed:', error.message);
    }
  }
}