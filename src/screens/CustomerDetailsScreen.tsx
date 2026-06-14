import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';

import { Colors } from '../lib/theme';
import { getCustomer } from '../services/customerService';

export default function CustomerDetailsScreen({
  route,
}: any) {
  const { customerId } = route.params;

  const [customer, setCustomer] = useState<any>(null);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const data = await getCustomer(customerId);
    setCustomer(data);
  };

  if (!customer) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: Colors.bg,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Text style={{ color: Colors.text }}>
          Loading...
        </Text>
      </View>
    );
  }

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: Colors.bg,
        padding: 20,
      }}
    >
      <Text
        style={{
          color: Colors.text,
          fontSize: 24,
          fontWeight: '700',
        }}
      >
        {customer.name || 'Unnamed Customer'}
      </Text>

      <Text style={{ color: Colors.textMuted, marginTop: 12 }}>
        Phone: {customer.phone}
      </Text>

      <Text style={{ color: Colors.textMuted }}>
        Visits: {customer.visit_count}
      </Text>

      <Text style={{ color: Colors.textMuted }}>
        Total Spent: ₹{customer.total_spent}
      </Text>

      <Text style={{ color: Colors.textMuted }}>
        Loyalty Points: {customer.loyalty_points}
      </Text>
    </View>
  );
}