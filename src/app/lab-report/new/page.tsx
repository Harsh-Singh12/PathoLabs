'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Patient, Test, TestResult } from '@/features/lab-report/types';
import { createPatient, createReport } from '@/features/lab-report/services';
import { PatientRegistrationForm, TestSelector, ResultsForm } from '@/features/lab-report/components';
import { formatCurrency, calculateTotalAmount } from '@/features/lab-report/utils';

export default function NewReportPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [selectedTests, setSelectedTests] = useState<Test[]>([]);
  const [results, setResults] = useState<TestResult[]>([]);
  const [notes, setNotes] = useState('');
  const [discount, setDiscount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [savingPending, setSavingPending] = useState(false);

  const totalAmount = calculateTotalAmount(selectedTests.map((t) => t.price));
  const discountAmount = totalAmount * (discount / 100);
  const finalAmount = totalAmount - discountAmount;

  // Step 1: Can proceed if patient is registered
  const canProceedToStep2 = patient !== null;
  
  // Step 2: Can proceed if tests are selected
  const canProceedToStep3 = selectedTests.length > 0;
  
  // Can submit if patient and tests are present
  const canSubmit = patient && selectedTests.length > 0;

  const handlePatientRegistered = (registeredPatient: Patient) => {
    setPatient(registeredPatient);
    // Automatically proceed to step 2 after registration
    setStep(2);
  };

  // Save as pending - report created but not printed/finalized
  const handleSavePending = async () => {
    if (!canSubmit) return;

    setSavingPending(true);
    try {
      await createReport({
        patientId: patient!.id,
        selectedTests: selectedTests.map((t) => t.id),
        results,
        notes: notes || undefined,
        discount,
      });
      alert('Report saved as pending!');
      router.push('/lab-report');
    } catch (error) {
      console.error('Error saving pending:', error);
      alert('Failed to save report');
      setSavingPending(false);
    }
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;

    setSubmitting(true);
    try {
      // Create the report with the registered patient
      await createReport({
        patientId: patient!.id,
        selectedTests: selectedTests.map((t) => t.id),
        results,
        notes: notes || undefined,
        discount,
      });
      router.push('/lab-report');
    } catch (error) {
      console.error('Error creating report:', error);
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Create New Report</h1>
              <p className="text-sm text-gray-500 mt-1">
                Register patient and add test details
              </p>
            </div>
            <Link
              href="/lab-report"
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
              Back to Reports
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
          <span className={step >= 1 ? 'text-blue-600 font-medium' : 'text-gray-500'}>
            Register Patient
          </span>
          <span className={step >= 2 ? 'text-blue-600 font-medium' : 'text-gray-500'}>
            Select Tests
          </span>
          <span className={step >= 3 ? 'text-blue-600 font-medium' : 'text-gray-500'}>
            Enter Results
          </span>
        </div>
      </div>

      {/* Form Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white rounded-lg shadow">
          {/* Step 1: Patient Registration */}
          {step === 1 && (
            <div className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Step 1: Register Patient
              </h2>
              <PatientRegistrationForm
                onSuccess={handlePatientRegistered}
                onCancel={() => router.push('/lab-report')}
              />
            </div>
          )}

          {/* Step 2: Test Selection */}
          {step === 2 && (
            <div className="p-6">
              <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-800">
                  <strong>Patient Registered:</strong> {patient?.name} (ID: {patient?.id})
                </p>
              </div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Step 2: Select Tests
              </h2>
              <TestSelector
                selectedTests={selectedTests}
                onSelect={setSelectedTests}
              />
              
              {/* Selected Tests Summary & Actions */}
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
                  onClick={() => setStep(1)}
                  className="px-6 py-2 text-gray-700 font-medium rounded-lg hover:bg-gray-100"
                >
                  Back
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

          {/* Step 3: Results & Submit */}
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
                    onClick={handleSavePending}
                    disabled={!canSubmit || savingPending}
                    className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                  >
                    {savingPending ? (
                      <>
                        <div className="animate-spin h-4 w-4 mr-2 border-2 border-gray-500 border-t-transparent rounded-full" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                        </svg>
                        Save as Pending
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={!canSubmit || submitting}
                    className="px-6 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center"
                  >
                    {submitting ? (
                      <>
                        <div className="animate-spin h-5 w-5 mr-2 border-2 border-white border-t-transparent rounded-full" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Create & Print
                      </>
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