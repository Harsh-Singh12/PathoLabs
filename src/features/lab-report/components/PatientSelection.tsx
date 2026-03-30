'use client';

import React, { useState } from 'react';
import { Patient } from '../types';
import { searchPatientsAPI } from '../services';
import { getGenderLabel } from '../utils';

interface PatientSelectionProps {
  selectedPatient: Patient | null;
  onSelect: (patient: Patient) => void;
  onNewPatient: () => void;
  disabled?: boolean;
}

export function PatientSelection({
  selectedPatient,
  onSelect,
  onNewPatient,
  disabled = false,
}: PatientSelectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    const searchPatients = async () => {
      setLoading(true);
      try {
        const results = await searchPatientsAPI(searchQuery);
        setPatients(results);
      } catch (error) {
        console.error('Error searching patients:', error);
      } finally {
        setLoading(false);
      }
    };

    const debounceTimer = setTimeout(() => {
      searchPatients();
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchQuery]);

  const handleSelect = (patient: Patient) => {
    onSelect(patient);
    setIsOpen(false);
    setSearchQuery('');
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium text-gray-900">Select Existing Patient</h3>
        <button
          type="button"
          onClick={onNewPatient}
          className="px-4 py-2 text-blue-600 font-medium rounded-lg hover:bg-blue-50"
        >
          + Register New Patient
        </button>
      </div>
      
      <div className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search patient by name, phone, or email..."
          disabled={disabled}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed text-lg"
        />
        {loading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="animate-spin h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full" />
          </div>
        )}
      </div>

      {isOpen && patients.length > 0 && (
        <div className="border border-gray-200 rounded-lg max-h-64 overflow-auto">
          {patients.map((patient) => (
            <button
              key={patient.id}
              type="button"
              onClick={() => handleSelect(patient)}
              className="w-full px-4 py-3 text-left hover:bg-blue-50 border-b border-gray-100 last:border-b-0 transition-colors"
            >
              <p className="font-medium text-gray-900">{patient.name}</p>
              <p className="text-sm text-gray-600">
                {getGenderLabel(patient.gender)}, {patient.age} yrs • {patient.phone}
              </p>
            </button>
          ))}
        </div>
      )}

      {isOpen && searchQuery && patients.length === 0 && !loading && (
        <div className="border border-gray-200 rounded-lg p-4 text-center text-gray-500">
          No patients found matching "{searchQuery}"
        </div>
      )}

      {selectedPatient && (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-800 font-medium">Selected Patient:</p>
          <p className="text-lg font-semibold text-gray-900">{selectedPatient.name}</p>
          <p className="text-sm text-gray-600">
            {getGenderLabel(selectedPatient.gender)}, {selectedPatient.age} years • {selectedPatient.phone}
          </p>
        </div>
      )}
    </div>
  );
}