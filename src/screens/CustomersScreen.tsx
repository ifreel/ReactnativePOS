import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';

import { Colors } from '../lib/theme';
import { useStore } from '../store';
import { getCustomers } from '../services/customerService';

export default function CustomersScreen() {
  const navigation = useNavigation<any>();

  const restaurantId = useStore(
    (state) => state.activeRestaurantId
  );

  const [customers, setCustomers] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    if (!restaurantId) return;

    const data = await getCustomers(restaurantId);
    setCustomers(data);
  };

  const filtered = customers.filter((c) =>
    `${c.name || ''} ${c.phone || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: Colors.bg,
        padding: 16,
      }}
    >
      <Text
        style={{
          color: Colors.text,
          fontSize: 22,
          fontWeight: '700',
          marginBottom: 16,
        }}
      >
        Customers
      </Text>

      <TextInput
        placeholder="Search customer..."
        placeholderTextColor={Colors.textMuted}
        value={search}
        onChangeText={setSearch}
        style={{
          backgroundColor: Colors.card,
          color: Colors.text,
          padding: 12,
          borderRadius: 10,
          marginBottom: 16,
        }}
      />

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() =>
              navigation.navigate(
                'CustomerDetails',
                { customerId: item.id }
              )
            }
            style={{
              backgroundColor: Colors.card,
              padding: 14,
              borderRadius: 12,
              marginBottom: 10,
            }}
          >
            <Text
              style={{
                color: Colors.text,
                fontSize: 16,
                fontWeight: '700',
              }}
            >
              {item.name || 'Unnamed Customer'}
            </Text>

            <Text style={{ color: Colors.textMuted }}>
              {item.phone}
            </Text>

            <Text style={{ color: Colors.textMuted }}>
              Visits: {item.visit_count}
            </Text>

            <Text style={{ color: Colors.textMuted }}>
              ₹{item.total_spent}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}