// src/screens/CartScreen.tsx
import React, { useMemo, useState } from 'react';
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
import { printReceipt } from '../lib/printer';
import { PaymentMethod } from '../types';
import { Colors, Radius, Spacing } from '../lib/theme';
import { consumeInventory } from '../services/inventoryService';
const PAY_OPTIONS: { id: PaymentMethod; label: string; icon: string; note: string }[] = [
  {
    id: 'cash',
    label: 'Cash',
    icon: '💵',
    note: 'Manual cash payment',
  },
  {
    id: 'card',
    label: 'Card',
    icon: '💳',
    note: 'Gateway later',
  },
  {
    id: 'digital',
    label: 'Digital',
    icon: '📱',
    note: 'Manual digital payment',
  },
  {
    id: 'split',
    label: 'Split',
    icon: '✂️',
    note: 'Cash + card/digital',
  },
];

function money(value: number) {
  return `$${Number(value || 0).toFixed(2)}`;
}

export default function CartScreen({ navigation }: any) {
  const cart = useStore((s) => s.cart);
  const updateQty = useStore((s) => s.updateQty);
  const subtotal = useStore((s) => s.subtotal);
  const taxAmount = useStore((s) => s.taxAmount);
  const totalAmount = useStore((s) => s.totalAmount);
  const setPaymentMethod = useStore((s) => s.setPaymentMethod);
  const setDiscount = useStore((s) => s.setDiscount);
  const createOrder = useStore((s) => s.createOrder);
  const printers = useStore((s) => s.printers);
  const selectedPrinterId = useStore((s) => s.selectedPrinterId);
  const orderType = useStore((s) => s.orderType);
  const tableNumber = useStore((s) => s.tableNumber);
  const clearCart = useStore((s) => s.clearCart);
  const receiptTemplate = useStore((s) => s.receiptTemplate);

  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>('cash');
  const [discountInput, setDiscountInput] = useState('');
  const [splitCash, setSplitCash] = useState('');
  const [placing, setPlacing] = useState(false);

  const selectedPrinter = printers.find((p) => p.id === selectedPrinterId);

  const sub = subtotal();
  const tax = taxAmount();

  const discount = useMemo(() => {
    const value = Number(discountInput);
    if (!Number.isFinite(value) || value < 0) {
      return 0;
    }

    return Math.min(value, sub + tax);
  }, [discountInput, sub, tax]);

  const total = Number(Math.max(0, sub + tax - discount).toFixed(2));

  const splitCashAmount = Number(splitCash) || 0;
  const splitRemaining = Math.max(0, total - splitCashAmount);

  const handleBackToMenu = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    navigation.navigate('MenuBase');
  };

  const handleClearCart = () => {
    Alert.alert('Clear cart?', 'This will remove all items from the cart.', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: clearCart,
      },
    ]);
  };

  const validateOrder = () => {
    if (cart.length === 0) {
      Alert.alert('Cart is empty', 'Add items from the menu first.');
      return false;
    }

    if (orderType === 'dine-in' && !tableNumber) {
      Alert.alert('Select table', 'Please select a table before placing dine-in order.');
      return false;
    }

    if (selectedPayment === 'split') {
      if (splitCashAmount <= 0 || splitCashAmount >= total) {
        Alert.alert(
          'Invalid split amount',
          'Enter a cash amount greater than 0 and less than the total.'
        );
        return false;
      }
    }

    return true;
  };

 const handlePlaceOrder = async () => {
  if (!validateOrder()) {
    return;
  }

  setPlacing(true);

  try {
    setPaymentMethod(selectedPayment);
    setDiscount(discount);

    const savedOrder = await createOrder();

    if (!savedOrder) {
      throw new Error('Could not create order.');
    }

    // ==========================
    // Inventory Consumption
    // ==========================
for (const item of cart) {
  try {
    await consumeInventory(item.id, item.qty);
  } catch (inventoryError) {
    console.log(
      'Inventory consumption skipped:',
      inventoryError
    );
  }
}
    // ==========================

    if (selectedPrinter) {
      await printReceipt(
        savedOrder,
        selectedPrinter,
        receiptTemplate
      );
    }

    setDiscountInput('');
    setSplitCash('');
    setSelectedPayment('cash');

    navigation.navigate('OrderSuccess', {
      order: savedOrder,
    });

  } catch (error: any) {
    console.log('Order placement error:', error);

    Alert.alert(
      'Order failed',
      error?.message ||
        'Something went wrong while placing the order.'
    );
  } finally {
    setPlacing(false);
  }
};

  if (cart.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🛒</Text>
          <Text style={styles.emptyTitle}>Cart is empty</Text>
          <Text style={styles.emptySub}>
            Add items from the menu to start a new order.
          </Text>

          <TouchableOpacity
            style={styles.primarySmallBtn}
            onPress={handleBackToMenu}
            activeOpacity={0.85}
          >
            <Text style={styles.primarySmallBtnText}>Browse Menu</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={handleBackToMenu}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Checkout</Text>
          <Text style={styles.headerSub}>
            {cart.reduce((sum, item) => sum + item.qty, 0)} items
            {orderType === 'dine-in' ? ` · Table ${tableNumber || '—'}` : ' · Takeaway'}
          </Text>
        </View>

        <TouchableOpacity style={styles.clearBtn} onPress={handleClearCart}>
          <Text style={styles.clearText}>Clear</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.sectionLabel}>Order Items</Text>

        {cart.map((item) => (
          <View key={item.id} style={styles.cartItem}>
            <View style={styles.itemIconBox}>
              <Text style={styles.itemEmoji}>{item.emoji}</Text>
            </View>

            <View style={styles.itemInfo}>
              <Text style={styles.itemName} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={styles.itemPrice}>{money(item.price)} each</Text>
            </View>

            <View style={styles.qtyCtrl}>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => updateQty(item.id, item.qty - 1)}
              >
                <Text style={styles.qtyBtnText}>−</Text>
              </TouchableOpacity>

              <Text style={styles.qtyNum}>{item.qty}</Text>

              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => updateQty(item.id, item.qty + 1)}
              >
                <Text style={styles.qtyBtnText}>+</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.itemTotal}>{money(item.price * item.qty)}</Text>
          </View>
        ))}

        <Text style={styles.sectionLabel}>Discount</Text>

        <View style={styles.inputCard}>
          <Text style={styles.inputLabel}>Discount amount</Text>
          <View style={styles.moneyInputWrap}>
            <Text style={styles.moneyPrefix}>$</Text>
            <TextInput
              style={styles.moneyInput}
              value={discountInput}
              onChangeText={setDiscountInput}
              placeholder="0.00"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numeric"
            />
          </View>
        </View>

        <Text style={styles.sectionLabel}>Payment Method</Text>

        <View style={styles.payGrid}>
          {PAY_OPTIONS.map((option) => {
            const active = selectedPayment === option.id;

            return (
              <TouchableOpacity
                key={option.id}
                style={[styles.payBtn, active && styles.payBtnActive]}
                onPress={() => setSelectedPayment(option.id)}
                activeOpacity={0.85}
              >
                <Text style={styles.payIcon}>{option.icon}</Text>
                <Text style={[styles.payLabel, active && styles.payLabelActive]}>
                  {option.label}
                </Text>
                <Text style={[styles.payNote, active && styles.payNoteActive]}>
                  {option.note}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {selectedPayment === 'split' ? (
          <View style={styles.splitBox}>
            <Text style={styles.splitTitle}>Split Payment</Text>

            <View style={styles.splitRow}>
              <Text style={styles.splitLabel}>Cash amount</Text>
              <View style={styles.splitInputWrap}>
                <Text style={styles.moneyPrefix}>$</Text>
                <TextInput
                  style={styles.splitInput}
                  value={splitCash}
                  onChangeText={setSplitCash}
                  keyboardType="numeric"
                  placeholder="0.00"
                  placeholderTextColor={Colors.textMuted}
                />
              </View>
            </View>

            <View style={styles.splitRow}>
              <Text style={styles.splitLabel}>Card / digital remaining</Text>
              <Text style={styles.splitRemaining}>{money(splitRemaining)}</Text>
            </View>
          </View>
        ) : null}

        <Text style={styles.sectionLabel}>Bill Summary</Text>

        <View style={styles.billBox}>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Subtotal</Text>
            <Text style={styles.billValue}>{money(sub)}</Text>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Tax 5%</Text>
            <Text style={styles.billValue}>{money(tax)}</Text>
          </View>

          {discount > 0 ? (
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Discount</Text>
              <Text style={[styles.billValue, styles.discountValue]}>
                −{money(discount)}
              </Text>
            </View>
          ) : null}

          <View style={styles.billDivider} />

          <View style={styles.billRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{money(total)}</Text>
          </View>
        </View>

        <Text style={styles.sectionLabel}>Receipt Printer</Text>

        <View style={styles.printerCard}>
          <Text style={styles.printerTitle}>
            🖨️ {selectedPrinter?.name || 'Mock Printer'}
          </Text>
          <Text style={styles.printerSub}>
            {selectedPrinter
              ? `${selectedPrinter.type.toUpperCase()} · ${selectedPrinter.location}`
              : 'Receipt will be logged in console for now.'}
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.chargeBtn, placing && styles.chargeBtnDisabled]}
          onPress={handlePlaceOrder}
          disabled={placing}
          activeOpacity={0.9}
        >
          {placing ? (
            <>
              <ActivityIndicator color="#000" size="small" />
              <Text style={styles.chargeText}>Creating order...</Text>
            </>
          ) : (
            <Text style={styles.chargeText}>Create Order · {money(total)}</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.footerNote}>
          Card gateway and real printer will be connected after phone build.
        </Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: 12,
  },

  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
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

  headerCenter: {
    flex: 1,
  },

  headerTitle: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: '800',
  },

  headerSub: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },

  clearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.sm,
    backgroundColor: Colors.redSoft,
  },

  clearText: {
    color: Colors.red,
    fontSize: 12,
    fontWeight: '700',
  },

  scrollContent: {
    paddingBottom: 150,
  },

  sectionLabel: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
  },

  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    marginHorizontal: Spacing.lg,
    marginBottom: 10,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
    gap: 10,
  },

  itemIconBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: Colors.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },

  itemEmoji: {
    fontSize: 24,
  },

  itemInfo: {
    flex: 1,
  },

  itemName: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 18,
  },

  itemPrice: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },

  qtyCtrl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bg,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },

  qtyBtn: {
    width: 28,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },

  qtyBtnText: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: '700',
  },

  qtyNum: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: '800',
    minWidth: 24,
    textAlign: 'center',
  },

  itemTotal: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: '800',
    width: 64,
    textAlign: 'right',
  },

  inputCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginHorizontal: Spacing.lg,
    padding: Spacing.lg,
  },

  inputLabel: {
    color: Colors.textMuted,
    fontSize: 12,
    marginBottom: 8,
  },

  moneyInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bg,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
  },

  moneyPrefix: {
    color: Colors.textMuted,
    fontSize: 14,
    marginRight: 6,
  },

  moneyInput: {
    flex: 1,
    color: Colors.text,
    fontSize: 16,
    paddingVertical: 12,
  },

  payGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingHorizontal: Spacing.lg,
  },

  payBtn: {
    width: '48%',
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
  },

  payBtnActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },

  payIcon: {
    fontSize: 26,
    marginBottom: 8,
  },

  payLabel: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '800',
  },

  payLabelActive: {
    color: '#000',
  },

  payNote: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 3,
  },

  payNoteActive: {
    color: 'rgba(0,0,0,0.7)',
  },

  splitBox: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.accentBorder,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    padding: Spacing.lg,
  },

  splitTitle: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 12,
  },

  splitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  splitLabel: {
    color: Colors.textMuted,
    fontSize: 13,
  },

  splitInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bg,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 10,
    width: 120,
  },

  splitInput: {
    flex: 1,
    color: Colors.text,
    paddingVertical: 8,
    textAlign: 'right',
  },

  splitRemaining: {
    color: Colors.accent,
    fontSize: 15,
    fontWeight: '800',
  },

  billBox: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginHorizontal: Spacing.lg,
    padding: Spacing.lg,
  },

  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },

  billLabel: {
    color: Colors.textMuted,
    fontSize: 13,
  },

  billValue: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: '700',
  },

  discountValue: {
    color: Colors.green,
  },

  billDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 10,
  },

  totalLabel: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: '900',
  },

  totalValue: {
    color: Colors.accent,
    fontSize: 20,
    fontWeight: '900',
  },

  printerCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginHorizontal: Spacing.lg,
    padding: Spacing.lg,
  },

  printerTitle: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '800',
  },

  printerSub: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 4,
  },

  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.card,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    padding: Spacing.lg,
  },

  chargeBtn: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
  },

  chargeBtnDisabled: {
    opacity: 0.7,
  },

  chargeText: {
    color: '#000',
    fontSize: 17,
    fontWeight: '900',
  },

  footerNote: {
    color: Colors.textMuted,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 8,
  },

  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },

  emptyIcon: {
    fontSize: 58,
    marginBottom: 14,
  },

  emptyTitle: {
    color: Colors.text,
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 6,
  },

  emptySub: {
    color: Colors.textMuted,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },

  primarySmallBtn: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.md,
    paddingHorizontal: 22,
    paddingVertical: 12,
    marginTop: 20,
  },

  primarySmallBtnText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '800',
  },
});
