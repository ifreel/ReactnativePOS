// src/screens/TablesScreen.tsx
import React, { useMemo, useState } from 'react';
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
import { Table } from '../types';
import { Colors, Radius, Spacing } from '../lib/theme';

type TableFilter = 'all' | 'free' | 'occupied' | 'reserved';

function getStatusColor(status: Table['status']) {
  switch (status) {
    case 'free':
      return Colors.green;
    case 'occupied':
      return Colors.accent;
    case 'reserved':
      return '#60A5FA';
    default:
      return Colors.textMuted;
  }
}

function getStatusBg(status: Table['status']) {
  switch (status) {
    case 'free':
      return Colors.greenSoft;
    case 'occupied':
      return Colors.accentSoft;
    case 'reserved':
      return 'rgba(96,165,250,0.14)';
    default:
      return Colors.card;
  }
}

export default function TablesScreen({ navigation }: any) {
  const tables = useStore((s) => s.tables);
  const updateTable = useStore((s) => s.updateTable);
  const setTableNumber = useStore((s) => s.setTableNumber);
  const setOrderType = useStore((s) => s.setOrderType);
  const orders = useStore((s) => s.orders);

  const [filter, setFilter] = useState<TableFilter>('all');

  const stats = useMemo(() => {
    return {
      total: tables.length,
      free: tables.filter((t) => t.status === 'free').length,
      occupied: tables.filter((t) => t.status === 'occupied').length,
      reserved: tables.filter((t) => t.status === 'reserved').length,
    };
  }, [tables]);

  const filteredTables = useMemo(() => {
    if (filter === 'all') {
      return tables;
    }

    return tables.filter((table) => table.status === filter);
  }, [tables, filter]);

  const getActiveOrderForTable = (tableNumber: number) => {
    return orders.find(
      (order) =>
        order.table_number === tableNumber &&
        order.order_type === 'dine-in' &&
        ['pending', 'preparing', 'ready'].includes(order.status)
    );
  };

  const handleTakeOrder = (table: Table) => {
    setOrderType('dine-in');
    setTableNumber(table.number);

    if (table.status === 'free') {
      updateTable(table.number, {
        status: 'occupied',
        covers: table.covers || 1,
      });
    }

    navigation.navigate('MenuTab');
  };

  const handleReserve = (table: Table) => {
    updateTable(table.number, {
      status: 'reserved',
      covers: table.covers || 2,
    });
  };

  const handleFree = (table: Table) => {
    const activeOrder = getActiveOrderForTable(table.number);

    if (activeOrder) {
      Alert.alert(
        'Active order found',
        `Table ${table.number} has an active order. Complete or cancel the order first.`
      );
      return;
    }

    updateTable(table.number, {
      status: 'free',
      covers: 0,
    });
  };

  const handleOccupy = (table: Table) => {
    updateTable(table.number, {
      status: 'occupied',
      covers: table.covers || 1,
    });
  };

  const renderTableCard = (table: Table) => {
    const activeOrder = getActiveOrderForTable(table.number);
    const statusColor = getStatusColor(table.status);

    return (
      <View
        key={table.number}
        style={[
          styles.tableCard,
          {
            backgroundColor: getStatusBg(table.status),
            borderColor: statusColor,
          },
        ]}
      >
        <View style={styles.tableTop}>
          <View>
            <Text style={styles.tableTitle}>Table {table.number}</Text>
            <Text style={[styles.tableStatus, { color: statusColor }]}>
              {table.status.toUpperCase()}
            </Text>
          </View>

          <View style={styles.coversBox}>
            <Text style={styles.coversValue}>{table.covers || 0}</Text>
            <Text style={styles.coversLabel}>covers</Text>
          </View>
        </View>

        {activeOrder ? (
          <View style={styles.activeOrderBox}>
            <Text style={styles.activeOrderText}>
              Active Order #{activeOrder.order_number}
            </Text>
            <Text style={styles.activeOrderTotal}>${activeOrder.total}</Text>
          </View>
        ) : (
          <Text style={styles.noOrderText}>No active order</Text>
        )}

        <View style={styles.actionGrid}>
          <TouchableOpacity
            style={styles.primaryAction}
            onPress={() => handleTakeOrder(table)}
          >
            <Text style={styles.primaryActionText}>Take Order</Text>
          </TouchableOpacity>

          {table.status !== 'occupied' ? (
            <TouchableOpacity
              style={styles.secondaryAction}
              onPress={() => handleOccupy(table)}
            >
              <Text style={styles.secondaryActionText}>Occupy</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.secondaryAction}
              onPress={() => handleFree(table)}
            >
              <Text style={styles.secondaryActionText}>Free</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.secondaryAction}
            onPress={() => handleReserve(table)}
          >
            <Text style={styles.secondaryActionText}>Reserve</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Tables</Text>
          <Text style={styles.subtitle}>
            Manage dine-in seating and table orders
          </Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: Colors.green }]}>
            {stats.free}
          </Text>
          <Text style={styles.statLabel}>Free</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: Colors.accent }]}>
            {stats.occupied}
          </Text>
          <Text style={styles.statLabel}>Occupied</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: '#60A5FA' }]}>
            {stats.reserved}
          </Text>
          <Text style={styles.statLabel}>Reserved</Text>
        </View>
      </View>

      <View style={styles.filterRow}>
        {[
          { key: 'all', label: 'All' },
          { key: 'free', label: 'Free' },
          { key: 'occupied', label: 'Busy' },
          { key: 'reserved', label: 'Reserved' },
        ].map((item) => {
          const active = filter === item.key;

          return (
            <TouchableOpacity
              key={item.key}
              style={[styles.filterChip, active && styles.filterChipActive]}
              onPress={() => setFilter(item.key as TableFilter)}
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
        contentContainerStyle={styles.tableGrid}
        showsVerticalScrollIndicator={false}
      >
        {filteredTables.map(renderTableCard)}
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

  statsRow: {
    flexDirection: 'row',
    gap: 8,
    padding: Spacing.lg,
    paddingBottom: 8,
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
    fontSize: 11,
    fontWeight: '900',
  },

  filterTextActive: {
    color: '#000',
  },

  tableGrid: {
    padding: Spacing.lg,
    paddingTop: 0,
    paddingBottom: 90,
  },

  tableCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: 12,
  },

  tableTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },

  tableTitle: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: '900',
  },

  tableStatus: {
    fontSize: 11,
    fontWeight: '900',
    marginTop: 3,
    letterSpacing: 0.7,
  },

  coversBox: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
  },

  coversValue: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: '900',
  },

  coversLabel: {
    color: Colors.textMuted,
    fontSize: 9,
    fontWeight: '700',
  },

  activeOrderBox: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },

  activeOrderText: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: '900',
  },

  activeOrderTotal: {
    color: Colors.accent,
    fontSize: 13,
    fontWeight: '900',
  },

  noOrderText: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 14,
    fontWeight: '700',
  },

  actionGrid: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },

  primaryAction: {
    flex: 1.2,
    backgroundColor: Colors.accent,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },

  primaryActionText: {
    color: '#000',
    fontSize: 12,
    fontWeight: '900',
  },

  secondaryAction: {
    flex: 1,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },

  secondaryActionText: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: '900',
  },
});
