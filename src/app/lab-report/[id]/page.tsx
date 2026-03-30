'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { LabReport } from '@/features/lab-report/types';
import { getReport, updateReport, finalizeReport } from '@/features/lab-report/services';
import { StatusBadge, ResultsForm } from '@/features/lab-report/components';
import { formatDate, formatCurrency, getGenderLabel } from '@/features/lab-report/utils';

export default function ReportDetailPage() {
  const params = useParams();
  const [report, setReport] = useState<LabReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchReport = async () => {
      if (params.id) {
        const data = await getReport(params.id as string);
        setReport(data);
        setLoading(false);
      }
    };
    fetchReport();
  }, [params.id]);

  const handleSaveResults = async () => {
    if (!report) return;
    setSaving(true);
    try {
      await updateReport(report.id, {
        results: report.results,
        status: 'pending',
      });
      alert('Results saved successfully!');
    } catch (error) {
      console.error('Error saving results:', error);
      alert('Failed to save results');
    } finally {
      setSaving(false);
    }
  };

  const handleFinalize = async () => {
    if (!report) return;
    if (!confirm('Are you sure you want to finalize this report? This action cannot be undone.')) {
      return;
    }
    setSaving(true);
    try {
      const updated = await finalizeReport(report.id);
      if (updated) {
        setReport(updated);
        alert('Report finalized successfully!');
      }
    } catch (error) {
      console.error('Error finalizing report:', error);
      alert('Failed to finalize report');
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSaveDraft = async () => {
    if (!report) return;
    setSaving(true);
    try {
      await updateReport(report.id, {
        status: 'draft',
        results: report.results,
      });
      alert('Report saved as draft!');
    } catch (error) {
      console.error('Error saving draft:', error);
      alert('Failed to save draft');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900">Report not found</h2>
          <Link href="/lab-report" className="text-blue-600 hover:underline mt-2 block">
            Back to Reports
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm print:hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <Link
                href="/lab-report"
                className="p-2 text-gray-500 hover:text-gray-700"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Report #{report.id}</h1>
                <p className="text-sm text-gray-500">Created on {formatDate(report.createdAt)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge status={report.status} size="lg" />
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Action Buttons */}
        <div className="bg-white rounded-lg shadow mb-6 p-4 flex flex-wrap justify-between items-center gap-4 print:hidden">
          <div className="flex gap-2">
            {report.status !== 'completed' && (
              <>
                <button
                  onClick={handleSaveDraft}
                  disabled={saving}
                  className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 disabled:opacity-50 flex items-center"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                  </svg>
                  Save Draft
                </button>
                <button
                  onClick={handleSaveResults}
                  disabled={saving}
                  className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 disabled:opacity-50 flex items-center"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                  </svg>
                  Save
                </button>
              </>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 flex items-center"
            >
              <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              Print Report
            </button>
            {report.status !== 'completed' && (
              <button
                onClick={handleFinalize}
                disabled={saving}
                className="px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center"
              >
                <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Finalize & Print
              </button>
            )}
          </div>
        </div>

        {/* Report Content (for printing) */}
        <div ref={printRef} className="bg-white rounded-lg shadow p-8">
          {/* Lab Header */}
          <div className="text-center mb-8 border-b pb-4">
            <h1 className="text-2xl font-bold text-gray-900">PATHOLABS DIAGNOSTIC CENTER</h1>
            <p className="text-gray-600">123 Medical Lane, Health City, HC 123456</p>
            <p className="text-gray-600">Phone: +91 9876543210 | Email: info@patholabs.com</p>
          </div>

          {/* Report Info */}
          <div className="mb-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-500">Report ID</p>
                <p className="font-bold text-lg">{report.id}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Date</p>
                <p className="font-medium">{formatDate(report.createdAt)}</p>
              </div>
            </div>
          </div>

          {/* Patient Info */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-3">Patient Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Name</p>
                <p className="font-medium">{report.patient?.name || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Phone</p>
                <p className="font-medium">{report.patient?.phone || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Age / Gender</p>
                <p className="font-medium">
                  {report.patient?.age || 'N/A'} years / {getGenderLabel(report.patient?.gender || 'other')}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium">{report.patient?.email || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Tests */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-3">Tests Performed</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {report.tests.map((testItem) => (
                <div
                  key={testItem.testId}
                  className="p-3 border border-gray-200 rounded-lg"
                >
                  <p className="font-medium text-gray-900">
                    {testItem.test?.name || 'Unknown Test'}
                  </p>
                  <p className="text-sm text-gray-500">{testItem.test?.code}</p>
                  <p className="font-semibold text-blue-600 mt-1">
                    {formatCurrency(testItem.price)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Results */}
          {report.tests.length > 0 && report.results.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-3">Test Results</h3>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="text-left py-2 px-3 text-sm font-medium text-gray-600 border">Parameter</th>
                      <th className="text-left py-2 px-3 text-sm font-medium text-gray-600 border">Result</th>
                      <th className="text-left py-2 px-3 text-sm font-medium text-gray-600 border">Unit</th>
                      <th className="text-left py-2 px-3 text-sm font-medium text-gray-600 border">Normal Range</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.results.map((result, index) => {
                      // Find parameter info from tests
                      let paramName = result.parameterId;
                      let unit = '';
                      let normalRange = '';
                      let isAbnormal = result.isAbnormal;
                      
                      for (const testItem of report.tests) {
                        if (testItem.test?.parameters) {
                          const param = testItem.test.parameters.find(p => p.id === result.parameterId);
                          if (param) {
                            paramName = param.name;
                            unit = param.unit;
                            normalRange = param.normalRange;
                            break;
                          }
                        }
                      }
                      
                      return (
                        <tr key={index} className={isAbnormal ? 'bg-red-50' : ''}>
                          <td className="py-2 px-3 text-sm border">{paramName}</td>
                          <td className={`py-2 px-3 text-sm font-medium border ${isAbnormal ? 'text-red-600' : ''}`}>
                            {String(result.value)}
                            {isAbnormal && ' *'}
                          </td>
                          <td className="py-2 px-3 text-sm text-gray-600 border">{unit}</td>
                          <td className="py-2 px-3 text-sm text-gray-600 border">{normalRange || '-'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {report.results.some(r => r.isAbnormal) && (
                <p className="text-xs text-red-600 mt-2">* indicates abnormal value</p>
              )}
            </div>
          )}

          {/* Payment Info */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-3">Payment Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Amount</span>
                <span className="font-medium">{formatCurrency(report.totalAmount)}</span>
              </div>
              {report.discount ? (
                <div className="flex justify-between text-green-600">
                  <span>Discount ({report.discount}%)</span>
                  <span>-{formatCurrency(report.totalAmount - report.finalAmount)}</span>
                </div>
              ) : null}
              <div className="flex justify-between pt-2 border-t font-bold text-lg">
                <span>Final Amount</span>
                <span className="text-blue-600">{formatCurrency(report.finalAmount)}</span>
              </div>
            </div>
          </div>

          {/* Notes */}
          {report.notes && (
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">Notes</h3>
              <p className="text-gray-600">{report.notes}</p>
            </div>
          )}

          {/* Footer */}
          <div className="mt-8 pt-4 border-t text-center">
            <p className="text-sm text-gray-500">This report is generated electronically and is valid without signature.</p>
            <p className="text-xs text-gray-400 mt-2">PathoLabs Diagnostic Center - Report #{report.id}</p>
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body { background: white; }
          .print\\:hidden { display: none !important; }
          .bg-white { box-shadow: none; }
        }
      `}</style>
    </div>
  );
}