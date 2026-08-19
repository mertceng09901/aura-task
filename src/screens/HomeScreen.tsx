// src/screens/HomeScreen.tsx

import React, {
  useState,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  RefreshControl,
  Platform,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTaskStore }   from '../store/useTaskStore';
import { Task, Priority } from '../types';
import { partitionTasks } from '../utils/taskUtils';
import { TaskCard }       from '../components/TaskCard';
import { TaskForm }       from '../components/TaskForm';
import { SectionHeader }  from '../components/SectionHeader';
import { EmptyState }     from '../components/EmptyState';
import {
  Colors,
  Typography,
  Spacing,
  Radius,
  Shadow,
  Duration,
} from '../constants/theme';

export const HomeScreen: React.FC = () => {
  const { tasks, addTask, updateTask, deleteTask, toggleTaskStatus } = useTaskStore();

  // ─── UI State ───
  const [formVisible,       setFormVisible]       = useState(false);
  const [editingTask,       setEditingTask]        = useState<Task | null>(null);
  const [completedExpanded, setCompletedExpanded] = useState(true);
  const [refreshing,        setRefreshing]         = useState(false);

  // ─── Animasyonlar ───
  const fabAnim    = useRef(new Animated.Value(1)).current;
  const headerAnim = useRef(new Animated.Value(0)).current;

  // ─── Görevleri grupla ───
  const { active, completed } = useMemo(
    () => partitionTasks(tasks),
    [tasks]
  );

  // ─── Scroll header efekti ───
  const handleScroll = (event: any) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    Animated.timing(headerAnim, {
      toValue:         Math.min(offsetY / 50, 1),
      duration:        0,
      useNativeDriver: false,
    }).start();
  };

  // ─── Pull-to-refresh ───
  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    // Görevler reaktif olduğu için sadece kısa bir gecikme yeterli
    setTimeout(() => setRefreshing(false), 600);
  }, []);

  // ─── FAB dokunma efekti ───
  const handleFabPressIn  = () =>
    Animated.spring(fabAnim, { toValue: 0.9, useNativeDriver: true }).start();
  const handleFabPressOut = () =>
    Animated.spring(fabAnim, { toValue: 1, tension: 200, useNativeDriver: true }).start();

  // ─── Form aç / kapat ───
  const openCreateForm = useCallback(() => {
    setEditingTask(null);
    setFormVisible(true);
  }, []);

  const openEditForm = useCallback((task: Task) => {
    setEditingTask(task);
    setFormVisible(true);
  }, []);

  const handleFormClose = useCallback(() => {
    setFormVisible(false);
    setEditingTask(null);
  }, []);

  // ─── Kaydet (oluştur / güncelle) ───
  const handleSave = useCallback(
    (data: { title: string; description: string; priority: Priority }) => {
      if (editingTask) {
        updateTask(editingTask.id, {
          title:       data.title,
          description: data.description,
          priority:    data.priority,
        });
      } else {
        addTask({
          title:       data.title,
          description: data.description,
          priority:    data.priority,
        });
      }
      setFormVisible(false);
      setEditingTask(null);
    },
    [editingTask, addTask, updateTask]
  );

  // ─── İstatistik hesapla ───
  const totalCount    = tasks.length;
  const doneCount     = completed.length;
  const progressRatio = totalCount > 0 ? doneCount / totalCount : 0;

  const headerBorder = headerAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: ['transparent', Colors.border],
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={Colors.background}
      />

      {/* ════════════════════════════════════
          HEADER
      ════════════════════════════════════ */}
      <Animated.View style={[styles.header, { borderBottomColor: headerBorder }]}>
        <View>
          <Text style={styles.headerEyebrow}>Merhaba 👋</Text>
          <Text style={styles.headerTitle}>AURA Task</Text>
        </View>

        {/* Tamamlanma oranı */}
        {totalCount > 0 && (
          <View style={styles.progressContainer}>
            <Text style={styles.progressLabel}>
              {doneCount}/{totalCount}
            </Text>
            <View style={styles.progressBar}>
              <Animated.View
                style={[
                  styles.progressFill,
                  { width: `${progressRatio * 100}%` as any },
                ]}
              />
            </View>
          </View>
        )}
      </Animated.View>

      {/* ════════════════════════════════════
          GÖREV LİSTESİ
      ════════════════════════════════════ */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.accent}
            colors={[Colors.accent]}
          />
        }
      >
        {/* ── Aktif Görevler ── */}
        <SectionHeader
          title="Aktif Görevler"
          count={active.length}
        />

        {active.length === 0 ? (
          <EmptyState type="active" />
        ) : (
          active.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggle={toggleTaskStatus}
              onEdit={openEditForm}
              onDelete={deleteTask}
            />
          ))
        )}

        {/* ── Tamamlanan Görevler ── */}
        {completed.length > 0 && (
          <>
            <SectionHeader
              title="Tamamlananlar"
              count={completed.length}
              isCollapsible
              isCollapsed={!completedExpanded}
              onToggle={() => setCompletedExpanded((prev) => !prev)}
            />

            {completedExpanded &&
              completed.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggle={toggleTaskStatus}
                  onEdit={openEditForm}
                  onDelete={deleteTask}
                />
              ))}
          </>
        )}

        {/* Alt padding */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* ════════════════════════════════════
          FAB — Yeni Görev Ekle
      ════════════════════════════════════ */}
      <Animated.View
        style={[
          styles.fabWrapper,
          { transform: [{ scale: fabAnim }] },
        ]}
      >
        <TouchableOpacity
          style={styles.fab}
          onPress={openCreateForm}
          onPressIn={handleFabPressIn}
          onPressOut={handleFabPressOut}
          activeOpacity={1}
          accessibilityLabel="Yeni görev ekle"
          accessibilityRole="button"
        >
          <Text style={styles.fabIcon}>+</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* ════════════════════════════════════
          GÖREV FORMU (MODAL)
      ════════════════════════════════════ */}
      <TaskForm
        visible={formVisible}
        editingTask={editingTask}
        onClose={handleFormClose}
        onSave={handleSave}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex:            1,
    backgroundColor: Colors.background,
  },

  // ─── Header ───
  header: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical:   Spacing.md,
    borderBottomWidth: 1,
  },
  headerEyebrow: {
    fontSize:   Typography.size.sm,
    color:      Colors.textSecondary,
    marginBottom: 2,
  },
  headerTitle: {
    fontSize:     Typography.size.xxl,
    fontWeight:   Typography.weight.extrabold,
    color:        Colors.textPrimary,
    letterSpacing: -0.5,
  },

  // ─── İlerleme çubuğu ───
  progressContainer: {
    alignItems: 'flex-end',
    gap:        Spacing.xs,
  },
  progressLabel: {
    fontSize:   Typography.size.sm,
    fontWeight: Typography.weight.semibold,
    color:      Colors.accentLight,
  },
  progressBar: {
    width:           80,
    height:          6,
    backgroundColor: Colors.border,
    borderRadius:    Radius.full,
    overflow:        'hidden',
  },
  progressFill: {
    height:          '100%',
    backgroundColor: Colors.accent,
    borderRadius:    Radius.full,
  },

  // ─── Liste ───
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },

  // ─── FAB ───
  fabWrapper: {
    position: 'absolute',
    bottom:   Platform.OS === 'ios' ? 40 : 28,
    right:    Spacing.xl,
  },
  fab: {
    width:           60,
    height:          60,
    borderRadius:    Radius.full,
    backgroundColor: Colors.accent,
    alignItems:      'center',
    justifyContent:  'center',
    ...Shadow.lg,
  },
  fabIcon: {
    fontSize:   32,
    color:      Colors.white,
    lineHeight: 36,
    fontWeight: Typography.weight.regular,
  },
});
