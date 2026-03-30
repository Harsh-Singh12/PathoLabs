// Sample Lab Reports Data
import { LabReport } from '../types';
import { samplePatients } from './patients';
import { sampleTests } from './tests';

export const sampleReports: LabReport[] = [
  {
    id: 'R001',
    patientId: 'P001',
    patient: samplePatients[0],
    tests: [
      { testId: 'T001', test: sampleTests[0], price: 450 },
      { testId: 'T002', test: sampleTests[1], price: 650 },
    ],
    results: [
      { parameterId: 'P001-HB', value: 14.5, isAbnormal: false },
      { parameterId: 'P001-WBC', value: 7500, isAbnormal: false },
      { parameterId: 'P001-RBC', value: 4.8, isAbnormal: false },
      { parameterId: 'P001-PLT', value: 250000, isAbnormal: false },
      { parameterId: 'P001-HCT', value: 42, isAbnormal: false },
      { parameterId: 'P002-SGOT', value: 32, isAbnormal: false },
      { parameterId: 'P002-SGPT', value: 28, isAbnormal: false },
      { parameterId: 'P002-ALP', value: 95, isAbnormal: false },
      { parameterId: 'P002-BILT', value: 0.8, isAbnormal: false },
      { parameterId: 'P002-ALB', value: 4.5, isAbnormal: false },
      { parameterId: 'P002-TP', value: 7.2, isAbnormal: false },
    ],
    status: 'completed',
    totalAmount: 1100,
    finalAmount: 1100,
    createdAt: new Date('2024-06-15'),
    updatedAt: new Date('2024-06-15'),
    completedAt: new Date('2024-06-15'),
    createdBy: 'Admin',
  },
  {
    id: 'R002',
    patientId: 'P002',
    patient: samplePatients[1],
    tests: [
      { testId: 'T003', test: sampleTests[2], price: 550 },
      { testId: 'T006', test: sampleTests[5], price: 200 },
    ],
    results: [
      { parameterId: 'P003-CHOL', value: 210, isAbnormal: true },
      { parameterId: 'P003-HDL', value: 48, isAbnormal: false },
      { parameterId: 'P003-LDL', value: 135, isAbnormal: true },
      { parameterId: 'P003-TG', value: 180, isAbnormal: true },
      { parameterId: 'P003-VLDL', value: 36, isAbnormal: true },
      { parameterId: 'P006-GLU', value: 92, isAbnormal: false },
    ],
    status: 'completed',
    totalAmount: 750,
    finalAmount: 700,
    notes: '10% discount applied',
    createdAt: new Date('2024-06-18'),
    updatedAt: new Date('2024-06-18'),
    completedAt: new Date('2024-06-18'),
    createdBy: 'Admin',
  },
  {
    id: 'R003',
    patientId: 'P003',
    patient: samplePatients[2],
    tests: [
      { testId: 'T005', test: sampleTests[4], price: 800 },
    ],
    results: [
      { parameterId: 'P005-T3', value: 145, isAbnormal: false },
      { parameterId: 'P005-T4', value: 8.5, isAbnormal: false },
      { parameterId: 'P005-TSH', value: 2.5, isAbnormal: false },
    ],
    status: 'pending',
    totalAmount: 800,
    finalAmount: 800,
    createdAt: new Date('2024-06-20'),
    updatedAt: new Date('2024-06-20'),
    createdBy: 'Admin',
  },
  {
    id: 'R004',
    patientId: 'P004',
    patient: samplePatients[3],
    tests: [
      { testId: 'T002', test: sampleTests[1], price: 650 },
      { testId: 'T004', test: sampleTests[3], price: 500 },
      { testId: 'T006', test: sampleTests[5], price: 200 },
    ],
    results: [],
    status: 'draft',
    totalAmount: 1350,
    finalAmount: 1350,
    notes: 'Pending patient fasting confirmation',
    createdAt: new Date('2024-06-22'),
    updatedAt: new Date('2024-06-22'),
    createdBy: 'Admin',
  },
  {
    id: 'R005',
    patientId: 'P005',
    patient: samplePatients[4],
    tests: [
      { testId: 'T007', test: sampleTests[6], price: 450 },
      { testId: 'T008', test: sampleTests[7], price: 250 },
    ],
    results: [
      { parameterId: 'P007-HBA1C', value: 6.2, isAbnormal: true },
      { parameterId: 'P008-COLOR', value: 'Pale Yellow', isAbnormal: false },
      { parameterId: 'P008-APP', value: 'Clear', isAbnormal: false },
      { parameterId: 'P008-SPGR', value: 1.015, isAbnormal: false },
      { parameterId: 'P008-PH', value: 6.5, isAbnormal: false },
      { parameterId: 'P008-PRO', value: 'Negative', isAbnormal: false },
      { parameterId: 'P008-GLU', value: 'Negative', isAbnormal: false },
      { parameterId: 'P008-KET', value: 'Negative', isAbnormal: false },
    ],
    status: 'completed',
    totalAmount: 700,
    finalAmount: 700,
    createdAt: new Date('2024-06-25'),
    updatedAt: new Date('2024-06-25'),
    completedAt: new Date('2024-06-25'),
    createdBy: 'Admin',
  },
];

export function getReportById(id: string): LabReport | undefined {
  return sampleReports.find(r => r.id === id);
}

export function getReportsByPatientId(patientId: string): LabReport[] {
  return sampleReports.filter(r => r.patientId === patientId);
}

export function getReportsByStatus(status: LabReport['status']): LabReport[] {
  return sampleReports.filter(r => r.status === status);
}