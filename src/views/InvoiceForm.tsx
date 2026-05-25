import React, { useState } from 'react';
import { useERPStore } from '../store/erpStore';
import { Save, Printer, X, Plus, Trash2, Search } from 'lucide-react';
import { format } from 'date-fns';

export const InvoiceForm = ({ type }: { type: 'IN' | 'OUT' | 'SALES' | 'QUOTE' }) => {
  const accounts = useERPStore((state) => state.accounts);
  const items = useERPStore((state) => state.items);
  const addInvoice = useERPStore((state) => state.addInvoice);
  
  const [formData, setFormData] = useState({
    number: `${type}-${Math.floor(Math.random() * 10000)}`,
    date: format(new Date(), 'yyyy-MM-dd'),
    customerId: '',
    isCash: true,
    cashAccountId: 'main-cash',
    items: [] as { itemId: string; quantity: number; price: number }[],
  });

  const titles = {
    IN: 'فاتورة توريد مخزني',
    OUT: 'فاتورة صرف مخزني',
    SALES: 'فاتورة مبيعات',
    QUOTE: 'عرض سعر رسمي'
  };

  const addItemRow = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { itemId: '', quantity: 1, price: 0 }]
    });
  };

  const removeItemRow = (index: number) => {
    const newItems = [...formData.items];
    newItems.splice(index, 1);
    setFormData({ ...formData, items: newItems });
  };

  const updateItemRow = (index: number, field: string, value: any) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    
    // Auto-fill price if item selected
    if (field === 'itemId') {
      const selectedItem = items.find(i => i.id === value);
      if (selectedItem) {
        newItems[index].price = selectedItem.price;
      }
    }
    
    setFormData({ ...formData, items: newItems });
  };

  const total = formData.items.reduce((sum, item) => sum + (item.quantity * item.price), 0);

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
    if (formData.items.length === 0) {
      alert('الرجاء إضافة أصناف للفاتورة أولاً!');
      return;
    }
    
    if (type !== 'QUOTE' && !formData.isCash && !formData.customerId) {
      alert('فاتورة الأجل الناتجة تتطلب تحديد الحساب المقابل (العميل أو المورد) لترحيل قيد المديونية!');
      return;
    }

    const selectedAccount = accounts.find(a => a.id === formData.customerId);
    if (selectedAccount?.isGroup) {
      alert('لا يمكن اختيار حساب رئيسي للعملية، الرجاء اختيار حساب فرعي محدد');
      return;
    }

    addInvoice({
      id: Math.random().toString(36).substr(2, 9),
      ...formData,
      type,
      total
    });
    alert('تم حفظ وترحيل قيود الفاتورة بالعملتين وسجلت في دفتر اليومية بنجاح ✓');
  };

  return (
    <div className="p-4 h-full overflow-auto bg-[#f4f4f4]">
      <div className="max-w-6xl mx-auto bg-white shadow-xl border border-slate-300 rounded overflow-hidden">
        <div className="bg-slate-800 p-6 text-white flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-500 rounded flex items-center justify-center text-white font-bold text-xl">NS</div>
            <div>
              <h1 className="text-xl font-bold">{titles[type]}</h1>
              <p className="text-xs opacity-70">شركة النصر سولار - Alnasr Solar ERP</p>
            </div>
          </div>
          <div className="text-left">
            <p className="text-lg font-bold">#{formData.number}</p>
            <p className="text-xs opacity-70">{formData.date}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 bg-slate-50 p-4 rounded border border-slate-200 text-xs">
            {type !== 'QUOTE' && (
              <div className="space-y-1">
                <label className="font-bold text-slate-600 block">طريقة الدفع / القيد</label>
                <select 
                  className="w-full p-2 border border-slate-300 bg-white rounded text-xs outline-none focus:ring-1 focus:ring-blue-500 font-bold"
                  value={formData.isCash ? 'cash' : 'credit'}
                  onChange={(e) => setFormData({...formData, isCash: e.target.value === 'cash'})}
                >
                  <option value="cash">نقداً (نقدية فوري)</option>
                  <option value="credit">على الحساب (آجل)</option>
                </select>
              </div>
            )}
            
            <div className="space-y-1">
              <label className="font-bold text-slate-600 block">
                {type === 'IN' ? 'مورد الفاتورة المتأثر' : 'العميل المدين/المستلم'} {!formData.isCash && type !== 'QUOTE' && '*'}
              </label>
              <select 
                className="w-full p-2 border border-slate-300 bg-white rounded text-xs outline-none focus:ring-1 focus:ring-blue-500"
                value={formData.customerId}
                onChange={(e) => setFormData({...formData, customerId: e.target.value})}
                required={!formData.isCash && type !== 'QUOTE'}
              >
                <option value="">-- اختر الحساب بالدليل --</option>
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

            {type !== 'QUOTE' && formData.isCash && (
              <div className="space-y-1">
                <label className="font-bold text-slate-600 block">الصندوق / البنك المستلم أو الدافع</label>
                <select 
                  className="w-full p-2 border border-slate-300 bg-white rounded text-xs outline-none focus:ring-1 focus:ring-blue-500 font-bold"
                  value={formData.cashAccountId}
                  onChange={(e) => setFormData({...formData, cashAccountId: e.target.value})}
                >
                  <option value="main-cash">الصندوق الرئيسي - 1111</option>
                  <option value="arab-bank">البنك العربي - 1121</option>
                </select>
              </div>
            )}

            <div className="space-y-1">
              <label className="font-bold text-slate-600 block">التاريخ للعملية</label>
              <input 
                type="date" 
                className="w-full p-2 border border-slate-300 bg-white rounded text-xs outline-none focus:ring-1 focus:ring-blue-500"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-600 block">رقم السند/المستند المرجعي</label>
              <input 
                type="text" 
                className="w-full p-2 border border-slate-300 bg-white rounded text-xs outline-none focus:ring-1 focus:ring-blue-550"
                placeholder="رقم الفاتورة الورقية..."
              />
            </div>
          </div>

          <div className="border border-slate-200 rounded overflow-hidden">
            <table className="w-full text-sm text-right">
              <thead className="bg-slate-100 text-slate-600 font-bold">
                <tr>
                  <th className="px-4 py-2 border-b border-l border-slate-200 w-12 text-center">#</th>
                  <th className="px-4 py-2 border-b border-l border-slate-200">الصنف</th>
                  <th className="px-4 py-2 border-b border-l border-slate-200 w-32">الكمية</th>
                  <th className="px-4 py-2 border-b border-l border-slate-200 w-40">السعر ($)</th>
                  <th className="px-4 py-2 border-b border-l border-slate-200 w-40">الإجمالي ($)</th>
                  <th className="px-4 py-2 border-b border-slate-200 w-12 text-center"></th>
                </tr>
              </thead>
              <tbody>
                {formData.items.map((item, index) => (
                  <tr key={index} className="hover:bg-slate-50">
                    <td className="px-4 py-2 border-b border-l border-slate-100 text-center font-bold text-slate-400">{index + 1}</td>
                    <td className="px-4 py-2 border-b border-l border-slate-100">
                      <select 
                        className="w-full p-1 border-none bg-transparent outline-none focus:ring-1 focus:ring-blue-200 rounded"
                        value={item.itemId}
                        onChange={(e) => updateItemRow(index, 'itemId', e.target.value)}
                        required
                      >
                        <option value="">-- اختر الصنف --</option>
                        {items.map(i => (
                          <option key={i.id} value={i.id}>{i.name} ({i.quantity})</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-2 border-b border-l border-slate-100">
                      <input 
                        type="number" 
                        className="w-full p-1 border-none bg-transparent outline-none text-center font-bold"
                        value={item.quantity}
                        onChange={(e) => updateItemRow(index, 'quantity', parseFloat(e.target.value))}
                      />
                    </td>
                    <td className="px-4 py-2 border-b border-l border-slate-100">
                      <input 
                        type="number" 
                        className="w-full p-1 border-none bg-transparent outline-none text-center font-bold text-blue-600"
                        value={item.price}
                        onChange={(e) => updateItemRow(index, 'price', parseFloat(e.target.value))}
                      />
                    </td>
                    <td className="px-4 py-2 border-b border-l border-slate-100 text-center font-bold text-slate-800">
                      {(item.quantity * item.price).toLocaleString()}
                    </td>
                    <td className="px-4 py-2 border-b border-slate-100 text-center">
                      <button 
                        type="button"
                        className="text-red-500 hover:bg-red-50 p-1 rounded"
                        onClick={() => removeItemRow(index)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button 
              type="button"
              className="w-full py-3 bg-slate-50 text-blue-600 font-bold text-xs flex items-center justify-center gap-2 hover:bg-blue-50 transition-colors"
              onClick={addItemRow}
            >
              <Plus className="w-4 h-4" />
              إضافة سطر جديد
            </button>
          </div>

          <div className="flex justify-between items-start">
            <div className="w-1/2 space-y-2">
              <label className="text-xs font-bold text-slate-500">ملاحظات الفاتورة</label>
              <textarea className="w-full p-2 border border-slate-300 rounded h-24 text-sm outline-none focus:ring-1 focus:ring-blue-500" placeholder="اكتب أي ملاحظات إضافية هنا..." />
            </div>
            <div className="w-1/3 bg-slate-800 text-white p-6 rounded-lg shadow-inner">
              <div className="flex justify-between mb-2 text-sm opacity-70">
                <span>إجمالي الأصناف:</span>
                <span>{formData.items.length}</span>
              </div>
              <div className="flex justify-between mb-4 text-sm opacity-70">
                <span>الضريبة (0%):</span>
                <span>0.00</span>
              </div>
              <div className="border-t border-slate-600 pt-4 flex justify-between items-center">
                <span className="text-lg font-bold">الإجمالي النهائي:</span>
                <span className="text-2xl font-bold text-amber-400">{total.toLocaleString()} $</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-4 pt-6 border-t border-slate-200">
            <button 
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-10 py-2.5 rounded font-bold flex items-center gap-2 shadow-lg transition-all active:scale-95"
            >
              <Save className="w-5 h-5" />
              حفظ الفاتورة
            </button>
            <button 
              type="button"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2.5 rounded font-bold flex items-center gap-2 shadow-lg transition-all"
              onClick={() => window.print()}
            >
              <Printer className="w-5 h-5" />
              طباعة
            </button>
            <button 
              type="button"
              className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-8 py-2.5 rounded font-bold flex items-center gap-2 transition-all"
            >
              <X className="w-5 h-5" />
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
