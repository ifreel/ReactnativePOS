// src/screens/StaffScreen.tsx
import React, { useMemo, useState } from 'react';
import {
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

import { Colors, Radius, Spacing } from '../lib/theme';

type StaffRole = 'manager' | 'cashier' | 'waiter' | 'kitchen';

interface LocalStaff {
  id: string;
  name: string;
  role: StaffRole;
  pin: string;
  isActive: boolean;
  createdAt: string;
}

const ROLE_OPTIONS: { role: StaffRole; label: string; icon: string; desc: string }[] = [
  {
    role: 'manager',
    label: 'Manager',
    icon: '🧑‍💼',
    desc: 'Reports, orders, tables',
  },
  {
    role: 'cashier',
    label: 'Cashier',
    icon: '💵',
    desc: 'POS, orders, checkout',
  },
  {
    role: 'waiter',
    label: 'Waiter',
    icon: '🧑‍🍳',
    desc: 'Tables and orders',
  },
  {
    role: 'kitchen',
    label: 'Kitchen',
    icon: '👨‍🍳',
    desc: 'Kitchen screen only',
  },
];

const INITIAL_STAFF: LocalStaff[] = [
  {
    id: 'staff_1',
    name: 'Aryan',
    role: 'waiter',
    pin: '1234',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'staff_2',
    name: 'Priya',
    role: 'cashier',
    pin: '5678',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'staff_3',
    name: 'Kitchen User',
    role: 'kitchen',
    pin: '9012',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
];

function maskPin(pin: string) {
  return '•'.repeat(pin.length || 4);
}

function getRoleMeta(role: StaffRole) {
  return ROLE_OPTIONS.find((item) => item.role === role) || ROLE_OPTIONS[0];
}

export default function StaffScreen({ navigation }: any) {
  const [staff, setStaff] = useState<LocalStaff[]>(INITIAL_STAFF);
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [role, setRole] = useState<StaffRole>('waiter');

  const stats = useMemo(() => {
    return {
      total: staff.length,
      active: staff.filter((item) => item.isActive).length,
      kitchen: staff.filter((item) => item.role === 'kitchen').length,
      pos: staff.filter((item) => item.role !== 'kitchen').length,
    };
  }, [staff]);

  const handleAddStaff = () => {
    const cleanName = name.trim();
    const cleanPin = pin.trim();

    if (!cleanName) {
      Alert.alert('Name required', 'Enter staff name.');
      return;
    }

    if (!/^\d{4,6}$/.test(cleanPin)) {
      Alert.alert('Invalid PIN', 'PIN must be 4 to 6 digits.');
      return;
    }

    const pinExists = staff.some(
      (item) => item.pin === cleanPin && item.isActive
    );

    if (pinExists) {
      Alert.alert('PIN already used', 'Use a different staff PIN.');
      return;
    }

    const newStaff: LocalStaff = {
      id: `staff_${Date.now()}`,
      name: cleanName,
      role,
      pin: cleanPin,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    setStaff((current) => [newStaff, ...current]);
    setName('');
    setPin('');
    setRole('waiter');
  };

  const toggleStaff = (id: string) => {
    setStaff((current) =>
      current.map((item) =>
        item.id === id ? { ...item, isActive: !item.isActive } : item
      )
    );
  };

  const deleteStaff = (id: string) => {
    Alert.alert('Delete staff?', 'This will remove the local demo staff user.', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          setStaff((current) => current.filter((item) => item.id !== id)),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <View style={styles.headerText}>
          <Text style={styles.title}>Staff & PIN</Text>
          <Text style={styles.subtitle}>Create local staff users for POS roles</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.total}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: Colors.green }]}>
              {stats.active}
            </Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: Colors.accent }]}>
              {stats.pos}
            </Text>
            <Text style={styles.statLabel}>POS</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#60A5FA' }]}>
              {stats.kitchen}
            </Text>
            <Text style={styles.statLabel}>Kitchen</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Add Staff</Text>

        <View style={styles.formCard}>
          <Text style={styles.inputLabel}>Staff Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Example: John"
            placeholderTextColor={Colors.textMuted}
          />

          <Text style={styles.inputLabel}>PIN</Text>
          <TextInput
            style={styles.input}
            value={pin}
            onChangeText={setPin}
            placeholder="4 to 6 digit PIN"
            placeholderTextColor={Colors.textMuted}
            keyboardType="numeric"
            maxLength={6}
            secureTextEntry
          />

          <Text style={styles.inputLabel}>Role</Text>

          <View style={styles.roleGrid}>
            {ROLE_OPTIONS.map((option) => {
              const active = role === option.role;

              return (
                <TouchableOpacity
                  key={option.role}
                  style={[styles.roleCard, active && styles.roleCardActive]}
                  onPress={() => setRole(option.role)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.roleIcon}>{option.icon}</Text>
                  <Text
                    style={[
                      styles.roleTitle,
                      active && styles.roleTitleActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                  <Text
                    style={[
                      styles.roleDesc,
                      active && styles.roleDescActive,
                    ]}
                  >
                    {option.desc}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity style={styles.addBtn} onPress={handleAddStaff}>
            <Text style={styles.addBtnText}>Add Staff User</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Staff Users</Text>

        {staff.map((item) => {
          const meta = getRoleMeta(item.role);

          return (
            <View key={item.id} style={styles.staffCard}>
              <View style={styles.staffTop}>
                <View style={styles.staffAvatar}>
                  <Text style={styles.staffAvatarText}>{meta.icon}</Text>
                </View>

                <View style={styles.staffInfo}>
                  <Text style={styles.staffName}>{item.name}</Text>
                  <Text style={styles.staffMeta}>
                    {meta.label} · PIN {maskPin(item.pin)}
                  </Text>
                </View>

                <View
                  style={[
                    styles.statusPill,
                    item.isActive ? styles.statusActive : styles.statusInactive,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      item.isActive
                        ? styles.statusTextActive
                        : styles.statusTextInactive,
                    ]}
                  >
                    {item.isActive ? 'Active' : 'Off'}
                  </Text>
                </View>
              </View>

              <View style={styles.staffActions}>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => toggleStaff(item.id)}
                >
                  <Text style={styles.actionBtnText}>
                    {item.isActive ? 'Disable' : 'Enable'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.actionBtn, styles.deleteBtn]}
                  onPress={() => deleteStaff(item.id)}
                >
                  <Text style={[styles.actionBtnText, styles.deleteBtnText]}>
                    Delete
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}

        <View style={styles.noteBox}>
          <Text style={styles.noteTitle}>Demo mode note</Text>
          <Text style={styles.noteText}>
            These staff users are local demo users for UI testing. In the
            production phase, PINs will be hashed and saved in Supabase with
            restaurant_id, branch_id, failed login lockout and role permissions.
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

  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },

  statCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    paddingVertical: 12,
    alignItems: 'center',
  },

  statValue: {
    color: Colors.text,
    fontSize: 19,
    fontWeight: '900',
  },

  statLabel: {
    color: Colors.textMuted,
    fontSize: 10,
    marginTop: 2,
    fontWeight: '700',
  },

  sectionTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '900',
    marginTop: 22,
    marginBottom: 10,
  },

  formCard: {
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
    marginTop: 10,
  },

  input: {
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    color: Colors.text,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
  },

  roleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  roleCard: {
    width: '48%',
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: 12,
  },

  roleCardActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },

  roleIcon: {
    fontSize: 24,
    marginBottom: 8,
  },

  roleTitle: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: '900',
  },

  roleTitleActive: {
    color: '#000',
  },

  roleDesc: {
    color: Colors.textMuted,
    fontSize: 10,
    lineHeight: 14,
    marginTop: 3,
  },

  roleDescActive: {
    color: 'rgba(0,0,0,0.7)',
  },

  addBtn: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    marginTop: 18,
  },

  addBtnText: {
    color: '#000',
    fontSize: 15,
    fontWeight: '900',
  },

  staffCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: 10,
  },

  staffTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  staffAvatar: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: Colors.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },

  staffAvatarText: {
    fontSize: 22,
  },

  staffInfo: {
    flex: 1,
  },

  staffName: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '900',
  },

  staffMeta: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 3,
  },

  statusPill: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },

  statusActive: {
    backgroundColor: Colors.greenSoft,
    borderColor: Colors.greenBorder,
  },

  statusInactive: {
    backgroundColor: Colors.redSoft,
    borderColor: 'rgba(239,68,68,0.35)',
  },

  statusText: {
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
  },

  statusTextActive: {
    color: Colors.green,
  },

  statusTextInactive: {
    color: Colors.red,
  },

  staffActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },

  actionBtn: {
    flex: 1,
    backgroundColor: Colors.cardAlt,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingVertical: 11,
    alignItems: 'center',
  },

  actionBtnText: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: '900',
  },

  deleteBtn: {
    backgroundColor: Colors.redSoft,
    borderColor: 'rgba(239,68,68,0.35)',
  },

  deleteBtnText: {
    color: Colors.red,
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
