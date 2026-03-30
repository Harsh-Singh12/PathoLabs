'use client';

import React from 'react';
import { LabReport } from '../types';
import { formatDate, formatCurrency } from '../utils';
import { StatusBadge } from './StatusBadge';

interface ReportCardProps {
  report: LabReport;
  onClick?: () => void;
}

export function ReportCard({ report, onClick }: ReportCardProps) {
  return (
    <div
      onClick={onClick}
      className={`bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex justify-between items-start mb-3">
        <div>
          <h4 className="font-semibold text-gray-900">
            {report.patient?.name || 'Unknown Patient'}
          </h4>
          <p className="text-sm text-gray-500">
            ID: {report.id} • {formatDate(report.createdAt)}
          </p>
        </div>
        <StatusBadge status={report.status} size="sm" />
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap gap-1">
          {report.tests.map((test) => (
            <span
              key={test.testId}
              className="inline-block px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded"
            >
              {test.test?.name || test.testId}
            </span>
          ))}
        </div>

        <div className="flex justify-between items-center pt-2 border-t border-gray-100">
          <div className="text-sm">
            <span className="text-gray-500">Tests:</span>{' '}
            <span className="font-medium text-gray-700">{report.tests.length}</span>
          </div>
          <div className="text-right">
            {report.discount ? (
              <div>
                <span className="text-sm text-gray-500 line-through">
                  {formatCurrency(report.totalAmount)}
                </span>
                <span className="ml-2 font-semibold text-gray-900">
                  {formatCurrency(report.finalAmount)}
                </span>
              </div>
            ) : (
              <span className="font-semibold text-gray-900">
                {formatCurrency(report.finalAmount)}
              </span>
            )}
          </div>
        </div>

        {report.notes && (
          <p className="text-xs text-gray-500 italic pt-1">{report.notes}</p>
        )}
      </div>
    </div>
  );
}