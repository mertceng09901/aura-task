// src/components/TaskCard.tsx

import React, { useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Alert,
  PanResponder,
} from 'react-native';
import { Task } from '../types';
import { PRIORITY_MAP, formatDate } from '../utils/taskUtils';
import { PriorityBadge } from './PriorityBadge';
import {
  Colors,
  Typography,
  Spacing,
  Radius,
  Shadow,
  Duration,
} from '../constants/theme';

interface TaskCardProps {
  task: Task;
  onToggle:  (id: string) => void;
  onEdit:    (task: Task) => void;
  onDelete:  (id: string) => void;
}

const SWIPE_THRESHOLD = 80;

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onToggle,
  onEdit,
  onDelete,
}) => {
  const priorityMeta  = PRIORITY_MAP[task.priority];
  const scaleAnim     = useRef(new Animated.Value(1)).current;
  const translateX    = useRef(new Animated.Value(0)).current;
  const opacityAnim   = useRef(new Animated.Value(1)).current;
  const checkAnim     = useRef(new Animated.Value(task.isCompleted ? 1 : 0)).current;

  // ─── Checkbox tıklandığında animasyon ───
  const handleToggle = useCallback(() => {
    const toValue = task.isCompleted ? 0 : 1;

    Animated.parallel([
      Animated.timing(checkAnim, {
        toValue,
        duration:        Duration.normal,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue:         0.97,
          duration:        Duration.fast,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue:         1,
          duration:        Duration.fast,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    onToggle(task.id);
  }, [task.isCompleted, task.id]);

  // ─── Swipe gesture (sil / düzenle) ───
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gs) =>
        Math.abs(gs.dx) > 8 && Math.abs(gs.dy) < 12,

      onPanResponderMove: (_, gs) => {
        // Sadece sola kaydırma
        if (gs.dx < 0) {
          translateX.setValue(Math.max(gs.dx, -160));
        }
      },

      onPanResponderRelease: (_, gs) => {
        if (gs.dx < -SWIPE_THRESHOLD) {
          // Sil ekranı aç
          Animated.spring(translateX, {
            toValue:         -160,
            useNativeDriver: true,
          }).start();
        } else {
          // Geri al
          Animated.spring(translateX, {
            toValue:         0,
            tension:         60,
            friction:        10,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  // ─── Silme onayı ───
  const handleDelete = useCallback(() => {
    Alert.alert(
      'Görevi Sil',
      `"${task.title}" adlı görevi silmek istediğine emin misin?`,
      [
        { text: 'İptal', style: 'cancel', onPress: resetSwipe },
        {
          text:    'Sil',
          style:   'destructive',
          onPress: () => {
            Animated.timing(opacityAnim, {
              toValue:         0,
              duration:        Duration.normal,
              useNativeDriver: true,
            }).start(() => onDelete(task.id));
          },
        },
      ]
    );
  }, [task.id, task.title]);

  const resetSwipe = () => {
    Animated.spring(translateX, {
      toValue:         0,
      useNativeDriver: true,
    }).start();
  };

  const checkScale = checkAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: [0.8, 1],
  });

  return (
    <Animated.View
      style={[
        styles.wrapper,
        { opacity: opacityAnim, transform: [{ scale: scaleAnim }] },
      ]}
    >
      {/* ─── Arka plan aksiyonlar (swipe reveal) ─── */}
      <View style={styles.actionBackground}>
        <TouchableOpacity
          style={styles.editAction}
          onPress={() => { resetSwipe(); onEdit(task); }}
          accessibilityLabel="Görevi düzenle"
        >
          <Text style={styles.actionIcon}>✏️</Text>
          <Text style={styles.actionLabel}>Düzenle</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteAction}
          onPress={handleDelete}
          accessibilityLabel="Görevi sil"
        >
          <Text style={styles.actionIcon}>🗑️</Text>
          <Text style={styles.actionLabel}>Sil</Text>
        </TouchableOpacity>
      </View>

      {/* ─── Kart içeriği ─── */}
      <Animated.View
        style={[
          styles.card,
          { transform: [{ translateX }] },
          task.isCompleted && styles.cardCompleted,
        ]}
        {...panResponder.panHandlers}
      >
        {/* Sol öncelik çubuğu */}
        <View
          style={[
            styles.priorityBar,
            { backgroundColor: priorityMeta.color },
            task.isCompleted && styles.priorityBarCompleted,
          ]}
        />

        {/* İçerik */}
        <View style={styles.content}>
          {/* Üst satır: checkbox + başlık */}
          <View style={styles.topRow}>
            <TouchableOpacity
              onPress={handleToggle}
              style={styles.checkboxContainer}
              accessibilityLabel={task.isCompleted ? 'Tamamlandı' : 'Tamamlanmadı'}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: task.isCompleted }}
            >
              <Animated.View
                style={[
                  styles.checkbox,
                  task.isCompleted && styles.checkboxChecked,
                  {
                    borderColor: task.isCompleted
                      ? Colors.accent
                      : Colors.border,
                    transform: [{ scale: checkScale }],
                  },
                ]}
              >
                {task.isCompleted && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
              </Animated.View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => onEdit(task)}
              style={styles.titleContainer}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.title,
                  task.isCompleted && styles.titleCompleted,
                ]}
                numberOfLines={2}
              >
                {task.title}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Açıklama */}
          {task.description ? (
            <Text
              style={[
                styles.description,
                task.isCompleted && styles.descriptionCompleted,
              ]}
              numberOfLines={2}
            >
              {task.description}
            </Text>
          ) : null}

          {/* Alt satır: öncelik rozeti + tarih */}
          <View style={styles.bottomRow}>
            <PriorityBadge priority={task.priority} size="sm" />
            <Text style={styles.date}>
              {task.isCompleted && task.completedAt
                ? `✓ ${formatDate(task.completedAt)}`
                : formatDate(task.createdAt)}
            </Text>
          </View>
        </View>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: Spacing.lg,
    marginBottom:     Spacing.sm,
    borderRadius:     Radius.lg,
    overflow:         'hidden',
  },

  // ─── Swipe arka planı ───
  actionBackground: {
    position:       'absolute',
    right:          0,
    top:            0,
    bottom:         0,
    width:          160,
    flexDirection:  'row',
    borderRadius:   Radius.lg,
    overflow:       'hidden',
  },
  editAction: {
    flex:           1,
    backgroundColor: Colors.accentDim,
    alignItems:     'center',
    justifyContent: 'center',
    gap:            4,
  },
  deleteAction: {
    flex:           1,
    backgroundColor: Colors.dangerBg,
    alignItems:     'center',
    justifyContent: 'center',
    gap:            4,
  },
  actionIcon: {
    fontSize: 20,
  },
  actionLabel: {
    fontSize:   Typography.size.xs,
    fontWeight: Typography.weight.medium,
    color:      Colors.textSecondary,
  },

  // ─── Kart ───
  card: {
    flexDirection:   'row',
    backgroundColor: Colors.surface,
    borderRadius:    Radius.lg,
    ...Shadow.sm,
  },
  cardCompleted: {
    opacity: 0.65,
  },

  // ─── Öncelik çubuğu ───
  priorityBar: {
    width:               4,
    borderTopLeftRadius: Radius.lg,
    borderBottomLeftRadius: Radius.lg,
  },
  priorityBarCompleted: {
    opacity: 0.4,
  },

  // ─── İçerik ───
  content: {
    flex:    1,
    padding: Spacing.md,
    gap:     Spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems:    'flex-start',
    gap:           Spacing.sm,
  },
  checkboxContainer: {
    paddingTop: 2,
  },
  checkbox: {
    width:        22,
    height:       22,
    borderRadius: Radius.sm - 2,
    borderWidth:  2,
    alignItems:   'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  checkboxChecked: {
    backgroundColor: Colors.accent,
  },
  checkmark: {
    color:      Colors.white,
    fontSize:   13,
    fontWeight: Typography.weight.bold,
    lineHeight: 16,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize:     Typography.size.base,
    fontWeight:   Typography.weight.semibold,
    color:        Colors.textPrimary,
    lineHeight:   Typography.size.base * 1.4,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color:              Colors.textDisabled,
  },
  description: {
    fontSize:   Typography.size.sm,
    color:      Colors.textSecondary,
    lineHeight: Typography.size.sm * 1.5,
    marginLeft: 30, // checkbox genişliği kadar içerden
  },
  descriptionCompleted: {
    color: Colors.textDisabled,
  },
  bottomRow: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'space-between',
    marginLeft:     30,
  },
  date: {
    fontSize:   Typography.size.xs,
    color:      Colors.textDisabled,
  },
});
