'use client';

import React from 'react';
import { LabReport } from '../types';
import { formatDate, formatCurrency } from '../utils';
import { StatusBadge } from './StatusBadge';

interface ReportTableProps {
  reports: LabReport[];
  onRowClick?: (report: LabReport) => void;
  loading?: boolean;
}

export function ReportTable({ reports, onRowClick, loading = false }: ReportTableProps) {
  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (reports.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        No reports found
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
              Report ID
            </th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
              Patient
            </th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
              Tests
            </th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
              Amount
            </th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
              Status
            </th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
              Date
            </th>
          </tr>
        </thead>
        <tbody>
          {reports.map((report) => (
            <tr
              key={report.id}
              onClick={() => onRowClick?.(report)}
              className={`border-b border-gray-100 hover:bg-gray-50 ${
                onRowClick ? 'cursor-pointer' : ''
              }`}
            >
              <td className="py-3 px-4">
                <span className="font-medium text-gray-900">{report.id}</span>
              </td>
              <td className="py-3 px-4">
                <div>
                  <p className="font-medium text-gray-900">
                    {report.patient?.name || 'Unknown'}
                  </p>
                  <p className="text-sm text-gray-500">{report.patient?.phone}</p>
                </div>
              </td>
              <td className="py-3 px-4">
                <div className="flex flex-wrap gap-1">
                  {report.tests.slice(0, 2).map((test) => (
                    <span
                      key={test.testId}
                      className="inline-block px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded"
                    >
                      {test.test?.code || test.testId}
                    </span>
                  ))}
                  {report.tests.length > 2 && (
                    <span className="inline-block px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">
                      +{report.tests.length - 2}
                    </span>
                  )}
                </div>
              </td>
              <td className="py-3 px-4">
                <div>
                  {report.discount ? (
                    <div>
                      <span className="text-sm text-gray-400 line-through">
                        {formatCurrency(report.totalAmount)}
                      </span>
                      <p className="font-medium text-gray-900">
                        {formatCurrency(report.finalAmount)}
                      </p>
                    </div>
                  ) : (
                    <span className="font-medium text-gray-900">
                      {formatCurrency(report.finalAmount)}
                    </span>
                  )}
                </div>
              </td>
              <td className="py-3 px-4">
                <StatusBadge status={report.status} size="sm" />
              </td>
              <td className="py-3 px-4">
                <div>
                  <p className="text-sm text-gray-900">{formatDate(report.createdAt)}</p>
                  {report.completedAt && (
                    <p className="text-xs text-gray-500">
                      Completed: {formatDate(report.completedAt)}
                    </p>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}