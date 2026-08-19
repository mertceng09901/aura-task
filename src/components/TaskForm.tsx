// src/components/TaskForm.tsx

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { Task, Priority } from '../types';
import { PRIORITY_MAP } from '../utils/taskUtils';
import {
  Colors,
  Typography,
  Spacing,
  Radius,
  Shadow,
  Duration,
} from '../constants/theme';

// ─── Öncelik seçenekleri (sıralanmış) ───
const PRIORITIES: Priority[] = ['high', 'medium', 'low'];

interface TaskFormProps {
  visible:     boolean;
  editingTask: Task | null;   // null → yeni görev, Task → düzenleme
  onClose:     () => void;
  onSave:      (data: {
    title:       string;
    description: string;
    priority:    Priority;
  }) => void;
}

export const TaskForm: React.FC<TaskFormProps> = ({
  visible,
  editingTask,
  onClose,
  onSave,
}) => {
  const [title,       setTitle]       = useState('');
  const [description, setDescription] = useState('');
  const [priority,    setPriority]    = useState<Priority>('medium');
  const [titleError,  setTitleError]  = useState('');

  const slideAnim    = useRef(new Animated.Value(600)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const titleRef     = useRef<TextInput>(null);

  // ─── Modal açıkken formu doldur ───
  useEffect(() => {
    if (visible) {
      // Formu sıfırla veya düzenleme verisini yükle
      if (editingTask) {
        setTitle(editingTask.title);
        setDescription(editingTask.description ?? '');
        setPriority(editingTask.priority);
      } else {
        setTitle('');
        setDescription('');
        setPriority('medium');
      }
      setTitleError('');

      // Açılış animasyonu
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue:         0,
          tension:         70,
          friction:        12,
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue:         1,
          duration:        Duration.normal,
          useNativeDriver: true,
        }),
      ]).start(() => {
        // Klavyeyi otomatik aç
        setTimeout(() => titleRef.current?.focus(), 100);
      });
    } else {
      // Kapanış animasyonu
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue:         600,
          duration:        Duration.normal,
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue:         0,
          duration:        Duration.normal,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, editingTask]);

  // ─── Validasyon + Kaydet ───
  const handleSave = useCallback(() => {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setTitleError('Görev başlığı boş bırakılamaz');
      titleRef.current?.focus();
      return;
    }
    if (trimmedTitle.length > 120) {
      setTitleError('Başlık en fazla 120 karakter olabilir');
      return;
    }

    onSave({
      title:       trimmedTitle,
      description: description.trim(),
      priority,
    });
    Keyboard.dismiss();
  }, [title, description, priority, onSave]);

  const handleClose = useCallback(() => {
    Keyboard.dismiss();
    onClose();
  }, [onClose]);

  const isEditing = !!editingTask;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* ─── Backdrop ─── */}
        <TouchableWithoutFeedback onPress={handleClose}>
          <Animated.View
            style={[
              styles.backdrop,
              { opacity: backdropAnim },
            ]}
          />
        </TouchableWithoutFeedback>

        {/* ─── Modal panel ─── */}
        <Animated.View
          style={[
            styles.panel,
            { transform: [{ translateY: slideAnim }] },
          ]}
        >
          {/* Handle çubuğu */}
          <View style={styles.handle} />

          {/* Başlık */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>
              {isEditing ? 'Görevi Düzenle' : 'Yeni Görev'}
            </Text>
            <TouchableOpacity
              onPress={handleClose}
              style={styles.closeButton}
              accessibilityLabel="Kapat"
            >
              <Text style={styles.closeIcon}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            {/* ─── Başlık alanı ─── */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Başlık *</Text>
              <TextInput
                ref={titleRef}
                style={[styles.input, titleError ? styles.inputError : null]}
                placeholder="Görev başlığını girin..."
                placeholderTextColor={Colors.textDisabled}
                value={title}
                onChangeText={(t) => { setTitle(t); setTitleError(''); }}
                maxLength={120}
                returnKeyType="next"
                accessibilityLabel="Görev başlığı"
              />
              {titleError ? (
                <Text style={styles.errorText}>{titleError}</Text>
              ) : null}
            </View>

            {/* ─── Açıklama alanı ─── */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Açıklama</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Opsiyonel bir açıklama ekleyin..."
                placeholderTextColor={Colors.textDisabled}
                value={description}
                onChangeText={setDescription}
                maxLength={500}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                returnKeyType="done"
                accessibilityLabel="Görev açıklaması"
              />
            </View>

            {/* ─── Öncelik seçici ─── */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Öncelik</Text>
              <View style={styles.priorityRow}>
                {PRIORITIES.map((p) => {
                  const meta      = PRIORITY_MAP[p];
                  const isSelected = priority === p;

                  return (
                    <TouchableOpacity
                      key={p}
                      style={[
                        styles.priorityOption,
                        isSelected && {
                          backgroundColor: meta.bgColor,
                          borderColor:     meta.color,
                        },
                        !isSelected && styles.priorityOptionInactive,
                      ]}
                      onPress={() => setPriority(p)}
                      accessibilityLabel={`${meta.label} öncelik`}
                      accessibilityState={{ selected: isSelected }}
                    >
                      <View
                        style={[
                          styles.priorityDot,
                          { backgroundColor: meta.color },
                          !isSelected && { opacity: 0.4 },
                        ]}
                      />
                      <Text
                        style={[
                          styles.priorityLabel,
                          { color: isSelected ? meta.color : Colors.textDisabled },
                          isSelected && { fontWeight: Typography.weight.semibold },
                        ]}
                      >
                        {meta.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* ─── Kaydet butonu ─── */}
            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSave}
              activeOpacity={0.85}
              accessibilityLabel={isEditing ? 'Değişiklikleri kaydet' : 'Görevi oluştur'}
              accessibilityRole="button"
            >
              <Text style={styles.saveButtonText}>
                {isEditing ? '✓  Değişiklikleri Kaydet' : '+  Görevi Oluştur'}
              </Text>
            </TouchableOpacity>

            {/* Klavye boşluğu */}
            <View style={{ height: Spacing.xl }} />
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex:           1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.overlay,
  },
  panel: {
    backgroundColor: Colors.surfaceElevated,
    borderTopLeftRadius:  Radius.xl,
    borderTopRightRadius: Radius.xl,
    paddingHorizontal: Spacing.lg,
    paddingBottom:     Spacing.xxl,
    maxHeight:         '90%',
    ...Shadow.lg,
  },
  handle: {
    width:           40,
    height:          4,
    borderRadius:    Radius.full,
    backgroundColor: Colors.border,
    alignSelf:       'center',
    marginTop:       Spacing.sm,
    marginBottom:    Spacing.md,
  },
  header: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'space-between',
    marginBottom:   Spacing.lg,
  },
  headerTitle: {
    fontSize:   Typography.size.xl,
    fontWeight: Typography.weight.bold,
    color:      Colors.textPrimary,
  },
  closeButton: {
    width:          36,
    height:         36,
    borderRadius:   Radius.full,
    backgroundColor: Colors.border,
    alignItems:     'center',
    justifyContent: 'center',
  },
  closeIcon: {
    fontSize:   14,
    color:      Colors.textSecondary,
    fontWeight: Typography.weight.bold,
  },

  // ─── Form alanları ───
  fieldGroup: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize:     Typography.size.sm,
    fontWeight:   Typography.weight.semibold,
    color:        Colors.textSecondary,
    marginBottom: Spacing.sm,
    letterSpacing: 0.3,
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth:     1.5,
    borderColor:     Colors.border,
    borderRadius:    Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical:   Spacing.md,
    fontSize:        Typography.size.base,
    color:           Colors.textPrimary,
  },
  inputError: {
    borderColor: Colors.danger,
  },
  textArea: {
    height:    120,
    paddingTop: Spacing.md,
  },
  errorText: {
    fontSize:  Typography.size.xs,
    color:     Colors.danger,
    marginTop: Spacing.xs,
  },

  // ─── Öncelik seçici ───
  priorityRow: {
    flexDirection: 'row',
    gap:           Spacing.sm,
  },
  priorityOption: {
    flex:           1,
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'center',
    gap:            Spacing.xs,
    paddingVertical: Spacing.sm + 2,
    borderRadius:   Radius.md,
    borderWidth:    1.5,
  },
  priorityOptionInactive: {
    backgroundColor: Colors.surface,
    borderColor:     Colors.border,
  },
  priorityDot: {
    width:        8,
    height:       8,
    borderRadius: Radius.full,
  },
  priorityLabel: {
    fontSize: Typography.size.sm,
  },

  // ─── Kaydet butonu ───
  saveButton: {
    backgroundColor: Colors.accent,
    borderRadius:    Radius.md,
    paddingVertical: Spacing.md + 2,
    alignItems:      'center',
    marginTop:       Spacing.sm,
    ...Shadow.lg,
  },
  saveButtonText: {
    fontSize:   Typography.size.md,
    fontWeight: Typography.weight.bold,
    color:      Colors.white,
    letterSpacing: 0.3,
  },
});
