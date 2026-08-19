// src/types/index.ts

/**
 * Görev öncelik seviyeleri.
 * Sıralama ve görsel renk kodlaması için kullanılır.
 */
export type Priority = 'low' | 'medium' | 'high';

/**
 * Uygulamanın temel veri modeli.
 */
export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  isCompleted: boolean;
  /** Unix timestamp (ms) — görev oluşturulma zamanı */
  createdAt: number;
  /** Unix timestamp (ms) — görev tamamlanma zamanı (opsiyonel) */
  completedAt?: number;
}

/**
 * Öncelik seviyesi meta-bilgisi (label, renk vs.)
 */
export interface PriorityMeta {
  label: string;
  color: string;
  bgColor: string;
}
