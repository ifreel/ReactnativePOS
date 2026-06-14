// src/screens/ReportsScreen.tsx
import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { useStore } from '../store';
import { Order, PaymentMethod } from '../types';
import { Colors, Radius, Spacing } from '../lib/theme';

type RangeKey = 'today' | 'all';
type PaymentBreakdown = Record<PaymentMethod, number>;

function money(value: number) {
  return `$${Number(value || 0).toFixed(2)}`;
}

function isToday(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();

  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

function getOrderHour(dateString: string) {
  return new Date(dateString).toLocaleTimeString('en-US', {
    hour: '2-digit',
    hour12: true,
  });
}

function getStatusColor(status: Order['status']) {
  switch (status) {
    case 'completed':
      return Colors.green;
    case 'cancelled':
      return Colors.red;
    case 'ready':
      return Colors.green;
    case 'preparing':
      return '#60A5FA';
    case 'pending':
      return Colors.accent;
    default:
      return Colors.textMuted;
  }
}

export default function ReportsScreen() {
  const orders = useStore((s) => s.orders);
  const [range, setRange] = useState<RangeKey>('today');

  const filteredOrders = useMemo(() => {
    if (range === 'today') {
      return orders.filter((order) => isToday(order.created_at));
    }

    return orders;
  }, [orders, range]);

  const report = useMemo(() => {
    const validOrders = filteredOrders.filter(
      (order) => order.status !== 'cancelled'
    );

    const completedOrders = filteredOrders.filter(
      (order) => order.status === 'completed'
    );

    const activeOrders = filteredOrders.filter((order) =>
      ['pending', 'preparing', 'ready'].includes(order.status)
    );

    const cancelledOrders = filteredOrders.filter(
      (order) => order.status === 'cancelled'
    );

    const grossSales = validOrders.reduce(
      (sum, order) => sum + Number(order.total || 0),
      0
    );

    const subtotal = validOrders.reduce(
      (sum, order) => sum + Number(order.subtotal || 0),
      0
    );

    const tax = validOrders.reduce(
      (sum, order) => sum + Number(order.tax || 0),
      0
    );

    const discount = validOrders.reduce(
      (sum, order) => sum + Number(order.discount || 0),
      0
    );

    const averageOrderValue =
      validOrders.length > 0 ? grossSales / validOrders.length : 0;

    const paymentBreakdown: PaymentBreakdown = {
      cash: 0,
      card: 0,
      digital: 0,
      split: 0,
    };

    validOrders.forEach((order) => {
      paymentBreakdown[order.payment_method] =
        (paymentBreakdown[order.payment_method] || 0) + Number(order.total || 0);
    });

    const itemMap: Record<
      string,
      {
        name: string;
        qty: number;
        revenue: number;
      }
    > = {};

    validOrders.forEach((order) => {
      order.items.forEach((item) => {
        if (!itemMap[item.name]) {
          itemMap[item.name] = {
            name: item.name,
            qty: 0,
            revenue: 0,
          };
        }

        itemMap[item.name].qty += item.qty;
        itemMap[item.name].revenue += item.price * item.qty;
      });
    });

    const topItems = Object.values(itemMap)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    const hourlyMap: Record<string, number> = {};

    validOrders.forEach((order) => {
      const hour = getOrderHour(order.created_at);
      hourlyMap[hour] = (hourlyMap[hour] || 0) + Number(order.total || 0);
    });

    const hourlySales = Object.entries(hourlyMap)
      .map(([hour, sales]) => ({
        hour,
        sales,
      }))
      .sort((a, b) => a.hour.localeCompare(b.hour));

    const recentOrders = [...filteredOrders]
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      .slice(0, 6);

    return {
      totalOrders: filteredOrders.length,
      validOrders: validOrders.length,
      completedOrders: completedOrders.length,
      activeOrders: activeOrders.length,
      cancelledOrders: cancelledOrders.length,
      grossSales,
      subtotal,
      tax,
      discount,
      averageOrderValue,
      paymentBreakdown,
      topItems,
      hourlySales,
      recentOrders,
    };
  }, [filteredOrders]);

  const maxPaymentValue = Math.max(
    1,
    ...Object.values(report.paymentBreakdown)
  );

  const maxHourlyValue = Math.max(
    1,
    ...report.hourlySales.map((item) => item.sales)
  );

  const renderPaymentRow = (
    method: PaymentMethod,
    label: string,
    icon: string
  ) => {
    const value = report.paymentBreakdown[method] || 0;
    const percent = Math.round((value / maxPaymentValue) * 100);

    return (
      <View style={styles.breakdownRow} key={method}>
        <View style={styles.breakdownLeft}>
          <Text style={styles.breakdownIcon}>{icon}</Text>
          <Text style={styles.breakdownLabel}>{label}</Text>
        </View>

        <View style={styles.breakdownCenter}>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${percent}%` }]} />
          </View>
        </View>

        <Text style={styles.breakdownValue}>{money(value)}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Reports</Text>
          <Text style={styles.subtitle}>Sales, payments and menu performance</Text>
        </View>

        <View style={styles.rangeSwitch}>
          <TouchableOpacity
            style={[
              styles.rangeBtn,
              range === 'today' && styles.rangeBtnActive,
            ]}
            onPress={() => setRange('today')}
          >
            <Text
              style={[
                styles.rangeText,
                range === 'today' && styles.rangeTextActive,
              ]}
            >
              Today
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.rangeBtn, range === 'all' && styles.rangeBtnActive]}
            onPress={() => setRange('all')}
          >
            <Text
              style={[
                styles.rangeText,
                range === 'all' && styles.rangeTextActive,
              ]}
            >
              All
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.heroCard}>
          <Text style={styles.heroLabel}>Gross Sales</Text>
          <Text style={styles.heroValue}>{money(report.grossSales)}</Text>

          <View style={styles.heroStats}>
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatValue}>{report.validOrders}</Text>
              <Text style={styles.heroStatLabel}>Paid/Valid</Text>
            </View>

            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatValue}>
                {money(report.averageOrderValue)}
              </Text>
              <Text style={styles.heroStatLabel}>Avg Order</Text>
            </View>

            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatValue}>{report.activeOrders}</Text>
              <Text style={styles.heroStatLabel}>Active</Text>
            </View>
          </View>
        </View>

        <View style={styles.metricGrid}>
          <View style={styles.metricCard}>
            <Text style={styles.metricIcon}>🧾</Text>
            <Text style={styles.metricValue}>{report.totalOrders}</Text>
            <Text style={styles.metricLabel}>Total Orders</Text>
          </View>

          <View style={styles.metricCard}>
            <Text style={styles.metricIcon}>✅</Text>
            <Text style={styles.metricValue}>{report.completedOrders}</Text>
            <Text style={styles.metricLabel}>Completed</Text>
          </View>

          <View style={styles.metricCard}>
            <Text style={styles.metricIcon}>⏳</Text>
            <Text style={styles.metricValue}>{report.activeOrders}</Text>
            <Text style={styles.metricLabel}>Active</Text>
          </View>

          <View style={styles.metricCard}>
            <Text style={styles.metricIcon}>🚫</Text>
            <Text style={styles.metricValue}>{report.cancelledOrders}</Text>
            <Text style={styles.metricLabel}>Cancelled</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Bill Summary</Text>

        <View style={styles.card}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>{money(report.subtotal)}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Tax</Text>
            <Text style={styles.summaryValue}>{money(report.tax)}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Discounts</Text>
            <Text style={[styles.summaryValue, styles.discountValue]}>
              −{money(report.discount)}
            </Text>
          </View>

          <View style={styles.summaryDivider} />

          <View style={styles.summaryRow}>
            <Text style={styles.summaryTotalLabel}>Net Sales</Text>
            <Text style={styles.summaryTotalValue}>{money(report.grossSales)}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Payment Breakdown</Text>

        <View style={styles.card}>
          {renderPaymentRow('cash', 'Cash', '💵')}
          {renderPaymentRow('card', 'Card', '💳')}
          {renderPaymentRow('digital', 'Digital', '📱')}
          {renderPaymentRow('split', 'Split', '✂️')}
        </View>

        <Text style={styles.sectionTitle}>Top Selling Items</Text>

        <View style={styles.card}>
          {report.topItems.length === 0 ? (
            <View style={styles.emptySmall}>
              <Text style={styles.emptySmallText}>No item sales yet.</Text>
            </View>
          ) : (
            report.topItems.map((item, index) => (
              <View key={item.name} style={styles.topItemRow}>
                <View style={styles.rankBox}>
                  <Text style={styles.rankText}>{index + 1}</Text>
                </View>

                <View style={styles.topItemInfo}>
                  <Text style={styles.topItemName}>{item.name}</Text>
                  <Text style={styles.topItemMeta}>{item.qty} sold</Text>
                </View>

                <Text style={styles.topItemRevenue}>{money(item.revenue)}</Text>
              </View>
            ))
          )}
        </View>

        <Text style={styles.sectionTitle}>Hourly Sales</Text>

        <View style={styles.card}>
          {report.hourlySales.length === 0 ? (
            <View style={styles.emptySmall}>
              <Text style={styles.emptySmallText}>No sales data yet.</Text>
            </View>
          ) : (
            report.hourlySales.map((item) => {
              const percent = Math.max(
                8,
                Math.round((item.sales / maxHourlyValue) * 100)
              );

              return (
                <View key={item.hour} style={styles.hourRow}>
                  <Text style={styles.hourLabel}>{item.hour}</Text>

                  <View style={styles.hourBarTrack}>
                    <View
                      style={[styles.hourBarFill, { width: `${percent}%` }]}
                    />
                  </View>

                  <Text style={styles.hourValue}>{money(item.sales)}</Text>
                </View>
              );
            })
          )}
        </View>

        <Text style={styles.sectionTitle}>Recent Orders</Text>

        <View style={styles.card}>
          {report.recentOrders.length === 0 ? (
            <View style={styles.emptySmall}>
              <Text style={styles.emptySmallText}>No recent orders.</Text>
            </View>
          ) : (
            report.recentOrders.map((order) => (
              <View key={order.id} style={styles.recentOrderRow}>
                <View>
                  <Text style={styles.recentOrderNo}>
                    Order #{order.order_number}
                  </Text>
                  <Text style={styles.recentOrderMeta}>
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

                <View style={styles.recentRight}>
                  <Text style={styles.recentTotal}>{money(order.total)}</Text>
                  <Text
                    style={[
                      styles.recentStatus,
                      { color: getStatusColor(order.status) },
                    ]}
                  >
                    {order.status}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>

        <View style={styles.noteBox}>
          <Text style={styles.noteTitle}>Demo/local report mode</Text>
          <Text style={styles.noteText}>
            These reports are calculated from current app orders. After real
            Google login and RLS setup, reports will load synced Supabase data.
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
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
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

  rangeSwitch: {
    flexDirection: 'row',
    backgroundColor: Colors.bg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 3,
  },

  rangeBtn: {
    minWidth: 58,
    minHeight: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },

  rangeBtnActive: {
    backgroundColor: Colors.accent,
  },

  rangeText: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '900',
  },

  rangeTextActive: {
    color: '#000',
  },

  content: {
    padding: Spacing.lg,
    paddingBottom: 90,
  },

  heroCard: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    marginBottom: 14,
  },

  heroLabel: {
    color: 'rgba(0,0,0,0.65)',
    fontSize: 13,
    fontWeight: '800',
  },

  heroValue: {
    color: '#000',
    fontSize: 34,
    fontWeight: '900',
    marginTop: 4,
  },

  heroStats: {
    flexDirection: 'row',
    marginTop: 18,
    gap: 10,
  },

  heroStatItem: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.1)',
    borderRadius: 14,
    padding: 10,
  },

  heroStatValue: {
    color: '#000',
    fontSize: 15,
    fontWeight: '900',
  },

  heroStatLabel: {
    color: 'rgba(0,0,0,0.65)',
    fontSize: 10,
    marginTop: 2,
    fontWeight: '700',
  },

  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  metricCard: {
    width: '48%',
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: 14,
  },

  metricIcon: {
    fontSize: 24,
    marginBottom: 8,
  },

  metricValue: {
    color: Colors.text,
    fontSize: 22,
    fontWeight: '900',
  },

  metricLabel: {
    color: Colors.textMuted,
    fontSize: 11,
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
    borderRadius: Radius.lg,
    padding: Spacing.lg,
  },

  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 7,
  },

  summaryLabel: {
    color: Colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },

  summaryValue: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: '800',
  },

  discountValue: {
    color: Colors.green,
  },

  summaryDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 10,
  },

  summaryTotalLabel: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '900',
  },

  summaryTotalValue: {
    color: Colors.accent,
    fontSize: 18,
    fontWeight: '900',
  },

  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },

  breakdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 86,
    gap: 7,
  },

  breakdownIcon: {
    fontSize: 19,
  },

  breakdownLabel: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: '800',
  },

  breakdownCenter: {
    flex: 1,
  },

  progressTrack: {
    height: 9,
    backgroundColor: Colors.bg,
    borderRadius: 99,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: Colors.accent,
    borderRadius: 99,
  },

  breakdownValue: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: '900',
    width: 74,
    textAlign: 'right',
  },

  topItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },

  rankBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },

  rankText: {
    color: '#000',
    fontSize: 13,
    fontWeight: '900',
  },

  topItemInfo: {
    flex: 1,
  },

  topItemName: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '900',
  },

  topItemMeta: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },

  topItemRevenue: {
    color: Colors.accent,
    fontSize: 13,
    fontWeight: '900',
  },

  hourRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },

  hourLabel: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '800',
    width: 58,
  },

  hourBarTrack: {
    flex: 1,
    height: 12,
    backgroundColor: Colors.bg,
    borderRadius: 99,
    overflow: 'hidden',
  },

  hourBarFill: {
    height: '100%',
    backgroundColor: Colors.accent,
    borderRadius: 99,
  },

  hourValue: {
    color: Colors.text,
    fontSize: 11,
    fontWeight: '900',
    width: 70,
    textAlign: 'right',
  },

  recentOrderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 10,
  },

  recentOrderNo: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '900',
  },

  recentOrderMeta: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },

  recentRight: {
    alignItems: 'flex-end',
  },

  recentTotal: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: '900',
  },

  recentStatus: {
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
    marginTop: 3,
  },

  emptySmall: {
    paddingVertical: 14,
    alignItems: 'center',
  },

  emptySmallText: {
    color: Colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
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
