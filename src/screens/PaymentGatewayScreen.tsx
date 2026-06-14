// src/screens/PaymentGatewayScreen.tsx
import React, { useMemo, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { Colors, Radius, Spacing } from '../lib/theme';

type GatewayProvider = 'stripe' | 'razorpay' | 'square' | 'manual';

const PROVIDERS: {
  id: GatewayProvider;
  label: string;
  icon: string;
  desc: string;
}[] = [
  {
    id: 'stripe',
    label: 'Stripe',
    icon: '💳',
    desc: 'Cards, wallets, online payments',
  },
  {
    id: 'razorpay',
    label: 'Razorpay',
    icon: '🇮🇳',
    desc: 'India cards, UPI, wallets',
  },
  {
    id: 'square',
    label: 'Square',
    icon: '⬛',
    desc: 'In-store card terminals',
  },
  {
    id: 'manual',
    label: 'Manual',
    icon: '💵',
    desc: 'Cash/card marked by cashier',
  },
];

function maskKey(value: string) {
  if (!value) {
    return 'Not added';
  }

  if (value.length <= 8) {
    return '••••••••';
  }

  return `${value.slice(0, 4)}••••••••${value.slice(-4)}`;
}

export default function PaymentGatewayScreen({ navigation }: any) {
  const [provider, setProvider] = useState<GatewayProvider>('stripe');
  const [testMode, setTestMode] = useState(true);
  const [enabled, setEnabled] = useState(false);
  const [publicKey, setPublicKey] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [webhookSecret, setWebhookSecret] = useState('');
  const [merchantName, setMerchantName] = useState('Demo Restaurant');
  const [currency, setCurrency] = useState('USD');

  const providerMeta = useMemo(() => {
    return PROVIDERS.find((item) => item.id === provider) || PROVIDERS[0];
  }, [provider]);

  const setupScore = useMemo(() => {
    let score = 0;

    if (enabled) score += 20;
    if (merchantName.trim()) score += 15;
    if (currency.trim()) score += 15;

    if (provider === 'manual') {
      score += 50;
    } else {
      if (publicKey.trim()) score += 20;
      if (secretKey.trim()) score += 20;
      if (webhookSecret.trim()) score += 10;
    }

    return Math.min(100, score);
  }, [enabled, merchantName, currency, provider, publicKey, secretKey, webhookSecret]);

  const statusLabel = setupScore >= 80 ? 'Ready' : setupScore >= 40 ? 'Partial' : 'Not ready';

  const handleSave = () => {
    if (!merchantName.trim()) {
      Alert.alert('Merchant name required', 'Enter the merchant or restaurant name.');
      return;
    }

    if (!currency.trim()) {
      Alert.alert('Currency required', 'Enter currency code like USD, AED or INR.');
      return;
    }

    if (provider !== 'manual' && (!publicKey.trim() || !secretKey.trim())) {
      Alert.alert(
        'Keys missing',
        'Add public and secret keys before enabling real gateway payments.'
      );
      return;
    }

    setEnabled(true);

    Alert.alert(
      'Payment setup saved locally',
      'Gateway configuration is saved for UI testing. Production storage will use Supabase with encrypted secrets.'
    );
  };

  const handleTestPayment = () => {
    if (!enabled && provider !== 'manual') {
      Alert.alert('Gateway disabled', 'Save and enable the gateway first.');
      return;
    }

    Alert.alert(
      'Mock payment successful',
      `A $1.00 ${testMode ? 'test' : 'live-mode demo'} payment was simulated with ${providerMeta.label}.`
    );

    console.log('[Mock Gateway Test]', {
      provider,
      mode: testMode ? 'test' : 'live',
      merchantName,
      currency,
      publicKey: maskKey(publicKey),
      secretKey: maskKey(secretKey),
      webhookSecret: maskKey(webhookSecret),
    });
  };

  const handleDisable = () => {
    Alert.alert('Disable gateway?', 'Payments will fall back to manual mode.', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Disable',
        style: 'destructive',
        onPress: () => setEnabled(false),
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
          <Text style={styles.title}>Payment Gateway</Text>
          <Text style={styles.subtitle}>Configure online and in-store payments</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View>
            <Text style={styles.heroLabel}>Gateway Status</Text>
            <Text style={styles.heroTitle}>{statusLabel}</Text>
            <Text style={styles.heroSub}>
              {providerMeta.label} · {testMode ? 'Test mode' : 'Live mode'}
            </Text>
          </View>

          <View style={styles.scoreCircle}>
            <Text style={styles.scoreText}>{setupScore}%</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Provider</Text>

        <View style={styles.providerGrid}>
          {PROVIDERS.map((item) => {
            const active = provider === item.id;

            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.providerCard, active && styles.providerCardActive]}
                onPress={() => setProvider(item.id)}
                activeOpacity={0.85}
              >
                <Text style={styles.providerIcon}>{item.icon}</Text>
                <Text
                  style={[
                    styles.providerTitle,
                    active && styles.providerTitleActive,
                  ]}
                >
                  {item.label}
                </Text>
                <Text
                  style={[
                    styles.providerDesc,
                    active && styles.providerDescActive,
                  ]}
                >
                  {item.desc}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>Basic Settings</Text>

        <View style={styles.card}>
          <View style={styles.switchRow}>
            <View>
              <Text style={styles.switchTitle}>Enable Gateway</Text>
              <Text style={styles.switchSub}>Allow payment processing in POS</Text>
            </View>

            <Switch
              value={enabled}
              onValueChange={setEnabled}
              trackColor={{
                false: Colors.border,
                true: Colors.accent,
              }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.switchRow}>
            <View>
              <Text style={styles.switchTitle}>Test Mode</Text>
              <Text style={styles.switchSub}>Use sandbox/test transactions</Text>
            </View>

            <Switch
              value={testMode}
              onValueChange={setTestMode}
              trackColor={{
                false: Colors.border,
                true: Colors.accent,
              }}
              thumbColor="#fff"
            />
          </View>

          <Text style={styles.inputLabel}>Merchant Name</Text>
          <TextInput
            style={styles.input}
            value={merchantName}
            onChangeText={setMerchantName}
            placeholder="Restaurant legal / display name"
            placeholderTextColor={Colors.textMuted}
          />

          <Text style={styles.inputLabel}>Currency</Text>
          <TextInput
            style={styles.input}
            value={currency}
            onChangeText={(text) => setCurrency(text.toUpperCase())}
            placeholder="USD"
            placeholderTextColor={Colors.textMuted}
            autoCapitalize="characters"
            maxLength={3}
          />
        </View>

        {provider !== 'manual' ? (
          <>
            <Text style={styles.sectionTitle}>API Keys</Text>

            <View style={styles.card}>
              <Text style={styles.inputLabel}>
                {testMode ? 'Test Public Key' : 'Live Public Key'}
              </Text>
              <TextInput
                style={styles.input}
                value={publicKey}
                onChangeText={setPublicKey}
                placeholder={
                  provider === 'stripe'
                    ? 'pk_test_xxxxxxxxx'
                    : provider === 'razorpay'
                      ? 'rzp_test_xxxxxxxxx'
                      : 'public_key'
                }
                placeholderTextColor={Colors.textMuted}
                autoCapitalize="none"
              />

              <Text style={styles.inputLabel}>
                {testMode ? 'Test Secret Key' : 'Live Secret Key'}
              </Text>
              <TextInput
                style={styles.input}
                value={secretKey}
                onChangeText={setSecretKey}
                placeholder={
                  provider === 'stripe'
                    ? 'sk_test_xxxxxxxxx'
                    : provider === 'razorpay'
                      ? 'rzp_secret_xxxxxxxxx'
                      : 'secret_key'
                }
                placeholderTextColor={Colors.textMuted}
                autoCapitalize="none"
                secureTextEntry
              />

              <Text style={styles.inputLabel}>Webhook Secret</Text>
              <TextInput
                style={styles.input}
                value={webhookSecret}
                onChangeText={setWebhookSecret}
                placeholder="whsec_xxxxxxxxx"
                placeholderTextColor={Colors.textMuted}
                autoCapitalize="none"
                secureTextEntry
              />

              <View style={styles.keyPreview}>
                <Text style={styles.keyPreviewTitle}>Saved Preview</Text>
                <Text style={styles.keyPreviewText}>Public: {maskKey(publicKey)}</Text>
                <Text style={styles.keyPreviewText}>Secret: {maskKey(secretKey)}</Text>
                <Text style={styles.keyPreviewText}>
                  Webhook: {maskKey(webhookSecret)}
                </Text>
              </View>
            </View>
          </>
        ) : (
          <View style={styles.manualBox}>
            <Text style={styles.manualTitle}>Manual Payment Mode</Text>
            <Text style={styles.manualText}>
              Cash, card and digital payments are marked by cashier without
              gateway API. This mode is useful for local testing and offline POS.
            </Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>Webhook & Flow</Text>

        <View style={styles.flowCard}>
          <View style={styles.flowStep}>
            <View style={styles.flowDot}>
              <Text style={styles.flowDotText}>1</Text>
            </View>
            <View style={styles.flowInfo}>
              <Text style={styles.flowTitle}>Create order</Text>
              <Text style={styles.flowText}>POS creates local order first</Text>
            </View>
          </View>

          <View style={styles.flowStep}>
            <View style={styles.flowDot}>
              <Text style={styles.flowDotText}>2</Text>
            </View>
            <View style={styles.flowInfo}>
              <Text style={styles.flowTitle}>Collect payment</Text>
              <Text style={styles.flowText}>Gateway or manual payment is attached</Text>
            </View>
          </View>

          <View style={styles.flowStep}>
            <View style={styles.flowDot}>
              <Text style={styles.flowDotText}>3</Text>
            </View>
            <View style={styles.flowInfo}>
              <Text style={styles.flowTitle}>Webhook confirms</Text>
              <Text style={styles.flowText}>Server confirms payment and syncs status</Text>
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>Save Gateway Setup</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.testBtn} onPress={handleTestPayment}>
            <Text style={styles.testBtnText}>Run Mock Test Payment</Text>
          </TouchableOpacity>

          {enabled ? (
            <TouchableOpacity style={styles.disableBtn} onPress={handleDisable}>
              <Text style={styles.disableBtnText}>Disable Gateway</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.noteBox}>
          <Text style={styles.noteTitle}>Security note</Text>
          <Text style={styles.noteText}>
            Do not store real secret keys in the mobile app. In production,
            secret keys must stay on a backend/Supabase Edge Function, while the
            app only receives safe client/payment session data.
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

  heroCard: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  heroLabel: {
    color: 'rgba(0,0,0,0.65)',
    fontSize: 12,
    fontWeight: '800',
  },

  heroTitle: {
    color: '#000',
    fontSize: 28,
    fontWeight: '900',
    marginTop: 3,
  },

  heroSub: {
    color: 'rgba(0,0,0,0.65)',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },

  scoreCircle: {
    width: 66,
    height: 66,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  scoreText: {
    color: '#000',
    fontSize: 17,
    fontWeight: '900',
  },

  sectionTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '900',
    marginTop: 22,
    marginBottom: 10,
  },

  providerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  providerCard: {
    width: '48%',
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: 14,
  },

  providerCardActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },

  providerIcon: {
    fontSize: 26,
    marginBottom: 8,
  },

  providerTitle: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '900',
  },

  providerTitleActive: {
    color: '#000',
  },

  providerDesc: {
    color: Colors.textMuted,
    fontSize: 10,
    lineHeight: 14,
    marginTop: 4,
  },

  providerDescActive: {
    color: 'rgba(0,0,0,0.68)',
  },

  card: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
  },

  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },

  switchTitle: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '900',
  },

  switchSub: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 3,
  },

  inputLabel: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 8,
    marginTop: 12,
  },

  input: {
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    color: Colors.text,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
  },

  keyPreview: {
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: 12,
    marginTop: 14,
  },

  keyPreviewTitle: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 6,
  },

  keyPreviewText: {
    color: Colors.textMuted,
    fontSize: 11,
    lineHeight: 17,
    fontWeight: '700',
  },

  manualBox: {
    backgroundColor: Colors.greenSoft,
    borderWidth: 1,
    borderColor: Colors.greenBorder,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginTop: 18,
  },

  manualTitle: {
    color: Colors.green,
    fontSize: 15,
    fontWeight: '900',
  },

  manualText: {
    color: Colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },

  flowCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    gap: 14,
  },

  flowStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  flowDot: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },

  flowDotText: {
    color: '#000',
    fontSize: 13,
    fontWeight: '900',
  },

  flowInfo: {
    flex: 1,
  },

  flowTitle: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: '900',
  },

  flowText: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },

  actions: {
    gap: 10,
    marginTop: 22,
  },

  saveBtn: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.lg,
    alignItems: 'center',
    paddingVertical: 15,
  },

  saveBtnText: {
    color: '#000',
    fontSize: 15,
    fontWeight: '900',
  },

  testBtn: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    alignItems: 'center',
    paddingVertical: 15,
  },

  testBtnText: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '900',
  },

  disableBtn: {
    backgroundColor: Colors.redSoft,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.35)',
    borderRadius: Radius.lg,
    alignItems: 'center',
    paddingVertical: 15,
  },

  disableBtnText: {
    color: Colors.red,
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
