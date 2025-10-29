import { format, formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';

// Format file size
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Б';
  const k = 1024;
  const sizes = ['Б', 'КБ', 'МБ', 'ГБ', 'ТБ'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

// Format duration in seconds to HH:MM:SS
export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  return [hours, minutes, secs]
    .map(v => v.toString().padStart(2, '0'))
    .join(':');
}

// Format date with locale
export function formatDate(date: string | Date, formatStr: string = 'dd.MM.yyyy HH:mm'): string {
  return format(new Date(date), formatStr, { locale: ru });
}

// Format relative time
export function formatRelativeTime(date: string | Date): string {
  return formatDistanceToNow(new Date(date), { 
    addSuffix: true, 
    locale: ru 
  });
}

// Format percentage
export function formatPercentage(value: number): string {
  return `${Math.round(value)}%`;
}

// Get severity color class
export function getSeverityColor(severity: string): string {
  const colors = {
    critical: 'text-red-600 bg-red-50 border-red-200',
    high: 'text-orange-600 bg-orange-50 border-orange-200',
    medium: 'text-amber-600 bg-amber-50 border-amber-200',
    low: 'text-blue-600 bg-blue-50 border-blue-200',
  };
  return colors[severity as keyof typeof colors] || colors.low;
}

// Get status color class
export function getStatusColor(status: string): string {
  const colors = {
    online: 'text-green-600 bg-green-50',
    offline: 'text-red-600 bg-red-50',
    idle: 'text-amber-600 bg-amber-50',
  };
  return colors[status as keyof typeof colors] || colors.offline;
}

// Get category color class
export function getCategoryColor(category: string): string {
  const colors = {
    productive: 'text-green-600 bg-green-50',
    unproductive: 'text-red-600 bg-red-50',
    neutral: 'text-gray-600 bg-gray-50',
    communication: 'text-blue-600 bg-blue-50',
    system: 'text-gray-600 bg-gray-50',
  };
  return colors[category as keyof typeof colors] || colors.neutral;
}
