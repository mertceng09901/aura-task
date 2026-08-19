// src/components/EmptyState.tsx

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
} from 'react-native';
import { Colors, Typography, Spacing } from '../constants/theme';

interface EmptyStateProps {
  type: 'active' | 'completed';
}

export const EmptyState: React.FC<EmptyStateProps> = ({ type }) => {
  const floatAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Giriş animasyonu
    Animated.timing(fadeAnim, {
      toValue:         1,
      duration:        600,
      useNativeDriver: true,
    }).start();

    // Sürekli yüzme efekti
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue:         -10,
          duration:        2000,
          easing:          Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue:         0,
          duration:        2000,
          easing:          Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const isActive = type === 'active';

  return (
    <Animated.View
      style={[
        styles.container,
        { opacity: fadeAnim },
      ]}
    >
      <Animated.Text
        style={[
          styles.emoji,
          { transform: [{ translateY: floatAnim }] },
        ]}
      >
        {isActive ? '✨' : '🎉'}
      </Animated.Text>

      <Text style={styles.title}>
        {isActive ? 'Görev yok' : 'Henüz tamamlanan yok'}
      </Text>

      <Text style={styles.subtitle}>
        {isActive
          ? 'Sağ alttaki + butonuna tıklayarak\nilk görevini oluştur'
          : 'Tamamladığın görevler burada görünecek'}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems:    'center',
    justifyContent:'center',
    paddingVertical: Spacing.xxxl,
    paddingHorizontal: Spacing.xl,
  },
  emoji: {
    fontSize:     56,
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize:     Typography.size.lg,
    fontWeight:   Typography.weight.semibold,
    color:        Colors.textPrimary,
    marginBottom: Spacing.sm,
    textAlign:    'center',
  },
  subtitle: {
    fontSize:   Typography.size.base,
    color:      Colors.textSecondary,
    textAlign:  'center',
    lineHeight: Typography.size.base * 1.6,
  },
});
