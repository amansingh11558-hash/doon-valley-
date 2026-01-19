
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Trash2, 
  User, 
  Calculator, 
  Save, 
  PackagePlus,
  Search,
  ShoppingCart,
  Eye,
  ChevronLeft,
  ChevronRight,
  Package,
  ArrowRight,
  ShieldCheck,
  Plus
} from 'lucide-react';
import { 
  TransactionType, 
  Vendor, 
  Item, 
  Invoice, 
  InvoiceItem, 
  PaymentStatus, 
  PaymentMode,
  StockType
} from '../types';
import BillPreview from './BillPreview';

interface TransactionModuleProps {
  type: TransactionType;
  vendors: Vendor[];
  items: Item[];
  onSave: (invoice: Invoice) => void;
  onAddItem: (item: Item) => void;
  categories: string[];
  units: string[];
  initialVendorId?: string;
  editingInvoice?: Invoice;
}

const TransactionModule: React.FC<TransactionModuleProps> = ({ 
  type, vendors, items, onSave, onAddItem, categories, units, initialVendorId, editingInvoice 
}) => {
  const [selectedPartyId, setSelectedPartyId] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [cart, setCart] = useState<InvoiceItem[]>([]);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>(PaymentMode.CASH);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(PaymentStatus.PAID);
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [itemSearchQuery, setItemSearchQuery] = useState('');
  const [showItemDropdown, setShowItemDropdown] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (editingInvoice) {
      setSelectedPartyId(editingInvoice.partyId);
      if (editingInvoice.type === TransactionType.SALE) setRecipientName(editingInvoice.partyName);
      setCart(editingInvoice.items);
      setPaymentMode(editingInvoice.paymentMode || PaymentMode.CASH);
      setPaymentStatus(editingInvoice.paymentStatus);
      setPaidAmount(editingInvoice.paidAmount);
      setInvoiceNumber(editingInvoice.invoiceNumber);
      setNotes(editingInvoice.notes || '');
    } else {
      setSelectedPartyId(initialVendorId || '');
      const prefix = type === TransactionType.PURCHASE ? 'PUR' : 'SAL';
      const year = new Date().getFullYear();
      const rand = Math.floor(1000 + Math.random() * 9000);
      setInvoiceNumber(`DVHS-${prefix}-${year}-${rand}`);
    }
  }, [editingInvoice, initialVendorId, type]);

  const totals = useMemo(() => {
    const subTotal = cart.reduce((sum, i) => sum + (i.quantity * i.rate), 0);
    const taxTotal = cart.reduce((sum, i) => sum + (i.quantity * i.rate * (i.taxPercent / 100)), 0);
    const discountTotal = cart.reduce((sum, i) => sum + (i.quantity * i.rate * (i.discountPercent / 100)), 0);
    const grandTotal = Math.round(subTotal + taxTotal - discountTotal);
    return { subTotal, taxTotal, discountTotal, grandTotal };
  }, [cart]);

  // Automatically match paidAmount when status is PAID and not in manual partial mode
  useEffect(() => {
    if (paymentStatus === PaymentStatus.PAID) {
      setPaidAmount(totals.grandTotal);
    } else if (paymentStatus === PaymentStatus.UNPAID) {
      setPaidAmount(0);
    }
  }, [totals.grandTotal, paymentStatus]);

  const balanceAmount = Math.max(0, totals.grandTotal - paidAmount);

  const addItemToCart = (item: Item) => {
    const exists = cart.findIndex(ci => ci.itemId === item.id);
    if (exists > -1) {
      const newCart = [...cart];
      newCart[exists].quantity += 1;
      setCart(newCart);
    } else {
      setCart([...cart, { 
        itemId: item.id, 
        itemName: item.name, 
        quantity: 1, 
        rate: item.rate, 
        taxPercent: 12, 
        discountPercent: 0 
      }]);
    }
    setItemSearchQuery('');
    setShowItemDropdown(false);
  };

  const removeFromCart = (index: number) => {
    setCart(prev => prev.filter((_, i) => i !== index));
  };

  const updateCart = (idx: number, field: keyof InvoiceItem, value: any) => {
    setCart(prev => {
      const n = [...prev];
      n[idx] = { ...n[idx], [field]: value };
      return n;
    });
  };

  const prepareInvoice = (): Invoice => {
    const partyName = type === TransactionType.PURCHASE 
      ? vendors.find(v => v.id === selectedPartyId)?.name || 'Unknown Vendor'
      : recipientName;

    return {
      id: editingInvoice?.id || Date.now().toString(),
      invoiceNumber,
      type,
      date: editingInvoice?.date || new Date().toISOString().split('T')[0],
      partyId: type === TransactionType.PURCHASE ? selectedPartyId : 'CUSTOMER',
      partyName,
      items: cart,
      ...totals,
      paidAmount,
      balanceAmount,
      paymentStatus,
      paymentMode,
      notes,
      revision: (editingInvoice?.revision || 0) + 1,
      status: 'APPROVED',
      createdBy: 'Store Admin',
    };
  };

  const handleFinalSave = () => {
    if (type === TransactionType.PURCHASE && !selectedPartyId) return alert('Please select a vendor.');
    if (type === TransactionType.SALE && !recipientName) return alert('Please enter recipient name.');
    if (cart.length === 0) return alert('Your cart is empty.');
    
    onSave(prepareInvoice());
    setShowPreview(false);
  };

  const filteredItems = items.filter(i => 
    i.name.toLowerCase().includes(itemSearchQuery.toLowerCase()) || i.code.toLowerCase().includes(itemSearchQuery.toLowerCase())
  );

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 pb-24 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
        <div className="flex items-center space-x-6">
          <div className={`p-4 rounded-2xl ${type === TransactionType.PURCHASE ? 'bg-rose-600' : 'bg-blue-600'} text-white shadow-lg`}>
            {type === TransactionType.PURCHASE ? <PackagePlus size={32} /> : <ShoppingCart size={32} />}
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              {editingInvoice ? `Revise Bill: ${invoiceNumber}` : (type === TransactionType.PURCHASE ? 'New Purchase Entry' : 'New Sales Panel')}
            </h1>
            <p className="text-slate-500 font-bold text-sm tracking-tight">Directly sync inventory levels with this transaction.</p>
          </div>
        </div>
        <div className="mt-4 md:mt-0 flex flex-col items-end">
             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Entry Timestamp</span>
             <span className="text-sm font-black bg-slate-100 px-3 py-1 rounded-lg border border-slate-200">{editingInvoice?.date || new Date().toLocaleDateString()}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center space-x-2">
              <User size={16} className="text-blue-500" />
              <span>{type === TransactionType.PURCHASE ? 'Vendor Master Link' : 'Customer / Department Assignment'}</span>
            </h3>
            {type === TransactionType.PURCHASE ? (
              <select className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl outline-none font-bold focus:ring-2 ring-blue-500" value={selectedPartyId} onChange={(e) => setSelectedPartyId(e.target.value)}>
                <option value="">Choose Supplier...</option>
                {vendors.map(v => <option key={v.id} value={v.id}>{v.name} ({v.code})</option>)}
              </select>
            ) : (
              <input placeholder="Enter Name of Recipient (e.g. Science Dept / Mr. Sharma)" className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl outline-none font-bold focus:ring-2 ring-blue-500" value={recipientName} onChange={(e) => setRecipientName(e.target.value)} />
            )}
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden min-h-[400px]">
            <div className="p-6 bg-slate-50/50 flex justify-between items-center border-b border-slate-100">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Transaction Items</h3>
              <div className="relative w-64 md:w-80">
                <div className="flex items-center bg-white border border-slate-200 rounded-xl px-4 py-2 shadow-sm focus-within:ring-2 ring-blue-500">
                  <Search size={16} className="text-slate-400 mr-2" />
                  <input 
                    placeholder="Search by Name or SKU..." 
                    className="bg-transparent border-none text-xs font-bold outline-none w-full"
                    value={itemSearchQuery}
                    onFocus={() => setShowItemDropdown(true)}
                    onChange={(e) => setItemSearchQuery(e.target.value)}
                  />
                </div>
                {showItemDropdown && itemSearchQuery && (
                  <div className="absolute top-full right-0 w-full bg-white border border-slate-100 shadow-2xl rounded-2xl mt-2 z-50 max-h-72 overflow-y-auto">
                    {filteredItems.map(item => (
                      <button key={item.id} onClick={() => addItemToCart(item)} className="w-full text-left p-4 hover:bg-blue-50 flex items-center justify-between border-b border-slate-50 last:border-0 group">
                        <div className="flex items-center space-x-3">
                           <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors"><Package size={14}/></div>
                           <div>
                             <p className="text-sm font-black text-slate-800">{item.name}</p>
                             <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tighter">{item.code} • {item.category}</p>
                           </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-black text-blue-600">₹{item.rate.toLocaleString()}</p>
                          <p className={`text-[10px] font-black ${item.currentStock > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>{item.currentStock} in stock</p>
                        </div>
                      </button>
                    ))}
                    {filteredItems.length === 0 && <div className="p-4 text-center text-xs font-bold text-slate-400">No items found.</div>}
                  </div>
                )}
              </div>
            </div>

            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <th className="px-8 py-4">Item Catalog</th>
                  <th className="px-8 py-4">Quantity</th>
                  <th className="px-8 py-4">Rate (₹)</th>
                  <th className="px-8 py-4 text-right pr-12">Total</th>
                  <th className="w-12"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cart.length === 0 ? (
                  <tr><td colSpan={5} className="px-8 py-20 text-center text-slate-400 font-medium italic">Your list is currently empty. Use the search bar to populate the bill.</td></tr>
                ) : cart.map((row, idx) => (
                  <tr key={idx} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex flex-col">
                        <span className="text-sm font-black text-slate-900">{row.itemName}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <input type="number" min="1" value={row.quantity} onChange={(e) => updateCart(idx, 'quantity', Number(e.target.value))} className="w-20 bg-slate-100 rounded-xl px-3 py-2 font-black text-blue-600 outline-none text-center" />
                    </td>
                    <td className="px-8 py-5">
                      <input type="number" value={row.rate} onChange={(e) => updateCart(idx, 'rate', Number(e.target.value))} className="w-24 bg-white border border-slate-200 rounded-xl px-3 py-2 font-bold text-slate-700 outline-none focus:border-blue-500 transition-all" />
                    </td>
                    <td className="px-8 py-5 font-black text-right pr-12 text-slate-900">₹{(row.quantity * row.rate).toLocaleString()}</td>
                    <td className="pr-6">
                      <button onClick={() => removeFromCart(idx)} className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-all" title="Remove row"><Trash2 size={18} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-slate-900 text-white p-8 rounded-[40px] shadow-2xl">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center space-x-2 mb-8">
              <Calculator size={14} /><span>Financial Breakdown</span>
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between text-xs font-bold text-slate-400"><span>Sub-Total</span><span>₹{totals.subTotal.toLocaleString()}</span></div>
              <div className="flex justify-between text-xs font-bold text-emerald-400"><span>Applicable Tax (12%)</span><span>+ ₹{totals.taxTotal.toLocaleString()}</span></div>
              <div className="h-px bg-slate-800 my-4"></div>
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Grand Payable Amount</span>
                <span className="text-4xl font-black tracking-tighter">₹{totals.grandTotal.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
             <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Settlement & Ledger</h3>
             <div className="space-y-4">
               <div>
                 <label className="text-[10px] font-black text-slate-400 uppercase block mb-2">Current Payment Status</label>
                 <div className="grid grid-cols-3 gap-2">
                   {Object.values(PaymentStatus).map(s => (
                     <button key={s} onClick={() => setPaymentStatus(s)} className={`py-2 rounded-xl text-[10px] font-black border transition-all ${paymentStatus === s ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-400 border-slate-100'}`}>{s}</button>
                   ))}
                 </div>
               </div>
               
               <div>
                 <label className="text-[10px] font-black text-slate-400 uppercase block mb-2">Actual Paid Amount (₹)</label>
                 <input type="number" value={paidAmount} onChange={(e) => {
                   setPaidAmount(Number(e.target.value));
                   if (Number(e.target.value) >= totals.grandTotal) setPaymentStatus(PaymentStatus.PAID);
                   else if (Number(e.target.value) > 0) setPaymentStatus(PaymentStatus.PARTIAL);
                   else setPaymentStatus(PaymentStatus.UNPAID);
                 }} className="w-full px-4 py-3 bg-slate-50 rounded-xl font-black text-blue-600 outline-none" />
               </div>

               <div className="p-4 bg-rose-50 rounded-2xl border border-rose-100 flex justify-between items-center">
                 <span className="text-[10px] font-black text-rose-400 uppercase tracking-widest">Balance Dues</span>
                 <span className="text-sm font-black text-rose-600">₹{balanceAmount.toLocaleString()}</span>
               </div>
             </div>
          </div>

          <div className="flex flex-col space-y-4">
            <button onClick={() => setShowPreview(true)} disabled={cart.length === 0} className="w-full bg-white text-slate-900 py-5 rounded-[24px] font-black text-sm flex items-center justify-center space-x-3 border border-slate-200 hover:bg-slate-50 hover:border-blue-400 transition-all shadow-sm disabled:opacity-50 group">
              <Eye size={20} className="text-slate-400 group-hover:text-blue-600" /><span>Preview Official Invoice</span>
            </button>
            <button onClick={handleFinalSave} disabled={cart.length === 0} className="w-full bg-blue-600 text-white py-6 rounded-[32px] font-black text-lg flex items-center justify-center space-x-4 shadow-xl shadow-blue-200 hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50">
              <Save size={24} /><span>{editingInvoice ? 'Update & Finalize Record' : 'Commit & Finalize Bill'}</span>
            </button>
          </div>
        </div>
      </div>

      {showPreview && (
        <div className="fixed inset-0 z-[100] bg-white overflow-y-auto p-4 md:p-8 animate-in fade-in zoom-in duration-300">
          <div className="max-w-4xl mx-auto pb-24">
            <div className="flex items-center justify-between mb-10 print:hidden">
              <button onClick={() => setShowPreview(false)} className="flex items-center space-x-3 text-slate-500 hover:text-slate-900 font-black text-sm group">
                <ChevronLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
                <span>BACK TO EDITOR</span>
              </button>
              <button onClick={handleFinalSave} className="bg-emerald-600 text-white px-8 py-3 rounded-2xl font-black text-sm shadow-xl flex items-center space-x-2 transition-all hover:bg-emerald-700">
                <ShieldCheck size={20} /><span>CONFIRM & SAVE BILL</span>
              </button>
            </div>
            <BillPreview invoice={prepareInvoice()} onBack={() => setShowPreview(false)} />
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionModule;
