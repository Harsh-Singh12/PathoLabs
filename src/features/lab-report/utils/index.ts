// Lab Report Utility Functions

import { TestResult, TestParameter } from '../types';

/**
 * Format date for display
 */
export function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Format date with time
 */
export function formatDateTime(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Format currency in Indian Rupees
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Calculate discount percentage
 */
export function calculateDiscount(total: number, discount: number): number {
  return (discount / total) * 100;
}

/**
 * Check if a test result is abnormal based on normal range
 */
export function checkAbnormalValue(
  value: number,
  parameter: TestParameter
): boolean {
  if (parameter.type !== 'numeric') {
    return false;
  }

  // Handle ranges like "<100", ">5", "5-35"
  const normalRange = parameter.normalRange;
  
  if (normalRange.startsWith('<')) {
    const maxValue = parseFloat(normalRange.slice(1));
    return value >= maxValue;
  }
  
  if (normalRange.startsWith('>')) {
    const minValue = parseFloat(normalRange.slice(1));
    return value <= minValue;
  }

  // Handle range like "5-35"
  const [min, max] = normalRange.split('-').map(v => parseFloat(v.trim()));
  return value < min || value > max;
}

/**
 * Generate unique ID
 */
export function generateId(prefix: string = ''): string {
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substring(2, 8);
  return prefix ? `${prefix}_${timestamp}${randomStr}` : `${timestamp}${randomStr}`;
}

/**
 * Calculate total amount from selected tests
 */
export function calculateTotalAmount(prices: number[]): number {
  return prices.reduce((sum, price) => sum + price, 0);
}

/**
 * Apply discount to total amount
 */
export function applyDiscount(total: number, discountPercent: number): number {
  return total - (total * discountPercent / 100);
}

/**
 * Validate test result value based on parameter type
 */
export function validateResultValue(
  value: string | number | boolean,
  parameter: TestParameter
): { valid: boolean; message?: string } {
  if (parameter.type === 'numeric') {
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(numValue)) {
      return { valid: false, message: 'Please enter a valid number' };
    }
    return { valid: true };
  }
  return { valid: true };
}

/**
 * Get status color for display
 */
export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-800',
    pending: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
  };
  return colors[status] || colors.draft;
}

/**
 * Get status label for display
 */
export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    draft: 'Draft',
    pending: 'Pending',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };
  return labels[status] || status;
}

/**
 * Get gender label for display
 */
export function getGenderLabel(gender: string): string {
  const labels: Record<string, string> = {
    male: 'Male',
    female: 'Female',
    other: 'Other',
  };
  return labels[gender] || gender;
}

/**
 * Sort reports by date
 */
export function sortReportsByDate<T extends { createdAt: Date }>(
  items: T[],
  order: 'asc' | 'desc' = 'desc'
): T[] {
  return [...items].sort((a, b) => {
    const dateA = new Date(a.createdAt).getTime();
    const dateB = new Date(b.createdAt).getTime();
    return order === 'asc' ? dateA - dateB : dateB - dateA;
  });
}

/**
 * Filter reports by date range
 */
export function filterByDateRange<T extends { createdAt: Date }>(
  items: T[],
  startDate?: Date,
  endDate?: Date
): T[] {
  return items.filter(item => {
    const itemDate = new Date(item.createdAt);
    if (startDate && itemDate < startDate) return false;
    if (endDate && itemDate > endDate) return false;
    return true;
  });
}

/**
 * Debounce function for search
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Deep clone object
 */
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Check if all required parameters have results
 */
export function areAllResultsEntered(
  requiredParams: string[],
  results: TestResult[]
): boolean {
  const resultParamIds = results.map(r => r.parameterId);
  return requiredParams.every(paramId => resultParamIds.includes(paramId));
}