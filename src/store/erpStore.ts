import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: string;
  username: string;
  role: 'admin' | 'user';
  name: string;
  password?: string;
}

export interface Tab {
  id: string;
  title: string;
  type: string;
  params?: any;
}

export interface Account {
  id: string;
  code: string;
  name: string;
  type: 'debit' | 'credit';
  balance: number;
  parentId?: string;
  level: number;
  category: 'assets' | 'liabilities' | 'equity' | 'revenue' | 'expenses';
  isGroup: boolean;
}

export interface Item {
  id: string;
  code: string;
  name: string;
  unit: string;
  price: number;
  quantity: number;
}

export interface Voucher {
  id: string;
  number: string;
  date: string;
  type: 'RCP' | 'PAY' | 'OPEN';
  amount: number;
  accountId: string;
  cashAccountId?: string;
  note: string;
}

export interface Invoice {
  id: string;
  number: string;
  date: string;
  type: 'IN' | 'OUT' | 'QUOTE' | 'SALES';
  customerId: string;
  isCash?: boolean;
  cashAccountId?: string;
  items: { itemId: string; quantity: number; price: number }[];
  total: number;
}

export interface GenericEntity {
  id: string;
  code: string;
  name: string;
  phone?: string;
  address?: string;
  type?: string;
}

export interface Employee {
  id: string;
  code: string;               // الرقم الوظيفي
  name: string;               // الاسم الكامل
  department: string;         // القسم
  jobTitle: string;           // المسمى الوظيفي
  hiringDate: string;         // تاريخ التوظيف
  basicSalary: number;        // الراتب الأساسي بالعملة المحلية
  allowances: number;         // إجمالي البدلات (سكن، مواصلات...)
  deductions: number;         // الاستقطاعات والجزاءات
  status: 'active' | 'suspended'; // الحالة الوظيفية
  bankAccountNumber?: string; // الحساب البنكي
}

export interface CostCenter {
  id: string;
  code: string;
  name: string;
}

export interface JournalLine {
  id: string;
  accountId: string;          // الحساب المتأثر
  debit: number;              // المبلغ مدين
  credit: number;             // المبلغ دائن
  description: string;        // البيان والشرح التفصيلي للسطر
  costCenterId?: string;      // مركز التكلفة (اختياري)
}

export interface JournalEntry {
  id: string;
  number: string;             // رقم قيد اليومية
  date: string;               // تاريخ الحركة
  notes: string;              // البيان الإجمالي للقيد
  lines: JournalLine[];       // خطوط القيد المحاسبي
}

export interface FixedAsset {
  id: string;
  code: string;               // رمز الأصل
  name: string;               // اسم الأصل الثابت
  cost: number;               // تكلفة الشراء المبدئية
  purchaseDate: string;       // تاريخ الشراء
  depreciationRate: number;   // نسبة الإهلاك السنوية (%)
  accumulatedDepreciation: number; // الإهلاك المتراكم الحالي
  netBookValue: number;       // القيمة الدفترية الحالية (التكلفة - الإهلاك المتراكم)
  depreciationAccount: string; // حساب مصروف الإهلاك المتأثر في قائمة الدخل
  accumulatedAccount: string;  // حساب مجمع الإهلاك المتأثر في الميزانية العمومية
  costCenterId?: string;      // مركز التكلفة المرتبط بالأصل
}

export interface PurchaseRequisition {
  id: string;
  number: string;             // رقم طلب الشراء
  date: string;               // تاريخ الطلب
  employeeName: string;       // اسم مقدم الطلب (الموظف)
  department: string;         // الإدارة الطالبة
  items: { 
    id: string; 
    itemName: string; 
    quantity: number; 
    estimatedPrice: number; 
  }[];
  total: number;              // القيمة التقديرية الإجمالية للمشتريات
  status: 'pending' | 'approved' | 'rejected'; // حالة الطلب للاعتماد الإداري
  approvedBy?: string;        // الشخص المعتمد
  notes?: string;             // ملاحظات أو شرح إضافي
}


interface ERPState {
  currentUser: User | null;
  exchangeRate: number;
  systemName: string;
  openTabs: Tab[];
  activeTabId: string;
  accounts: Account[];
  items: Item[];
  vouchers: Voucher[];
  invoices: Invoice[];
  customers: GenericEntity[];
  suppliers: GenericEntity[];
  stores: GenericEntity[];
  groups: GenericEntity[];
  currencies: GenericEntity[];
  users: User[];
  employees: Employee[];
  costCenters: CostCenter[];
  journalEntries: JournalEntry[];
  fixedAssets: FixedAsset[];
  purchaseRequisitions: PurchaseRequisition[];
  selectedTheme: 'classic' | 'solar' | 'cosmic';

  login: (user: User) => void;
  logout: () => void;
  setExchangeRate: (rate: number) => void;
  setSystemName: (name: string) => void;
  openTab: (tab: Tab) => void;
  closeTab: (tabId: string) => void;
  setActiveTab: (tabId: string) => void;
  setSelectedTheme: (theme: 'classic' | 'solar' | 'cosmic') => void;
  
  addAccount: (account: Account) => void;
  updateAccount: (id: string, account: Partial<Account>) => void;
  deleteAccount: (id: string) => void;
  addItem: (item: Item) => void;
  updateItem: (id: string, item: Partial<Item>) => void;
  deleteItem: (id: string) => void;
  addVoucher: (voucher: Voucher) => void;
  addInvoice: (invoice: Invoice) => void;
  addGeneric: (type: 'customers' | 'suppliers' | 'stores' | 'groups' | 'currencies', entity: GenericEntity) => void;
  updateGeneric: (type: 'customers' | 'suppliers' | 'stores' | 'groups' | 'currencies', id: string, entity: Partial<GenericEntity>) => void;
  deleteGeneric: (type: 'customers' | 'suppliers' | 'stores' | 'groups' | 'currencies', id: string) => void;
  addUser: (user: User) => void;
  updateUser: (id: string, user: Partial<User>) => void;
  deleteUser: (id: string) => void;
  
  addEmployee: (employee: Employee) => void;
  updateEmployee: (id: string, employee: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  
  addCostCenter: (costCenter: CostCenter) => void;
  updateCostCenter: (id: string, costCenter: Partial<CostCenter>) => void;
  deleteCostCenter: (id: string) => void;

  addJournalEntry: (entry: JournalEntry) => void;
  deleteJournalEntry: (id: string) => void;

  addFixedAsset: (asset: FixedAsset) => void;
  updateFixedAsset: (id: string, asset: Partial<FixedAsset>) => void;
  deleteFixedAsset: (id: string) => void;
  runDepreciation: (assetId: string, amount: number, notes: string) => void;

  addPurchaseRequisition: (req: PurchaseRequisition) => void;
  updatePurchaseRequisition: (id: string, req: Partial<PurchaseRequisition>) => void;
  deletePurchaseRequisition: (id: string) => void;
}

export const useERPStore = create<ERPState>()(
  persist(
    (set) => ({
      currentUser: null,
      exchangeRate: 530,
      systemName: 'شركة النصر سولار - Alnasr Solar',
      openTabs: [{ id: 'welcome', title: 'الرئيسية', type: 'welcome' }],
      activeTabId: 'welcome',
      accounts: [
        // Level 1
        { id: 'assets', code: '1', name: 'الأصول', type: 'debit', balance: 0, level: 1, category: 'assets', isGroup: true },
        { id: 'liabilities', code: '2', name: 'الخصوم', type: 'credit', balance: 0, level: 1, category: 'liabilities', isGroup: true },
        { id: 'equity', code: '3', name: 'حقوق الملكية', type: 'credit', balance: 0, level: 1, category: 'equity', isGroup: true },
        { id: 'revenue', code: '4', name: 'الإيرادات', type: 'credit', balance: 0, level: 1, category: 'revenue', isGroup: true },
        { id: 'expenses', code: '5', name: 'المصروفات', type: 'debit', balance: 0, level: 1, category: 'expenses', isGroup: true },
        
        // Level 2 - Assets
        { id: 'current-assets', parentId: 'assets', code: '11', name: 'الأصول المتداولة', type: 'debit', balance: 2050000, level: 2, category: 'assets', isGroup: true },
        { id: 'fixed-assets', parentId: 'assets', code: '12', name: 'الأصول الثابتة', type: 'debit', balance: 14950000, level: 2, category: 'assets', isGroup: true },
        
        // Level 3 - Current Assets
        { id: 'cash', parentId: 'current-assets', code: '111', name: 'الصناديق', type: 'debit', balance: 500000, level: 3, category: 'assets', isGroup: true },
        { id: 'banks', parentId: 'current-assets', code: '112', name: 'البنوك', type: 'debit', balance: 1200000, level: 3, category: 'assets', isGroup: true },
        { id: 'customers-acc', parentId: 'current-assets', code: '113', name: 'العملاء والمدينون', type: 'debit', balance: 350000, level: 3, category: 'assets', isGroup: true },
        
        // Level 4 - Cash
        { id: 'main-cash', parentId: 'cash', code: '1111', name: 'الصندوق الرئيسي', type: 'debit', balance: 500000, level: 4, category: 'assets', isGroup: false },
        
        // Level 4 - Banks
        { id: 'arab-bank', parentId: 'banks', code: '1121', name: 'البنك العربي', type: 'debit', balance: 1200000, level: 4, category: 'assets', isGroup: false },
        
        // Level 4 - Customers
        { id: 'customer-ahmed', parentId: 'customers-acc', code: '1131', name: 'العميل: أحمد محمد علي', type: 'debit', balance: 350000, level: 4, category: 'assets', isGroup: false },
        { id: 'customer-amel', parentId: 'customers-acc', code: '1132', name: 'العميل: مؤسسة الأمل للتجارة', type: 'debit', balance: 0, level: 4, category: 'assets', isGroup: false },

        // Level 3 - Fixed Assets Details
        { id: 'fixed-assets-cost', parentId: 'fixed-assets', code: '121', name: 'الأصول الثابتة المادية', type: 'debit', balance: 15500000, level: 3, category: 'assets', isGroup: false },
        { id: '122', parentId: 'fixed-assets', code: '122', name: 'مجمع إهلاك الأصول الثابتة', type: 'credit', balance: 550000, level: 3, category: 'assets', isGroup: false },

        // Level 2 - Liabilities
        { id: 'suppliers-acc', parentId: 'liabilities', code: '21', name: 'الموردون', type: 'credit', balance: 0, level: 2, category: 'liabilities', isGroup: true },
        { id: 'supplier-solar', parentId: 'suppliers-acc', code: '211', name: 'المورد: شركة الطاقة الشمسية', type: 'credit', balance: 0, level: 3, category: 'liabilities', isGroup: false },
        { id: 'expenses-operating', parentId: 'expenses', code: '51', name: 'المصروفات التشغيلية والعمومية', type: 'debit', balance: 1650000, level: 2, category: 'expenses', isGroup: true },
        { id: '512', parentId: 'expenses-operating', code: '512', name: 'مصروف إهلاك الأصول الثابتة', type: 'debit', balance: 550000, level: 3, category: 'expenses', isGroup: false },
        { id: 'payroll-exp', parentId: 'expenses-operating', code: '511', name: 'مصروفات رواتب وأجور الموظفين', type: 'debit', balance: 1100000, level: 3, category: 'expenses', isGroup: false },

        // Level 2 - Revenue Detail
        { id: 'sales-revenue', parentId: 'revenue', code: '41', name: 'إيرادات المبيعات والتركيبات', type: 'credit', balance: 350000, level: 2, category: 'revenue', isGroup: false },
      ],
      items: [
        { id: '1', code: 'S001', name: 'لوح شمسي 550 وات', unit: 'قطعة', price: 120, quantity: 50 },
        { id: '2', code: 'I001', name: 'انفرتر 5 كيلو', unit: 'قطعة', price: 450, quantity: 10 },
      ],
      vouchers: [],
      invoices: [],
      customers: [
        { id: '1', code: 'C001', name: 'أحمد محمد علي', phone: '777111222', address: 'صنعاء - شارع تعز' },
        { id: '2', code: 'C002', name: 'مؤسسة الأمل للتجارة', phone: '771000999', address: 'عدن - المنصورة' },
      ],
      suppliers: [
        { id: '1', code: 'S001', name: 'شركة الطاقة المتجددة', phone: '01222333', address: 'دبي - المنطقة الحرة' },
      ],
      stores: [
        { id: '1', code: 'M01', name: 'المخزن الرئيسي - صنعاء' },
        { id: '2', code: 'M02', name: 'مخزن عدن' },
      ],
      groups: [
        { id: '1', code: 'G01', name: 'الألواح الشمسية' },
        { id: '2', code: 'G02', name: 'الانفرترات' },
        { id: '3', code: 'G03', name: 'البطاريات' },
      ],
      currencies: [
        { id: '1', code: 'YER', name: 'ريال يمني' },
        { id: '2', code: 'USD', name: 'دولار أمريكي' },
        { id: '3', code: 'SAR', name: 'ريال سعودي' },
      ],
      users: [
        { id: '1', username: 'admin', role: 'admin', name: 'مدير النظام', password: '123456' },
        { id: '2', username: 'user1', role: 'user', name: 'محاسب 1', password: '123456' },
      ],
      employees: [
        { id: 'e1', code: 'EMP001', name: 'المهندس أحمد ربيع', department: 'مشاريع التركيبات', jobTitle: 'مهندس طاقة شمسية كبير', hiringDate: '2024-01-10', basicSalary: 600000, allowances: 150000, deductions: 0, status: 'active', bankAccountNumber: '112100054' },
        { id: 'e2', code: 'EMP002', name: 'الأستاذ باسم صلاح', department: 'الشؤون المالية', jobTitle: 'رئيس الحسابات', hiringDate: '2023-06-15', basicSalary: 500000, allowances: 100000, deductions: 20000, status: 'active', bankAccountNumber: '112100089' }
      ],
      costCenters: [
        { id: 'cc1', code: 'CC001', name: 'فرع الإدارة العامة' },
        { id: 'cc2', code: 'CC002', name: 'فرع المنطقة الغربية' },
        { id: 'cc3', code: 'CC003', name: 'مشروع محطة مأرب الكبرى' }
      ],
      journalEntries: [
        {
          id: 'je-init',
          number: 'JV-00001',
          date: '2026-05-25',
          notes: 'قيد إثبات رأس المال التأسيسي والسيولة النقدية والأصول الثابتة والتشغيلية للفترة',
          lines: [
            { id: 'jl1', accountId: 'main-cash', debit: 500000, credit: 0, description: 'إثبات النقدية بالصندوق المالي للشركة' },
            { id: 'jl2', accountId: 'arab-bank', debit: 1200000, credit: 0, description: 'إثبات النقدية المودعة في البنك العربي' },
            { id: 'jl3', accountId: 'fixed-assets-cost', debit: 15500000, credit: 0, description: 'إثبات قيمة الأصول الثابتة التشغيلية المشتراة' },
            { id: 'jl4', accountId: '122', debit: 0, credit: 550000, description: 'إثبات مجمع إهلاك الأصول المتراكم السنوي سابقاً' },
            { id: 'jl5', accountId: '512', debit: 550000, credit: 0, description: 'إثبات مصروف إهلاك الأصل للفترة الماضية' },
            { id: 'jl6', accountId: 'payroll-exp', debit: 1100000, credit: 0, description: 'إثبات الرواتب والأجور للأشهر المنصرمة' },
            { id: 'jl8', accountId: 'customer-ahmed', debit: 350000, credit: 0, description: 'إثبات مديونية مستحقة على العميل أحمد محمد' },
            { id: 'jl9', accountId: 'sales-revenue', debit: 0, credit: 350000, description: 'إثبات إيرادات مبيعات وتجهيز خدمات طاقة شمسية سابقة' },
            { id: 'jl7', accountId: 'equity', debit: 0, credit: 18300000, description: 'قيد تمويل رأس المال التأسيسي للكيان المالي' }
          ]
        }
      ],
      fixedAssets: [
        {
          id: 'fa-1',
          code: 'AST-001',
          name: 'سيارة نقل تركيبات ألواح كيا 2024',
          cost: 12000000,
          purchaseDate: '2026-01-15',
          depreciationRate: 10,
          accumulatedDepreciation: 400000,
          netBookValue: 11600000,
          depreciationAccount: '512',
          accumulatedAccount: '122'
        },
        {
          id: 'fa-2',
          code: 'AST-002',
          name: 'جهاز محاكاة وفحص خلايا شمسية رقمي',
          cost: 3500000,
          purchaseDate: '2026-03-10',
          depreciationRate: 20,
          accumulatedDepreciation: 150000,
          netBookValue: 3350000,
          depreciationAccount: '512',
          accumulatedAccount: '122'
        }
      ],
      purchaseRequisitions: [
        {
          id: 'pr-1',
          number: 'PRQ-051',
          date: '2026-05-20',
          employeeName: 'المهندس أحمد ربيع',
          department: 'مشاريع التركيبات',
          items: [
            { id: 'pr-item-1', itemName: 'كابلات نحاسية معزولة تيار مستمر 6 مم', quantity: 5, estimatedPrice: 15000 },
            { id: 'pr-item-2', itemName: 'أفياش تيار مستمر MC4 سويسرية الأصلي', quantity: 100, estimatedPrice: 350 }
          ],
          total: 110000,
          status: 'pending',
          notes: 'لتغطية متطلبات الإطلاق الفوري لمشروع محطة مأرب الكبرى لتوليد الطاقة الشمسية'
        }
      ],
      selectedTheme: 'classic',

      login: (user) => set({ currentUser: user }),
      logout: () => set({ currentUser: null, openTabs: [{ id: 'welcome', title: 'الرئيسية', type: 'welcome' }], activeTabId: 'welcome' }),
      setExchangeRate: (rate) => set({ exchangeRate: rate }),
      setSystemName: (name) => set({ systemName: name }),
      setSelectedTheme: (theme) => set({ selectedTheme: theme }),
      openTab: (tab) => set((state) => {
        const exists = state.openTabs.find((t) => t.id === tab.id);
        if (exists) return { activeTabId: tab.id };
        return { openTabs: [...state.openTabs, tab], activeTabId: tab.id };
      }),
      closeTab: (tabId) => set((state) => {
        if (tabId === 'welcome') return state;
        const newTabs = state.openTabs.filter((t) => t.id !== tabId);
        let nextTab = state.activeTabId;
        if (state.activeTabId === tabId) {
          nextTab = newTabs[newTabs.length - 1].id;
        }
        return { openTabs: newTabs, activeTabId: nextTab };
      }),
      setActiveTab: (tabId) => set({ activeTabId: tabId }),

      addAccount: (account) => set((state) => ({ accounts: [...state.accounts, account] })),
      updateAccount: (id, updatedAccount) => set((state) => ({
        accounts: state.accounts.map(a => a.id === id ? { ...a, ...updatedAccount } : a)
      })),
      deleteAccount: (id) => set((state) => {
        const hasChildren = state.accounts.some(a => a.parentId === id);
        if (hasChildren) {
          alert('لا يمكن حذف حساب يحتوي على حسابات فرعية');
          return state;
        }
        return { accounts: state.accounts.filter(a => a.id !== id) };
      }),
      addItem: (item) => set((state) => ({ items: [...state.items, item] })),
      updateItem: (id, updatedItem) => set((state) => ({
        items: state.items.map(i => i.id === id ? { ...i, ...updatedItem } : i)
      })),
      deleteItem: (id) => set((state) => ({
        items: state.items.filter(i => i.id !== id)
      })),
      addVoucher: (voucher) => set((state) => {
        const cashAccountId = voucher.cashAccountId || 'main-cash';
        const val = voucher.amount;
        const isRcp = voucher.type === 'RCP';
        const isPay = voucher.type === 'PAY';
        
        const journalLines = [];
        if (isRcp) {
          journalLines.push({
            id: 'jl-v1-' + Date.now() + '-' + Math.random(),
            accountId: cashAccountId,
            debit: val,
            credit: 0,
            description: `استلام دفعة نقدية بموجب سند القبض رقم ${voucher.number}`
          });
          journalLines.push({
            id: 'jl-v2-' + Date.now() + '-' + Math.random(),
            accountId: voucher.accountId,
            debit: 0,
            credit: val,
            description: `${voucher.note || 'سند قبض تفصيلي'}`
          });
        } else if (isPay) {
          journalLines.push({
            id: 'jl-v1-' + Date.now() + '-' + Math.random(),
            accountId: voucher.accountId,
            debit: val,
            credit: 0,
            description: `${voucher.note || 'سند صرف تفصيلي'}`
          });
          journalLines.push({
            id: 'jl-v2-' + Date.now() + '-' + Math.random(),
            accountId: cashAccountId,
            debit: 0,
            credit: val,
            description: `سداد مصروف نقدية بموجب سند الصرف رقم ${voucher.number}`
          });
        } else {
          journalLines.push({
            id: 'jl-v1-' + Date.now() + '-' + Math.random(),
            accountId: voucher.accountId,
            debit: val,
            credit: 0,
            description: `إثبات رصيد افتتاحي بموجب سند رقم ${voucher.number}`
          });
          journalLines.push({
            id: 'jl-v2-' + Date.now() + '-' + Math.random(),
            accountId: 'equity',
            debit: 0,
            credit: val,
            description: `رصيد تمويلي مقابل حساب رأس المال بالتأسيس`
          });
        }

        const journalEntry: JournalEntry = {
          id: 'je-' + voucher.id,
          number: `JV-V-${voucher.number}`,
          date: voucher.date,
          notes: `${voucher.type === 'RCP' ? 'قيد سند قبض مالي' : voucher.type === 'PAY' ? 'قيد سند صرف مالي' : 'قيد رصيد افتتاحي'}: ${voucher.note || ''}`,
          lines: journalLines
        };

        const newAccounts = [...state.accounts];
        const updateBalance = (accId: string, diff: number) => {
          const index = newAccounts.findIndex(a => a.id === accId || a.code === accId);
          if (index !== -1) {
            newAccounts[index] = { ...newAccounts[index], balance: newAccounts[index].balance + diff };
            if (newAccounts[index].parentId) {
              updateBalance(newAccounts[index].parentId!, diff);
            }
          }
        };

        journalLines.forEach(line => {
          const acc = newAccounts.find(a => a.id === line.accountId || a.code === line.accountId);
          if (acc) {
            const isDebitAcc = acc.type === 'debit';
            const change = isDebitAcc ? (line.debit - line.credit) : (line.credit - line.debit);
            updateBalance(acc.id, change);
          }
        });

        return {
          vouchers: [...state.vouchers, voucher],
          journalEntries: [...state.journalEntries, journalEntry],
          accounts: newAccounts
        };
      }),
      addInvoice: (invoice) => set((state) => {
        const newItems = state.items.map(item => {
          const invoiceItem = invoice.items.find(ii => ii.itemId === item.id);
          if (invoiceItem) {
            const qtyChange = (invoice.type === 'SALES' || invoice.type === 'OUT') ? -invoiceItem.quantity : invoiceItem.quantity;
            return { ...item, quantity: item.quantity + qtyChange };
          }
          return item;
        });

        const valueInYER = invoice.total * state.exchangeRate;
        const isSales = invoice.type === 'SALES' || invoice.type === 'OUT';
        const isPurchase = invoice.type === 'IN';
        
        const journalLines = [];
        let noteSummary = '';

        if (isSales) {
          const debitAccount = invoice.cashAccountId || 'main-cash';
          const targetDebit = invoice.isCash ? debitAccount : (invoice.customerId || 'customer-ahmed');
          
          noteSummary = `إثبات فاتورة مبيعات رقم ${invoice.number} بقيمة ${invoice.total} دولار`;
          
          journalLines.push({
            id: 'jl-inv1-' + Date.now() + '-' + Math.random(),
            accountId: targetDebit,
            debit: valueInYER,
            credit: 0,
            description: `${invoice.isCash ? 'استلام مبيعات نقدية' : 'مديونية مستحقة على العميل'} - فاتورة ${invoice.number}`
          });
          
          journalLines.push({
            id: 'jl-inv2-' + Date.now() + '-' + Math.random(),
            accountId: 'sales-revenue',
            debit: 0,
            credit: valueInYER,
            description: `إيرادات مبيعات وتجهيز منظومات طاقة شمسية - فاتورة ${invoice.number}`
          });
        } else if (isPurchase) {
          const creditAccount = invoice.cashAccountId || 'main-cash';
          const targetCredit = invoice.isCash ? creditAccount : (invoice.customerId || 'supplier-solar');
          
          noteSummary = `إثبات فاتورة توريد طاقة شمسية رقم ${invoice.number} بقيمة ${invoice.total} دولار`;
          
          journalLines.push({
            id: 'jl-inv1-' + Date.now() + '-' + Math.random(),
            accountId: 'current-assets',
            debit: valueInYER,
            credit: 0,
            description: `توريد سلع ومعدات طاقة شمسية للمخازن - فاتورة ${invoice.number}`
          });
          
          journalLines.push({
            id: 'jl-inv2-' + Date.now() + '-' + Math.random(),
            accountId: targetCredit,
            debit: 0,
            credit: valueInYER,
            description: `${invoice.isCash ? 'سداد نقدي مشتريات' : 'مستحقات المورد المترتبة'} - فاتورة ${invoice.number}`
          });
        }

        const journalEntry: JournalEntry = {
          id: 'je-' + invoice.id,
          number: `JV-INV-${invoice.number}`,
          date: invoice.date,
          notes: noteSummary || `قيد فاتورة رقم ${invoice.number}`,
          lines: journalLines
        };

        const newAccounts = [...state.accounts];
        const updateBalance = (accId: string, diff: number) => {
          const index = newAccounts.findIndex(a => a.id === accId || a.code === accId);
          if (index !== -1) {
            newAccounts[index] = { ...newAccounts[index], balance: newAccounts[index].balance + diff };
            if (newAccounts[index].parentId) {
              updateBalance(newAccounts[index].parentId!, diff);
            }
          }
        };

        const updatedJournalEntries = [...state.journalEntries];
        if (journalLines.length > 0 && invoice.type !== 'QUOTE') {
          journalLines.forEach(line => {
            const acc = newAccounts.find(a => a.id === line.accountId || a.code === line.accountId);
            if (acc) {
              const isDebitAcc = acc.type === 'debit';
              const change = isDebitAcc ? (line.debit - line.credit) : (line.credit - line.debit);
              updateBalance(acc.id, change);
            }
          });
          updatedJournalEntries.push(journalEntry);
        }

        return {
          invoices: [...state.invoices, invoice],
          items: newItems,
          journalEntries: updatedJournalEntries,
          accounts: newAccounts
        };
      }),
      addGeneric: (type, entity) => set((state) => ({ [type]: [...state[type], entity] })),
      updateGeneric: (type, id, updatedEntity) => set((state) => ({
        [type]: state[type].map((e: any) => e.id === id ? { ...e, ...updatedEntity } : e)
      })),
      deleteGeneric: (type, id) => set((state) => ({ [type]: state[type].filter((e: any) => e.id !== id) })),
      addUser: (user) => set((state) => ({ users: [...state.users, user] })),
      updateUser: (id, updatedUser) => set((state) => ({
        users: state.users.map(u => u.id === id ? { ...u, ...updatedUser } : u)
      })),
      deleteUser: (id) => set((state) => ({
        users: state.users.filter(u => u.id !== id)
      })),

      addEmployee: (employee) => set((state) => ({ employees: [...state.employees, employee] })),
      updateEmployee: (id, updatedEmployee) => set((state) => ({
        employees: state.employees.map(e => e.id === id ? { ...e, ...updatedEmployee } : e)
      })),
      deleteEmployee: (id) => set((state) => ({
        employees: state.employees.filter(e => e.id !== id)
      })),

      addCostCenter: (costCenter) => set((state) => ({ costCenters: [...state.costCenters, costCenter] })),
      updateCostCenter: (id, updatedCC) => set((state) => ({
        costCenters: state.costCenters.map(cc => cc.id === id ? { ...cc, ...updatedCC } : cc)
      })),
      deleteCostCenter: (id) => set((state) => ({
        costCenters: state.costCenters.filter(cc => cc.id !== id)
      })),

      addJournalEntry: (entry) => set((state) => {
        const newAccounts = [...state.accounts];
        const updateBalance = (accId: string, amount: number) => {
          const index = newAccounts.findIndex(a => a.id === accId || a.code === accId);
          if (index !== -1) {
            newAccounts[index] = { ...newAccounts[index], balance: newAccounts[index].balance + amount };
            if (newAccounts[index].parentId) {
              updateBalance(newAccounts[index].parentId!, amount);
            }
          }
        };

        entry.lines.forEach(line => {
          const acc = newAccounts.find(a => a.id === line.accountId || a.code === line.accountId);
          if (acc) {
            const isDebitAcc = acc.type === 'debit';
            // If it's a debit-type account, debit transactions increase, credit decrease.
            // If it's a credit-type account, credit transactions increase, debit decrease.
            const change = isDebitAcc ? (line.debit - line.credit) : (line.credit - line.debit);
            updateBalance(acc.id, change);
          }
        });

        return {
          journalEntries: [...state.journalEntries, entry],
          accounts: newAccounts
        };
      }),

      deleteJournalEntry: (id) => set((state) => {
        const entry = state.journalEntries.find(je => je.id === id);
        if (!entry) return state;

        const newAccounts = [...state.accounts];
        const updateBalance = (accId: string, amount: number) => {
          const index = newAccounts.findIndex(a => a.id === accId || a.code === accId);
          if (index !== -1) {
            newAccounts[index] = { ...newAccounts[index], balance: newAccounts[index].balance + amount };
            if (newAccounts[index].parentId) {
              updateBalance(newAccounts[index].parentId!, amount);
            }
          }
        };

        // Revert previous balances
        entry.lines.forEach(line => {
          const acc = newAccounts.find(a => a.id === line.accountId || a.code === line.accountId);
          if (acc) {
            const isDebitAcc = acc.type === 'debit';
            // Oppose subtraction/addition
            const change = isDebitAcc ? (line.credit - line.debit) : (line.debit - line.credit);
            updateBalance(acc.id, change);
          }
        });

        return {
          journalEntries: state.journalEntries.filter(je => je.id !== id),
          accounts: newAccounts
        };
      }),

      addFixedAsset: (asset) => set((state) => ({ fixedAssets: [...state.fixedAssets, asset] })),
      updateFixedAsset: (id, updatedAsset) => set((state) => ({
        fixedAssets: state.fixedAssets.map(fa => fa.id === id ? { ...fa, ...updatedAsset } : fa)
      })),
      deleteFixedAsset: (id) => set((state) => ({
        fixedAssets: state.fixedAssets.filter(fa => fa.id !== id)
      })),
      runDepreciation: (assetId, amount, notes) => set((state) => {
        const faIndex = state.fixedAssets.findIndex(fa => fa.id === assetId);
        if (faIndex === -1) return state;

        const asset = state.fixedAssets[faIndex];
        const newAccumDep = asset.accumulatedDepreciation + amount;
        const newNetVal = Math.max(0, asset.cost - newAccumDep);

        const updatedAsset = {
          ...asset,
          accumulatedDepreciation: newAccumDep,
          netBookValue: newNetVal
        };

        const updatedAssets = [...state.fixedAssets];
        updatedAssets[faIndex] = updatedAsset;

        // Auto-generation of Depreciation Journal Entry to keep system fully balanced
        const journalNumber = `JV-DEP-${Math.floor(Math.random() * 90000) + 10000}`;
        const entryId = 'dep-' + Math.random().toString(36).substring(2, 9);

        const entry: JournalEntry = {
          id: entryId,
          number: journalNumber,
          date: new Date().toISOString().split('T')[0],
          notes: notes || `إهلاك صنف: ${asset.name} - رمز ${asset.code}`,
          lines: [
            {
              id: 'jl-dep-1-' + Date.now(),
              accountId: asset.depreciationAccount || '512',
              debit: amount,
              credit: 0,
              description: `مصروف إهلاك أصول - ${asset.name}`,
              costCenterId: asset.costCenterId
            },
            {
              id: 'jl-dep-2-' + Date.now(),
              accountId: asset.accumulatedAccount || '122',
              debit: 0,
              credit: amount,
              description: `مجمع إهلاك أصول متراكم - ${asset.name}`,
              costCenterId: asset.costCenterId
            }
          ]
        };

        const newAccounts = [...state.accounts];
        const updateBalance = (accId: string, val: number) => {
          const index = newAccounts.findIndex(a => a.id === accId || a.code === accId);
          if (index !== -1) {
            newAccounts[index] = { ...newAccounts[index], balance: newAccounts[index].balance + val };
            if (newAccounts[index].parentId) {
              updateBalance(newAccounts[index].parentId!, val);
            }
          }
        };

        entry.lines.forEach(line => {
          const acc = newAccounts.find(a => a.id === line.accountId || a.code === line.accountId);
          if (acc) {
            const isDebitAcc = acc.type === 'debit';
            const change = isDebitAcc ? (line.debit - line.credit) : (line.credit - line.debit);
            updateBalance(acc.id, change);
          }
        });

        return {
          fixedAssets: updatedAssets,
          journalEntries: [...state.journalEntries, entry],
          accounts: newAccounts
        };
      }),

      addPurchaseRequisition: (req) => set((state) => ({ purchaseRequisitions: [...state.purchaseRequisitions, req] })),
      updatePurchaseRequisition: (id, updatedReq) => set((state) => ({
        purchaseRequisitions: state.purchaseRequisitions.map(pr => pr.id === id ? { ...pr, ...updatedReq } : pr)
      })),
      deletePurchaseRequisition: (id) => set((state) => ({
        purchaseRequisitions: state.purchaseRequisitions.filter(pr => pr.id !== id)
      })),
    }),
    {
      name: 'alnasr-solar-erp-storage',
    }
  )
);
