
import React, { useState, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Package, 
  ShoppingCart, 
  Menu,
  ChevronLeft,
  AlertTriangle,
  PackagePlus,
  FileText
} from 'lucide-react';
import { Vendor, Item, Invoice, TransactionType, StockType, PaymentStatus } from './types';
import { INITIAL_VENDORS, INITIAL_ITEMS, INITIAL_INVOICES } from './constants';
import Dashboard from './components/Dashboard';
import VendorManager from './components/VendorManager';
import InventoryManager from './components/InventoryManager';
import TransactionModule from './components/TransactionModule';
import InvoiceList from './components/InvoiceList';
import BillPreview from './components/BillPreview';

type View = 'dashboard' | 'vendors' | 'inventory' | 'purchases' | 'sales' | 'invoices';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [vendors, setVendors] = useState<Vendor[]>(INITIAL_VENDORS);
  const [items, setItems] = useState<Item[]>(INITIAL_ITEMS);
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);

  const [categories, setCategories] = useState<string[]>(['Stationery', 'Furniture', 'Lab Equipment', 'Electronics', 'Sports']);
  const [units, setUnits] = useState<string[]>(['Pcs', 'Pkt', 'Kg', 'Ltr', 'Box', 'Rim']);
  
  const [initialVendorId, setInitialVendorId] = useState<string | undefined>();

  const stats = useMemo(() => {
    const approvedInvoices = invoices.filter(i => i.status === 'APPROVED');
    const totalPurchaseValue = approvedInvoices.filter(i => i.type === TransactionType.PURCHASE).reduce((sum, i) => sum + i.grandTotal, 0);
    const totalSaleValue = approvedInvoices.filter(i => i.type === TransactionType.SALE).reduce((sum, i) => sum + i.grandTotal, 0);
    const totalPayable = approvedInvoices.filter(i => i.type === TransactionType.PURCHASE).reduce((sum, i) => sum + i.balanceAmount, 0);
    const totalReceivable = approvedInvoices.filter(i => i.type === TransactionType.SALE).reduce((sum, i) => sum + i.balanceAmount, 0);
    const lowStockCount = items.filter(i => i.currentStock <= i.reorderLevel).length;
    return { totalPurchaseValue, totalSaleValue, totalPayable, totalReceivable, lowStockCount };
  }, [invoices, items]);

  const updateStock = (invoice: Invoice, reverse: boolean = false) => {
    setItems(prevItems => prevItems.map(item => {
      const lineItem = invoice.items.find(li => li.itemId === item.id);
      if (lineItem) {
        let delta = invoice.type === TransactionType.PURCHASE ? lineItem.quantity : -lineItem.quantity;
        if (reverse) delta = -delta;
        return { ...item, currentStock: Math.max(0, item.currentStock + delta) };
      }
      return item;
    }));
  };

  const handleCreateInvoice = (inv: Invoice) => {
    if (editingInvoice) {
      // Revert old stock impact first
      updateStock(editingInvoice, true);
      // Apply new stock impact
      updateStock(inv);
      setInvoices(prev => prev.map(i => i.id === editingInvoice.id ? inv : i));
      setEditingInvoice(null);
    } else {
      setInvoices(prev => [inv, ...prev]);
      updateStock(inv);
    }
    setPreviewInvoice(inv);
  };

  const handleDeleteInvoice = (invoiceId: string) => {
    if (window.confirm('PERMANENT DELETE: This record will be removed forever. Stock levels will be reversed. Continue?')) {
      const invToDelete = invoices.find(i => i.id === invoiceId);
      if (invToDelete && invToDelete.status !== 'CANCELLED') {
        updateStock(invToDelete, true);
      }
      setInvoices(prev => prev.filter(i => i.id !== invoiceId));
      if (previewInvoice?.id === invoiceId) setPreviewInvoice(null);
      if (editingInvoice?.id === invoiceId) setEditingInvoice(null);
    }
  };

  const handleCancelInvoice = (invoiceId: string) => {
    if (window.confirm('Void this bill? Stock levels will be reversed, but the record will remain in history.')) {
      const invToCancel = invoices.find(i => i.id === invoiceId);
      if (invToCancel && invToCancel.status !== 'CANCELLED') {
        updateStock(invToCancel, true);
        setInvoices(prev => prev.map(i => i.id === invoiceId ? { ...i, status: 'CANCELLED' } : i));
      }
    }
  };

  const handleEditInvoice = (invoice: Invoice) => {
    if (invoice.status === 'CANCELLED') return alert('Cannot edit a cancelled record.');
    setEditingInvoice(invoice);
    setCurrentView(invoice.type === TransactionType.PURCHASE ? 'purchases' : 'sales');
  };

  const handleAddItem = (i: Item) => {
    setItems(prev => [...prev, i]);
    if (!categories.includes(i.category)) setCategories(prev => [...prev, i.category]);
    if (!units.includes(i.unit)) setUnits(prev => [...prev, i.unit]);
  };

  const handleUpdateItem = (i: Item) => setItems(prev => prev.map(old => old.id === i.id ? i : old));
  
  // Added handleDeleteVendor to fix the "Cannot find name 'handleDeleteVendor'" error.
  const handleDeleteVendor = (vendorId: string) => {
    if (window.confirm('Delete this vendor master record? This won\'t delete existing invoices but the vendor will no longer be available for new ones.')) {
      setVendors(prev => prev.filter(v => v.id !== vendorId));
    }
  };

  const handleDeleteItem = (itemId: string) => {
    if (window.confirm('Delete this item and all associated stock records forever?')) {
      setItems(prev => prev.filter(i => i.id !== itemId));
    }
  };

  const NavItem = ({ icon: Icon, label, view, active }: { icon: any, label: string, view: View, active: boolean }) => (
    <button
      onClick={() => {
        if (view !== 'purchases') setInitialVendorId(undefined);
        setCurrentView(view);
        setPreviewInvoice(null);
        setEditingInvoice(null);
      }}
      className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-2xl transition-all duration-300 ${
        active 
          ? 'bg-blue-600 text-white shadow-xl shadow-blue-200' 
          : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
      }`}
    >
      <Icon size={20} />
      {isSidebarOpen && <span className="font-bold text-sm tracking-tight">{label}</span>}
    </button>
  );

  return (
    <div className="min-h-screen flex bg-[#f8fafc] text-slate-900">
      <aside className={`${isSidebarOpen ? 'w-72' : 'w-24'} bg-white border-r border-slate-100 flex flex-col transition-all duration-500 sticky top-0 h-screen z-30 shadow-2xl print:hidden`}>
        <div className="p-8 flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-black shadow-lg">DV</div>
          {isSidebarOpen && <div className="flex flex-col"><span className="font-black text-lg leading-none tracking-tighter">Doon Valley</span><span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mt-1">Inventory Pro</span></div>}
        </div>
        <nav className="flex-1 px-6 space-y-2 mt-4">
          <NavItem icon={LayoutDashboard} label="Dashboard" view="dashboard" active={currentView === 'dashboard'} />
          <NavItem icon={Users} label="Vendors" view="vendors" active={currentView === 'vendors'} />
          <NavItem icon={Package} label="Inventory" view="inventory" active={currentView === 'inventory'} />
          <NavItem icon={PackagePlus} label="Purchase Bill" view="purchases" active={currentView === 'purchases'} />
          <NavItem icon={ShoppingCart} label="Sales Panel" view="sales" active={currentView === 'sales'} />
          <NavItem icon={FileText} label="History & Audit" view="invoices" active={currentView === 'invoices'} />
        </nav>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-20 bg-white/80 backdrop-blur-xl border-b border-slate-100 flex items-center justify-between px-10 sticky top-0 z-20 print:hidden">
          <div className="flex items-center space-x-6">
            <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-3 hover:bg-slate-100 rounded-2xl text-slate-400 transition-colors"><Menu size={20} /></button>
            {(currentView !== 'dashboard' || previewInvoice) && (
              <button onClick={() => { setCurrentView('dashboard'); setPreviewInvoice(null); setEditingInvoice(null); }} className="flex items-center space-x-2 text-slate-500 hover:text-blue-600 font-bold text-sm bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 transition-all">
                <ChevronLeft size={16} /><span>Home</span>
              </button>
            )}
          </div>
          {editingInvoice && (
            <div className="flex items-center space-x-3 px-4 py-2 bg-amber-50 text-amber-700 rounded-xl border border-amber-200 text-xs font-bold uppercase animate-pulse">
              <AlertTriangle size={14} />
              <span>Editing: {editingInvoice.invoiceNumber}</span>
            </div>
          )}
        </header>

        <div className="flex-1 overflow-y-auto">
          {previewInvoice ? (
            <BillPreview invoice={previewInvoice} onBack={() => { setPreviewInvoice(null); setCurrentView('invoices'); }} />
          ) : (
            <>
              {currentView === 'dashboard' && <Dashboard stats={stats} lowStockItems={items.filter(i => i.currentStock <= i.reorderLevel)} invoices={invoices} onNavigate={setCurrentView} />}
              {currentView === 'vendors' && <VendorManager vendors={vendors} onAdd={v => setVendors(p => [...p, v])} onUpdate={v => setVendors(p => p.map(o => o.id === v.id ? v : o))} onDelete={handleDeleteVendor} onPurchaseFromVendor={id => { setInitialVendorId(id); setCurrentView('purchases'); }} />}
              {currentView === 'inventory' && <InventoryManager items={items} onAdd={handleAddItem} onUpdate={handleUpdateItem} onDelete={handleDeleteItem} categories={categories} units={units} onNewCategory={c => setCategories(p => [...p, c])} onNewUnit={u => setUnits(p => [...p, u])} vendors={vendors} />}
              {currentView === 'purchases' && <TransactionModule type={TransactionType.PURCHASE} vendors={vendors} items={items} onSave={handleCreateInvoice} onAddItem={handleAddItem} categories={categories} units={units} initialVendorId={initialVendorId} editingInvoice={editingInvoice?.type === TransactionType.PURCHASE ? editingInvoice : undefined} />}
              {currentView === 'sales' && <TransactionModule type={TransactionType.SALE} vendors={vendors} items={items} onSave={handleCreateInvoice} onAddItem={handleAddItem} categories={categories} units={units} editingInvoice={editingInvoice?.type === TransactionType.SALE ? editingInvoice : undefined} />}
              {currentView === 'invoices' && <InvoiceList invoices={invoices} onView={setPreviewInvoice} onEdit={handleEditInvoice} onCancel={handleCancelInvoice} onDelete={handleDeleteInvoice} />}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
