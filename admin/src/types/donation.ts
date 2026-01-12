// types/donation.ts
export interface Donation {
  id: string;
  donorName: string;
  donorEmail: string;
  donorPhone?: string;
  amount: number;
  currency: string;
  campaign: string;
  paymentMethod: string;
  status: 'approved' | 'pending' | 'rejected' | 'failed' | 'processing';
  donationDate: string;
  transactionId: string;
  notes?: string;
  comments: string[];
  lastUpdated: string;
  avatarColor?: string;
  donorLocation?: string;
}

export interface DonationStats {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
  failed: number;
  processing: number;
  totalAmount: number;
  averageDonation: number;
}