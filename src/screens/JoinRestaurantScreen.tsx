// src/screens/JoinRestaurantScreen.tsx
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { useStore } from '../store';
import { Colors, Radius, Spacing } from '../lib/theme';
import { joinRestaurantWithInviteCode } from '../services/tenantService';

export default function JoinRestaurantScreen({ navigation }: any) {
  const user = useStore((s) => s.user);
  const setTenantContext = useStore((s) => s.setTenantContext);

  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleJoin = async () => {
    const cleanCode = inviteCode.trim().toUpperCase();

    if (!cleanCode) {
      Alert.alert('Invite code required', 'Enter the invite code from your restaurant owner.');
      return;
    }

    if (!user?.id) {
      Alert.alert('Login required', 'Please sign in with Google first.');
      return;
    }

    setLoading(true);

    try {
      const result = await joinRestaurantWithInviteCode({
        userId: user.id,
        inviteCode: cleanCode,
      });

      setTenantContext({
        restaurantId: result.access.restaurantId,
        branchId: result.access.branchId,
        role: result.access.role,
      });

      Alert.alert(
        'Joined successfully',
        `You joined ${result.access.restaurantName} as ${result.access.role}.`
      );
    } catch (error: any) {
      Alert.alert('Could not join', error?.message || 'Invalid invite code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <View style={styles.headerText}>
          <Text style={styles.title}>Join Restaurant</Text>
          <Text style={styles.subtitle}>Use invite code from owner or manager</Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.iconBox}>
          <Text style={styles.icon}>🔐</Text>
        </View>

        <Text style={styles.heading}>Enter Invite Code</Text>
        <Text style={styles.body}>
          Waiters, cashiers, managers and kitchen users should join using an
          invite code. This prevents staff from accidentally creating a new
          restaurant as owner.
        </Text>

        <Text style={styles.inputLabel}>Invite Code</Text>
        <TextInput
          style={styles.input}
          value={inviteCode}
          onChangeText={(text) => setInviteCode(text.toUpperCase())}
          placeholder="Example: KIT-82A7BC"
          placeholderTextColor={Colors.textMuted}
          autoCapitalize="characters"
        />

        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={handleJoin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#000" />
          ) : (
            <Text style={styles.primaryBtnText}>Join Restaurant</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={() => navigation.navigate('RestaurantSetup')}
        >
          <Text style={styles.secondaryBtnText}>I am the owner, create restaurant</Text>
        </TouchableOpacity>

        <View style={styles.noteBox}>
          <Text style={styles.noteTitle}>Staff access</Text>
          <Text style={styles.noteText}>
            After joining, your tabs will be limited by your role: owner,
            manager, cashier, waiter, kitchen or accountant.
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

  header: {
    backgroundColor: Colors.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Colors.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },

  backText: {
    color: Colors.text,
    fontSize: 30,
    lineHeight: 30,
    marginTop: -2,
  },

  headerText: {
    flex: 1,
  },

  title: {
    color: Colors.text,
    fontSize: 23,
    fontWeight: '900',
  },

  subtitle: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },

  content: {
    flex: 1,
    padding: Spacing.xl,
    justifyContent: 'center',
  },

  iconBox: {
    width: 78,
    height: 78,
    borderRadius: 26,
    backgroundColor: Colors.accentSoft,
    borderWidth: 1,
    borderColor: Colors.accentBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },

  icon: {
    fontSize: 38,
  },

  heading: {
    color: Colors.text,
    fontSize: 26,
    fontWeight: '900',
    marginBottom: 8,
  },

  body: {
    color: Colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 24,
  },

  inputLabel: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 8,
  },

  input: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    color: Colors.text,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1,
  },

  primaryBtn: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 18,
  },

  primaryBtnText: {
    color: '#000',
    fontSize: 15,
    fontWeight: '900',
  },

  secondaryBtn: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 10,
  },

  secondaryBtnText: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '900',
  },

  noteBox: {
    backgroundColor: Colors.accentSoft,
    borderWidth: 1,
    borderColor: Colors.accentBorder,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginTop: 22,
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
