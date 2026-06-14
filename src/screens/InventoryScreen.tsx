// src/screens/InventoryScreen.tsx

import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';

import { Colors, Radius, Spacing } from '../lib/theme';
import { useStore } from '../store';
import { getInventoryItems } from '../services/inventoryService';

export default function InventoryScreen() {
  const navigation = useNavigation<any>();

  const restaurantId = useStore(
    (s) => s.activeRestaurantId
  );

  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    if (!restaurantId) return;

    try {
      const data = await getInventoryItems(
        restaurantId
      );

      setItems(data || []);
    } catch (error) {
      console.log('Inventory load error:', error);
    }
  };

  return (
   <SafeAreaView style={styles.container}>
 <View style={styles.header}>
  <View>
    <Text style={styles.title}>
      Inventory
    </Text>

    <Text style={styles.subtitle}>
      Stock levels and alerts
    </Text>
  </View>

  <TouchableOpacity
    onPress={() =>
      navigation.navigate(
        'AddInventoryItemScreen'
      )
    }
  >
    <Text
      style={{
        color: Colors.accent,
        fontSize: 28,
        fontWeight: '900',
      }}
    >
      +
    </Text>
  </TouchableOpacity>
</View>

<View style={styles.summaryRow}>
  <View style={styles.summaryCard}>
    <Text style={styles.summaryNumber}>
      {items.length}
    </Text>

    <Text style={styles.summaryLabel}>
      Total Items
    </Text>
  </View>

  <View style={styles.summaryCard}>
    <Text style={styles.summaryNumber}>
      {
        items.filter(
          i =>
            i.current_stock <
            i.minimum_stock
        ).length
      }
    </Text>

    <Text style={styles.summaryLabel}>
      Low Stock
    </Text>
  </View>
</View>
      <TouchableOpacity
        onPress={() =>
          navigation.navigate('LowStockScreen')
        }
        style={{
          marginHorizontal: 16,
          marginBottom: 12,
        }}
      >
        <View
          style={{
            backgroundColor: '#332200',
            padding: 14,
            borderRadius: 12,
          }}
        >
          <Text
            style={{
              color: '#ffcc00',
              fontWeight: '900',
              fontSize: 14,
            }}
          >
            ⚠ View Low Stock Alerts
          </Text>
        </View>
      </TouchableOpacity>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          padding: Spacing.lg,
        }}
        renderItem={({ item }) => {
          const isLow =
            Number(item.current_stock) <
            Number(item.minimum_stock);

          return (
            <View style={styles.card}>
              <View>
                <Text style={styles.name}>
                  {item.name}
                </Text>

                <Text style={styles.stock}>
                  Stock: {item.current_stock}
                </Text>
              </View>

              <Text
                style={{
                  color: isLow
                    ? '#ff4d4f'
                    : Colors.accent,
                  fontWeight: '900',
                }}
              >
                {isLow ? 'LOW' : 'OK'}
              </Text>
            </View>
          );
        }}
        ListEmptyComponent={
          <View
            style={{
              alignItems: 'center',
              marginTop: 40,
            }}
          >
            <Text
              style={{
                color: Colors.textMuted,
              }}
            >
              No inventory items found
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },

 header: {
  padding: Spacing.lg,
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
},

  title: {
    color: Colors.text,
    fontSize: 24,
    fontWeight: '900',
  },

  subtitle: {
    color: Colors.textMuted,
    marginTop: 4,
  },

  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  name: {
    color: Colors.text,
    fontWeight: '900',
    fontSize: 15,
  },

  stock: {
    color: Colors.textMuted,
    marginTop: 4,
  },

    summaryRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },

  summaryCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  summaryNumber: {
    color: Colors.text,
    fontSize: 24,
    fontWeight: '900',
  },

  summaryLabel: {
    color: Colors.textMuted,
    marginTop: 4,
    fontSize: 12,
    fontWeight: '700',
  },
});