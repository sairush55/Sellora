export interface Customer {
  id: string;
  shopId: string;
  name: string;
  phone: string; // Normalized 10-digit Indian mobile number
  createdAt: string;
  updatedAt: string;
  lastBilledAt?: string;
}

export interface CustomerWithBalance extends Customer {
  pendingBalance: number;
}

export interface CreateCustomerInput {
  name: string;
  phone: string;
}
