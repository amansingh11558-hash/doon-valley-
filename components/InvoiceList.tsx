
import React, { useState } from 'react';
import { Search, Download, ShoppingBag, PackagePlus, Edit2, XCircle, Trash2, Printer, ChevronRight } from 'lucide-react';
import { Invoice, TransactionType } from '../types';

interface InvoiceListProps {
  invoices: Invoice[];
  onView?: (invoice: Invoice) => void;
  onEdit?: (invoice: Invoice) => void;
  onCancel?: (invoiceId: string) => void;
  onDelete?: (invoiceId: string) => void;
}

const InvoiceList: React.FC<InvoiceListProps> = ({ invoices, onView, onEdit, onCancel, onDelete }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');

  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch = inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         inv.partyName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'ALL' || inv.type === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Ledger & Transaction Audit</h1>
          <p className="text-slate-500 text-sm font-medium tracking-tight">Complete financial history for all procurement and distributions.</p>
        </div>
        <button className="bg-white border border-slate-200 text-slate-600 px-6 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center space-x-2 hover:bg-slate-50 transition-all shadow-sm">
          <Download size={14} /><span>Download CSV</span>
        </button>
      </div>

      <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-wrap gap-4 items-center justify-between bg-slate-50/30">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Filter by Bill ID or Party Name..." 
              className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm" 
              value={searchQuery} 
              onChange={(e) => setSearchQuery(e.target.value)} 
            />
          </div>
          <div className="flex bg-slate-100 p-1 rounded-xl">
            {['ALL', 'PURCHASE', 'SALE'].map(t => (
              <button 
                key={t} 
                onClick={() => setTypeFilter(t)} 
                className={`px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                  typeFilter === t ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 text-slate-400 text-[10px] uppercase font-black tracking-[0.2em]">
                <th className="px-8 py-4">Document ID</th>
                <th className="px-8 py-4">Associated Party</th>
                <th className="px-8 py-4">Total Value</th>
                <th className="px-8 py-4">Settlement</th>
                <th className="px-8 py-4 text-right pr-12">System Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.length === 0 ? (
                <tr><td colSpan={5} className="px-8 py-20 text-center text-slate-400 font-medium italic">No ledger entries matching your current filters.</td></tr>
              ) : filteredInvoices.map(inv => (
                <tr key={inv.id} className={`hover:bg-blue-50/20 transition-all group ${inv.status === 'CANCELLED' ? 'opacity-40 grayscale' : ''}`}>
                  <td className="px-8 py-5">
                    <div className="flex items-center space-x-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        inv.type === TransactionType.PURCHASE ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'
                      }`}>
                        {inv.type === TransactionType.PURCHASE ? <PackagePlus size={18} /> : <ShoppingBag size={18} />}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-black text-slate-900 group-hover:text-blue-600 transition-colors tracking-tighter leading-none">{inv.invoiceNumber}</span>
                        <span className="text-[10px] text-slate-400 font-bold uppercase mt-1 tracking-widest">{inv.date}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col">
                       <span className="text-sm font-bold text-slate-700">{inv.partyName}</span>
                       <span className={`text-[8px] font-black uppercase tracking-widest ${inv.type === TransactionType.PURCHASE ? 'text-rose-400' : 'text-blue-400'}`}>{inv.type}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 font-black text-slate-900 tracking-tight">₹{inv.grandTotal.toLocaleString()}</td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col">
                      <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest inline-block w-max ${
                        inv.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {inv.paymentStatus}
                      </span>
                      {inv.balanceAmount > 0 && (
                        <span className="text-[9px] font-bold text-rose-400 mt-1 uppercase tracking-tighter">Due: ₹{inv.balanceAmount.toLocaleString()}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-8 py-5 text-right pr-12">
                    <div className="flex items-center justify-end space-x-2">
                      <button onClick={(e) => { e.stopPropagation(); onView?.(inv); }} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-white rounded-lg transition-all" title="View/Print"><Printer size={16} /></button>
                      {inv.status !== 'CANCELLED' && (
                        <>
                          <button onClick={(e) => { e.stopPropagation(); onEdit?.(inv); }} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-white rounded-lg transition-all" title="Edit Entry"><Edit2 size={16} /></button>
                          <button onClick={(e) => { e.stopPropagation(); onCancel?.(inv.id); }} className="p-2 text-amber-500 hover:text-amber-700 hover:bg-white rounded-lg transition-all" title="Void Bill"><XCircle size={16} /></button>
                        </>
                      )}
                      <button 
                        onClick={(e) => { e.stopPropagation(); onDelete?.(inv.id); }} 
                        className="p-2 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-xl transition-all" 
                        title="PERMANENT DELETE & REVERSE STOCK"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default InvoiceList;
