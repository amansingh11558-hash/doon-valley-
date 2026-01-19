
import React from 'react';
import { Printer, ChevronLeft, Download, ShieldCheck, Mail, Phone, MapPin } from 'lucide-react';
import { Invoice, TransactionType } from '../types';

interface BillPreviewProps {
  invoice: Invoice;
  onBack: () => void;
}

const BillPreview: React.FC<BillPreviewProps> = ({ invoice, onBack }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Navigation - Hidden on Print */}
      <div className="flex items-center justify-between print:hidden">
        <button 
          onClick={onBack}
          className="flex items-center space-x-2 text-slate-500 hover:text-blue-600 font-bold text-sm bg-white px-4 py-2 rounded-xl border border-slate-200 transition-all"
        >
          <ChevronLeft size={16} />
          <span>Back to Ledger</span>
        </button>
        <div className="flex space-x-3">
          <button 
            onClick={handlePrint}
            className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-2.5 rounded-xl font-black text-sm hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all"
          >
            <Printer size={18} />
            <span>Print Official Bill</span>
          </button>
        </div>
      </div>

      {/* Bill Container */}
      <div className="bg-white rounded-[32px] shadow-2xl overflow-hidden border border-slate-100 print:shadow-none print:border-none print:m-0 print:p-0">
        <div className="p-12 space-y-12">
          {/* Bill Header */}
          <div className="flex justify-between items-start">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-xl shadow-blue-100">DV</div>
              <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tighter">Doon Valley High School</h1>
                <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mt-1">Inventory & Finance Division</p>
                <div className="mt-4 flex flex-col space-y-1 text-[10px] text-slate-400 font-bold">
                  <div className="flex items-center space-x-2"><MapPin size={10} /> <span>123 Knowledge Park, Dehradun, UK</span></div>
                  <div className="flex items-center space-x-2"><Phone size={10} /> <span>+91 98765 43210</span></div>
                  <div className="flex items-center space-x-2"><Mail size={10} /> <span>billing@doonvalley.edu</span></div>
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="bg-slate-900 text-white px-6 py-3 rounded-2xl inline-block mb-4">
                <h2 className="text-sm font-black uppercase tracking-widest">
                  {invoice.type === TransactionType.PURCHASE ? 'Purchase Invoice' : 'Sales Bill'}
                </h2>
              </div>
              <div className="flex flex-col space-y-1">
                <p className="text-[10px] font-black text-slate-400 uppercase">Invoice Number</p>
                <p className="text-lg font-black text-slate-900 font-mono tracking-tighter">{invoice.invoiceNumber}</p>
                <p className="text-[10px] font-black text-slate-400 uppercase mt-4">Date of Issue</p>
                <p className="text-sm font-bold text-slate-900">{new Date(invoice.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
              </div>
            </div>
          </div>

          <div className="h-px bg-slate-100"></div>

          {/* Billing Info */}
          <div className="grid grid-cols-2 gap-12">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Bill To / From:</p>
              <h3 className="text-xl font-black text-slate-900">{invoice.partyName}</h3>
              <div className="mt-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <p className="text-[10px] font-bold text-slate-500 uppercase">Verification Status</p>
                <div className="flex items-center space-x-2 text-emerald-600 mt-1">
                  <ShieldCheck size={14} />
                  <span className="text-xs font-black">Authorized Record</span>
                </div>
              </div>
            </div>
            <div className="bg-blue-50/50 p-6 rounded-3xl border border-blue-100 flex flex-col justify-center">
              <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Total Outstanding</p>
              <h2 className="text-4xl font-black text-blue-600 tracking-tighter">₹{invoice.grandTotal.toLocaleString()}</h2>
              <p className="text-[10px] font-bold text-blue-400 mt-1 uppercase">Including GST & Discounts</p>
            </div>
          </div>

          {/* Items Table */}
          <div className="overflow-hidden rounded-3xl border border-slate-100 shadow-sm">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                  <th className="px-8 py-4">S.No</th>
                  <th className="px-8 py-4">Item Description</th>
                  <th className="px-8 py-4">Qty</th>
                  <th className="px-8 py-4">Rate (₹)</th>
                  <th className="px-8 py-4">Tax (%)</th>
                  <th className="px-8 py-4 text-right pr-8">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-sm">
                {invoice.items.map((item, idx) => {
                  const lineSubtotal = item.quantity * item.rate;
                  const lineTax = lineSubtotal * (item.taxPercent / 100);
                  return (
                    <tr key={idx}>
                      <td className="px-8 py-4 text-slate-400 font-bold">{idx + 1}</td>
                      <td className="px-8 py-4 font-black text-slate-900">{item.itemName}</td>
                      <td className="px-8 py-4">{item.quantity}</td>
                      <td className="px-8 py-4">₹{item.rate.toLocaleString()}</td>
                      <td className="px-8 py-4">{item.taxPercent}%</td>
                      <td className="px-8 py-4 text-right pr-8 font-black">₹{(lineSubtotal + lineTax).toLocaleString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Summary */}
          <div className="flex justify-end pt-8">
            <div className="w-80 space-y-4">
              <div className="flex justify-between text-sm font-bold text-slate-500">
                <span>Untaxed Amount</span>
                <span>₹{invoice.subTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-emerald-600">
                <span>Total Tax (GST)</span>
                <span>₹{invoice.taxTotal.toLocaleString()}</span>
              </div>
              {invoice.discountTotal > 0 && (
                <div className="flex justify-between text-sm font-bold text-rose-500">
                  <span>Discount Applied</span>
                  <span>- ₹{invoice.discountTotal.toLocaleString()}</span>
                </div>
              )}
              <div className="h-px bg-slate-100 my-4"></div>
              <div className="flex justify-between items-end">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest pb-1">Total Bill Value</span>
                <span className="text-3xl font-black text-slate-900 tracking-tighter">₹{invoice.grandTotal.toLocaleString()}</span>
              </div>
              
              <div className="pt-8 space-y-2">
                <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase">
                  <span>Paid Amount ({invoice.paymentMode})</span>
                  <span>₹{invoice.paidAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-900 text-white rounded-xl">
                  <span className="text-[10px] font-black uppercase tracking-widest">Balance Due</span>
                  <span className="text-lg font-black">₹{invoice.balanceAmount.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="pt-20 flex justify-between items-end">
            <div className="max-w-xs space-y-4">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Important Notes</p>
                <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
                  This is a computer-generated document and does not require a physical signature for system audit. All items are issued under Doon Valley Inventory policies.
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl inline-flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                <span className="text-[10px] font-black text-slate-900 uppercase">System Audited & Secure</span>
              </div>
            </div>
            <div className="text-center w-64 space-y-16">
              <div className="h-px bg-slate-200"></div>
              <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Authorized Signature</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BillPreview;
