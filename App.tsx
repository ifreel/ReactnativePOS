// App.tsx
import React, { useEffect } from 'react';
import { StatusBar, LogBox } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { RootNavigator } from './src/navigation/RootNavigator';
import { useStore } from './src/store';
import { supabase } from './src/lib/supabase';
import {
  getCurrentAuthUser,
  subscribeToAuthRedirects,
  upsertProfileForUser,
} from './src/services/authService';
import { Colors } from './src/lib/theme';

LogBox.ignoreLogs(['Non-serializable values were found in the navigation state']);

export default function App() {
  const setUser = useStore((state) => state.setUser);

  useEffect(() => {
    let mounted = true;

    getCurrentAuthUser().then((authUser) => {
      if (mounted) {
        setUser(authUser);
      }
    });

    const unsubscribeRedirects = subscribeToAuthRedirects((authUser) => {
      setUser(authUser);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const authUser = session?.user || null;
      setUser(authUser);

      if (authUser) {
        upsertProfileForUser(authUser);
      }
    });

    return () => {
      mounted = false;
      unsubscribeRedirects();
      subscription?.unsubscribe();
    };
  }, [setUser]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />
      <RootNavigator />
    </GestureHandlerRootView>
  );
}
