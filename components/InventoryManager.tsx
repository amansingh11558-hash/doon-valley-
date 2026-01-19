
import React, { useState } from 'react';
import { Package, Search, Filter, AlertTriangle, Plus, Edit2, Boxes, X, Store, Trash2 } from 'lucide-react';
import { Item, StockType, Vendor } from '../types';

interface InventoryManagerProps {
  items: Item[];
  onAdd: (item: Item) => void;
  onUpdate: (item: Item) => void;
  onDelete: (itemId: string) => void;
  categories: string[];
  units: string[];
  onNewCategory: (c: string) => void;
  onNewUnit: (u: string) => void;
  vendors: Vendor[];
}

const InventoryManager: React.FC<InventoryManagerProps> = ({ 
  items, onAdd, onUpdate, onDelete, categories, units, onNewCategory, onNewUnit, vendors 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);

  const filteredItems = items.filter(i => {
    const matchesSearch = i.name.toLowerCase().includes(searchQuery.toLowerCase()) || i.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || i.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Stock Master Catalog</h1>
          <p className="text-slate-500 text-sm font-medium">Real-time inventory levels, categorization, and SKU tracking.</p>
        </div>
        <button 
          onClick={() => { setEditingItem(null); setShowModal(true); }}
          className="bg-blue-600 text-white px-6 py-2.5 rounded-2xl font-black text-sm flex items-center space-x-2 hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all"
        >
          <Plus size={20} />
          <span>Add Catalog SKU</span>
        </button>
      </div>

      <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex flex-wrap gap-4 items-center justify-between bg-gray-50/30">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Filter by SKU or Description..." 
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <select 
            className="px-6 py-3 bg-white border border-gray-200 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none shadow-sm"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="All">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 text-gray-400 text-[10px] uppercase font-black tracking-widest">
                <th className="px-8 py-4">SKU Record</th>
                <th className="px-8 py-4">Live Stock</th>
                <th className="px-8 py-4">Valuation</th>
                <th className="px-8 py-4 text-right pr-12">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredItems.map(item => {
                const isLow = item.currentStock <= item.reorderLevel;
                return (
                  <tr key={item.id} className="hover:bg-blue-50/20 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex flex-col">
                        <span className="text-sm font-black text-gray-900">{item.name}</span>
                        <span className="text-[10px] font-mono text-gray-400 font-black uppercase tracking-tighter">{item.code} • {item.category}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center space-x-3">
                        <div className={`w-2 h-2 rounded-full ${isLow ? 'bg-rose-500 animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.6)]' : 'bg-emerald-500'}`}></div>
                        <div className="flex flex-col">
                          <span className={`text-sm font-black ${isLow ? 'text-rose-600' : 'text-slate-900'}`}>{item.currentStock} {item.unit}</span>
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Alert @ {item.reorderLevel}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex flex-col">
                        <span className="text-sm font-black text-slate-900">₹{item.rate.toLocaleString()}</span>
                        <span className="text-[9px] font-bold text-slate-400 uppercase">Book Val: ₹{(item.currentStock * item.rate).toLocaleString()}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-right pr-12">
                      <div className="flex items-center justify-end space-x-3">
                        <button onClick={() => { setEditingItem(item); setShowModal(true); }} className="p-2 text-slate-400 hover:text-blue-600 transition-colors" title="Edit Catalog Info">
                          <Edit2 size={18} />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); onDelete(item.id); }} 
                          className="p-2 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-lg transition-all" 
                          title="PERMANENT DELETE"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default InventoryManager;
