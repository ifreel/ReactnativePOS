// src/screens/MenuScreen.tsx
import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useStore } from '../store';
import { MenuItem } from '../types';
import { Colors, Spacing, Radius } from '../lib/theme';
import {
  fetchMenuItemsForRestaurant,
  getCategoriesFromMenu,
} from '../services/menuService';

export default function MenuScreen({ navigation }: any) {
  const {
    cart,
    addToCart,
    itemCount,
    totalAmount,
    tableNumber,
    orderType,
    setTableNumber,
    setOrderType,
    menuItems,
    setMenuItems,
  } = useStore();

  const activeRestaurantId = useStore((s) => s.activeRestaurantId);
  const tables = useStore((s) => s.tables);

  const [menuSource, setMenuSource] = useState<'supabase' | 'fallback' | 'local'>(
    'local'
  );
  const [loadingMenu, setLoadingMenu] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [showTableModal, setShowTableModal] = useState(false);
  const [menuError, setMenuError] = useState<string | null>(null);

  const categories = useMemo(() => {
    return getCategoriesFromMenu(menuItems);
  }, [menuItems]);

  const loadMenu = async (silent = false) => {
    if (!silent) {
      setLoadingMenu(true);
    }

    setMenuError(null);

    try {
      const result = await fetchMenuItemsForRestaurant(activeRestaurantId || '');

      if (result.source === 'supabase') {
        setMenuItems(result.items);
        setMenuSource('supabase');
      } else {
        if (menuItems.length === 0) {
          setMenuItems(result.items);
        }

        setMenuSource('local');
      }

      if (result.error) {
        setMenuError(result.error.message || 'Could not load menu from database.');
      }

      if (
        activeCategory !== 'All' &&
        !getCategoriesFromMenu(result.items).includes(activeCategory)
      ) {
        setActiveCategory('All');
      }
    } catch (error: any) {
      console.log('Menu load error:', error);
      setMenuError(error.message || 'Could not load menu.');
    } finally {
      setLoadingMenu(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadMenu();
  }, [activeRestaurantId]);

  const filtered = menuItems.filter((item) => {
    const matchCat =
      activeCategory === 'All' || item.category === activeCategory;

    const matchSearch = item.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchCat && matchSearch && item.available;
  });

  const getCartQty = (id: string) =>
    cart.find((c) => c.id === id)?.qty || 0;

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadMenu(true);
  };

  const renderMenuItem = ({ item }: { item: MenuItem }) => {
    const qty = getCartQty(item.id);

    return (
      <TouchableOpacity
        style={[styles.menuCard, qty > 0 && styles.menuCardActive]}
        onPress={() => addToCart(item)}
        activeOpacity={0.8}
      >
        <Text style={styles.emoji}>{item.emoji}</Text>

        <Text style={styles.itemName} numberOfLines={2}>
          {item.name}
        </Text>

        <Text style={styles.itemPrice}>${item.price}</Text>

        {item.tag ? (
          <View style={styles.tagChip}>
            <Text style={styles.tagText}>{item.tag}</Text>
          </View>
        ) : null}

        {qty > 0 ? (
          <View style={styles.qtyBadge}>
            <Text style={styles.qtyBadgeText}>{qty}</Text>
          </View>
        ) : (
          <View style={styles.addBtn}>
            <Text style={styles.addBtnText}>+</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderEmptyMenu = () => {
    if (loadingMenu) {
      return (
        <View style={styles.emptyBox}>
          <ActivityIndicator color={Colors.accent} size="large" />
          <Text style={styles.emptyText}>Loading menu...</Text>
        </View>
      );
    }

    return (
      <View style={styles.emptyBox}>
        <Text style={styles.emptyIcon}>🍽️</Text>
        <Text style={styles.emptyTitle}>No menu items found</Text>
        <Text style={styles.emptyText}>
          Add menu items from More → Menu Management.
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

      <View style={styles.header}>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>
            {orderType === 'dine-in'
              ? `📍 Table ${tableNumber || '—'}`
              : '🛍️ Takeaway'}
          </Text>

          <Text style={styles.headerSub}>
            {new Date().toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
            })}
            {'  ·  '}
            {menuSource === 'supabase' ? 'Live menu' : 'Local menu'}
          </Text>
        </View>

        <View style={styles.orderSwitch}>
          <TouchableOpacity
            style={[
              styles.orderSwitchBtn,
              orderType === 'dine-in' && styles.orderSwitchBtnActive,
            ]}
            onPress={() => {
              setOrderType('dine-in');
              setShowTableModal(true);
            }}
            activeOpacity={0.85}
          >
            <Text
              style={[
                styles.orderSwitchText,
                orderType === 'dine-in' && styles.orderSwitchTextActive,
              ]}
            >
              Dine In
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.orderSwitchBtn,
              orderType === 'takeaway' && styles.orderSwitchBtnActive,
            ]}
            onPress={() => {
              setOrderType('takeaway');
              setTableNumber(undefined);
            }}
            activeOpacity={0.85}
          >
            <Text
              style={[
                styles.orderSwitchText,
                orderType === 'takeaway' && styles.orderSwitchTextActive,
              ]}
            >
              Takeaway
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {menuError ? (
        <View style={styles.warning}>
          <Text style={styles.warningText}>
            Using local menu. {menuError}
          </Text>
        </View>
      ) : null}

      <View style={styles.searchWrap}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search menu..."
          placeholderTextColor={Colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <View style={styles.categorySection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.catScroll}
          contentContainerStyle={styles.catContent}
        >
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.catChip,
                activeCategory === cat && styles.catChipActive,
              ]}
              onPress={() => setActiveCategory(cat)}
              activeOpacity={0.85}
            >
              <Text
                style={[
                  styles.catText,
                  activeCategory === cat && styles.catTextActive,
                ]}
              >
                {cat}
              </Text>

              {activeCategory === cat ? <View style={styles.catDot} /> : null}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderMenuItem}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={[
          styles.grid,
          filtered.length === 0 && styles.gridEmpty,
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyMenu}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.accent}
          />
        }
      />

      {itemCount() > 0 && (
        <TouchableOpacity
          style={styles.cartSnackbar}
          onPress={() => navigation.navigate('Cart')}
          activeOpacity={0.9}
        >
          <View>
            <Text style={styles.snackCount}>{itemCount()} items</Text>
          </View>

          <Text style={styles.snackTotal}>
            ${totalAmount()} → View Cart ›
          </Text>
        </TouchableOpacity>
      )}

      {showTableModal && (
        <View style={styles.overlay}>
          <TouchableOpacity
            style={styles.overlayBg}
            onPress={() => setShowTableModal(false)}
          />

          <View style={styles.modal}>
            <View style={styles.modalHandle} />

            <Text style={styles.modalTitle}>Select Table</Text>

            {orderType === 'dine-in' && (
              <>
                <Text style={styles.modalSub}>Select a table</Text>

                <View style={styles.tableGrid}>
                  {tables.map((t) => (
                    <TouchableOpacity
                      key={t.number}
                      style={[
                        styles.tableChip,
                        t.status === 'free' && styles.tableChipFree,
                        t.status === 'occupied' && styles.tableChipOcc,
                        t.status === 'reserved' && styles.tableChipRes,
                        tableNumber === t.number && styles.tableChipSelected,
                      ]}
                      onPress={() => {
                        setTableNumber(t.number);
                        setShowTableModal(false);
                      }}
                    >
                      <Text style={styles.tableNum}>T{t.number}</Text>

                      <Text
                        style={[
                          styles.tableStatus,
                          t.status === 'free' && { color: Colors.green },
                          t.status === 'occupied' && {
                            color: Colors.accent,
                          },
                          t.status === 'reserved' && {
                            color: Colors.textMuted,
                          },
                        ]}
                      >
                        {t.status}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    backgroundColor: Colors.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 10,
  },

  headerInfo: {
    flex: 1,
    minWidth: 0,
  },

  headerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.text,
  },

  headerSub: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },

  orderSwitch: {
    flexDirection: 'row',
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    padding: 3,
    gap: 3,
  },

  orderSwitchBtn: {
    minWidth: 70,
    minHeight: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },

  orderSwitchBtnActive: {
    backgroundColor: Colors.accent,
  },

  orderSwitchText: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '800',
  },

  orderSwitchTextActive: {
    color: '#000',
    fontWeight: '900',
  },

  warning: {
    backgroundColor: Colors.accentSoft,
    borderBottomWidth: 1,
    borderBottomColor: Colors.accentBorder,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 8,
  },

  warningText: {
    color: Colors.accent,
    fontSize: 11,
    lineHeight: 15,
  },

  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    margin: Spacing.lg,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    height: 42,
  },

  searchIcon: {
    fontSize: 14,
    marginRight: 8,
  },

  searchInput: {
    flex: 1,
    color: Colors.text,
    fontSize: 14,
  },

  categorySection: {
    paddingTop: 2,
    paddingBottom: 10,
  },

  catScroll: {
    minHeight: 54,
    maxHeight: 58,
  },

  catContent: {
    paddingHorizontal: Spacing.lg,
    gap: 10,
    alignItems: 'center',
  },

  catChip: {
    minHeight: 42,
    minWidth: 82,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },

  catChipActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },

  catText: {
    color: Colors.textMuted,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.2,
  },

  catTextActive: {
    color: '#000',
    fontWeight: '900',
  },

  catDot: {
    position: 'absolute',
    bottom: 4,
    width: 18,
    height: 3,
    borderRadius: 99,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },

  grid: {
    padding: Spacing.lg,
    paddingTop: Spacing.md,
  },

  gridEmpty: {
    flexGrow: 1,
  },

  row: {
    gap: 10,
    marginBottom: 10,
  },

  menuCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    position: 'relative',
  },

  menuCardActive: {
    borderColor: Colors.accent,
  },

  emoji: {
    fontSize: 30,
    marginBottom: 8,
  },

  itemName: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
    lineHeight: 17,
  },

  itemPrice: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.accent,
    marginTop: 4,
  },

  tagChip: {
    backgroundColor: Colors.greenSoft,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    alignSelf: 'flex-start',
    marginTop: 4,
  },

  tagText: {
    fontSize: 10,
    color: Colors.green,
    fontWeight: '600',
  },

  addBtn: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    width: 28,
    height: 28,
    backgroundColor: Colors.accent,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  addBtnText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    lineHeight: 22,
  },

  qtyBadge: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    width: 28,
    height: 28,
    backgroundColor: Colors.accent,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  qtyBadgeText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#000',
  },

  cartSnackbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.accent,
    padding: 14,
    margin: 12,
    borderRadius: Radius.md,
  },

  snackCount: {
    fontSize: 14,
    fontWeight: '700',
    color: '#000',
  },

  snackTotal: {
    fontSize: 14,
    fontWeight: '700',
    color: '#000',
  },

  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },

  emptyIcon: {
    fontSize: 40,
    marginBottom: 10,
  },

  emptyTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },

  emptyText: {
    color: Colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
  },

  overlayBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.overlay,
  },

  modal: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#1c1c1c',
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.xl,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },

  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 16,
  },

  modalSub: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 12,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },

  tableGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  tableChip: {
    width: '22%',
    aspectRatio: 1,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.card,
  },

  tableChipFree: {
    backgroundColor: Colors.greenSoft,
    borderColor: Colors.greenBorder,
  },

  tableChipOcc: {
    backgroundColor: Colors.accentSoft,
    borderColor: Colors.accentBorder,
  },

  tableChipRes: {
    backgroundColor: Colors.card,
  },

  tableChipSelected: {
    borderWidth: 2,
    borderColor: Colors.accent,
  },

  tableNum: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },

  tableStatus: {
    fontSize: 9,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
});
