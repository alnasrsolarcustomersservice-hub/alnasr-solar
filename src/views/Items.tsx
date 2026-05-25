import React, { useState } from 'react';
import { useERPStore } from '../store/erpStore';
import { Plus, Search, Edit, Trash2, Printer, Download, Package, X } from 'lucide-react';

export const Items = () => {
  const items = useERPStore((state) => state.items);
  const addItem = useERPStore((state) => state.addItem);
  const updateItem = useERPStore((state) => state.updateItem);
  const deleteItem = useERPStore((state) => state.deleteItem);

  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [newItem, setNewItem] = useState({
    code: '',
    name: '',
    unit: 'قطعة',
    price: 0,
    quantity: 0
  });

  const filteredItems = items.filter(item => 
    item.name.includes(searchTerm) || item.code.includes(searchTerm)
  );

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.code || !newItem.name) {
      alert('الرجاء إدخال الكود والاسم');
      return;
    }
    if (editingId) {
      updateItem(editingId, newItem);
    } else {
      addItem({
        id: Math.random().toString(36).substr(2, 9),
        ...newItem
      });
    }
    setIsModalOpen(false);
    setEditingId(null);
    setNewItem({ code: '', name: '', unit: 'قطعة', price: 0, quantity: 0 });
  };

  const handleEditClick = (item: any) => {
    setEditingId(item.id);
    setNewItem({
      code: item.code,
      name: item.name,
      unit: item.unit,
      price: item.price,
      quantity: item.quantity
    });
    setIsModalOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا الصنف؟')) {
      deleteItem(id);
    }
  };

  return (
    <div className="p-4 h-full flex flex-col bg-white relative">
      <div className="flex items-center justify-between mb-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Package className="w-6 h-6 text-amber-500" />
            📦 دليل الأصناف
          </h2>
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="بحث عن صنف..." 
              className="pr-10 pl-4 py-1.5 border border-slate-300 rounded text-sm w-64 focus:outline-none focus:ring-1 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-1.5 rounded text-sm font-bold flex items-center gap-2"
            onClick={() => {
              setEditingId(null);
              setNewItem({ code: '', name: '', unit: 'قطعة', price: 0, quantity: 0 });
              setIsModalOpen(true);
            }}
          >
            <Plus className="w-4 h-4" />
            إضافة صنف جديد
          </button>
          <button className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded text-sm font-bold flex items-center gap-2 border border-slate-300">
            <Printer className="w-4 h-4" />
            طباعة
          </button>
          <button className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded text-sm font-bold flex items-center gap-2 border border-slate-300">
            <Download className="w-4 h-4" />
            تصدير
          </button>
        </div>
      </div>

      {/* Add Item Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in duration-200">
            <div className="bg-amber-600 p-4 text-white flex justify-between items-center">
              <h3 className="font-bold">{editingId ? 'تعديل الصنف الحالي' : 'إضافة صنف جديد'}</h3>
              <button onClick={() => setIsModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddItem} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">كود الصنف</label>
                <input 
                  type="text" 
                  className="w-full p-2 border border-slate-300 rounded text-sm outline-none focus:ring-1 focus:ring-amber-500"
                  value={newItem.code}
                  onChange={(e) => setNewItem({...newItem, code: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">اسم الصنف</label>
                <input 
                  type="text" 
                  className="w-full p-2 border border-slate-300 rounded text-sm outline-none focus:ring-1 focus:ring-amber-500"
                  value={newItem.name}
                  onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">الوحدة</label>
                  <input 
                    type="text" 
                    className="w-full p-2 border border-slate-300 rounded text-sm outline-none focus:ring-1 focus:ring-amber-500"
                    value={newItem.unit}
                    onChange={(e) => setNewItem({...newItem, unit: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">السعر ($)</label>
                  <input 
                    type="number" 
                    className="w-full p-2 border border-slate-300 rounded text-sm outline-none focus:ring-1 focus:ring-amber-500"
                    value={newItem.price}
                    onChange={(e) => setNewItem({...newItem, price: parseFloat(e.target.value)})}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">الكمية الافتتاحية</label>
                <input 
                  type="number" 
                  className="w-full p-2 border border-slate-300 rounded text-sm outline-none focus:ring-1 focus:ring-amber-500"
                  value={newItem.quantity}
                  onChange={(e) => setNewItem({...newItem, quantity: parseFloat(e.target.value)})}
                />
              </div>
              <div className="flex gap-2 pt-4">
                <button type="submit" className="flex-1 bg-amber-600 text-white py-2 rounded font-bold hover:bg-amber-700 transition-colors">حفظ الصنف</button>
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-slate-100 text-slate-600 py-2 rounded font-bold hover:bg-slate-200 transition-colors">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-auto border border-slate-200 rounded">
        <table className="w-full text-sm text-right border-collapse">
          <thead className="bg-[#f0f0f0] text-slate-700 sticky top-0 z-10">
            <tr>
              <th className="px-4 py-2 border-b border-l border-slate-200">كود الصنف</th>
              <th className="px-4 py-2 border-b border-l border-slate-200">اسم الصنف</th>
              <th className="px-4 py-2 border-b border-l border-slate-200">الوحدة</th>
              <th className="px-4 py-2 border-b border-l border-slate-200">السعر ($)</th>
              <th className="px-4 py-2 border-b border-l border-slate-200">الكمية المتاحة</th>
              <th className="px-4 py-2 border-b border-l border-slate-200">القيمة الإجمالية ($)</th>
              <th className="px-4 py-2 border-b border-slate-200 text-center">العمليات</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.map(item => (
              <tr key={item.id} className="hover:bg-amber-50 transition-colors">
                <td className="px-4 py-2 border-b border-l border-slate-100 font-mono">{item.code}</td>
                <td className="px-4 py-2 border-b border-l border-slate-100 font-bold">{item.name}</td>
                <td className="px-4 py-2 border-b border-l border-slate-100">{item.unit}</td>
                <td className="px-4 py-2 border-b border-l border-slate-100 font-bold text-blue-600">
                  {item.price.toLocaleString()}
                </td>
                <td className={`px-4 py-2 border-b border-l border-slate-100 font-bold ${item.quantity < 10 ? 'text-red-600' : 'text-emerald-600'}`}>
                  {item.quantity.toLocaleString()}
                </td>
                <td className="px-4 py-2 border-b border-l border-slate-100 font-bold text-slate-800">
                  {(item.price * item.quantity).toLocaleString()}
                </td>
                <td className="px-4 py-2 border-b border-slate-100 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <button 
                      className="p-1 hover:bg-blue-100 text-blue-600 rounded" 
                      title="تعديل"
                      onClick={() => handleEditClick(item)}
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button 
                      className="p-1 hover:bg-red-100 text-red-600 rounded" 
                      title="حذف"
                      onClick={() => handleDeleteClick(item.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="mt-4 bg-[#f8f9fa] p-2 border border-slate-200 rounded flex items-center justify-between text-xs font-bold text-slate-600">
        <span>إجمالي عدد الأصناف: {filteredItems.length}</span>
        <div className="flex gap-4">
          <span>إجمالي القيمة المخزنية: {items.reduce((s, i) => s + (i.price * i.quantity), 0).toLocaleString()} $</span>
        </div>
      </div>
    </div>
  );
};
