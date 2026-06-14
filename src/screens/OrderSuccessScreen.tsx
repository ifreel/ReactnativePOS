// src/screens/OrderSuccessScreen.tsx
import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, StatusBar, Dimensions,
} from 'react-native';
import { Colors, Spacing, Radius } from '../lib/theme';

const { width } = Dimensions.get('window');

export default function OrderSuccessScreen({ route, navigation }: any) {
  const order = route.params?.order;

  if (!order) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>❌</Text>
          <Text style={styles.errorText}>Order not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleNewOrder = () => {
    navigation.navigate('MenuTab');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Success Message */}
        <View style={styles.successSection}>
          <Text style={styles.successIcon}>✅</Text>
          <Text style={styles.successTitle}>Order Confirmed!</Text>
          <Text style={styles.successSub}>Thank you for your order</Text>
        </View>

        {/* Receipt Container */}
        <View style={styles.receiptBox}>
          
          {/* Restaurant Header */}
          <View style={styles.receiptHeader}>
            <Text style={styles.restaurantName}>🍽️ RESTAURANT POS</Text>
            <Text style={styles.receiptLabel}>INVOICE</Text>
          </View>

          <View style={styles.divider} />

          {/* Order Details */}
          <View style={styles.orderDetails}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Order #</Text>
              <Text style={styles.detailValue}>{order.order_number}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Date</Text>
              <Text style={styles.detailValue}>
                {new Date(order.created_at).toLocaleDateString('en-US')}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Time</Text>
              <Text style={styles.detailValue}>
                {new Date(order.created_at).toLocaleTimeString('en-US', { 
                  hour: '2-digit', 
                  minute: '2-digit',
                  second: '2-digit',
                })}
              </Text>
            </View>
            {order.order_type === 'dine-in' && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Table #</Text>
                <Text style={styles.detailValue}>{order.table_number}</Text>
              </View>
            )}
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Order Type</Text>
              <Text style={styles.detailValue}>
                {order.order_type === 'dine-in' ? '🪑 Dine In' : '📦 Takeaway'}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Items */}
          <View style={styles.itemsSection}>
            <Text style={styles.itemsTitle}>Items Ordered</Text>
            {order.items.map((item: any, idx: number) => (
              <View key={idx} style={styles.receiptItem}>
                <View style={styles.itemLeft}>
                  <Text style={styles.itemEmoji}>{item.emoji}</Text>
                  <View>
                    <Text style={styles.receiptItemName}>{item.name}</Text>
                    <Text style={styles.receiptItemQty}>x{item.qty} @ ${item.price}</Text>
                  </View>
                </View>
                <Text style={styles.receiptItemTotal}>${item.price * item.qty}</Text>
              </View>
            ))}
          </View>

          <View style={styles.divider} />

          {/* Bill Summary */}
          <View style={styles.billSummary}>
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Subtotal</Text>
              <Text style={styles.billValue}>${order.subtotal}</Text>
            </View>
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Tax (5%)</Text>
              <Text style={styles.billValue}>${order.tax}</Text>
            </View>
            {order.discount > 0 && (
              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Discount</Text>
                <Text style={[styles.billValue, { color: Colors.green }]}>−${order.discount}</Text>
              </View>
            )}
            <View style={[styles.billRow, styles.billTotalRow]}>
              <Text style={styles.billTotalLabel}>Total Amount</Text>
              <Text style={styles.billTotalValue}>${order.total}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Payment Info */}
          <View style={styles.paymentInfo}>
            <Text style={styles.paymentLabel}>Payment Method</Text>
            <Text style={styles.paymentMethod}>
              {order.payment_method === 'cash' && '💵 Cash'}
              {order.payment_method === 'card' && '💳 Card/Debit'}
              {order.payment_method === 'digital' && '📱 Digital'}
              {order.payment_method === 'split' && '✂️ Split Payment'}
            </Text>
            
            {order.split_payment && (
              <>
                <Text style={styles.splitDetailLabel}>Split Details:</Text>
                <View style={styles.splitDetail}>
                  <Text style={styles.splitDetailItem}>Cash: ${order.split_payment.cash}</Text>
                  <Text style={styles.splitDetailItem}>Card/Digital: ${order.split_payment.card}</Text>
                </View>
              </>
            )}
          </View>

          <View style={styles.divider} />

          {/* Footer */}
          <View style={styles.receiptFooter}>
            <Text style={styles.thankYouText}>Thank You!</Text>
            <Text style={styles.footerNote}>We hope you enjoy your meal</Text>
            <Text style={styles.footerTime}>
              Prepared at: {new Date(order.created_at).toLocaleTimeString('en-US')}
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsSection}>
          <TouchableOpacity 
            style={styles.actionBtn}
            onPress={handleNewOrder}
            activeOpacity={0.85}
          >
            <Text style={styles.actionBtnText}>🛒 New Order</Text>
          </TouchableOpacity>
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
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },

  successSection: {
    alignItems: 'center',
    marginBottom: Spacing.xxl,
    gap: 12,
  },
  successIcon: {
    fontSize: 64,
  },
  successTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.text,
  },
  successSub: {
    fontSize: 14,
    color: Colors.textMuted,
  },

  receiptBox: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.xxl,
  },

  receiptHeader: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  restaurantName: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
    letterSpacing: 1.5,
  },
  receiptLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 4,
    fontWeight: '600',
  },

  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.lg,
  },

  orderDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailLabel: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  detailValue: {
    fontSize: 12,
    color: Colors.text,
    fontWeight: '600',
  },

  itemsSection: {
    marginBottom: Spacing.lg,
  },
  itemsTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  receiptItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  itemEmoji: {
    fontSize: 20,
  },
  receiptItemName: {
    fontSize: 12,
    color: Colors.text,
    fontWeight: '500',
  },
  receiptItemQty: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  receiptItemTotal: {
    fontSize: 12,
    color: Colors.text,
    fontWeight: '600',
    minWidth: 50,
    textAlign: 'right',
  },

  billSummary: {
    gap: 10,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  billLabel: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  billValue: {
    fontSize: 12,
    color: Colors.text,
    fontWeight: '500',
  },
  billTotalRow: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.md,
    marginTop: Spacing.md,
  },
  billTotalLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.text,
  },
  billTotalValue: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.accent,
  },

  paymentInfo: {
    gap: 8,
  },
  paymentLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  paymentMethod: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '700',
  },
  splitDetailLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 8,
    fontWeight: '600',
  },
  splitDetail: {
    gap: 4,
  },
  splitDetailItem: {
    fontSize: 12,
    color: Colors.text,
    fontWeight: '500',
  },

  receiptFooter: {
    alignItems: 'center',
    gap: 4,
  },
  thankYouText: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.accent,
  },
  footerNote: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  footerTime: {
    fontSize: 10,
    color: Colors.textDim,
    marginTop: 4,
  },

  actionsSection: {
    gap: Spacing.lg,
  },
  actionBtn: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.md,
    padding: 16,
    alignItems: 'center',
  },
  actionBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#000',
  },

  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.lg,
  },
  errorIcon: {
    fontSize: 56,
  },
  errorText: {
    fontSize: 16,
    color: Colors.text,
    fontWeight: '600',
  },
});
