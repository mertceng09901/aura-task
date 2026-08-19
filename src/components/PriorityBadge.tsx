// src/components/PriorityBadge.tsx

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Priority } from '../types';
import { PRIORITY_MAP } from '../utils/taskUtils';
import { Typography, Spacing, Radius } from '../constants/theme';

interface PriorityBadgeProps {
  priority: Priority;
  size?: 'sm' | 'md';
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({
  priority,
  size = 'md',
}) => {
  const meta = PRIORITY_MAP[priority];
  const isSmall = size === 'sm';

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: meta.bgColor },
        isSmall && styles.badgeSmall,
      ]}
    >
      <View style={[styles.dot, { backgroundColor: meta.color }]} />
      <Text
        style={[
          styles.label,
          { color: meta.color },
          isSmall && styles.labelSmall,
        ]}
      >
        {meta.label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection:  'row',
    alignItems:     'center',
    alignSelf:      'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical:   Spacing.xs - 1,
    borderRadius:   Radius.full,
    gap: Spacing.xs - 2,
  },
  badgeSmall: {
    paddingHorizontal: Spacing.xs + 2,
    paddingVertical:   2,
  },
  dot: {
    width:        6,
    height:       6,
    borderRadius: Radius.full,
  },
  label: {
    fontSize:   Typography.size.xs,
    fontWeight: Typography.weight.semibold,
    letterSpacing: 0.3,
  },
  labelSmall: {
    fontSize: Typography.size.xs - 1,
  },
});
