'use client';

import React from 'react';
import { getStatusColor, getStatusLabel } from '../utils';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md' | 'lg';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
    lg: 'px-3 py-1.5 text-base',
  };

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full ${getStatusColor(
        status
      )} ${sizeClasses[size]}`}
    >
      {getStatusLabel(status)}
    </span>
  );
}