// src/screens/ReceiptTemplateScreen.tsx
import React, { useMemo, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { useStore } from '../store';
import { Order } from '../types';
import { Colors, Radius, Spacing } from '../lib/theme';
import { formatReceipt, printReceipt } from '../lib/printer';

const SAMPLE_ORDER: Order = {
  id: 'sample_receipt',
  order_number: 2050,
  table_number: 3,
  order_type: 'dine-in',
  items: [
    {
      id: 'sample_1',
      name: 'Butter Chicken',
      price: 22,
      category: 'Mains',
      emoji: '🍛',
      tag: '',
      available: true,
      qty: 1,
    },
    {
      id: 'sample_2',
      name: 'Garlic Naan',
      price: 5,
      category: 'Breads',
      emoji: '🫓',
      tag: '',
      available: true,
      qty: 2,
    },
  ],
  subtotal: 32,
  tax: 1.6,
  discount: 0,
  total: 33.6,
  payment_method: 'cash',
  status: 'completed',
  created_at: new Date().toISOString(),
  waiter_name: 'Demo Staff',
};

export default function ReceiptTemplateScreen({ navigation }: any) {
  const receiptTemplate = useStore((s) => s.receiptTemplate);
  const setReceiptTemplate = useStore((s) => s.setReceiptTemplate);
  const orders = useStore((s) => s.orders);
  const printers = useStore((s) => s.printers);
  const selectedPrinterId = useStore((s) => s.selectedPrinterId);

  const [form, setForm] = useState(receiptTemplate);

  const previewOrder = useMemo(() => {
    return orders[0] || SAMPLE_ORDER;
  }, [orders]);

  const previewText = useMemo(() => {
    return formatReceipt(previewOrder, form);
  }, [previewOrder, form]);

  const selectedPrinter = useMemo(() => {
    return (
      printers.find((printer) => printer.id === selectedPrinterId) ||
      printers.find((printer) => printer.isDefault) ||
      printers[0]
    );
  }, [printers, selectedPrinterId]);

  const updateField = (key: keyof typeof form, value: any) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handleSave = () => {
    if (!form.restaurantName.trim()) {
      Alert.alert('Restaurant name required', 'Enter a receipt header name.');
      return;
    }

    setReceiptTemplate(form);

    Alert.alert(
      'Receipt template saved',
      'Checkout print and order reprint will use this receipt template.'
    );
  };

  const handleTestPrint = async () => {
    if (!selectedPrinter) {
      Alert.alert('No printer found', 'Add a printer from More → Printers.');
      return;
    }

    await printReceipt(previewOrder, selectedPrinter, form);

    Alert.alert(
      'Mock test receipt sent',
      `Receipt preview was sent to ${selectedPrinter.name}.`
    );
  };

  const handleReset = () => {
    Alert.alert('Reset template?', 'This will restore default receipt text.', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: () => {
          const defaults = {
            restaurantName: 'Restaurant POS',
            addressLine: 'Main Branch, City',
            phone: '+1 000 000 0000',
            taxNumber: 'TAX-0000',
            footerLine1: 'Thank you!',
            footerLine2: 'Visit again soon',
            showOrderType: true,
            showStaffName: true,
          };

          setForm(defaults);
          setReceiptTemplate(defaults);
        },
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
          <Text style={styles.title}>Receipt Template</Text>
          <Text style={styles.subtitle}>Customize receipt branding and footer</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View>
            <Text style={styles.heroLabel}>Current Header</Text>
            <Text style={styles.heroTitle} numberOfLines={1}>
              {form.restaurantName || 'Restaurant POS'}
            </Text>
            <Text style={styles.heroSub}>
              Printer: {selectedPrinter?.name || 'No printer'}
            </Text>
          </View>

          <Text style={styles.heroIcon}>🧾</Text>
        </View>

        <Text style={styles.sectionTitle}>Business Info</Text>

        <View style={styles.card}>
          <Text style={styles.inputLabel}>Receipt Header / Restaurant Name</Text>
          <TextInput
            style={styles.input}
            value={form.restaurantName}
            onChangeText={(text) => updateField('restaurantName', text)}
            placeholder="Restaurant POS"
            placeholderTextColor={Colors.textMuted}
          />

          <Text style={styles.inputLabel}>Address Line</Text>
          <TextInput
            style={styles.input}
            value={form.addressLine}
            onChangeText={(text) => updateField('addressLine', text)}
            placeholder="Main Branch, City"
            placeholderTextColor={Colors.textMuted}
          />

          <Text style={styles.inputLabel}>Phone</Text>
          <TextInput
            style={styles.input}
            value={form.phone}
            onChangeText={(text) => updateField('phone', text)}
            placeholder="+1 000 000 0000"
            placeholderTextColor={Colors.textMuted}
            keyboardType="phone-pad"
          />

          <Text style={styles.inputLabel}>Tax / VAT Number</Text>
          <TextInput
            style={styles.input}
            value={form.taxNumber}
            onChangeText={(text) => updateField('taxNumber', text)}
            placeholder="TAX-0000"
            placeholderTextColor={Colors.textMuted}
          />
        </View>

        <Text style={styles.sectionTitle}>Receipt Options</Text>

        <View style={styles.card}>
          <View style={styles.switchRow}>
            <View style={styles.switchInfo}>
              <Text style={styles.switchTitle}>Show Order Type</Text>
              <Text style={styles.switchSub}>Dine-in table or takeaway</Text>
            </View>

            <Switch
              value={form.showOrderType}
              onValueChange={(value) => updateField('showOrderType', value)}
              trackColor={{ false: Colors.border, true: Colors.accent }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.switchRow}>
            <View style={styles.switchInfo}>
              <Text style={styles.switchTitle}>Show Staff Name</Text>
              <Text style={styles.switchSub}>Display waiter/cashier on receipt</Text>
            </View>

            <Switch
              value={form.showStaffName}
              onValueChange={(value) => updateField('showStaffName', value)}
              trackColor={{ false: Colors.border, true: Colors.accent }}
              thumbColor="#fff"
            />
          </View>

          <Text style={styles.inputLabel}>Footer Line 1</Text>
          <TextInput
            style={styles.input}
            value={form.footerLine1}
            onChangeText={(text) => updateField('footerLine1', text)}
            placeholder="Thank you!"
            placeholderTextColor={Colors.textMuted}
          />

          <Text style={styles.inputLabel}>Footer Line 2</Text>
          <TextInput
            style={styles.input}
            value={form.footerLine2}
            onChangeText={(text) => updateField('footerLine2', text)}
            placeholder="Visit again soon"
            placeholderTextColor={Colors.textMuted}
          />
        </View>

        <Text style={styles.sectionTitle}>Live Preview</Text>

        <View style={styles.previewCard}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <Text style={styles.previewText}>{previewText}</Text>
          </ScrollView>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>Save Receipt Template</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.testBtn} onPress={handleTestPrint}>
            <Text style={styles.testBtnText}>Mock Test Print</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
            <Text style={styles.resetBtnText}>Reset Template</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.noteBox}>
          <Text style={styles.noteTitle}>Receipt note</Text>
          <Text style={styles.noteText}>
            This template works with checkout print and order reprint. Real logo
            image printing will be added later during Android native printer
            integration.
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
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  heroLabel: {
    color: 'rgba(0,0,0,0.65)',
    fontSize: 12,
    fontWeight: '800',
  },

  heroTitle: {
    color: '#000',
    fontSize: 24,
    fontWeight: '900',
    marginTop: 3,
    maxWidth: 230,
  },

  heroSub: {
    color: 'rgba(0,0,0,0.65)',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },

  heroIcon: {
    fontSize: 42,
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

  inputLabel: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 8,
    marginTop: 12,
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

  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },

  switchInfo: {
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
  },

  previewCard: {
    backgroundColor: '#f8f8f8',
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  previewText: {
    color: '#111',
    fontFamily: 'monospace',
    fontSize: 12,
    lineHeight: 17,
  },

  actions: {
    gap: 10,
    marginTop: 22,
  },

  saveBtn: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.lg,
    paddingVertical: 15,
    alignItems: 'center',
  },

  saveBtnText: {
    color: '#000',
    fontSize: 15,
    fontWeight: '900',
  },

  testBtn: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    paddingVertical: 15,
    alignItems: 'center',
  },

  testBtnText: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '900',
  },

  resetBtn: {
    backgroundColor: Colors.redSoft,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.35)',
    borderRadius: Radius.lg,
    paddingVertical: 15,
    alignItems: 'center',
  },

  resetBtnText: {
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
