```react
import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  FileText,
  Settings,
  Shield,
  Lock,
  Plus,
  Trash2,
  Edit3,
  Search,
  Download,
  Upload,
  Printer,
  Share2,
  Copy,
  Eye,
  EyeOff,
  Headphones,
  MessageSquare,
  Phone,
  Mail,
  Building2,
  Image as ImageIcon,
  LogOut,
  Ban,
  CheckCircle,
  Palette,
  User,
  Store,
  AlertTriangle,
  TrendingUp,
  IndianRupee,
  X,
  Menu,
  Smartphone,
  Laptop,
  Globe,
  Check,
  UserPlus,
  Sliders,
  ArrowLeft,
} from 'lucide-react';

// ============================================================================
// SAFE UTILITIES & STORAGE HELPERS
// ============================================================================

const STORAGE_KEY = 'mystore_pro_client_v5_data';

const getRelativeDate = (daysOffset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split('T')[0];
};

const formatINR = (num) => {
  const n = Number(num) || 0;
  return '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
};

const loadLocalData = (fallback) => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.stores) && parsed.stores.length > 0) {
      return parsed;
    }
    return fallback;
  } catch {
    return fallback;
  }
};

const saveLocalData = (data) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or sandbox errors
  }
};

const copyTextSafely = async (text) => {
  const value = String(text || '');
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {}
  try {
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, value.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
};

const buildWhatsAppUrl = (text, phone = '') => {
  const clean = String(phone || '').replace(/\D/g, '');
  const encoded = encodeURIComponent(String(text || ''));
  if (clean.length >= 10) {
    const full = clean.length === 10 ? `91${clean}` : clean;
    return `https://api.whatsapp.com/send?phone=${full}&text=${encoded}`;
  }
  return `https://api.whatsapp.com/send?text=${encoded}`;
};

// ============================================================================
// THEMES, BILINGUAL LABELS & PERMISSIONS
// ============================================================================

const THEMES = {
  indigo: { name: 'Indigo', bg: 'bg-indigo-600', hover: 'hover:bg-indigo-700', light: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-200' },
  blue: { name: 'Blue', bg: 'bg-blue-600', hover: 'hover:bg-blue-700', light: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200' },
  emerald: { name: 'Emerald', bg: 'bg-emerald-600', hover: 'hover:bg-emerald-700', light: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200' },
  purple: { name: 'Purple', bg: 'bg-purple-600', hover: 'hover:bg-purple-700', light: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200' },
  rose: { name: 'Rose', bg: 'bg-rose-600', hover: 'hover:bg-rose-700', light: 'bg-rose-50', text: 'text-rose-600', border: 'border-rose-200' },
};

const LABELS = {
  en: {
    dashboard: 'Dashboard',
    pos: 'Quick POS',
    inventory: 'Inventory',
    udhar: 'Udhar Khata',
    reports: 'GST & Reports',
    staffAccess: 'Staff & Access',
    share: 'Share App',
    support: 'Customer Service',
    settings: 'Store Settings',
    todaySales: "Today's Sales",
    netProfit: 'Net Profit',
    pendingUdhar: 'Pending Udhar',
    alerts: 'Stock & Expiry Alerts',
    restricted: 'Restricted Access',
    checkout: 'Complete Bill',
  },
  hi: {
    dashboard: 'डैशबोर्ड',
    pos: 'बिलिंग (POS)',
    inventory: 'स्टॉक / इन्वेंटरी',
    udhar: 'उधार खाता',
    reports: 'GST व रिपोर्ट्स',
    staffAccess: 'स्टाफ व एक्सेस',
    share: 'ऐप शेयर करें',
    support: 'कस्टमर सर्विस',
    settings: 'स्टोर सेटिंग्स',
    todaySales: 'आज की बिक्री',
    netProfit: 'शुद्ध मुनाफ़ा',
    pendingUdhar: 'बकाया उधार',
    alerts: 'स्टॉक व एक्सपायरी अलर्ट',
    restricted: 'एक्सेस प्रतिबंधित है',
    checkout: 'बिल पूरा करें',
  },
};

const DEFAULT_STAFF_PERMS = {
  posBilling: true,
  giveDiscount: false,
  viewProfit: false,
  manageInventory: false,
  manageUdhar: false,
  viewReports: false,
  customerSupport: false,
  shareApp: false,
};

const STAFF_PERM_LIST = [
  { key: 'posBilling', label: 'POS Billing', desc: 'Create bills, print & share on WhatsApp' },
  { key: 'giveDiscount', label: 'Give Discount', desc: 'Apply item % discount on POS' },
  { key: 'viewProfit', label: 'View Profit & Buy Price', desc: 'See net profit & purchase rates' },
  { key: 'manageInventory', label: 'Manage Inventory', desc: 'Add/edit/delete products & CSV upload' },
  { key: 'manageUdhar', label: 'Manage Udhar', desc: 'Customer khata, Jama/Udhar & reminders' },
  { key: 'viewReports', label: 'View Reports', desc: 'GSTR-1 summary & JSON backup/restore' },
  { key: 'customerSupport', label: 'Customer Support', desc: 'Raise tickets & contact support' },
  { key: 'shareApp', label: 'Share App', desc: 'Access Share App & Digital Card hub' },
];

// ============================================================================
// INITIAL DEMO DATA
// ============================================================================

const INITIAL_DATA = {
  supportInfo: {
    companyName: 'MyStore Support Desk',
    phone: '+91 98100 12345',
    whatsapp: '919810012345',
    email: 'support@mystorepro.in',
  },
  companies: [
    {
      id: 'comp-balaji-01',
      name: 'Shree Balaji Retail Group',
      ownerName: 'Mukesh Agarwal',
      phone: '+91 98390 55443',
      managerId: 'comp1',
      managerPass: 'comp123',
      status: 'active',
    },
  ],
  stores: [
    {
      id: 'store-balaji-01',
      companyId: 'comp-balaji-01',
      name: 'Balaji Kirana & Supermart',
      ownerName: 'Rajesh Sharma',
      phone: '+91 98765 43210',
      address: 'Gomti Nagar, Lucknow, UP',
      gstin: '09AABCS1429B1Z5',
      upiId: 'balajimart@upi',
      theme: 'indigo',
      language: 'en',
      status: 'active',
      adminId: 'admin1',
      adminPass: 'admin123',
      staff: [
        {
          id: 'stf-1',
          name: 'Rahul Kumar',
          phone: '9839001122',
          roleTitle: 'Cashier',
          staffId: 'rahul_pos',
          password: '1234',
          status: 'active',
          permissions: {
            posBilling: true,
            giveDiscount: false,
            viewProfit: false,
            manageInventory: false,
            manageUdhar: false,
            viewReports: false,
            customerSupport: false,
            shareApp: false,
          },
        },
      ],
      products: [
        { id: 'p1', name: 'Aashirvaad Atta 5kg', sku: 'KIR-101', category: 'Groceries', purchasePrice: 215, sellingPrice: 245, gstRate: 5, stock: 28, lowStockAlert: 10, expiryDate: getRelativeDate(120), image: '' },
        { id: 'p2', name: 'Fortune Mustard Oil 1L', sku: 'KIR-102', category: 'Oil & Ghee', purchasePrice: 138, sellingPrice: 162, gstRate: 5, stock: 7, lowStockAlert: 10, expiryDate: getRelativeDate(90), image: '' },
        { id: 'p3', name: 'Tata Tea Gold 500g', sku: 'KIR-103', category: 'Beverages', purchasePrice: 240, sellingPrice: 285, gstRate: 5, stock: 19, lowStockAlert: 8, expiryDate: getRelativeDate(18), image: '' },
        { id: 'p4', name: 'Surf Excel Matic 1kg', sku: 'KIR-104', category: 'Household', purchasePrice: 195, sellingPrice: 235, gstRate: 18, stock: 22, lowStockAlert: 8, expiryDate: getRelativeDate(240), image: '' },
        { id: 'p5', name: 'Amul Butter 500g', sku: 'KIR-105', category: 'Dairy', purchasePrice: 255, sellingPrice: 285, gstRate: 12, stock: 5, lowStockAlert: 10, expiryDate: getRelativeDate(10), image: '' },
      ],
      customers: [
        {
          id: 'c1',
          name: 'Amit Verma',
          phone: '9839011223',
          balance: 1450,
          transactions: [
            { id: 't1', date: getRelativeDate(-5), type: 'udhar', amount: 2000, note: 'Monthly Ration' },
            { id: 't2', date: getRelativeDate(-2), type: 'jama', amount: 550, note: 'UPI Payment' },
          ],
        },
        {
          id: 'c2',
          name: 'Sunita Devi',
          phone: '9415099887',
          balance: 680,
          transactions: [{ id: 't3', date: getRelativeDate(-3), type: 'udhar', amount: 680, note: 'Groceries' }],
        },
      ],
      invoices: [
        {
          id: 'INV-1001',
          date: getRelativeDate(0),
          customerName: 'Walk-in Customer',
          customerPhone: '',
          paymentMode: 'UPI',
          items: [
            { id: 'p1', name: 'Aashirvaad Atta 5kg', qty: 2, sellingPrice: 245, purchasePrice: 215, gstRate: 5, discount: 0 },
            { id: 'p3', name: 'Tata Tea Gold 500g', qty: 1, sellingPrice: 285, purchasePrice: 240, gstRate: 5, discount: 0 },
          ],
          subtotal: 738.1,
          gstTotal: 36.9,
          total: 775,
          profit: 105,
        },
      ],
      tickets: [
        {
          id: 'TKT-101',
          subject: '58mm Thermal Printer Margin Setup',
          message: 'How do I set 58mm width in Chrome print preview?',
          status: 'Open',
          createdAt: getRelativeDate(-1),
        },
      ],
    },
    {
      id: 'store-balaji-02',
      companyId: 'comp-balaji-01',
      name: 'Balaji Medicos & Pharmacy',
      ownerName: 'Dr. Vivek Gupta',
      phone: '+91 91234 56789',
      address: 'Hazratganj, Lucknow, UP',
      gstin: '09AAECA4521M1Z2',
      upiId: 'balajimed@upi',
      theme: 'emerald',
      language: 'en',
      status: 'active',
      adminId: 'admin2',
      adminPass: 'admin123',
      staff: [
        {
          id: 'stf-2',
          name: 'Neha Singh',
          phone: '9838112233',
          roleTitle: 'Pharmacist',
          staffId: 'neha_med',
          password: '1234',
          status: 'active',
          permissions: { ...DEFAULT_STAFF_PERMS, manageInventory: true },
        },
      ],
      products: [
        { id: 'm1', name: 'Dolo 650mg Strip (15 Tabs)', sku: 'MED-201', category: 'Tablets', purchasePrice: 24, sellingPrice: 34, gstRate: 12, stock: 85, lowStockAlert: 20, expiryDate: getRelativeDate(210), image: '' },
        { id: 'm2', name: 'Azithral 500mg (5 Tabs)', sku: 'MED-202', category: 'Antibiotics', purchasePrice: 92, sellingPrice: 120, gstRate: 12, stock: 9, lowStockAlert: 15, expiryDate: getRelativeDate(20), image: '' },
      ],
      customers: [
        { id: 'mc1', name: 'Ramesh Tiwari', phone: '9838044556', balance: 420, transactions: [{ id: 'mt1', date: getRelativeDate(-2), type: 'udhar', amount: 420, note: 'Medicines' }] },
      ],
      invoices: [
        {
          id: 'MED-501',
          date: getRelativeDate(0),
          customerName: 'Walk-in Patient',
          customerPhone: '',
          paymentMode: 'Cash',
          items: [{ id: 'm1', name: 'Dolo 650mg Strip (15 Tabs)', qty: 4, sellingPrice: 34, purchasePrice: 24, gstRate: 12, discount: 0 }],
          subtotal: 121.43,
          gstTotal: 14.57,
          total: 136,
          profit: 40,
        },
      ],
      tickets: [],
    },
  ],
};

// ============================================================================
// MAIN APPLICATION (100% CLIENT-ONLY, ZERO EXTERNAL DEPENDENCIES)
// ============================================================================

export default function App() {
  const [data, setData] = useState(() => loadLocalData(INITIAL_DATA));
  // session: null | { type: 'admin', storeId } | { type: 'staff', storeId, staffId } | { type: 'company', companyId, viewingStoreId? }
  const [session, setSession] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    saveLocalData(data);
  }, [data]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToast({ message, type, id });
    setTimeout(() => setToast((prev) => (prev && prev.id === id ? null : prev)), 3000);
  }, []);

  const updateStore = useCallback((storeId, updater) => {
    setData((prev) => ({
      ...prev,
      stores: prev.stores.map((s) =>
        s.id === storeId ? (typeof updater === 'function' ? updater(s) : { ...s, ...updater }) : s
      ),
    }));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {!session ? (
        <LoginScreen
          companies={data.companies}
          stores={data.stores}
          onLogin={(nextSession, msg) => {
            setSession(nextSession);
            showToast(msg);
          }}
        />
      ) : session.type === 'company' && !session.viewingStoreId ? (
        <CompanyManagerDashboard
          company={data.companies.find((c) => c.id === session.companyId) || data.companies[0]}
          branches={data.stores.filter((s) => s.companyId === session.companyId)}
          onOpenBranch={(storeId) => setSession((prev) => ({ ...prev, viewingStoreId: storeId }))}
          onLogout={() => {
            setSession(null);
            showToast('Logged out safely');
          }}
        />
      ) : (
        <StoreApp
          supportInfo={data.supportInfo}
          store={
            data.stores.find(
              (s) => s.id === (session.type === 'company' ? session.viewingStoreId : session.storeId)
            ) || data.stores[0]
          }
          session={session}
          onBackToCompany={() => setSession((prev) => ({ ...prev, viewingStoreId: null }))}
          updateStore={(updater) => {
            const targetId = session.type === 'company' ? session.viewingStoreId : session.storeId;
            updateStore(targetId, updater);
          }}
          onLogout={() => {
            setSession(null);
            showToast('Logged out safely');
          }}
          showToast={showToast}
        />
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-[100]">
          <div
            className={`px-4 py-3 rounded-xl shadow-xl text-xs font-bold text-white flex items-center gap-2 ${
              toast.type === 'error' ? 'bg-rose-600' : 'bg-slate-900'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertTriangle className="w-4 h-4" />
            ) : (
              <CheckCircle className="w-4 h-4 text-emerald-400" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 1. 3-TAB LOGIN SCREEN WITH 1-CLICK AUTO-FILL DEMO
// ============================================================================

function LoginScreen({ companies, stores, onLogin }) {
  const [tab, setTab] = useState('admin'); // 'admin' | 'staff' | 'company'
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const handleAutoFill = () => {
    setError('');
    if (tab === 'admin') {
      setLoginId('admin1');
      setPassword('admin123');
    } else if (tab === 'staff') {
      setLoginId('rahul_pos');
      setPassword('1234');
    } else {
      setLoginId('comp1');
      setPassword('comp123');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const cleanId = loginId.trim().toLowerCase();

    if (tab === 'admin') {
      const store = stores.find((s) => s.adminId.toLowerCase() === cleanId && s.adminPass === password);
      if (!store) return setError('Invalid Store Admin ID or Password.');
      onLogin({ type: 'admin', storeId: store.id }, `Welcome to ${store.name} (Admin)`);
    } else if (tab === 'staff') {
      let matchedStore = null;
      let matchedStaff = null;
      for (const s of stores) {
        const stf = (s.staff || []).find((m) => m.staffId.toLowerCase() === cleanId && m.password === password);
        if (stf) {
          matchedStore = s;
          matchedStaff = stf;
          break;
        }
      }
      if (!matchedStaff) return setError('Invalid Staff ID or PIN.');
      if (matchedStaff.status === 'blocked') return setError('Your Staff access is blocked by Store Admin.');
      onLogin(
        { type: 'staff', storeId: matchedStore.id, staffId: matchedStaff.id },
        `Welcome ${matchedStaff.name} (${matchedStaff.roleTitle})`
      );
    } else {
      const comp = companies.find((c) => c.managerId.toLowerCase() === cleanId && c.managerPass === password);
      if (!comp) return setError('Invalid Company Manager ID or Password.');
      onLogin({ type: 'company', companyId: comp.id, viewingStoreId: null }, `Welcome to ${comp.name}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mx-auto shadow-lg">
            <Store className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-slate-900">MyStore Pro</h1>
          <p className="text-xs text-slate-500 font-medium">Offline-First Retail Billing, Inventory & Udhar</p>
        </div>

        {/* 3 Role Tabs */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-2xl">
          {[
            { id: 'admin', label: 'Store Admin', icon: Store },
            { id: 'staff', label: 'Store Staff', icon: Users },
            { id: 'company', label: 'Company', icon: Building2 },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setError('');
                  setLoginId('');
                  setPassword('');
                }}
                className={`py-2.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition ${
                  tab === item.id ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {item.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              {tab === 'admin' ? 'Store Admin ID' : tab === 'staff' ? 'Staff Login ID' : 'Company Manager ID'}
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder={tab === 'admin' ? 'admin1' : tab === 'staff' ? 'rahul_pos' : 'comp1'}
                className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              {tab === 'staff' ? 'Password / PIN' : 'Password'}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-600 text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm shadow-md transition"
          >
            Login to {tab === 'admin' ? 'Store Admin' : tab === 'staff' ? 'Staff POS' : 'Company Portal'}
          </button>
        </form>

        {/* 1-Click Auto-Fill Demo Box */}
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
          <div className="text-left">
            <p className="text-[10px] font-bold uppercase text-slate-400">Instant Demo Access</p>
            <p className="text-xs font-mono text-slate-700">
              {tab === 'admin' ? 'admin1 / admin123' : tab === 'staff' ? 'rahul_pos / 1234' : 'comp1 / comp123'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleAutoFill}
            className="px-3 py-2 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-700 font-bold text-xs shrink-0"
          >
            Auto-Fill Demo
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 2. COMPANY MANAGER DASHBOARD
// ============================================================================

function CompanyManagerDashboard({ company, branches, onOpenBranch, onLogout }) {
  const [mobileMenu, setMobileMenu] = useState(false);

  const summary = useMemo(() => {
    const today = getRelativeDate(0);
    let todaySales = 0;
    let lowStockCount = 0;
    let totalStaff = 0;
    branches.forEach((b) => {
      todaySales += (b.invoices || []).filter((i) => i.date === today).reduce((s, i) => s + Number(i.total || 0), 0);
      lowStockCount += (b.products || []).filter((p) => Number(p.stock) <= Number(p.lowStockAlert || 5)).length;
      totalStaff += (b.staff || []).length;
    });
    return { todaySales, lowStockCount, totalStaff };
  }, [branches]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-white border-r border-slate-200 flex-col justify-between p-4 shrink-0">
        <div className="space-y-5">
          <div className="flex items-center gap-3 px-1">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-black text-sm text-slate-900 truncate">{company.name}</h1>
              <p className="text-[11px] text-slate-500 truncate">Company Portal</p>
            </div>
          </div>
          <div className="space-y-1">
            <div className="px-3 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-2.5">
              <LayoutDashboard className="w-4 h-4" /> All Branches Overview
            </div>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-2"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <button onClick={() => setMobileMenu(true)} className="lg:hidden p-2 rounded-xl bg-slate-100 text-slate-700">
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="font-extrabold text-sm sm:text-base text-slate-900">{company.name}</h2>
              <p className="text-[11px] text-slate-500">Director: {company.ownerName} • {branches.length} Branches</p>
            </div>
          </div>
          <button onClick={onLogout} className="lg:hidden px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold text-slate-700">
            Logout
          </button>
        </header>

        {mobileMenu && (
          <div className="fixed inset-0 z-50 bg-black/60 lg:hidden flex">
            <div className="w-64 bg-white h-full p-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="font-extrabold text-sm">{company.name}</span>
                  <button onClick={() => setMobileMenu(false)}><X className="w-5 h-5" /></button>
                </div>
                <div className="px-3 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-2">
                  <LayoutDashboard className="w-4 h-4" /> All Branches
                </div>
              </div>
              <button onClick={onLogout} className="w-full py-2.5 rounded-xl bg-slate-100 text-xs font-bold flex items-center justify-center gap-2">
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
            <div className="flex-1" onClick={() => setMobileMenu(false)} />
          </div>
        )}

        <main className="p-4 sm:p-6 space-y-6 max-w-6xl w-full mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-xs font-bold text-slate-500">Today's Group Sales</p>
              <p className="text-2xl font-black text-indigo-600 mt-1">{formatINR(summary.todaySales)}</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-xs font-bold text-slate-500">Active Branches</p>
              <p className="text-2xl font-black text-emerald-600 mt-1">{branches.length}</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-xs font-bold text-slate-500">Total Staff</p>
              <p className="text-2xl font-black text-slate-900 mt-1">{summary.totalStaff}</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-xs font-bold text-slate-500">Stock Alerts</p>
              <p className="text-2xl font-black text-amber-600 mt-1">{summary.lowStockCount}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {branches.map((b) => {
              const today = getRelativeDate(0);
              const bToday = (b.invoices || []).filter((i) => i.date === today).reduce((s, i) => s + Number(i.total || 0), 0);
              const lowCount = (b.products || []).filter((p) => Number(p.stock) <= Number(p.lowStockAlert || 5)).length;
              return (
                <div key={b.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className="font-extrabold text-base text-slate-900">{b.name}</h3>
                      <p className="text-xs text-slate-500">{b.address} • {b.ownerName}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-700">
                      {b.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-xl text-center">
                    <div>
                      <p className="text-[10px] text-slate-500 font-semibold">Today Sales</p>
                      <p className="font-black text-sm text-indigo-600">{formatINR(bToday)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 font-semibold">Staff Count</p>
                      <p className="font-black text-sm text-slate-800">{(b.staff || []).length}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 font-semibold">Low Stock</p>
                      <p className="font-black text-sm text-amber-600">{lowCount}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => onOpenBranch(b.id)}
                    className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs"
                  >
                    Open Live Branch Dashboard
                  </button>
                </div>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
}

// ============================================================================
// 3. STORE APP WORKSPACE (ADMIN & STAFF RBAC)
// ============================================================================

function StoreApp({ supportInfo, store, session, onBackToCompany, updateStore, onLogout, showToast }) {
  const isStaff = session.type === 'staff';
  const isCompanyView = session.type === 'company';
  const activeStaff = isStaff ? (store.staff || []).find((m) => m.id === session.staffId) : null;

  const perms = useMemo(() => {
    if (!isStaff) {
      return {
        posBilling: true,
        giveDiscount: true,
        viewProfit: true,
        manageInventory: true,
        manageUdhar: true,
        viewReports: true,
        customerSupport: true,
        shareApp: true,
      };
    }
    return { ...DEFAULT_STAFF_PERMS, ...(activeStaff?.permissions || {}) };
  }, [isStaff, activeStaff]);

  const [activeTab, setActiveTab] = useState(isStaff && perms.posBilling ? 'pos' : 'dashboard');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [invoiceModal, setInvoiceModal] = useState(null);

  const theme = THEMES[store.theme] || THEMES.indigo;
  const lang = store.language || 'en';
  const t = LABELS[lang] || LABELS.en;

  const navItems = [
    { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard, show: true },
    { id: 'pos', label: t.pos, icon: ShoppingCart, show: perms.posBilling },
    { id: 'inventory', label: t.inventory, icon: Package, show: true },
    { id: 'udhar', label: t.udhar, icon: Users, show: perms.manageUdhar },
    { id: 'reports', label: t.reports, icon: FileText, show: perms.viewReports },
    { id: 'staffAccess', label: t.staffAccess, icon: UserPlus, show: !isStaff && !isCompanyView },
    { id: 'share', label: t.share, icon: Share2, show: perms.shareApp },
    { id: 'support', label: t.support, icon: Headphones, show: perms.customerSupport },
    { id: 'settings', label: t.settings, icon: Settings, show: !isStaff },
  ].filter((n) => n.show);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-white border-r border-slate-200 flex-col justify-between p-4 shrink-0">
        <div className="space-y-5">
          <div className="flex items-center gap-3 px-1">
            <div className={`w-10 h-10 rounded-xl ${theme.bg} text-white flex items-center justify-center shadow`}>
              <Store className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-extrabold text-sm text-slate-900 truncate">{store.name}</h1>
              <p className="text-[11px] text-slate-500 truncate">
                {isStaff ? `Staff: ${activeStaff?.name || 'User'}` : isCompanyView ? 'Company View' : 'Store Admin'}
              </p>
            </div>
          </div>

          {isCompanyView && (
            <button
              onClick={onBackToCompany}
              className="w-full py-2 px-3 rounded-xl bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center gap-1.5 border border-indigo-200"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Company
            </button>
          )}

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition ${
                    active ? `${theme.bg} text-white shadow-sm` : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <button
          onClick={onLogout}
          className="w-full py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-2"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between gap-2 sticky top-0 z-30">
          <div className="flex items-center gap-2.5">
            <button onClick={() => setMobileMenu(true)} className="lg:hidden p-2 rounded-xl bg-slate-100 text-slate-700">
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="font-extrabold text-sm sm:text-base text-slate-900 leading-tight">
                {navItems.find((n) => n.id === activeTab)?.label || store.name}
              </h2>
              <p className="text-[10px] text-slate-500 hidden sm:block">{store.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {perms.shareApp && (
              <button
                onClick={() => setActiveTab('share')}
                className="px-2.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-1"
              >
                <Share2 className="w-3.5 h-3.5" /> <span className="hidden sm:inline">{t.share}</span>
              </button>
            )}
            <button
              onClick={() => updateStore({ language: lang === 'en' ? 'hi' : 'en' })}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700"
            >
              {lang === 'en' ? 'हिन्दी' : 'EN'}
            </button>
            <span className="px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-indigo-600" />
              {isStaff ? activeStaff?.roleTitle || 'Staff' : 'Admin'}
            </span>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileMenu && (
          <div className="fixed inset-0 z-50 bg-black/60 lg:hidden flex">
            <div className="w-72 bg-white h-full p-4 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-base text-slate-900">{store.name}</span>
                  <button onClick={() => setMobileMenu(false)}><X className="w-5 h-5" /></button>
                </div>
                {isCompanyView && (
                  <button
                    onClick={() => {
                      setMobileMenu(false);
                      onBackToCompany();
                    }}
                    className="w-full py-2 rounded-xl bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back to Company
                  </button>
                )}
                <div className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveTab(item.id);
                          setMobileMenu(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold ${
                          activeTab === item.id ? `${theme.bg} text-white` : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <Icon className="w-4 h-4" /> {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <button
                onClick={() => {
                  setMobileMenu(false);
                  onLogout();
                }}
                className="w-full py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 mt-4"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
            <div className="flex-1" onClick={() => setMobileMenu(false)} />
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
          {activeTab === 'dashboard' && <DashboardView store={store} perms={perms} theme={theme} t={t} onNavigate={setActiveTab} />}
          {activeTab === 'pos' && perms.posBilling && (
            <POSView store={store} perms={perms} theme={theme} t={t} updateStore={updateStore} onOpenInvoice={setInvoiceModal} showToast={showToast} />
          )}
          {activeTab === 'inventory' && (
            <InventoryView store={store} perms={perms} theme={theme} updateStore={updateStore} showToast={showToast} />
          )}
          {activeTab === 'udhar' && perms.manageUdhar && (
            <UdharView store={store} theme={theme} updateStore={updateStore} showToast={showToast} />
          )}
          {activeTab === 'reports' && perms.viewReports && (
            <ReportsView store={store} theme={theme} updateStore={updateStore} onOpenInvoice={setInvoiceModal} showToast={showToast} />
          )}
          {activeTab === 'staffAccess' && !isStaff && !isCompanyView && (
            <StaffAccessView store={store} theme={theme} updateStore={updateStore} showToast={showToast} />
          )}
          {activeTab === 'share' && perms.shareApp && (
            <ShareAppHubView store={store} theme={theme} showToast={showToast} />
          )}
          {activeTab === 'support' && perms.customerSupport && (
            <CustomerServiceView supportInfo={supportInfo} store={store} theme={theme} updateStore={updateStore} showToast={showToast} />
          )}
          {activeTab === 'settings' && !isStaff && (
            <StoreSettingsView store={store} theme={theme} updateStore={updateStore} showToast={showToast} />
          )}
        </main>
      </div>

      {invoiceModal && (
        <InvoiceModal bill={invoiceModal} store={store} onClose={() => setInvoiceModal(null)} showToast={showToast} />
      )}
    </div>
  );
}

// ============================================================================
// MODULE: DASHBOARD
// ============================================================================

function DashboardView({ store, perms, theme, t, onNavigate }) {
  const today = getRelativeDate(0);
  const todayInvoices = (store.invoices || []).filter((i) => i.date === today);
  const todaySales = todayInvoices.reduce((s, i) => s + Number(i.total || 0), 0);
  const todayProfit = todayInvoices.reduce((s, i) => s + Number(i.profit || 0), 0);
  const pendingUdhar = (store.customers || []).reduce((s, c) => s + Math.max(0, Number(c.balance || 0)), 0);

  const lowStock = (store.products || []).filter((p) => Number(p.stock) <= Number(p.lowStockAlert || 5));
  const expiring = (store.products || []).filter((p) => p.expiryDate && (new Date(p.expiryDate) - new Date()) / 86400000 <= 30);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center">
            <p className="text-xs font-bold text-slate-500">{t.todaySales}</p>
            <IndianRupee className={`w-4 h-4 ${theme.text}`} />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{formatINR(todaySales)}</p>
          <p className="text-[11px] text-slate-500 mt-1">{todayInvoices.length} bills today</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center">
            <p className="text-xs font-bold text-slate-500">{t.netProfit}</p>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          {perms.viewProfit ? (
            <>
              <p className="text-2xl font-black text-emerald-600 mt-2">{formatINR(todayProfit)}</p>
              <p className="text-[11px] text-slate-500 mt-1">Authorized profit view</p>
            </>
          ) : (
            <p className="text-xs font-bold text-amber-600 mt-3 flex items-center gap-1.5">
              <Lock className="w-4 h-4" /> {t.restricted}
            </p>
          )}
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center">
            <p className="text-xs font-bold text-slate-500">{t.pendingUdhar}</p>
            <Users className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-black text-rose-600 mt-2">{formatINR(pendingUdhar)}</p>
          <p className="text-[11px] text-slate-500 mt-1">{(store.customers || []).length} customers</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center">
            <p className="text-xs font-bold text-slate-500">{t.alerts}</p>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-black text-amber-600 mt-2">{lowStock.length + expiring.length}</p>
          <p className="text-[11px] text-slate-500 mt-1">{lowStock.length} Low Stock • {expiring.length} Expiring</p>
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" /> Stock & Expiry Alerts
          </h3>
          {perms.posBilling && (
            <button onClick={() => onNavigate('pos')} className={`px-3 py-1.5 rounded-xl text-white text-xs font-bold ${theme.bg}`}>
              + Quick POS Bill
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {lowStock.map((p) => (
            <div key={`ls-${p.id}`} className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex justify-between items-center text-xs">
              <div>
                <p className="font-bold text-slate-900">{p.name}</p>
                <p className="text-[10px] text-amber-700">Stock: {p.stock} (Alert ≤ {p.lowStockAlert})</p>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-amber-200 text-amber-900 font-bold text-[10px]">LOW STOCK</span>
            </div>
          ))}
          {expiring.map((p) => (
            <div key={`ex-${p.id}`} className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex justify-between items-center text-xs">
              <div>
                <p className="font-bold text-slate-900">{p.name}</p>
                <p className="text-[10px] text-rose-700">Expires on: {p.expiryDate}</p>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-rose-200 text-rose-900 font-bold text-[10px]">EXPIRING</span>
            </div>
          ))}
          {lowStock.length === 0 && expiring.length === 0 && (
            <p className="text-xs text-slate-400 col-span-2 text-center py-6">All inventory levels & expiry dates are healthy!</p>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE: QUICK POS BILLING
// ============================================================================

function POSView({ store, perms, theme, t, updateStore, onOpenInvoice, showToast }) {
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('All');
  const [cart, setCart] = useState([]);
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [walkInName, setWalkInName] = useState('');
  const [walkInPhone, setWalkInPhone] = useState('');

  const categories = useMemo(() => ['All', ...new Set((store.products || []).map((p) => p.category || 'General'))], [store.products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (store.products || []).filter((p) => {
      const matchCat = cat === 'All' || (p.category || 'General') === cat;
      const matchQ = !q || p.name.toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [store.products, search, cat]);

  const addToCart = (prod) => {
    if (prod.stock <= 0) return showToast('Out of stock!', 'error');
    setCart((prev) => {
      const existing = prev.find((i) => i.id === prod.id);
      if (existing) {
        if (existing.qty >= prod.stock) {
          showToast('Reached max available stock', 'error');
          return prev;
        }
        return prev.map((i) => (i.id === prod.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...prod, qty: 1, discount: 0 }];
    });
  };

  const totals = useMemo(() => {
    let total = 0, subtotal = 0, gstTotal = 0, profit = 0;
    cart.forEach((item) => {
      const lineGross = item.sellingPrice * item.qty * (1 - (Number(item.discount) || 0) / 100);
      const base = lineGross / (1 + (Number(item.gstRate) || 0) / 100);
      total += lineGross;
      subtotal += base;
      gstTotal += lineGross - base;
      profit += lineGross - (Number(item.purchasePrice) || 0) * item.qty;
    });
    return {
      subtotal: Number(subtotal.toFixed(2)),
      gstTotal: Number(gstTotal.toFixed(2)),
      total: Number(total.toFixed(2)),
      profit: Number(profit.toFixed(2)),
    };
  }, [cart]);

  const handleCheckout = () => {
    if (cart.length === 0) return showToast('Cart is empty!', 'error');
    if (paymentMode === 'Udhar' && !selectedCustomerId) return showToast('Select a Khata Customer for Udhar!', 'error');

    const cust = (store.customers || []).find((c) => c.id === selectedCustomerId);
    const bill = {
      id: `INV-${Math.floor(1000 + Math.random() * 9000)}`,
      date: getRelativeDate(0),
      customerName: cust ? cust.name : walkInName.trim() || 'Walk-in Customer',
      customerPhone: cust ? cust.phone : walkInPhone.trim(),
      paymentMode,
      items: cart.map((i) => ({
        id: i.id, name: i.name, qty: i.qty, sellingPrice: i.sellingPrice, purchasePrice: i.purchasePrice, gstRate: i.gstRate, discount: i.discount,
      })),
      ...totals,
    };

    updateStore((prev) => ({
      ...prev,
      products: prev.products.map((p) => {
        const bought = cart.find((c) => c.id === p.id);
        return bought ? { ...p, stock: Math.max(0, p.stock - bought.qty) } : p;
      }),
      customers:
        paymentMode === 'Udhar' && cust
          ? prev.customers.map((c) =>
              c.id === cust.id
                ? {
                    ...c,
                    balance: Number(c.balance || 0) + bill.total,
                    transactions: [{ id: `t-${Date.now()}`, date: bill.date, type: 'udhar', amount: bill.total, note: `Bill ${bill.id}` }, ...(c.transactions || [])],
                  }
                : c
            )
          : prev.customers,
      invoices: [bill, ...(prev.invoices || [])],
    }));

    setCart([]);
    setWalkInName('');
    setWalkInPhone('');
    onOpenInvoice(bill);
    showToast(`Bill ${bill.id} generated!`);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      <div className="xl:col-span-7 space-y-4">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search product or SKU..." className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-200 text-sm" />
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {categories.map((c) => (
              <button key={c} onClick={() => setCat(c)} className={`px-3 py-2 rounded-xl text-xs font-bold shrink-0 ${cat === c ? `${theme.bg} text-white` : 'bg-white border border-slate-200 text-slate-600'}`}>
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {filteredProducts.map((p) => (
            <button key={p.id} onClick={() => addToCart(p)} className="bg-white p-3 rounded-2xl border border-slate-200 hover:border-indigo-400 text-left transition shadow-sm flex flex-col justify-between gap-2">
              {p.image ? (
                <img src={p.image} alt={p.name} className="w-full h-24 object-cover rounded-xl bg-slate-100" />
              ) : (
                <div className="w-full h-16 rounded-xl bg-slate-50 flex items-center justify-center text-slate-300">
                  <Package className="w-6 h-6" />
                </div>
              )}
              <div>
                <p className="font-bold text-xs text-slate-900 line-clamp-2">{p.name}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{p.sku} • GST {p.gstRate}%</p>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className={`font-black text-sm ${theme.text}`}>{formatINR(p.sellingPrice)}</span>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${p.stock <= p.lowStockAlert ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>
                  Qty: {p.stock}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h3 className="font-extrabold text-sm text-slate-900">Current Bill ({cart.length} items)</h3>
            {cart.length > 0 && <button onClick={() => setCart([])} className="text-xs font-bold text-rose-600">Clear</button>}
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {cart.map((item) => (
              <div key={item.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-xs text-slate-900 truncate">{item.name}</p>
                  <p className="text-[10px] text-slate-500">{formatINR(item.sellingPrice)} × {item.qty} (GST {item.gstRate}%)</p>
                </div>
                <div className="flex items-center gap-1.5">
                  {perms.giveDiscount && (
                    <input
                      type="number" min="0" max="50" value={item.discount}
                      onChange={(e) => setCart((p) => p.map((x) => (x.id === item.id ? { ...x, discount: Number(e.target.value) } : x)))}
                      className="w-12 px-1.5 py-1 rounded-lg border text-[10px] text-center" title="Discount %"
                    />
                  )}
                  <button onClick={() => setCart((p) => p.map((x) => (x.id === item.id ? { ...x, qty: x.qty - 1 } : x)).filter((x) => x.qty > 0))} className="w-6 h-6 rounded-lg bg-slate-200 font-bold text-xs">-</button>
                  <span className="text-xs font-bold w-5 text-center">{item.qty}</span>
                  <button onClick={() => addToCart(item)} className="w-6 h-6 rounded-lg bg-slate-200 font-bold text-xs">+</button>
                </div>
              </div>
            ))}
            {cart.length === 0 && <p className="text-xs text-slate-400 text-center py-8">Tap any product to add to bill.</p>}
          </div>
        </div>

        <div className="space-y-3 border-t border-slate-200 pt-3">
          <div className="grid grid-cols-4 gap-1.5">
            {['UPI', 'Cash', 'Card', ...(perms.manageUdhar ? ['Udhar'] : [])].map((m) => (
              <button key={m} onClick={() => setPaymentMode(m)} className={`py-2 rounded-xl text-xs font-bold border ${paymentMode === m ? `${theme.bg} text-white border-transparent` : 'bg-slate-50 text-slate-700 border-slate-200'}`}>
                {m}
              </button>
            ))}
          </div>

          {paymentMode === 'Udhar' ? (
            <select value={selectedCustomerId} onChange={(e) => setSelectedCustomerId(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-rose-300 bg-rose-50 text-xs font-bold">
              <option value="">-- Select Khata Customer --</option>
              {(store.customers || []).map((c) => <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>)}
            </select>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Customer Name (Opt.)" value={walkInName} onChange={(e) => setWalkInName(e.target.value)} className="px-3 py-2 rounded-xl border text-xs" />
              <input placeholder="WhatsApp Phone (Opt.)" value={walkInPhone} onChange={(e) => setWalkInPhone(e.target.value)} className="px-3 py-2 rounded-xl border text-xs" />
            </div>
          )}

          <div className="bg-slate-50 p-3 rounded-xl space-y-1 text-xs">
            <div className="flex justify-between text-slate-500"><span>Taxable Value</span><span>{formatINR(totals.subtotal)}</span></div>
            <div className="flex justify-between text-slate-500"><span>CGST + SGST</span><span>{formatINR(totals.gstTotal)}</span></div>
            <div className="flex justify-between font-black text-base text-slate-900 pt-1 border-t border-slate-200">
              <span>Grand Total</span><span>{formatINR(totals.total)}</span>
            </div>
          </div>

          <button onClick={handleCheckout} className={`w-full py-3 rounded-xl text-white font-extrabold text-sm shadow-md ${theme.bg} ${theme.hover}`}>
            {t.checkout} • {formatINR(totals.total)}
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE: INVENTORY (MANUAL IMAGE UPLOAD + CSV BULK UPLOAD)
// ============================================================================

function InventoryView({ store, perms, theme, updateStore, showToast }) {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: '', sku: '', category: 'Groceries', purchasePrice: '', sellingPrice: '', gstRate: 5, stock: '', lowStockAlert: 10, expiryDate: getRelativeDate(180), image: '' });
  const csvRef = useRef(null);

  const openAdd = () => {
    setEditId(null);
    setForm({ name: '', sku: `SKU-${Math.floor(100 + Math.random() * 900)}`, category: 'Groceries', purchasePrice: '', sellingPrice: '', gstRate: 5, stock: 20, lowStockAlert: 10, expiryDate: getRelativeDate(180), image: '' });
    setModalOpen(true);
  };

  const handleImageFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, image: String(reader.result) }));
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const item = {
      ...form,
      id: editId || `p-${Date.now()}`,
      purchasePrice: Number(form.purchasePrice) || 0,
      sellingPrice: Number(form.sellingPrice) || 0,
      gstRate: Number(form.gstRate) || 0,
      stock: Number(form.stock) || 0,
      lowStockAlert: Number(form.lowStockAlert) || 5,
    };
    updateStore((prev) => ({
      ...prev,
      products: editId ? prev.products.map((p) => (p.id === editId ? item : p)) : [item, ...(prev.products || [])],
    }));
    setModalOpen(false);
    showToast(editId ? 'Product updated!' : 'Product added!');
  };

  const downloadSampleCSV = () => {
    const csv = ['Name,SKU,Category,PurchasePrice,SellingPrice,GSTRate,Stock,LowStockAlert,ExpiryDate', 'Parle-G Gold 800g,KIR-201,Biscuits,68,85,18,40,10,2027-06-30'].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'MyStore_Sample_Products.csv';
    a.click();
    showToast('Sample CSV downloaded!');
  };

  const handleCSVUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const lines = String(ev.target?.result || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (lines.length < 2) return showToast('CSV is empty', 'error');
      const imported = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
        if (!cols[0]) continue;
        imported.push({
          id: `csv-${Date.now()}-${i}`, name: cols[0], sku: cols[1] || `IMP-${i}`, category: cols[2] || 'General',
          purchasePrice: Number(cols[3]) || 0, sellingPrice: Number(cols[4]) || 0, gstRate: Number(cols[5]) || 5,
          stock: Number(cols[6]) || 10, lowStockAlert: Number(cols[7]) || 5, expiryDate: cols[8] || getRelativeDate(180), image: '',
        });
      }
      if (!imported.length) return showToast('No valid rows found', 'error');
      updateStore((prev) => ({ ...prev, products: [...imported, ...(prev.products || [])] }));
      showToast(`Imported ${imported.length} products!`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const filtered = (store.products || []).filter((p) => p.name.toLowerCase().includes(search.toLowerCase()) || (p.sku || '').toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search inventory..." className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs" />
        </div>
        {perms.manageInventory && (
          <div className="flex flex-wrap gap-2">
            <button onClick={downloadSampleCSV} className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> Sample CSV
            </button>
            <button onClick={() => csvRef.current?.click()} className="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5" /> Upload CSV
            </button>
            <input ref={csvRef} type="file" accept=".csv,.txt" onChange={handleCSVUpload} className="hidden" />
            <button onClick={openAdd} className={`px-3.5 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 ${theme.bg}`}>
              <Plus className="w-4 h-4" /> Add Product
            </button>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px]">
            <tr>
              <th className="p-3">Product</th>
              <th className="p-3">Category</th>
              {perms.viewProfit && <th className="p-3">Buy ₹</th>}
              <th className="p-3">Sell ₹</th>
              <th className="p-3">GST</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Expiry</th>
              {perms.manageInventory && <th className="p-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="p-3 flex items-center gap-2.5">
                  {p.image ? (
                    <img src={p.image} alt="" className="w-9 h-9 rounded-lg object-cover border" />
                  ) : (
                    <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                  )}
                  <div>
                    <p className="font-bold text-slate-900">{p.name}</p>
                    <p className="text-[10px] text-slate-400">{p.sku}</p>
                  </div>
                </td>
                <td className="p-3 text-slate-600">{p.category}</td>
                {perms.viewProfit && <td className="p-3 font-semibold text-slate-500">{formatINR(p.purchasePrice)}</td>}
                <td className="p-3 font-bold text-slate-900">{formatINR(p.sellingPrice)}</td>
                <td className="p-3">{p.gstRate}%</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${p.stock <= p.lowStockAlert ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>{p.stock}</span>
                </td>
                <td className="p-3 text-slate-600">{p.expiryDate || '-'}</td>
                {perms.manageInventory && (
                  <td className="p-3 text-right space-x-1">
                    <button onClick={() => { setEditId(p.id); setForm({ ...p }); setModalOpen(true); }} className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"><Edit3 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => { updateStore((prev) => ({ ...prev, products: prev.products.filter((x) => x.id !== p.id) })); showToast('Product deleted'); }} className="p-1.5 rounded-lg bg-rose-50 text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-base">{editId ? 'Edit Product' : 'Add Product'}</h3>
              <button onClick={() => setModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <input required placeholder="Product Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border" />
              <div className="grid grid-cols-2 gap-2">
                <input placeholder="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="px-3 py-2 rounded-xl border" />
                <input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2 rounded-xl border" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input type="number" required placeholder="Buy ₹" value={form.purchasePrice} onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })} className="px-3 py-2 rounded-xl border" />
                <input type="number" required placeholder="Sell ₹ *" value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })} className="px-3 py-2 rounded-xl border" />
                <select value={form.gstRate} onChange={(e) => setForm({ ...form, gstRate: Number(e.target.value) })} className="px-2 py-2 rounded-xl border">
                  {[0, 5, 12, 18, 28].map((r) => <option key={r} value={r}>GST {r}%</option>)}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input type="number" required placeholder="Stock *" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="px-3 py-2 rounded-xl border" />
                <input type="number" placeholder="Low Alert" value={form.lowStockAlert} onChange={(e) => setForm({ ...form, lowStockAlert: e.target.value })} className="px-3 py-2 rounded-xl border" />
                <input type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} className="px-2 py-2 rounded-xl border" />
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="font-bold text-slate-700 flex items-center gap-1.5"><ImageIcon className="w-3.5 h-3.5" /> Product Image</p>
                <div className="flex gap-2">
                  <label className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold cursor-pointer">
                    Upload Photo
                    <input type="file" accept="image/*" onChange={handleImageFile} className="hidden" />
                  </label>
                  <input placeholder="Or paste Image URL..." value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="flex-1 px-2.5 py-1.5 rounded-lg border bg-white" />
                </div>
              </div>
              <button type="submit" className={`w-full py-2.5 rounded-xl text-white font-bold text-sm ${theme.bg}`}>Save Product</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MODULE: UDHAR / KHATA LEDGER
// ============================================================================

function UdharView({ store, theme, updateStore, showToast }) {
  const [newCust, setNewCust] = useState({ name: '', phone: '' });
  const [entryAmt, setEntryAmt] = useState({});
  const [entryNote, setEntryNote] = useState({});

  const addCustomer = (e) => {
    e.preventDefault();
    if (!newCust.name.trim()) return;
    const c = { id: `c-${Date.now()}`, name: newCust.name.trim(), phone: newCust.phone.trim(), balance: 0, transactions: [] };
    updateStore((prev) => ({ ...prev, customers: [c, ...(prev.customers || [])] }));
    setNewCust({ name: '', phone: '' });
    showToast(`Customer "${c.name}" added!`);
  };

  const recordTxn = (cust, type) => {
    const amt = Number(entryAmt[cust.id]);
    if (!amt || amt <= 0) return showToast('Enter valid amount', 'error');
    const note = entryNote[cust.id] || (type === 'jama' ? 'Payment Received' : 'Credit Given');
    updateStore((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === cust.id
          ? {
              ...c,
              balance: type === 'udhar' ? Number(c.balance || 0) + amt : Math.max(0, Number(c.balance || 0) - amt),
              transactions: [{ id: `t-${Date.now()}`, date: getRelativeDate(0), type, amount: amt, note }, ...(c.transactions || [])],
            }
          : c
      ),
    }));
    setEntryAmt((p) => ({ ...p, [cust.id]: '' }));
    setEntryNote((p) => ({ ...p, [cust.id]: '' }));
    showToast(`${type === 'jama' ? 'Jama' : 'Udhar'} saved!`);
  };

  return (
    <div className="space-y-5">
      <form onSubmit={addCustomer} className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap gap-2">
        <input required placeholder="Customer Name *" value={newCust.name} onChange={(e) => setNewCust({ ...newCust, name: e.target.value })} className="flex-1 min-w-[160px] px-3 py-2 rounded-xl border text-xs" />
        <input placeholder="WhatsApp Number" value={newCust.phone} onChange={(e) => setNewCust({ ...newCust, phone: e.target.value })} className="flex-1 min-w-[140px] px-3 py-2 rounded-xl border text-xs" />
        <button type="submit" className={`px-4 py-2 rounded-xl text-white font-bold text-xs ${theme.bg}`}>+ Add Customer</button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {(store.customers || []).map((c) => {
          const reminderText = `Namaste ${c.name} ji, ${store.name} par aapka ${formatINR(c.balance)} udhar baki hai. Kripya UPI (${store.upiId || 'shop counter'}) par jaldi jama kar dein. Dhanyavaad!`;
          return (
            <div key={c.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{c.name}</h4>
                  <p className="text-[11px] text-slate-500">{c.phone || 'No phone'}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 uppercase font-bold">Pending Udhar</p>
                  <p className={`text-lg font-black ${c.balance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>{formatINR(c.balance)}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <input type="number" placeholder="₹ Amount" value={entryAmt[c.id] || ''} onChange={(e) => setEntryAmt((p) => ({ ...p, [c.id]: e.target.value }))} className="w-24 px-2.5 py-1.5 rounded-xl border text-xs" />
                <input placeholder="Note" value={entryNote[c.id] || ''} onChange={(e) => setEntryNote((p) => ({ ...p, [c.id]: e.target.value }))} className="flex-1 min-w-[100px] px-2.5 py-1.5 rounded-xl border text-xs" />
                <button onClick={() => recordTxn(c, 'udhar')} className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold">+ Udhar</button>
                <button onClick={() => recordTxn(c, 'jama')} className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">+ Jama</button>
              </div>
              {c.balance > 0 && (
                <a
                  href={buildWhatsAppUrl(reminderText, c.phone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    copyTextSafely(reminderText);
                    showToast('Opening WhatsApp (Reminder copied!)');
                  }}
                  className="w-full py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" /> Send Hinglish WhatsApp Reminder
                </a>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// MODULE: STAFF & ACCESS CONTROL (ADMIN ONLY)
// ============================================================================

function StaffAccessView({ store, theme, updateStore, showToast }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [showPassMap, setShowPassMap] = useState({});
  const [form, setForm] = useState({
    name: '', phone: '', roleTitle: 'Cashier', staffId: '', password: '', permissions: { ...DEFAULT_STAFF_PERMS },
  });

  const openAdd = () => {
    setEditId(null);
    setForm({
      name: '', phone: '', roleTitle: 'Cashier',
      staffId: `staff_${(store.staff?.length || 0) + 1}`,
      password: String(Math.floor(1000 + Math.random() * 9000)),
      permissions: { ...DEFAULT_STAFF_PERMS },
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const obj = {
      id: editId || `stf-${Date.now()}`,
      name: form.name.trim(),
      phone: form.phone.trim(),
      roleTitle: form.roleTitle.trim() || 'Staff',
      staffId: form.staffId.trim(),
      password: form.password.trim(),
      status: 'active',
      permissions: { ...form.permissions },
    };
    updateStore((prev) => ({
      ...prev,
      staff: editId ? (prev.staff || []).map((m) => (m.id === editId ? { ...m, ...obj } : m)) : [obj, ...(prev.staff || [])],
    }));
    setModalOpen(false);
    showToast(editId ? 'Staff updated!' : `Staff "${obj.name}" added!`);
  };

  const buildInvite = (stf) =>
    `👨‍💼 *${store.name} — Staff Login*\nName: ${stf.name} (${stf.roleTitle})\n\n🔐 *Login Details (Select "Store Staff" tab):*\n• Staff ID: ${stf.staffId}\n• PIN: ${stf.password}\n\n📲 Open App Link: https://app.mystore.in`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
            <UserPlus className={`w-5 h-5 ${theme.text}`} /> Manual Staff & Access Control
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Add staff, toggle 8 permissions & share login details on WhatsApp.</p>
        </div>
        <button onClick={openAdd} className={`px-4 py-2.5 rounded-xl text-white font-bold text-xs flex items-center gap-1.5 ${theme.bg}`}>
          <Plus className="w-4 h-4" /> Add New Staff
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {(store.staff || []).map((stf) => {
          const isVis = !!showPassMap[stf.id];
          const inviteText = buildInvite(stf);
          return (
            <div key={stf.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-extrabold text-sm text-slate-900">{stf.name}</h4>
                  <p className="text-xs text-slate-500">{stf.roleTitle} • {stf.phone || 'No phone'}</p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${stf.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                  {stf.status}
                </span>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between text-xs">
                <div>
                  ID: <strong className="font-mono">{stf.staffId}</strong> | PIN: <strong className="font-mono text-indigo-700">{isVis ? stf.password : '••••'}</strong>
                </div>
                <button onClick={() => setShowPassMap((p) => ({ ...p, [stf.id]: !p[stf.id] }))} className="text-slate-500 font-bold text-[11px] flex items-center gap-1">
                  {isVis ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />} {isVis ? 'Hide' : 'Show'}
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {STAFF_PERM_LIST.map((pm) => {
                  const on = !!(stf.permissions && stf.permissions[pm.key]);
                  return (
                    <span key={pm.key} className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${on ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' : 'bg-slate-100 text-slate-400 line-through'}`}>
                      {pm.label}
                    </span>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                <a
                  href={buildWhatsAppUrl(inviteText, stf.phone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    copyTextSafely(inviteText);
                    showToast('Opening WhatsApp (Login copied!)');
                  }}
                  className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" /> WhatsApp Login
                </a>
                <button
                  onClick={async () => {
                    const ok = await copyTextSafely(inviteText);
                    showToast(ok ? 'Staff login copied!' : 'Copy failed', ok ? 'success' : 'error');
                  }}
                  className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy
                </button>
                <button
                  onClick={() => {
                    setEditId(stf.id);
                    setForm({ ...stf, permissions: { ...DEFAULT_STAFF_PERMS, ...(stf.permissions || {}) } });
                    setModalOpen(true);
                  }}
                  className="py-2 px-3 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-bold flex items-center gap-1"
                >
                  <Sliders className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  onClick={() => {
                    const next = stf.status === 'active' ? 'blocked' : 'active';
                    updateStore((prev) => ({ ...prev, staff: (prev.staff || []).map((m) => (m.id === stf.id ? { ...m, status: next } : m)) }));
                    showToast(`Staff ${next === 'active' ? 'Unblocked' : 'Blocked'}`);
                  }}
                  className={`py-2 px-3 rounded-xl text-xs font-bold ${stf.status === 'active' ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-700'}`}
                >
                  {stf.status === 'active' ? 'Block' : 'Unblock'}
                </button>
                <button
                  onClick={() => {
                    updateStore((prev) => ({ ...prev, staff: (prev.staff || []).filter((m) => m.id !== stf.id) }));
                    showToast('Staff removed');
                  }}
                  className="p-2 rounded-xl bg-rose-50 text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-extrabold text-base">{editId ? 'Edit Staff' : 'Add New Staff'}</h3>
              <button onClick={() => setModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input required placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3 py-2 rounded-xl border" />
                <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="px-3 py-2 rounded-xl border" />
                <input placeholder="Role Title (e.g. Cashier)" value={form.roleTitle} onChange={(e) => setForm({ ...form, roleTitle: e.target.value })} className="px-3 py-2 rounded-xl border" />
                <div className="grid grid-cols-2 gap-2">
                  <input required placeholder="Staff ID *" value={form.staffId} onChange={(e) => setForm({ ...form, staffId: e.target.value })} className="px-2.5 py-2 rounded-xl border font-mono" />
                  <input required placeholder="PIN *" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="px-2.5 py-2 rounded-xl border font-mono" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t">
                {STAFF_PERM_LIST.map((pm) => {
                  const on = !!form.permissions[pm.key];
                  return (
                    <button
                      key={pm.key}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, permissions: { ...f.permissions, [pm.key]: !on } }))}
                      className={`p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 ${on ? 'bg-indigo-50 border-indigo-300' : 'bg-slate-50 border-slate-200'}`}
                    >
                      <div>
                        <p className="font-bold text-[11px] text-slate-900">{pm.label}</p>
                        <p className="text-[10px] text-slate-500">{pm.desc}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-black ${on ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                        {on ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  );
                })}
              </div>
              <button type="submit" className={`w-full py-2.5 rounded-xl text-white font-bold text-sm ${theme.bg}`}>Save Staff</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MODULE: GST REPORTS & JSON BACKUP
// ============================================================================

function ReportsView({ store, theme, updateStore, onOpenInvoice, showToast }) {
  const restoreRef = useRef(null);

  const gstr1 = useMemo(() => {
    const slabs = { 0: { taxable: 0, tax: 0 }, 5: { taxable: 0, tax: 0 }, 12: { taxable: 0, tax: 0 }, 18: { taxable: 0, tax: 0 }, 28: { taxable: 0, tax: 0 } };
    (store.invoices || []).forEach((b) => {
      (b.items || []).forEach((it) => {
        const rate = slabs[it.gstRate] ? it.gstRate : 0;
        const gross = it.sellingPrice * it.qty * (1 - (it.discount || 0) / 100);
        const base = gross / (1 + rate / 100);
        slabs[rate].taxable += base;
        slabs[rate].tax += gross - base;
      });
    });
    return slabs;
  }, [store.invoices]);

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${store.name.replace(/\s+/g, '_')}_Backup.json`;
    a.click();
    showToast('Backup JSON downloaded!');
  };

  const restoreJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || '{}'));
        if (!Array.isArray(parsed.products)) throw new Error('Invalid');
        updateStore((prev) => ({ ...prev, products: parsed.products, customers: parsed.customers || [], invoices: parsed.invoices || [] }));
        showToast('Backup restored!');
      } catch {
        showToast('Invalid JSON backup file', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-4 rounded-2xl border border-slate-200">
        <div>
          <h3 className="font-bold text-sm">GSTR-1 Tax Summary & Backup</h3>
          <p className="text-[11px] text-slate-500">Offline data export & restore</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportJSON} className={`px-3.5 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 ${theme.bg}`}>
            <Download className="w-3.5 h-3.5" /> Backup JSON
          </button>
          <button onClick={() => restoreRef.current?.click()} className="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5" /> Restore JSON
          </button>
          <input ref={restoreRef} type="file" accept=".json" onChange={restoreJSON} className="hidden" />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b text-[10px] uppercase text-slate-500">
            <tr>
              <th className="p-3">GST Slab</th>
              <th className="p-3">Taxable Value</th>
              <th className="p-3">CGST</th>
              <th className="p-3">SGST</th>
              <th className="p-3">Total Tax</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {Object.entries(gstr1).map(([rate, val]) => (
              <tr key={rate}>
                <td className="p-3 font-bold">{rate}% GST</td>
                <td className="p-3">{formatINR(val.taxable)}</td>
                <td className="p-3">{formatINR(val.tax / 2)}</td>
                <td className="p-3">{formatINR(val.tax / 2)}</td>
                <td className="p-3 font-bold text-indigo-600">{formatINR(val.tax)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
        <h4 className="font-bold text-sm">Recent Invoices</h4>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {(store.invoices || []).map((b) => (
            <div key={b.id} className="p-2.5 rounded-xl bg-slate-50 flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-slate-900">{b.id} • {b.customerName}</p>
                <p className="text-[10px] text-slate-500">{b.date} • {b.paymentMode} • {formatINR(b.total)}</p>
              </div>
              <button onClick={() => onOpenInvoice(b)} className="px-3 py-1 rounded-lg bg-white border text-[11px] font-bold">View</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE: SANDBOX-SAFE SHARE APP HUB
// ============================================================================

function ShareAppHubView({ store, theme, showToast }) {
  const [mode, setMode] = useState('refer'); // 'refer' | 'staff' | 'card'
  const [appUrl, setAppUrl] = useState('https://app.mystore.in');

  const msg = useMemo(() => {
    const cleanUrl = appUrl.trim() || 'https://app.mystore.in';
    if (mode === 'refer') {
      return `Namaste! Main apni dukaan (${store.name}) ke liye *MyStore Pro* GST Billing & Udhar App use kar raha hoon — mobile aur laptop dono par chalta hai!\n\n📲 App Link: ${cleanUrl}`;
    }
    if (mode === 'staff') {
      return `👨‍💼 *${store.name} — Staff App Setup*\n1. Open link in Chrome: ${cleanUrl}\n2. Tap Menu (⋮) → "Install App"\n3. Select "Store Staff" tab & login with your Staff ID & PIN.`;
    }
    return `🏪 *${store.name}*\n📍 ${store.address}\n📞 Phone: ${store.phone}\n💳 UPI: ${store.upiId || 'At Counter'}\n📲 App: ${cleanUrl}`;
  }, [mode, store, appUrl]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { id: 'refer', title: 'Refer Shopkeeper', desc: 'Share with other stores', icon: Store },
          { id: 'staff', title: 'Share with Staff', desc: 'Counter Phone / PC setup', icon: Users },
          { id: 'card', title: 'Store Digital Card', desc: 'Address, Phone & UPI', icon: Globe },
        ].map((m) => {
          const Icon = m.icon;
          const active = mode === m.id;
          return (
            <button key={m.id} onClick={() => setMode(m.id)} className={`p-4 rounded-2xl border text-left flex items-center gap-3 ${active ? `${theme.light} ${theme.border}` : 'bg-white border-slate-200'}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${active ? `${theme.bg} text-white` : 'bg-slate-100 text-slate-600'}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-xs text-slate-900">{m.title}</p>
                <p className="text-[11px] text-slate-500">{m.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">Editable Live App URL</label>
            <input
              type="url"
              value={appUrl}
              onChange={(e) => setAppUrl(e.target.value)}
              placeholder="https://your-app.vercel.app"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">Share Message (Tap to Select & Copy Anytime)</label>
            <textarea readOnly rows={6} value={msg} className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 select-all" />
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={buildWhatsAppUrl(msg)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                copyTextSafely(msg);
                showToast('Opening WhatsApp (Message also copied!)');
              }}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <MessageSquare className="w-4 h-4" /> Share on WhatsApp
            </a>
            <button
              onClick={async () => {
                const ok = await copyTextSafely(msg);
                showToast(ok ? 'Message copied!' : 'Select text above to copy', ok ? 'success' : 'error');
              }}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Copy className="w-4 h-4" /> Copy Message
            </button>
            <button
              onClick={async () => {
                const ok = await copyTextSafely(appUrl.trim() || 'https://app.mystore.in');
                showToast(ok ? 'Link copied!' : 'Copy failed', ok ? 'success' : 'error');
              }}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5"
            >
              <Globe className="w-4 h-4" /> Copy Link
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-xs">
          <h4 className="font-extrabold text-sm text-slate-900">Install on Mobile & Laptop</h4>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <p className="font-bold text-slate-800 flex items-center gap-1.5"><Smartphone className="w-4 h-4 text-indigo-600" /> Android (Chrome)</p>
            <p className="text-slate-600">1. Open live link in Chrome.<br />2. Tap <strong>3 dots (⋮)</strong> → <strong>Install App</strong> / Add to Home Screen.</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <p className="font-bold text-slate-800 flex items-center gap-1.5"><Laptop className="w-4 h-4 text-emerald-600" /> Laptop / PC (Chrome / Edge)</p>
            <p className="text-slate-600">1. Open live link in browser.<br />2. Click the <strong>Install icon</strong> on the right side of the address bar.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE: CUSTOMER SERVICE DESK
// ============================================================================

function CustomerServiceView({ supportInfo, store, theme, updateStore, showToast }) {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    const tkt = {
      id: `TKT-${Math.floor(100 + Math.random() * 900)}`,
      subject: subject.trim(),
      message: message.trim(),
      status: 'Open',
      createdAt: getRelativeDate(0),
    };
    updateStore((prev) => ({ ...prev, tickets: [tkt, ...(prev.tickets || [])] }));
    setSubject('');
    setMessage('');
    showToast('Support ticket submitted!');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-5 space-y-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h3 className="font-bold text-base">Direct Support</h3>
          <p className="text-xs text-slate-500">{supportInfo.companyName}</p>
          <div className="grid grid-cols-3 gap-2">
            <a href={`tel:${supportInfo.phone}`} className="py-2.5 rounded-xl bg-slate-100 text-xs font-bold flex flex-col items-center gap-1"><Phone className="w-4 h-4 text-indigo-600" /> Call</a>
            <a href={buildWhatsAppUrl(`Help needed for ${store.name}`, supportInfo.whatsapp)} target="_blank" rel="noopener noreferrer" className="py-2.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold flex flex-col items-center gap-1"><MessageSquare className="w-4 h-4" /> WhatsApp</a>
            <a href={`mailto:${supportInfo.email}`} className="py-2.5 rounded-xl bg-sky-50 text-sky-700 text-xs font-bold flex flex-col items-center gap-1"><Mail className="w-4 h-4" /> Email</a>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 className="font-bold text-sm">Raise a Ticket</h4>
          <input required placeholder="Subject *" value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full px-3 py-2 rounded-xl border text-xs" />
          <textarea required rows={4} placeholder="Describe your issue..." value={message} onChange={(e) => setMessage(e.target.value)} className="w-full px-3 py-2 rounded-xl border text-xs" />
          <button type="submit" className={`w-full py-2.5 rounded-xl text-white font-bold text-xs ${theme.bg}`}>Submit Ticket</button>
        </form>
      </div>
      <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
        <h4 className="font-bold text-sm">Your Tickets ({(store.tickets || []).length})</h4>
        <div className="space-y-2.5">
          {(store.tickets || []).map((tkt) => (
            <div key={tkt.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono font-bold text-slate-500">{tkt.id} • {tkt.createdAt}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">{tkt.status}</span>
              </div>
              <p className="font-bold text-xs text-slate-900">{tkt.subject}</p>
              <p className="text-xs text-slate-600">{tkt.message}</p>
            </div>
          ))}
          {(store.tickets || []).length === 0 && <p className="text-xs text-slate-400 text-center py-8">No tickets raised yet.</p>}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE: STORE SETTINGS
// ============================================================================

function StoreSettingsView({ store, theme, updateStore, showToast }) {
  const [form, setForm] = useState({
    name: store.name, gstin: store.gstin, phone: store.phone, address: store.address, upiId: store.upiId, theme: store.theme || 'indigo', language: store.language || 'en',
  });

  return (
    <div className="max-w-2xl bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
      <h3 className="font-bold text-base">Store Profile, Theme & Language</h3>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateStore(form);
          showToast('Store settings saved!');
        }}
        className="space-y-3 text-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><label className="block font-semibold text-slate-500 mb-1">Store Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border" /></div>
          <div><label className="block font-semibold text-slate-500 mb-1">GSTIN</label><input value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })} className="w-full px-3 py-2 rounded-xl border" /></div>
          <div><label className="block font-semibold text-slate-500 mb-1">Phone</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl border" /></div>
          <div><label className="block font-semibold text-slate-500 mb-1">UPI ID</label><input value={form.upiId} onChange={(e) => setForm({ ...form, upiId: e.target.value })} className="w-full px-3 py-2 rounded-xl border" /></div>
        </div>
        <div><label className="block font-semibold text-slate-500 mb-1">Address</label><input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2 rounded-xl border" /></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label className="block font-semibold text-slate-500 mb-1.5 flex items-center gap-1"><Palette className="w-3.5 h-3.5" /> Theme Color</label>
            <div className="flex gap-2">
              {Object.entries(THEMES).map(([k, th]) => (
                <button key={k} type="button" onClick={() => setForm({ ...form, theme: k })} className={`w-7 h-7 rounded-full ${th.bg} flex items-center justify-center text-white ${form.theme === k ? 'ring-2 ring-offset-2 ring-slate-900' : ''}`}>
                  {form.theme === k && <Check className="w-3.5 h-3.5" />}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block font-semibold text-slate-500 mb-1">App Language</label>
            <select value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} className="w-full px-3 py-2 rounded-xl border">
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </select>
          </div>
        </div>
        <button type="submit" className={`px-6 py-2.5 rounded-xl text-white font-bold text-xs ${theme.bg}`}>Save Settings</button>
      </form>
    </div>
  );
}

// ============================================================================
// INVOICE MODAL (58MM THERMAL + A4 GST TAX INVOICE)
// ============================================================================

function InvoiceModal({ bill, store, onClose, showToast }) {
  const [format, setFormat] = useState('a4');

  const billText = useMemo(() => {
    const itemsTxt = bill.items.map((i) => `• ${i.name} x${i.qty} = ${formatINR(i.sellingPrice * i.qty)}`).join('\n');
    return `🧾 *${store.name}*\nBill: ${bill.id} | Date: ${bill.date}\nCustomer: ${bill.customerName}\n\n${itemsTxt}\n\nGST: ${formatINR(bill.gstTotal)}\n*Total: ${formatINR(bill.total)}* (${bill.paymentMode})`;
  }, [bill, store.name]);

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-5 space-y-4 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex gap-1.5">
            <button onClick={() => setFormat('a4')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${format === 'a4' ? 'bg-slate-900 text-white' : 'bg-slate-100'}`}>A4 GST Invoice</button>
            <button onClick={() => setFormat('thermal')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${format === 'thermal' ? 'bg-slate-900 text-white' : 'bg-slate-100'}`}>58mm Thermal</button>
          </div>
          <button onClick={onClose}><X className="w-5 h-5 text-slate-400" /></button>
        </div>

        <div className={`mx-auto border border-slate-200 rounded-xl p-4 bg-white ${format === 'thermal' ? 'max-w-[270px] font-mono text-[11px]' : 'text-xs'}`}>
          <div className="text-center border-b border-dashed pb-2.5 mb-2.5">
            <h3 className="font-extrabold text-sm">{store.name}</h3>
            <p className="text-slate-500 text-[10px]">{store.address}</p>
            <p className="text-slate-500 text-[10px]">Ph: {store.phone} {store.gstin ? `| GSTIN: ${store.gstin}` : ''}</p>
          </div>
          <div className="flex justify-between text-[11px] mb-2">
            <span>Bill: <strong>{bill.id}</strong></span><span>Date: {bill.date}</span>
          </div>
          <p className="text-[11px] mb-2.5">Customer: <strong>{bill.customerName}</strong> ({bill.paymentMode})</p>
          <div className="border-t border-b border-dashed py-2 space-y-1.5">
            {bill.items.map((it, idx) => (
              <div key={idx} className="flex justify-between gap-2">
                <span className="truncate">{it.name} × {it.qty}</span>
                <span className="font-bold shrink-0">{formatINR(it.sellingPrice * it.qty * (1 - (it.discount || 0) / 100))}</span>
              </div>
            ))}
          </div>
          <div className="pt-2 space-y-1">
            <div className="flex justify-between text-slate-500"><span>Taxable</span><span>{formatINR(bill.subtotal)}</span></div>
            <div className="flex justify-between text-slate-500"><span>CGST + SGST</span><span>{formatINR(bill.gstTotal)}</span></div>
            <div className="flex justify-between font-black text-sm pt-1 border-t"><span>TOTAL</span><span>{formatINR(bill.total)}</span></div>
          </div>
        </div>

        <div className="flex gap-2">
          <button onClick={() => window.print()} className="flex-1 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center justify-center gap-1.5"><Printer className="w-4 h-4" /> Print Bill</button>
          <a
            href={buildWhatsAppUrl(billText, bill.customerPhone)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              copyTextSafely(billText);
              showToast('Opening WhatsApp (Bill copied!)');
            }}
            className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <MessageSquare className="w-4 h-4" /> WhatsApp Bill
          </a>
        </div>
      </div>
    </div>
  );
}
```
