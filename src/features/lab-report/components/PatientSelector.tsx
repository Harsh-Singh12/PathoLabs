'use client';

import React, { useState, useEffect } from 'react';
import { Patient } from '../types';
import { searchPatientsAPI } from '../services';
import { getGenderLabel } from '../utils';

interface PatientSelectorProps {
  selectedPatient: Patient | null;
  onSelect: (patient: Patient) => void;
  disabled?: boolean;
}

export function PatientSelector({
  selectedPatient,
  onSelect,
  disabled = false,
}: PatientSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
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
    <div className="relative">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Select Patient
      </label>
      
      {selectedPatient ? (
        <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
          <div className="flex justify-between items-start">
            <div>
              <p className="font-semibold text-gray-900">{selectedPatient.name}</p>
              <p className="text-sm text-gray-600">
                {getGenderLabel(selectedPatient.gender)}, {selectedPatient.age} years
              </p>
              <p className="text-sm text-gray-600">{selectedPatient.phone}</p>
              {selectedPatient.email && (
                <p className="text-sm text-gray-500">{selectedPatient.email}</p>
              )}
            </div>
            {!disabled && (
              <button
                type="button"
                onClick={() => onSelect(null as unknown as Patient)}
                className="text-red-600 hover:text-red-800 text-sm"
              >
                Change
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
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
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
            {loading && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <div className="animate-spin h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full" />
              </div>
            )}
          </div>

          {isOpen && patients.length > 0 && (
            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-auto">
              {patients.map((patient) => (
                <button
                  key={patient.id}
                  type="button"
                  onClick={() => handleSelect(patient)}
                  className="w-full px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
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
            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg p-4 text-center text-gray-500">
              No patients found
            </div>
          )}
        </>
      )}
    </div>
  );
}