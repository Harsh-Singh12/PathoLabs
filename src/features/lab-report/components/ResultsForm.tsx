'use client';

import React, { useState, useEffect } from 'react';
import { Test, TestResult, TestParameter } from '../types';
import { checkAbnormalValue } from '../utils';

interface ResultsFormProps {
  tests: Test[];
  results: TestResult[];
  onChange: (results: TestResult[]) => void;
  disabled?: boolean;
}

export function ResultsForm({
  tests,
  results,
  onChange,
  disabled = false,
}: ResultsFormProps) {
  const [expandedTests, setExpandedTests] = useState<string[]>([]);

  const allParameters = tests.flatMap((test) =>
    test.parameters.map((param) => ({ ...param, testName: test.name, testCode: test.code }))
  );

  useEffect(() => {
    // Auto-expand first test if not expanded
    if (tests.length > 0 && expandedTests.length === 0) {
      setExpandedTests([tests[0].id]);
    }
  }, [tests]);

  const toggleTest = (testId: string) => {
    setExpandedTests((prev) =>
      prev.includes(testId) ? prev.filter((id) => id !== testId) : [...prev, testId]
    );
  };

  const getResultValue = (parameterId: string): string => {
    const result = results.find((r) => r.parameterId === parameterId);
    return result ? String(result.value) : '';
  };

  const handleValueChange = (param: TestParameter & { testName: string; testCode: string }, value: string) => {
    const newResults = [...results];
    const existingIndex = newResults.findIndex((r) => r.parameterId === param.id);
    
    const numericValue = param.type === 'numeric' ? parseFloat(value) : value;
    const isAbnormal = param.type === 'numeric' && !isNaN(numericValue)
      ? checkAbnormalValue(numericValue, param)
      : undefined;

    if (existingIndex >= 0) {
      newResults[existingIndex] = {
        ...newResults[existingIndex],
        value: numericValue,
        isAbnormal,
      };
    } else {
      newResults.push({
        parameterId: param.id,
        value: numericValue,
        isAbnormal,
      });
    }

    onChange(newResults);
  };

  if (tests.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        Please select tests first to enter results
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-gray-900">Test Results</h3>
        <div className="text-sm text-gray-500">
          {results.length} / {allParameters.length} parameters entered
        </div>
      </div>

      {tests.map((test) => (
        <div key={test.id} className="border border-gray-200 rounded-lg overflow-hidden">
          <button
            type="button"
            onClick={() => toggleTest(test.id)}
            className="w-full px-4 py-3 bg-gray-50 flex justify-between items-center hover:bg-gray-100"
          >
            <div className="flex items-center gap-3">
              <span className="font-medium text-gray-900">{test.name}</span>
              <span className="text-sm text-gray-500">({test.code})</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">
                {test.parameters.length} parameters
              </span>
              <svg
                className={`w-5 h-5 text-gray-400 transition-transform ${
                  expandedTests.includes(test.id) ? 'rotate-180' : ''
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </button>

          {expandedTests.includes(test.id) && (
            <div className="p-4 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-2 px-3 text-sm font-medium text-gray-600">
                        Parameter
                      </th>
                      <th className="text-left py-2 px-3 text-sm font-medium text-gray-600">
                        Result
                      </th>
                      <th className="text-left py-2 px-3 text-sm font-medium text-gray-600">
                        Unit
                      </th>
                      <th className="text-left py-2 px-3 text-sm font-medium text-gray-600">
                        Normal Range
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                      {test.parameters.map((param) => {
                      const value = getResultValue(param.id);
                      const numericValue = parseFloat(value);
                      const isAbnormal =
                        param.type === 'numeric' &&
                        value &&
                        !isNaN(numericValue)
                          ? checkAbnormalValue(numericValue, param)
                          : false;

                      return (
                        <tr key={param.id} className="border-b border-gray-100">
                          <td className="py-2 px-3">
                            <span className="text-sm font-medium text-gray-900">
                              {param.name}
                            </span>
                          </td>
                          <td className="py-2 px-3">
                            {param.type === 'text' ? (
                              <select
                                value={value}
                                onChange={(e) =>
                                  handleValueChange(
                                    { ...param, testName: test.name, testCode: test.code },
                                    e.target.value
                                  )
                                }
                                disabled={disabled}
                                className={`px-3 py-1 border rounded text-sm ${
                                  isAbnormal
                                    ? 'border-red-300 bg-red-50'
                                    : 'border-gray-300'
                                }`}
                              >
                                <option value="">Select</option>
                                <option value="Normal">Normal</option>
                                <option value="Abnormal">Abnormal</option>
                                <option value="Negative">Negative</option>
                                <option value="Positive">Positive</option>
                              </select>
                            ) : (
                              <input
                                type="text"
                                value={value}
                                onChange={(e) =>
                                  handleValueChange(
                                    { ...param, testName: test.name, testCode: test.code },
                                    e.target.value
                                  )
                                }
                                disabled={disabled}
                                placeholder="Enter value"
                                className={`w-32 px-3 py-1 border rounded text-sm ${
                                  isAbnormal
                                    ? 'border-red-300 bg-red-50 focus:ring-red-500'
                                    : 'border-gray-300 focus:ring-blue-500'
                                }`}
                              />
                            )}
                          </td>
                          <td className="py-2 px-3 text-sm text-gray-600">
                            {param.unit}
                          </td>
                          <td className="py-2 px-3 text-sm text-gray-500">
                            {param.normalRange || '-'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ))}

      {results.some((r) => r.isAbnormal) && (
        <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            <strong>Note:</strong> Some results are outside the normal range. Please review and add notes if needed.
          </p>
        </div>
      )}
    </div>
  );
}