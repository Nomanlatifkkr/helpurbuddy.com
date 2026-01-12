// types/dashboard.ts
export interface Donation {
  id: string;
  donorName: string;
  email: string;
  amount: number;
  date: string;
  status: 'Completed' | 'Pending' | 'Failed';
  paymentMethod: string;
}

export interface DashboardStats {
  totalDonations: number;
  totalAmount: number;
  monthlyGrowth: number;
  activeDonors: number;
}

export interface MonthlyData {
  month: string;
  donations: number;
  amount: number;
}