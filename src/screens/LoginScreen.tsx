// src/screens/LoginScreen.tsx

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StatusBar,
} from 'react-native';

import { useStore } from '../store';
import { Colors, Spacing, Radius } from '../lib/theme';
import { signInWithGoogle } from '../services/authService';

const LoginScreen = () => {
  const [loading, setLoading] = useState(false);

  const setUser = useStore((state) => state.setUser);

  const handleGoogleLogin = async () => {
    console.log('✅ GOOGLE BUTTON PRESSED');

    Alert.alert(
      'Button Working',
      'Google button press is detected. Now starting Google login.'
    );

    setLoading(true);

    try {
      console.log('🔵 Calling signInWithGoogle()...');

      const authUser = await signInWithGoogle();

      console.log('🟢 Google auth user result:', authUser);

      if (!authUser) {
        console.log('⚠️ No auth user returned');
        return;
      }

      setUser(authUser);

      Alert.alert(
        'Logged In',
        'Welcome! Choose or create your restaurant.'
      );
    } catch (error: any) {
      console.log('❌ Google Login Error:', error);

      Alert.alert(
        'Google Login Error',
        error?.message || 'Could not sign in with Google.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

      <View style={styles.topSection}>
        <View style={styles.logoWrap}>
          <Text style={styles.logoEmoji}>🍽️</Text>
        </View>

        <Text style={styles.brandName}>RESTAURANT POS</Text>
        <Text style={styles.tagline}>Point of Sale System</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.welcomeText}>Welcome Back</Text>

        <Text style={styles.subText}>
          Sign in securely to manage your restaurant, orders, tables,
          inventory, staff, and reports.
        </Text>

        <Pressable
          onPress={handleGoogleLogin}
          disabled={loading}
          style={({ pressed }) => [
            styles.googleBtn,
            pressed && styles.googleBtnPressed,
            loading && styles.btnDisabled,
          ]}
        >
          {loading ? (
            <ActivityIndicator color="#000" size="small" />
          ) : (
            <>
              <Text style={styles.googleIcon}>G</Text>
              <Text style={styles.googleBtnText}>
                Continue with Google
              </Text>
            </>
          )}
        </Pressable>

        <Pressable
          onPress={() => {
            console.log('✅ TEST BUTTON PRESSED');
            Alert.alert('Test Button', 'This test button is working.');
          }}
          style={styles.testBtn}
        >
          <Text style={styles.testBtnText}>Test Button</Text>
        </Pressable>

        <Text style={styles.securityText}>
          Secure login powered by Supabase Auth
        </Text>
      </View>

      <Text style={styles.footer}>Restaurant SaaS POS System</Text>
    </SafeAreaView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },

  topSection: {
    alignItems: 'center',
    marginBottom: Spacing.xxxl,
  },

  logoWrap: {
    width: 88,
    height: 88,
    borderRadius: Radius.xl,
    backgroundColor: Colors.accentSoft,
    borderWidth: 1,
    borderColor: Colors.accentBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },

  logoEmoji: {
    fontSize: 42,
  },

  brandName: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.text,
    letterSpacing: 3,
  },

  tagline: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 4,
    letterSpacing: 1,
  },

  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xxl,
    width: '100%',
  },

  welcomeText: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 8,
  },

  subText: {
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textMuted,
    marginBottom: Spacing.xxl,
  },

  googleBtn: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.md,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  googleBtnPressed: {
    opacity: 0.85,
  },

  btnDisabled: {
    opacity: 0.6,
  },

  googleIcon: {
    fontSize: 18,
    fontWeight: '900',
    color: '#000',
  },

  googleBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#000',
  },

  testBtn: {
    marginTop: Spacing.md,
    height: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  testBtnText: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '700',
  },

  securityText: {
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.lg,
  },

  footer: {
    fontSize: 11,
    color: Colors.textDim,
    marginTop: Spacing.xxl,
    textAlign: 'center',
  },
});