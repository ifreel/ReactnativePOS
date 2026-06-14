import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { Colors, Radius, Spacing } from '../lib/theme';
import { useStore } from '../store';
import { createInventoryItem } from '../services/inventoryService';

export default function AddInventoryItemScreen() {
  const navigation = useNavigation<any>();

  const restaurantId = useStore(
    (s) => s.activeRestaurantId
  );

  const [name, setName] = useState('');
  const [unit, setUnit] = useState('kg');
  const [stock, setStock] = useState('');
  const [minimum, setMinimum] = useState('');

  const saveItem = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Item name required');
      return;
    }

    try {
      await createInventoryItem({
        restaurantId,
        name,
        unit,
        currentStock: Number(stock || 0),
        minimumStock: Number(minimum || 0),
      });

      Alert.alert('Success', 'Inventory item added');

      navigation.goBack();
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.message || 'Failed'
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>
        Add Inventory Item
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Item Name"
        placeholderTextColor="#777"
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={styles.input}
        placeholder="Unit (kg, pcs, litre)"
        placeholderTextColor="#777"
        value={unit}
        onChangeText={setUnit}
      />

      <TextInput
        style={styles.input}
        placeholder="Current Stock"
        keyboardType="numeric"
        placeholderTextColor="#777"
        value={stock}
        onChangeText={setStock}
      />

      <TextInput
        style={styles.input}
        placeholder="Minimum Stock"
        keyboardType="numeric"
        placeholderTextColor="#777"
        value={minimum}
        onChangeText={setMinimum}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={saveItem}
      >
        <Text style={styles.buttonText}>
          Save Item
        </Text>
      </TouchableOpacity>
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
  input:{
    backgroundColor:Colors.card,
    borderWidth:1,
    borderColor:Colors.border,
    borderRadius:Radius.lg,
    padding:14,
    color:Colors.text,
    marginBottom:12,
  },
  button:{
    backgroundColor:Colors.accent,
    padding:16,
    borderRadius:Radius.lg,
    alignItems:'center',
    marginTop:12,
  },
  buttonText:{
    color:'#000',
    fontWeight:'900',
  },
});