// src/lib/theme.ts
export const Colors = {
  bg: '#0f0f0f',
  card: '#1a1a1a',
  cardAlt: '#222222',
  border: '#2a2a2a',
  accent: '#f59e0b',
  accentSoft: 'rgba(245,158,11,0.12)',
  accentBorder: 'rgba(245,158,11,0.3)',
  green: '#10b981',
  greenSoft: 'rgba(16,185,129,0.12)',
  greenBorder: 'rgba(16,185,129,0.3)',
  red: '#ef4444',
  redSoft: 'rgba(239,68,68,0.12)',
  text: '#f5f5f5',
  textMuted: '#888888',
  textDim: '#555555',
  white: '#ffffff',
  overlay: 'rgba(0,0,0,0.7)',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
};

export const Typography = {
  h1: { fontSize: 24, fontWeight: '700' as const, color: Colors.text },
  h2: { fontSize: 20, fontWeight: '700' as const, color: Colors.text },
  h3: { fontSize: 17, fontWeight: '600' as const, color: Colors.text },
  body: { fontSize: 15, fontWeight: '400' as const, color: Colors.text },
  bodySmall: { fontSize: 13, fontWeight: '400' as const, color: Colors.textMuted },
  label: { fontSize: 11, fontWeight: '500' as const, color: Colors.textMuted, letterSpacing: 0.6, textTransform: 'uppercase' as const },
  price: { fontSize: 16, fontWeight: '700' as const, color: Colors.accent },
};
