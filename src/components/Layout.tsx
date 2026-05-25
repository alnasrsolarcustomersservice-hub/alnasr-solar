import React, { useState } from 'react';
import { useERPStore } from '../store/erpStore';
import { 
  Settings, 
  Calculator, 
  RefreshCw, 
  LogOut, 
  Home, 
  FileText, 
  ClipboardList, 
  BookOpen, 
  Layers, 
  Coins, 
  Wallet, 
  ArrowDownCircle, 
  ArrowUpCircle, 
  Package, 
  Warehouse, 
  Download, 
  Upload, 
  Users, 
  Truck, 
  FileSignature, 
  Tag, 
  UserCheck, 
  Key,
  X,
  ChevronDown
} from 'lucide-react';
import { cn } from '../lib/utils';

export const Header = () => {
  const exchangeRate = useERPStore((state) => state.exchangeRate);
  const systemName = useERPStore((state) => state.systemName);
  return (
    <header className="h-8 bg-[#2d3e50] text-white flex items-center px-4 text-xs select-none">
      <div className="flex items-center gap-2">
        <span className="bg-amber-500 text-black px-1.5 py-0.5 rounded font-bold">
          💰 سعر الصرف: 1 $ = {exchangeRate} YER
        </span>
      </div>
      <div className="flex-1 flex justify-center items-center gap-2">
        <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
          <span className="text-[#2d3e50] font-bold text-[10px]">NS</span>
        </div>
        <span className="font-bold">{systemName} - مرحباً بكم</span>
      </div>
      <div className="flex items-center gap-2">
        <button className="bg-blue-600 hover:bg-blue-700 px-3 py-0.5 rounded text-[10px] flex items-center gap-1">
          💾 نسخة احتياطية
        </button>
      </div>
    </header>
  );
};

export const MenuBar = () => {
  const openTab = useERPStore((state) => state.openTab);
  const logout = useERPStore((state) => state.logout);

  const MenuItem = ({ label, children }: { label: string; children: React.ReactNode }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
      <div 
        className="relative group"
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
      >
        <button className="px-3 h-7 hover:bg-[#e0e0e0] flex items-center gap-1 text-sm border-r border-slate-300">
          {label}
          <ChevronDown className="w-3 h-3 opacity-50" />
        </button>
        {isOpen && (
          <div className="absolute top-full left-0 w-56 bg-white border border-slate-300 shadow-xl z-50 py-1">
            {children}
          </div>
        )}
      </div>
    );
  };

  const DropdownItem = ({ icon: Icon, label, onClick }: { icon: any; label: string; onClick: () => void }) => (
    <button 
      className="w-full text-right px-4 py-1.5 hover:bg-blue-50 flex items-center gap-3 text-sm"
      onClick={() => {
        onClick();
      }}
    >
      <Icon className="w-4 h-4 text-slate-500" />
      <span>{label}</span>
    </button>
  );

  return (
    <nav className="h-7 bg-[#f0f0f0] border-b border-slate-300 flex items-center select-none">
      <MenuItem label="ملف">
        <DropdownItem icon={Settings} label="⚙️ إعدادات النظام" onClick={() => openTab({ id: 'settings', title: 'إعدادات النظام', type: 'settings' })} />
        <DropdownItem icon={Calculator} label="🧮 الآلة الحاسبة" onClick={() => window.open('https://www.google.com/search?q=calculator')} />
        <DropdownItem icon={RefreshCw} label="🔄 تحديث النظام" onClick={() => window.location.reload()} />
        <DropdownItem icon={LogOut} label="🚪 تسجيل خروج" onClick={logout} />
      </MenuItem>
      
      <MenuItem label="عام">
        <DropdownItem icon={Home} label="🏠 الشاشة الترحيبية" onClick={() => openTab({ id: 'welcome', title: 'الرئيسية', type: 'welcome' })} />
        <DropdownItem icon={FileText} label="📄 تقرير أعمال المستخدمين" onClick={() => openTab({ id: 'user_reports', title: 'تقرير الأعمال', type: 'reports', params: { type: 'user' } })} />
        <DropdownItem icon={ClipboardList} label="📋 تقرير العمليات" onClick={() => openTab({ id: 'reports', title: 'تقرير العمليات', type: 'reports' })} />
      </MenuItem>

      <MenuItem label="الحسابات">
        <DropdownItem icon={BookOpen} label="📖 دليل الحسابات" onClick={() => openTab({ id: 'accounts', title: 'دليل الحسابات', type: 'accounts' })} />
        <DropdownItem icon={Layers} label="🗂️ دليل المجموعات" onClick={() => openTab({ id: 'groups', title: 'دليل المجموعات', type: 'groups' })} />
        <DropdownItem icon={Coins} label="💰 دليل العملات" onClick={() => openTab({ id: 'currencies', title: 'دليل العملات', type: 'currencies' })} />
        <DropdownItem icon={Wallet} label="🪙 رصيد افتتاحي" onClick={() => openTab({ id: 'initial', title: 'رصيد افتتاحي', type: 'voucher', params: { type: 'OPEN' } })} />
        <DropdownItem icon={ArrowDownCircle} label="💵 سند قبض" onClick={() => openTab({ id: 'receipt', title: 'سند قبض', type: 'voucher', params: { type: 'RCP' } })} />
        <DropdownItem icon={ArrowUpCircle} label="💸 سند صرف" onClick={() => openTab({ id: 'payment', title: 'سند صرف', type: 'voucher', params: { type: 'PAY' } })} />
        <DropdownItem icon={FileSignature} label="✍️ القيود اليومية العامة" onClick={() => openTab({ id: 'journals', title: 'القيود واليومية العامة', type: 'journals' })} />
        <DropdownItem icon={Layers} label="⚙️ الأصول الثابتة وإهلاكها" onClick={() => openTab({ id: 'fixed_assets', title: 'إدارة وإهلاك الأصول الثابتة', type: 'fixed_assets' })} />
        <DropdownItem icon={FileText} label="📊 القوائم والتقارير المالية الختامية" onClick={() => openTab({ id: 'reports_financial', title: 'القوائم المالية الختامية والميزانية', type: 'reports_financial' })} />
      </MenuItem>

      <MenuItem label="المخازن">
        <DropdownItem icon={Package} label="📦 دليل الأصناف" onClick={() => openTab({ id: 'items', title: 'دليل الأصناف', type: 'items' })} />
        <DropdownItem icon={Warehouse} label="🏢 دليل المخازن" onClick={() => openTab({ id: 'stores', title: 'دليل المخازن', type: 'stores' })} />
        <DropdownItem icon={Download} label="📥 التوريد المخزني" onClick={() => openTab({ id: 'store_in', title: 'التوريد المخزني', type: 'invoice', params: { type: 'IN' } })} />
        <DropdownItem icon={Upload} label="📤 الصرف المخزني" onClick={() => openTab({ id: 'store_out', title: 'الصرف المخزني', type: 'invoice', params: { type: 'OUT' } })} />
      </MenuItem>

      <MenuItem label="المبيعات والمشتريات">
        <DropdownItem icon={Users} label="👥 دليل العملاء" onClick={() => openTab({ id: 'customers', title: 'دليل العملاء', type: 'customers' })} />
        <DropdownItem icon={Truck} label="🚚 دليل الموردين" onClick={() => openTab({ id: 'suppliers', title: 'دليل الموردين', type: 'suppliers' })} />
        <DropdownItem icon={ClipboardList} label="📋 طلبات الشراء والاعتمادات" onClick={() => openTab({ id: 'purchase_requests', title: 'دورة طلبات الشراء والاعتماد', type: 'purchase_requests' })} />
        <DropdownItem icon={FileSignature} label="📑 فاتورة مبيعات" onClick={() => openTab({ id: 'sales_invoice', title: 'فاتورة مبيعات', type: 'invoice', params: { type: 'SALES' } })} />
        <DropdownItem icon={Tag} label="🏷️ عرض سعر" onClick={() => openTab({ id: 'quote', title: 'عرض سعر', type: 'invoice', params: { type: 'QUOTE' } })} />
      </MenuItem>

      <MenuItem label="الموارد البشرية والرواتب">
        <DropdownItem icon={Users} label="🧑‍💼 إدارة شؤون الموظفين" onClick={() => openTab({ id: 'hr_employees', title: 'دليل شؤون الموظفين', type: 'hr_employees' })} />
        <DropdownItem icon={Wallet} label="💵 مسيّر الأجور كلياً" onClick={() => openTab({ id: 'hr_payroll', title: 'كشف الأجور الشهري', type: 'hr_employees', params: { view: 'payroll' } })} />
      </MenuItem>

      <MenuItem label="الأمان">
        <DropdownItem icon={UserCheck} label="👤 دليل المستخدمين" onClick={() => openTab({ id: 'users', title: 'دليل المستخدمين', type: 'users' })} />
        <DropdownItem icon={Key} label="🔑 تغيير كلمة المرور" onClick={() => alert('تغيير كلمة المرور متاح من ملف المستخدم')} />
      </MenuItem>
    </nav>
  );
};

export const TabArea = ({ children }: { children: (tab: any) => React.ReactNode }) => {
  const openTabs = useERPStore((state) => state.openTabs);
  const activeTabId = useERPStore((state) => state.activeTabId);
  const setActiveTab = useERPStore((state) => state.setActiveTab);
  const closeTab = useERPStore((state) => state.closeTab);

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#f4f4f4]">
      <div className="h-8 bg-[#e0e0e0] border-b border-slate-300 flex items-end px-1 gap-0.5 overflow-x-auto select-none">
        {openTabs.map((tab) => (
          <div 
            key={tab.id}
            className={cn(
              "h-7 px-3 flex items-center gap-2 text-xs border-t border-x border-slate-300 rounded-t cursor-pointer transition-colors min-w-[120px] max-w-[200px]",
              activeTabId === tab.id ? "bg-white border-b-white -mb-[1px] font-bold" : "bg-[#d0d0d0] hover:bg-[#c0c0c0]"
            )}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="truncate flex-1">{tab.title}</span>
            {tab.id !== 'welcome' && (
              <X 
                className="w-3 h-3 hover:bg-red-500 hover:text-white rounded" 
                onClick={(e) => {
                  e.stopPropagation();
                  closeTab(tab.id);
                }}
              />
            )}
          </div>
        ))}
      </div>
      <div className="flex-1 overflow-auto bg-white">
        {openTabs.map((tab) => (
          <div 
            key={tab.id} 
            className={cn("h-full w-full", activeTabId === tab.id ? "block" : "hidden")}
          >
            {children(tab)}
          </div>
        ))}
      </div>
    </div>
  );
};

export const StatusBar = () => {
  const currentUser = useERPStore((state) => state.currentUser);
  const exchangeRate = useERPStore((state) => state.exchangeRate);
  const logout = useERPStore((state) => state.logout);

  return (
    <footer className="h-6 bg-[#f0f0f0] border-t border-slate-300 flex items-center px-4 text-[10px] text-slate-600 select-none">
      <div className="flex items-center gap-4 border-l border-slate-300 pl-4">
        <span>النظام: Alnasr Solar ERP</span>
      </div>
      <div className="flex items-center gap-4 border-l border-slate-300 px-4">
        <span>المستخدم: <span className="font-bold text-blue-700">{currentUser?.name || '--'}</span> ({currentUser?.role || '--'})</span>
      </div>
      <div className="flex items-center gap-4 border-l border-slate-300 px-4">
        <span>القاعدة: LocalDB</span>
      </div>
      <div className="flex items-center gap-4 border-l border-slate-300 px-4">
        <span>صرف $: {exchangeRate}</span>
      </div>
      <div className="flex-1"></div>
      <button 
        className="text-red-600 font-bold hover:underline"
        onClick={logout}
      >
        🔴 خروج
      </button>
    </footer>
  );
};
