import React, { useState } from 'react';
import { useERPStore, JournalLine } from '../store/erpStore';
import { 
  FileText, 
  Plus, 
  Trash2, 
  AlertTriangle, 
  FileSignature, 
  Layers, 
  User, 
  Map, 
  Printer, 
  TrendingUp, 
  TrendingDown, 
  History,
  Info
} from 'lucide-react';

export const JournalEntryForm = () => {
  const accounts = useERPStore((state) => state.accounts) || [];
  const costCenters = useERPStore((state) => state.costCenters) || [];
  const journalEntries = useERPStore((state) => state.journalEntries) || [];
  const addJournalEntry = useERPStore((state) => state.addJournalEntry);
  const deleteJournalEntry = useERPStore((state) => state.deleteJournalEntry);
  const openTab = useERPStore((state) => state.openTab);

  // Manual JV States
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState<Omit<JournalLine, 'id'>[]>([
    { accountId: '', debit: 0, credit: 0, description: '', costCenterId: '' },
    { accountId: '', debit: 0, credit: 0, description: '', costCenterId: '' }
  ]);

  const [activeSubTab, setActiveSubTab] = useState<'create' | 'ledger' | 'entries'>('ledger');
  const [selectedLedgerAccountId, setSelectedLedgerAccountId] = useState<string>('');
  const [selectedLedgerCostCenterId, setSelectedLedgerCostCenterId] = useState<string>('');

  const totalDebit = lines.reduce((sum, line) => sum + (Number(line.debit) || 0), 0);
  const totalCredit = lines.reduce((sum, line) => sum + (Number(line.credit) || 0), 0);
  const diff = Math.abs(totalDebit - totalCredit);
  const isBalanced = totalDebit > 0 && totalDebit === totalCredit;

  const handleAddField = () => {
    setLines([...lines, { accountId: '', debit: 0, credit: 0, description: '', costCenterId: '' }]);
  };

  const handleRemoveField = (index: number) => {
    if (lines.length <= 2) {
      alert('يجب أن يحتوي القيد على سطرين على الأقل لإتمام القيد المزدوج!');
      return;
    }
    setLines(lines.filter((_, i) => i !== index));
  };

  const handleLineChange = (index: number, field: keyof Omit<JournalLine, 'id'>, value: any) => {
    const updated = [...lines];
    if (field === 'debit') {
      updated[index].debit = Number(value) || 0;
      if (Number(value) > 0) {
        updated[index].credit = 0; // cannot be both debit & credit
      }
    } else if (field === 'credit') {
      updated[index].credit = Number(value) || 0;
      if (Number(value) > 0) {
        updated[index].debit = 0; // cannot be both
      }
    } else {
      updated[index][field] = value;
    }
    setLines(updated);
  };

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBalanced) {
      alert(`القيد غير متزن محاسبياً! فارق المدين والدائن يساوي: ${diff.toLocaleString()} ريال`);
      return;
    }

    if (lines.some(l => !l.accountId)) {
      alert('الرجاء اختيار الحساب المتأثر في جميع السطور المضافة!');
      return;
    }

    const journalNumber = `JV-${Math.floor(Math.random() * 90000) + 10000}`;
    const entryId = 'jv-' + Math.random().toString(36).substring(2, 9);

    addJournalEntry({
      id: entryId,
      number: journalNumber,
      date,
      notes: notes || 'قيد تسوية يدوي عام',
      lines: lines.map((l, i) => ({
        id: `jl-manual-${i}-${Date.now()}`,
        accountId: l.accountId,
        debit: Number(l.debit) || 0,
        credit: Number(l.credit) || 0,
        description: l.description || notes || 'قيد يومية مفصل باليوم والمقدار',
        costCenterId: l.costCenterId || undefined
      }))
    });

    alert(`تم فتح وحفظ قيد اليومية العام بالرقم المحاسبي المولد: ${journalNumber}`);
    
    // Clear Form
    setDate(new Date().toISOString().split('T')[0]);
    setNotes('');
    setLines([
      { accountId: '', debit: 0, credit: 0, description: '', costCenterId: '' },
      { accountId: '', debit: 0, credit: 0, description: '', costCenterId: '' }
    ]);
    setActiveSubTab('entries');
  };

  // Compile running ledger for high tier reports
  const getCompiledLedgerRows = () => {
    if (!selectedLedgerAccountId) return [];
    
    const matchedAccount = accounts.find(a => a.id === selectedLedgerAccountId || a.code === selectedLedgerAccountId);
    if (!matchedAccount) return [];

    const rows: { date: string; source: string; notes: string; debit: number; credit: number; ccName: string }[] = [];

    // 1. Gather starting balance if applicable
    // (Wait, we can calculate starting or just fetch actual journal/vouchers affectations)
    
    // 2. Scan all manual journal entries
    journalEntries.forEach((je) => {
      je.lines.forEach((line) => {
        if (line.accountId === selectedLedgerAccountId) {
          if (selectedLedgerCostCenterId && line.costCenterId !== selectedLedgerCostCenterId) return;
          const cc = costCenters.find(c => c.id === line.costCenterId);
          rows.push({
            date: je.date,
            source: je.number,
            notes: line.description || je.notes,
            debit: line.debit,
            credit: line.credit,
            ccName: cc ? cc.name : '-'
          });
        }
      });
    });

    // 3. Scan all cash/bank vouchers affecting this account
    // (Vouchers are generated via VoucherForm, and stored. Let's get access to vouchers from store)
    const vouchers = useERPStore.getState().vouchers || [];
    vouchers.forEach((v) => {
      if (v.accountId === selectedLedgerAccountId) {
        rows.push({
          date: v.date,
          source: v.number,
          notes: v.note || 'سند قبض/صرف مالي',
          debit: v.type === 'RCP' ? v.amount : 0,
          credit: v.type === 'PAY' ? v.amount : 0,
          ccName: '-'
        });
      }
    });

    // Sort chronologically
    return rows.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  const ledgerRows = getCompiledLedgerRows();
  const matchedAccount = accounts.find(a => a.id === selectedLedgerAccountId);
  
  // Calculate running balances
  let currentBalance = 0;
  const ledgerWithRunning = ledgerRows.map((row) => {
    // If account type is debit: balance + debit - credit
    // If credit: balance + credit - debit
    const change = matchedAccount?.type === 'debit' 
      ? (row.debit - row.credit) 
      : (row.credit - row.debit);
    currentBalance += change;
    return {
      ...row,
      runningBalance: currentBalance
    };
  });

  return (
    <div className="p-4 h-full flex flex-col bg-slate-50 overflow-hidden" id="journals-and-ledger-explorer">
      {/* Tab panel switcher */}
      <div className="flex items-center justify-between mb-4 border-b border-slate-200 pb-3 bg-white p-3 rounded shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded bg-blue-700 text-white flex items-center justify-center">
            <FileSignature className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800">📖 نظام القيود المحاسبية ودفتر الأستاذ العام</h2>
            <p className="text-[11px] text-slate-400">تسجيل القيود اليدوية والتسويات، واستعراض حركات الصناديق والبنوك بالترتيب الزمني</p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded border border-slate-200">
          <button 
            className={`px-4 py-1.5 text-xs font-bold rounded transition-all duration-150 ${
              activeSubTab === 'ledger' 
                ? 'bg-white text-blue-700 shadow-sm' 
                : 'text-slate-600 hover:text-slate-800'
            }`}
            onClick={() => setActiveSubTab('ledger')}
          >
            📉 كشف حساب تفصيلي (العام)
          </button>
          <button 
            className={`px-4 py-1.5 text-xs font-bold rounded transition-all duration-150 ${
              activeSubTab === 'create' 
                ? 'bg-white text-blue-700 shadow-sm' 
                : 'text-slate-600 hover:text-slate-800'
            }`}
            onClick={() => setActiveSubTab('create')}
          >
            ✍️ إنشاء قيد محاسبي يدوي
          </button>
          <button 
            className={`px-4 py-1.5 text-xs font-bold rounded transition-all duration-150 ${
              activeSubTab === 'entries' 
                ? 'bg-white text-blue-700 shadow-sm' 
                : 'text-slate-600 hover:text-slate-800'
            }`}
            onClick={() => setActiveSubTab('entries')}
          >
            📜 أرشيف قيود التسويات المحفوظة
          </button>
        </div>
      </div>

      {activeSubTab === 'create' ? (
        <form onSubmit={handleSaveEntry} className="flex-1 flex flex-col overflow-hidden gap-4">
          <div className="bg-white p-4 rounded shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-500">تاريخ القيد المالي *</label>
              <input 
                type="date"
                required
                className="w-full border border-slate-300 rounded px-3 py-1.5 text-xs font-mono"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="space-y-1 md:col-span-2">
              <label className="block text-xs font-bold text-slate-500">البيان الإجمالي والشرح الرئيسي للمستند</label>
              <input 
                type="text"
                placeholder="مثال: تسويات جردية وإثبات استهلاكات الأصول أو فوارق العملات..."
                className="w-full border border-slate-300 rounded px-3 py-1.5 text-xs outline-none focus:border-blue-600"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="bg-white rounded border border-slate-200 shadow-sm flex-1 flex flex-col overflow-hidden">
            <div className="bg-slate-50 px-4 py-2 flex justify-between items-center border-b border-slate-200 text-xs font-bold text-slate-700">
              <span>خطوط القيد المزدوج المعممي</span>
              <button
                type="button"
                onClick={handleAddField}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1 rounded flex items-center gap-1.5 font-bold"
              >
                <Plus className="w-3.5 h-3.5" />
                إضافة سطر حسابي جديد
              </button>
            </div>

            <div className="flex-1 overflow-auto p-2">
              <table className="w-full text-right border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 border-b border-slate-200">
                    <th className="px-3 py-2 border-l border-slate-200">الحساب المحاسبي المتأثر *</th>
                    <th className="px-3 py-2 border-l border-slate-200 text-center w-28">مدين (Debit)</th>
                    <th className="px-3 py-2 border-l border-slate-200 text-center w-28">دائن (Credit)</th>
                    <th className="px-3 py-2 border-l border-slate-200">البيان والشرح التفصيلي للسطر</th>
                    <th className="px-3 py-2 border-l border-slate-200 w-44">مركز التكلفة</th>
                    <th className="px-3 py-2 text-center w-12">حذف</th>
                  </tr>
                </thead>
                <tbody>
                  {lines.map((line, index) => (
                    <tr key={index} className="border-b border-slate-100 hover:bg-slate-50/50">
                      <td className="px-2 py-1.5 border-l border-slate-100">
                        <select
                          required
                          className="w-full border border-slate-300 rounded p-1 text-xs bg-white outline-none"
                          value={line.accountId}
                          onChange={(e) => handleLineChange(index, 'accountId', e.target.value)}
                        >
                          <option value="">-- اختر الحساب المالي من الشجرة --</option>
                          {accounts.filter(a => !a.isGroup).map((a) => (
                            <option key={a.id} value={a.id}>
                              [{a.code}] - {a.name} ({a.type === 'debit' ? 'مدين' : 'دائن'})
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-2 py-1.5 border-l border-slate-100 w-28">
                        <input
                          type="number"
                          min={0}
                          placeholder="0"
                          className="w-full border border-slate-300 rounded p-1 font-mono font-bold text-center text-blue-700 text-xs"
                          value={line.debit || ''}
                          onChange={(e) => handleLineChange(index, 'debit', e.target.value)}
                        />
                      </td>
                      <td className="px-2 py-1.5 border-l border-slate-100 w-28">
                        <input
                          type="number"
                          min={0}
                          placeholder="0"
                          className="w-full border border-slate-300 rounded p-1 font-mono font-bold text-center text-amber-600 text-xs"
                          value={line.credit || ''}
                          onChange={(e) => handleLineChange(index, 'credit', e.target.value)}
                        />
                      </td>
                      <td className="px-2 py-1.5 border-l border-slate-100">
                        <input
                          type="text"
                          placeholder="بيان حركة السطر مستقلة..."
                          className="w-full border border-slate-300 rounded p-1 text-xs outline-none"
                          value={line.description}
                          onChange={(e) => handleLineChange(index, 'description', e.target.value)}
                        />
                      </td>
                      <td className="px-2 py-1.5 border-l border-slate-100 w-44">
                        <select
                          className="w-full border border-slate-300 rounded p-1 text-xs bg-white"
                          value={line.costCenterId || ''}
                          onChange={(e) => handleLineChange(index, 'costCenterId', e.target.value)}
                        >
                          <option value="">-- خيار بدون مركز --</option>
                          {costCenters.map(cc => (
                            <option key={cc.id} value={cc.id}>
                              [{cc.code}] - {cc.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-2 py-1.5 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveField(index)}
                          className="text-red-500 hover:text-red-700 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Total Balance Sheet integrity checker bar */}
            <div className="bg-slate-100 border-t border-slate-300 p-4 flex flex-col sm:flex-row justify-between items-center text-xs">
              <div className="flex gap-4 mb-2 sm:mb-0">
                <div className="bg-blue-50 border border-blue-200 px-4 py-1.5 rounded">
                  <span className="text-slate-500">مجموع الجانب المدين:</span>
                  <span className="font-mono font-bold text-blue-700 ml-2 text-sm">{totalDebit.toLocaleString()} ريال</span>
                </div>
                <div className="bg-amber-50 border border-amber-200 px-4 py-1.5 rounded">
                  <span className="text-slate-500">مجموع الجانب الدائن:</span>
                  <span className="font-mono font-bold text-amber-600 ml-2 text-sm">{totalCredit.toLocaleString()} ريال</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {isBalanced ? (
                  <div className="bg-emerald-100 text-emerald-800 border-emerald-300 border px-4 py-1.5 rounded font-bold flex items-center gap-2">
                    <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></span>
                    القيد متزن محاسبياً ✓ جاهز للحفظ والترحيل للدفاتر
                  </div>
                ) : (
                  <div className="bg-red-100 text-red-800 border-red-300 border px-4 py-1.5 rounded font-bold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-600 animate-bounce" />
                    القيد اليدوي غير متزن! الفارق: {diff.toLocaleString()} (يجب تصحيحه)
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!isBalanced}
                  className={`px-6 py-2 rounded text-xs font-bold transition-colors ${
                    isBalanced 
                      ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md' 
                      : 'bg-slate-300 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  💾 ترحيل وحفظ القيد العام
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : activeSubTab === 'ledger' ? (
        <div className="flex-1 flex flex-col overflow-hidden gap-4">
          {/* Account selector panel */}
          <div className="bg-white p-4 rounded shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-500">اختر الحساب المحاسبي للتدقيق *</label>
              <select
                className="w-full border border-slate-300 rounded px-3 py-1.5 text-xs bg-slate-50 font-bold focus:bg-white focus:border-blue-600 outline-none"
                value={selectedLedgerAccountId}
                onChange={(e) => setSelectedLedgerAccountId(e.target.value)}
              >
                <option value="">-- حدد حساباً لتوليد كشف حسابه --</option>
                {accounts.filter(a => !a.isGroup).map((a) => (
                  <option key={a.id} value={a.id}>
                    [{a.code}] - {a.name} ({a.type === 'debit' ? 'مدين طبيعي' : 'دائن طبيعي'})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-500">مركز تكلفة تفصيلي (اختياري)</label>
              <select
                className="w-full border border-slate-300 rounded px-3 py-1.5 text-xs bg-slate-50 focus:bg-white outline-none"
                value={selectedLedgerCostCenterId}
                onChange={(e) => setSelectedLedgerCostCenterId(e.target.value)}
              >
                <option value="">-- كامل حركات الحساب لجميع الفروع --</option>
                {costCenters.map(cc => (
                  <option key={cc.id} value={cc.id}>
                    [{cc.code}] - {cc.name}
                  </option>
                ))}
              </select>
            </div>

            {matchedAccount && (
              <div className="text-left bg-slate-100 p-2 border border-slate-200 rounded self-end">
                <div className="text-[10px] text-slate-500 font-bold">طبيعة الحساب المعتمدة</div>
                <div className="text-xs font-bold text-slate-800">
                  {matchedAccount.type === 'debit' ? '🔴 حساب ذو طبيعة مدينة' : '🔵 حساب ذو طبيعة دائنة'}
                </div>
              </div>
            )}
          </div>

          {/* Compiled ledger rows */}
          {selectedLedgerAccountId ? (
            <div className="bg-white border border-slate-200 rounded shadow-sm flex-1 flex flex-col overflow-hidden">
              <div className="bg-slate-50 p-3 border-b border-slate-200 flex justify-between items-center text-xs">
                <span className="font-bold text-slate-700">
                  📁 كشف حركات أستاذ الحساب: {matchedAccount?.name} ({matchedAccount?.code})
                </span>
                <button
                  onClick={() => {
                    window.print();
                  }}
                  className="bg-[#2d3e50] hover:bg-slate-800 text-white px-3 py-1.5 rounded font-bold text-[10px] flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  طباعة كشف الحساب الحالي
                </button>
              </div>

              <div className="flex-1 overflow-auto">
                <table className="w-full text-right border-collapse text-xs">
                  <thead className="bg-slate-100 text-slate-700 sticky top-0 z-10 shadow-sm">
                    <tr>
                      <th className="px-3 py-2 border-b border-l border-slate-200 text-center w-24">تاريخ السند</th>
                      <th className="px-3 py-2 border-b border-l border-slate-200 font-bold text-slate-600 text-center">رقم المستند/المصدر</th>
                      <th className="px-3 py-2 border-b border-l border-slate-200">البيان والشرح للتسوية الممثلة</th>
                      <th className="px-3 py-2 border-b border-l border-slate-200 text-center w-28 text-blue-700">الجانب المدين (+)</th>
                      <th className="px-3 py-2 border-b border-l border-slate-200 text-center w-28 text-amber-600">الجانب الدائن (-)</th>
                      <th className="px-3 py-2 border-b border-l border-slate-250 w-28 text-center text-slate-500 font-mono font-bold border-r">مركز التكلفة</th>
                      <th className="px-3 py-2 border-b border-slate-200 text-center w-32 font-bold bg-slate-50 text-indigo-900">الرصيد الجاري</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Add opening balance row from store */}
                    <tr className="bg-yellow-50/50">
                      <td className="px-3 py-2 border-b border-l border-slate-100 text-center font-bold text-slate-400">تأسيسي</td>
                      <td className="px-3 py-2 border-b border-l border-slate-100 font-bold text-slate-400 text-center">أرصدة افتتاحية</td>
                      <td className="px-3 py-2 border-b border-l border-slate-100 italic text-slate-400">الرصيد المالي في دليل الحسابات الأولي</td>
                      <td className="px-3 py-2 border-b border-l border-slate-100 text-center font-mono">-</td>
                      <td className="px-3 py-2 border-b border-l border-slate-100 text-center font-mono">-</td>
                      <td className="px-3 py-2 border-b border-l border-slate-100 text-center">-</td>
                      <td className="px-3 py-2 border-b border-slate-100 text-center font-mono font-bold text-indigo-800 bg-yellow-50">
                        {/* We use calculation based on initial balances or direct values */}
                        {(matchedAccount?.balance || 0).toLocaleString()} YER
                      </td>
                    </tr>

                    {ledgerWithRunning.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-3 py-8 text-center text-slate-400 bg-white italic">
                          لا توجد قيود يومية أو سندات قبض وصرف مسجلة لهذا الحساب تحت مركز التكلفة وخصائص الفلترة المحددة
                        </td>
                      </tr>
                    ) : (
                      ledgerWithRunning.map((row, i) => {
                        const netRunningVal = (matchedAccount?.balance || 0) + row.runningBalance;
                        return (
                          <tr key={i} className="hover:bg-slate-50 transition-colors">
                            <td className="px-3 py-2 border-b border-l border-slate-100 text-center font-mono">{row.date}</td>
                            <td className="px-3 py-2 border-b border-l border-slate-100 text-center font-mono font-bold text-inner text-blue-600 selection:bg-blue-100">
                              {row.source}
                            </td>
                            <td className="px-3 py-2 border-b border-l border-slate-100 text-slate-600 font-bold">{row.notes}</td>
                            <td className="px-3 py-2 border-b border-l border-slate-100 text-center font-mono font-bold text-blue-700">
                              {row.debit > 0 ? row.debit.toLocaleString() : '-'}
                            </td>
                            <td className="px-3 py-2 border-b border-l border-slate-100 text-center font-mono font-bold text-amber-600">
                              {row.credit > 0 ? row.credit.toLocaleString() : '-'}
                            </td>
                            <td className="px-3 py-2 border-b border-l border-slate-100 text-center text-slate-500 font-mono">{row.ccName}</td>
                            <td className="px-3 py-2 border-b border-slate-100 text-center font-mono font-bold text-indigo-900 bg-slate-50">
                              {netRunningVal.toLocaleString()} YER
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Total Summary Footer */}
              <div className="bg-slate-100 p-4 border-t border-slate-300 flex justify-between items-center text-xs">
                <div className="flex gap-4">
                  <div className="bg-blue-50 border border-blue-200 px-4 py-1.5 rounded">
                    <span className="text-slate-500">مجموع مدينات الحساب (+):</span>
                    <span className="font-mono font-bold text-blue-700 ml-2">
                      {ledgerRows.reduce((s, r) => s + r.debit, 0).toLocaleString()} YER
                    </span>
                  </div>
                  <div className="bg-amber-50 border border-amber-200 px-4 py-1.5 rounded">
                    <span className="text-slate-500">مجموع دائنات الحساب (-):</span>
                    <span className="font-mono font-bold text-amber-600 ml-2">
                      {ledgerRows.reduce((s, r) => s + r.credit, 0).toLocaleString()} YER
                    </span>
                  </div>
                </div>

                <div className="text-left bg-indigo-50 border border-indigo-200 px-4 py-2 rounded">
                  <span className="font-bold text-indigo-900">الرصيد الإجمالي الختامي الجاري:</span>
                  <span className="font-mono font-bold text-indigo-800 text-sm ml-2">
                    {((matchedAccount?.balance || 0) + (ledgerWithRunning[ledgerWithRunning.length - 1]?.runningBalance || 0)).toLocaleString()} YER
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center border border-slate-200 rounded shadow-sm bg-white text-slate-400 italic font-bold">
              الرجاء تحديد كود الحساب المالي من شجرة الدليل المحاسبي أعلاه لتوليد واستظهار كافة حركة الحساب التفصيلية
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 flex flex-col overflow-hidden bg-white border border-slate-200 rounded shadow-sm">
          <div className="bg-slate-50 p-3 border-b border-slate-200 text-xs font-bold text-slate-700">
            أرشيف قيود اليومية العامة اليدوية والتسوية المسجلة (JV)
          </div>
          <div className="flex-1 overflow-auto">
            <table className="w-full text-right border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <th className="px-4 py-2 border-l border-slate-200">الرقم المستندي</th>
                  <th className="px-4 py-2 border-l border-slate-200 text-center w-28">تاريخ السند</th>
                  <th className="px-4 py-2 border-l border-slate-200">البيان والشرح الإجمالي للعملية</th>
                  <th className="px-4 py-2 border-l border-slate-200 text-right">الحسابات المدينة والمتأثرة</th>
                  <th className="px-4 py-2 border-l border-slate-200 text-center w-32">قيمة السند المتزنة</th>
                  <th className="px-4 py-2 text-center w-20">إجراء واستبعاد</th>
                </tr>
              </thead>
              <tbody>
                {journalEntries.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-slate-400 italic">
                      لم يتم تسجيل أو تبرير أية قيود يومية يدوية في الحساب المالي حتى الآن
                    </td>
                  </tr>
                ) : (
                  journalEntries.map((je) => {
                    const totalVal = je.lines.reduce((sum, line) => sum + line.debit, 0);
                    return (
                      <tr key={je.id} className="border-b border-slate-100 hover:bg-slate-50/55 transition-all text-xs">
                        <td className="px-4 py-3 border-l border-slate-100 font-bold font-mono text-blue-700">{je.number}</td>
                        <td className="px-4 py-3 border-l border-slate-100 text-center font-mono">{je.date}</td>
                        <td className="px-4 py-3 border-l border-slate-100 font-bold text-slate-800">{je.notes}</td>
                        <td className="px-4 py-3 border-l border-slate-100">
                          <div className="space-y-1">
                            {je.lines.map((line, i) => {
                              const accObj = accounts.find(a => a.id === line.accountId);
                              return (
                                <div key={i} className="flex justify-between items-center text-[10px] bg-slate-50 p-1 border border-slate-100 rounded">
                                  <span>{accObj?.name || line.accountId}</span>
                                  <span className="font-mono font-bold text-indigo-700">
                                    {line.debit > 0 ? `مدين: ${line.debit.toLocaleString()}` : `دائن: ${line.credit.toLocaleString()}`}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </td>
                        <td className="px-4 py-3 border-l border-slate-100 text-center font-mono font-bold text-emerald-600 bg-emerald-50/10 text-sm">
                          {totalVal.toLocaleString()} YER
                        </td>
                        <td className="px-4 py-3 text-center">
                          {je.id === 'je-init' ? (
                            <span className="text-[10px] text-slate-400 italic">قيد حماية تأسيسي</span>
                          ) : (
                            <button
                              onClick={() => {
                                if (confirm(`هل أنت متأكد من حذف وإلغاء القيد المالي ${je.number}؟ سيتم التراجع بالكامل عن الأرصدة المتغيرة في شجرة الحسابات!`)) {
                                  deleteJournalEntry(je.id);
                                }
                              }}
                              className="text-red-500 hover:bg-red-50 px-2 py-1 rounded text-[10px] font-bold"
                            >
                              🔴 استبعاد
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
