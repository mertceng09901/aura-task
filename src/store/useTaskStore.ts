// src/store/useTaskStore.ts

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task, Priority } from '../types';
import { generateId } from '../utils/taskUtils';

// ─────────────────────────────────────────────
// STORE TİPLERİ
// ─────────────────────────────────────────────
interface TaskState {
  tasks: Task[];

  /** Yeni görev ekle */
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'isCompleted'>) => void;

  /** Görev alanlarını güncelle (kısmi güncelleme destekli) */
  updateTask: (id: string, updatedFields: Partial<Omit<Task, 'id' | 'createdAt'>>) => void;

  /** Görevi kalıcı olarak sil */
  deleteTask: (id: string) => void;

  /** Tamamlandı / tamamlanmadı durumunu değiştir */
  toggleTaskStatus: (id: string) => void;
}

// ─────────────────────────────────────────────
// ZUSTAND STORE
// AsyncStorage ile kalıcı depolama sağlanır.
// ─────────────────────────────────────────────
export const useTaskStore = create<TaskState>()(
  persist(
    (set) => ({
      tasks: [],

      addTask: (taskInfo) =>
        set((state) => ({
          tasks: [
            {
              ...taskInfo,
              id:          generateId(),
              isCompleted: false,
              createdAt:   Date.now(),
            },
            ...state.tasks, // Yeni görevler listenin başına eklenir
          ],
        })),

      updateTask: (id, updatedFields) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? { ...task, ...updatedFields }
              : task
          ),
        })),

      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        })),

      toggleTaskStatus: (id) =>
        set((state) => ({
          tasks: state.tasks.map((task) => {
            if (task.id !== id) return task;

            const isCompleted = !task.isCompleted;
            return {
              ...task,
              isCompleted,
              // Tamamlanma anını kaydet; tamamlanmadı yapılırsa sıfırla
              completedAt: isCompleted ? Date.now() : undefined,
            };
          }),
        })),
    }),
    {
      name:    'aura-task-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);