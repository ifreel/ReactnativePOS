import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  FlatList,
  Text,
  View,
  StyleSheet,
} from 'react-native';

import { Colors, Radius, Spacing } from '../lib/theme';
import { useStore } from '../store';
import { getInventoryItems } from '../services/inventoryService';

export default function LowStockScreen() {
  const restaurantId = useStore(
    (s) => s.activeRestaurantId
  );

  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    load();
  }, []);
const load = async () => {
  if (!restaurantId) {
    setItems([]);
    return;
  }

  const data =
    await getInventoryItems(restaurantId);

  const lowItems = (data || []).filter(
    (item: any) =>
      Number(item.current_stock) <
      Number(item.minimum_stock)
  );

  setItems(lowItems);
};
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>
        Low Stock Alerts
      </Text>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>
              {item.name}
            </Text>

            <Text style={styles.stock}>
              Current: {item.current_stock}
            </Text>

            <Text style={styles.alert}>
              Minimum: {item.minimum_stock}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>
            No low stock items 🎉
          </Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:{
    flex:1,
    backgroundColor:Colors.bg,
    padding:Spacing.lg,
  },
  title:{
    color:Colors.text,
    fontSize:24,
    fontWeight:'900',
    marginBottom:20,
  },
  card:{
    backgroundColor:Colors.card,
    padding:16,
    borderRadius:Radius.lg,
    marginBottom:10,
  },
  name:{
    color:Colors.text,
    fontWeight:'900',
  },
  stock:{
    color:Colors.textMuted,
    marginTop:5,
  },
  alert:{
    color:'#ff4d4f',
    fontWeight:'900',
    marginTop:5,
  },
  empty:{
    textAlign:'center',
    marginTop:50,
    color:Colors.textMuted,
  },
});