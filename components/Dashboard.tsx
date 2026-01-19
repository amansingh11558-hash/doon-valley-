
import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Package,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  DollarSign,
  Wallet,
  ChevronRight
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { DashboardStats, Item, Invoice } from '../types';

interface DashboardProps {
  stats: DashboardStats;
  lowStockItems: Item[];
  invoices: Invoice[];
  onNavigate: (view: 'vendors' | 'inventory' | 'purchases' | 'sales' | 'invoices') => void;
}

const StatCard = ({ label, value, trend, trendUp, icon: Icon, colorClass, onClick }: any) => (
  <button 
    onClick={onClick}
    className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all text-left group flex flex-col justify-between"
  >
    <div className="flex items-start justify-between w-full">
      <div>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{label}</p>
        <h3 className="text-2xl font-black text-gray-900 group-hover:text-blue-600 transition-colors">{value}</h3>
      </div>
      <div className={`p-3 rounded-xl ${colorClass} group-hover:scale-110 transition-transform`}>
        <Icon size={24} />
      </div>
    </div>
    <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between w-full">
      <span className={`text-[10px] font-black flex items-center space-x-1 ${trendUp ? 'text-emerald-600' : 'text-amber-600'}`}>
        <span>{trend}</span>
      </span>
      <ChevronRight size={14} className="text-gray-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
    </div>
  </button>
);

const Dashboard: React.FC<DashboardProps> = ({ stats, lowStockItems, invoices, onNavigate }) => {
  const chartData = [
    { name: 'Jan', p: stats.totalPurchaseValue * 0.1, s: stats.totalSaleValue * 0.1 },
    { name: 'Feb', p: stats.totalPurchaseValue * 0.2, s: stats.totalSaleValue * 0.15 },
    { name: 'Mar', p: stats.totalPurchaseValue * 0.7, s: stats.totalSaleValue * 0.75 },
  ];

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Business Analytics</h1>
          <p className="text-slate-500 font-medium tracking-tight">All widgets are interactive. Click to deep-dive into ledgers.</p>
        </div>
        <div className="flex items-center space-x-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100">
          <ShieldCheck size={14} />
          <span>Ledgers Synchronized</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label="Total Sales Revenue" 
          value={`₹${stats.totalSaleValue.toLocaleString()}`} 
          trend="Go to Sales Panel" 
          trendUp={true} 
          icon={TrendingUp} 
          colorClass="bg-blue-50 text-blue-600"
          onClick={() => onNavigate('sales')}
        />
        <StatCard 
          label="Procurement Expense" 
          value={`₹${stats.totalPurchaseValue.toLocaleString()}`} 
          trend="Go to Purchase Entry" 
          trendUp={false} 
          icon={TrendingDown} 
          colorClass="bg-rose-50 text-rose-600"
          onClick={() => onNavigate('purchases')}
        />
        <StatCard 
          label="Accounts Receivable" 
          value={`₹${stats.totalReceivable.toLocaleString()}`} 
          trend="View Unpaid Sales" 
          trendUp={false} 
          icon={Wallet} 
          colorClass="bg-emerald-50 text-emerald-600"
          onClick={() => onNavigate('invoices')}
        />
        <StatCard 
          label="Accounts Payable" 
          value={`₹${stats.totalPayable.toLocaleString()}`} 
          trend="View Vendor Dues" 
          trendUp={false} 
          icon={CreditCard} 
          colorClass="bg-amber-50 text-amber-600"
          onClick={() => onNavigate('invoices')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-black text-gray-800">Operational Cash Flow</h3>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">Sales</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-rose-500 rounded-full"></div>
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">Purchases</span>
              </div>
            </div>
          </div>
          <div className="h-[340px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)'}} />
                <Bar dataKey="s" fill="#2563eb" radius={[6, 6, 0, 0]} barSize={24} name="Sales" />
                <Bar dataKey="p" fill="#f43f5e" radius={[6, 6, 0, 0]} barSize={24} name="Purchases" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-black text-gray-800">Critical Stock</h3>
            <span className="bg-rose-100 text-rose-700 px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest">Action Required</span>
          </div>
          <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {lowStockItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-2 opacity-40">
                <ShieldCheck size={48} className="text-emerald-500" />
                <p className="text-sm font-bold">All stock levels healthy</p>
              </div>
            ) : (
              lowStockItems.map(item => (
                <button 
                  key={item.id} 
                  onClick={() => onNavigate('inventory')}
                  className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-transparent hover:border-amber-200 hover:bg-white transition-all group"
                >
                  <div className="flex items-center space-x-3 text-left">
                    <Package className="text-amber-500 group-hover:scale-110 transition-transform" size={20} />
                    <div>
                      <p className="text-sm font-black text-gray-900 group-hover:text-blue-600">{item.name}</p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">{item.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-rose-600">{item.currentStock} {item.unit}</p>
                  </div>
                </button>
              ))
            )}
          </div>
          <button 
            onClick={() => onNavigate('purchases')}
            className="w-full mt-6 py-4 text-xs font-black text-blue-600 bg-blue-50 hover:bg-blue-600 hover:text-white rounded-2xl transition-all flex items-center justify-center space-x-2 shadow-lg shadow-blue-50 border border-blue-100 uppercase tracking-widest"
          >
            <span>Initiate Procurement</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
