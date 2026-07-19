export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  role: 'donor' | 'receiver' | 'admin';
}

export interface Donation {
  id: number;
  donorId: number;
  food_name: string;
  category: string;
  quantity: string;
  expiry_date: string;
  pickup_address: string;
  donation_date: string;
  status: 'Available' | 'Assigned' | 'Distributed';
  donor_name?: string;
  donor_phone?: string;
  donor_email?: string;
}

export interface RequestItem {
  id: number;
  donationId: number;
  receiverId: number;
  request_date: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Completed';
  remarks?: string;
  food_name?: string;
  category?: string;
  quantity?: string;
  receiver_name?: string;
  receiver_phone?: string;
  donor_name?: string;
  pickup_address?: string;
}

export interface CodeFile {
  name: string;
  content: string;
}

export interface ReportStats {
  counts: {
    donors: number;
    receivers: number;
    donations: number;
    available: number;
    assigned: number;
    distributed: number;
  };
  categoryBreakdown: Array<{
    category: string;
    total: number;
    distributed: number;
    rate: number;
  }>;
  topDonors: Array<{
    name: string;
    email: string;
    total: number;
  }>;
}
