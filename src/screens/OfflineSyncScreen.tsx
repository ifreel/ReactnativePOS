// src/screens/OfflineSyncScreen.tsx
import React, { useMemo, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { useStore } from '../store';
import { Colors, Radius, Spacing } from '../lib/theme';

function money(value: number) {
  return `$${Number(value || 0).toFixed(2)}`;
}

function formatTime(value: string) {
  try {
    return new Date(value).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

export default function OfflineSyncScreen({ navigation }: any) {
  const orders = useStore((s) => s.orders);
  const activeRestaurantId = useStore((s) => s.activeRestaurantId);
  const activeBranchId = useStore((s) => s.activeBranchId);
  const fetchOrders = useStore((s) => s.fetchOrders);

  const [autoSync, setAutoSync] = useState(true);
  const [wifiOnly, setWifiOnly] = useState(false);
  const [syncReceipts, setSyncReceipts] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const report = useMemo(() => {
    const localOrders = orders.filter((order) => order.id.startsWith('local_'));
    const demoOrders = orders.filter((order) => order.id.startsWith('demo_'));
    const syncedLikeOrders = orders.filter(
      (order) => !order.id.startsWith('local_') && !order.id.startsWith('demo_')
    );

    const pendingValue = localOrders.reduce(
      (sum, order) => sum + Number(order.total || 0),
      0
    );

    return {
      total: orders.length,
      local: localOrders.length,
      demo: demoOrders.length,
      synced: syncedLikeOrders.length,
      pendingValue,
      localOrders: localOrders.slice(0, 10),
    };
  }, [orders]);

  const handleRetrySync = async () => {
    setSyncing(true);

    try {
      await fetchOrders();

      Alert.alert(
        'Sync attempted',
        'Sync check completed. If Supabase RLS is still blocking writes, local orders will remain pending until Google auth/RLS policies are configured.'
      );
    } catch (error) {
      Alert.alert('Sync failed', 'Could not complete sync check.');
    } finally {
      setSyncing(false);
    }
  };

  const handleExplainRls = () => {
    Alert.alert(
      'Why sync is blocked?',
      'Right now the app is using demo/local login. Supabase RLS only allows authenticated users with correct restaurant access to write orders. After real Google login and policies, sync will work securely.'
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <View style={styles.headerText}>
          <Text style={styles.title}>Offline Sync</Text>
          <Text style={styles.subtitle}>Local-first order queue and sync status</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View>
            <Text style={styles.heroLabel}>Pending Local Orders</Text>
            <Text style={styles.heroValue}>{report.local}</Text>
            <Text style={styles.heroSub}>
              Pending value {money(report.pendingValue)}
            </Text>
          </View>

          <View style={styles.syncBadge}>
            <Text style={styles.syncBadgeIcon}>☁️</Text>
            <Text style={styles.syncBadgeText}>Local</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{report.total}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: Colors.accent }]}>
              {report.local}
            </Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: Colors.green }]}>
              {report.synced}
            </Text>
            <Text style={styles.statLabel}>Synced</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#60A5FA' }]}>
              {report.demo}
            </Text>
            <Text style={styles.statLabel}>Demo</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Sync Settings</Text>

        <View style={styles.card}>
          <View style={styles.switchRow}>
            <View style={styles.switchTextWrap}>
              <Text style={styles.switchTitle}>Auto Sync</Text>
              <Text style={styles.switchSub}>
                Try syncing orders when connection is available
              </Text>
            </View>

            <Switch
              value={autoSync}
              onValueChange={setAutoSync}
              trackColor={{ false: Colors.border, true: Colors.accent }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.switchRow}>
            <View style={styles.switchTextWrap}>
              <Text style={styles.switchTitle}>WiFi Only</Text>
              <Text style={styles.switchSub}>
                Avoid syncing large data on mobile data
              </Text>
            </View>

            <Switch
              value={wifiOnly}
              onValueChange={setWifiOnly}
              trackColor={{ false: Colors.border, true: Colors.accent }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.switchRow}>
            <View style={styles.switchTextWrap}>
              <Text style={styles.switchTitle}>Sync Receipts</Text>
              <Text style={styles.switchSub}>
                Keep receipt/payment records with orders
              </Text>
            </View>

            <Switch
              value={syncReceipts}
              onValueChange={setSyncReceipts}
              trackColor={{ false: Colors.border, true: Colors.accent }}
              thumbColor="#fff"
            />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Connection Status</Text>

        <View style={styles.statusCard}>
          <View style={styles.statusRow}>
            <Text style={styles.statusIcon}>✅</Text>
            <View style={styles.statusInfo}>
              <Text style={styles.statusTitle}>Local POS mode</Text>
              <Text style={styles.statusText}>
                Orders are saved locally and persist after restart
              </Text>
            </View>
          </View>

          <View style={styles.statusRow}>
            <Text style={styles.statusIcon}>⚠️</Text>
            <View style={styles.statusInfo}>
              <Text style={styles.statusTitle}>Supabase write sync</Text>
              <Text style={styles.statusText}>
                Waiting for real auth and RLS policies
              </Text>
            </View>
          </View>

          <View style={styles.statusRow}>
            <Text style={styles.statusIcon}>🔐</Text>
            <View style={styles.statusInfo}>
              <Text style={styles.statusTitle}>Tenant context</Text>
              <Text style={styles.statusText}>
                Restaurant {activeRestaurantId ? 'set' : 'missing'} · Branch{' '}
                {activeBranchId ? 'set' : 'missing'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={handleRetrySync}
            disabled={syncing}
          >
            <Text style={styles.primaryBtnText}>
              {syncing ? 'Checking Sync...' : 'Retry Sync Check'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryBtn} onPress={handleExplainRls}>
            <Text style={styles.secondaryBtnText}>Why RLS Blocks Sync?</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Pending Queue</Text>

        <View style={styles.card}>
          {report.localOrders.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyIcon}>✅</Text>
              <Text style={styles.emptyTitle}>No pending local orders</Text>
              <Text style={styles.emptyText}>
                New offline/local orders will appear here.
              </Text>
            </View>
          ) : (
            report.localOrders.map((order) => (
              <View key={order.id} style={styles.queueRow}>
                <View style={styles.queueLeft}>
                  <Text style={styles.queueOrder}>Order #{order.order_number}</Text>
                  <Text style={styles.queueMeta}>
                    {order.order_type === 'dine-in'
                      ? `Table ${order.table_number || '—'}`
                      : 'Takeaway'}
                    {' · '}
                    {formatTime(order.created_at)}
                  </Text>
                </View>

                <View style={styles.queueRight}>
                  <Text style={styles.queueTotal}>{money(order.total)}</Text>
                  <Text style={styles.queueStatus}>pending</Text>
                </View>
              </View>
            ))
          )}
        </View>

        <Text style={styles.sectionTitle}>Production Sync Plan</Text>

        <View style={styles.planCard}>
          <View style={styles.planStep}>
            <Text style={styles.planNumber}>1</Text>
            <Text style={styles.planText}>Add real Google login session</Text>
          </View>

          <View style={styles.planStep}>
            <Text style={styles.planNumber}>2</Text>
            <Text style={styles.planText}>
              Add Supabase RLS policies per restaurant_id
            </Text>
          </View>

          <View style={styles.planStep}>
            <Text style={styles.planNumber}>3</Text>
            <Text style={styles.planText}>
              Persistent local queue is now enabled
            </Text>
          </View>

          <View style={styles.planStep}>
            <Text style={styles.planNumber}>4</Text>
            <Text style={styles.planText}>
              Background retry with conflict-safe sync_events
            </Text>
          </View>
        </View>

        <View style={styles.noteBox}>
          <Text style={styles.noteTitle}>Offline-first note</Text>
          <Text style={styles.noteText}>
            The app now creates and stores orders locally first. This keeps the POS
            working even when internet or Supabase sync is unavailable. The next
            production step is secure authentication and RLS.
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

  heroCard: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  heroLabel: {
    color: 'rgba(0,0,0,0.65)',
    fontSize: 12,
    fontWeight: '800',
  },

  heroValue: {
    color: '#000',
    fontSize: 36,
    fontWeight: '900',
    marginTop: 2,
  },

  heroSub: {
    color: 'rgba(0,0,0,0.65)',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },

  syncBadge: {
    width: 70,
    height: 70,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  syncBadgeIcon: {
    fontSize: 24,
  },

  syncBadgeText: {
    color: '#000',
    fontSize: 11,
    fontWeight: '900',
    marginTop: 3,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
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

  card: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
  },

  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },

  switchTextWrap: {
    flex: 1,
  },

  switchTitle: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '900',
  },

  switchSub: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 3,
    lineHeight: 16,
  },

  statusCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    gap: 16,
  },

  statusRow: {
    flexDirection: 'row',
    gap: 12,
  },

  statusIcon: {
    fontSize: 22,
    width: 28,
  },

  statusInfo: {
    flex: 1,
  },

  statusTitle: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '900',
  },

  statusText: {
    color: Colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 3,
  },

  actions: {
    gap: 10,
    marginTop: 18,
  },

  primaryBtn: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.lg,
    alignItems: 'center',
    paddingVertical: 15,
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
    alignItems: 'center',
    paddingVertical: 15,
  },

  secondaryBtnText: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '900',
  },

  emptyBox: {
    alignItems: 'center',
    paddingVertical: 22,
  },

  emptyIcon: {
    fontSize: 36,
    marginBottom: 8,
  },

  emptyTitle: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '900',
  },

  emptyText: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },

  queueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },

  queueLeft: {
    flex: 1,
  },

  queueOrder: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '900',
  },

  queueMeta: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 3,
  },

  queueRight: {
    alignItems: 'flex-end',
  },

  queueTotal: {
    color: Colors.accent,
    fontSize: 13,
    fontWeight: '900',
  },

  queueStatus: {
    color: Colors.textMuted,
    fontSize: 10,
    fontWeight: '900',
    marginTop: 3,
    textTransform: 'uppercase',
  },

  planCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    gap: 12,
  },

  planStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  planNumber: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: Colors.accent,
    color: '#000',
    textAlign: 'center',
    lineHeight: 30,
    fontSize: 13,
    fontWeight: '900',
  },

  planText: {
    flex: 1,
    color: Colors.text,
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 18,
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
