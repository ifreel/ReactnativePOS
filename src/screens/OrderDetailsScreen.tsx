// src/screens/OrderDetailsScreen.tsx
import React, { useMemo } from 'react';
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
import { Order } from '../types';
import { Colors, Radius, Spacing } from '../lib/theme';
import { printReceipt } from '../lib/printer';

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

function getNextAction(status: Order['status']) {
  if (status === 'pending') {
    return {
      label: 'Start Preparing',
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
      label: 'Complete Order',
      next: 'completed' as Order['status'],
    };
  }

  return null;
}

export default function OrderDetailsScreen({ route, navigation }: any) {
  const { orderId } = route.params || {};

  const orders = useStore((s) => s.orders);
  const printers = useStore((s) => s.printers);
  const selectedPrinterId = useStore((s) => s.selectedPrinterId);
  const updateOrderStatus = useStore((s) => s.updateOrderStatus);
  const receiptTemplate = useStore((s) => s.receiptTemplate);

  const order = orders.find((item) => item.id === orderId);

  const selectedPrinter = useMemo(() => {
    return (
      printers.find((printer) => printer.id === selectedPrinterId) ||
      printers.find((printer) => printer.isDefault) ||
      printers[0]
    );
  }, [printers, selectedPrinterId]);

  if (!order) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backText}>‹</Text>
          </TouchableOpacity>

          <View style={styles.headerText}>
            <Text style={styles.title}>Order not found</Text>
            <Text style={styles.subtitle}>This order is no longer available</Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const nextAction = getNextAction(order.status);

  const handleReprint = async () => {
    if (!selectedPrinter) {
      Alert.alert('No printer', 'Please add a printer from More → Printers.');
      return;
    }

    const ok = await printReceipt(order, selectedPrinter, receiptTemplate);

    Alert.alert(
      ok ? 'Receipt sent' : 'Print failed',
      ok
        ? `Mock receipt sent to ${selectedPrinter.name}.`
        : 'Could not print receipt.'
    );
  };

  const handleCancel = () => {
    Alert.alert('Cancel order?', `Cancel Order #${order.order_number}?`, [
      {
        text: 'No',
        style: 'cancel',
      },
      {
        text: 'Cancel Order',
        style: 'destructive',
        onPress: () => updateOrderStatus(order.id, 'cancelled'),
      },
    ]);
  };

  const handleStatusUpdate = (status: Order['status']) => {
    updateOrderStatus(order.id, status);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <View style={styles.headerText}>
          <Text style={styles.title}>Order #{order.order_number}</Text>
          <Text style={styles.subtitle}>
            {order.order_type === 'dine-in'
              ? `Table ${order.table_number || '—'}`
              : 'Takeaway'}
            {' · '}
            {new Date(order.created_at).toLocaleString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              month: 'short',
              day: 'numeric',
            })}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View>
            <Text style={styles.heroLabel}>Total Amount</Text>
            <Text style={styles.heroValue}>{money(order.total)}</Text>
            <Text style={styles.heroSub}>
              {order.payment_method.toUpperCase()} payment
            </Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              { borderColor: getStatusColor(order.status) },
            ]}
          >
            <Text
              style={[
                styles.statusBadgeText,
                { color: getStatusColor(order.status) },
              ]}
            >
              {order.status}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Order Items</Text>

        <View style={styles.card}>
          {order.items.map((item) => (
            <View key={`${order.id}_${item.id}`} style={styles.itemRow}>
              <View style={styles.qtyBox}>
                <Text style={styles.qtyText}>{item.qty}</Text>
              </View>

              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemMeta}>{money(item.price)} each</Text>

                {item.notes ? (
                  <Text style={styles.itemNote}>Note: {item.notes}</Text>
                ) : null}
              </View>

              <Text style={styles.itemTotal}>
                {money(item.price * item.qty)}
              </Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Bill Summary</Text>

        <View style={styles.card}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>{money(order.subtotal)}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Tax</Text>
            <Text style={styles.summaryValue}>{money(order.tax)}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Discount</Text>
            <Text style={[styles.summaryValue, styles.discountValue]}>
              −{money(order.discount)}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{money(order.total)}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Order Info</Text>

        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Order ID</Text>
            <Text style={styles.infoValue} numberOfLines={1}>
              {order.id}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Order Type</Text>
            <Text style={styles.infoValue}>{order.order_type}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Staff</Text>
            <Text style={styles.infoValue}>{order.waiter_name || 'POS User'}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Printer</Text>
            <Text style={styles.infoValue}>
              {selectedPrinter?.name || 'No printer'}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Sync</Text>
            <Text
              style={[
                styles.infoValue,
                order.id.startsWith('local_') && { color: Colors.accent },
              ]}
            >
              {order.id.startsWith('local_') ? 'Local pending' : 'Synced/demo'}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Actions</Text>

        <View style={styles.actions}>
          {nextAction ? (
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => handleStatusUpdate(nextAction.next)}
            >
              <Text style={styles.primaryBtnText}>{nextAction.label}</Text>
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity style={styles.secondaryBtn} onPress={handleReprint}>
            <Text style={styles.secondaryBtnText}>Reprint Receipt</Text>
          </TouchableOpacity>

          {order.status !== 'completed' && order.status !== 'cancelled' ? (
            <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
              <Text style={styles.cancelBtnText}>Cancel Order</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.noteBox}>
          <Text style={styles.noteTitle}>Receipt preview</Text>
          <Text style={styles.noteText}>
            Reprint uses the current mock printer system and logs the receipt in
            console. Real printer output will be connected during Android native
            printer integration.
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
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  heroLabel: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '800',
  },

  heroValue: {
    color: Colors.accent,
    fontSize: 32,
    fontWeight: '900',
    marginTop: 4,
  },

  heroSub: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 4,
    fontWeight: '700',
  },

  statusBadge: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },

  statusBadgeText: {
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

  card: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
  },

  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },

  qtyBox: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },

  qtyText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '900',
  },

  itemInfo: {
    flex: 1,
  },

  itemName: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '900',
  },

  itemMeta: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 3,
  },

  itemNote: {
    color: Colors.accent,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
  },

  itemTotal: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: '900',
  },

  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    gap: 12,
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

  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 10,
  },

  totalLabel: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: '900',
  },

  totalValue: {
    color: Colors.accent,
    fontSize: 19,
    fontWeight: '900',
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
    textTransform: 'capitalize',
  },

  actions: {
    gap: 10,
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

  cancelBtn: {
    backgroundColor: Colors.redSoft,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.35)',
    borderRadius: Radius.lg,
    alignItems: 'center',
    paddingVertical: 15,
  },

  cancelBtnText: {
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
