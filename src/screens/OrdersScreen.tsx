// src/screens/OrdersScreen.tsx
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { useStore } from '../store';
import { Order } from '../types';
import { Colors, Radius, Spacing } from '../lib/theme';

type FilterKey = 'all' | 'active' | 'completed' | 'cancelled';

function money(value: number) {
  return `$${Number(value || 0).toFixed(2)}`;
}

function getStatusColor(status: Order['status']) {
  switch (status) {
    case 'pending':
      return Colors.accent;
    case 'preparing':
      return '#60A5FA';
    case 'ready':
      return Colors.green;
    case 'completed':
      return Colors.textMuted;
    case 'cancelled':
      return Colors.red;
    default:
      return Colors.textMuted;
  }
}

function getStatusLabel(status: Order['status']) {
  switch (status) {
    case 'pending':
      return 'Pending';
    case 'preparing':
      return 'Preparing';
    case 'ready':
      return 'Ready';
    case 'completed':
      return 'Completed';
    case 'cancelled':
      return 'Cancelled';
    default:
      return 'Pending';
  }
}

function getNextAction(status: Order['status']) {
  if (status === 'pending') {
    return {
      label: 'Start',
      next: 'preparing' as Order['status'],
    };
  }

  if (status === 'preparing') {
    return {
      label: 'Mark Ready',
      next: 'ready' as Order['status'],
    };
  }

  if (status === 'ready') {
    return {
      label: 'Complete',
      next: 'completed' as Order['status'],
    };
  }

  return null;
}

export default function OrdersScreen({ navigation }: any) {
  const orders = useStore((s) => s.orders);
  const fetchOrders = useStore((s) => s.fetchOrders);
  const updateOrderStatus = useStore((s) => s.updateOrderStatus);
  const activeRestaurantId = useStore((s) => s.activeRestaurantId);

  const [filter, setFilter] = useState<FilterKey>('all');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, [activeRestaurantId]);

  const stats = useMemo(() => {
    const active = orders.filter((o) =>
      ['pending', 'preparing', 'ready'].includes(o.status)
    );

    const completed = orders.filter((o) => o.status === 'completed');

    const revenue = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, order) => sum + Number(order.total || 0), 0);

    return {
      total: orders.length,
      active: active.length,
      completed: completed.length,
      revenue,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (filter === 'active') {
      return orders.filter((o) =>
        ['pending', 'preparing', 'ready'].includes(o.status)
      );
    }

    if (filter === 'completed') {
      return orders.filter((o) => o.status === 'completed');
    }

    if (filter === 'cancelled') {
      return orders.filter((o) => o.status === 'cancelled');
    }

    return orders;
  }, [orders, filter]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  };

  const openOrder = (order: Order) => {
    navigation.navigate('OrderDetailsScreen', {
      orderId: order.id,
    });
  };

  const renderOrderCard = (order: Order) => {
    const nextAction = getNextAction(order.status);

    return (
      <View key={order.id} style={styles.orderCard}>
        <View style={styles.cardTop}>
          <View style={styles.orderInfo}>
            <Text style={styles.orderNo}>Order #{order.order_number}</Text>
            <Text style={styles.orderMeta}>
              {order.order_type === 'dine-in'
                ? `Table ${order.table_number || '—'}`
                : 'Takeaway'}
              {'  ·  '}
              {new Date(order.created_at).toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
          </View>

          <View
            style={[
              styles.statusPill,
              { borderColor: getStatusColor(order.status) },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                { color: getStatusColor(order.status) },
              ]}
            >
              {getStatusLabel(order.status)}
            </Text>
          </View>
        </View>

        <View style={styles.itemsBox}>
          {order.items.slice(0, 3).map((item) => (
            <View key={`${order.id}_${item.id}`} style={styles.itemRow}>
              <Text style={styles.itemName} numberOfLines={1}>
                {item.qty}× {item.name}
              </Text>
              <Text style={styles.itemTotal}>
                {money(item.price * item.qty)}
              </Text>
            </View>
          ))}

          {order.items.length > 3 ? (
            <Text style={styles.moreItemsText}>
              +{order.items.length - 3} more items
            </Text>
          ) : null}
        </View>

        <View style={styles.cardBottom}>
          <View>
            <Text style={styles.paymentText}>
              Payment: {order.payment_method.toUpperCase()}
            </Text>
            <Text style={styles.totalText}>{money(order.total)}</Text>
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.viewBtn}
              onPress={() => openOrder(order)}
            >
              <Text style={styles.viewBtnText}>View</Text>
            </TouchableOpacity>

            {order.status !== 'completed' && order.status !== 'cancelled' ? (
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => updateOrderStatus(order.id, 'cancelled')}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            ) : null}

            {nextAction ? (
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => updateOrderStatus(order.id, nextAction.next)}
              >
                <Text style={styles.primaryBtnText}>{nextAction.label}</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Orders</Text>
          <Text style={styles.subtitle}>Track live and completed orders</Text>
        </View>

        <TouchableOpacity style={styles.refreshBtn} onPress={onRefresh}>
          {refreshing ? (
            <ActivityIndicator color={Colors.accent} size="small" />
          ) : (
            <Text style={styles.refreshText}>↻</Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.active}</Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.completed}</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statValue}>{money(stats.revenue)}</Text>
          <Text style={styles.statLabel}>Revenue</Text>
        </View>
      </View>

      <View style={styles.filterRow}>
        {[
          { key: 'all', label: 'All' },
          { key: 'active', label: 'Active' },
          { key: 'completed', label: 'Done' },
          { key: 'cancelled', label: 'Void' },
        ].map((item) => {
          const active = filter === item.key;

          return (
            <TouchableOpacity
              key={item.key}
              style={[styles.filterChip, active && styles.filterChipActive]}
              onPress={() => setFilter(item.key as FilterKey)}
            >
              <Text
                style={[
                  styles.filterText,
                  active && styles.filterTextActive,
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.list,
          filteredOrders.length === 0 && styles.emptyList,
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.accent}
          />
        }
      >
        {filteredOrders.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyTitle}>No orders found</Text>
            <Text style={styles.emptyText}>
              New orders will appear here after checkout.
            </Text>
          </View>
        ) : (
          filteredOrders.map(renderOrderCard)
        )}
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
    justifyContent: 'space-between',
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

  refreshBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Colors.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },

  refreshText: {
    color: Colors.accent,
    fontSize: 20,
    fontWeight: '900',
  },

  statsRow: {
    flexDirection: 'row',
    gap: 10,
    padding: Spacing.lg,
    paddingBottom: 8,
  },

  statCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: 12,
  },

  statValue: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '900',
  },

  statLabel: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },

  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },

  filterChip: {
    flex: 1,
    minHeight: 36,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },

  filterChipActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },

  filterText: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '800',
  },

  filterTextActive: {
    color: '#000',
  },

  list: {
    padding: Spacing.lg,
    paddingTop: 0,
    paddingBottom: 90,
  },

  emptyList: {
    flexGrow: 1,
  },

  orderCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: 12,
  },

  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },

  orderInfo: {
    flex: 1,
  },

  orderNo: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '900',
  },

  orderMeta: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 3,
  },

  statusPill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    alignSelf: 'flex-start',
  },

  statusText: {
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
  },

  itemsBox: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginTop: 12,
    paddingVertical: 10,
    gap: 6,
  },

  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },

  itemName: {
    flex: 1,
    color: Colors.text,
    fontSize: 13,
    fontWeight: '600',
  },

  itemTotal: {
    color: Colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },

  moreItemsText: {
    color: Colors.accent,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 3,
  },

  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    gap: 10,
  },

  paymentText: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },

  totalText: {
    color: Colors.accent,
    fontSize: 18,
    fontWeight: '900',
    marginTop: 2,
  },

  actionRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    flex: 1,
  },

  viewBtn: {
    borderRadius: 12,
    backgroundColor: Colors.cardAlt,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },

  viewBtnText: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: '900',
  },

  cancelBtn: {
    borderRadius: 12,
    backgroundColor: Colors.redSoft,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },

  cancelBtnText: {
    color: Colors.red,
    fontSize: 12,
    fontWeight: '900',
  },

  primaryBtn: {
    borderRadius: 12,
    backgroundColor: Colors.accent,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },

  primaryBtnText: {
    color: '#000',
    fontSize: 12,
    fontWeight: '900',
  },

  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },

  emptyIcon: {
    fontSize: 52,
    marginBottom: 14,
  },

  emptyTitle: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: '900',
  },

  emptyText: {
    color: Colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
});
