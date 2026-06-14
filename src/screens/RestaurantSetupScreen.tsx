import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useStore } from '../store';
import { createRestaurantForOwner } from '../services/tenantService';
import { Colors, Spacing, Radius } from '../lib/theme';

export default function RestaurantSetupScreen() {
  const user = useStore((s) => s.user);
  const setActiveRestaurant = useStore((s) => s.setActiveRestaurant);

  const [restaurantName, setRestaurantName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreateRestaurant = async () => {
    if (!restaurantName.trim()) {
      Alert.alert('Restaurant name required', 'Enter your restaurant name.');
      return;
    }

    if (!user?.id) {
      Alert.alert('Login required', 'Please login again.');
      return;
    }

    setLoading(true);

    try {
      console.log('CURRENT USER', user);
console.log('CURRENT USER ID', user?.id);
      const result = await createRestaurantForOwner({
        userId: user.id,
        fullName:
          user.user_metadata?.full_name ||
          user.user_metadata?.name ||
          user.email,
        restaurantName: restaurantName.trim(),
      });

     setActiveRestaurant(result.restaurant.id, result.branch?.id || null);
      Alert.alert('Restaurant created', 'Your POS is ready.');
    } catch (error: any) {
      console.error(error);
      Alert.alert('Setup failed', error.message || 'Could not create restaurant.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

      <View style={styles.wrap}>
        <View style={styles.logoBox}>
          <Text style={styles.logo}>🍽️</Text>
        </View>

        <Text style={styles.title}>Set up your restaurant</Text>
        <Text style={styles.subtitle}>
          Add your restaurant name. You can edit details later from settings.
        </Text>

        <View style={styles.card}>
          <Text style={styles.label}>Restaurant Name</Text>

          <TextInput
            style={styles.input}
            value={restaurantName}
            onChangeText={setRestaurantName}
            placeholder="Example: Urban Kitchen"
            placeholderTextColor={Colors.textMuted}
          />

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleCreateRestaurant}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.buttonText}>Create Restaurant</Text>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.note}>
          Currency will be set to USD by default.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  wrap: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  logoBox: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 24,
  },
  logo: { fontSize: 38 },
  title: {
    color: Colors.text,
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    color: Colors.textMuted,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginTop: 28,
  },
  label: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    color: Colors.text,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
  },
  button: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    marginTop: 16,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: {
    color: '#000',
    fontSize: 15,
    fontWeight: '800',
  },
  note: {
    color: Colors.textMuted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 16,
  },
});