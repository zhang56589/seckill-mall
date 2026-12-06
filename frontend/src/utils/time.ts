import type { ActivityStatus } from '../types';

export function pad(n: number) {
  return String(n).padStart(2, '0');
}

/** 把 MySQL DATETIME 当本地时间解析 */
export function parseDbTime(s: string) {
  return new Date(s.replace(' ', 'T'));
}

export function formatRemain(ms: number) {
  if (ms <= 0) return '00:00:00';
  const sec = Math.floor(ms / 1000);
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

export const statusLabel: Record<ActivityStatus, string> = {
  upcoming: '未开始',
  ongoing: '进行中',
  ended: '已结束',
};

export const statusTag: Record<ActivityStatus, 'info' | 'success' | 'danger'> = {
  upcoming: 'info',
  ongoing: 'success',
  ended: 'danger',
};
