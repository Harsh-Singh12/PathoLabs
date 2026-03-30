// Sample Patients Data
import { Patient } from '../types';

export const samplePatients: Patient[] = [
  {
    id: 'P001',
    name: 'Rajesh Kumar',
    age: 45,
    gender: 'male',
    phone: '+91 9876543210',
    email: 'rajesh.kumar@email.com',
    address: '123, MG Road, New Delhi',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: 'P002',
    name: 'Priya Sharma',
    age: 32,
    gender: 'female',
    phone: '+91 9876543211',
    email: 'priya.sharma@email.com',
    address: '45, Nehru Street, Mumbai',
    createdAt: new Date('2024-02-20'),
    updatedAt: new Date('2024-02-20'),
  },
  {
    id: 'P003',
    name: 'Amit Singh',
    age: 28,
    gender: 'male',
    phone: '+91 9876543212',
    email: 'amit.singh@email.com',
    address: '78, Park Avenue, Bangalore',
    createdAt: new Date('2024-03-10'),
    updatedAt: new Date('2024-03-10'),
  },
  {
    id: 'P004',
    name: 'Sneha Patel',
    age: 35,
    gender: 'female',
    phone: '+91 9876543213',
    email: 'sneha.patel@email.com',
    address: '12, Green Park, Chennai',
    createdAt: new Date('2024-04-05'),
    updatedAt: new Date('2024-04-05'),
  },
  {
    id: 'P005',
    name: 'Vikram Reddy',
    age: 52,
    gender: 'male',
    phone: '+91 9876543214',
    email: 'vikram.reddy@email.com',
    address: '56, Lake View, Hyderabad',
    createdAt: new Date('2024-05-12'),
    updatedAt: new Date('2024-05-12'),
  },
];

export function getPatientById(id: string): Patient | undefined {
  return samplePatients.find(p => p.id === id);
}

export function searchPatients(query: string): Patient[] {
  const lowerQuery = query.toLowerCase();
  return samplePatients.filter(
    p =>
      p.name.toLowerCase().includes(lowerQuery) ||
      p.phone.includes(query) ||
      p.email?.toLowerCase().includes(lowerQuery)
  );
}