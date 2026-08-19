// src/components/SectionHeader.tsx

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Colors, Typography, Spacing, Radius } from '../constants/theme';

interface SectionHeaderProps {
  title: string;
  count: number;
  isCollapsible?: boolean;
  isCollapsed?: boolean;
  onToggle?: () => void;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  count,
  isCollapsible = false,
  isCollapsed = false,
  onToggle,
}) => {
  const Wrapper = isCollapsible ? TouchableOpacity : View;

  return (
    <Wrapper
      style={styles.container}
      onPress={isCollapsible ? onToggle : undefined}
      activeOpacity={0.7}
    >
      <View style={styles.left}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{count}</Text>
        </View>
      </View>

      {isCollapsible && (
        <Text style={styles.chevron}>
          {isCollapsed ? '›' : '⌄'}
        </Text>
      )}
    </Wrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop:     Spacing.xl,
    paddingBottom:  Spacing.sm,
  },
  left: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           Spacing.sm,
  },
  title: {
    fontSize:     Typography.size.sm,
    fontWeight:   Typography.weight.semibold,
    color:        Colors.textSecondary,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  countBadge: {
    backgroundColor: Colors.accentDim,
    borderRadius:    Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical:   2,
    minWidth:        22,
    alignItems:      'center',
  },
  countText: {
    fontSize:   Typography.size.xs,
    fontWeight: Typography.weight.bold,
    color:      Colors.accentLight,
  },
  chevron: {
    fontSize:  18,
    color:     Colors.textDisabled,
    lineHeight: 22,
  },
});
