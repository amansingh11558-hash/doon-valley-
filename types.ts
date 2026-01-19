
export enum TransactionType {
  PURCHASE = 'PURCHASE',
  SALE = 'SALE'
}

export enum StockType {
  CONSUMABLE = 'CONSUMABLE',
  ASSET = 'ASSET'
}

export enum PaymentTerm {
  IMMEDIATE = 'Immediate',
  DAYS_15 = '15 Days',
  DAYS_30 = '30 Days'
}

export enum PaymentStatus {
  PAID = 'PAID',
  UNPAID = 'UNPAID',
  PARTIAL = 'PARTIAL'
}

export enum PaymentMode {
  CASH = 'CASH',
  UPI = 'UPI',
  BANK = 'BANK',
  CHEQUE = 'CHEQUE'
}

export interface Vendor {
  id: string;
  code: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  gstNumber: string;
  paymentTerms: PaymentTerm;
  bankDetails?: string;
  status: 'ACTIVE' | 'DISABLED';
}

export interface Item {
  id: string;
  code: string;
  name: string;
  category: string;
  unit: string;
  stockType: StockType;
  reorderLevel: number;
  currentStock: number;
  defaultLocation: string;
  batchTracking: boolean;
  rate: number;
  batchNumber?: string;
  expiryDate?: string;
  preferredVendorId?: string;
}

export interface InvoiceItem {
  itemId: string;
  itemName: string;
  quantity: number;
  rate: number;
  taxPercent: number;
  discountPercent: number;
  batchNumber?: string;
  expiryDate?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  type: TransactionType;
  date: string;
  partyId: string; // Vendor ID or Customer Name
  partyName: string;
  items: InvoiceItem[];
  subTotal: number;
  taxTotal: number;
  discountTotal: number;
  grandTotal: number;
  paidAmount: number;
  balanceAmount: number;
  paymentStatus: PaymentStatus;
  paymentMode?: PaymentMode;
  paymentDetails?: {
    bankName?: string;
    accountNo?: string;
    ifsc?: string;
    upiId?: string;
    chequeNo?: string;
    chequeDate?: string;
  };
  notes?: string;
  revision: number;
  status: 'DRAFT' | 'APPROVED' | 'CANCELLED';
  createdBy: string;
  isReturnable?: boolean;
}

export interface DashboardStats {
  totalPurchaseValue: number;
  totalSaleValue: number;
  totalPayable: number;
  totalReceivable: number;
  lowStockCount: number;
}
