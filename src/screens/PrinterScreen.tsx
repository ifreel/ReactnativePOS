// src/screens/PrinterScreen.tsx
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

import { useStore } from '../store';
import { Printer } from '../types';
import { Colors, Radius, Spacing } from '../lib/theme';

type PrinterType = Printer['type'];

const PRINTER_TYPES: { type: PrinterType; label: string; icon: string }[] = [
  {
    type: 'wifi',
    label: 'WiFi',
    icon: '📶',
  },
  {
    type: 'bluetooth',
    label: 'Bluetooth',
    icon: '🔵',
  },
  {
    type: 'usb',
    label: 'USB',
    icon: '🔌',
  },
];

function getPrinterIcon(type: PrinterType) {
  const match = PRINTER_TYPES.find((item) => item.type === type);
  return match?.icon || '🖨️';
}

function getPrinterTypeLabel(type: PrinterType) {
  const match = PRINTER_TYPES.find((item) => item.type === type);
  return match?.label || type;
}

export default function PrinterScreen({ navigation }: any) {
  const printers = useStore((s) => s.printers);
  const setPrinters = useStore((s) => s.setPrinters);
  const addPrinter = useStore((s) => s.addPrinter);
  const removePrinter = useStore((s) => s.removePrinter);

  const [name, setName] = useState('');
  const [type, setType] = useState<PrinterType>('wifi');
  const [address, setAddress] = useState('');
  const [location, setLocation] = useState('Counter');

  const stats = useMemo(() => {
    return {
      total: printers.length,
      wifi: printers.filter((p) => p.type === 'wifi').length,
      bluetooth: printers.filter((p) => p.type === 'bluetooth').length,
      usb: printers.filter((p) => p.type === 'usb').length,
    };
  }, [printers]);

  const handleAddPrinter = () => {
    const cleanName = name.trim();
    const cleanAddress = address.trim();
    const cleanLocation = location.trim();

    if (!cleanName) {
      Alert.alert('Printer name required', 'Enter a printer name.');
      return;
    }

    if (!cleanAddress) {
      Alert.alert(
        'Connection address required',
        type === 'wifi'
          ? 'Enter printer IP address, example: 192.168.1.105'
          : 'Enter printer connection address.'
      );
      return;
    }

    const newPrinter: Printer = {
      id: `printer_${Date.now()}`,
      name: cleanName,
      type,
      address: cleanAddress,
      location: cleanLocation || 'Counter',
      isDefault: printers.length === 0,
    };

    addPrinter(newPrinter);

    setName('');
    setAddress('');
    setLocation('Counter');
    setType('wifi');
  };

  const handleSetDefault = (printerId: string) => {
    setPrinters(
      printers.map((printer) => ({
        ...printer,
        isDefault: printer.id === printerId,
      }))
    );
  };

  const handleDelete = (printer: Printer) => {
    Alert.alert('Remove printer?', `Remove ${printer.name}?`, [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => removePrinter(printer.id),
      },
    ]);
  };

  const handleTestPrint = (printer: Printer) => {
    Alert.alert(
      'Mock print sent',
      `A test receipt was sent to ${printer.name}. Real print integration will be added in Android build phase.`
    );

    console.log('[Mock Test Print]', printer);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <View style={styles.headerText}>
          <Text style={styles.title}>Printers</Text>
          <Text style={styles.subtitle}>Configure receipt and kitchen printers</Text>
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
            <Text style={[styles.statValue, { color: Colors.accent }]}>
              {stats.wifi}
            </Text>
            <Text style={styles.statLabel}>WiFi</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#60A5FA' }]}>
              {stats.bluetooth}
            </Text>
            <Text style={styles.statLabel}>BT</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: Colors.green }]}>
              {stats.usb}
            </Text>
            <Text style={styles.statLabel}>USB</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Add Printer</Text>

        <View style={styles.formCard}>
          <Text style={styles.inputLabel}>Printer Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Example: Kitchen Printer"
            placeholderTextColor={Colors.textMuted}
          />

          <Text style={styles.inputLabel}>Connection Type</Text>

          <View style={styles.typeGrid}>
            {PRINTER_TYPES.map((option) => {
              const active = type === option.type;

              return (
                <TouchableOpacity
                  key={option.type}
                  style={[styles.typeCard, active && styles.typeCardActive]}
                  onPress={() => setType(option.type)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.typeIcon}>{option.icon}</Text>
                  <Text
                    style={[
                      styles.typeText,
                      active && styles.typeTextActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.inputLabel}>
            {type === 'wifi'
              ? 'Printer IP Address'
              : type === 'bluetooth'
                ? 'Bluetooth Address'
                : 'USB Device Path'}
          </Text>

          <TextInput
            style={styles.input}
            value={address}
            onChangeText={setAddress}
            placeholder={
              type === 'wifi'
                ? '192.168.1.105'
                : type === 'bluetooth'
                  ? '00:11:22:33:44:55'
                  : '/dev/usb/lp0'
            }
            placeholderTextColor={Colors.textMuted}
            autoCapitalize="none"
          />

          <Text style={styles.inputLabel}>Location / Print Area</Text>

          <TextInput
            style={styles.input}
            value={location}
            onChangeText={setLocation}
            placeholder="Counter, Kitchen, Bar"
            placeholderTextColor={Colors.textMuted}
          />

          <TouchableOpacity style={styles.addBtn} onPress={handleAddPrinter}>
            <Text style={styles.addBtnText}>Add Printer</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Configured Printers</Text>

        {printers.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>🖨️</Text>
            <Text style={styles.emptyTitle}>No printers added</Text>
            <Text style={styles.emptyText}>
              Add a printer to prepare receipt and kitchen printing.
            </Text>
          </View>
        ) : (
          printers.map((printer) => (
            <View key={printer.id} style={styles.printerCard}>
              <View style={styles.printerTop}>
                <View style={styles.printerIconBox}>
                  <Text style={styles.printerIcon}>
                    {getPrinterIcon(printer.type)}
                  </Text>
                </View>

                <View style={styles.printerInfo}>
                  <Text style={styles.printerName}>{printer.name}</Text>
                  <Text style={styles.printerMeta}>
                    {getPrinterTypeLabel(printer.type)} · {printer.location}
                  </Text>
                  <Text style={styles.printerAddress}>{printer.address}</Text>
                </View>

                {printer.isDefault ? (
                  <View style={styles.defaultBadge}>
                    <Text style={styles.defaultBadgeText}>Default</Text>
                  </View>
                ) : null}
              </View>

              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => handleTestPrint(printer)}
                >
                  <Text style={styles.actionBtnText}>Test</Text>
                </TouchableOpacity>

                {!printer.isDefault ? (
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => handleSetDefault(printer.id)}
                  >
                    <Text style={styles.actionBtnText}>Default</Text>
                  </TouchableOpacity>
                ) : null}

                <TouchableOpacity
                  style={[styles.actionBtn, styles.deleteBtn]}
                  onPress={() => handleDelete(printer)}
                >
                  <Text style={[styles.actionBtnText, styles.deleteBtnText]}>
                    Remove
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}

        <View style={styles.noteBox}>
          <Text style={styles.noteTitle}>Printer integration note</Text>
          <Text style={styles.noteText}>
            This screen saves printer configuration locally for now. Real Android
            printing will need native printer libraries after phone/dev build:
            WiFi ESC/POS first, then Bluetooth, then USB if required.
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

  typeGrid: {
    flexDirection: 'row',
    gap: 10,
  },

  typeCard: {
    flex: 1,
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    paddingVertical: 13,
    alignItems: 'center',
  },

  typeCardActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },

  typeIcon: {
    fontSize: 22,
    marginBottom: 5,
  },

  typeText: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: '900',
  },

  typeTextActive: {
    color: '#000',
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

  emptyBox: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: 30,
    alignItems: 'center',
  },

  emptyIcon: {
    fontSize: 44,
    marginBottom: 10,
  },

  emptyTitle: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: '900',
  },

  emptyText: {
    color: Colors.textMuted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 5,
    lineHeight: 18,
  },

  printerCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: 10,
  },

  printerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  printerIconBox: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: Colors.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },

  printerIcon: {
    fontSize: 24,
  },

  printerInfo: {
    flex: 1,
  },

  printerName: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '900',
  },

  printerMeta: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 3,
    fontWeight: '700',
  },

  printerAddress: {
    color: Colors.accent,
    fontSize: 11,
    marginTop: 3,
    fontWeight: '800',
  },

  defaultBadge: {
    backgroundColor: Colors.greenSoft,
    borderWidth: 1,
    borderColor: Colors.greenBorder,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },

  defaultBadgeText: {
    color: Colors.green,
    fontSize: 10,
    fontWeight: '900',
  },

  actionRow: {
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
