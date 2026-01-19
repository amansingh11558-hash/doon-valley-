
import React, { useState } from 'react';
import { Plus, Edit2, Phone, Mail, Search, ShoppingCart, Trash2 } from 'lucide-react';
import { Vendor, PaymentTerm } from '../types';

interface VendorManagerProps {
  vendors: Vendor[];
  onAdd: (vendor: Vendor) => void;
  onUpdate: (vendor: Vendor) => void;
  onDelete: (vendorId: string) => void;
  onPurchaseFromVendor: (vendorId: string) => void;
}

const VendorManager: React.FC<VendorManagerProps> = ({ vendors, onAdd, onUpdate, onDelete, onPurchaseFromVendor }) => {
  const [showModal, setShowModal] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredVendors = vendors.filter(v => 
    v.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    v.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const vendorData: any = {
      id: editingVendor?.id || Date.now().toString(),
      code: editingVendor?.code || `VEN-${Math.floor(Math.random() * 10000)}`,
      name: formData.get('name'),
      contactPerson: formData.get('contactPerson'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      address: formData.get('address'),
      gstNumber: formData.get('gstNumber'),
      paymentTerms: formData.get('paymentTerms'),
      status: formData.get('status') || 'ACTIVE',
    };

    if (editingVendor) onUpdate(vendorData);
    else onAdd(vendorData);
    
    setShowModal(false);
    setEditingVendor(null);
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Vendor Management</h1>
          <p className="text-gray-500 text-sm font-medium">Manage and monitor your suppliers and their performance.</p>
        </div>
        <button 
          onClick={() => { setEditingVendor(null); setShowModal(true); }}
          className="bg-blue-600 text-white px-6 py-2.5 rounded-2xl font-black text-sm flex items-center space-x-2 hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all"
        >
          <Plus size={20} />
          <span>Register New Vendor</span>
        </button>
      </div>

      <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 bg-gray-50/50">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by vendor name or code..."
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 text-gray-400 text-[10px] uppercase font-black tracking-widest">
                <th className="px-8 py-4">Vendor Profile</th>
                <th className="px-8 py-4">Contact Logic</th>
                <th className="px-8 py-4">Financial Terms</th>
                <th className="px-8 py-4">Status</th>
                <th className="px-8 py-4 text-right pr-12">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredVendors.map(v => (
                <tr key={v.id} className="hover:bg-blue-50/20 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex flex-col">
                      <span className="text-sm font-black text-gray-900">{v.name}</span>
                      <span className="text-[10px] font-mono text-gray-400 uppercase font-black">{v.code}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="space-y-1">
                      <div className="flex items-center text-xs font-bold text-gray-500">
                        <Phone size={12} className="mr-2 text-slate-300" /> {v.phone}
                      </div>
                      <div className="flex items-center text-xs font-bold text-gray-500">
                        <Mail size={12} className="mr-2 text-slate-300" /> {v.email}
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col">
                      <span className="text-xs font-black text-gray-700">GST: {v.gstNumber}</span>
                      <span className="text-[10px] text-gray-400 font-black uppercase tracking-tighter">Terms: {v.paymentTerms}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className={`px-2 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                      v.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {v.status}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right pr-12">
                    <div className="flex items-center justify-end space-x-2">
                      <button onClick={(e) => { e.stopPropagation(); onPurchaseFromVendor(v.id); }} className="p-2 text-slate-400 hover:text-emerald-600 transition-colors" title="Create Purchase Order">
                        <ShoppingCart size={18} />
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); setEditingVendor(v); setShowModal(true); }} className="p-2 text-slate-400 hover:text-blue-600 transition-colors" title="Edit Master Info">
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); onDelete(v.id); }} 
                        className="p-2 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-lg transition-all" 
                        title="PERMANENT DELETE"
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

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-2xl overflow-hidden">
            <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-blue-600 text-white">
              <h2 className="text-xl font-black">{editingVendor ? 'Modify Vendor Registry' : 'Register New Vendor'}</h2>
              <button onClick={() => setShowModal(false)} className="hover:bg-white/10 p-2 rounded-full transition-colors">
                <Plus size={24} className="rotate-45" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-10 grid grid-cols-2 gap-8">
              <div className="col-span-2 space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Registered Legal Name</label>
                <input name="name" required defaultValue={editingVendor?.name} className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none font-bold" placeholder="e.g. Acme Corp India Pvt Ltd" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">GST Identification No.</label>
                <input name="gstNumber" required defaultValue={editingVendor?.gstNumber} className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none font-bold" placeholder="07AAAAA..." />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Primary Contact</label>
                <input name="phone" required defaultValue={editingVendor?.phone} className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none font-bold" placeholder="Phone No." />
              </div>
              <div className="col-span-2 pt-6 flex items-center justify-end space-x-6 border-t border-gray-100">
                <button type="button" onClick={() => setShowModal(false)} className="font-black text-slate-400 hover:text-slate-900 transition-colors uppercase tracking-widest text-xs">Discard</button>
                <button type="submit" className="bg-blue-600 text-white px-10 py-4 rounded-3xl font-black shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all">
                  {editingVendor ? 'Update Registry' : 'Save Vendor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorManager;
