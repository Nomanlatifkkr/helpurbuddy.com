// types/reports.ts
export interface DonationReport {
  id: string;
  date: string;
  donorName: string;
  donorEmail: string;
  amount: number;
  currency: string;
  status: 'completed' | 'pending' | 'failed' | 'refunded';
  paymentMethod: string;
  campaign: string;
  country: string;
  taxReceipt: boolean;
}

export interface DonationSummary {
  totalDonations: number;
  totalAmount: number;
  averageDonation: number;
  successfulDonations: number;
  pendingDonations: number;
  failedDonations: number;
  refundedAmount: number;
  monthlyGrowth: number;
}

export interface DonationTrend {
  period: string;
  donations: number;
  amount: number;
  average: number;
}

export interface CampaignPerformance {
  campaign: string;
  donations: number;
  amount: number;
  target: number;
  progress: number;
}

export interface DonorSegment {
  segment: string;
  count: number;
  totalAmount: number;
  averageAmount: number;
}

export interface TimeRange {
  label: string;
  value: string;
  startDate: Date;
  endDate: Date;
}
// types/reports.ts (simplified version)
export interface DonationReport {
  id: string;
  date: string;
  donorName: string;
  donorEmail: string;
  amount: number;
  currency: string;
  status: 'completed' | 'pending' | 'failed' | 'refunded';
  paymentMethod: string;
  campaign: string;
  country: string;
  taxReceipt: boolean;
}

export interface DonationSummary {
  totalDonations: number;
  totalAmount: number;
  averageDonation: number;
  successfulDonations: number;
  pendingDonations: number;
  failedDonations: number;
  refundedAmount: number;
  monthlyGrowth: number;
}

export interface DonationTrend {
  period: string;
  donations: number;
  amount: number;
  average: number;
}

export interface CampaignPerformance {
  campaign: string;
  donations: number;
  amount: number;
  target: number;
  progress: number;
}