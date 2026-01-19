
import React from 'react';
import { Vendor, Item, PaymentTerm, StockType, Invoice, TransactionType, PaymentStatus } from './types';

export const INITIAL_VENDORS: Vendor[] = [
  {
    id: '1',
    code: 'VEN-001',
    name: 'Global Supplies Ltd',
    contactPerson: 'John Doe',
    email: 'john@globalsupplies.com',
    phone: '9876543210',
    address: '123 Business Park, Delhi',
    gstNumber: '07AAAAA0000A1Z5',
    paymentTerms: PaymentTerm.DAYS_30,
    status: 'ACTIVE'
  },
  {
    id: '2',
    code: 'VEN-002',
    name: 'EduTech Solutions',
    contactPerson: 'Jane Smith',
    email: 'jane@edutech.in',
    phone: '9812345678',
    address: '45 Tech Plaza, Bangalore',
    gstNumber: '29BBBBB0000B1Z5',
    paymentTerms: PaymentTerm.IMMEDIATE,
    status: 'ACTIVE'
  }
];

export const INITIAL_ITEMS: Item[] = [
  {
    id: '1',
    code: 'ITM-001',
    name: 'A4 Paper Rim',
    category: 'Stationery',
    unit: 'Pkt',
    stockType: StockType.CONSUMABLE,
    reorderLevel: 10,
    currentStock: 5,
    defaultLocation: 'Main Store',
    batchTracking: false,
    rate: 250
  },
  {
    id: '2',
    code: 'ITM-002',
    name: 'Ergonomic Chair',
    category: 'Furniture',
    unit: 'Pcs',
    stockType: StockType.ASSET,
    reorderLevel: 2,
    currentStock: 15,
    defaultLocation: 'Office Loft',
    batchTracking: true,
    rate: 4500
  },
  {
    id: '3',
    code: 'ITM-003',
    name: 'Science Lab Beaker 500ml',
    category: 'Lab Equipment',
    unit: 'Pcs',
    stockType: StockType.ASSET,
    reorderLevel: 5,
    currentStock: 12,
    defaultLocation: 'Science Lab',
    batchTracking: false,
    rate: 120
  }
];

export const INITIAL_INVOICES: Invoice[] = [
  {
    id: 'inv-1',
    invoiceNumber: 'DVHS-PUR-2024-0001',
    type: TransactionType.PURCHASE,
    date: '2024-03-15',
    partyId: '1',
    partyName: 'Global Supplies Ltd',
    items: [
      { itemId: '1', itemName: 'A4 Paper Rim', quantity: 50, rate: 220, taxPercent: 12, discountPercent: 5 }
    ],
    subTotal: 11000,
    taxTotal: 1320,
    discountTotal: 550,
    grandTotal: 11770,
    // Fix: Added missing paidAmount and balanceAmount properties as per types.ts
    paidAmount: 11770,
    balanceAmount: 0,
    paymentStatus: PaymentStatus.PAID,
    revision: 1,
    status: 'APPROVED',
    createdBy: 'Admin'
  }
];