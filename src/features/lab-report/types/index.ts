// Lab Report Feature - Type Definitions

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  phone: string;
  email?: string;
  address?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TestParameter {
  id: string;
  name: string;
  unit: string;
  normalRange: string;
  type: 'numeric' | 'text' | 'boolean';
  minValue?: number;
  maxValue?: number;
}

export interface Test {
  id: string;
  name: string;
  code: string;
  category: string;
  price: number;
  parameters: TestParameter[];
  description?: string;
  turnaroundTime?: string;
}

export interface TestResult {
  parameterId: string;
  value: string | number | boolean;
  isAbnormal?: boolean;
  notes?: string;
}

export type ReportStatus = 'pending' | 'completed';

export interface LabReport {
  id: string;
  patientId: string;
  patient?: Patient;
  tests: SelectedTest[];
  results: TestResult[];
  status: ReportStatus;
  totalAmount: number;
  discount?: number;
  finalAmount: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  createdBy?: string;
}

export interface SelectedTest {
  testId: string;
  test?: Test;
  price: number;
}

export interface ReportSearchFilters {
  patientName?: string;
  status?: LabReport['status'];
  dateFrom?: Date;
  dateTo?: Date;
  minAmount?: number;
  maxAmount?: number;
}

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Form types
export interface CreateReportForm {
  patientId: string;
  selectedTests: string[];
  results: TestResult[];
  notes?: string;
  discount?: number;
}

export interface UpdateReportForm extends Partial<CreateReportForm> {
  status?: LabReport['status'];
  discount?: number;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}