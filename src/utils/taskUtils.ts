// src/utils/taskUtils.ts

import { Task, Priority, PriorityMeta } from '../types';
import { Colors } from '../constants/theme';

// ─────────────────────────────────────────────
// ÖNCELİK META BİLGİSİ
// ─────────────────────────────────────────────
export const PRIORITY_MAP: Record<Priority, PriorityMeta> = {
  high: {
    label:   'Yüksek',
    color:   Colors.priorityHigh,
    bgColor: Colors.priorityHighBg,
  },
  medium: {
    label:   'Orta',
    color:   Colors.priorityMedium,
    bgColor: Colors.priorityMediumBg,
  },
  low: {
    label:   'Düşük',
    color:   Colors.priorityLow,
    bgColor: Colors.priorityLowBg,
  },
};

// ─────────────────────────────────────────────
// GÖREV SIRALAMA
// Öncelik sırası: high > medium > low
// Aynı öncelikte: en yeni önce
// ─────────────────────────────────────────────
const PRIORITY_ORDER: Record<Priority, number> = {
  high:   0,
  medium: 1,
  low:    2,
};

export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const priorityDiff = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
    if (priorityDiff !== 0) return priorityDiff;
    return b.createdAt - a.createdAt;
  });
}

// ─────────────────────────────────────────────
// AKTİF / TAMAMLANAN AYIRIMI
// ─────────────────────────────────────────────
export function partitionTasks(tasks: Task[]): {
  active: Task[];
  completed: Task[];
} {
  const active: Task[] = [];
  const completed: Task[] = [];

  for (const task of tasks) {
    if (task.isCompleted) {
      completed.push(task);
    } else {
      active.push(task);
    }
  }

  return {
    active: sortTasks(active),
    // Tamamlananlar: en son tamamlanan önce
    completed: completed.sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0)),
  };
}

// ─────────────────────────────────────────────
// TARİH FORMATLAMA
// ─────────────────────────────────────────────
export function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();

  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1)  return 'Az önce';
  if (diffMins < 60) return `${diffMins} dakika önce`;
  if (diffHours < 24) return `${diffHours} saat önce`;
  if (diffDays === 1) return 'Dün';
  if (diffDays < 7)  return `${diffDays} gün önce`;

  return date.toLocaleDateString('tr-TR', {
    day:   'numeric',
    month: 'short',
  });
}

// ─────────────────────────────────────────────
// BENZERSİZ ID ÜRETİMİ
// ─────────────────────────────────────────────
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
