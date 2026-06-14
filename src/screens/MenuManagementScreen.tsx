// src/screens/MenuManagementScreen.tsx
import React, { useMemo, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { useStore } from '../store';
import { MenuItem } from '../types';
import { Colors, Radius, Spacing } from '../lib/theme';

const EMOJI_OPTIONS = ['🍽️', '🍛', '🍚', '🥘', '🧀', '🥤', '🍮', '🫓', '🍗', '🥗'];
const CATEGORY_OPTIONS = ['Starters', 'Mains', 'Breads', 'Drinks', 'Desserts'];

function getItemRevenue(item: MenuItem) {
  return Number(item.price || 0);
}

export default function MenuManagementScreen({ navigation }: any) {
  const menuItems = useStore((s) => s.menuItems);
  const addMenuItem = useStore((s) => s.addMenuItem);
  const updateMenuItem = useStore((s) => s.updateMenuItem);
  const deleteMenuItem = useStore((s) => s.deleteMenuItem);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Mains');
  const [emoji, setEmoji] = useState('🍽️');
  const [tag, setTag] = useState('');

  const stats = useMemo(() => {
    return {
      total: menuItems.length,
      available: menuItems.filter((item) => item.available !== false).length,
      hidden: menuItems.filter((item) => item.available === false).length,
      categories: new Set(menuItems.map((item) => item.category)).size,
    };
  }, [menuItems]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setPrice('');
    setCategory('Mains');
    setEmoji('🍽️');
    setTag('');
  };

  const startEdit = (item: MenuItem) => {
    setEditingId(item.id);
    setName(item.name);
    setPrice(String(item.price));
    setCategory(item.category || 'Mains');
    setEmoji(item.emoji || '🍽️');
    setTag(item.tag || '');
  };

  const handleSave = () => {
    const cleanName = name.trim();
    const cleanPrice = Number(price);

    if (!cleanName) {
      Alert.alert('Name required', 'Enter menu item name.');
      return;
    }

    if (!Number.isFinite(cleanPrice) || cleanPrice <= 0) {
      Alert.alert('Invalid price', 'Enter a valid price greater than 0.');
      return;
    }

    if (editingId) {
      updateMenuItem(editingId, {
        name: cleanName,
        price: cleanPrice,
        category,
        emoji,
        tag: tag.trim(),
      });

      resetForm();
      return;
    }

    addMenuItem({
      id: `local_menu_${Date.now()}`,
      name: cleanName,
      price: cleanPrice,
      category,
      emoji,
      tag: tag.trim(),
      available: true,
    });

    resetForm();
  };

  const toggleAvailability = (item: MenuItem) => {
    updateMenuItem(item.id, {
      available: item.available === false,
    });
  };

  const confirmDelete = (item: MenuItem) => {
    Alert.alert('Delete menu item?', `Remove ${item.name} from menu?`, [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteMenuItem(item.id);
          if (editingId === item.id) {
            resetForm();
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <View style={styles.headerText}>
          <Text style={styles.title}>Menu Management</Text>
          <Text style={styles.subtitle}>Add and edit POS menu items locally</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.total}</Text>
            <Text style={styles.statLabel}>Items</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: Colors.green }]}>
              {stats.available}
            </Text>
            <Text style={styles.statLabel}>Visible</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: Colors.red }]}>
              {stats.hidden}
            </Text>
            <Text style={styles.statLabel}>Hidden</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: Colors.accent }]}>
              {stats.categories}
            </Text>
            <Text style={styles.statLabel}>Cats</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>
          {editingId ? 'Edit Item' : 'Add New Item'}
        </Text>

        <View style={styles.formCard}>
          <Text style={styles.inputLabel}>Item Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Example: Chicken Burger"
            placeholderTextColor={Colors.textMuted}
          />

          <Text style={styles.inputLabel}>Price</Text>
          <View style={styles.moneyInput}>
            <Text style={styles.moneyPrefix}>$</Text>
            <TextInput
              style={styles.priceInput}
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
              placeholder="0.00"
              placeholderTextColor={Colors.textMuted}
            />
          </View>

          <Text style={styles.inputLabel}>Category</Text>
          <View style={styles.chipWrap}>
            {CATEGORY_OPTIONS.map((item) => {
              const active = category === item;

              return (
                <TouchableOpacity
                  key={item}
                  style={[styles.choiceChip, active && styles.choiceChipActive]}
                  onPress={() => setCategory(item)}
                >
                  <Text
                    style={[
                      styles.choiceText,
                      active && styles.choiceTextActive,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.inputLabel}>Emoji</Text>
          <View style={styles.emojiWrap}>
            {EMOJI_OPTIONS.map((item) => {
              const active = emoji === item;

              return (
                <TouchableOpacity
                  key={item}
                  style={[styles.emojiChip, active && styles.emojiChipActive]}
                  onPress={() => setEmoji(item)}
                >
                  <Text style={styles.emojiText}>{item}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.inputLabel}>Tag</Text>
          <TextInput
            style={styles.input}
            value={tag}
            onChangeText={setTag}
            placeholder="Bestseller, Veg, Popular"
            placeholderTextColor={Colors.textMuted}
          />

          <View style={styles.formActions}>
            {editingId ? (
              <TouchableOpacity style={styles.cancelBtn} onPress={resetForm}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>
                {editingId ? 'Update Item' : 'Add Item'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Menu Items</Text>

        {menuItems.map((item) => (
          <View
            key={item.id}
            style={[
              styles.itemCard,
              item.available === false && styles.itemCardDisabled,
            ]}
          >
            <View style={styles.itemTop}>
              <View style={styles.itemEmojiBox}>
                <Text style={styles.itemEmoji}>{item.emoji || '🍽️'}</Text>
              </View>

              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemMeta}>
                  {item.category} · ${getItemRevenue(item)}
                </Text>
                {item.tag ? <Text style={styles.itemTag}>{item.tag}</Text> : null}
              </View>

              <View
                style={[
                  styles.availabilityPill,
                  item.available === false
                    ? styles.unavailablePill
                    : styles.availablePill,
                ]}
              >
                <Text
                  style={[
                    styles.availabilityText,
                    item.available === false
                      ? styles.unavailableText
                      : styles.availableText,
                  ]}
                >
                  {item.available === false ? 'Hidden' : 'Visible'}
                </Text>
              </View>
            </View>

            <View style={styles.itemActions}>
              <TouchableOpacity
                style={styles.itemActionBtn}
                onPress={() => startEdit(item)}
              >
                <Text style={styles.itemActionText}>Edit</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.itemActionBtn}
                onPress={() => toggleAvailability(item)}
              >
                <Text style={styles.itemActionText}>
                  {item.available === false ? 'Show' : 'Hide'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.itemActionBtn, styles.deleteActionBtn]}
                onPress={() => confirmDelete(item)}
              >
                <Text style={[styles.itemActionText, styles.deleteActionText]}>
                  Delete
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        <View style={styles.noteBox}>
          <Text style={styles.noteTitle}>Local menu mode</Text>
          <Text style={styles.noteText}>
            Items added here immediately appear on the Menu screen. In the
            production phase, these changes will save to Supabase menu_items
            with restaurant_id and manager/owner permissions.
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
    fontSize: 23,
    fontWeight: '900',
  },

  subtitle: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },

  content: {
    padding: Spacing.lg,
    paddingBottom: 90,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 8,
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

  sectionTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '900',
    marginTop: 22,
    marginBottom: 10,
  },

  formCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
  },

  inputLabel: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 8,
    marginTop: 10,
  },

  input: {
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    color: Colors.text,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
  },

  moneyInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
  },

  moneyPrefix: {
    color: Colors.textMuted,
    fontSize: 15,
    fontWeight: '800',
    marginRight: 8,
  },

  priceInput: {
    flex: 1,
    color: Colors.text,
    paddingVertical: 13,
    fontSize: 15,
  },

  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  choiceChip: {
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },

  choiceChipActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },

  choiceText: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '900',
  },

  choiceTextActive: {
    color: '#000',
  },

  emojiWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  emojiChip: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  emojiChipActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },

  emojiText: {
    fontSize: 22,
  },

  formActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },

  saveBtn: {
    flex: 1,
    backgroundColor: Colors.accent,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
  },

  saveBtnText: {
    color: '#000',
    fontSize: 15,
    fontWeight: '900',
  },

  cancelBtn: {
    flex: 1,
    backgroundColor: Colors.cardAlt,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
  },

  cancelBtnText: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '900',
  },

  itemCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: 10,
  },

  itemCardDisabled: {
    opacity: 0.62,
  },

  itemTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  itemEmojiBox: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: Colors.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },

  itemEmoji: {
    fontSize: 24,
  },

  itemInfo: {
    flex: 1,
  },

  itemName: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '900',
  },

  itemMeta: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 3,
    fontWeight: '700',
  },

  itemTag: {
    color: Colors.accent,
    fontSize: 11,
    marginTop: 3,
    fontWeight: '800',
  },

  availabilityPill: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },

  availablePill: {
    backgroundColor: Colors.greenSoft,
    borderColor: Colors.greenBorder,
  },

  unavailablePill: {
    backgroundColor: Colors.redSoft,
    borderColor: 'rgba(239,68,68,0.35)',
  },

  availabilityText: {
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
  },

  availableText: {
    color: Colors.green,
  },

  unavailableText: {
    color: Colors.red,
  },

  itemActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },

  itemActionBtn: {
    flex: 1,
    backgroundColor: Colors.cardAlt,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingVertical: 11,
    alignItems: 'center',
  },

  itemActionText: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: '900',
  },

  deleteActionBtn: {
    backgroundColor: Colors.redSoft,
    borderColor: 'rgba(239,68,68,0.35)',
  },

  deleteActionText: {
    color: Colors.red,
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
