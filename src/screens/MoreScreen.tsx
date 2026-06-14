// src/screens/MoreScreen.tsx
import React from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { useStore } from '../store';
import { Colors, Radius, Spacing } from '../lib/theme';

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={1}>
        {value || '—'}
      </Text>
    </View>
  );
}

function SettingCard({
  icon,
  title,
  subtitle,
  badge,
  onPress,
}: {
  icon: string;
  title: string;
  subtitle: string;
  badge?: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity
      style={styles.settingCard}
      onPress={onPress}
      activeOpacity={onPress ? 0.85 : 1}
    >
      <View style={styles.settingIconBox}>
        <Text style={styles.settingIcon}>{icon}</Text>
      </View>

      <View style={styles.settingInfo}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingSubtitle}>{subtitle}</Text>
      </View>

      {badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      ) : (
        <Text style={styles.chevron}>›</Text>
      )}
    </TouchableOpacity>
  );
}

export default function MoreScreen({ navigation }: any) {
  const user = useStore((s) => s.user);
  const logout = useStore((s) => s.logout);
  const activeRestaurantId = useStore((s) => s.activeRestaurantId);
  const activeBranchId = useStore((s) => s.activeBranchId);
  const activeRole = useStore((s) => s.activeRole);
  const printers = useStore((s) => s.printers);
  const tables = useStore((s) => s.tables);
  const orders = useStore((s) => s.orders);
  const menuItems = useStore((s) => s.menuItems);

  const activeOrders = orders.filter((order) =>
    ['pending', 'preparing', 'ready'].includes(order.status)
  ).length;

  const localOrders = orders.filter((order) => order.id.startsWith('local_')).length;

  const handleComingSoon = (title: string) => {
    Alert.alert(title, 'This module UI is ready to connect in the next phase.');
  };

  const handleLogout = () => {
    Alert.alert('Logout?', 'This will return you to the login screen.', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: logout,
      },
    ]);
  };

  const handleClearLocalData = () => {
    Alert.alert(
      'Local demo data',
      'For safety, local order clearing will be added after we add persistence/offline storage.'
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

      <View style={styles.header}>
        <View>
          <Text style={styles.title}>More</Text>
          <Text style={styles.subtitle}>Settings, staff, printers and app status</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(user?.user_metadata?.full_name ||
                user?.user_metadata?.name ||
                user?.email ||
                'O')
                .charAt(0)
                .toUpperCase()}
            </Text>
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>
              {user?.user_metadata?.full_name ||
                user?.user_metadata?.name ||
                'Demo Owner'}
            </Text>

            <Text style={styles.profileEmail}>
              {user?.email || 'owner@demo.com'}
            </Text>

            <View style={styles.rolePill}>
              <Text style={styles.roleText}>{activeRole || 'owner'}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Restaurant Context</Text>

        <View style={styles.infoCard}>
          <InfoRow label="Restaurant ID" value={activeRestaurantId} />
          <InfoRow label="Branch ID" value={activeBranchId} />
          <InfoRow label="Currency" value="USD ($)" />
          <InfoRow label="Tax" value="5% local demo tax" />
          <InfoRow label="Menu Items" value={menuItems.length} />
          <InfoRow label="Tables" value={tables.length} />
          <InfoRow label="Active Orders" value={activeOrders} />
          <InfoRow label="Pending Sync" value={localOrders} />
        </View>

       <Text style={styles.sectionTitle}>Operations</Text>

<SettingCard
  icon="👥"
  title="Customers & Loyalty"
  subtitle="Customer profiles, visits, spending and rewards"
  badge="CRM"
  onPress={() => navigation.navigate('CustomersBase')}
/>

<SettingCard
  icon="👥"
  title="Staff & PIN Login"
  subtitle="Create cashier, waiter and kitchen PIN users"
  badge="Ready"
  onPress={() => navigation.navigate('StaffScreen')}
/>

<SettingCard
  icon="✉️"
  title="Invite Staff"
  subtitle="Generate invite codes for staff members"
  badge="SaaS"
  onPress={() => navigation.navigate('InviteStaffScreen')}
/>

<SettingCard
  icon="🏢"
  title="Switch Restaurant"
  subtitle="Manage branches and active restaurant"
  badge="SaaS"
  onPress={() => navigation.navigate('RestaurantSwitcherScreen')}
/>

<SettingCard
  icon="🖨️"
  title="Printers"
  subtitle={`${printers.length} printers configured`}
  badge="Ready"
  onPress={() => navigation.navigate('PrinterScreen')}
/>

<SettingCard
  icon="📦"
  title="Inventory"
  subtitle="Stock levels, purchase entries and low stock alerts"
  badge="New"
  onPress={() => navigation.navigate('InventoryScreen')}
/>

<SettingCard
  icon="🍔"
  title="Menu Management"
  subtitle="Add/edit menu items, prices and categories"
  badge="Ready"
  onPress={() => navigation.navigate('MenuManagementScreen')}
/>

<SettingCard
  icon="💳"
  title="Payment Gateway"
  subtitle="Configure Stripe, Razorpay, Square or manual mode"
  badge="Ready"
  onPress={() => navigation.navigate('PaymentGatewayScreen')}
/>

<SettingCard
  icon="🧾"
  title="Receipt Template"
  subtitle="Customize receipt header, tax number and footer"
  badge="Ready"
  onPress={() => navigation.navigate('ReceiptTemplateScreen')}
/>
<SettingCard
  icon="💰"
  title="Expenses"
  subtitle="Track daily business expenses"
  badge="New"
  onPress={() =>
    navigation.navigate('ExpensesScreen')
  }
/>
<SettingCard
  icon="🏦"
  title="Cash Drawer"
  subtitle="Open, close and reconcile register"
  badge="New"
  onPress={() =>
    navigation.navigate('CashDrawerScreen')
  }
/>
<SettingCard
  icon="🚚"
  title="Suppliers"
  subtitle="Manage vendors and suppliers"
  badge="New"
  onPress={() =>
    navigation.navigate('SuppliersScreen')
  }
/>

<SettingCard
  icon="📦"
  title="Purchase Orders"
  subtitle="Restock inventory from suppliers"
  badge="New"
  onPress={() =>
    navigation.navigate('PurchaseOrdersScreen')
  }
/>
<SettingCard
  icon="☁️"
  title="Offline Sync"
  subtitle={`${localOrders} local orders waiting for sync`}
  badge="Ready"
  onPress={() => navigation.navigate('OfflineSyncScreen')}
/>
<SettingCard
  icon="🎁"
  title="Loyalty Program"
  subtitle="Reward repeat customers"
  badge="New"
  onPress={() =>
    navigation.navigate(
      'LoyaltyScreen'
    )
  }
/>
        <Text style={styles.sectionTitle}>System Status</Text>

        <View style={styles.statusGrid}>
          <View style={styles.statusCard}>
            <Text style={styles.statusIcon}>✅</Text>
            <Text style={styles.statusTitle}>POS Flow</Text>
            <Text style={styles.statusText}>Working</Text>
          </View>

          <View style={styles.statusCard}>
            <Text style={styles.statusIcon}>✅</Text>
            <Text style={styles.statusTitle}>Kitchen</Text>
            <Text style={styles.statusText}>Working</Text>
          </View>

          <View style={styles.statusCard}>
            <Text style={styles.statusIcon}>⚠️</Text>
            <Text style={styles.statusTitle}>Supabase Sync</Text>
            <Text style={styles.statusText}>Blocked by RLS</Text>
          </View>

          <View style={styles.statusCard}>
            <Text style={styles.statusIcon}>🧪</Text>
            <Text style={styles.statusTitle}>Mode</Text>
            <Text style={styles.statusText}>Demo/local</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Account</Text>

        <TouchableOpacity style={styles.secondaryBtn} onPress={handleClearLocalData}>
          <Text style={styles.secondaryBtnText}>Clear Local Demo Data</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <View style={styles.noteBox}>
          <Text style={styles.noteTitle}>Next production step</Text>
          <Text style={styles.noteText}>
            The app core flow is working locally. Next we should connect real
            Google OAuth and secure Supabase RLS so staff, menu and orders sync
            safely per restaurant.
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
  },

  title: {
    color: Colors.text,
    fontSize: 24,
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

  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
  },

  avatar: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    color: '#000',
    fontSize: 24,
    fontWeight: '900',
  },

  profileInfo: {
    flex: 1,
  },

  profileName: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: '900',
  },

  profileEmail: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 3,
  },

  rolePill: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.accentSoft,
    borderWidth: 1,
    borderColor: Colors.accentBorder,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 8,
  },

  roleText: {
    color: Colors.accent,
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
  },

  sectionTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '900',
    marginTop: 22,
    marginBottom: 10,
  },

  infoCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },

  infoLabel: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },

  infoValue: {
    flex: 1,
    color: Colors.text,
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'right',
  },

  settingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: 10,
  },

  settingIconBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: Colors.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },

  settingIcon: {
    fontSize: 22,
  },

  settingInfo: {
    flex: 1,
  },

  settingTitle: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '900',
  },

  settingSubtitle: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 3,
    lineHeight: 16,
  },

  badge: {
    backgroundColor: Colors.accentSoft,
    borderWidth: 1,
    borderColor: Colors.accentBorder,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },

  badgeText: {
    color: Colors.accent,
    fontSize: 10,
    fontWeight: '900',
  },

  chevron: {
    color: Colors.textMuted,
    fontSize: 24,
    fontWeight: '500',
  },

  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  statusCard: {
    width: '48%',
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: 14,
  },

  statusIcon: {
    fontSize: 22,
    marginBottom: 8,
  },

  statusTitle: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: '900',
  },

  statusText: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 3,
    fontWeight: '700',
  },

  secondaryBtn: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 10,
  },

  secondaryBtnText: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '900',
  },

  logoutBtn: {
    backgroundColor: Colors.redSoft,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.4)',
    borderRadius: Radius.lg,
    paddingVertical: 15,
    alignItems: 'center',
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
