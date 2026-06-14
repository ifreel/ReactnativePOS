// src/screens/RestaurantSwitcherScreen.tsx
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
import { Colors, Radius, Spacing } from '../lib/theme';
import { TenantAccess, getUserTenantAccess } from '../services/tenantService';

export default function RestaurantSwitcherScreen({ navigation }: any) {
  const user = useStore((s) => s.user);
  const activeRestaurantId = useStore((s) => s.activeRestaurantId);
  const setTenantContext = useStore((s) => s.setTenantContext);

  const [accessList, setAccessList] = useState<TenantAccess[]>([]);
  const [loading, setLoading] = useState(false);

  const loadAccess = async () => {
    if (!user?.id) {
      return;
    }

    setLoading(true);

    try {
      const access = await getUserTenantAccess(user.id);
      setAccessList(access);
    } catch (error: any) {
      Alert.alert('Could not load access', error?.message || 'Try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccess();
  }, [user?.id]);

  const selectRestaurant = (access: TenantAccess) => {
    setTenantContext({
      restaurantId: access.restaurantId,
      branchId: access.branchId,
      role: access.role,
    });

    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <View style={styles.headerText}>
          <Text style={styles.title}>Restaurant Switcher</Text>
          <Text style={styles.subtitle}>Choose which restaurant to open</Text>
        </View>

        <TouchableOpacity style={styles.refreshBtn} onPress={loadAccess}>
          {loading ? (
            <ActivityIndicator color={Colors.accent} size="small" />
          ) : (
            <Text style={styles.refreshText}>↻</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          accessList.length === 0 && styles.emptyContent,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {accessList.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>🏢</Text>
            <Text style={styles.emptyTitle}>No restaurant access found</Text>
            <Text style={styles.emptyText}>
              Create a restaurant as owner or join one using an invite code.
            </Text>

            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => navigation.navigate('JoinRestaurant')}
            >
              <Text style={styles.primaryBtnText}>Join Restaurant</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <Text style={styles.sectionTitle}>Your Restaurants</Text>

            {accessList.map((access) => {
              const selected = access.restaurantId === activeRestaurantId;

              return (
                <TouchableOpacity
                  key={`${access.restaurantId}_${access.role}`}
                  style={[
                    styles.restaurantCard,
                    selected && styles.restaurantCardActive,
                  ]}
                  onPress={() => selectRestaurant(access)}
                  activeOpacity={0.85}
                >
                  <View style={styles.restaurantIcon}>
                    <Text style={styles.restaurantIconText}>🏢</Text>
                  </View>

                  <View style={styles.restaurantInfo}>
                    <Text style={styles.restaurantName}>
                      {access.restaurantName}
                    </Text>
                    <Text style={styles.restaurantMeta}>
                      {access.branchName || 'Main Branch'} · {access.role}
                    </Text>
                  </View>

                  {selected ? (
                    <View style={styles.selectedBadge}>
                      <Text style={styles.selectedBadgeText}>Active</Text>
                    </View>
                  ) : (
                    <Text style={styles.arrow}>›</Text>
                  )}
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() => navigation.navigate('JoinRestaurant')}
            >
              <Text style={styles.secondaryBtnText}>Join Another Restaurant</Text>
            </TouchableOpacity>
          </>
        )}

        <View style={styles.noteBox}>
          <Text style={styles.noteTitle}>Multi-restaurant SaaS</Text>
          <Text style={styles.noteText}>
            One Google account can belong to multiple restaurants with different
            roles. This screen controls the active restaurant context.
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
    fontSize: 21,
    fontWeight: '900',
  },

  subtitle: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },

  refreshBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Colors.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },

  refreshText: {
    color: Colors.accent,
    fontSize: 20,
    fontWeight: '900',
  },

  content: {
    padding: Spacing.lg,
    paddingBottom: 90,
  },

  emptyContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },

  sectionTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 10,
  },

  emptyBox: {
    alignItems: 'center',
    padding: 28,
  },

  emptyIcon: {
    fontSize: 54,
    marginBottom: 14,
  },

  emptyTitle: {
    color: Colors.text,
    fontSize: 21,
    fontWeight: '900',
    textAlign: 'center',
  },

  emptyText: {
    color: Colors.textMuted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 18,
  },

  restaurantCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },

  restaurantCardActive: {
    borderColor: Colors.accent,
  },

  restaurantIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: Colors.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },

  restaurantIconText: {
    fontSize: 24,
  },

  restaurantInfo: {
    flex: 1,
  },

  restaurantName: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '900',
  },

  restaurantMeta: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 4,
    textTransform: 'capitalize',
  },

  selectedBadge: {
    backgroundColor: Colors.greenSoft,
    borderWidth: 1,
    borderColor: Colors.greenBorder,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },

  selectedBadgeText: {
    color: Colors.green,
    fontSize: 10,
    fontWeight: '900',
  },

  arrow: {
    color: Colors.textMuted,
    fontSize: 26,
  },

  primaryBtn: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.lg,
    paddingVertical: 15,
    paddingHorizontal: 22,
  },

  primaryBtnText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '900',
  },

  secondaryBtn: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 12,
  },

  secondaryBtnText: {
    color: Colors.text,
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
