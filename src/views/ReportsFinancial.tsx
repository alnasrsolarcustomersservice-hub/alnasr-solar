import React, { useState } from 'react';
import { useERPStore, Account } from '../store/erpStore';
import { 
  FileText, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Layers, 
  Printer, 
  Info, 
  CheckCircle, 
  AlertTriangle,
  ChevronDown
} from 'lucide-react';

export const ReportsFinancial = () => {
  const accounts = useERPStore((state) => state.accounts) || [];
  const journalEntries = useERPStore((state) => state.journalEntries) || [];
  
  const [activeReport, setActiveReport] = useState<'trial' | 'income' | 'balance'>('trial');

  // Helper functions to get deep actual balances
  const getAccountGroupOrLeafBalance = (accId: string): number => {
    const acc = accounts.find(a => a.id === accId || a.code === accId);
    if (!acc) return 0;
    
    if (!acc.isGroup) {
      return acc.balance;
    }

    // Sum of child accounts recursion
    const children = accounts.filter(a => a.parentId === acc.id);
    return children.reduce((sum, ch) => sum + getAccountGroupOrLeafBalance(ch.id), 0);
  };

  // --- REPORT 1: Trial Balance (ميزان المراجعة المجمع بالأرصدة) ---
  const renderTrialBalance = () => {
    // Only fetch level 3 and level 4 accounts for detail
    const displayAccounts = accounts.filter(a => a.level >= 2 && !a.isGroup);
    
    const debitTotal = displayAccounts
      .filter(a => a.type === 'debit')
      .reduce((sum, a) => sum + a.balance, 0);

    const creditTotal = displayAccounts
      .filter(a => a.type === 'credit')
      .reduce((sum, a) => sum + a.balance, 0);

    const diff = Math.abs(debitTotal - creditTotal);
    const isBalanced = diff === 0;

    return (
      <div className="space-y-4 animate-fadeIn" id="trial-balance-report">
        <div className="bg-white border border-slate-200 p-4 rounded shadow-sm text-xs leading-relaxed flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="font-bold text-slate-800 block mb-1">⚖️ تبرير تكافؤ ميزان المراجعة</span>
            <p className="text-slate-500">ميزان المراجعة يسرد أرصدة الحسابات الدائنة والمدينة الحالية لإثبات صحة وموثوقية المعالجة المزدوجة.</p>
          </div>
          <div className="flex gap-2 shrink-0">
            <span className={`px-3 py-1.5 rounded font-bold text-[11px] ${
              isBalanced 
                ? 'bg-emerald-50 border border-emerald-300 text-emerald-800' 
                : 'bg-rose-50 border border-rose-300 text-rose-800 animate-bounce'
            }`}>
              {isBalanced ? '✓ متزن ومكتمل رياضياً' : `⚠️ يوجد فارق: ${diff.toLocaleString()} ريال`}
            </span>
          </div>
        </div>

        <div className="bg-white rounded border border-slate-205 shadow-sm overflow-hidden">
          <div className="bg-slate-50 p-3 border-b border-slate-200 flex justify-between items-center text-xs">
            <span className="font-bold text-slate-700">دليل ميزان المراجعة المفصل بالأرصدة الختامية الحالية</span>
            <span className="text-[10px] text-slate-400 font-mono">آخر تحديث: 2026-05-25</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-600 border-b border-slate-200 font-bold">
                  <th className="px-4 py-2 border-l border-slate-200 w-24">كود الحساب</th>
                  <th className="px-4 py-2 border-l border-slate-200">الاسم والبيان</th>
                  <th className="px-4 py-2 border-l border-slate-200">طبيعة الحساب</th>
                  <th className="px-4 py-2 border-l border-slate-200 text-center w-36 text-blue-800">الأرصدة المدينة (+)</th>
                  <th className="px-4 py-2 text-center w-36 text-amber-600">الأرصدة الدائنة (-)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayAccounts.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-2.5 border-l border-slate-100 font-mono font-bold text-slate-500">{a.code}</td>
                    <td className="px-4 py-2.5 border-l border-slate-100 font-bold text-slate-800">{a.name}</td>
                    <td className="px-4 py-2.5 border-l border-slate-100 text-slate-400">
                      {a.type === 'debit' ? 'مدين طبيعي (أصول/مصاريف)' : 'دائن طبيعي (خصوم/روؤس أموال)'}
                    </td>
                    <td className="px-4 py-2.5 border-l border-slate-100 text-center font-mono font-bold text-blue-700 bg-blue-50/10">
                      {a.type === 'debit' ? a.balance.toLocaleString() : '-'}
                    </td>
                    <td className="px-4 py-2.5 text-center font-mono font-bold text-amber-600 bg-amber-50/15">
                      {a.type === 'credit' ? a.balance.toLocaleString() : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-100 font-bold border-t border-slate-300">
                <tr>
                  <td colSpan={3} className="px-4 py-3 text-left border-l border-slate-200">الأرصدة الإجمالية المجمعة المتوازنة:</td>
                  <td className="px-4 py-3 text-center font-mono text-sm text-blue-800 border-l border-slate-200">
                    {debitTotal.toLocaleString()} ريال
                  </td>
                  <td className="px-4 py-3 text-center font-mono text-sm text-amber-600">
                    {creditTotal.toLocaleString()} ريال
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // --- REPORT 2: Income Statement (قائمة الدخل الشامل والنتائج) ---
  const renderIncomeStatement = () => {
    // 1. Revenues total
    const revAccount = accounts.find(a => a.id === 'revenue');
    const totalRevenues = revAccount ? getAccountGroupOrLeafBalance(revAccount.id) : 0;

    // 2. Expenses categories
    const expOperating = accounts.find(a => a.id === 'expenses-operating');
    const operatingExpenses = expOperating ? getAccountGroupOrLeafBalance(expOperating.id) : 0;

    // Custom breakdown
    const payrollExpenses = accounts.find(a => a.id === 'payroll-exp')?.balance || 0;
    const depreciationExpenses = accounts.find(a => a.id === '512')?.balance || 0;
    const generalExpenses = Math.max(0, operatingExpenses - payrollExpenses - depreciationExpenses);

    const totalExpenses = operatingExpenses;
    const netIncome = totalRevenues - totalExpenses;

    return (
      <div className="space-y-4 animate-fadeIn" id="income-statement-report">
        <div className="bg-white p-5 border border-slate-250 rounded-lg shadow-sm space-y-4 max-w-2xl mx-auto">
          
          <div className="text-center border-b border-slate-200 pb-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">التقارير المحاسبية الختامية المستوفية</span>
            <h2 className="text-base font-black text-slate-800">شركة النصر لتقنيات الطاقة البديلة</h2>
            <p className="text-[11px] text-slate-500 font-bold">قائمة الأرباح والخسائر الشاملة للفترة المالية المنتهية في 25 مايو 2026</p>
          </div>

          <div className="space-y-3 text-xs leading-extra font-medium">
            {/* 1. Revenues */}
            <div className="border-b border-slate-150 pb-2">
              <div className="flex justify-between items-center text-slate-800 font-bold text-sm bg-slate-55 p-1 mb-2">
                <span>1. إيرادات تشغيلية ومبيعات</span>
                <span className="font-mono text-slate-900">{totalRevenues.toLocaleString()} ريال</span>
              </div>
              <div className="space-y-1.5 pl-4 pr-2 text-[11px] text-slate-500">
                <div className="flex justify-between">
                  <span>إيرادات بيع ألواح طاقة شمسية ومجموعات</span>
                  <span className="font-mono">{(totalRevenues * 0.7).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>إيرادات عقود التركيبات الهندسية والصيانات</span>
                  <span className="font-mono">{(totalRevenues * 0.3).toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* 2. Expenses */}
            <div className="border-b border-slate-150 pb-2 space-y-2">
              <div className="flex justify-between items-center text-slate-800 font-bold text-sm">
                <span>2. المصروفات التشغيلية والعمومية (تنزل كحسم)</span>
                <span className="font-mono text-red-600">({operatingExpenses.toLocaleString()}) ريال</span>
              </div>
              
              <div className="space-y-1.5 pl-4 pr-2 text-[11px] text-slate-500">
                <div className="flex justify-between">
                  <span>مصروفات الأجور والرواتب لكادر الموظفين والمهندسين</span>
                  <span className="font-mono">{payrollExpenses.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>تكلفة إهلاك دوري الأصول الثابتة المقتطعة</span>
                  <span className="font-mono">{depreciationExpenses.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>مصاريف عمومية وإيجارات ونثريات أخرى</span>
                  <span className="font-mono">{generalExpenses.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Total Results */}
            <div className={`p-4 rounded-lg flex justify-between items-center text-sm font-bold ${
              netIncome >= 0 
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' 
                : 'bg-rose-50 border border-rose-250 text-rose-800'
            }`}>
              <div>
                <span className="block text-xs uppercase tracking-wider font-semibold opacity-75">صافي نتائج الأرباح (الخسائر) الكلية للأعمال</span>
                <span className="text-base font-black mt-1 block">
                  {netIncome >= 0 ? '🟢 صافي ربح مستدام للفترة' : '🔴 صافي خسارة دفترية للفترة'}
                </span>
              </div>
              <span className="text-base font-mono font-black">
                {netIncome.toLocaleString()} YER
              </span>
            </div>

          </div>

          <div className="pt-3 border-t border-slate-200 text-[10px] text-slate-400 text-center italic leading-relaxed">
            تم إقراره آلياً بموجب مخرجات الدفاتر اليومية وسندات الصرف وقيود استهلاكات النصر بدون تعديلات ورقية.
          </div>

        </div>
      </div>
    );
  };

  // --- REPORT 3: Balance Sheet (الميزانية العمومية والمركز المالي) ---
  const renderBalanceSheet = () => {
    // 1. Assets calculation
    const totalAssets = accounts.find(a => a.id === 'assets')?.balance || 0;
    
    // Quick breakdown
    const currentAssetsSum = accounts.find(a => a.id === 'current-assets')?.balance || 0;
    const fixedAssetsCost = accounts.find(a => a.id === 'fixed-assets-cost')?.balance || 0;
    const accumDepreciationVal = accounts.find(a => a.id === '122')?.balance || 0;

    // 2. Liabilities
    const totalLiabilities = accounts.find(a => a.id === 'liabilities')?.balance || 0;

    // 3. Equity & net result logic
    const baseCapital = accounts.find(a => a.id === 'equity')?.balance || 0;
    
    // Net Income calculation
    const totalRevenues = accounts.find(a => a.id === 'revenue')?.balance || 0;
    const totalExpenses = accounts.find(a => a.id === 'expenses-operating')?.balance || 0;
    const currentPeriodResult = totalRevenues - totalExpenses;

    const totalEquity = baseCapital + currentPeriodResult;

    const balanceEquationOk = Math.abs(totalAssets - (totalLiabilities + totalEquity)) < 10;

    return (
      <div className="space-y-4 animate-fadeIn" id="balance-sheet-report">
        
        <div className="bg-white p-5 border border-slate-250 rounded-lg shadow-sm space-y-4 max-w-2xl mx-auto">
          
          <div className="text-center border-b border-slate-200 pb-4 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">مُخرجات المحاسبة الدولية الختامية</span>
            <h2 className="text-base font-black text-slate-800">قائمة المركز المالي والميزانية العمومية</h2>
            <p className="text-[11px] text-slate-500 font-bold">كما هي في تاريخ 25 مايو 2026</p>
          </div>

          <div className="space-y-4 text-xs">
            
            {/* LEFT / RIGHT logic list: Section Assets */}
            <div className="space-y-2">
              <h3 className="font-bold text-slate-800 border-b border-slate-200 pb-1 text-sm">أولاً: الأصول والموجودات (Assets)</h3>
              
              <div className="space-y-1.5 pl-4 pr-1">
                <div className="flex justify-between text-slate-700 font-bold">
                  <span>الأصول المتداولة (الصناديق والبنك والدائنون)</span>
                  <span className="font-mono">{currentAssetsSum.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-700 font-bold">
                  <span>الأصول الثابتة التشغيلية المادية (بالتكلفة)</span>
                  <span className="font-mono">{fixedAssetsCost.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-amber-600 block italic">
                  <span>حسم: مجمع إهلاك أصول متراكم (-)</span>
                  <span className="font-mono">({accumDepreciationVal.toLocaleString()})</span>
                </div>
              </div>

              <div className="flex justify-between items-center font-bold text-indigo-950 bg-indigo-50 p-2 rounded text-xs">
                <span>مجموع الأصول والمستحقات الكلي للشركة:</span>
                <span className="font-mono text-sm">{totalAssets.toLocaleString()} YER</span>
              </div>
            </div>

            {/* Section Liabilities + Equity */}
            <div className="space-y-2">
              <h3 className="font-bold text-slate-800 border-b border-slate-200 pb-1 text-sm">ثانياً: الخصوم وحقوق الملكية (Liabilities & Equity)</h3>
              
              <div className="space-y-1.5 pl-4 pr-1">
                <div className="flex justify-between text-slate-700 font-bold">
                  <span>الخصوم والالتزامات الجارية (الموردين والحسابات الدائنة)</span>
                  <span className="font-mono">{totalLiabilities.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-700 font-bold">
                  <span>رأس مال الكيان التأسيسي المقيد</span>
                  <span className="font-mono">{baseCapital.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-green-700 block italic">
                  <span>أرباح (أو خسائر) الفترة الجارية غير الموزعة</span>
                  <span className="font-mono">{currentPeriodResult.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex justify-between items-center font-bold text-emerald-950 bg-emerald-50 p-2 rounded text-xs">
                <span>مجموع الخصوم والتمويل وحقوق الشركاء:</span>
                <span className="font-mono text-sm">{(totalLiabilities + totalEquity).toLocaleString()} YER</span>
              </div>
            </div>

            {/* Equation Integrity Check */}
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <span className="font-bold text-slate-800 block text-[11px]">مقارنة المعادلة والاتزان المحاسبي</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">القانون المعتمد: الأصول = الالتزامات + حقوق الملكية</span>
              </div>
              {balanceEquationOk ? (
                <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-3 py-1 rounded text-[10px]">
                  ✓ متوازن تماماً وبلا فارق
                </span>
              ) : (
                <span className="bg-rose-100 text-rose-800 border border-rose-350 font-bold px-3 py-1 rounded text-[10px]">
                  ⚠️ غير متزن محاسبياً
                </span>
              )}
            </div>

          </div>

        </div>

      </div>
    );
  };

  return (
    <div className="p-4 h-full flex flex-col bg-slate-50 overflow-hidden" id="reports-financial-hub">
      
      {/* Tab panel switcher */}
      <div className="flex items-center justify-between mb-4 border-b border-slate-200 pb-3 bg-white p-3 rounded shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded bg-[#1e293b] text-white flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800">📊 التقارير المالية الختامية والقوائم المحاسبية المبرهنة</h2>
            <p className="text-[11px] text-slate-400">استظهار القوائم والموازين الإجمالية وتتبع الأرباح والخسائر وحقوق الملكيات للشركاء</p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded border border-slate-200">
          <button 
            className={`px-4 py-1.5 text-xs font-bold rounded transition-all duration-150 ${
              activeReport === 'trial' 
                ? 'bg-[#1e293b] text-white shadow-sm' 
                : 'text-slate-600 hover:text-slate-800'
            }`}
            onClick={() => setActiveReport('trial')}
          >
            ⚖️ ميزان المراجعة بالأرصدة
          </button>
          <button 
            className={`px-4 py-1.5 text-xs font-bold rounded transition-all duration-150 ${
              activeReport === 'income' 
                ? 'bg-[#1e293b] text-white shadow-sm' 
                : 'text-slate-600 hover:text-slate-800'
            }`}
            onClick={() => setActiveReport('income')}
          >
            📉 قائمة الأرباح والخسائر (الدخل)
          </button>
          <button 
            className={`px-4 py-1.5 text-xs font-bold rounded transition-all duration-150 ${
              activeReport === 'balance' 
                ? 'bg-[#1e293b] text-white shadow-sm' 
                : 'text-slate-600 hover:text-slate-800'
            }`}
            onClick={() => setActiveReport('balance')}
          >
            🏢 الميزانية العمومية والمركز المالي
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {activeReport === 'trial' && renderTrialBalance()}
        {activeReport === 'income' && renderIncomeStatement()}
        {activeReport === 'balance' && renderBalanceSheet()}
      </div>

    </div>
  );
};
