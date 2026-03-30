// Lab Report Services (Mock API Layer)

import {
  Patient,
  Test,
  LabReport,
  TestResult,
  CreateReportForm,
  UpdateReportForm,
  ReportSearchFilters,
  PaginatedResponse,
  PaginationParams,
} from '../types';
import {
  samplePatients,
  sampleTests,
  sampleReports,
  getPatientById,
  getTestById,
  getReportById,
  searchPatients,
  searchTests,
} from '../sample-data';
import { generateId, calculateTotalAmount, applyDiscount } from '../utils';

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// In-memory storage (simulating database)
let reports = [...sampleReports];
let patients = [...samplePatients];

// ============ Patient Services ============

export async function getPatients(): Promise<Patient[]> {
  await delay(300);
  return patients;
}

export async function getPatient(id: string): Promise<Patient | null> {
  await delay(200);
  const patient = patients.find(p => p.id === id);
  return patient || null;
}

export async function searchPatientsAPI(query: string): Promise<Patient[]> {
  await delay(200);
  if (!query) return patients;
  const lowerQuery = query.toLowerCase();
  return patients.filter(
    p =>
      p.name.toLowerCase().includes(lowerQuery) ||
      p.phone.includes(query) ||
      p.email?.toLowerCase().includes(lowerQuery)
  );
}

export async function createPatient(
  data: Omit<Patient, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Patient> {
  await delay(400);
  const newPatient: Patient = {
    ...data,
    id: generateId('P'),
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  patients.push(newPatient);
  return newPatient;
}

export async function updatePatient(
  id: string,
  data: Partial<Patient>
): Promise<Patient | null> {
  await delay(400);
  const index = patients.findIndex(p => p.id === id);
  if (index === -1) return null;
  
  patients[index] = {
    ...patients[index],
    ...data,
    updatedAt: new Date(),
  };
  return patients[index];
}

// ============ Test Services ============

export async function getTests(): Promise<Test[]> {
  await delay(300);
  return sampleTests;
}

export async function getTest(id: string): Promise<Test | null> {
  await delay(200);
  const test = sampleTests.find(t => t.id === id);
  return test || null;
}

export async function searchTestsAPI(query: string): Promise<Test[]> {
  await delay(200);
  if (!query) return sampleTests;
  return searchTests(query);
}

export async function getTestsByCategory(category: string): Promise<Test[]> {
  await delay(200);
  return sampleTests.filter(t => t.category === category);
}

// ============ Report Services ============

export async function getReports(
  filters?: ReportSearchFilters,
  pagination?: PaginationParams
): Promise<PaginatedResponse<LabReport>> {
  await delay(400);
  
  let filteredReports = [...reports];
  
  // Apply filters
  if (filters) {
    if (filters.patientName) {
      const lowerName = filters.patientName.toLowerCase();
      filteredReports = filteredReports.filter(
        r => r.patient?.name.toLowerCase().includes(lowerName)
      );
    }
    if (filters.status) {
      filteredReports = filteredReports.filter(r => r.status === filters.status);
    }
    if (filters.dateFrom) {
      filteredReports = filteredReports.filter(
        r => new Date(r.createdAt) >= filters.dateFrom!
      );
    }
    if (filters.dateTo) {
      filteredReports = filteredReports.filter(
        r => new Date(r.createdAt) <= filters.dateTo!
      );
    }
    if (filters.minAmount) {
      filteredReports = filteredReports.filter(
        r => r.finalAmount >= filters.minAmount!
      );
    }
    if (filters.maxAmount) {
      filteredReports = filteredReports.filter(
        r => r.finalAmount <= filters.maxAmount!
      );
    }
  }
  
  // Sort by date descending
  filteredReports.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  
  // Apply pagination
  const page = pagination?.page || 1;
  const limit = pagination?.limit || 10;
  const total = filteredReports.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const paginatedData = filteredReports.slice(start, start + limit);
  
  return {
    data: paginatedData,
    total,
    page,
    limit,
    totalPages,
  };
}

export async function getReport(id: string): Promise<LabReport | null> {
  await delay(300);
  const report = reports.find(r => r.id === id);
  return report || null;
}

export async function getReportsByPatient(
  patientId: string
): Promise<LabReport[]> {
  await delay(300);
  return reports.filter(r => r.patientId === patientId);
}

export async function createReport(
  data: CreateReportForm
): Promise<LabReport> {
  await delay(500);
  
  // Get patient and tests details
  const patient = patients.find(p => p.id === data.patientId);
  const selectedTests = data.selectedTests.map(testId => {
    const test = sampleTests.find(t => t.id === testId);
    return {
      testId,
      test,
      price: test?.price || 0,
    };
  });
  
  const totalAmount = calculateTotalAmount(selectedTests.map(t => t.price));
  const discount = data.discount || 0;
  const finalAmount = applyDiscount(totalAmount, discount);
  
  const newReport: LabReport = {
    id: generateId('R'),
    patientId: data.patientId,
    patient,
    tests: selectedTests,
    results: data.results || [],
    status: 'draft',
    totalAmount,
    discount,
    finalAmount,
    notes: data.notes,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  reports.push(newReport);
  return newReport;
}

export async function updateReport(
  id: string,
  data: UpdateReportForm
): Promise<LabReport | null> {
  await delay(400);
  
  const index = reports.findIndex(r => r.id === id);
  if (index === -1) return null;
  
  const currentReport = reports[index];
  
  // If updating selected tests, recalculate amounts
  if (data.selectedTests) {
    const selectedTests = data.selectedTests.map(testId => {
      const test = sampleTests.find(t => t.id === testId);
      return {
        testId,
        test,
        price: test?.price || 0,
      };
    });
    
    const totalAmount = calculateTotalAmount(selectedTests.map(t => t.price));
    const discount = data.discount !== undefined ? data.discount : currentReport.discount || 0;
    const finalAmount = applyDiscount(totalAmount, discount);
    
    reports[index] = {
      ...currentReport,
      tests: selectedTests,
      totalAmount,
      discount,
      finalAmount,
      results: data.results || currentReport.results,
      notes: data.notes !== undefined ? data.notes : currentReport.notes,
      status: data.status || currentReport.status,
      updatedAt: new Date(),
    };
  } else {
    // Update only specific fields
    const totalAmount = currentReport.totalAmount;
    const discount = data.discount !== undefined ? data.discount : currentReport.discount || 0;
    const finalAmount = applyDiscount(totalAmount, discount);
    
    reports[index] = {
      ...currentReport,
      ...data,
      discount,
      finalAmount,
      updatedAt: new Date(),
    };
  }
  
  // If status is changing to completed, set completedAt
  if (data.status === 'completed' && currentReport.status !== 'completed') {
    reports[index].completedAt = new Date();
  }
  
  return reports[index];
}

export async function updateReportResults(
  id: string,
  results: TestResult[]
): Promise<LabReport | null> {
  await delay(400);
  
  const index = reports.findIndex(r => r.id === id);
  if (index === -1) return null;
  
  reports[index] = {
    ...reports[index],
    results,
    updatedAt: new Date(),
  };
  
  return reports[index];
}

export async function finalizeReport(
  id: string
): Promise<LabReport | null> {
  await delay(500);
  
  const index = reports.findIndex(r => r.id === id);
  if (index === -1) return null;
  
  reports[index] = {
    ...reports[index],
    status: 'completed',
    completedAt: new Date(),
    updatedAt: new Date(),
  };
  
  return reports[index];
}

export async function deleteReport(id: string): Promise<boolean> {
  await delay(300);
  
  const index = reports.findIndex(r => r.id === id);
  if (index === -1) return false;
  
  reports.splice(index, 1);
  return true;
}

// ============ Statistics Services ============

export async function getReportStats(): Promise<{
  total: number;
  completed: number;
  pending: number;
  draft: number;
  totalRevenue: number;
}> {
  await delay(300);
  
  const total = reports.length;
  const completed = reports.filter(r => r.status === 'completed').length;
  const pending = reports.filter(r => r.status === 'pending').length;
  const draft = reports.filter(r => r.status === 'draft').length;
  const totalRevenue = reports
    .filter(r => r.status === 'completed')
    .reduce((sum, r) => sum + r.finalAmount, 0);
  
  return { total, completed, pending, draft, totalRevenue };
}

// ============ Dashboard Services ============

export async function getRecentReports(limit: number = 5): Promise<LabReport[]> {
  await delay(300);
  
  return [...reports]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
}

export async function getPendingReports(): Promise<LabReport[]> {
  await delay(300);
  return reports.filter(r => r.status === 'pending');
}