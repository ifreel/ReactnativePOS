import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { Colors } from '../lib/theme';

export default function CustomerCaptureModal({
  onSave,
}: any) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Customer Details
      </Text>

      <TextInput
        placeholder="Phone Number"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        style={styles.input}
      />

      <TextInput
        placeholder="Customer Name"
        value={name}
        onChangeText={setName}
        style={styles.input}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={() =>
          onSave({
            name,
            phone,
          })
        }
      >
        <Text style={styles.buttonText}>
          Continue Order
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },

  title: {
    color: Colors.text,
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 20,
  },

  input: {
    backgroundColor: Colors.card,
    color: Colors.text,
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
  },

  button: {
    backgroundColor: Colors.accent,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },

  buttonText: {
    color: '#000',
    fontWeight: '900',
  },
});