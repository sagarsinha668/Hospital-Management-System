// Centralized shared enums and interfaces for models

export type UserRole = 'admin' | 'doctor' | 'receptionist' | 'pharmacist' | 'manager';

// Roles whose dashboards a manager can fully operate
export const CLINICAL_ROLES: UserRole[] = ['doctor', 'receptionist', 'pharmacist'];

export type Sex = 'male' | 'female' | 'other';

export type AppointmentMode = 'online' | 'offline';
export type AppointmentStatus = 'booked' | 'cancelled' | 'checked_in';

export type VisitStatus = 'waiting' | 'done';



