'use client';

import React, { useState, useEffect } from 'react';
import { Test } from '../types';
import { getTests } from '../services';
import { formatCurrency } from '../utils';

interface TestSelectorProps {
  selectedTests: Test[];
  onSelect: (tests: Test[]) => void;
  disabled?: boolean;
}

export function TestSelector({
  selectedTests,
  onSelect,
  disabled = false,
}: TestSelectorProps) {
  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');

  useEffect(() => {
    const fetchTests = async () => {
      setLoading(true);
      try {
        const allTests = await getTests();
        setTests(allTests);
      } catch (error) {
        console.error('Error fetching tests:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTests();
  }, []);

  const categories = Array.from(new Set(tests.map(t => t.category)));

  const filteredTests = tests.filter((test) => {
    const matchesSearch =
      test.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      test.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !categoryFilter || test.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleToggleTest = (test: Test) => {
    const isSelected = selectedTests.some((t) => t.id === test.id);
    if (isSelected) {
      onSelect(selectedTests.filter((t) => t.id !== test.id));
    } else {
      onSelect([...selectedTests, test]);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Search Tests
          </label>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name or code..."
            disabled={disabled}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
          />
        </div>
        <div className="sm:w-48">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category
          </label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            disabled={disabled}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredTests.map((test) => {
            const isSelected = selectedTests.some((t) => t.id === test.id);
            return (
              <button
                key={test.id}
                type="button"
                onClick={() => handleToggleTest(test)}
                disabled={disabled}
                className={`p-4 border rounded-lg text-left transition-all ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-gray-900">{test.name}</p>
                    <p className="text-sm text-gray-500">{test.code}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">{formatCurrency(test.price)}</p>
                    <span className="inline-block px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded mt-1">
                      {test.category}
                    </span>
                  </div>
                </div>
                {test.description && (
                  <p className="text-sm text-gray-500 mt-2">{test.description}</p>
                )}
                <p className="text-xs text-gray-400 mt-2">
                  {test.parameters.length} parameters • {test.turnaroundTime || 'N/A'}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {selectedTests.length > 0 && (
        <div className="border-t pt-4 mt-4">
          <h4 className="font-medium text-gray-900 mb-2">
            Selected Tests ({selectedTests.length})
          </h4>
          <div className="flex flex-wrap gap-2">
            {selectedTests.map((test) => (
              <span
                key={test.id}
                className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
              >
                {test.name}
                {!disabled && (
                  <button
                    type="button"
                    onClick={() => handleToggleTest(test)}
                    className="hover:text-blue-900"
                  >
                    ×
                  </button>
                )}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}