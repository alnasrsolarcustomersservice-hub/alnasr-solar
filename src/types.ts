/**
 * Alnasr Solar ERP - Domain Types (معايير النظم المالية والإدارية الشاملة)
 * Decoupled type system supporting proper multi-currency Double-Entry Ledger,
 * inventory valuation, and multi-user configurations.
 */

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

// ---------------------------------------------------------------------------
// 1. Financial Module Types (النظام المالي والمحاسبي وقيد اليومية المزدوج)
// ---------------------------------------------------------------------------

export type AccountCategory = 'assets' | 'liabilities' | 'equity' | 'revenue' | 'expenses';
export type AccountDrCr = 'debit' | 'credit';

export interface Account {
  id: string;
  code: string;               // الترميز المحاسبي الشجري (مثل: 1111)
  name: string;               // اسم الحساب
  type: AccountDrCr;          // طبيعة الحساب (مدين / دائن)
  balance: number;            // الرصيد الحالي بالعملة المحلية
  parentId?: string;          // الحساب الأب لتمكين الشجرة والدليل المحاسبي
  level: number;              // المستوى الهرمي (المستوى 1، 2، 3، إلخ)
  category: AccountCategory;  // التصنيف الرئيسي المالي للميزانية وقائمة الدخل
  isGroup: boolean;          // هل هو حساب رئيسي تجميعي (Group) أم فرعي يقبل الحركة (Leaf)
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
  number: string;             // رقم قيد اليومية التلقائي أو اليدوي
  date: string;               // تاريخ الحركة
  notes: string;              // البيان الإجمالي للقيد
  currencyId: string;         // العملة المستخدمة
  exchangeRate: number;       // سعر الصرف أثناء العملية
  lines: JournalLine[];       // خطوط القيد المحاسبي (مجموع المدين يجب أن يساوي مجموع الدائن)
  isPosted: boolean;          // حالة الترحيل للحسابات الختامية
  sourceType: 'manual' | 'invoice' | 'voucher' | 'system'; // مصدر القيد للمراجعة
  sourceId?: string;          // معرف المستند الأصلي (مثل معرف الفاتورة أو السند)
}

export type VoucherType = 'RCP' | 'PAY' | 'OPEN'; // قبض | صرف | قيد افتتاحي

export interface Voucher {
  id: string;
  number: string;             // رقم السند
  date: string;               // تاريخ السند
  type: VoucherType;          // نوع السند
  amount: number;             // المبلغ
  accountId: string;          // الحساب المقابل (الصندوق/البنك هو الحساب الرئيسي الافتراضي والسند يؤثر عليه وعلي هذا الحساب)
  cashAccountId: string;      // حساب الصندوق أو البنك المتأثر (الخزينة)
  currencyId: string;         // عملة السند
  exchangeRate: number;       // سعر الصرف للمطابقة المالية
  note: string;               // شرح السند
  isPosted: boolean;          // هل تم الترحيل لليومية العامة
  journalEntryId?: string;    // القيد المتولد تلقائياً عن السند
  paymentMethod: 'cash' | 'check' | 'wire'; // طريقة الدفع
}

// ---------------------------------------------------------------------------
// 2. Inventory & CRM Types (نظام إدارة المخازن والمستودعات والعملاء والموردين)
// ---------------------------------------------------------------------------

export interface Item {
  id: string;
  code: string;               // رمز الصنف (Barcode/SKU)
  name: string;               // اسم الصنف
  unit: string;               // وحدة القياس (قطعة، متر، طقم..)
  price: number;              // سعر البيع الافتراضي
  quantity: number;           // الكمية الحالية الكلية في النظام
  groupId?: string;           // مجموعة الأصناف التابع لها
  costPrice: number;          // تكلفة الصنف الحالية (تتحرك مع عمليات الشراء بمتوسط التكلفة WAC)
  minQuantityLimit?: number;  // حد الطلب للتنبيه عند انخفاض الكمية
}

export interface GenericEntity {
  id: string;
  code: string;
  name: string;
  phone?: string;
  address?: string;
  type?: string;              // لتوافقية Zustand العامة للكيانات البسيطة
}

export type InvoiceType = 'SALES' | 'PURCHASE' | 'SALES_RETURN' | 'PURCHASE_RETURN';

export interface InvoiceItem {
  itemId: string;
  quantity: number;
  price: number;              // سعر الوحدة المبيعة / المشتراة
  costPrice: number;          // تكلفة الوحدة وقت الفاتورة (للوصول إلى مجمل الربح الدقيق وعمل حركات القيد المالي)
  itemDiscount?: number;      // خصم خاص بالسطر
}

export interface Invoice {
  id: string;
  number: string;             // رقم الفاتورة مبيعات/مشتريات
  date: string;               // تاريخ الفاتورة
  type: InvoiceType;          // نوع الفاتورة
  entityType: 'customers' | 'suppliers'; // تصنيف الكيان المستهدف
  entityId: string;           // معرف العميل أو المورد
  currencyId: string;         // رمز العملة
  exchangeRate: number;       // سعر الصرف
  storeId: string;            // المستودع المتأثر بالكميات
  items: InvoiceItem[];       // تفاصيل الأصناف المحملة
  taxPercent: number;         // نسبة الضرائب المعتمدة (مثلاً ضريبة القيمة المضافة)
  taxAmount: number;          // قيمة الضريبة الإجمالية
  discount: number;           // خصم إجمالي للفاتورة
  subTotal: number;           // المجموع قبل الخصم والضريبة
  total: number;              // المجموع النهائي الصافي المستحق للفاتورة
  paymentStatus: 'cash' | 'credit'; // الدفع نقداً أم بالآجل
  journalEntryId?: string;    // القيد المحاسبي المتولد تلقائياً لتأثير العميل/المورد مع المبيعات والمخزن والتكلفة
  isPosted: boolean;          // هل تم ترحيل الفاتورة وتأثيرها المخزني والمالي
  notes: string;              // ملاحظات عامة
}

export interface StockTransaction {
  id: string;
  itemId: string;
  type: 'IN' | 'OUT' | 'TRANSFER'; // حركة واردة | صادرة | تحويل داخلي
  quantity: number;
  costPrice: number;          // التكلفة في هذا الدخول/الخروج
  date: string;
  storeId: string;            // المستودع المتأثر
  targetStoreId?: string;     // المستودع المستهدف في حالة التحويل
  sourceDocId: string;        // المستند المولد للحركة (رقم الفاتورة أو رقم التحويل)
  sourceDocType: 'invoice' | 'transfer' | 'manual';
}

// ---------------------------------------------------------------------------
// 3. Human Resources & Payroll Types (نظام شؤون الموظفين والمرتبات الإداري)
// ---------------------------------------------------------------------------

export interface Employee {
  id: string;
  code: string;               // الرقم الوظيفي
  name: string;               // الاسم الكامل للموظف
  department: string;         // القسم (الإدارة، المبيعات، الصيانة، الهندسة...)
  jobTitle: string;           // المسمى الوظيفي
  hiringDate: string;         // تاريخ التوظيف
  basicSalary: number;        // الراتب الأساسي بالعملة المحلية
  allowances: number;         // إجمالي البدلات (سكن، مواصلات...)
  deductions: number;         // الاستقطاعات والجزاءات
  status: 'active' | 'suspended' | 'terminated'; // الحالة الوظيفية
  bankAccountNumber?: string; // الحساب البنكي لتحويل الراتب
}

export interface PayrollPeriod {
  id: string;
  month: string;              // الشهر والسنة (مثال: 2026-05)
  issueDate: string;          // تاريخ الإصدار والسداد
  notes: string;
  isPosted: boolean;          // هل ترحلت للقيود المالية كاستحقاق أو صرف رواتب
  journalEntryId?: string;    // القيد المتولد عن كشف الرواتب
}

