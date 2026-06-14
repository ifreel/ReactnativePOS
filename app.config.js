// app.config.js

export default {
  expo: {
    name: 'RestaurantPOS',
    slug: 'restaurant-pos',
    version: '1.0.0',
    orientation: 'portrait',
    scheme: 'restaurant-pos',

    splash: {
      resizeMode: 'contain',
      backgroundColor: '#0f0f0f',
    },

    updates: {
      fallbackToCacheTimeout: 0,
    },

    assetBundlePatterns: ['**/*'],

    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.spicegarden.pos',
    },

    android: {
      package: 'com.spicegarden.pos',
      permissions: [
        'android.permission.BLUETOOTH',
        'android.permission.BLUETOOTH_ADMIN',
        'android.permission.BLUETOOTH_CONNECT',
        'android.permission.INTERNET',
        'android.permission.ACCESS_NETWORK_STATE',
      ],
    },

    plugins: [
      [
        'expo-build-properties',
        {
          android: {
            minSdkVersion: 24,
          },
        },
      ],
    ],

    extra: {
      supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
      supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
      eas: {
        projectId: 'your-project-id',
      },
    },
  },
};