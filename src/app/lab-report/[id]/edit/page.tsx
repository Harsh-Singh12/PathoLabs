'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Patient, Test, TestResult, LabReport } from '@/features/lab-report/types';
import { getReport, updateReport, getTests } from '@/features/lab-report/services';
import { TestSelector, ResultsForm } from '@/features/lab-report/components';
import { formatCurrency, calculateTotalAmount } from '@/features/lab-report/utils';

export default function EditReportPage() {
  const router = useRouter();
  const params = useParams();
  const [report, setReport] = useState<LabReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(2); // Start at step 2 (tests)
  
  const [selectedTests, setSelectedTests] = useState<Test[]>([]);
  const [results, setResults] = useState<TestResult[]>([]);
  const [notes, setNotes] = useState('');
  const [discount, setDiscount] = useState(0);

  useEffect(() => {
    const fetchReport = async () => {
      if (params.id) {
        const data = await getReport(params.id as string);
        if (data) {
          setReport(data);
          
          // Pre-populate existing tests
          const existingTests: Test[] = data.tests.map((t: any) => t.test).filter(Boolean);
          setSelectedTests(existingTests);
          
          // Pre-populate results
          setResults(data.results || []);
          
          // Pre-populate notes and discount
          setNotes(data.notes || '');
          setDiscount(data.discount || 0);
        }
        
        setLoading(false);
      }
    };
    fetchReport();
  }, [params.id]);

  const totalAmount = calculateTotalAmount(selectedTests.map((t) => t.price));
  const discountAmount = totalAmount * (discount / 100);
  const finalAmount = totalAmount - discountAmount;

  // Can proceed if tests are selected
  const canProceedToStep3 = selectedTests.length > 0;
  const canSave = selectedTests.length > 0;

  const handleSave = async () => {
    if (!report || !canSave) return;

    setSaving(true);
    try {
      await updateReport(report.id, {
        selectedTests: selectedTests.map((t) => t.id),
        results,
        notes: notes || undefined,
        discount,
        status: 'pending',
      });
      alert('Report saved successfully!');
      router.push(`/lab-report/${report.id}`);
    } catch (error) {
      console.error('Error saving report:', error);
      alert('Failed to save report');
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

  // If report is completed, show message
  if (report.status === 'completed') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md p-8 bg-white rounded-lg shadow">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Report is Completed</h2>
          <p className="text-gray-600 mb-6">
            This report has been finalized and cannot be edited. You can only print it.
          </p>
          <Link
            href={`/lab-report/${report.id}`}
            className="inline-block px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
          >
            View Report
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                <Link href="/lab-report" className="hover:text-blue-600">Reports</Link>
                <span>/</span>
                <Link href={`/lab-report/${report.id}`} className="hover:text-blue-600">Report #{report.id}</Link>
                <span>/</span>
                <span className="text-gray-700">Edit</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Edit Report #{report.id}</h1>
              <p className="text-sm text-gray-500 mt-1">
                Add more tests or update existing results
              </p>
            </div>
            <Link
              href={`/lab-report/${report.id}`}
              className="inline-flex items-center px-4 py-2 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-100 transition-colors"
            >
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Back to Report
            </Link>
          </div>
        </div>
      </header>

      {/* Progress Steps */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-center mb-8">
          {[
            { num: 1, label: 'Patient' },
            { num: 2, label: 'Tests' },
            { num: 3, label: 'Results' },
          ].map((s) => (
            <React.Fragment key={s.num}>
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-medium ${
                  step >= s.num
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {s.num}
              </div>
              {s.num < 3 && (
                <div
                  className={`w-24 h-1 mx-2 ${
                    step > s.num ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                />
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="flex justify-center gap-4 mb-6 text-sm">
          <span className="text-gray-400 line-through">Patient</span>
          <span className={step >= 2 ? 'text-blue-600 font-medium' : 'text-gray-500'}>
            Add/Edit Tests
          </span>
          <span className={step >= 3 ? 'text-blue-600 font-medium' : 'text-gray-500'}>
            Enter Results
          </span>
        </div>
      </div>

      {/* Form Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white rounded-lg shadow">
          {/* Step 1: Patient Info (Read-only) */}
          <div className="p-6 border-b">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Patient Information</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-500">Name</p>
                <p className="font-medium text-gray-900">{report.patient?.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Phone</p>
                <p className="font-medium text-gray-900">{report.patient?.phone}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Age / Gender</p>
                <p className="font-medium text-gray-900">{report.patient?.age} years / {report.patient?.gender}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Report ID</p>
                <p className="font-medium text-gray-900">{report.id}</p>
              </div>
            </div>
          </div>

          {/* Step 2: Test Selection */}
          {step === 2 && (
            <div className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Step 2: Add or Remove Tests
              </h2>
              <TestSelector
                selectedTests={selectedTests}
                onSelect={setSelectedTests}
              />
              
              {/* Selected Tests Summary */}
              {selectedTests.length > 0 && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg border">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="font-medium text-gray-900">
                      Selected Tests: {selectedTests.length}
                    </h4>
                    <span className="font-semibold text-lg text-blue-600">
                      Total: {formatCurrency(totalAmount)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {selectedTests.map((test) => (
                      <span
                        key={test.id}
                        className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                      >
                        {test.name} - {formatCurrency(test.price)}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="flex justify-between items-center mt-6 pt-4 border-t">
                <button
                  onClick={() => router.push(`/lab-report/${report.id}`)}
                  className="px-6 py-2 text-gray-700 font-medium rounded-lg hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setStep(3)}
                  disabled={!canProceedToStep3}
                  className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Next: Enter Results
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Results */}
          {step === 3 && (
            <div className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Step 3: Enter Test Results
              </h2>

              <ResultsForm
                tests={selectedTests}
                results={results}
                onChange={setResults}
              />

              <div className="mt-6 pt-4 border-t">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Notes */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Notes (Optional)
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={3}
                      placeholder="Add any notes about this report..."
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  {/* Pricing */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-3">Pricing Summary</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Tests ({selectedTests.length})</span>
                        <span className="font-medium">{formatCurrency(totalAmount)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Discount (%)</span>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={discount}
                          onChange={(e) => setDiscount(Number(e.target.value))}
                          className="w-20 px-2 py-1 border border-gray-300 rounded text-right"
                        />
                      </div>
                      {discount > 0 && (
                        <div className="flex justify-between text-green-600">
                          <span>Discount Amount</span>
                          <span>-{formatCurrency(discountAmount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between pt-2 border-t font-semibold text-lg">
                        <span>Final Amount</span>
                        <span className="text-blue-600">{formatCurrency(finalAmount)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center mt-6 pt-4 border-t">
                <button
                  onClick={() => setStep(2)}
                  className="px-6 py-2 text-gray-700 font-medium rounded-lg hover:bg-gray-100"
                >
                  Back
                </button>
                <div className="flex gap-3">
                  <button
                    onClick={() => router.push(`/lab-report/${report.id}`)}
                    disabled={saving}
                    className="px-6 py-2 text-gray-700 font-medium rounded-lg hover:bg-gray-100 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={!canSave || saving}
                    className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center"
                  >
                    {saving ? (
                      <>
                        <div className="animate-spin h-5 w-5 mr-2 border-2 border-white border-t-transparent rounded-full" />
                        Saving...
                      </>
                    ) : (
                      'Save & Update'
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}