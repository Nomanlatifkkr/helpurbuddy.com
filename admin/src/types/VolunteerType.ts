export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'user' | 'volunteer' | 'admin';
  isVerified: boolean;
  createdAt?: string;
}

export interface Volunteer {
  _id: string;
  user: User | string;
  gender: 'Male' | 'Female' | 'Other';
  dob: string;
  age?: number;
  bloodGroup?: 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-';
  address: {
    street: string;
    city: string;
    state?: string;
    pincode?: string;
  };
  isBloodDonor: boolean;
  volunteerType: 'Medical' | 'Field Work' | 'Fund Raising' | 'Administration';
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  rejectionReason?: string;
  approvedBy?: User | string;
  approvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface VolunteerStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  cancelled: number;
  byType: {
    medical: number;
    fieldWork: number;
    fundRaising: number;
    administration: number;
  };
  bloodDonors: number;
  byGender: {
    male: number;
    female: number;
    other: number;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  total: number;
  page: number;
  pages: number;
}

export interface FilterParams {
  page?: number;
  limit?: number;
  status?: string;
  volunteerType?: string;
  city?: string;
  isBloodDonor?: boolean;
  search?: string;
}