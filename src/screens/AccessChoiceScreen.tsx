// src/screens/AccessChoiceScreen.tsx
import React from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { useStore } from '../store';
import { Colors, Radius, Spacing } from '../lib/theme';

export default function AccessChoiceScreen({ navigation }: any) {
  const user = useStore((s) => s.user);
  const logout = useStore((s) => s.logout);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

      <View style={styles.content}>
        <View style={styles.logoBox}>
          <Text style={styles.logoText}>R</Text>
        </View>

        <Text style={styles.title}>How do you want to use this app?</Text>

        <Text style={styles.subtitle}>
          You are signed in as {user?.email || 'Google user'}. Choose whether
          you are creating a restaurant as owner or joining an existing
          restaurant as staff.
        </Text>

        <TouchableOpacity
          style={styles.primaryCard}
          onPress={() => navigation.navigate('RestaurantSetup')}
          activeOpacity={0.9}
        >
          <Text style={styles.cardIcon}>👑</Text>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Create New Restaurant</Text>
            <Text style={styles.cardSub}>
              Use this only if you are the owner/admin creating a new POS account.
            </Text>
          </View>
          <Text style={styles.cardArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={() => navigation.navigate('JoinRestaurant')}
          activeOpacity={0.9}
        >
          <Text style={styles.cardIcon}>🔐</Text>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Join Restaurant</Text>
            <Text style={styles.cardSub}>
              Waiter, cashier, kitchen or manager should join using an invite code.
            </Text>
          </View>
          <Text style={styles.cardArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={() => navigation.navigate('RestaurantSwitcher')}
          activeOpacity={0.9}
        >
          <Text style={styles.cardIcon}>🏢</Text>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Check My Access</Text>
            <Text style={styles.cardSub}>
              If you already belong to a restaurant, refresh and select it.
            </Text>
          </View>
          <Text style={styles.cardArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <View style={styles.noteBox}>
          <Text style={styles.noteTitle}>SaaS rule</Text>
          <Text style={styles.noteText}>
            Google login no longer creates a restaurant automatically. Access is
            decided by restaurant membership or invite code.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },

  content: {
    flex: 1,
    padding: Spacing.xl,
    justifyContent: 'center',
  },

  logoBox: {
    width: 74,
    height: 74,
    borderRadius: 24,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },

  logoText: {
    color: '#000',
    fontSize: 34,
    fontWeight: '900',
  },

  title: {
    color: Colors.text,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '900',
    marginBottom: 10,
  },

  subtitle: {
    color: Colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 24,
  },

  primaryCard: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 12,
  },

  card: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 12,
  },

  cardIcon: {
    fontSize: 28,
  },

  cardText: {
    flex: 1,
  },

  cardTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '900',
  },

  cardSub: {
    color: Colors.textMuted,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 4,
  },

  cardArrow: {
    color: Colors.textMuted,
    fontSize: 28,
  },

  logoutBtn: {
    alignItems: 'center',
    paddingVertical: 14,
  },

  logoutText: {
    color: Colors.red,
    fontSize: 14,
    fontWeight: '900',
  },

  noteBox: {
    backgroundColor: Colors.accentSoft,
    borderWidth: 1,
    borderColor: Colors.accentBorder,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginTop: 10,
  },

  noteTitle: {
    color: Colors.accent,
    fontSize: 14,
    fontWeight: '900',
  },

  noteText: {
    color: Colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
});
