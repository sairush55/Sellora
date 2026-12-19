export type UdharEntryType = 'CHARGE' | 'PAYMENT' | 'REVERSAL';

export interface UdharLedgerEntry {
  id: string;
  shopId: string;
  customerKey: string; // Normalized phone or lowercase name
  customerName: string;
  customerPhone?: string;
  entryType: UdharEntryType;
  amount: number; // Always positive; CHARGE adds balance, PAYMENT & REVERSAL subtract
  saleId?: string;
  invoiceNumber?: string;
  paymentMethod?: 'cash' | 'upi' | 'card' | 'other';
  note?: string;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

export interface UdharCustomerSummary {
  customerKey: string;
  customerName: string;
  customerPhone?: string;
  totalCredit: number;
  totalPaid: number;
  outstandingBalance: number;
  lastActivityAt: string;
  entries: UdharLedgerEntry[];
}
