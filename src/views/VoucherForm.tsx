import React, { useState } from 'react';
import { useERPStore } from '../store/erpStore';
import { Save, Printer, X, Plus } from 'lucide-react';
import { format } from 'date-fns';

export const VoucherForm = ({ type }: { type: 'RCP' | 'PAY' | 'OPEN' }) => {
  const accounts = useERPStore((state) => state.accounts);
  const addVoucher = useERPStore((state) => state.addVoucher);
  
  const [formData, setFormData] = useState({
    number: `${type}-${Math.floor(Math.random() * 10000)}`,
    date: format(new Date(), 'yyyy-MM-dd'),
    accountId: '',
    cashAccountId: 'main-cash',
    amount: 0,
    note: ''
  });

  const titles = {
    RCP: 'سند قبض نقدية',
    PAY: 'سند صرف نقدية',
    OPEN: 'رصيد افتتاحي'
  };

  const indentedAccounts = React.useMemo(() => {
    const result: { id: string; label: string; isGroup: boolean }[] = [];
    const addChildren = (parentId: string | undefined, level: number) => {
      accounts
        .filter(a => a.parentId === parentId)
        .sort((a, b) => a.code.localeCompare(b.code))
        .forEach(acc => {
          result.push({
            id: acc.id,
            label: `${'\u00A0'.repeat(level * 4)}${acc.code} - ${acc.name}`,
            isGroup: acc.isGroup
          });
          addChildren(acc.id, level + 1);
        });
    };
    addChildren(undefined, 0);
    return result;
  }, [accounts]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedAccount = accounts.find(a => a.id === formData.accountId);
    if (!formData.accountId || formData.amount <= 0) {
      alert('الرجاء تعبئة كافة الحقول المطلوبة');
      return;
    }
    if (selectedAccount?.isGroup) {
      alert('لا يمكن اختيار حساب رئيسي للعمليات المالية، الرجاء اختيار حساب فرعي');
      return;
    }
    addVoucher({
      id: Math.random().toString(36).substr(2, 9),
      ...formData,
      type
    });
    alert('تم حفظ السند بنجاح');
  };

  return (
    <div className="p-8 max-w-4xl mx-auto bg-white shadow-lg border border-slate-200 rounded-lg mt-8">
      <div className="flex items-center justify-between mb-8 border-b-2 border-slate-800 pb-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center text-white font-bold text-2xl">NS</div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{titles[type]}</h1>
            <p className="text-slate-500 font-bold">شركة النصر سولار - Alnasr Solar</p>
          </div>
        </div>
        <div className="text-left">
          <p className="text-lg font-bold text-slate-800">رقم السند: {formData.number}</p>
          <p className="text-sm font-bold text-slate-500">التاريخ: {formData.date}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">الحساب الرئيسي المقابل</label>
            <select 
              className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
              value={formData.accountId}
              onChange={(e) => setFormData({...formData, accountId: e.target.value})}
              required
            >
              <option value="">-- اختر الحساب المحاسبي --</option>
              {indentedAccounts.map(acc => (
                <option 
                  key={acc.id} 
                  value={acc.id} 
                  disabled={acc.isGroup}
                  className={acc.isGroup ? 'font-bold bg-slate-100' : ''}
                >
                  {acc.label}
                </option>
              ))}
            </select>
          </div>

          {(type === 'RCP' || type === 'PAY') && (
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700 font-bold text-slate-800">الصندوق أو البنك المتأثر بالعملية المالية</label>
              <select 
                className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-indigo-500 outline-none bg-indigo-55/25 font-bold"
                value={formData.cashAccountId}
                onChange={(e) => setFormData({...formData, cashAccountId: e.target.value})}
                required
              >
                <option value="main-cash">الصندوق الرئيسي - 1111</option>
                <option value="arab-bank">البنك العربي - 1121</option>
              </select>
            </div>
          )}

          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">المبلغ بالريال اليمني YER</label>
            <input 
              type="number" 
              className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none font-bold text-lg text-emerald-600"
              value={formData.amount}
              onChange={(e) => setFormData({...formData, amount: parseFloat(e.target.value) || 0})}
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-bold text-slate-700">البيان / ملاحظات</label>
          <textarea 
            className="w-full p-2 border border-slate-300 rounded h-24 focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="اكتب تفاصيل العملية هنا..."
            value={formData.note}
            onChange={(e) => setFormData({...formData, note: e.target.value})}
          />
        </div>

        <div className="flex items-center justify-end gap-4 pt-6 border-t border-slate-200">
          <button 
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-2 rounded font-bold flex items-center gap-2 shadow-md transition-all"
          >
            <Save className="w-5 h-5" />
            حفظ السند
          </button>
          <button 
            type="button"
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2 rounded font-bold flex items-center gap-2 shadow-md transition-all"
            onClick={() => window.print()}
          >
            <Printer className="w-5 h-5" />
            طباعة
          </button>
          <button 
            type="button"
            className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-8 py-2 rounded font-bold flex items-center gap-2 transition-all"
          >
            <X className="w-5 h-5" />
            إلغاء
          </button>
        </div>
      </form>
    </div>
  );
};
