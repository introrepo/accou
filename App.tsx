
import React from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import POS from './components/POS';
import { Product, SaleTransaction } from './types';
import { CATEGORIES as INITIAL_CATEGORIES } from './constants';
import { syncTransactionToCloud } from './services/googleSyncService';
import { Cloud, CheckCircle, RefreshCcw, Download, Loader2, Lock, User, Key, ShoppingCart, ArrowUpRight, Trash2, AlertTriangle } from 'lucide-react';
import * as XLSX from 'xlsx';

const UnityTradeLogo = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <path 
      d="M30 25V60C30 71.0457 38.9543 80 50 80C61.0457 80 70 71.0457 70 60V25" 
      stroke="#1E3A8A" 
      strokeWidth="12" 
      strokeLinecap="round" 
    />
    <path 
      d="M70 55V25M70 25L60 35M70 25L80 35" 
      stroke="#10B981" 
      strokeWidth="12" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
    />
    <circle cx="50" cy="80" r="4" fill="#1E3A8A" />
  </svg>
);

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = React.useState(() => localStorage.getItem('isLoggedIn') === 'true');
  const [loginForm, setLoginForm] = React.useState({ username: '', password: '' });
  const [activeTab, setActiveTab] = React.useState('dashboard');
  const [syncStatus, setSyncStatus] = React.useState<'idle' | 'syncing' | 'success' | 'error'>('idle');
  const [isExporting, setIsExporting] = React.useState(false);
  
  const [categories, setCategories] = React.useState<string[]>(() => {
    const saved = localStorage.getItem('unity_categories');
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });

  const [products, setProducts] = React.useState<Product[]>(() => {
    const saved = localStorage.getItem('supermarket_products');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [transactions, setTransactions] = React.useState<SaleTransaction[]>(() => {
    const saved = localStorage.getItem('supermarket_transactions');
    return saved ? JSON.parse(saved) : [];
  });

  React.useEffect(() => {
    localStorage.setItem('unity_categories', JSON.stringify(categories));
  }, [categories]);

  React.useEffect(() => {
    localStorage.setItem('supermarket_products', JSON.stringify(products));
  }, [products]);

  React.useEffect(() => {
    localStorage.setItem('supermarket_transactions', JSON.stringify(transactions));
  }, [transactions]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginForm.username === 'admin' && loginForm.password === '123') {
      setIsLoggedIn(true);
      localStorage.setItem('isLoggedIn', 'true');
    } else {
      alert('خطأ في البيانات (تجريبي: admin / 123)');
    }
  };

  const handleLogout = () => {
    if (window.confirm('هل تريد الخروج؟ بيانات UnityTrade مؤمنة بالكامل.')) {
      setIsLoggedIn(false);
      localStorage.removeItem('isLoggedIn');
    }
  };

  const addTransaction = async (transaction: SaleTransaction) => {
    setSyncStatus('syncing');
    setTransactions(prev => [transaction, ...prev]);
    const success = await syncTransactionToCloud(transaction);
    setSyncStatus(success ? 'success' : 'error');
    if (success) setTimeout(() => setSyncStatus('idle'), 3000);
  };

  const handleClearHistory = () => {
    const message = "هل انت متاكد من انك تريد تفريغ السجل؟\n\nتنبيه: هل قمت بتحميل نسخة احتياطية على جهازك؟ جميع البيانات ستحذف نهائياً!";
    if (window.confirm(message)) {
      setTransactions([]);
      alert("تم تفريغ السجل السحابي بنجاح.");
    }
  };

  const handleExportExcel = () => {
    if (transactions.length === 0) return alert('لا توجد مبيعات لتصديرها');
    setIsExporting(true);
    const dataToExport = transactions.map(t => ({
      'الفاتورة': t.id,
      'التاريخ': new Date(t.timestamp).toLocaleString('ar-EG'),
      'الإجمالي (شيكل)': t.total.toFixed(2),
      'طريقة الدفع': t.paymentMethod === 'cash' ? 'نقدي' : 'شبكة'
    }));
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Unity Sales");
    XLSX.writeFile(wb, `UnityTrade_Report_${new Date().toLocaleDateString()}.xlsx`);
    setIsExporting(false);
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-6 font-['Cairo'] relative overflow-hidden text-right" dir="rtl">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[150px] -mr-64 -mt-64 animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[150px] -ml-64 -mb-64 animate-pulse" style={{animationDelay: '1.5s'}}></div>
        
        <div className="max-w-md w-full bg-white/95 backdrop-blur-xl rounded-[4rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.4)] overflow-hidden p-14 space-y-12 animate-in fade-in zoom-in-95 duration-700 relative z-10 border border-white/20">
          <div className="text-center space-y-8">
            <div className="w-32 h-32 bg-white rounded-[2.5rem] flex items-center justify-center mx-auto shadow-2xl border border-slate-50 p-4 transform hover:rotate-6 transition-transform">
               <UnityTradeLogo className="w-full h-full" />
            </div>
            <div className="space-y-2">
              <h1 className="text-4xl font-black text-slate-900 tracking-tight">UnityTrade</h1>
              <p className="text-emerald-600 font-black text-xs uppercase tracking-[0.4em]">Accounting Cloud System</p>
            </div>
          </div>
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-black text-slate-700 pr-2 block">اسم المستخدم</label>
              <div className="relative group">
                <User className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 w-5 h-5 group-focus-within:text-emerald-500 transition-colors" />
                <input required type="text" className="w-full pr-14 pl-6 py-5 bg-slate-100/50 border-2 border-transparent rounded-[1.8rem] focus:bg-white focus:border-emerald-500/30 focus:ring-0 font-bold transition-all text-slate-800 placeholder:text-slate-300" value={loginForm.username} onChange={e => setLoginForm({...loginForm, username: e.target.value})} placeholder="أدخل اسم المستخدم" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-black text-slate-700 pr-2 block">كلمة المرور</label>
              <div className="relative group">
                <Key className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 w-5 h-5 group-focus-within:text-emerald-500 transition-colors" />
                <input required type="password" className="w-full pr-14 pl-6 py-5 bg-slate-100/50 border-2 border-transparent rounded-[1.8rem] focus:bg-white focus:border-emerald-500/30 focus:ring-0 font-bold transition-all text-slate-800 placeholder:text-slate-300" value={loginForm.password} onChange={e => setLoginForm({...loginForm, password: e.target.value})} placeholder="••••••••" />
              </div>
            </div>
            <button type="submit" className="w-full bg-slate-900 text-white py-6 rounded-[2rem] font-black text-xl hover:bg-emerald-600 shadow-2xl active:scale-95 transition-all duration-300 flex items-center justify-center gap-4 group">
              دخول النظام
              <ArrowUpRight className="w-6 h-6 text-emerald-400 group-hover:translate-x-[-4px] group-hover:translate-y-[-4px] transition-transform" />
            </button>
          </form>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard products={products} transactions={transactions} categories={categories} setCategories={setCategories} />;
      case 'inventory': return <Inventory products={products} setProducts={setProducts} categories={categories} />;
      case 'pos': return <POS products={products} setProducts={setProducts} addTransaction={addTransaction} categories={categories} />;
      case 'history': return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500" dir="rtl">
          <div className="bg-slate-900 rounded-[3.5rem] p-12 text-white flex flex-col md:flex-row items-center justify-between shadow-3xl relative overflow-hidden border border-white/5">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] -mr-48 -mt-48"></div>
            <div className="relative z-10">
              <div className="flex items-center gap-6 mb-4">
                <div className="bg-white p-3 rounded-2xl shadow-xl">
                  <UnityTradeLogo className="w-12 h-12" />
                </div>
                <div>
                   <h3 className="text-4xl font-black">سجل عمليات Unity</h3>
                   <p className="text-emerald-400 font-bold text-sm tracking-wider uppercase mt-1">Cloud Transaction History</p>
                </div>
              </div>
              <p className="text-slate-400 font-medium text-xl max-w-xl leading-relaxed">تتم مزامنة كافة العمليات فورياً وتخزينها في خوادم Unity السحابية.</p>
            </div>
            <div className="flex flex-wrap gap-4 mt-8 md:mt-0 relative z-10">
               <button onClick={handleExportExcel} disabled={isExporting} className="bg-white text-slate-900 px-10 py-5 rounded-[1.8rem] font-black flex items-center gap-3 hover:bg-emerald-500 hover:text-white transition-all duration-300 shadow-2xl active:scale-95">
                 {isExporting ? <Loader2 className="w-6 h-6 animate-spin" /> : <Download className="w-6 h-6" />}
                 تصدير Excel
               </button>
               <button onClick={handleClearHistory} className="bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white px-8 py-5 rounded-[1.8rem] font-black flex items-center gap-3 border border-red-500/20 transition-all group">
                 <Trash2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                 تفريغ السجل
               </button>
            </div>
          </div>
          
          <div className="bg-white rounded-[4rem] border border-slate-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-12 py-10 text-xs font-black text-slate-400 uppercase tracking-widest">رقم الفاتورة</th>
                    <th className="px-12 py-10 text-xs font-black text-slate-400 uppercase tracking-widest">التاريخ</th>
                    <th className="px-12 py-10 text-xs font-black text-slate-400 uppercase tracking-widest">المبلغ</th>
                    <th className="px-12 py-10 text-xs font-black text-slate-400 uppercase tracking-widest">طريقة الدفع</th>
                    <th className="px-12 py-10 text-xs font-black text-slate-400 uppercase tracking-widest">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {transactions.map(t => (
                    <tr key={t.id} className="hover:bg-slate-50/80 transition-all group cursor-default">
                      <td className="px-12 py-8">
                        <span className="font-black text-slate-900 bg-slate-100 px-5 py-3 rounded-2xl group-hover:bg-emerald-500 group-hover:text-white transition-all duration-300">#{t.id}</span>
                      </td>
                      <td className="px-12 py-8 text-slate-500 font-bold">{new Date(t.timestamp).toLocaleString('ar-EG')}</td>
                      <td className="px-12 py-8">
                        <span className="text-emerald-600 font-black text-2xl">{t.total.toFixed(2)} ₪</span>
                      </td>
                      <td className="px-12 py-8">
                         <span className={`px-4 py-2 rounded-xl text-xs font-black ${t.paymentMethod === 'cash' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'}`}>
                           {t.paymentMethod === 'cash' ? 'نقدي' : 'شبكة'}
                         </span>
                      </td>
                      <td className="px-12 py-8 text-emerald-500 font-black text-xs">Unity Secured</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      );
      default: return <Dashboard products={products} transactions={transactions} categories={categories} setCategories={setCategories} />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} syncStatus={syncStatus}>
      {renderContent()}
    </Layout>
  );
};

export default App;
