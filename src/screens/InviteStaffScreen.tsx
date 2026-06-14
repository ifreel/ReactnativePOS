// src/screens/InviteStaffScreen.tsx
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { useStore } from '../store';
import { Colors, Radius, Spacing } from '../lib/theme';
import { RestaurantRole, createStaffInvite } from '../services/tenantService';

const ROLES: { role: RestaurantRole; label: string; icon: string; desc: string }[] = [
  {
    role: 'manager',
    label: 'Manager',
    icon: '🧑‍💼',
    desc: 'Orders, reports and staff operations',
  },
  {
    role: 'cashier',
    label: 'Cashier',
    icon: '💵',
    desc: 'Checkout, payments and orders',
  },
  {
    role: 'waiter',
    label: 'Waiter',
    icon: '🧑‍🍳',
    desc: 'Tables, menu and order taking',
  },
  {
    role: 'kitchen',
    label: 'Kitchen',
    icon: '👨‍🍳',
    desc: 'Kitchen display only',
  },
  {
    role: 'accountant',
    label: 'Accountant',
    icon: '📊',
    desc: 'Reports and billing view',
  },
];

export default function InviteStaffScreen({ navigation }: any) {
  const user = useStore((s) => s.user);
  const activeRestaurantId = useStore((s) => s.activeRestaurantId);
  const activeBranchId = useStore((s) => s.activeBranchId);
  const activeRole = useStore((s) => s.activeRole);

  const [role, setRole] = useState<RestaurantRole>('waiter');
  const [email, setEmail] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);

  const canInvite = activeRole === 'owner' || activeRole === 'manager';

  const handleCreateInvite = async () => {
    if (!canInvite) {
      Alert.alert('Permission denied', 'Only owner or manager can invite staff.');
      return;
    }

    if (!activeRestaurantId) {
      Alert.alert('Restaurant missing', 'Select a restaurant first.');
      return;
    }

    setLoading(true);

    try {
      const invite = await createStaffInvite({
        restaurantId: activeRestaurantId,
        branchId: activeBranchId,
        role,
        invitedEmail: email.trim() || undefined,
        createdBy: user?.id,
      });

      setInviteCode(invite.invite_code);

      Alert.alert(
        'Invite created',
        `Share this invite code with staff: ${invite.invite_code}`
      );
    } catch (error: any) {
      Alert.alert('Invite failed', error?.message || 'Could not create invite.');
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
          <Text style={styles.title}>Invite Staff</Text>
          <Text style={styles.subtitle}>Create invite code for staff login</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {!canInvite ? (
          <View style={styles.warningBox}>
            <Text style={styles.warningTitle}>Owner/manager only</Text>
            <Text style={styles.warningText}>
              Your current role is {activeRole || 'none'}. Staff invites are
              only available for owner and manager roles.
            </Text>
          </View>
        ) : null}

        <Text style={styles.sectionTitle}>Choose Staff Role</Text>

        <View style={styles.roleGrid}>
          {ROLES.map((item) => {
            const active = role === item.role;

            return (
              <TouchableOpacity
                key={item.role}
                style={[styles.roleCard, active && styles.roleCardActive]}
                onPress={() => setRole(item.role)}
                activeOpacity={0.85}
              >
                <Text style={styles.roleIcon}>{item.icon}</Text>
                <Text
                  style={[
                    styles.roleTitle,
                    active && styles.roleTitleActive,
                  ]}
                >
                  {item.label}
                </Text>
                <Text
                  style={[styles.roleDesc, active && styles.roleDescActive]}
                >
                  {item.desc}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>Optional Email</Text>

        <View style={styles.card}>
          <Text style={styles.inputLabel}>Staff Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="staff@example.com"
            placeholderTextColor={Colors.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <TouchableOpacity
            style={[styles.primaryBtn, !canInvite && styles.disabledBtn]}
            onPress={handleCreateInvite}
            disabled={loading || !canInvite}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.primaryBtnText}>Create Invite Code</Text>
            )}
          </TouchableOpacity>
        </View>

        {inviteCode ? (
          <View style={styles.inviteCard}>
            <Text style={styles.inviteLabel}>Share this code</Text>
            <Text style={styles.inviteCode}>{inviteCode}</Text>
            <Text style={styles.inviteText}>
              Ask staff to open the app, sign in with Google, choose Join
              Restaurant, and enter this code.
            </Text>
          </View>
        ) : null}

        <View style={styles.noteBox}>
          <Text style={styles.noteTitle}>SaaS staff flow</Text>
          <Text style={styles.noteText}>
            Staff members do not create restaurants. They join the existing
            restaurant using this invite code and receive the selected role.
          </Text>
        </View>
      </ScrollView>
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
    padding: Spacing.lg,
    paddingBottom: 90,
  },

  warningBox: {
    backgroundColor: Colors.redSoft,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.35)',
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: 18,
  },

  warningTitle: {
    color: Colors.red,
    fontSize: 15,
    fontWeight: '900',
  },

  warningText: {
    color: Colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },

  sectionTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '900',
    marginTop: 18,
    marginBottom: 10,
  },

  roleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  roleCard: {
    width: '48%',
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: 14,
  },

  roleCardActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },

  roleIcon: {
    fontSize: 25,
    marginBottom: 8,
  },

  roleTitle: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '900',
  },

  roleTitleActive: {
    color: '#000',
  },

  roleDesc: {
    color: Colors.textMuted,
    fontSize: 10,
    lineHeight: 14,
    marginTop: 4,
  },

  roleDescActive: {
    color: 'rgba(0,0,0,0.68)',
  },

  card: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
  },

  inputLabel: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 8,
  },

  input: {
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    color: Colors.text,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
  },

  primaryBtn: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.lg,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 16,
  },

  disabledBtn: {
    opacity: 0.5,
  },

  primaryBtnText: {
    color: '#000',
    fontSize: 15,
    fontWeight: '900',
  },

  inviteCard: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    marginTop: 22,
    alignItems: 'center',
  },

  inviteLabel: {
    color: 'rgba(0,0,0,0.65)',
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },

  inviteCode: {
    color: '#000',
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 1,
    marginTop: 8,
  },

  inviteText: {
    color: 'rgba(0,0,0,0.7)',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 10,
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
