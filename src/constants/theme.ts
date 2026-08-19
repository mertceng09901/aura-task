// src/constants/theme.ts

import { Platform } from 'react-native';

// ─────────────────────────────────────────────
// RENK PALETİ — Dark-first tasarım sistemi
// ─────────────────────────────────────────────
export const Colors = {
  // Arka planlar
  background:     '#0D0F1A',   // Ana ekran
  surface:        '#161927',   // Kart / input yüzeyi
  surfaceElevated:'#1E2235',   // Yükseltilmiş yüzey (modal vb.)
  border:         '#252840',   // Bölücü çizgiler

  // Aksan
  accent:         '#7C6AF7',   // Ana viyole aksan
  accentLight:    '#9D8FFF',   // Açık ton (hover, highlight)
  accentDim:      'rgba(124, 106, 247, 0.15)', // Şeffaf arka plan

  // Metin
  textPrimary:    '#F0F2FF',   // Başlık, ana metin
  textSecondary:  '#8E92B0',   // Açıklama, meta bilgi
  textDisabled:   '#4A4E6A',   // Pasif / placeholder

  // Öncelik renkleri
  priorityHigh:       '#FF6B6B',   // Coral kırmızı
  priorityHighBg:     'rgba(255, 107, 107, 0.12)',
  priorityMedium:     '#FFB347',   // Amber
  priorityMediumBg:   'rgba(255, 179, 71, 0.12)',
  priorityLow:        '#4ECDC4',   // Teal mint
  priorityLowBg:      'rgba(78, 205, 196, 0.12)',

  // Durum renkleri
  success:        '#4ECB71',
  successBg:      'rgba(78, 203, 113, 0.12)',
  danger:         '#FF5252',
  dangerBg:       'rgba(255, 82, 82, 0.12)',

  // Beyaz / siyah
  white:          '#FFFFFF',
  black:          '#000000',
  overlay:        'rgba(0, 0, 0, 0.6)',
} as const;

// ─────────────────────────────────────────────
// SPACING
// ─────────────────────────────────────────────
export const Spacing = {
  xs:  4,
  sm:  8,
  md:  12,
  lg:  16,
  xl:  24,
  xxl: 32,
  xxxl: 48,
} as const;

// ─────────────────────────────────────────────
// BORDER RADIUS
// ─────────────────────────────────────────────
export const Radius = {
  sm:   6,
  md:   12,
  lg:   16,
  xl:   24,
  full: 999,
} as const;

// ─────────────────────────────────────────────
// TİPOGRAFİ
// ─────────────────────────────────────────────
export const Typography = {
  fontFamily: Platform.select({
    ios:     'SF Pro Display',
    android: 'Roboto',
    default: 'System',
  }),

  // Font boyutları
  size: {
    xs:   11,
    sm:   13,
    base: 15,
    md:   17,
    lg:   20,
    xl:   24,
    xxl:  28,
    xxxl: 34,
  },

  // Font ağırlıkları
  weight: {
    regular:   '400' as const,
    medium:    '500' as const,
    semibold:  '600' as const,
    bold:      '700' as const,
    extrabold: '800' as const,
  },
} as const;

// ─────────────────────────────────────────────
// GÖLGE / ELEVATION
// ─────────────────────────────────────────────
export const Shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  lg: {
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
} as const;

// ─────────────────────────────────────────────
// ANİMASYON SÜRELERİ
// ─────────────────────────────────────────────
export const Duration = {
  fast:   150,
  normal: 250,
  slow:   400,
} as const;
