'use client';

export interface ModalUser {
  id?: number;
  user_id?: string;
  emp_id?: string;
  name?: string;
  email?: string;
  role?: string;
  designation?: string;
  department?: string;
  avatar_img?: string | null;
  avatar_color?: string;
  avatar_initials?: string;
}

export interface NotificationItem {
  id?: number;
  title: string;
  message: string;
  type?: string;
  time_ago?: string;
  is_read?: boolean;
}

export type ProjectCounts = Record<string, number>;

export function callWin(fn: string, ...args: unknown[]): unknown {
  if (typeof window === 'undefined') return undefined;
  const f = (window as unknown as Record<string, unknown>)[fn];
  if (typeof f === 'function') {
    return (f as (...a: unknown[]) => unknown)(...args);
  }
  return undefined;
}

export function getWinProp<T = unknown>(prop: string): T | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as Record<string, unknown>)[prop] as T | undefined;
}
